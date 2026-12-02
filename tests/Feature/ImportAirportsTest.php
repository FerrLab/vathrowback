<?php

use App\Models\Airport;

test('airports are imported from an OurAirports csv', function () {
    $this->artisan('airports:import', ['--file' => base_path('tests/Fixtures/airports.csv')])
        ->assertSuccessful();

    expect(Airport::count())->toBe(2);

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

    $this->artisan('airports:import', ['--file' => base_path('tests/Fixtures/airports.csv')])
        ->assertSuccessful();

    expect(Airport::where('icao', 'LPPT')->count())->toBe(1)
        ->and(Airport::where('icao', 'LPPT')->value('name'))->toBe('Lisbon Humberto Delgado Airport');
});
