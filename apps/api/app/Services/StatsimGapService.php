<?php

namespace App\Services;

use App\Enum\StatsimFlightDownload\Status;
use App\Models\StatsimFlight;
use App\Models\StatsimFlightDownload;
use App\Support\StatsimGap;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

/**
 * Finds the hours for which StatSim has no flights.
 *
 * StatSim's own records have holes: hours, sometimes weeks, in which it recorded nothing.
 * Nothing can be downloaded for them, and a flight a member flew then is in no recap. This
 * service says which hours they are, so they can be shown and listed.
 *
 * An hour is empty when no stored flight departed or arrived in it. On VATSIM hundreds of
 * flights do in any hour, and in an hour StatSim has no flights for (it answers 404 when
 * asked for that hour alone) none does. Log-on times cannot be used: they also fall inside
 * the holes. Reading the stored flights needs no request to StatSim, and it finds what the
 * download cannot see: an empty hour inside a 6-hour window that has flights.
 *
 * The hours of each day are kept in statsim_flight_downloads.empty_hours.
 */
class StatsimGapService
{
    /**
     * The hours of a downloaded day (0 to 23, UTC) for which StatSim has no flights.
     *
     * @return array<int, int>
     */
    public function emptyHours(CarbonImmutable $day): array
    {
        $day = $day->utc()->startOfDay();

        return collect(range(0, 23))
            ->map(fn (int $hour) => $day->addHours($hour))
            // An hour that has not ended yet can still get flights.
            ->filter(fn (CarbonImmutable $hour) => $hour->addHour()->lte(now()))
            ->reject(fn (CarbonImmutable $hour) => $this->hasFlights($hour))
            ->map(fn (CarbonImmutable $hour) => $hour->hour)
            ->values()
            ->all();
    }

    /**
     * Checks the hours of the downloaded days and stores them.
     *
     * @param  bool  $again  also the days that were checked before
     * @return int how many days were checked
     */
    public function measure(bool $again = false): int
    {
        $downloads = $this->downloaded()
            ->when(! $again, fn (Builder $query) => $query->whereNull('empty_hours'))
            ->orderBy('date')
            ->get();

        $downloads->each(fn (StatsimFlightDownload $download) => $download->update([
            'empty_hours' => $this->emptyHours($download->date),
        ]));

        return $downloads->count();
    }

    /**
     * The gaps in StatSim's records, oldest first. Empty hours that follow each other are one
     * gap, also over midnight.
     *
     * @return Collection<int, StatsimGap>
     */
    public function gaps(?int $year = null): Collection
    {
        $hours = $this->downloaded($year)
            ->orderBy('date')
            ->get()
            ->flatMap(fn (StatsimFlightDownload $download) => collect($download->empty_hours)
                ->sort()
                ->map(fn (int $hour) => $download->date->addHours($hour)));

        return collect(StatsimGap::fromHours($hours));
    }

    /**
     * How many downloaded days were never checked: they were downloaded before the hours
     * were kept. measure() checks them.
     */
    public function uncheckedDays(?int $year = null): int
    {
        return $this->downloaded($year)->whereNull('empty_hours')->count();
    }

    /**
     * Only a day that is downloaded in full says something. On a failed or waiting day the
     * flights are not all here, so every hour would look empty; and on a day that had not
     * ended (partial), StatSim may not have the last hour yet.
     */
    private function downloaded(?int $year = null): Builder
    {
        return StatsimFlightDownload::query()
            ->where('status', Status::DONE)
            ->when($year, fn (Builder $query) => $query->whereBetween('date', ["$year-01-01", "$year-12-31"]));
    }

    private function hasFlights(CarbonImmutable $hour): bool
    {
        $between = [$hour->format('Y-m-d H:i:s'), $hour->addHour()->subSecond()->format('Y-m-d H:i:s')];

        // Two lookups, each on its own index, instead of one "or" over both columns.
        return StatsimFlight::query()->whereBetween('departed', $between)->exists()
            || StatsimFlight::query()->whereBetween('arrived', $between)->exists();
    }
}
