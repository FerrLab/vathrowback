<?php

namespace App\Services;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use App\Support\AircraftCategory;
use App\Support\Geo;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Builds the `stats` document of a throwback from its flights and ATC sessions.
 *
 * The web app reads this document as-is (apps/web/src/types/throwback.ts), so bump
 * VERSION when a key changes meaning.
 */
class ThrowbackStatsCalculator
{
    public const VERSION = 1;

    /** ATC callsign suffixes, grouped into the rungs of the "ladder" on the ATC slide. */
    private const FACILITIES = [
        'DEL' => 'DEL', 'GND' => 'GND', 'TWR' => 'TWR', 'APP' => 'APP', 'DEP' => 'APP', 'CTR' => 'CTR', 'FSS' => 'CTR',
    ];

    public function __construct(
        private AirportDirectory $airports,
        private ArchetypeResolver $archetypes,
    ) {}

    public function calculate(Throwback $throwback): array
    {
        $flights = $this->flights($throwback);
        $sessions = $this->sessions($throwback);
        $previous = $this->previousThrowback($throwback);

        $flightSeconds = (int) $flights->sum('seconds');
        $atcSeconds = (int) $sessions->sum('seconds');
        $distance = (int) $flights->sum('distance');

        $movements = $this->movements($flights);
        $visited = $movements->keys()->map(fn ($icao) => $this->airports->find($icao))->filter();
        $rhythm = $this->rhythm($throwback->year, $flights, $sessions);
        $fleet = $this->fleet($flights);
        $routes = $this->routes($flights);
        $airports = $this->airportStats($flights, $movements, $previous);

        $traits = $this->traits($flights, $flightSeconds, $atcSeconds, $visited, $fleet, $routes, $rhythm);

        return [
            'version' => self::VERSION,
            'totals' => [
                'online_seconds' => $flightSeconds + $atcSeconds,
                'flights' => $flights->count(),
                'airborne_seconds' => $flightSeconds,
                'atc_seconds' => $atcSeconds,
                'atc_sessions' => $sessions->count(),
                'distance_nm' => $distance,
                'earth_laps' => round($distance / Geo::EARTH_CIRCUMFERENCE_NM, 1),
                'airports' => $movements->count(),
                'countries' => $visited->pluck('country')->filter()->unique()->count(),
                'continents' => $visited->pluck('continent')->filter()->unique()->count(),
                'active_days' => $rhythm['active_days'],
            ],
            'atc' => $this->atc($sessions),
            'fleet' => $fleet,
            'airports' => $airports,
            'routes' => $routes,
            'rhythm' => $rhythm,
            'airline' => $this->airline($flights),
            'archetype' => [
                'key' => $this->archetypes->resolve($traits),
                'night_share' => round($traits['night_share'], 2),
                'avg_leg_nm' => (int) round($traits['avg_leg_nm']),
                'hub' => $airports['home']['icao'] ?? null,
            ],
            'previous' => $previous ? $this->summary($previous) : null,
        ];
    }

    /**
     * The three numbers compared year over year. Works for throwbacks made before `stats` existed.
     *
     * @return array{year: int, online_seconds: int, flights: int, airports: int}
     */
    public function summary(Throwback $throwback): array
    {
        $flights = $this->flights($throwback);

        return [
            'year' => $throwback->year,
            'online_seconds' => (int) $flights->sum('seconds') + (int) $this->sessions($throwback)->sum('seconds'),
            'flights' => $flights->count(),
            'airports' => $this->movements($flights)->count(),
        ];
    }

    /**
     * @return Collection<int, array{dep: ?string, dest: ?string, aircraft: ?string, altitude: ?int, callsign: string, at: ?CarbonImmutable, seconds: int, distance: int, local_hour: ?int}>
     */
    private function flights(Throwback $throwback): Collection
    {
        $rows = DB::table('flights')->where('throwback_id', $throwback->id)->get();

        $this->airports->preload($rows->pluck('departure')->merge($rows->pluck('destination')));

        return $rows->map(function ($row) {
            $dep = AirportDirectory::normalize($row->departure);
            $dest = AirportDirectory::normalize($row->destination);
            $at = $this->time($row->departed) ?? $this->time($row->logged_on);
            $origin = $this->airports->find($dep);

            return [
                'dep' => $dep,
                'dest' => $dest,
                'aircraft' => AirportDirectory::normalize($row->aircraft),
                'altitude' => $this->altitude($row->altitude),
                'callsign' => strtoupper((string) $row->callsign),
                'at' => $at,
                'seconds' => max(0, (int) $row->flight_time),
                'distance' => (int) $row->distance > 0 ? (int) $row->distance : $this->airports->distanceNm($dep, $dest),
                // Solar time at the departure airport: close enough to tell night from day.
                'local_hour' => $at ? (int) floor(fmod($at->hour + $at->minute / 60 + ($origin['lon'] ?? 0) / 15 + 24, 24)) : null,
            ];
        });
    }

