<?php

namespace App\Support;

/**
 * What QueueCleanupService found waiting, or removed.
 */
final readonly class QueueCleanupResult
{
    /**
     * @param  int  $jobs  jobs waiting on the app's queues
     * @param  int  $recaps  recaps that were being built
     * @param  int  $imports  imports of VATSIM data that were queued or running
     * @param  int  $batches  job batches that never finished
     */
    public function __construct(
        public int $jobs = 0,
        public int $recaps = 0,
        public int $imports = 0,
        public int $batches = 0,
    ) {}

    public function isEmpty(): bool
    {
        return $this->jobs + $this->recaps + $this->imports + $this->batches === 0;
    }
}
