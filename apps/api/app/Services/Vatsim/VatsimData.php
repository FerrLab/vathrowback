<?php

namespace App\Services\Vatsim;

use Carbon\CarbonImmutable;
use DateTimeInterface;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Reads a member's flights and ATC sessions out of the imported VATSIM data.
 *
 * Everything starts from the connection: a connection as a pilot is a flight, a connection as
 * a controller is an ATC session. A flight takes its airports and aircraft from a flight plan:
 *
 *  1. the latest flight plan filed on that connection;
 *  2. when VATSIM recorded none for it, the latest one the member filed under the same callsign
 *     while connected, or shortly before connecting (a prefile);
 *  3. none at all: the flight still counts, without airports or aircraft.
 *
 * A member who drops off the network and comes back (a simulator crash, a lost connection)
 * is still on the same flight: connections that follow each other under the same callsign and
 * the same flight plan are one flight.
 */
class VatsimData
{
    /** How long before a connection a flight plan may be filed and still belong to it. */
    public const PREFILE_SECONDS = 2 * 60 * 60;

    /**
     * How long after a connection ends the next one may start and still be the same flight.
     * Longer than a simulator takes to come back, shorter than a turnaround.
     */
    public const RECONNECT_SECONDS = 30 * 60;

    /** VATSIM's connection types. Observers (4) are neither flights nor ATC sessions. */
    public const PILOT = 1;

    public const CONTROLLER = 2;

    /** Connections with an underscore that are not controlling: observers, supervisors, ATIS. */
    private const NOT_CONTROLLING = ['OBS', 'SUP', 'ATIS'];

    private const TIME = 'Y-m-d H:i:s';

    /**
     * The member's flights that started between two moments, oldest first.
     *
     * `connection_id` is the flight's first connection and `connections` how many it took.
     * `seconds` is the time connected: the gaps between reconnections do not count.
     *
     * @return Collection<int, array{connection_id: int, connections: int, callsign: string, connected_at: CarbonImmutable, disconnected_at: CarbonImmutable, seconds: int, departure: ?string, destination: ?string, aircraft: ?string, flight_rules: ?string}>
     */
    public function flightsFor(int|string $cid, DateTimeInterface $from, DateTimeInterface $to): Collection
    {
        $connections = $this->connections($cid, $from, $to)->filter(fn ($connection) => self::isFlight($connection->callsign, isset($connection->type) ? (int) $connection->type : null))->values();

        if ($connections->isEmpty()) {
            return collect();
        }

        $filed = $this->plansFiledOn($connections->pluck('id'));
        $unlinked = $filed->count() < $connections->count()
            ? $this->unlinkedPlans($cid, $connections->min('connected_at'), $connections->max('disconnected_at'))
            : collect();

        $legs = $connections->map(function ($connection) use ($filed, $unlinked) {
            $plan = $filed->get($connection->id) ?? $this->matchingPlan($connection, $unlinked->get(strtoupper($connection->callsign)));

            return [
                ...$this->connection($connection),
                'connections' => 1,
                'departure' => $plan?->departure,
                'destination' => $plan?->destination,
                'aircraft' => self::aircraftType($plan?->aircraft),
                'flight_rules' => $plan?->flight_rules,
            ];
        });

        return $this->joinReconnections($legs);
    }

    /**
     * Makes one flight of the connections that follow each other under the same callsign and
     * the same flight plan (the same two airports, or none on either), no more than
     * RECONNECT_SECONDS apart.
     *
     * @param  Collection<int, array<string, mixed>>  $legs  one per connection, oldest first
     * @return Collection<int, array<string, mixed>>
     */
    private function joinReconnections(Collection $legs): Collection
    {
        $flights = [];

        foreach ($legs as $leg) {
            $flight = end($flights);

            if ($flight !== false && $this->isReconnection($flight, $leg)) {
                $flights[array_key_last($flights)] = [
                    ...$flight,
                    'connections' => $flight['connections'] + 1,
                    'disconnected_at' => $leg['disconnected_at']->max($flight['disconnected_at']),
                    'seconds' => $flight['seconds'] + $leg['seconds'],
                    // The plan may have been amended on the way: the latest one stands.
                    'aircraft' => $leg['aircraft'] ?? $flight['aircraft'],
                    'flight_rules' => $leg['flight_rules'] ?? $flight['flight_rules'],
                ];

                continue;
            }

            $flights[] = $leg;
        }

        return collect($flights);
    }

    private function isReconnection(array $flight, array $leg): bool
    {
        return strtoupper($flight['callsign']) === strtoupper($leg['callsign'])
            && $flight['departure'] === $leg['departure']
            && $flight['destination'] === $leg['destination']
            && $leg['connected_at']->getTimestamp() - $flight['disconnected_at']->getTimestamp() <= self::RECONNECT_SECONDS;
    }

    /**
     * The member's ATC sessions that started between two moments, oldest first.
     *
     * @return Collection<int, array{connection_id: int, callsign: string, connected_at: CarbonImmutable, disconnected_at: CarbonImmutable, seconds: int}>
     */
    public function atcSessionsFor(int|string $cid, DateTimeInterface $from, DateTimeInterface $to): Collection
    {
        return $this->connections($cid, $from, $to)
            ->filter(fn ($connection) => self::isControlling($connection->callsign, isset($connection->type) ? (int) $connection->type : null))
            ->map(fn ($connection) => $this->connection($connection))
            ->values();
    }

