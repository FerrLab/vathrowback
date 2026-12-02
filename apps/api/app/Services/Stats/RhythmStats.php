<?php

namespace App\Services\Stats;

use Carbon\CarbonImmutable;

/**
 * The `rhythm` section: when the member was online. Activity per day of the year, flights
 * per month, the longest streak, the favourite weekday and the peak hour.
 */
class RhythmStats
{
    public function calculate(ThrowbackActivity $activity): array
    {
        $year = $activity->year;
        $days = array_fill(0, CarbonImmutable::create($year, 1, 1, 0, 0, 0, 'UTC')->isLeapYear() ? 366 : 365, 0);
        $months = array_fill(0, 12, 0);
        $weekdays = array_fill(0, 7, 0);
        $hours = array_fill(0, 24, 0);

        // Days, weekdays and hours count flights and ATC sessions alike.
        foreach ($activity->flights->concat($activity->sessions) as $event) {
            $at = $event['at'];

            if (! $at || $at->year !== $year) {
                continue;
            }

            $days[$at->dayOfYear - 1]++;
            $weekdays[$at->dayOfWeek]++;
            $hours[$at->hour]++;
        }

        foreach ($activity->flights as $flight) {
            if ($flight['at'] && $flight['at']->year === $year) {
                $months[$flight['at']->month - 1]++;
            }
        }

        $activeDays = count(array_filter($days));
        $peak = fn (array $buckets) => $activeDays > 0 ? array_search(max($buckets), $buckets, true) : null;

        return [
            'days' => $days,
            'months' => $months,
            'active_days' => $activeDays,
            'longest_streak' => $this->longestStreak($days),
            // 0 is Sunday, 6 is Saturday.
            'favourite_weekday' => $peak($weekdays),
            // Hour of the day in UTC ("Zulu"), 0 to 23.
            'peak_hour' => $peak($hours),
            // 1 is January, by number of flights.
            'peak_month' => max($months) > 0 ? array_search(max($months), $months, true) + 1 : null,
        ];
    }

    /**
     * The most days in a row with any activity.
     *
     * @param  array<int, int>  $days
     */
    private function longestStreak(array $days): int
    {
        $streak = $longest = 0;

        foreach ($days as $count) {
            $streak = $count > 0 ? $streak + 1 : 0;
            $longest = max($longest, $streak);
        }

        return $longest;
    }
}
