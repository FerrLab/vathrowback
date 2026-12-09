<?php

namespace App\Services;

/**
 * Picks the "pilot archetype" shown on the persona slide.
 *
 * Rules are checked from the most specific to the most generic and the first match
 * wins. The web app owns the names and descriptions (apps/web, i18n `archetypes`),
 * so a key added here needs an entry there.
 */
class ArchetypeResolver
{
    public const KEYS = [
        'tower_voice', 'double_agent', 'free_spirit', 'globetrotter', 'long_haul_night_owl', 'heavy_hauler',
        'air_bridge_regular', 'pattern_rat', 'night_owl', 'dawn_patrol', 'weekend_warrior',
        'type_collector', 'daily_driver', 'puddle_jumper', 'line_captain', 'sunday_flyer',
    ];

    /**
     * @param  array{
     *     flights: int, flight_seconds: int, atc_seconds: int, countries: int, types: int, active_days: int,
     *     avg_leg_nm: float, night_share: float, dawn_share: float, weekend_share: float,
     *     wide_share: float, ga_share: float, top_route_share: float, no_plan_share: float
     * }  $t
     */
    public function resolve(array $t): string
    {
        $online = $t['flight_seconds'] + $t['atc_seconds'];
        $atcShare = $online > 0 ? $t['atc_seconds'] / $online : 0;

        return match (true) {
            // More time giving clearances than receiving them.
            $atcShare >= 0.6 => 'tower_voice',
            // A serious amount of both sides of the frequency.
            $atcShare >= 0.3 && $t['flights'] >= 20 => 'double_agent',
            // Barely flew: don't pretend otherwise.
            $t['flights'] < 12 => 'sunday_flyer',
            // Half the flights or more without a flight plan: nothing else is known about those.
            $t['no_plan_share'] >= 0.5 => 'free_spirit',
            $t['countries'] >= 12 => 'globetrotter',
            $t['avg_leg_nm'] >= 1200 && $t['night_share'] >= 0.45 => 'long_haul_night_owl',
            $t['wide_share'] >= 0.5 || $t['avg_leg_nm'] >= 1800 => 'heavy_hauler',
            $t['top_route_share'] >= 0.3 => 'air_bridge_regular',
            $t['ga_share'] >= 0.5 => 'pattern_rat',
            $t['night_share'] >= 0.55 => 'night_owl',
            $t['dawn_share'] >= 0.35 => 'dawn_patrol',
            $t['weekend_share'] >= 0.6 => 'weekend_warrior',
            $t['types'] >= 10 => 'type_collector',
            $t['active_days'] >= 150 => 'daily_driver',
            $t['avg_leg_nm'] > 0 && $t['avg_leg_nm'] < 220 => 'puddle_jumper',
            default => 'line_captain',
        };
    }
}
