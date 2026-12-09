<?php

namespace App\Services\Vatsim;

use App\Enum\VatsimImport\Status;
use App\Models\VatsimImport;
use Closure;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

/**
 * Imports a VATSIM data file (see VatsimDataFiles) into vatsim_connections and
 * vatsim_flight_plans.
 *
 * Importing a file again, or a newer file of the same year, never duplicates anything:
 * connections are stored under VATSIM's id, and the flight plans of the period a file covers
 * are replaced by the ones in the file.
 *
 * The vatsim:import command and the "VATSIM data" admin page both go through here.
 */
class VatsimImporter
{
    /** Rows per query. Eight columns each: well under what a statement can bind. */
    private const CHUNK = 2000;

    /** One import at a time: two would replace each other's flight plans. */
    public const LOCK = 'vatsim-import';

    /** Above the longest import, so a worker that dies does not block the next one for ever. */
    private const LOCK_SECONDS = 3 * 60 * 60;

    /** How often a running import stores the rows it has read. */
    private const PROGRESS_SECONDS = 3;

    private const DOWNLOAD_TIMEOUT = 3600;

    public function __construct(private VatsimDataFiles $files) {}

    /**
     * @param  string  $source  a file, a directory or an https address
     * @param  Closure(string $kind, int $rows): void|null  $progress  called after every chunk
     *
     * @throws Throwable when the import fails; the import is then marked as failed
     */
    public function import(string $source, ?VatsimImport $import = null, ?Closure $progress = null): VatsimImport
    {
        $import ??= VatsimImport::create(['source' => $source, 'status' => Status::PENDING]);
        $lock = Cache::lock(self::LOCK, self::LOCK_SECONDS);

        if (! $lock->get()) {
            // The queue may hand a long job out twice: the import that is running is left alone.
            return $import->status === Status::RUNNING
                ? $import
                : $this->failed($import, new RuntimeException('Another import is running.'));
        }

        $import->update(['status' => Status::RUNNING, 'started_at' => now(), 'completed_at' => null, 'error' => null, 'connections' => 0, 'flight_plans' => 0]);
        $download = null;

        try {
            $path = $this->isUrl($source) ? ($download = $this->download($source)) : $source;
            $totals = [VatsimDataFiles::CONNECTIONS => null, VatsimDataFiles::FLIGHT_PLANS => null];

            // The admin page follows a running import: the rows read so far are stored every few seconds.
            $stored = now();
            $track = function (string $kind, int $rows) use ($import, $progress, &$totals, &$stored) {
                if ($stored->diffInSeconds(now()) >= self::PROGRESS_SECONDS) {
                    $column = $kind === VatsimDataFiles::CONNECTIONS ? 'connections' : 'flight_plans';
                    $import->update([$column => ($totals[$kind]['rows'] ?? 0) + $rows]);
                    $stored = now();
                }

                if ($progress) {
                    $progress($kind, $rows);
                }
            };

            foreach ($this->files->open($path) as $kind => $rows) {
                $result = $kind === VatsimDataFiles::CONNECTIONS
                    ? $this->importConnections($rows, $track)
                    : $this->importFlightPlans($rows, $track);

                // A directory may hold several files of one kind.
                $totals[$kind] = $this->add($totals[$kind], $result);
            }

            if ($totals[VatsimDataFiles::CONNECTIONS] === null && $totals[VatsimDataFiles::FLIGHT_PLANS] === null) {
                throw new RuntimeException('No connections_*.csv or flightplans_*.csv was found.');
            }

            // The period is the connections': they are what a recap is built from.
            $period = $totals[VatsimDataFiles::CONNECTIONS] ?? $totals[VatsimDataFiles::FLIGHT_PLANS];

            $import->update([
                'status' => Status::DONE,
                'connections' => $totals[VatsimDataFiles::CONNECTIONS]['rows'] ?? 0,
                'flight_plans' => $totals[VatsimDataFiles::FLIGHT_PLANS]['rows'] ?? 0,
                'data_from' => $period['from'],
                'data_to' => $period['to'],
                'completed_at' => now(),
            ]);
        } catch (Throwable $e) {
            $this->failed($import, $e);

            throw $e;
        } finally {
            if ($download) {
                File::delete($download);
            }

            $lock->release();
        }

        return $import;
    }

    /**
     * @param  iterable<int, array<int, string>>  $rows
     * @return array{rows: int, from: ?string, to: ?string}
     */
    private function importConnections(iterable $rows, ?Closure $progress): array
    {
        // Six columns with the connection type, or the five of the first files VATSIM sent.
        return $this->store($rows, [5, 6], VatsimDataFiles::CONNECTIONS, $progress,
            function (array $row) {
                $type = count($row) === 6 ? array_splice($row, 3, 1)[0] : null;

                return ctype_digit($row[0]) && ctype_digit($row[2]) && ($type === null || ctype_digit($type)) && $this->isTime($row[3]) && $this->isTime($row[4]) ? [
                    'id' => (int) $row[0],
                    'callsign' => trim($row[1]),
                    'type' => $type === null ? null : (int) $type,
                    'cid' => (int) $row[2],
                    'connected_at' => $row[3],
                    'disconnected_at' => $row[4],
                ] : null;
            },
            // A file without the type does not take away the type an earlier file gave.
            fn (array $chunk) => DB::table('vatsim_connections')->upsert($chunk, ['id'], [
                'callsign', 'cid', 'connected_at', 'disconnected_at',
                'type' => DB::raw('coalesce(excluded.type, vatsim_connections.type)'),
            ]),
            'connected_at',
        );
    }

