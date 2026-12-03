<?php

use App\Filament\Resources\AirportResource\Pages\ListAirports;
use App\Jobs\ImportAirports;
use App\Models\Airport;
use App\Models\User;
use App\Services\AirportImporter;
use Illuminate\Http\Client\Request;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Sleep;
use Livewire\Livewire;

function airportsCsv(): string
{
    return implode("\n", [
        '"id","ident","type","name","latitude_deg","longitude_deg","elevation_ft","continent","iso_country","iso_region","municipality","scheduled_service","icao_code","iata_code","gps_code","local_code","home_link","wikipedia_link","keywords"',
        '2434,"LPPT","large_airport","Lisbon Humberto Delgado Airport",38.7813,-9.13592,374,"EU","PT","PT-11","Lisbon","yes","LPPT","LIS","LPPT",,,,',
        '6523,"00A","heliport","Total RF Heliport",40.070985,-74.933689,11,"NA","US","US-PA","Bensalem","no",,,"K00A","00A",,,',
        '9999,"XX01","closed","Old Closed Field",10,10,5,"NA","US","US-PA","Nowhere","no",,,"XX01",,,,',
        '9998,"LPPT-H","heliport","Lisbon Hospital Heliport",38.75,-9.15,300,"EU","PT","PT-11","Lisbon","no","LPPT",,,,,,',
    ])."\n";
}

function airportsCsvPath(): string
{
    $path = tempnam(sys_get_temp_dir(), 'airports');
    file_put_contents($path, airportsCsv());

    return $path;
}

test('airports are imported from an OurAirports csv', function () {
    expect(app(AirportImporter::class)->import(airportsCsvPath()))->toBe(2);

    $lisbon = Airport::where('icao', 'LPPT')->first();
    expect($lisbon->name)->toBe('Lisbon Humberto Delgado Airport')
        ->and($lisbon->city)->toBe('Lisbon')
        ->and($lisbon->latitude)->toBe(38.7813)
        ->and($lisbon->longitude)->toBe(-9.13592)
        ->and($lisbon->altitude)->toBe(374);

    // Falls back to the GPS code when there is no ICAO code; closed airports are skipped.
    expect(Airport::where('icao', 'K00A')->exists())->toBeTrue()
        ->and(Airport::where('icao', 'XX01')->exists())->toBeFalse();
});

test('importing again updates existing airports', function () {
    Airport::create(['icao' => 'LPPT', 'name' => 'Old name', 'latitude' => 0, 'longitude' => 0]);

    app(AirportImporter::class)->import(airportsCsvPath());

    expect(Airport::where('icao', 'LPPT')->count())->toBe(1)
        ->and(Airport::where('icao', 'LPPT')->value('name'))->toBe('Lisbon Humberto Delgado Airport');
});

test('a file that is not an OurAirports csv is rejected', function () {
    $path = tempnam(sys_get_temp_dir(), 'airports');
    file_put_contents($path, "foo,bar\n1,2\n");

    app(AirportImporter::class)->import($path);
})->throws(InvalidArgumentException::class);

/*
 * The web and the queue containers each have a disk of their own. The job that imports the
 * airports must not need a file from another container: it downloads the file itself.
 */
describe('importing from OurAirports', function () {
    beforeEach(function () {
        config(['services.ourairports.airports_url' => 'https://ourairports.test/airports.csv']);
        Storage::fake('local');
        Sleep::fake();
    });

    it('downloads the airports file and imports it, in the job itself', function () {
        Http::fake(['ourairports.test/*' => Http::response(airportsCsv())]);

        (new ImportAirports)->handle(app(AirportImporter::class));

        Http::assertSent(fn (Request $request) => $request->url() === 'https://ourairports.test/airports.csv');
        expect(Airport::pluck('icao')->sort()->values()->all())->toBe(['K00A', 'LPPT']);
        // The download is not kept.
        expect(Storage::disk('local')->allFiles())->toBe([]);
    });

    it('fails when the download fails, and imports nothing', function () {
        Http::fake(['ourairports.test/*' => Http::response('Bad gateway', 502)]);

        expect(fn () => app(AirportImporter::class)->importFromOurAirports())->toThrow(RequestException::class);

        expect(Airport::count())->toBe(0)
            ->and(Storage::disk('local')->allFiles())->toBe([]);
    });

    it('rejects an answer that is not the airports file', function () {
        Http::fake(['ourairports.test/*' => Http::response('<html><body>Moved</body></html>')]);

        expect(fn () => app(AirportImporter::class)->importFromOurAirports())->toThrow(InvalidArgumentException::class);

        expect(Storage::disk('local')->allFiles())->toBe([]);
    });

    it('is started by admins from the airports page, without a file', function () {
        Queue::fake();
        $this->actingAs(User::factory()->create(['email' => 'admin@ferrlab.com']));

        Livewire::test(ListAirports::class)
            ->callAction('import')
            ->assertHasNoActionErrors()
            ->assertNotified('Airport import queued');

        Queue::assertPushed(ImportAirports::class, 1);
    });
});

describe('airports:import', function () {
    it('downloads the file from OurAirports when no file is given', function () {
        config(['services.ourairports.airports_url' => 'https://ourairports.test/airports.csv']);
        Storage::fake('local');
        Http::fake(['ourairports.test/*' => Http::response(airportsCsv())]);

        $this->artisan('airports:import')
            ->expectsOutputToContain('Imported 2 airports.')
            ->assertSuccessful();

        expect(Airport::count())->toBe(2);
    });

    it('imports a file that is already on the disk', function () {
        Http::fake();

        $this->artisan('airports:import', ['file' => airportsCsvPath()])
            ->expectsOutputToContain('Imported 2 airports.')
            ->assertSuccessful();

        Http::assertNothingSent();
    });

    it('says why when the download fails', function () {
        config(['services.ourairports.airports_url' => 'https://ourairports.test/airports.csv']);
        Storage::fake('local');
        Sleep::fake();
        Http::fake(['ourairports.test/*' => Http::response('Bad gateway', 502)]);

        $this->artisan('airports:import')
            ->expectsOutputToContain('502')
            ->assertFailed();
    });
});

test('the airports page lists airports', function () {
    $this->actingAs(User::factory()->create(['email' => 'admin@ferrlab.com']));
    Airport::create(['icao' => 'LPPT', 'name' => 'Lisbon Humberto Delgado Airport', 'city' => 'Lisbon', 'latitude' => 38.78, 'longitude' => -9.13, 'altitude' => 374]);

    $this->get('/admin/airports')->assertOk()->assertSee('Lisbon Humberto Delgado Airport');
});

test('only ferrlab staff can open the airports page outside local', function () {
    $this->actingAs(User::factory()->create(['email' => 'someone@example.com']));

    $this->get('/admin/airports')->assertForbidden();
});
