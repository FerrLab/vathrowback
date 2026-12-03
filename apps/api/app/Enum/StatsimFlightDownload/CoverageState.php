<?php

namespace App\Enum\StatsimFlightDownload;

/**
 * What the coverage calendar shows for one day: its download status, or why it has none.
 */
enum CoverageState: string
{
    case DONE = 'done';
    /** Downloaded, but StatSim itself has no flights for some hours of the day, or for all of it. */
    case INCOMPLETE = 'incomplete';
    case PARTIAL = 'partial';
    case RUNNING = 'running';
    case PENDING = 'pending';
    case FAILED = 'failed';
    /** A day that has passed (or is today) and was never downloaded. */
    case MISSING = 'missing';
    /** A day that has not started yet. */
    case FUTURE = 'future';

    /**
     * @param  bool  $hasEmptyHours  StatSim has no flights for some hours of the day
     */
    public static function for(?Status $status, bool $isFuture, bool $hasEmptyHours = false): self
    {
        return match (true) {
            $isFuture => self::FUTURE,
            $status === null => self::MISSING,
            $status === Status::DONE && $hasEmptyHours => self::INCOMPLETE,
            default => self::from($status->value),
        };
    }

    public function label(): string
    {
        return match ($this) {
            self::DONE => 'Downloaded',
            self::INCOMPLETE => 'Downloaded, with a gap at StatSim',
            self::PARTIAL => 'Partly downloaded (the day had not ended)',
            self::RUNNING => 'Downloading now',
            self::PENDING => 'Waiting in the queue',
            self::FAILED => 'Failed',
            self::MISSING => 'Not downloaded',
            self::FUTURE => 'Not yet',
        };
    }

    /** Short name for the legend. */
    public function legend(): string
    {
        return match ($this) {
            self::DONE => 'Downloaded',
            self::INCOMPLETE => 'Gap at StatSim',
            self::PARTIAL => 'Partial',
            self::RUNNING => 'Downloading',
            self::PENDING => 'Queued',
            self::FAILED => 'Failed',
            self::MISSING => 'Missing',
            self::FUTURE => 'Future',
        };
    }

    /** Whether the day can be queued from the calendar. */
    public function canDownload(): bool
    {
        return ! in_array($this, [self::FUTURE, self::PENDING, self::RUNNING], true);
    }

    /** Whether a download job is waiting or running for the day. */
    public function isInProgress(): bool
    {
        return in_array($this, [self::PENDING, self::RUNNING], true);
    }
}
