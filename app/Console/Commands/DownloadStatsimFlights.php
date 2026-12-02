<?php

namespace App\Console\Commands;

use App\Enum\StatsimFlightDownload\Status;
use App\Jobs\DownloadStatsimFlightsForDay;
use App\Models\StatsimFlightDownload;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;
use Illuminate\Bus\Batch;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DownloadStatsimFlights extends Command
{
    protected $signature = 'statsim:download-flights
        {--from= : First day to download (YYYY-MM-DD). Defaults to January 1st of last year}
        {--to= : Last day to download (YYYY-MM-DD). Defaults to today}
        {--force : Download days again even if they were already completed}';

    protected $description = 'Queue a sequential batch that downloads every VATSIM flight from StatSim, one day per job';

    public function handle(): int
    {
        if (! $this->option('force') && $this->hasActiveBatch()) {
            $this->warn('A StatSim flight download is still running. Use --force to queue another one.');

            return self::SUCCESS;
        }

        $today = CarbonImmutable::now('UTC')->startOfDay();
        $from = $this->option('from')
            ? CarbonImmutable::parse($this->option('from'), 'UTC')->startOfDay()
            : $today->subYear()->startOfYear();
        $to = $this->option('to')
            ? CarbonImmutable::parse($this->option('to'), 'UTC')->startOfDay()
            : $today;

        if ($to->gt($today)) {
            $to = $today;
        }

        if ($from->gt($to)) {
            $this->error("--from ({$from->toDateString()}) is after --to ({$to->toDateString()}).");

            return self::FAILURE;
        }

        $completed = $this->option('force')
            ? collect()
            : StatsimFlightDownload::query()
                ->where('status', Status::DONE)
                ->whereBetween('date', [$from->toDateString(), $to->toDateString()])
                ->pluck('date')
                ->map(fn ($date) => $date->toDateString())
                ->flip();

        $days = collect(CarbonPeriod::create($from, $to))
            ->map(fn ($day) => $day->toDateString())
            ->reject(fn ($date) => $completed->has($date))
            ->values();

        if ($days->isEmpty()) {
            $this->info("Every day from {$from->toDateString()} to {$to->toDateString()} is already downloaded.");

            return self::SUCCESS;
        }

        foreach ($days as $date) {
            StatsimFlightDownload::updateOrCreate(['date' => $date], ['status' => Status::PENDING, 'error' => null]);
        }

        // One chain inside the batch: the days run one after another, oldest first.
        $batch = Bus::batch([$days->map(fn ($date) => new DownloadStatsimFlightsForDay($date))->all()])
            ->name("StatSim flights {$days->first()} to {$days->last()}")
            ->onQueue('statsim')
            ->catch(fn (Batch $batch, \Throwable $e) => Log::error('StatSim flight download stopped', [
                'batch' => $batch->id,
                'error' => $e->getMessage(),
            ]))
            ->dispatch();

        $this->info(sprintf(
            'Queued %d day(s) from %s to %s on the "statsim" queue (batch %s). Skipped %d completed day(s).',
            $days->count(),
            $days->first(),
            $days->last(),
            $batch->id,
            $completed->count(),
        ));

        return self::SUCCESS;
    }

    private function hasActiveBatch(): bool
    {
        return DB::table(config('queue.batching.table', 'job_batches'))
            ->where('name', 'like', 'StatSim flights %')
            ->whereNull('finished_at')
            ->whereNull('cancelled_at')
            ->where('failed_jobs', 0)
            ->exists();
    }
}
