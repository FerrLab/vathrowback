<?php

namespace App\Console\Commands;

use App\Services\AirportImporter;
use Illuminate\Console\Command;

class ImportAirports extends Command
{
    protected $signature = 'airports:import {file : Path to an OurAirports airports.csv}';

    protected $description = 'Import airports (ICAO, name, city, latitude, longitude, altitude) from an OurAirports airports.csv';

    public function handle(AirportImporter $importer): int
    {
        $path = $this->argument('file');

        if (! is_readable($path)) {
            $this->error("Cannot read {$path}.");

            return self::FAILURE;
        }

        try {
            $count = $importer->import($path);
        } catch (\InvalidArgumentException $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }

        $this->info("Imported {$count} airports.");

        return self::SUCCESS;
    }
}
