<?php

namespace App\Services\Stats;

use App\Services\AirportDirectory;

/**
 * The `routes` section: the most flown route, the longest and shortest flights, and the network.
 * A route has a direction: A to B and B to A are counted separately.
 */
class RouteStats
{
    /** Routes sent to the web app to draw the network map. */
    private const NETWORK_ROUTES = 40;

    public function __construct(private AirportDirectory $airports) {}

    public function calculate(ThrowbackActivity $activity): array
    {
        $legs = $activity->flights->filter(fn ($flight) => $flight['dep'] && $flight['dest']);

        $routes = $legs->groupBy(fn ($flight) => $flight['dep'].'-'.$flight['dest'])
            ->map(fn ($group) => [
                'departure' => $group->first()['dep'],
                'destination' => $group->first()['dest'],
                'count' => $group->count(),
                'distance_nm' => (int) $group->max('distance'),
                'avg_seconds' => (int) round($group->avg('seconds')),
            ])
            ->sortBy([['count', 'desc'], ['distance_nm', 'desc']])
            ->values();

        // Only flights between two known, different airports have a distance to compare.
        // The longest flight is the one with the most hours, not the most miles: distance only breaks a tie.
        $measured = $legs->filter(fn ($flight) => $flight['distance'] > 0 && $flight['dep'] !== $flight['dest']);
        $top = $routes->first();

        return [
            'count' => $routes->count(),
            'top' => $top ? [
                ...$top,
                'departure_name' => $this->airports->find($top['departure'])['name'] ?? null,
                'destination_name' => $this->airports->find($top['destination'])['name'] ?? null,
                'share' => round($top['count'] / max(1, $legs->count()), 2),
            ] : null,
            'longest' => $this->leg($measured->sortBy([['seconds', 'desc'], ['distance', 'desc']])->first()),
            'shortest' => $this->leg($measured->sortBy('distance')->first()),
            'network' => $routes->take(self::NETWORK_ROUTES)->map(fn ($route) => [
                'departure' => $route['departure'],
                'destination' => $route['destination'],
                'count' => $route['count'],
            ])->all(),
        ];
    }

    private function leg(?array $flight): ?array
    {
        return $flight ? [
            'departure' => $flight['dep'],
            'destination' => $flight['dest'],
            'distance_nm' => $flight['distance'],
            'seconds' => $flight['seconds'],
            'aircraft' => $flight['aircraft'],
        ] : null;
    }
}
