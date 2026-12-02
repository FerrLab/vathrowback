<?php

namespace App\Jobs;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use Illuminate\Bus\Batchable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ReleaseThrowback implements ShouldQueue
{
    use Batchable, Queueable;

    public $throwback;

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
    public function handle(): void
    {
        $this->throwback->update(['status' => Status::DONE]);
    }
}
