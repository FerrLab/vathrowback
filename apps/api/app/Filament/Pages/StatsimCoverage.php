<?php

namespace App\Filament\Pages;

use App\Enum\StatsimFlightDownload\CoverageState;
use App\Filament\Actions\DownloadStatsimDayAction;
use App\Filament\Actions\DownloadStatsimFlightsAction;
use App\Services\StatsimCoverageService;
use App\Services\StatsimGapService;
use App\Support\StatsimGap;
use Carbon\CarbonImmutable;
use Filament\Actions\Action;
use Filament\Pages\Page;
use Illuminate\Support\Collection;
use Livewire\Attributes\Computed;
use Livewire\Attributes\Url;

/**
 * A calendar of the days of StatSim flights stored locally, with a button to download more.
 *
 * The page only holds what is on screen (the year). StatsimCoverageService reads the
 * calendar, StatsimGapService the hours StatSim has no flights for, and StatsimDownloadService
 * queues downloads, through the two actions below.
 */
class StatsimCoverage extends Page
{
    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-calendar-days';

    protected static string|\UnitEnum|null $navigationGroup = 'Data';

    protected static ?int $navigationSort = 5;

    protected static ?string $navigationLabel = 'StatSim coverage';

    protected static ?string $title = 'StatSim coverage';

    protected static ?string $slug = 'statsim-coverage';

    protected string $view = 'filament.pages.statsim-coverage';

    #[Url]
    public ?int $year = null;

    public function mount(): void
    {
        $this->showYear($this->year ?? CarbonImmutable::now('UTC')->year);
    }

    public function getSubheading(): ?string
    {
        return 'The days of VATSIM flights downloaded from StatSim. Throwbacks read their flights from this download.';
    }

    /**
     * @return array{min: int, max: int}
     */
    #[Computed]
    public function years(): array
    {
        return app(StatsimCoverageService::class)->years();
    }

    #[Computed]
    public function coverage(): array
    {
        return app(StatsimCoverageService::class)->forYear($this->year);
    }

    /**
     * The hours of the year StatSim has no flights for, as gaps: listed under the calendar.
     *
     * @return Collection<int, StatsimGap>
     */
    #[Computed]
    public function gaps(): Collection
    {
        return app(StatsimGapService::class)->gaps($this->year);
    }

    /**
     * Downloaded days of the year whose hours were never checked for gaps.
     */
    #[Computed]
    public function uncheckedDays(): int
    {
        return app(StatsimGapService::class)->uncheckedDays($this->year);
    }

    /**
     * While true, the calendar refreshes itself every few seconds.
     */
    #[Computed]
    public function isDownloading(): bool
    {
        return $this->coverage['summary']['in_progress'] > 0;
    }

    public function showYear(int $year): void
    {
        $this->year = max($this->years['min'], min($this->years['max'], $year));

        unset($this->coverage, $this->isDownloading, $this->gaps, $this->uncheckedDays);
    }

    /**
     * Tooltip and screen-reader text of a day: "Tue 3 Nov 2026 · Downloaded · 12,480 flights".
     * A day with a gap at StatSim also says which hours: "no flights 00:00–07:00, 16:00–24:00".
     *
     * @param  array{date: string, state: CoverageState, flights: int, empty_hours: array<int, int>, error: ?string}  $day
     */
    public function describeDay(array $day): string
    {
        $date = CarbonImmutable::parse($day['date'], 'UTC');

        return collect([
            $date->format('D j M Y'),
            $day['state']->label(),
            $day['flights'] > 0 ? number_format($day['flights']).' flights' : null,
            $day['state'] === CoverageState::INCOMPLETE
                ? 'no flights '.collect(StatsimGap::onDay($date, $day['empty_hours']))->map->hoursOfDay()->implode(', ')
                : null,
            $day['error'],
        ])->filter()->implode(' · ');
    }

    protected function getHeaderActions(): array
    {
        return [
            DownloadStatsimFlightsAction::make(),
        ];
    }

    /**
     * Mounted by a click on a day of the calendar.
     */
    public function downloadDayAction(): Action
    {
        return DownloadStatsimDayAction::make();
    }
}
