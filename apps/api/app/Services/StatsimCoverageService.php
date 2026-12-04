<?php

namespace App\Services;

use App\Enum\StatsimFlightDownload\CoverageState;
use App\Enum\StatsimFlightDownload\Status;
use App\Models\StatsimFlightDownload;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * Reads which days of StatSim flights have been downloaded, laid out as a calendar.
 *
 * Read-only: StatsimDownloadService queues the downloads.
 */
class StatsimCoverageService
{
    /**
     * The years the calendar can show: from the earliest downloaded day, or last year
     * (where the default download starts), up to the current year.
     *
     * @return array{min: int, max: int}
     */
    public function years(): array
    {
        $current = $this->today()->year;
        $earliest = StatsimFlightDownload::query()->min('date');

        return [
            'min' => min($current - 1, $earliest ? CarbonImmutable::parse($earliest, 'UTC')->year : $current),
            'max' => $current,
        ];
    }

    /**
     * One year of coverage.
     *
     * Each month has `weeks`: rows of seven cells, Monday first, where a cell is null
     * (padding) or a day: date, day number, CoverageState, flights, empty hours and error.
     *
     * @return array{
     *     year: int,
     *     summary: array{expected: int, done: int, partial: int, in_progress: int, failed: int, missing: int, incomplete: int, empty_hours: int, flights: int, percent: int},
     *     months: array<int, array{number: int, name: string, weeks: array<int, array<int, array{date: string, day: int, state: CoverageState, flights: int, empty_hours: array<int, int>, error: ?string}|null>>}>
     * }
     */
    public function forYear(int $year): array
    {
        $today = $this->today();
        $downloads = $this->downloads($year);
        $days = [];

        for ($day = CarbonImmutable::create($year, 1, 1, 0, 0, 0, 'UTC'); $day->year === $year; $day = $day->addDay()) {
            $download = $downloads->get($day->toDateString());

            $days[] = [
                'date' => $day->toDateString(),
                'day' => $day->day,
                'month' => $day->month,
                // 0 for Monday to 6 for Sunday.
                'weekday' => $day->dayOfWeekIso - 1,
                'state' => CoverageState::for($download?->status, $day->gt($today), ! empty($download?->empty_hours)),
                'flights' => $download?->flights ?? 0,
                // The hours (0 to 23) StatSim has no flights for: see StatsimGapService.
                'empty_hours' => $download?->empty_hours ?? [],
                'error' => $download?->error,
            ];
        }

        return [
            'year' => $year,
            'summary' => $this->summarize($days),
            'months' => collect($days)->groupBy('month')->map(fn (Collection $monthDays, int $month) => [
                'number' => $month,
                'name' => CarbonImmutable::create($year, $month, 1)->format('F'),
                'weeks' => $this->weeks($monthDays),
            ])->values()->all(),
        ];
    }

    /**
     * Whether every day of the year is downloaded. Only then does a recap of that year have
     * all the member's flights.
     */
    public function isComplete(int $year): bool
    {
        $downloaded = StatsimFlightDownload::query()
            ->whereBetween('date', ["$year-01-01", "$year-12-31"])
            ->where('status', Status::DONE)
            ->count();

        return $downloaded >= CarbonImmutable::create($year, 1, 1, 0, 0, 0, 'UTC')->daysInYear;
    }

    /**
     * @return Collection<string, StatsimFlightDownload> keyed by day (Y-m-d)
     */
    private function downloads(int $year): Collection
    {
        return StatsimFlightDownload::query()
            ->whereBetween('date', ["$year-01-01", "$year-12-31"])
            ->get()
            ->keyBy(fn (StatsimFlightDownload $download) => $download->date->toDateString());
    }

    /**
     * Rows of seven cells, padded with null before the 1st and after the last day.
     */
    private function weeks(Collection $monthDays): array
    {
        $cells = array_fill(0, $monthDays->first()['weekday'], null);

        foreach ($monthDays as $day) {
            $cells[] = collect($day)->only(['date', 'day', 'state', 'flights', 'empty_hours', 'error'])->all();
        }

        return array_map(fn (array $week) => array_pad($week, 7, null), array_chunk($cells, 7));
    }

    private function summarize(array $days): array
    {
        $states = collect($days)->countBy(fn (array $day) => $day['state']->value);
        $count = fn (CoverageState ...$which) => (int) collect($which)->sum(fn (CoverageState $state) => $states->get($state->value, 0));

        $expected = count($days) - $count(CoverageState::FUTURE);
        // Nothing is left to download on a day with a gap at StatSim: it counts as done.
        $done = $count(CoverageState::DONE, CoverageState::INCOMPLETE);
        $incomplete = collect($days)->where('state', CoverageState::INCOMPLETE);

        return [
            // Days of the year that have started, so the ones that could be downloaded.
            'expected' => $expected,
            'done' => $done,
            'partial' => $count(CoverageState::PARTIAL),
            'in_progress' => $count(CoverageState::PENDING, CoverageState::RUNNING),
            'failed' => $count(CoverageState::FAILED),
            'missing' => $count(CoverageState::MISSING),
            // Days with a gap at StatSim, and how many hours those gaps are in all.
            'incomplete' => $incomplete->count(),
            'empty_hours' => (int) $incomplete->sum(fn (array $day) => count($day['empty_hours'])),
            // Flights active on each day, added up: a flight over midnight counts on both days.
            'flights' => (int) collect($days)->sum('flights'),
            'percent' => $expected > 0 ? (int) floor($done / $expected * 100) : 0,
        ];
    }

    private function today(): CarbonImmutable
    {
        return CarbonImmutable::now('UTC')->startOfDay();
    }
}
