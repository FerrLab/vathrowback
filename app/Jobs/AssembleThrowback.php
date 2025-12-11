<?php

namespace App\Jobs;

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
        $throwbackService->generateAndDispatchThrowbackAssemblyJobs(
            $this->throwback,
            Carbon::now()->startofYear(),
            Carbon::now()->endOfYear()
        );
    }
}
