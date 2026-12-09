<?php

namespace App\Services;

use App\Models\Throwback;
use App\Services\Stats\AirlineStats;
use App\Services\Stats\AirportStats;
use App\Services\Stats\AtcStats;
use App\Services\Stats\FleetStats;
use App\Services\Stats\PilotTraits;
use App\Services\Stats\RhythmStats;
use App\Services\Stats\RouteStats;
use App\Services\Stats\ThrowbackActivityLoader;
use App\Support\Geo;

/**
 * Builds the `stats` document of a throwback from its flights and ATC sessions.
 *
 * This class only puts the document together: each section is calculated by its own class
 * in App\Services\Stats, from the same ThrowbackActivity.
 *
 * The web app reads the document as-is (apps/web/src/types/throwback.ts), so bump VERSION
 * when a key changes meaning.
 */
class ThrowbackStatsCalculator
{
    public const VERSION = 1;

    public function __construct(
        private ThrowbackActivityLoader $loader,
        private AtcStats $atc,
        private FleetStats $fleet,
        private AirportStats $airports,
        private RouteStats $routes,
        private RhythmStats $rhythm,
        private AirlineStats $airline,
        private PilotTraits $traits,
        private ArchetypeResolver $archetypes,
    ) {}

    public function calculate(Throwback $throwback): array
    {
        $activity = $this->loader->load($throwback);

        $fleet = $this->fleet->calculate($activity);
        $routes = $this->routes->calculate($activity);
        $rhythm = $this->rhythm->calculate($activity);
        $airports = $this->airports->calculate($activity);
        $regions = $this->airports->regions($activity);
        $traits = $this->traits->calculate($activity, $regions['countries'], $fleet, $routes, $rhythm);

        return [
            'version' => self::VERSION,
            'totals' => [
                'online_seconds' => $activity->onlineSeconds(),
                'flights' => $activity->flights->count(),
                'airborne_seconds' => $activity->flightSeconds(),
                'atc_seconds' => $activity->atcSeconds(),
                'atc_sessions' => $activity->sessions->count(),
                'distance_nm' => $activity->distance(),
                'earth_laps' => round($activity->distance() / Geo::EARTH_CIRCUMFERENCE_NM, 1),
                'airports' => $activity->movements()->count(),
                'countries' => $regions['countries'],
                'continents' => $regions['continents'],
                'active_days' => $rhythm['active_days'],
            ],
            'atc' => $this->atc->calculate($activity),
            'fleet' => $fleet,
            'airports' => $airports,
            'routes' => $routes,
            'rhythm' => $rhythm,
            'airline' => $this->airline->calculate($activity),
            'archetype' => [
                'key' => $this->archetypes->resolve($traits),
                'night_share' => round($traits['night_share'], 2),
                'avg_leg_nm' => (int) round($traits['avg_leg_nm']),
                'hub' => $airports['home']['icao'] ?? null,
            ],
        ];
    }
}
