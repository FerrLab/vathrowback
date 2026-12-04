<?php

namespace App\Support;

class Duration
{
    /**
     * Seconds as "1h 49m", or "12m" under an hour.
     */
    public static function human(int|string|null $seconds): string
    {
        $seconds = max(0, (int) $seconds);
        $hours = intdiv($seconds, 3600);
        $minutes = intdiv($seconds % 3600, 60);

        return $hours > 0 ? sprintf('%dh %02dm', $hours, $minutes) : "{$minutes}m";
    }

    /**
     * Seconds to the second, for times too short for human(): "38s", "1m 32s", and
     * "2h 05m" from an hour up. A dash when there is nothing to measure.
     */
    public static function precise(int|float|null $seconds): string
    {
        if ($seconds === null) {
            return '–';
        }

        if ($seconds > 0 && $seconds < 1) {
            return 'under 1s';
        }

        $seconds = max(0, (int) round($seconds));

        if ($seconds >= 3600) {
            return self::human($seconds);
        }

        [$minutes, $rest] = [intdiv($seconds, 60), $seconds % 60];

        return match (true) {
            $minutes === 0 => "{$rest}s",
            $rest === 0 => "{$minutes}m",
            default => "{$minutes}m {$rest}s",
        };
    }

    /**
     * An estimate, worded no finer than it can be known: to five seconds under two minutes,
     * to half a minute under ten, to the minute under an hour, to five minutes beyond.
     */
    public static function rough(int|float $seconds): string
    {
        $step = match (true) {
            $seconds < 120 => 5,
            $seconds < 600 => 30,
            $seconds < 3600 => 60,
            default => 300,
        };

        return self::precise(max($step, (int) (round($seconds / $step) * $step)));
    }
}
