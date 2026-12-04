<?php

namespace App\Services;

use App\Enum\Throwback\Status;
use App\Models\Flight;
use App\Models\Throwback;
use Illuminate\Support\Facades\Cache;

/**
 * What the recaps of a year add up to: how many were delivered, and the flights and hours
 * online they cover. The web app shows it on its landing page.
 */
class RecapTotalsService
{
    /** Every visit to the landing page asks: the totals are counted at most this often. */
    private const SUMMARY_SECONDS = 300;

    /**
     * @return array{year: int, recaps: int, flights: int, hours_online: int}
     */
    public function summary(int $year): array
    {
        return Cache::remember("throwback:totals:{$year}", self::SUMMARY_SECONDS, function () use ($year) {
            $delivered = Throwback::query()->where('year', $year)->where('status', Status::DONE);

            return [
                'year' => $year,
                'recaps' => (clone $delivered)->count(),
                'flights' => Flight::query()->whereIn('throwback_id', (clone $delivered)->select('id'))->count(),
                'hours_online' => intdiv((int) (clone $delivered)->sum('online_seconds'), 3600),
            ];
        });
    }
}
