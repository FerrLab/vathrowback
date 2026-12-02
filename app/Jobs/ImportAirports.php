<?php

namespace App\Jobs;

use App\Services\AirportImporter;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

/**
 * Imports an airports CSV uploaded in the admin panel, then deletes the upload.
 */
class ImportAirports implements ShouldQueue
{
    use Queueable;

    public $timeout = 300;

    public $tries = 1;

    public function __construct(public string $disk, public string $path) {}

    public function handle(AirportImporter $importer): void
    {
        try {
            $count = $importer->import(Storage::disk($this->disk)->path($this->path));

            Log::info("Imported {$count} airports from {$this->path}.");
        } finally {
            Storage::disk($this->disk)->delete($this->path);
        }
    }
}
