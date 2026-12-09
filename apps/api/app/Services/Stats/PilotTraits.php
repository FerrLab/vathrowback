<?php

namespace App\Services\Stats;

use App\Support\AircraftCategory;

/**
 * Measures how a member flies: the numbers ArchetypeResolver picks an archetype from.
 * Shares are between 0 and 1.
 */
class PilotTraits
{
    /**
     * @param  int  $countries  from AirportStats::regions()
     * @param  array  $fleet  the `fleet` section
     * @param  array  $routes  the `routes` section
     * @param  array  $rhythm  the `rhythm` section
     * @return array{
     *     flights: int, flight_seconds: int, atc_seconds: int, countries: int, types: int, active_days: int,
     *     avg_leg_nm: float, night_share: float, dawn_share: float, weekend_share: float,
     *     wide_share: float, ga_share: float, top_route_share: float, no_plan_share: float
     * }
     */
    public function calculate(ThrowbackActivity $activity, int $countries, array $fleet, array $routes, array $rhythm): array
    {
        $flights = $activity->flights;
        $count = $flights->count();

        $share = fn (callable $test) => $count > 0 ? $flights->filter($test)->count() / $count : 0.0;
        $categoryShare = fn (string $key) => (collect($fleet['categories'])->firstWhere('key', $key)['flights'] ?? 0) / max(1, $count);

        return [
            'flights' => $count,
            'flight_seconds' => $activity->flightSeconds(),
            'atc_seconds' => $activity->atcSeconds(),
            'countries' => $countries,
            'types' => $fleet['types'],
            'active_days' => $rhythm['active_days'],
            'avg_leg_nm' => (float) ($flights->filter(fn ($flight) => $flight['distance'] > 0)->avg('distance') ?? 0),
            // Local solar time at the departure airport: night is 20:00 to 05:00, dawn 05:00 to 09:00.
            'night_share' => $share(fn ($flight) => $flight['local_hour'] !== null && ($flight['local_hour'] >= 20 || $flight['local_hour'] < 5)),
            'dawn_share' => $share(fn ($flight) => $flight['local_hour'] !== null && $flight['local_hour'] >= 5 && $flight['local_hour'] < 9),
            'weekend_share' => $share(fn ($flight) => $flight['at'] && in_array($flight['at']->dayOfWeek, [0, 6], true)),
            'wide_share' => $categoryShare(AircraftCategory::WIDE),
            'ga_share' => $categoryShare(AircraftCategory::GA),
            'top_route_share' => (float) ($routes['top']['share'] ?? 0),
            // A flight without a flight plan has neither airport.
            'no_plan_share' => $share(fn ($flight) => $flight['dep'] === null && $flight['dest'] === null),
        ];
    }
}
