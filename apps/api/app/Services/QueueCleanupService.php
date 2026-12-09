<?php

namespace App\Services;

use App\Enum\Throwback\Status;
use App\Enum\VatsimImport\Status as ImportStatus;
use App\Models\Throwback;
use App\Models\VatsimImport;
use App\Services\Vatsim\VatsimImporter;
use App\Support\QueueCleanupResult;
use App\Support\Queues;
use Illuminate\Contracts\Queue\ClearableQueue;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;
use Laravel\Horizon\Contracts\JobRepository;

/**
 * Empties the queues and resets everything that was waiting on them.
 *
 * Removing the jobs is not enough. What they were working on stays marked as "in progress"
 * for ever: a recap whose jobs are gone never finishes, and its member cannot ask for a new
 * one; an import of VATSIM data whose job is gone says "queued" for ever. So this also deletes
 * those recaps and marks those imports as failed.
 *
 * Used by the recap:clear-queues command.
 */
class QueueCleanupService
{
    /**
     * What clear() would remove right now.
     */
    public function waiting(): QueueCleanupResult
    {
        return new QueueCleanupResult(
            jobs: collect(Queues::ALL)->sum(fn (string $queue) => Queue::connection()->size($queue)),
            recaps: $this->unfinishedRecaps()->count(),
            imports: $this->unfinishedImports()->count(),
            batches: $this->unfinishedBatches()->count(),
        );
    }

    /**
     * A job that a worker has already started is not interrupted: it runs to its end.
     */
    public function clear(): QueueCleanupResult
    {
        return new QueueCleanupResult(
            jobs: collect(Queues::ALL)->sum(fn (string $queue) => $this->clearQueue($queue)),
            // Their fetch tasks, flights, ATC sessions and rankings go with them (foreign keys).
            recaps: $this->unfinishedRecaps()->delete(),
            imports: $this->clearImports(),
            batches: $this->unfinishedBatches()->delete(),
        );
    }

    private function clearQueue(string $queue): int
    {
        $connection = Queue::connection();

        if (! $connection instanceof ClearableQueue) {
            // The "sync" queue runs jobs at once: nothing ever waits on it.
            return 0;
        }

        // Horizon keeps its own list of waiting jobs for its dashboard, as `horizon:clear` knows.
        if (config('queue.connections.'.config('queue.default').'.driver') === 'redis') {
            app(JobRepository::class)->purge($queue);
        }

        return $connection->clear($queue);
    }

    /**
     * An import that a worker is in the middle of runs to its end and marks itself as done.
     */
    private function clearImports(): int
    {
        Cache::lock(VatsimImporter::LOCK)->forceRelease();

        return $this->unfinishedImports()->update([
            'status' => ImportStatus::FAILED,
            'error' => 'The queues were cleared before the import finished.',
            'completed_at' => now(),
        ]);
    }

    private function unfinishedImports()
    {
        return VatsimImport::query()->whereIn('status', [ImportStatus::PENDING, ImportStatus::RUNNING]);
    }

    private function unfinishedRecaps()
    {
        return Throwback::query()->where('status', '!=', Status::DONE);
    }

    private function unfinishedBatches(): Builder
    {
        return DB::connection(config('queue.batching.database'))
            ->table(config('queue.batching.table', 'job_batches'))
            ->whereNull('finished_at');
    }
}
