<?php

use App\Enum\VatsimImport\Status;
use App\Jobs\ImportVatsimData;
use App\Models\VatsimConnection;
use App\Models\VatsimFlightPlan;
use App\Models\VatsimImport;
use App\Services\Vatsim\VatsimImporter;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    $this->directory = storage_path('framework/testing/vatsim-'.uniqid());
    File::ensureDirectoryExists($this->directory);
});

afterEach(function () {
    File::deleteDirectory($this->directory);
});

const CONNECTIONS = <<<'CSV'
    115834939,TVF250,1554859,2026-01-01 00:00:08,2026-01-01 01:37:05
    115834941,PAA33,1254738,2026-01-01 00:00:09,2026-01-01 03:35:59
    115900000,SBGR_TWR,1254738,2026-03-01 18:00:00,2026-03-01 20:00:00
    CSV;

const FLIGHT_PLANS = <<<'CSV'
    0,1554859,IFR,TVF250,A20N/M-SDE2E3FGHIRWXY/LB1,LFSB,LFMN,2026-01-01 00:00:08
    115834941,1254738,IFR,PAA33,B772/H-SDE2E3FGHIJ5LORVWXY/LB1D1,KDFW,KLAX,2026-01-01 00:00:09
    0,1254738,VFR,N3291F,,,,2026-02-01 10:00:00
    CSV;

/** The archive as VATSIM sends it: a .tar.gz with one directory and the two files. */
function vatsimArchive(string $directory, string $connections = CONNECTIONS, string $flightPlans = FLIGHT_PLANS, string $name = 'vatsim-data-2026'): string
{
    $tar = new PharData("{$directory}/{$name}.tar");
    $tar->addFromString("{$name}/flightplans_2026.csv", $flightPlans."\n");
    $tar->addFromString("{$name}/connections_2026.csv", $connections."\n");
    $tar->addFromString("{$name}/README.txt", 'Not data.');
    $tar->compress(Phar::GZ);

    return "{$directory}/{$name}.tar.gz";
}

it('imports the connections and flight plans of an archive', function () {
    $import = app(VatsimImporter::class)->import(vatsimArchive($this->directory));

    expect($import->status)->toBe(Status::DONE)
        ->and($import->connections)->toBe(3)
        ->and($import->flight_plans)->toBe(3)
        ->and($import->data_from->toDateTimeString())->toBe('2026-01-01 00:00:08')
        ->and($import->data_to->toDateTimeString())->toBe('2026-03-01 18:00:00');

    $connection = VatsimConnection::find(115834939);

    expect($connection->only(['cid', 'callsign']))->toBe(['cid' => 1554859, 'callsign' => 'TVF250'])
        ->and($connection->connected_at->toDateTimeString())->toBe('2026-01-01 00:00:08')
        ->and($connection->disconnected_at->toDateTimeString())->toBe('2026-01-01 01:37:05');

    $plans = VatsimFlightPlan::orderBy('filed_at')->get();

    // A connection id of 0 means VATSIM recorded none; empty fields are kept as unknown.
    expect($plans->pluck('connection_id')->all())->toBe([null, 115834941, null])
        ->and($plans[1]->only(['cid', 'callsign', 'flight_rules', 'aircraft', 'departure', 'destination']))->toBe([
            'cid' => 1254738, 'callsign' => 'PAA33', 'flight_rules' => 'IFR',
            'aircraft' => 'B772/H-SDE2E3FGHIJ5LORVWXY/LB1D1', 'departure' => 'KDFW', 'destination' => 'KLAX',
        ])
        ->and($plans[2]->only(['aircraft', 'departure', 'destination']))->toBe(['aircraft' => null, 'departure' => null, 'destination' => null]);
});

it('imports the same files from a directory, or one file alone', function () {
    File::put("{$this->directory}/connections_2026.csv", CONNECTIONS);
    File::put("{$this->directory}/flightplans_2026.csv", FLIGHT_PLANS);

    $import = app(VatsimImporter::class)->import($this->directory);

    expect([$import->connections, $import->flight_plans])->toBe([3, 3]);

    $alone = app(VatsimImporter::class)->import("{$this->directory}/connections_2026.csv");

    expect([$alone->connections, $alone->flight_plans])->toBe([3, 0])
        ->and(VatsimConnection::count())->toBe(3);
});

