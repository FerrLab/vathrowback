<?php

namespace App\Filament\Actions;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use App\Services\ThrowbackStatsService;
use Filament\Actions\Action;
use Filament\Notifications\Notification;

/**
 * "Recalculate stats" on a finished throwback, the same as `php artisan throwback:stats {cid}`.
 */
class RecalculateThrowbackStatsAction
{
    public static function make(): Action
    {
        return Action::make('recalculateStats')
            ->label('Recalculate stats')
            ->icon('heroicon-o-calculator')
            ->color('gray')
            ->visible(fn (Throwback $record) => $record->status === Status::DONE)
            ->action(function (Throwback $record, ThrowbackStatsService $stats): void {
                $totals = $stats->recalculate($record)['totals'];

                Notification::make()
                    ->title("Stats recalculated for CID {$record->cid}")
                    ->body(sprintf('%d flights, %s nm, %d ATC sessions.', $totals['flights'], number_format($totals['distance_nm']), $totals['atc_sessions']))
                    ->success()
                    ->send();
            });
    }
}
