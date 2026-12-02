<?php

namespace App\Support;

/**
 * What StatsimDownloadService::queue() did with a range of days.
 */
final readonly class StatsimDownloadResult
{
    /**
     * @param  array<int, string>  $days  the days queued (Y-m-d), oldest first
     * @param  int  $skipped  days left out because they were already downloaded
     */
    public function __construct(
        public string $from,
        public string $to,
        public array $days = [],
        public int $skipped = 0,
        public ?string $batchId = null,
    ) {}

    /** Nothing was queued: every day in the range is already downloaded. */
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
