<?php

namespace App\Filament\Actions;

use App\Filament\Notifications\StatsimDownloadNotifier;
use App\Services\StatsimDownloadService;
use Carbon\CarbonImmutable;
use Filament\Actions\Action;

/**
 * Download one day again, from a click on the coverage calendar.
 * Mount it with the day as argument: mountAction('downloadDay', { date: '2026-11-03' }).
 */
class DownloadStatsimDayAction
{
    public const NAME = 'downloadDay';

    public static function make(): Action
    {
        return Action::make(self::NAME)
            ->requiresConfirmation()
            // A download, not a warning: replace the default warning triangle.
            ->modalIcon('heroicon-o-arrow-down-tray')
            ->modalIconColor('primary')
            ->modalHeading(fn (array $arguments) => 'Download '.(self::day($arguments)?->format('j F Y') ?? 'this day').'?')
            ->modalDescription('The flights of this day are downloaded again. Flights already stored are updated, not duplicated.')
            ->modalSubmitActionLabel('Download')
            ->action(function (array $arguments, StatsimDownloadService $downloads): void {
                if (! $day = self::day($arguments)) {
                    return;
                }

                // Forced: the point is to download a day again, even one marked as done.
                StatsimDownloadNotifier::report(fn () => $downloads->queue($day, $day, force: true));
            });
    }

    /**
     * The day sent by the browser, or null when it isn't a valid date.
     */
    private static function day(array $arguments): ?CarbonImmutable
    {
        $date = (string) ($arguments['date'] ?? '');

        if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            return null;
        }

        return rescue(fn () => CarbonImmutable::createFromFormat('!Y-m-d', $date, 'UTC'), null, report: false) ?: null;
    }
}
