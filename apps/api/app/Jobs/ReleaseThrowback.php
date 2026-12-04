<?php

namespace App\Jobs;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use App\Services\PreviousYearRecapService;
use Illuminate\Bus\Batchable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ReleaseThrowback implements ShouldQueue
{
    use Batchable, Queueable;

    /** Seconds before a recap that waits for last year's recap is looked at again. */
    public const RETRY_SECONDS = 5;

    /**
     * No limit: putting the job back to wait is not a failed try (see handle()). The wait
     * itself is limited by PreviousYearRecapService, and real errors by $maxExceptions.
     */
    public $tries = 0;

    public $maxExceptions = 3;

    public $throwback;

    /**
     * Create a new job instance.
     */
    public function __construct(Throwback $throwback)
    {
        $this->throwback = $throwback;
    }

    /**
     * Hand the recap to the member. The moment is kept: the estimates of the queue are
     * measured from the recaps delivered last (QueuePaceService).
     *
     * A recap whose member is getting last year's recap built too waits for it, so that it is
     * delivered with the comparison between the two years in it.
     */
    public function handle(PreviousYearRecapService $previousYear): void
    {
        if ($previousYear->holdsBack($this->throwback)) {
            $this->release(self::RETRY_SECONDS);

            return;
        }

        $previousYear->complete($this->throwback);

        $this->throwback->enter(Status::DONE);

        $previousYear->delivered($this->throwback);
    }
}
