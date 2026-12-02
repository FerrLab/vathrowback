<?php

namespace App\Console\Commands;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use App\Services\ThrowbackStatsService;
use Illuminate\Console\Command;

class RecalculateThrowbackStats extends Command
{
    protected $signature = 'throwback:stats
        {cid? : Only this member. Without it, every finished throwback of the year}
        {--year= : Year to recalculate (defaults to the current throwback year)}';

    protected $description = 'Recalculate flight distances and the stats document of finished throwbacks';

    public function handle(ThrowbackStatsService $stats): int
    {
        $throwbacks = Throwback::where('status', Status::DONE)
            ->where('year', (int) ($this->option('year') ?: Throwback::currentYear()))
            ->when($this->argument('cid'), fn ($query, $cid) => $query->where('cid', $cid))
            ->get();

        if ($throwbacks->isEmpty()) {
            $this->warn('No finished throwbacks found.');

            return self::SUCCESS;
        }

        $this->withProgressBar($throwbacks, fn (Throwback $throwback) => $stats->recalculate($throwback));

        $this->newLine(2);
        $this->info("Recalculated {$throwbacks->count()} throwback(s).");

        return self::SUCCESS;
    }
}
