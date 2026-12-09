<?php

namespace App\Console\Commands;

use App\Services\QueueCleanupService;
use App\Support\QueueCleanupResult;
use App\Support\Queues;
use Illuminate\Console\Command;

class ClearQueues extends Command
{
    protected $signature = 'recap:clear-queues
        {--force : Do not ask for confirmation}';

    protected $description = 'Empty the job queues and reset everything that was waiting on them: recaps in progress and imports of VATSIM data';

    public function handle(QueueCleanupService $queues): int
    {
        $waiting = $queues->waiting();

        if ($waiting->isEmpty()) {
            $this->components->info('Nothing is waiting: the queues are already clear.');

            return self::SUCCESS;
        }

        $this->components->info('This is waiting:');
        $this->report($waiting, [
            'Waiting jobs' => 'on the queues '.implode(', ', Queues::ALL),
            'Recaps in progress' => 'they will be deleted, so their members can ask again',
            'VATSIM imports' => 'queued or running; they will be marked as failed',
            'Unfinished batches' => 'what is left of the recaps above',
        ]);

        if (! $this->option('force') && ! $this->confirm('Remove all of it?')) {
            $this->components->warn('Nothing was changed.');

            return self::SUCCESS;
        }

        $cleared = $queues->clear();

        $this->components->info('Done:');
        $this->report($cleared, [
            'Waiting jobs' => 'removed',
            'Recaps in progress' => 'deleted',
            'VATSIM imports' => 'marked as failed',
            'Unfinished batches' => 'removed',
        ]);

        $this->line('  A job that a worker had already started runs to its end.');

        if ($cleared->imports > 0) {
            $this->line('  To import the VATSIM data again: php artisan vatsim:import <file or address>');
        }

        return self::SUCCESS;
    }

    /**
     * @param  array<string, string>  $notes  what to say next to each number
     */
    private function report(QueueCleanupResult $result, array $notes): void
    {
        $counts = [
            'Waiting jobs' => $result->jobs,
            'Recaps in progress' => $result->recaps,
            'VATSIM imports' => $result->imports,
            'Unfinished batches' => $result->batches,
        ];

        foreach ($counts as $label => $count) {
            $this->components->twoColumnDetail($label, $count.($count > 0 ? ' ('.$notes[$label].')' : ''));
        }

        $this->newLine();
    }
}
