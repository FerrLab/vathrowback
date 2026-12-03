<?php

namespace App\Console\Commands;

use App\Services\AirportImporter;
use Illuminate\Console\Command;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;

class ImportAirports extends Command
{
    protected $signature = 'airports:import
        {file? : Path to an OurAirports airports.csv. Without it, the current file is downloaded from OurAirports}';

    protected $description = 'Import airports (ICAO, name, city, latitude, longitude, altitude) from OurAirports, or from an airports.csv on disk';

    public function handle(AirportImporter $importer): int
    {
        $path = $this->argument('file');

        if ($path !== null && ! is_readable($path)) {
            $this->error("Cannot read {$path}.");

            return self::FAILURE;
        }

        try {
            $count = $path === null ? $importer->importFromOurAirports() : $importer->import($path);
        } catch (\InvalidArgumentException|RequestException|ConnectionException $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }

        $this->info("Imported {$count} airports.");

        return self::SUCCESS;
    }
}
