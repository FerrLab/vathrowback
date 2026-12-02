<?php

namespace App\Filament\Pages;

use App\Enum\StatsimFlightDownload\CoverageState;
use App\Filament\Actions\DownloadStatsimDayAction;
use App\Filament\Actions\DownloadStatsimFlightsAction;
use App\Services\StatsimCoverageService;
use App\Services\StatsimDownloadService;
use Carbon\CarbonImmutable;
use Filament\Actions\Action;
use Filament\Pages\Page;
use Livewire\Attributes\Computed;
use Livewire\Attributes\Url;

/**
 * A calendar of the days of StatSim flights stored locally, with a button to download more.
 *
 * The page only holds what is on screen (the year). StatsimCoverageService reads the
 * calendar and StatsimDownloadService queues downloads, through the two actions below.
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
     * While true, the calendar refreshes itself every few seconds.
     */
    #[Computed]
    public function isDownloading(): bool
    {
        return $this->coverage['summary']['in_progress'] > 0 || app(StatsimDownloadService::class)->isRunning();
    }

    public function showYear(int $year): void
    {
        $this->year = max($this->years['min'], min($this->years['max'], $year));

        unset($this->coverage, $this->isDownloading);
    }

    /**
     * Tooltip and screen-reader text of a day: "Tue 3 Nov 2026 · Downloaded · 12,480 flights".
     *
     * @param  array{date: string, state: CoverageState, flights: int, error: ?string}  $day
     */
    public function describeDay(array $day): string
    {
        return collect([
            CarbonImmutable::parse($day['date'], 'UTC')->format('D j M Y'),
            $day['state']->label(),
            $day['flights'] > 0 ? number_format($day['flights']).' flights' : null,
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
