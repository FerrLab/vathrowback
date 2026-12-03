<?php

namespace App\Filament\Actions;

use App\Filament\Notifications\StatsimDownloadNotifier;
use App\Services\StatsimDownloadService;
use Filament\Actions\Action;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\Toggle;

/**
 * "Download flights": queue a range of days, the same as `php artisan statsim:download-flights`.
 */
class DownloadStatsimFlightsAction
{
    public static function make(): Action
    {
        return Action::make('downloadStatsimFlights')
            ->label('Download flights')
            ->icon('heroicon-o-arrow-down-tray')
            ->modalHeading('Download StatSim flights')
            ->modalDescription('Queues one job per day on the "statsim" queue. The days download independently, as many at once as the queue has workers. A day takes about 12 seconds.')
            ->modalSubmitActionLabel('Queue download')
            ->fillForm(function (StatsimDownloadService $downloads): array {
                [$from, $to] = $downloads->defaultRange();

                return ['from' => $from->toDateString(), 'to' => $to->toDateString(), 'force' => false];
            })
            ->schema([
                DatePicker::make('from')->label('First day')->required()->maxDate(fn () => now('UTC')->endOfDay()),
                DatePicker::make('to')->label('Last day')->required()->afterOrEqual('from')->maxDate(fn () => now('UTC')->endOfDay()),
                Toggle::make('force')
                    ->label('Download again')
                    ->helperText('Includes days that are already downloaded. A day that is still waiting on the queue is never queued twice.'),
            ])
            ->action(fn (array $data, StatsimDownloadService $downloads) => StatsimDownloadNotifier::report(
                fn () => $downloads->queue($data['from'], $data['to'], (bool) ($data['force'] ?? false)),
            ));
    }
}
