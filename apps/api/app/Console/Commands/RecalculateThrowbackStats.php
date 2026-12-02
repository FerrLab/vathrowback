<?php

namespace App\Console\Commands;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use App\Services\AirportDirectory;
use App\Services\ThrowbackStatsCalculator;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class RecalculateThrowbackStats extends Command
{
    protected $signature = 'throwback:stats
        {cid? : Only this member. Without it, every finished throwback of the year}
        {--year= : Year to recalculate (defaults to the current throwback year)}';

    protected $description = 'Recalculate flight distances and the stats document of finished throwbacks';

    public function handle(ThrowbackStatsCalculator $calculator, AirportDirectory $airports): int
    {
        $throwbacks = Throwback::where('status', Status::DONE)
            ->where('year', (int) ($this->option('year') ?: Throwback::currentYear()))
            ->when($this->argument('cid'), fn ($query, $cid) => $query->where('cid', $cid))
            ->get();

        if ($throwbacks->isEmpty()) {
            $this->warn('No finished throwbacks found.');

            return self::SUCCESS;
        }

        $this->withProgressBar($throwbacks, function (Throwback $throwback) use ($calculator, $airports) {
            // Flights fetched before distances were calculated have 0 stored.
            $flights = DB::table('flights')->where('throwback_id', $throwback->id)->where('distance', 0)->get(['id', 'departure', 'destination']);
            $airports->preload($flights->pluck('departure')->merge($flights->pluck('destination')));

            foreach ($flights as $flight) {
                if ($distance = $airports->distanceNm($flight->departure, $flight->destination)) {
                    DB::table('flights')->where('id', $flight->id)->update(['distance' => $distance]);
                }
            }

            $stats = $calculator->calculate($throwback);
            $throwback->update(['stats' => $stats, 'online_seconds' => $stats['totals']['online_seconds']]);
        });

        $this->newLine(2);
        $this->info("Recalculated {$throwbacks->count()} throwback(s).");

        return self::SUCCESS;
    }
}