it('duplicates nothing when a newer file of the same year is imported', function () {
    $importer = app(VatsimImporter::class);
    $importer->import(vatsimArchive($this->directory));

    // The same year a few weeks later: a connection that was open has ended, one flight plan
    // is no longer there, and there is more of both.
    $connections = str_replace('2026-01-01 03:35:59', '2026-01-01 04:00:00', CONNECTIONS)."\n116000000,TVF251,1554859,2026-04-01 10:00:00,2026-04-01 11:00:00";
    $flightPlans = str_replace("0,1254738,VFR,N3291F,,,,2026-02-01 10:00:00\n", '', FLIGHT_PLANS."\n")
        .'116000000,1554859,IFR,TVF251,A20N/M-SDE2E3FGHIRWXY/LB1,LFMN,LFSB,2026-04-01 10:01:00';

    $import = $importer->import(vatsimArchive($this->directory, $connections, $flightPlans, 'vatsim-data-2026-b'));

    expect($import->status)->toBe(Status::DONE)
        ->and(VatsimConnection::count())->toBe(4)
        ->and(VatsimConnection::find(115834941)->disconnected_at->toDateTimeString())->toBe('2026-01-01 04:00:00')
        ->and(VatsimFlightPlan::orderBy('filed_at')->pluck('callsign')->all())->toBe(['TVF250', 'PAA33', 'TVF251']);
});

it('keeps the flight plans of the periods a file does not cover', function () {
    VatsimFlightPlan::create(['cid' => 1, 'callsign' => 'OLD1', 'filed_at' => '2025-12-31 23:00:00']);

    app(VatsimImporter::class)->import(vatsimArchive($this->directory));

    expect(VatsimFlightPlan::where('callsign', 'OLD1')->exists())->toBeTrue();
});

it('leaves out a header and lines that are not data', function () {
    File::put("{$this->directory}/connections_2026.csv", "id,callsign,cid,start,end\n".CONNECTIONS."\nnot,a,row\n1,AAL1,abc,2026-01-01 00:00:00,2026-01-01 01:00:00\n");

    expect(app(VatsimImporter::class)->import($this->directory)->connections)->toBe(3);
});

it('downloads the archive from an address, also from a Google Drive link', function () {
    Http::fake(['*' => Http::response(file_get_contents(vatsimArchive($this->directory)), 200, ['Content-Type' => 'application/octet-stream'])]);

    $import = app(VatsimImporter::class)->import('https://drive.google.com/file/d/abc-123_x/view?usp=sharing');

    expect($import->status)->toBe(Status::DONE)->and($import->connections)->toBe(3);
    Http::assertSent(fn ($request) => $request->url() === 'https://drive.usercontent.google.com/download?id=abc-123_x&export=download&confirm=t');
    // The download is not kept.
    expect(File::glob(storage_path('app/private/vatsim-import-*')))->toBe([]);
});

it('fails with the reason when there is nothing to import', function (Closure $source, string $reason) {
    $source = $source($this->directory);

    expect(fn () => app(VatsimImporter::class)->import($source))->toThrow(RuntimeException::class, $reason);

    expect(VatsimImport::sole())->status->toBe(Status::FAILED)->error->toContain($reason);
    // The next import is not kept waiting.
    expect(Cache::lock(VatsimImporter::LOCK, 10)->get())->toBeTrue();
})->with([
    'no such file' => [fn (string $directory) => "{$directory}/missing.tar.gz", 'There is no file'],
    'a directory without the files' => [fn (string $directory) => $directory, 'No connections_*.csv or flightplans_*.csv'],
    'a page instead of a file' => [function () {
        Http::fake(['*' => Http::response('<html>Sign in</html>', 200, ['Content-Type' => 'text/html; charset=utf-8'])]);

        return 'https://example.test/vatsim-data-2026.tar.gz';
    }, 'a web page, not a file'],
]);

