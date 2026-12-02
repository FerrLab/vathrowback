<?php

namespace App\Support;

class Geo
{
    private const EARTH_RADIUS_NM = 3440.065;

    /** Nautical miles around the Earth at the equator. */
    public const EARTH_CIRCUMFERENCE_NM = 21600;

    /**
     * Great-circle distance between two points, in nautical miles.
     */
    public static function distanceNm(float $lat1, float $lon1, float $lat2, float $lon2): float
    {
        $phi1 = deg2rad($lat1);
        $phi2 = deg2rad($lat2);
        $dPhi = deg2rad($lat2 - $lat1);
        $dLambda = deg2rad($lon2 - $lon1);

        $a = sin($dPhi / 2) ** 2 + cos($phi1) * cos($phi2) * sin($dLambda / 2) ** 2;

        return self::EARTH_RADIUS_NM * 2 * atan2(sqrt($a), sqrt(1 - $a));
    }
}
