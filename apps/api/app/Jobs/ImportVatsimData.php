<?php

namespace App\Jobs;

use App\Models\VatsimImport;
use App\Services\Vatsim\VatsimImporter;
use App\Support\Queues;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/**
 * Imports a VATSIM data file on the queue the imports have to themselves, for the "VATSIM data"
 * admin page. A year is some twenty million rows and takes many minutes.
 *
 * Never tried twice: an import that failed says why on the admin page, and is started again
 * from there.
 */
class ImportVatsimData implements ShouldQueue
{
    use Queueable;

    public $timeout = 7200;

    public $tries = 1;

    public $deleteWhenMissingModels = true;

    public function __construct(public VatsimImport $import)
    {
        $this->onQueue(Queues::IMPORTS);
    }

    public function handle(VatsimImporter $importer): void
    {
        $importer->import($this->import->source, $this->import);
    }
}
