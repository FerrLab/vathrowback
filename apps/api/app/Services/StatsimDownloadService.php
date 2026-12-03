<?php

namespace App\Services;

use App\Enum\StatsimFlightDownload\Status;
use App\Jobs\DownloadStatsimFlightsForDay;
use App\Models\StatsimFlightDownload;
use App\Support\StatsimDownloadResult;
use Carbon\CarbonImmutable;
use Carbon\CarbonPeriod;
use DateTimeInterface;
use Illuminate\Bus\UniqueLock;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Bus;
use InvalidArgumentException;
use Throwable;

/**
 * Queues the download of StatSim flights, one job per day.
 *
 * The statsim:download-flights command and the "StatSim coverage" admin page both go through here.
 */
class StatsimDownloadService
{
    public function __construct(private UniqueLock $locks) {}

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
     * Queue every day from $from to $to (inclusive, UTC), one job per day, on the queue the
     * downloads have to themselves.
     *
     * The jobs are independent: Horizon downloads five days at a time, and a day that fails
     * does not stop the others.
     *
     * Days already downloaded are skipped, unless $force is set. Every other day is queued,
     * whatever its status says: a day left "pending" or "failed" by an earlier run is picked up
     * again. A day whose job is still waiting or running is not queued twice. Days in the
     * future are dropped.
     *
     * @throws InvalidArgumentException when $from is after $to
     */
    public function queue(DateTimeInterface|string $from, DateTimeInterface|string $to, bool $force = false): StatsimDownloadResult
    {
        $from = $this->day($from);
        $to = $this->day($to)->min($this->today());

        if ($from->gt($to)) {
            throw new InvalidArgumentException("The first day ({$from->toDateString()}) is after the last day ({$to->toDateString()}).");
        }

        $completed = $force ? collect() : $this->completedDays($from, $to);

        [$queued, $waiting] = collect(CarbonPeriod::create($from, $to))
            ->map(fn ($day) => $day->toDateString())
            ->reject(fn ($date) => $completed->has($date))
            ->values()
            ->partition(fn ($date) => $this->queueDay($date));

        return new StatsimDownloadResult(
            $from->toDateString(),
            $to->toDateString(),
            $queued->values()->all(),
            $completed->count(),
            $waiting->count(),
        );
    }

    /**
     * Put one day on the queue. False when its job is already there, waiting or running.
     */
    private function queueDay(string $date): bool
    {
        $job = new DownloadStatsimFlightsForDay($date);

        // The job is unique per day. dispatch() would take the day's lock and silently drop the
        // job when the lock is taken; taking it here tells us which of the two happened. The
        // queue worker releases the lock when the job has finished or failed for good.
        if (! $this->locks->acquire($job)) {
            return false;
        }

        try {
            StatsimFlightDownload::updateOrCreate(['date' => $date], ['status' => Status::PENDING, 'error' => null]);

            Bus::dispatch($job);
        } catch (Throwable $e) {
            // Nothing reached the queue, so nothing would ever release the day.
            $this->locks->release($job);

            throw $e;
        }

        return true;
    }

    /**
     * How many days are marked as waiting on the queue or being downloaded.
     */
    public function waitingDays(): int
    {
        return $this->waiting()->count();
    }

    /**
     * Forget every day that is marked as waiting or being downloaded: for when the queue was
     * emptied, or a job was lost, and the day would otherwise say "queued" for ever.
     *
     * Each day can be queued again at once. A day that an earlier download had finished goes
     * back to what that download left (its flights are still stored); the others go back to
     * "not downloaded".
     *
     * @return int the number of days freed
     */
    public function clearWaiting(): int
    {
        $days = $this->waiting()->get();

        foreach ($days as $day) {
            $this->locks->release(new DownloadStatsimFlightsForDay($day->date->toDateString()));

            if ($day->completed_at === null) {
                $day->delete();

                continue;
            }

            $day->update([
                // As the job decides it: a day fetched before it had ended is only partly there.
                'status' => $day->completed_at->gt($day->date->endOfDay()) ? Status::DONE : Status::PARTIAL,
            ]);
        }

        return $days->count();
    }

    private function waiting(): Builder
    {
        return StatsimFlightDownload::query()->whereIn('status', [Status::PENDING, Status::RUNNING]);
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
