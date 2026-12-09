<?php

namespace App\Filament\Widgets;

use App\Models\DiscardedFlights;
use App\Models\FetchTask;
use App\Models\Throwback;
use App\Models\VatsimConnection;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\DB;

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

            Stat::make('Connections', number_format(self::connections()))
                ->description('VATSIM connections imported')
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

    /**
     * Millions of rows: PostgreSQL's own estimate is instant, and close enough for a tile.
     */
    private static function connections(): int
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            $estimate = (int) DB::scalar("select reltuples::bigint from pg_class where relname = 'vatsim_connections'");

            if ($estimate > 0) {
                return $estimate;
            }
        }

        return VatsimConnection::count();
    }
}
