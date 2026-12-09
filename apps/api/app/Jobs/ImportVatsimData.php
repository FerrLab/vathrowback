<?php

namespace App\Jobs;

use App\Enum\VatsimImport\Status;
use App\Models\VatsimImport;
use App\Services\Vatsim\VatsimImporter;
use App\Support\Queues;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;
use Throwable;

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

        // The redis connection gives a job 90 seconds before it hands it to a second worker.
        if (config('queue.default') === 'redis') {
            $this->onConnection('redis-long');
        }
    }

    public function handle(VatsimImporter $importer): void
    {
        $importer->import($this->import->source, $this->import);
    }

    /**
     * The worker gave up on the job (it timed out, or was killed) before the importer could say so:
     * the import must not stay "Importing" for ever, nor keep the next one out.
     */
    public function failed(?Throwable $exception): void
    {
        $import = $this->import->fresh();

        if (! $import || in_array($import->status, [Status::DONE, Status::FAILED], true)) {
            return;
        }

        $import->update([
            'status' => Status::FAILED,
            'error' => mb_substr($exception?->getMessage() ?: 'The import was stopped before it finished.', 0, 2000),
            'completed_at' => now(),
        ]);

        Cache::lock(VatsimImporter::LOCK)->forceRelease();
    }
}
