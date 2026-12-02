<?php

namespace App\Services\Stats;

/**
 * The `airline` section: the airline the member "worked for", read from the callsigns.
 */
class AirlineStats
{
    /** Fewer flights than this is a coincidence, not a favourite. */
    private const MIN_FLIGHTS = 3;

    /**
     * @return array{code: string, flights: int}|null
     */
    public function calculate(ThrowbackActivity $activity): ?array
    {
        // Airline callsigns are three letters and a flight number: "TAM3000". Registrations are skipped.
        $airlines = $activity->flights
            ->map(fn ($flight) => preg_match('/^([A-Z]{3})\d/', $flight['callsign'], $match) ? $match[1] : null)
            ->filter()
            ->countBy()
            ->sortDesc();

        return $airlines->isNotEmpty() && $airlines->first() >= self::MIN_FLIGHTS
            ? ['code' => $airlines->keys()->first(), 'flights' => $airlines->first()]
            : null;
    }
}
