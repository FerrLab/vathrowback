<?php

namespace App\Services;

use App\Models\Throwback;
use Illuminate\Support\Facades\DB;

/**
 * Stores the stats document of a throwback.
 *
 * The queue job, the throwback:stats command and the admin panel's "Recalculate stats"
 * action all go through here; ThrowbackStatsCalculator only does the maths.
 */
class ThrowbackStatsService
{
    public function __construct(
        private ThrowbackStatsCalculator $calculator,
        private AirportDirectory $airports,
    ) {}

    /**
     * Calculate the stats from the throwback's flights and ATC sessions, and save them.
     */
    public function refresh(Throwback $throwback): array
    {
        $stats = $this->calculator->calculate($throwback);

        $throwback->update([
            'stats' => $stats,
            'online_seconds' => $stats['totals']['online_seconds'],
        ]);

        return $stats;
    }

    /**
     * For throwbacks that already exist: fill in the flight distances stored as 0, then refresh.
     *
     * Distances are 0 when the flight was fetched before distances were calculated, or before
     * its airports were imported.
     */
    public function recalculate(Throwback $throwback): array
    {
        $this->backfillDistances($throwback);

        return $this->refresh($throwback);
    }

    /**
     * @return int the number of flights that got a distance
     */
    private function backfillDistances(Throwback $throwback): int
    {
        $flights = DB::table('flights')
            ->where('throwback_id', $throwback->id)
            ->where('distance', 0)
            ->get(['id', 'departure', 'destination']);

        $this->airports->preload($flights->pluck('departure')->merge($flights->pluck('destination')));

        $updated = 0;

        foreach ($flights as $flight) {
            $distance = $this->airports->distanceNm($flight->departure, $flight->destination);

            if ($distance > 0) {
                DB::table('flights')->where('id', $flight->id)->update(['distance' => $distance]);
                $updated++;
            }
        }

        return $updated;
    }
}
