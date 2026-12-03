<?php

namespace App\Services;

use App\Models\Airport;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use SplFileObject;

/**
 * Imports airports from an OurAirports airports.csv (https://ourairports.com/data/).
 */
class AirportImporter
{
    private const CHUNK = 1000;

    /** Where a download is kept while it is imported: on the disk of the process that imports it. */
    private const DOWNLOAD_DISK = 'local';

    private const DOWNLOAD_DIRECTORY = 'airport-imports';

    /**
     * When two airports share a code, keep the bigger one.
     */
    private const TYPE_RANK = [
        'large_airport' => 6,
        'medium_airport' => 5,
        'small_airport' => 4,
        'seaplane_base' => 3,
        'heliport' => 2,
        'balloonport' => 1,
    ];

    private const REQUIRED_COLUMNS = ['ident', 'type', 'name', 'latitude_deg', 'longitude_deg', 'elevation_ft', 'municipality'];

    /**
     * Downloads the current airports.csv from OurAirports and imports it.
     *
     * The process that imports the file is the one that downloads it. Nothing is passed from
     * one container to another, so the web and queue containers need no shared disk.
     *
     * @return int the number of airports imported
     *
     * @throws RequestException|ConnectionException when the download fails
     * @throws \InvalidArgumentException when the answer is not an OurAirports airports.csv
     */
    public function importFromOurAirports(): int
    {
        $disk = Storage::disk(self::DOWNLOAD_DISK);
        $file = self::DOWNLOAD_DIRECTORY.'/'.Str::uuid().'.csv';

        $disk->makeDirectory(self::DOWNLOAD_DIRECTORY);

        try {
            // About 13 MB: written straight to the disk, not held in memory.
            Http::timeout(120)
                ->retry(3, 2000)
                ->sink($disk->path($file))
                ->get(config('services.ourairports.airports_url'))
                ->throw();

            return $this->import($disk->path($file));
        } finally {
            $disk->delete($file);
        }
    }

    /**
     * @return int the number of airports imported
     *
     * @throws \InvalidArgumentException when the file is not an OurAirports airports.csv
     */
    public function import(string $path): int
    {
        $airports = $this->parse($path);
        $now = now();

        collect($airports)
            ->map(fn ($airport) => [...$airport, 'created_at' => $now, 'updated_at' => $now])
            ->chunk(self::CHUNK)
            ->each(fn ($chunk) => Airport::upsert(
                $chunk->values()->all(),
                ['icao'],
                ['name', 'city', 'latitude', 'longitude', 'altitude', 'country', 'continent', 'updated_at'],
            ));

        return count($airports);
    }

    /**
     * @return array<string, array{icao: string, name: string, city: ?string, latitude: float, longitude: float, altitude: ?int, country: ?string, continent: ?string}>
     */
    private function parse(string $path): array
    {
        $file = new SplFileObject($path);
        $file->setFlags(SplFileObject::READ_CSV | SplFileObject::SKIP_EMPTY | SplFileObject::READ_AHEAD);

        $header = null;
        $airports = [];
        $ranks = [];

        foreach ($file as $row) {
            if ($header === null) {
                $header = array_map(fn ($column) => trim((string) $column, "\u{FEFF} \""), $row);

                if ($missing = array_diff(self::REQUIRED_COLUMNS, $header)) {
                    throw new \InvalidArgumentException(
                        'Not an OurAirports airports.csv: missing column(s) '.implode(', ', $missing).'.'
                    );
                }

                continue;
            }

            if (count($row) !== count($header)) {
                continue;
            }

            $airport = array_combine($header, $row);
            $type = $airport['type'] ?? '';

            if ($type === 'closed') {
                continue;
            }

            // VATSIM flight plans use the ICAO code; fall back to the GPS code or the OurAirports ident.
            $icao = strtoupper(trim(($airport['icao_code'] ?? '') ?: ($airport['gps_code'] ?? '') ?: $airport['ident']));

            if ($icao === '' || strlen($icao) > 8 || $airport['latitude_deg'] === '' || $airport['longitude_deg'] === '') {
                continue;
            }

            $rank = self::TYPE_RANK[$type] ?? 0;

            if (isset($ranks[$icao]) && $ranks[$icao] >= $rank) {
                continue;
            }

            $ranks[$icao] = $rank;
            $airports[$icao] = [
                'icao' => $icao,
                'name' => mb_substr($airport['name'], 0, 255),
                'city' => $airport['municipality'] !== '' ? mb_substr($airport['municipality'], 0, 255) : null,
                'latitude' => round((float) $airport['latitude_deg'], 7),
                'longitude' => round((float) $airport['longitude_deg'], 7),
                'altitude' => $airport['elevation_ft'] !== '' ? (int) $airport['elevation_ft'] : null,
                'country' => $this->code($airport['iso_country'] ?? null),
                'continent' => $this->code($airport['continent'] ?? null),
            ];
        }

        return $airports;
    }

    /**
     * A two-letter country or continent code, or null when the column is missing or empty.
     */
    private function code(?string $value): ?string
    {
        $value = strtoupper(trim((string) $value));

        return strlen($value) === 2 ? $value : null;
    }
}