    /**
     * @return Collection<int, array{callsign: string, at: ?CarbonImmutable, seconds: int}>
     */
    private function sessions(Throwback $throwback): Collection
    {
        return DB::table('atc_sessions')->where('throwback_id', $throwback->id)->get()->map(fn ($row) => [
            'callsign' => strtoupper((string) $row->callsign),
            'at' => $this->time($row->logged_on),
            'seconds' => max(0, (int) $row->duration),
        ]);
    }

    private function previousThrowback(Throwback $throwback): ?Throwback
    {
        return Throwback::where('cid', $throwback->cid)
            ->where('year', $throwback->year - 1)
            ->where('status', Status::DONE)
            ->first();
    }

    /**
     * Departures plus arrivals for each airport, busiest first.
     *
     * @return Collection<string, int>
     */
    private function movements(Collection $flights): Collection
    {
        return $flights->pluck('dep')->merge($flights->pluck('dest'))->filter()->countBy()->sortDesc();
    }

    private function atc(Collection $sessions): ?array
    {
        if ($sessions->isEmpty()) {
            return null;
        }

        $positions = $sessions->groupBy('callsign')
            ->map(fn ($group, $callsign) => ['callsign' => $callsign, 'seconds' => (int) $group->sum('seconds'), 'sessions' => $group->count()])
            ->sortByDesc('seconds')
            ->values();

        $ladder = collect(['DEL', 'GND', 'TWR', 'APP', 'CTR'])->mapWithKeys(fn ($rung) => [$rung => 0])->all();

        foreach ($sessions as $session) {
            $suffix = substr(strrchr('_'.$session['callsign'], '_'), 1);

            if (isset(self::FACILITIES[$suffix])) {
                $ladder[self::FACILITIES[$suffix]] += $session['seconds'];
            }
        }

        $longest = $sessions->sortByDesc('seconds')->first();
        $months = $sessions->filter(fn ($s) => $s['at'])->groupBy(fn ($s) => $s['at']->month)->map(fn ($group) => (int) $group->sum('seconds'))->sortDesc();

        return [
            'positions' => $positions->count(),
            'home' => $positions->first(),
            'top' => $positions->take(5)->all(),
            'ladder' => collect($ladder)->map(fn ($seconds, $facility) => ['facility' => $facility, 'seconds' => $seconds])->values()->all(),
            'longest_session' => [
                'callsign' => $longest['callsign'],
                'seconds' => $longest['seconds'],
                'date' => $longest['at']?->toDateString(),
            ],
            'busiest_month' => $months->isEmpty() ? null : ['month' => $months->keys()->first(), 'seconds' => $months->first()],
        ];
    }

    private function fleet(Collection $flights): array
    {
        $total = max(1, $flights->count());

        $types = $flights->filter(fn ($f) => $f['aircraft'])->groupBy('aircraft')
            ->map(fn ($group, $icao) => [
                'icao' => $icao,
                'flights' => $group->count(),
                'seconds' => (int) $group->sum('seconds'),
                'share' => round($group->count() / $total, 2),
            ])
            ->sortBy([['flights', 'desc'], ['seconds', 'desc']])
            ->values();

        $top = $types->take(5);
        $rest = $types->slice(5);

        $categories = $flights->filter(fn ($f) => $f['aircraft'])
            ->countBy(fn ($f) => AircraftCategory::for($f['aircraft']))
            ->sortDesc()
            ->map(fn ($count, $key) => ['key' => $key, 'flights' => $count])
            ->values();

        $highest = $flights->filter(fn ($f) => $f['altitude'])->sortByDesc('altitude')->first();

        return [
            'types' => $types->count(),
            'top' => $top->all(),
            'rest' => ['types' => $rest->count(), 'flights' => (int) $rest->sum('flights')],
            'categories' => $categories->all(),
            'highest_cruise' => $highest ? ['altitude' => $highest['altitude'], 'aircraft' => $highest['aircraft']] : null,
        ];
    }

