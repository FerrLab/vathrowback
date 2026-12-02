<?php

namespace App\Services\Stats;

use App\Support\AircraftCategory;

/**
 * The `fleet` section: most flown types, aircraft groups, highest cruise.
 */
class FleetStats
{
    private const TOP_TYPES = 5;

    public function calculate(ThrowbackActivity $activity): array
    {
        $flights = $activity->flights;
        $withType = $flights->filter(fn ($flight) => $flight['aircraft']);
        $total = max(1, $flights->count());

        $types = $withType->groupBy('aircraft')
            ->map(fn ($group, $icao) => [
                'icao' => $icao,
                'flights' => $group->count(),
                'seconds' => (int) $group->sum('seconds'),
                'share' => round($group->count() / $total, 2),
            ])
            ->sortBy([['flights', 'desc'], ['seconds', 'desc']])
            ->values();

        $rest = $types->slice(self::TOP_TYPES);

        $categories = $withType
            ->countBy(fn ($flight) => AircraftCategory::for($flight['aircraft']))
            ->sortDesc()
            ->map(fn ($count, $key) => ['key' => $key, 'flights' => $count])
            ->values();

        $highest = $flights->filter(fn ($flight) => $flight['altitude'])->sortByDesc('altitude')->first();

        return [
            'types' => $types->count(),
            'top' => $types->take(self::TOP_TYPES)->all(),
            'rest' => ['types' => $rest->count(), 'flights' => (int) $rest->sum('flights')],
            'categories' => $categories->all(),
            'highest_cruise' => $highest ? ['altitude' => $highest['altitude'], 'aircraft' => $highest['aircraft']] : null,
        ];
    }
}
