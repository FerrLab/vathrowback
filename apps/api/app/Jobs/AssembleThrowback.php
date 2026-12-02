<?php

namespace App\Jobs;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use App\Services\ThrowbackService;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class AssembleThrowback implements ShouldQueue
{
    use Queueable;

    public Throwback $throwback;

    /**
     * Create a new job instance.
     */
    public function __construct(Throwback $throwback)
    {
        $this->throwback = $throwback;
    }

    /**
     * Execute the job.
     */
    public function handle(ThrowbackService $throwbackService): void
    {
        $this->throwback->update(['status' => Status::QUEUED]);

        $throwbackService->generateAndDispatchThrowbackAssemblyJobs(
            $this->throwback,
            Carbon::create($this->throwback->year)->startOfYear(),
            Carbon::create($this->throwback->year)->endOfYear()
        );
    }

    public function failed(): void
    {
        $this->throwback->delete();
    }
}