it('does not start while another import is running', function () {
    Cache::lock(VatsimImporter::LOCK, 3600)->get();

    $import = app(VatsimImporter::class)->import(vatsimArchive($this->directory));

    expect($import->status)->toBe(Status::FAILED)
        ->and($import->error)->toContain('Another import is running')
        ->and(VatsimConnection::count())->toBe(0);
});

test('vatsim:import reports what it imported', function () {
    $this->artisan('vatsim:import', ['source' => vatsimArchive($this->directory)])
        ->expectsOutputToContain('Imported 3 connections and 3 flight plans')
        ->assertSuccessful();

    $this->artisan('vatsim:import', ['source' => "{$this->directory}/missing.tar.gz"])
        ->expectsOutputToContain('There is no file')
        ->assertFailed();
});

it('marks the import failed when the queue gives up on its job', function () {
    $import = VatsimImport::create(['source' => 'https://example.com/data.tar.gz', 'status' => Status::RUNNING, 'started_at' => now()]);
    Cache::lock(VatsimImporter::LOCK, 600)->get();

    (new ImportVatsimData($import))->failed(new RuntimeException('App\Jobs\ImportVatsimData has timed out.'));

    expect($import->fresh())
        ->status->toBe(Status::FAILED)
        ->error->toContain('timed out')
        ->completed_at->not->toBeNull()
        // The next import is not kept out by the one that died.
        ->and(Cache::lock(VatsimImporter::LOCK, 600)->get())->toBeTrue();
});

it('leaves a finished import alone when its job is reported failed', function () {
    $import = VatsimImport::create(['source' => 'x', 'status' => Status::DONE]);

    (new ImportVatsimData($import))->failed(new RuntimeException('late'));

    expect($import->fresh()->status)->toBe(Status::DONE);
});

it('stores the rows read so far while it runs, for the admin page to follow', function () {
    $import = VatsimImport::create(['source' => 'x', 'status' => Status::PENDING]);
    $seen = [];

    app(VatsimImporter::class)->import(vatsimArchive($this->directory), $import, function () use ($import, &$seen) {
        $seen[] = $import->fresh()->only(['status', 'connections', 'flight_plans']);

        // The next chunk comes long enough after this one to be stored.
        $this->travel(10)->seconds();
    });

    // The flight plans come first in the archive: by the time the connections are read, they are on the page.
    expect($seen)->toHaveCount(2)
        ->and($seen[1]['status'])->toBe(Status::RUNNING)
        ->and($seen[1]['connections'])->toBe(3);
});

it('reads the corrected archive: a connection type, and the file name as VATSIM spelled it', function () {
    $tar = new PharData("{$this->directory}/corrected.tar");
    $tar->addFromString('vatsim-data-2026/connectios_2026.csv', "115834939,TVF250,1554859,1,2026-01-01 00:00:08,2026-01-01 01:37:05\n115900000,SBGR_TWR,1254738,2,2026-03-01 18:00:00,2026-03-01 20:00:00\n115900001,XX_SUP,1254738,4,2026-03-02 18:00:00,2026-03-02 20:00:00\n");
    $tar->addFromString('vatsim-data-2026/flightplans_2026.csv', FLIGHT_PLANS."\n");
    $tar->compress(Phar::GZ);

    $import = app(VatsimImporter::class)->import("{$this->directory}/corrected.tar.gz");

    expect($import->connections)->toBe(3)
        ->and(VatsimConnection::orderBy('id')->pluck('type', 'callsign')->all())->toBe(['TVF250' => 1, 'SBGR_TWR' => 2, 'XX_SUP' => 4]);
});

it('keeps the connection type when a file without it is imported afterwards', function () {
    File::put("{$this->directory}/connections_2026.csv", "115834939,TVF250,1554859,1,2026-01-01 00:00:08,2026-01-01 01:37:05\n");
    app(VatsimImporter::class)->import("{$this->directory}/connections_2026.csv");

    File::put("{$this->directory}/connections_2026.csv", "115834939,TVF250,1554859,2026-01-01 00:00:08,2026-01-01 02:00:00\n");
    app(VatsimImporter::class)->import("{$this->directory}/connections_2026.csv");

    expect(VatsimConnection::sole())
        ->type->toBe(1)
        ->disconnected_at->toDateTimeString()->toBe('2026-01-01 02:00:00');
});
