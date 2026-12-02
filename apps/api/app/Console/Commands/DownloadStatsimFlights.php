<?php

namespace App\Console\Commands;

use App\Exceptions\StatsimDownloadAlreadyRunning;
use App\Services\StatsimDownloadService;
use Illuminate\Console\Command;
use InvalidArgumentException;

class DownloadStatsimFlights extends Command
{
    protected $signature = 'statsim:download-flights
        {--from= : First day to download (YYYY-MM-DD). Defaults to January 1st of last year}
        {--to= : Last day to download (YYYY-MM-DD). Defaults to today}
        {--force : Download days again even if they were already completed}';

    protected $description = 'Queue a sequential batch that downloads every VATSIM flight from StatSim, one day per job';

    public function handle(StatsimDownloadService $downloads): int
    {
        [$defaultFrom, $defaultTo] = $downloads->defaultRange();

        try {
            $result = $downloads->queue(
                $this->option('from') ?: $defaultFrom,
                $this->option('to') ?: $defaultTo,
                (bool) $this->option('force'),
            );
        } catch (StatsimDownloadAlreadyRunning $e) {
            $this->warn($e->getMessage().' Use --force to queue another one.');

            return self::SUCCESS;
        } catch (InvalidArgumentException $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }

        if ($result->isEmpty()) {
            $this->info("Every day from {$result->from} to {$result->to} is already downloaded.");

            return self::SUCCESS;
        }

        $this->info(sprintf(
            'Queued %d day(s) from %s to %s on the "statsim" queue (batch %s). Skipped %d completed day(s).',
            $result->count(),
            $result->firstDay(),
            $result->lastDay(),
            $result->batchId,
            $result->skipped,
        ));

        return self::SUCCESS;
    }
}
