<?php

namespace App\Console\Commands;

use App\Services\StatsimGapService;
use App\Support\StatsimGap;
use Illuminate\Console\Command;

class ListStatsimGaps extends Command
{
    protected $signature = 'statsim:gaps
        {--year= : List the gaps of one year only}
        {--again : Check every downloaded day again, not only the days never checked}';

    protected $description = 'List the hours for which StatSim has no flights (reads the downloaded flights, asks StatSim nothing)';

    public function handle(StatsimGapService $gaps): int
    {
        $checked = $gaps->measure((bool) $this->option('again'));

        if ($checked > 0) {
            $this->info("Checked the hours of {$checked} downloaded day(s).");
        }

        $found = $gaps->gaps($this->option('year') ? (int) $this->option('year') : null);

        if ($found->isEmpty()) {
            $this->info('StatSim has flights for every hour of the downloaded days.');

            return self::SUCCESS;
        }

        $this->table(['From (UTC)', 'To (UTC)', 'Hours'], $found->map(fn (StatsimGap $gap) => [
            $gap->from->format('Y-m-d H:i'),
            $gap->to->format('Y-m-d H:i'),
            $gap->hours(),
        ]));

        $this->info(sprintf(
            '%d gap(s), %s hour(s) in all. Flights flown in these hours are not at StatSim, so they are in no recap.',
            $found->count(),
            number_format($found->sum(fn (StatsimGap $gap) => $gap->hours())),
        ));

        return self::SUCCESS;
    }
}
