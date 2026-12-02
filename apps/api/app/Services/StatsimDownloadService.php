<?php

namespace App\Services;

use App\Enum\StatsimFlightDownload\Status;
use App\Exceptions\StatsimDownloadAlreadyRunning;
use App\Jobs\DownloadStatsimFlightsForDay;
use App\Models\StatsimFlightDownload;
use App\Support\StatsimDownloadResult;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;
use DateTimeInterface;
use Illuminate\Bus\Batch;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use InvalidArgumentException;

/**
 * Queues the download of StatSim flights, one job per day.
 *
 * The statsim:download-flights command and the "StatSim coverage" admin page both go through here.
 */
class StatsimDownloadService
{
    private const BATCH_NAME_PREFIX = 'StatSim flights ';

    /**
     * The range downloaded when none is given: January 1st of last year to today (UTC).
     *
     * @return array{0: CarbonImmutable, 1: CarbonImmutable}
     */
    public function defaultRange(): array
    {
        $today = $this->today();

        return [$today->subYear()->startOfYear(), $today];
    }

    /**
     * Whether a download batch is still on the queue.
     */
    public function isRunning(): bool
    {
        return DB::table(config('queue.batching.table', 'job_batches'))
            ->where('name', 'like', self::BATCH_NAME_PREFIX.'%')
            ->whereNull('finished_at')
            ->whereNull('cancelled_at')
            ->where('failed_jobs', 0)
            ->exists();
    }

    /**
     * Queue every day from $from to $to (inclusive, UTC) as one sequential batch on the "statsim" queue.
     *
     * Days already downloaded are skipped, and a second batch is refused while one is running.
     * $force turns both checks off. Days in the future are dropped.
     *
     * @throws StatsimDownloadAlreadyRunning
     * @throws InvalidArgumentException when $from is after $to
     */
    public function queue(DateTimeInterface|string $from, DateTimeInterface|string $to, bool $force = false): StatsimDownloadResult
    {
        if (! $force && $this->isRunning()) {
            throw new StatsimDownloadAlreadyRunning;
        }

        $from = $this->day($from);
        $to = $this->day($to)->min($this->today());

        if ($from->gt($to)) {
            throw new InvalidArgumentException("The first day ({$from->toDateString()}) is after the last day ({$to->toDateString()}).");
        }

        $completed = $force ? collect() : $this->completedDays($from, $to);

        $days = collect(CarbonPeriod::create($from, $to))
            ->map(fn ($day) => $day->toDateString())
            ->reject(fn ($date) => $completed->has($date))
            ->values();

        if ($days->isEmpty()) {
            return new StatsimDownloadResult($from->toDateString(), $to->toDateString(), skipped: $completed->count());
        }

        foreach ($days as $date) {
            StatsimFlightDownload::updateOrCreate(['date' => $date], ['status' => Status::PENDING, 'error' => null]);
        }

        // One chain inside the batch: the days run one after another, oldest first.
        $batch = Bus::batch([$days->map(fn ($date) => new DownloadStatsimFlightsForDay($date))->all()])
            ->name(self::BATCH_NAME_PREFIX."{$days->first()} to {$days->last()}")
            ->onQueue('statsim')
            ->catch(fn (Batch $batch, \Throwable $e) => Log::error('StatSim flight download stopped', [
                'batch' => $batch->id,
                'error' => $e->getMessage(),
            ]))
            ->dispatch();

        return new StatsimDownloadResult(
            $from->toDateString(),
            $to->toDateString(),
            $days->all(),
            $completed->count(),
            $batch->id,
        );
    }

    /**
     * @return Collection<string, int> completed days (Y-m-d) as keys
     */
    private function completedDays(CarbonImmutable $from, CarbonImmutable $to): Collection
    {
        return StatsimFlightDownload::query()
            ->where('status', Status::DONE)
            ->whereBetween('date', [$from->toDateString(), $to->toDateString()])
            ->pluck('date')
            ->map(fn ($date) => $date->toDateString())
            ->flip();
    }

    private function day(DateTimeInterface|string $value): CarbonImmutable
    {
        // Only the calendar day matters: "2026-03-10" picked in any timezone means that UTC day.
        $date = $value instanceof DateTimeInterface ? $value->format('Y-m-d') : $value;

        return CarbonImmutable::parse($date, 'UTC')->startOfDay();
    }

    private function today(): CarbonImmutable
    {
        return CarbonImmutable::now('UTC')->startOfDay();
    }
}
