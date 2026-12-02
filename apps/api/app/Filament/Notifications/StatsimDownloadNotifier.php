<?php

namespace App\Filament\Notifications;

use App\Exceptions\StatsimDownloadAlreadyRunning;
use App\Support\StatsimDownloadResult;
use Closure;
use Filament\Notifications\Notification;
use InvalidArgumentException;

/**
 * Tells the admin what happened when a StatSim download was queued from the panel.
 */
class StatsimDownloadNotifier
{
    /**
     * Run $queue (a call to StatsimDownloadService::queue) and report its outcome.
     *
     * @param  Closure(): StatsimDownloadResult  $queue
     */
    public static function report(Closure $queue): void
    {
        try {
            $result = $queue();
        } catch (StatsimDownloadAlreadyRunning $e) {
            Notification::make()
                ->title('A download is already running')
                ->body('Wait for it to finish, or turn on "download again" to queue another one.')
                ->warning()
                ->send();

            return;
        } catch (InvalidArgumentException $e) {
            Notification::make()->title('Nothing was queued')->body($e->getMessage())->danger()->send();

            return;
        }

        if ($result->isEmpty()) {
            Notification::make()
                ->title('Already downloaded')
                ->body("Every day from {$result->from} to {$result->to} is already downloaded.")
                ->info()
                ->send();

            return;
        }

        Notification::make()
            ->title($result->count() === 1 ? "Queued {$result->firstDay()}" : "Queued {$result->count()} days")
            ->body(self::body($result))
            ->success()
            ->send();
    }

    private static function body(StatsimDownloadResult $result): string
    {
        $range = $result->count() === 1 ? '' : "From {$result->firstDay()} to {$result->lastDay()}. ";
        $skipped = $result->skipped > 0 ? "Skipped {$result->skipped} day(s) already downloaded. " : '';

        return $range.$skipped.'The calendar updates as the "statsim" queue works through them.';
    }
}
