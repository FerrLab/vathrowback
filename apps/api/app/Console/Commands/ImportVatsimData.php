<?php

namespace App\Console\Commands;

use App\Enum\VatsimImport\Status;
use App\Services\Vatsim\VatsimDataFiles;
use App\Services\Vatsim\VatsimImporter;
use Illuminate\Console\Command;
use Throwable;

class ImportVatsimData extends Command
{
    protected $signature = 'vatsim:import
        {source : The .tar.gz VATSIM sent, a directory with its CSV files, one CSV file, or an https address of the archive}';

    protected $description = 'Import VATSIM connections and flight plans, which the recaps are built from';

    public function handle(VatsimImporter $importer): int
    {
        $started = microtime(true);
        $reported = [];

        try {
            $import = $importer->import($this->argument('source'), progress: function (string $kind, int $rows) use (&$reported) {
                // A line every half a million rows: enough to see it move.
                if (intdiv($rows, 500_000) > ($reported[$kind] ?? 0)) {
                    $reported[$kind] = intdiv($rows, 500_000);
                    $this->line(sprintf('  %s: %s rows', $kind === VatsimDataFiles::CONNECTIONS ? 'connections' : 'flight plans', number_format($rows)));
                }
            });
        } catch (Throwable $e) {
            $this->components->error($e->getMessage());

            return self::FAILURE;
        }

        if ($import->status !== Status::DONE) {
            $this->components->error($import->error ?? 'The import did not finish.');

            return self::FAILURE;
        }

        $this->components->info(sprintf(
            'Imported %s connections and %s flight plans, from %s to %s, in %d seconds.',
            number_format($import->connections),
            number_format($import->flight_plans),
            $import->data_from?->toDateTimeString() ?? '?',
            $import->data_to?->toDateTimeString() ?? '?',
            microtime(true) - $started,
        ));

        return self::SUCCESS;
    }
}
