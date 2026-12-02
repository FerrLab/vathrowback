<?php

namespace App\Services;

use App\Models\Airport;
use App\Support\Geo;

/**
 * Looks airports up by ICAO code, keeping what it has already read in memory.
 */
class AirportDirectory
{
    /** @var array<string, array{icao: string, name: string, city: ?string, lat: float, lon: float, country: ?string, continent: ?string}|null> */
    private array $airports = [];

    /**
     * Reads several airports in one query, so later lookups don't hit the database.
     *
     * @param  iterable<string|null>  $icaos
     */
    public function preload(iterable $icaos): void
    {
        $missing = collect($icaos)
            ->map(fn ($icao) => self::normalize($icao))
            ->filter()
            ->unique()
            ->reject(fn ($icao) => array_key_exists($icao, $this->airports))
            ->values();

        foreach ($missing->chunk(500) as $chunk) {
            foreach ($chunk as $icao) {
                $this->airports[$icao] = null;
            }

            Airport::whereIn('icao', $chunk->all())->get()->each(function (Airport $airport) {
                $this->airports[$airport->icao] = [
                    'icao' => $airport->icao,
                    'name' => $airport->name,
                    'city' => $airport->city,
                    'lat' => $airport->latitude,
                    'lon' => $airport->longitude,
                    'country' => $airport->country,
                    'continent' => $airport->continent,
                ];
            });
        }
    }

    /**
     * @return array{icao: string, name: string, city: ?string, lat: float, lon: float, country: ?string, continent: ?string}|null
     */
    public function find(?string $icao): ?array
    {
        $icao = self::normalize($icao);

        if ($icao === null) {
            return null;
        }

        if (! array_key_exists($icao, $this->airports)) {
            $this->preload([$icao]);
        }

        return $this->airports[$icao];
    }

    /**
     * Great-circle distance in nautical miles, or 0 when either airport is unknown.
     */
    public function distanceNm(?string $from, ?string $to): int
    {
        $a = $this->find($from);
        $b = $this->find($to);

        if (! $a || ! $b) {
            return 0;
        }

        return (int) round(Geo::distanceNm($a['lat'], $a['lon'], $b['lat'], $b['lon']));
    }

    /**
     * Flight plans without an airport are stored as the text "NULL".
     */
    public static function normalize(?string $icao): ?string
    {
        $icao = strtoupper(trim((string) $icao));

        return $icao === '' || $icao === 'NULL' ? null : $icao;
    }
}
