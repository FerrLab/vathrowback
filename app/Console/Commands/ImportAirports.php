<?php

namespace App\Console\Commands;

use App\Models\Airport;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use SplFileObject;

class ImportAirports extends Command
{
    protected $signature = 'airports:import
        {--file= : Read an OurAirports airports.csv from disk instead of downloading it}';

    protected $description = 'Import airports (ICAO, name, city, latitude, longitude, altitude) from OurAirports';

    private const CHUNK = 1000;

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

    public function handle(): int
    {
        $path = $this->option('file') ?: $this->download();

        if (! $path || ! is_readable($path)) {
            $this->error('Could not read the airports CSV.');

            return self::FAILURE;
        }

        $airports = $this->parse($path);

        if ($this->option('file') === null) {
            @unlink($path);
        }

        $now = now();
        $bar = $this->output->createProgressBar(count($airports));

        collect($airports)
            ->map(fn ($airport) => [...$airport, 'created_at' => $now, 'updated_at' => $now])
            ->chunk(self::CHUNK)
            ->each(function ($chunk) use ($bar) {
                Airport::upsert(
                    $chunk->values()->all(),
                    ['icao'],
                    ['name', 'city', 'latitude', 'longitude', 'altitude', 'updated_at'],
                );
                $bar->advance($chunk->count());
            });

        $bar->finish();
        $this->newLine();
        $this->info(sprintf('Imported %d airports from OurAirports.', count($airports)));

        return self::SUCCESS;
    }

    private function download(): ?string
    {
        $url = config('services.ourairports.url');
        $path = tempnam(sys_get_temp_dir(), 'airports');

        $this->line("Downloading {$url}");

        $response = Http::timeout(120)->sink($path)->get($url);

        if (! $response->successful()) {
            $this->error("Download failed with status {$response->status()}.");
            @unlink($path);

            return null;
        }

        return $path;
    }

    /**
     * @return array<string, array{icao: string, name: string, city: ?string, latitude: float, longitude: float, altitude: ?int}>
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
                $header = $row;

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
            $icao = strtoupper(trim($airport['icao_code'] ?: $airport['gps_code'] ?: $airport['ident']));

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
            ];
        }

        return $airports;
    }
}
