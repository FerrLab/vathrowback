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
}
