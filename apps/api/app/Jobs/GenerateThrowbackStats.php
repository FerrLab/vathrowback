<?php

namespace App\Jobs;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use App\Services\ThrowbackStatsCalculator;
use Illuminate\Bus\Batchable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class GenerateThrowbackStats implements ShouldQueue
{
    use Batchable, Queueable;

    public $deleteWhenMissingModels = true;

    public function __construct(public Throwback $throwback) {}

    public function handle(ThrowbackStatsCalculator $calculator): void
    {
        $this->throwback->update(['status' => Status::BUILDING]);

        $stats = $calculator->calculate($this->throwback);

        $this->throwback->update([
            'stats' => $stats,
            'online_seconds' => $stats['totals']['online_seconds'],
        ]);
    }
}