    private function airportStats(Collection $flights, Collection $movements, ?Throwback $previous): array
    {
        $rank = fn (string $key) => $flights->pluck($key)->filter()->countBy()->sortDesc()->take(5)
            ->map(fn ($count, $icao) => ['icao' => $icao, 'count' => $count])->values()->all();

        $home = $movements->keys()->first();
        $homeAirport = $this->airports->find($home);

        $continents = $movements->keys()
            ->map(fn ($icao) => $this->airports->find($icao)['continent'] ?? null)
            ->filter()->countBy()->sortDesc()
            ->map(fn ($count, $code) => ['code' => $code, 'airports' => $count])->values()->all();

        $points = $movements->take(250)
            ->map(function ($count, $icao) {
                $airport = $this->airports->find($icao);

                return $airport ? ['icao' => $icao, 'lat' => round($airport['lat'], 3), 'lon' => round($airport['lon'], 3), 'movements' => $count] : null;
            })
            ->filter()->values()->all();

        return [
            'home' => $home ? [
                'icao' => $home,
                'name' => $homeAirport['name'] ?? null,
                'city' => $homeAirport['city'] ?? null,
                'movements' => $movements->first(),
            ] : null,
            'departures' => $rank('dep'),
            'arrivals' => $rank('dest'),
            'continents' => $continents,
            'points' => $points,
            'first_time' => $previous ? $this->firstTimeAirports($flights, $previous) : null,
        ];
    }

    /**
     * Airports visited this year that the member's previous throwback doesn't have.
     */
    private function firstTimeAirports(Collection $flights, Throwback $previous): array
    {
        $before = $this->movements($this->flights($previous))->keys()->flip();

        $firstVisits = [];

        foreach ($flights->filter(fn ($f) => $f['at'])->sortBy('at') as $flight) {
            foreach ([$flight['dep'], $flight['dest']] as $icao) {
                if ($icao && ! isset($before[$icao]) && ! isset($firstVisits[$icao])) {
                    $firstVisits[$icao] = $flight['at'];
                }
            }
        }

        $latest = array_key_last($firstVisits);
        $airport = $this->airports->find($latest);

        return [
            'count' => count($firstVisits),
            'latest' => $latest ? [
                'icao' => $latest,
                'name' => $airport['name'] ?? null,
                'city' => $airport['city'] ?? null,
                'date' => $firstVisits[$latest]->toDateString(),
            ] : null,
        ];
    }

    private function routes(Collection $flights): array
    {
        $legs = $flights->filter(fn ($f) => $f['dep'] && $f['dest']);

        $pairs = $legs->groupBy(fn ($f) => $f['dep'].'-'.$f['dest'])
            ->map(fn ($group) => [
                'departure' => $group->first()['dep'],
                'destination' => $group->first()['dest'],
                'count' => $group->count(),
                'distance_nm' => (int) $group->max('distance'),
                'avg_seconds' => (int) round($group->avg('seconds')),
            ])
            ->sortBy([['count', 'desc'], ['distance_nm', 'desc']])
            ->values();

        $extreme = function (?array $flight) {
            return $flight ? [
                'departure' => $flight['dep'],
                'destination' => $flight['dest'],
                'distance_nm' => $flight['distance'],
                'seconds' => $flight['seconds'],
                'aircraft' => $flight['aircraft'],
            ] : null;
        };

        $measured = $legs->filter(fn ($f) => $f['distance'] > 0 && $f['dep'] !== $f['dest']);
        $top = $pairs->first();

        return [
            'count' => $pairs->count(),
            'top' => $top ? [
                ...$top,
                'departure_name' => $this->airports->find($top['departure'])['name'] ?? null,
                'destination_name' => $this->airports->find($top['destination'])['name'] ?? null,
                'share' => round($top['count'] / max(1, $legs->count()), 2),
            ] : null,
            'longest' => $extreme($measured->sortByDesc('distance')->first()),
            'shortest' => $extreme($measured->sortBy('distance')->first()),
            'network' => $pairs->take(40)->map(fn ($pair) => [
                'departure' => $pair['departure'],
                'destination' => $pair['destination'],
                'count' => $pair['count'],
            ])->all(),
        ];
    }

