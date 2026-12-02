<?php

namespace App\Services\Stats;

use Illuminate\Support\Collection;

/**
 * Everything a member did in one year, cleaned up and ready to count: the input of every
 * stats section. Built by ThrowbackActivityLoader.
 *
 * A flight is an array with:
 *   dep, dest      ?string  ICAO codes, null when the flight plan had none
 *   aircraft       ?string  ICAO type ("A20N")
 *   altitude       ?int     cruise altitude in feet
 *   callsign       string   upper case
 *   at             ?CarbonImmutable  when it departed (UTC)
 *   seconds        int      flight time
 *   distance       int      great circle, in nautical miles (0 when unknown)
 *   local_hour     ?int     hour of departure in solar time at the departure airport
 *
 * An ATC session is an array with callsign, at (when it started, UTC) and seconds.
 */
final class ThrowbackActivity
{
    private ?Collection $movements = null;

    public function __construct(
        public readonly int $year,
        public readonly Collection $flights,
        public readonly Collection $sessions,
    ) {}

    public function flightSeconds(): int
    {
        return (int) $this->flights->sum('seconds');
    }

    public function atcSeconds(): int
    {
        return (int) $this->sessions->sum('seconds');
    }

    public function onlineSeconds(): int
    {
        return $this->flightSeconds() + $this->atcSeconds();
    }

    public function distance(): int
    {
        return (int) $this->flights->sum('distance');
    }

    /**
     * Departures plus arrivals for each airport, busiest first.
     *
     * @return Collection<string, int> keyed by ICAO code
     */
    public function movements(): Collection
    {
        return $this->movements ??= $this->flights->pluck('dep')
            ->merge($this->flights->pluck('dest'))
            ->filter()
            ->countBy()
            ->sortDesc();
    }
}
