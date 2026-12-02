<?php

namespace App\Jobs;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use App\Services\ThrowbackStatsService;
use Illuminate\Bus\Batchable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class GenerateThrowbackStats implements ShouldQueue
{
    use Batchable, Queueable;

    public $deleteWhenMissingModels = true;

    public function __construct(public Throwback $throwback) {}

    public function handle(ThrowbackStatsService $stats): void
    {
        $this->throwback->update(['status' => Status::BUILDING]);

        $stats->refresh($this->throwback);
    }
}
