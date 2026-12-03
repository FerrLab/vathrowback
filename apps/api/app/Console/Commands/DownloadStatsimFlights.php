<?php

namespace App\Console\Commands;

use App\Jobs\DownloadStatsimFlightsForDay;
use App\Services\StatsimDownloadService;
use Illuminate\Console\Command;
use InvalidArgumentException;

class DownloadStatsimFlights extends Command
{
    protected $signature = 'statsim:download-flights
        {--from= : First day to download (YYYY-MM-DD). Defaults to January 1st of last year}
        {--to= : Last day to download (YYYY-MM-DD). Defaults to today}
        {--force : Download days again even if they were already completed}';

    protected $description = 'Queue the download of every VATSIM flight from StatSim, one independent job per day';

    public function handle(StatsimDownloadService $downloads): int
    {
        [$defaultFrom, $defaultTo] = $downloads->defaultRange();

        try {
            $result = $downloads->queue(
                $this->option('from') ?: $defaultFrom,
                $this->option('to') ?: $defaultTo,
                (bool) $this->option('force'),
            );
        } catch (InvalidArgumentException $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }

        $waiting = $result->waiting > 0 ? " {$result->waiting} day(s) were already on the queue." : '';

        if ($result->isEmpty()) {
            $this->info($result->waiting > 0
                ? "Nothing new to queue from {$result->from} to {$result->to}.{$waiting}"
                : "Every day from {$result->from} to {$result->to} is already downloaded.");

            return self::SUCCESS;
        }

        $this->info(sprintf(
            'Queued %d day(s) from %s to %s on the "%s" queue. Skipped %d completed day(s).%s',
            $result->count(),
            $result->firstDay(),
            $result->lastDay(),
            DownloadStatsimFlightsForDay::QUEUE,
            $result->skipped,
            $waiting,
        ));

        return self::SUCCESS;
    }
}
