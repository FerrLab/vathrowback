<?php

namespace App\Jobs;

use App\Enum\StatsimFlightDownload\Status;
use App\Models\StatsimFlight;
use App\Models\StatsimFlightDownload;
use App\Services\StatsimGapService;
use App\Services\StatsimService;
use App\Support\Queues;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Carbon;
use Throwable;

/**
 * Downloads every VATSIM flight active on one UTC day from StatSim into statsim_flights.
 *
 * Flights are stored under their StatSim id, so running a day again updates rows instead of
 * duplicating them. The day is fetched in windows of services.statsim.flight_window_hours.
 *
 * StatSim has no flights for some hours (holes in its own records). They are not a failure:
 * the day is downloaded as far as StatSim has it, and the empty hours are kept with the day.
 *
 * Each day is a job of its own, on a queue of its own (Queues::STATSIM_DOWNLOADS). The days do
 * not depend on each other: Horizon downloads five at a time, and a day that fails does not
 * hold the others back.
 *
 * Unique per day: while a day is waiting or being downloaded, queueing it again does nothing.
 */
class DownloadStatsimFlightsForDay implements ShouldBeUnique, ShouldQueue
{
    use Queueable;

    public const QUEUE = Queues::STATSIM_DOWNLOADS;

    public $timeout = 450;

    public $tries = 3;

    private const UPSERT_CHUNK = 500;

    /**
     * How long a day stays reserved if its job is lost (a flushed queue, a killed worker).
     * Longer than the longest wait: two years of days on a single worker take under three hours.
     */
    private const UNIQUE_FOR_SECONDS = 6 * 60 * 60;

    public function __construct(public string $date)
    {
        $this->onQueue(self::QUEUE);
    }

    public function uniqueId(): string
    {
        return $this->date;
    }

    public function uniqueFor(): int
    {
        return self::UNIQUE_FOR_SECONDS;
    }

    /**
     * @return array<int, int>
     */
    public function backoff(): array
    {
        return [30, 120];
    }

    public function handle(StatsimService $statsim, StatsimGapService $gaps): void
    {
        $day = CarbonImmutable::parse($this->date, 'UTC')->startOfDay();
        $download = StatsimFlightDownload::updateOrCreate(
            ['date' => $day->toDateString()],
            ['status' => Status::RUNNING, 'started_at' => now(), 'completed_at' => null, 'error' => null],
        );

        $windowHours = max(1, min(24, (int) config('services.statsim.flight_window_hours', 6)));
        $ids = [];

        for ($from = $day; $from->lt($day->addDay()); $from = $from->addHours($windowHours)) {
            $to = $from->addHours($windowHours)->min($day->endOfDay());

            $flights = $statsim->getAllFlightsBetween(Carbon::instance($from), Carbon::instance($to));

            // StatSim returns every flight active during the window, so windows (and days) overlap.
            foreach ($this->store($flights) as $id) {
                $ids[$id] = true;
            }
        }

        $download->update([
            // A day that has not ended yet is downloaded again on the next run.
            'status' => $day->endOfDay()->isPast() ? Status::DONE : Status::PARTIAL,
            'flights' => count($ids),
            'empty_hours' => $gaps->emptyHours($day),
            'completed_at' => now(),
        ]);
    }

    public function failed(?Throwable $exception): void
    {
        StatsimFlightDownload::updateOrCreate(
            ['date' => CarbonImmutable::parse($this->date, 'UTC')->toDateString()],
            ['status' => Status::FAILED, 'error' => $exception?->getMessage()],
        );
    }

    /**
     * @param  array<int, array<string, mixed>>  $flights
     * @return array<int, int> the stored StatSim flight ids
     */
    private function store(array $flights): array
    {
        $now = now();

        $rows = collect($flights)
            ->filter(fn ($flight) => isset($flight['id'], $flight['vatsimid'], $flight['loggedOn']))
            ->map(fn ($flight) => [
                'id' => (int) $flight['id'],
                'vatsimid' => (string) $flight['vatsimid'],
                'callsign' => $flight['callsign'] ?? null,
                'departure' => $flight['departure'] ?? null,
                'destination' => $flight['destination'] ?? null,
                'aircraft' => $flight['aircraft'] ?? null,
                'altitude' => $flight['altitude'] ?? null,
                'route' => $flight['route'] ?? null,
                'departed' => $this->timestamp($flight['departed'] ?? null),
                'arrived' => $this->timestamp($flight['arrived'] ?? null),
                'loggedOn' => $this->timestamp($flight['loggedOn']),
                'created_at' => $now,
                'updated_at' => $now,
            ])
            // Upserting the same id twice in one statement fails on some databases.
            ->unique('id')
            // Neighbouring days share the flights that cross midnight, and their jobs run at the
            // same time. Writing rows in the same order everywhere keeps two jobs from each
            // holding a row the other one is waiting for (a deadlock).
            ->sortBy('id')
            ->values();

        $rows->chunk(self::UPSERT_CHUNK)->each(fn ($chunk) => StatsimFlight::upsert(
            $chunk->values()->all(),
            ['id'],
            ['vatsimid', 'callsign', 'departure', 'destination', 'aircraft', 'altitude', 'route', 'departed', 'arrived', 'loggedOn', 'updated_at'],
        ));

        return $rows->pluck('id')->all();
    }

    private function timestamp(?string $value): ?string
    {
        return $value ? Carbon::parse($value)->utc()->format('Y-m-d H:i:s') : null;
    }
}
