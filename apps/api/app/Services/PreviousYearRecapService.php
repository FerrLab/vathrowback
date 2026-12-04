<?php

namespace App\Services;

use App\Enum\Throwback\Status;
use App\Jobs\AssembleThrowback;
use App\Models\Throwback;
use Illuminate\Support\Facades\Cache;

/**
 * Gives a member last year's recap to compare with.
 *
 * A recap compares the year with the one before: hours, flights and airports, and the airports
 * visited for the first time. That needs the member's recap of last year. A member who never
 * asked for one gets it built along with this year's, and this year's recap is held back for
 * a moment so that it is delivered with the comparison in it.
 */
class PreviousYearRecapService
{
    /**
     * How long a finished recap waits for last year's before it is delivered without the
     * comparison. Last year's is queued first, so it is normally ready by then.
     */
    public const MAX_WAIT_SECONDS = 180;

    /** Whether last year's flights are all downloaded is asked at every request: checked at most this often. */
    private const COVERAGE_SECONDS = 600;

    public function __construct(
        private StatsimCoverageService $coverage,
        private ThrowbackStatsService $stats,
    ) {}

    /**
     * Start building the member's recap of the year before `$year`, unless they have one.
     *
     * Nothing is built while that year's flights are not all downloaded: the recap would count
     * only part of the member's flights, and the comparison would be wrong.
     */
    public function queueFor(string $cid, int $year): ?Throwback
    {
        $previousYear = $year - 1;

        if (Throwback::query()->where('cid', $cid)->where('year', $previousYear)->exists() || ! $this->isDownloaded($previousYear)) {
            return null;
        }

        $previous = Throwback::create(['cid' => $cid, 'year' => $previousYear, 'status' => Status::CREATED]);

        AssembleThrowback::dispatch($previous);

        return $previous;
    }

    /**
     * Whether a finished recap should wait before it is delivered: last year's recap of the
     * same member is still being built, and the wait has not been too long yet.
     */
    public function holdsBack(Throwback $throwback): bool
    {
        $previous = $this->previousOf($throwback);

        if (! $previous || $previous->status === Status::DONE) {
            return false;
        }

        // Counted from the moment the recap started to be built, which takes a few seconds.
        $ready = $throwback->building_at ?? $throwback->created_at;

        return $ready->diffInSeconds(now(), absolute: true) < self::MAX_WAIT_SECONDS;
    }

    /**
     * Put the comparison into a recap whose stats were worked out before last year's recap
     * was ready. Does nothing when the comparison is there, or cannot be made yet.
     */
    public function complete(Throwback $throwback): void
    {
        if ($throwback->stats === null || ($throwback->stats['previous'] ?? null) !== null) {
            return;
        }

        if ($this->previousOf($throwback)?->status === Status::DONE) {
            $this->stats->refresh($throwback);
        }
    }

    /**
     * A recap was delivered: if the member's recap of the next year went out without the
     * comparison (it waited long enough), it gets it now, for the member's next visit.
     */
    public function delivered(Throwback $throwback): void
    {
        $next = Throwback::query()
            ->where('cid', $throwback->cid)
            ->where('year', $throwback->year + 1)
            ->where('status', Status::DONE)
            ->first();

        if ($next) {
            $this->complete($next);
        }
    }

    private function previousOf(Throwback $throwback): ?Throwback
    {
        return Throwback::query()->where('cid', $throwback->cid)->where('year', $throwback->year - 1)->first();
    }

    private function isDownloaded(int $year): bool
    {
        return Cache::remember("statsim:year-downloaded:{$year}", self::COVERAGE_SECONDS, fn () => $this->coverage->isComplete($year));
    }
}