    /**
     * @param  iterable<int, array<int, string>>  $rows
     * @return array{rows: int, from: ?string, to: ?string}
     */
    private function importFlightPlans(iterable $rows, ?Closure $progress): array
    {
        // Flight plans have no id of their own. The new rows go in first; the rows that were
        // there before, in the period the file covers, are removed once the file is in. An
        // import that stops halfway leaves doubles, which the next import clears the same way.
        $last = (int) DB::table('vatsim_flight_plans')->max('id');

        $result = $this->store($rows, [8], VatsimDataFiles::FLIGHT_PLANS, $progress,
            fn (array $row) => ctype_digit($row[0]) && ctype_digit($row[1]) && $this->isTime($row[7]) ? [
                'connection_id' => (int) $row[0] ?: null,
                'cid' => (int) $row[1],
                'flight_rules' => $this->text($row[2]),
                'callsign' => trim($row[3]),
                'aircraft' => $this->text($row[4]),
                'departure' => $this->text($row[5]),
                'destination' => $this->text($row[6]),
                'filed_at' => $row[7],
            ] : null,
            fn (array $chunk) => DB::table('vatsim_flight_plans')->insert($chunk),
            'filed_at',
        );

        if ($last > 0 && $result['from'] !== null) {
            DB::table('vatsim_flight_plans')
                ->where('id', '<=', $last)
                ->whereBetween('filed_at', [$result['from'], $result['to']])
                ->delete();
        }

        return $result;
    }

    /**
     * Stores the rows in chunks. A row that is not what the file should hold (a header, a
     * broken line) is left out.
     *
     * @param  iterable<int, array<int, string>>  $rows
     * @param  Closure(array<int, string>): ?array<string, mixed>  $map
     * @param  Closure(array<int, array<string, mixed>>): mixed  $write
     * @return array{rows: int, from: ?string, to: ?string}
     */
    private function store(iterable $rows, array $columns, string $kind, ?Closure $progress, Closure $map, Closure $write, string $timeColumn): array
    {
        $chunk = [];
        $count = 0;
        $from = $to = null;

        $flush = function () use (&$chunk, &$count, $write, $progress, $kind) {
            if ($chunk === []) {
                return;
            }

            $write($chunk);
            $count += count($chunk);
            $chunk = [];

            if ($progress) {
                $progress($kind, $count);
            }
        };

        foreach ($rows as $row) {
            $mapped = in_array(count($row), $columns, true) ? $map($row) : null;

            if ($mapped === null) {
                continue;
            }

            $time = $mapped[$timeColumn];
            $from = $from === null || $time < $from ? $time : $from;
            $to = $to === null || $time > $to ? $time : $to;
            $chunk[] = $mapped;

            if (count($chunk) >= self::CHUNK) {
                $flush();
            }
        }

        $flush();

        return ['rows' => $count, 'from' => $from, 'to' => $to];
    }

    /**
     * @param  array{rows: int, from: ?string, to: ?string}|null  $total
     * @param  array{rows: int, from: ?string, to: ?string}  $result
     * @return array{rows: int, from: ?string, to: ?string}
     */
    private function add(?array $total, array $result): array
    {
        if ($total === null) {
            return $result;
        }

        $times = fn (string $key) => array_filter([$total[$key], $result[$key]]);

        return [
            'rows' => $total['rows'] + $result['rows'],
            'from' => $times('from') ? min($times('from')) : null,
            'to' => $times('to') ? max($times('to')) : null,
        ];
    }

    /** "2026-01-01 00:00:00", in UTC: as the database takes it, and it sorts as text. */
    private function isTime(string $value): bool
    {
        return (bool) preg_match('/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/', $value);
    }

    private function text(string $value): ?string
    {
        $value = trim($value);

        return $value === '' ? null : mb_substr($value, 0, 255);
    }

    private function isUrl(string $source): bool
    {
        return (bool) preg_match('#^https?://#i', $source);
    }

    /**
     * Downloads the file next to the app's other temporary files. A link to a file shared on
     * Google Drive is turned into the address of the file itself.
     */
    private function download(string $url): string
    {
        if (preg_match('#^https://drive\.google\.com/file/d/([\w-]+)#', $url, $match)) {
            $url = "https://drive.usercontent.google.com/download?id={$match[1]}&export=download&confirm=t";
        }

        File::ensureDirectoryExists(storage_path('app/private'));
        $path = storage_path('app/private/vatsim-import-'.uniqid().'.tar.gz');

        try {
            $response = Http::timeout(self::DOWNLOAD_TIMEOUT)->sink($path)->get($url);

            if (! $response->successful()) {
                throw new RuntimeException("The download failed with status {$response->status()}.");
            }

            if (str_contains((string) $response->header('Content-Type'), 'text/html')) {
                throw new RuntimeException('The address answered with a web page, not a file. Is the file shared with anyone who has the link?');
            }
        } catch (Throwable $e) {
            File::delete($path);

            throw $e;
        }

        return $path;
    }

    private function failed(VatsimImport $import, Throwable $e): VatsimImport
    {
        $import->update(['status' => Status::FAILED, 'error' => mb_substr($e->getMessage(), 0, 2000), 'completed_at' => now()]);

        return $import;
    }
}