    private function rhythm(int $year, Collection $flights, Collection $sessions): array
    {
        $start = CarbonImmutable::create($year, 1, 1, 0, 0, 0, 'UTC');
        $days = array_fill(0, $start->isLeapYear() ? 366 : 365, 0);
        $months = array_fill(0, 12, 0);
        $weekdays = array_fill(0, 7, 0);
        $hours = array_fill(0, 24, 0);

        foreach ($flights->concat($sessions) as $activity) {
            $at = $activity['at'];

            if (! $at || $at->year !== $year) {
                continue;
            }

            $days[$at->dayOfYear - 1]++;
            $weekdays[$at->dayOfWeek]++;
            $hours[$at->hour]++;
        }

        foreach ($flights as $flight) {
            if ($flight['at'] && $flight['at']->year === $year) {
                $months[$flight['at']->month - 1]++;
            }
        }

        $streak = $longest = 0;

        foreach ($days as $count) {
            $streak = $count > 0 ? $streak + 1 : 0;
            $longest = max($longest, $streak);
        }

        $activeDays = count(array_filter($days));
        $peak = fn (array $buckets) => $activeDays > 0 ? array_search(max($buckets), $buckets, true) : null;

        return [
            'days' => $days,
            'months' => $months,
            'active_days' => $activeDays,
            'longest_streak' => $longest,
            // 0 is Sunday, 6 is Saturday.
            'favourite_weekday' => $peak($weekdays),
            // Hour of the day in UTC ("Zulu"), 0 to 23.
            'peak_hour' => $peak($hours),
            // 1 is January, by number of flights.
            'peak_month' => max($months) > 0 ? array_search(max($months), $months, true) + 1 : null,
        ];
    }

    /**
     * The airline the member "worked for": the most common three-letter callsign prefix.
     */
    private function airline(Collection $flights): ?array
    {
        $prefixes = $flights
            ->map(fn ($f) => preg_match('/^([A-Z]{3})\d/', $f['callsign'], $match) ? $match[1] : null)
            ->filter()->countBy()->sortDesc();

        return $prefixes->isNotEmpty() && $prefixes->first() >= 3
            ? ['code' => $prefixes->keys()->first(), 'flights' => $prefixes->first()]
            : null;
    }

    private function traits(Collection $flights, int $flightSeconds, int $atcSeconds, Collection $visited, array $fleet, array $routes, array $rhythm): array
    {
        $count = $flights->count();
        $share = fn (callable $test) => $count > 0 ? $flights->filter($test)->count() / $count : 0.0;
        $category = fn (string $key) => (collect($fleet['categories'])->firstWhere('key', $key)['flights'] ?? 0) / max(1, $count);
        $legs = $flights->filter(fn ($f) => $f['distance'] > 0);

        return [
            'flights' => $count,
            'flight_seconds' => $flightSeconds,
            'atc_seconds' => $atcSeconds,
            'countries' => $visited->pluck('country')->filter()->unique()->count(),
            'types' => $fleet['types'],
            'active_days' => $rhythm['active_days'],
            'avg_leg_nm' => (float) ($legs->avg('distance') ?? 0),
            'night_share' => $share(fn ($f) => $f['local_hour'] !== null && ($f['local_hour'] >= 20 || $f['local_hour'] < 5)),
            'dawn_share' => $share(fn ($f) => $f['local_hour'] !== null && $f['local_hour'] >= 5 && $f['local_hour'] < 9),
            'weekend_share' => $share(fn ($f) => $f['at'] && in_array($f['at']->dayOfWeek, [0, 6], true)),
            'wide_share' => $category(AircraftCategory::WIDE),
            'ga_share' => $category(AircraftCategory::GA),
            'top_route_share' => (float) ($routes['top']['share'] ?? 0),
        ];
    }

    /**
     * Cruise altitude in feet. Flight plans carry "35000", "FL350" or "F350".
     */
    private function altitude(?string $value): ?int
    {
        $feet = (int) preg_replace('/\D/', '', (string) $value);

        if ($feet > 0 && $feet < 1000) {
            $feet *= 100;
        }

        return $feet >= 1000 && $feet <= 60000 ? $feet : null;
    }

    private function time(mixed $value): ?CarbonImmutable
    {
        if ($value === null || $value === '') {
            return null;
        }

        try {
            return is_numeric($value)
                ? CarbonImmutable::createFromTimestampUTC((int) $value)
                : CarbonImmutable::parse($value, 'UTC')->utc();
        } catch (\Throwable) {
            return null;
        }
    }
}
