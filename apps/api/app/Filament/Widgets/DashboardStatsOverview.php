<?php

namespace App\Filament\Widgets;

use App\Models\DiscardedFlights;
use App\Models\FetchTask;
use App\Models\Request as RequestModel;
use App\Models\Throwback;
// Avoid collision with Illuminate\\Http\\Request
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class DashboardStatsOverview extends StatsOverviewWidget
{
    protected int|string|array $columnSpan = 'full';

    /** Under the pipeline. */
    protected static ?int $sort = 2;

    protected function getStats(): array
    {
        return [
            Stat::make('Throwbacks', number_format(Throwback::count()))
                ->description('Total Throwbacks')
                ->color('warning')
                ->icon('heroicon-o-backward'),

            Stat::make('Requests', number_format(RequestModel::count()))
                ->description('Total Requests to Statsim')
                ->color('info')
                ->icon('heroicon-o-arrow-down-tray'),

            Stat::make('Fetch Tasks', number_format(FetchTask::count()))
                ->description('Total Fetch Tasks')
                ->color('success')
                ->icon('heroicon-o-cloud-arrow-down'),

            Stat::make('Discarded Flights', number_format(DiscardedFlights::count()))
                ->description('Total Discarded Flights')
                ->color('danger')
                ->icon('heroicon-o-x-circle'),
        ];
    }
}
