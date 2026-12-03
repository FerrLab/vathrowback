<?php

namespace App\Support;

/**
 * What StatsimDownloadService::queue() did with a range of days.
 */
final readonly class StatsimDownloadResult
{
    /**
     * @param  array<int, string>  $days  the days put on the queue (Y-m-d), oldest first
     * @param  int  $skipped  days left out because they were already downloaded
     * @param  int  $waiting  days left out because their job was already on the queue
     */
    public function __construct(
        public string $from,
        public string $to,
        public array $days = [],
        public int $skipped = 0,
        public int $waiting = 0,
    ) {}

    /** Nothing was queued: every day in the range is downloaded or already on the queue. */
    public function isEmpty(): bool
    {
        return $this->days === [];
    }

    public function count(): int
    {
        return count($this->days);
    }

    public function firstDay(): ?string
    {
        return $this->days[0] ?? null;
    }

    public function lastDay(): ?string
    {
        return $this->days[count($this->days) - 1] ?? null;
    }
}