    /** "SBGR_TWR", "EDGG_E_CTR" and also "XX_OBS": anything that is not an aircraft. */
    public static function isAtc(string $callsign): bool
    {
        return str_contains($callsign, '_');
    }

    /**
     * Whether a connection was a flight. VATSIM's type decides when the data has it (older
     * imports do not): a pilot flies, whatever the callsign looks like.
     */
    public static function isFlight(string $callsign, ?int $type = null): bool
    {
        return $type === null ? ! self::isAtc($callsign) : $type === self::PILOT;
    }

    /** Whether a connection was an ATC session: a controller, and not an observer, a supervisor or an ATIS. */
    public static function isControlling(string $callsign, ?int $type = null): bool
    {
        if ($type !== null && $type !== self::CONTROLLER) {
            return false;
        }

        // A controller is one without the underscore too ("LIPZTWR"); a callsign alone needs it.
        return ($type === self::CONTROLLER || self::isAtc($callsign))
            && ! in_array(strtoupper(substr((string) strrchr($callsign, '_'), 1)), self::NOT_CONTROLLING, true);
    }

    /**
     * The type out of the equipment string of a flight plan: "A320/M-SDE3FGHIRWY/LB1" and the
     * older "H/B744/L" both start with more than the type.
     */
    public static function aircraftType(?string $aircraft): ?string
    {
        $parts = array_values(array_filter(array_map('trim', explode('/', strtoupper((string) $aircraft))), fn ($part) => $part !== ''));

        if ($parts === []) {
            return null;
        }

        // A single letter first is the wake category of the old format: the type comes next.
        return strlen($parts[0]) === 1 && isset($parts[1]) ? $parts[1] : $parts[0];
    }

    private function connections(int|string $cid, DateTimeInterface $from, DateTimeInterface $to): Collection
    {
        return DB::table('vatsim_connections')
            ->where('cid', (int) $cid)
            ->whereBetween('connected_at', [$this->format($from), $this->format($to)])
            ->orderBy('connected_at')
            ->orderBy('id')
            ->get();
    }

    /**
     * The latest flight plan filed on each connection.
     *
     * @param  Collection<int, int>  $connectionIds
     * @return Collection<int, object> keyed by connection id
     */
    private function plansFiledOn(Collection $connectionIds): Collection
    {
        return $connectionIds->chunk(1000)
            ->flatMap(fn (Collection $ids) => DB::table('vatsim_flight_plans')
                ->whereIn('connection_id', $ids->all())
                ->orderBy('filed_at')
                ->orderBy('id')
                ->get())
            // Later rows replace earlier ones: the latest plan of each connection is left.
            ->keyBy('connection_id');
    }

    /**
     * The member's flight plans that carry no connection, by callsign, oldest first.
     *
     * @return Collection<string, Collection<int, object>>
     */
    private function unlinkedPlans(int|string $cid, string $firstConnection, string $lastDisconnection): Collection
    {
        return DB::table('vatsim_flight_plans')
            ->where('cid', (int) $cid)
            ->whereNull('connection_id')
            ->whereBetween('filed_at', [
                $this->format(CarbonImmutable::parse($firstConnection, 'UTC')->subSeconds(self::PREFILE_SECONDS)),
                $this->format(CarbonImmutable::parse($lastDisconnection, 'UTC')),
            ])
            ->orderBy('filed_at')
            ->orderBy('id')
            ->get()
            ->groupBy(fn ($plan) => strtoupper($plan->callsign));
    }

    /**
     * The latest of the plans filed while the connection lasted, or shortly before it.
     *
     * @param  Collection<int, object>|null  $plans  of the connection's callsign, oldest first
     */
    private function matchingPlan(object $connection, ?Collection $plans): ?object
    {
        if ($plans === null) {
            return null;
        }

        $earliest = $this->format(CarbonImmutable::parse($connection->connected_at, 'UTC')->subSeconds(self::PREFILE_SECONDS));
        $latest = $this->format(CarbonImmutable::parse($connection->disconnected_at, 'UTC'));

        return $plans->last(fn ($plan) => $this->format(CarbonImmutable::parse($plan->filed_at, 'UTC')) >= $earliest
            && $this->format(CarbonImmutable::parse($plan->filed_at, 'UTC')) <= $latest);
    }

    private function connection(object $connection): array
    {
        $connectedAt = CarbonImmutable::parse($connection->connected_at, 'UTC');
        $disconnectedAt = CarbonImmutable::parse($connection->disconnected_at, 'UTC');

        return [
            'connection_id' => (int) $connection->id,
            'callsign' => $connection->callsign,
            'connected_at' => $connectedAt,
            'disconnected_at' => $disconnectedAt,
            'seconds' => max(0, $disconnectedAt->getTimestamp() - $connectedAt->getTimestamp()),
        ];
    }

    private function format(DateTimeInterface $time): string
    {
        return CarbonImmutable::instance($time)->utc()->format(self::TIME);
    }
}
