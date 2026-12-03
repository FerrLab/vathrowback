<?php

namespace App\Jobs;

use App\Services\AirportImporter;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

/**
 * Downloads the current airports.csv from OurAirports and imports it.
 *
 * The job fetches the file itself. It must not be handed a file saved by the web container:
 * a queue container has a disk of its own and would not find it.
 */
class ImportAirports implements ShouldQueue
{
    use Queueable;

    public $timeout = 300;

    public $tries = 1;

    public function handle(AirportImporter $importer): void
    {
        $count = $importer->importFromOurAirports();

        Log::info("Imported {$count} airports from OurAirports.");
    }
}
