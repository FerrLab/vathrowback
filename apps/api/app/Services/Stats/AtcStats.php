<?php

namespace App\Services\Stats;

use App\Support\AtcCallsign;

/**
 * The `atc` section: home position, hours by facility, longest session, busiest month.
 */
class AtcStats
{
    private const TOP_POSITIONS = 5;

    /**
     * @return array<string, mixed>|null null for a member who never controlled
     */
    public function calculate(ThrowbackActivity $activity): ?array
    {
        $sessions = $activity->sessions;

        if ($sessions->isEmpty()) {
            return null;
        }

        $positions = $sessions->groupBy('callsign')
            ->map(fn ($group, $callsign) => ['callsign' => $callsign, 'seconds' => (int) $group->sum('seconds'), 'sessions' => $group->count()])
            ->sortByDesc('seconds')
            ->values();

        $ladder = array_fill_keys(array_unique(array_values(AtcCallsign::LADDER)), 0);

        foreach ($sessions as $session) {
            if ($rung = AtcCallsign::rung($session['callsign'])) {
                $ladder[$rung] += $session['seconds'];
            }
        }

        $longest = $sessions->sortByDesc('seconds')->first();

        $months = $sessions->filter(fn ($session) => $session['at'])
            ->groupBy(fn ($session) => $session['at']->month)
            ->map(fn ($group) => (int) $group->sum('seconds'))
            ->sortDesc();

        return [
            'positions' => $positions->count(),
            'home' => $positions->first(),
            'top' => $positions->take(self::TOP_POSITIONS)->all(),
            'ladder' => collect($ladder)->map(fn ($seconds, $facility) => ['facility' => $facility, 'seconds' => $seconds])->values()->all(),
            'longest_session' => [
                'callsign' => $longest['callsign'],
                'seconds' => $longest['seconds'],
                'date' => $longest['at']?->toDateString(),
            ],
            'busiest_month' => $months->isEmpty() ? null : ['month' => $months->keys()->first(), 'seconds' => $months->first()],
        ];
    }
}
