<?php

namespace App\Services\Stats;

use App\Services\AirportDirectory;
use Illuminate\Support\Collection;

/**
 * The `airports` section: home base, top departures and arrivals, continents, the points of
 * the map and the airports visited for the first time.
 */
class AirportStats
{
    private const TOP_AIRPORTS = 5;

    /** Enough for the map; more only makes the response heavier. */
    private const MAP_POINTS = 250;

    public function __construct(private AirportDirectory $airports) {}

    public function calculate(ThrowbackActivity $activity): array
    {
        $movements = $activity->movements();
        $home = $movements->keys()->first();
        $homeAirport = $this->airports->find($home);

        return [
            'home' => $home ? [
                'icao' => $home,
                'name' => $homeAirport['name'] ?? null,
                'city' => $homeAirport['city'] ?? null,
                'movements' => $movements->first(),
            ] : null,
            'departures' => $this->busiest($activity->flights, 'dep'),
            'arrivals' => $this->busiest($activity->flights, 'dest'),
            'continents' => $this->known($activity)->pluck('continent')->filter()->countBy()->sortDesc()
                ->map(fn ($count, $code) => ['code' => $code, 'airports' => $count])->values()->all(),
            'points' => $this->points($movements),
        ];
    }

    /**
     * How many countries and continents the member's airports are in.
     *
     * @return array{countries: int, continents: int}
     */
    public function regions(ThrowbackActivity $activity): array
    {
        $known = $this->known($activity);

        return [
            'countries' => $known->pluck('country')->filter()->unique()->count(),
            'continents' => $known->pluck('continent')->filter()->unique()->count(),
        ];
    }

    /**
     * The visited airports found in the airports table.
     */
    private function known(ThrowbackActivity $activity): Collection
    {
        return $activity->movements()->keys()->map(fn ($icao) => $this->airports->find($icao))->filter();
    }

    private function busiest(Collection $flights, string $end): array
    {
        return $flights->pluck($end)->filter()->countBy()->sortDesc()->take(self::TOP_AIRPORTS)
            ->map(fn ($count, $icao) => ['icao' => $icao, 'count' => $count])->values()->all();
    }

    private function points(Collection $movements): array
    {
        return $movements->take(self::MAP_POINTS)
            ->map(function ($count, $icao) {
                $airport = $this->airports->find($icao);

                return $airport ? ['icao' => $icao, 'lat' => round($airport['lat'], 3), 'lon' => round($airport['lon'], 3), 'movements' => $count] : null;
            })
            ->filter()->values()->all();
    }
}
