<?php

use App\Filament\Resources\AirportResource\Pages\ListAirports;
use App\Jobs\ImportAirports;
use App\Models\Airport;
use App\Models\User;
use App\Services\AirportImporter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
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

test('the import job imports the uploaded file and deletes it', function () {
    Storage::fake('local');
    Storage::disk('local')->put('airport-imports/airports.csv', airportsCsv());

    (new ImportAirports('local', 'airport-imports/airports.csv'))->handle(app(AirportImporter::class));

    expect(Airport::count())->toBe(2);
    Storage::disk('local')->assertMissing('airport-imports/airports.csv');
});

test('admins upload the airports file from the airports page', function () {
    Storage::fake('local');
    Queue::fake();
    $this->actingAs(User::factory()->create(['email' => 'admin@ferrlab.com']));

    Livewire::test(ListAirports::class)
        ->callAction('import', data: [
            'file' => UploadedFile::fake()->createWithContent('airports.csv', airportsCsv()),
        ])
        ->assertHasNoActionErrors()
        ->assertNotified('Airport import queued');

    Queue::assertPushed(ImportAirports::class, function (ImportAirports $job) {
        Storage::disk('local')->assertExists($job->path);

        return $job->disk === 'local' && str_starts_with($job->path, 'airport-imports/');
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
