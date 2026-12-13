<?php

use App\Enum\Throwback\Status;
use App\Jobs\GenerateThrowbackStats;
use App\Models\Airport;
use App\Models\Throwback;
use App\Services\ArchetypeResolver;
use App\Services\ThrowbackStatsCalculator;
use App\Services\ThrowbackStatsService;
use App\Support\Geo;
use Illuminate\Support\Facades\DB;

beforeEach(function () {
    config(['throwback.year' => 2026]);

    Airport::insert([
        ['icao' => 'SBGR', 'name' => 'Guarulhos', 'city' => 'São Paulo', 'latitude' => -23.4356, 'longitude' => -46.4731, 'country' => 'BR', 'continent' => 'SA'],
        ['icao' => 'SBRJ', 'name' => 'Santos Dumont', 'city' => 'Rio de Janeiro', 'latitude' => -22.9105, 'longitude' => -43.1631, 'country' => 'BR', 'continent' => 'SA'],
        ['icao' => 'LPPT', 'name' => 'Humberto Delgado', 'city' => 'Lisbon', 'latitude' => 38.7813, 'longitude' => -9.1359, 'country' => 'PT', 'continent' => 'EU'],
    ]);
});

function throwbackWith(array $flights, array $sessions = [], int $year = 2026, string $cid = '1234567'): Throwback
{
    $throwback = Throwback::create(['cid' => $cid, 'year' => $year, 'status' => Status::DONE]);
    $task = $throwback->fetchTasks()->create([
        'type' => 'flights', 'starts_at' => "$year-01-01", 'ends_at' => "$year-01-31", 'status' => 'done',
    ]);

    foreach ($flights as [$dep, $dest, $aircraft, $departed, $seconds, $altitude]) {
        DB::table('flights')->insert([
            'fetch_task_id' => $task->id, 'throwback_id' => $throwback->id, 'source_id' => uniqid(),
            'callsign' => 'TAM3000', 'departure' => $dep, 'destination' => $dest, 'aircraft' => $aircraft,
            'altitude' => $altitude, 'departed' => $departed, 'arrived' => $departed, 'logged_on' => $departed,
            'distance' => 0, 'flight_time' => $seconds,
        ]);
    }

    foreach ($sessions as [$callsign, $loggedOn, $seconds]) {
        DB::table('atc_sessions')->insert([
            'fetch_task_id' => $task->id, 'throwback_id' => $throwback->id, 'source_id' => uniqid(),
            'callsign' => $callsign, 'logged_on' => $loggedOn, 'logged_off' => $loggedOn, 'duration' => $seconds,
        ]);
    }

    return $throwback;
}

it('measures great-circle distance in nautical miles', function () {
    // São Paulo/Guarulhos to Lisbon is about 4,270 nm.
    expect(Geo::distanceNm(-23.4356, -46.4731, 38.7813, -9.1359))->toBeGreaterThan(4200)->toBeLessThan(4340);
});

it('builds the stats document from flights and ATC sessions', function () {
    $throwback = throwbackWith(
        flights: [
            ['SBGR', 'SBRJ', 'A20N', '2026-03-07T22:00:00+00:00', 3000, '35000'],
            ['SBRJ', 'SBGR', 'A20N', '2026-03-08T22:00:00+00:00', 3200, 'FL360'],
            ['SBGR', 'SBRJ', 'B738', '2026-03-09T22:00:00+00:00', 3100, '34000'],
            ['SBGR', 'LPPT', 'B77W', '2026-07-01T02:00:00+00:00', 36000, '41000'],
            ['SBGR', 'NULL', 'C172', '2026-07-20T15:00:00+00:00', 1800, 'NULL'],
        ],
        sessions: [
            ['SBGR_TWR', '2026-10-03T19:00:00+00:00', 7200],
            ['SBGR_TWR', '2026-10-04T19:00:00+00:00', 3600],
            ['SBWJ_APP', '2026-06-14T12:00:00+00:00', 9000],
        ],
    );

    $stats = app(ThrowbackStatsCalculator::class)->calculate($throwback);

    expect($stats['totals'])
        ->flights->toBe(5)
        ->airborne_seconds->toBe(47100)
        ->atc_seconds->toBe(19800)
        ->online_seconds->toBe(66900)
        ->atc_sessions->toBe(3)
        ->airports->toBe(3)
        ->countries->toBe(2)
        ->continents->toBe(2)
        ->active_days->toBe(8);

    expect($stats['totals']['distance_nm'])->toBeGreaterThan(4700)->toBeLessThan(5000);

    expect($stats['atc'])
        ->positions->toBe(2)
        ->home->toMatchArray(['callsign' => 'SBGR_TWR', 'seconds' => 10800, 'sessions' => 2])
        ->longest_session->toMatchArray(['callsign' => 'SBWJ_APP', 'seconds' => 9000, 'date' => '2026-06-14'])
        ->busiest_month->toMatchArray(['month' => 10, 'seconds' => 10800]);
    expect(collect($stats['atc']['ladder'])->pluck('seconds', 'facility')->all())
        ->toBe(['DEL' => 0, 'GND' => 0, 'TWR' => 10800, 'APP' => 9000, 'CTR' => 0]);

    expect($stats['fleet'])
        ->types->toBe(4)
        ->highest_cruise->toBe(['altitude' => 41000, 'aircraft' => 'B77W']);
    expect($stats['fleet']['top'][0])->toMatchArray(['icao' => 'A20N', 'flights' => 2, 'share' => 0.4]);
    expect(collect($stats['fleet']['categories'])->pluck('flights', 'key')->all())
        ->toMatchArray(['narrow' => 3, 'wide' => 1, 'ga' => 1]);

    expect($stats['airports']['home'])->toMatchArray(['icao' => 'SBGR', 'city' => 'São Paulo', 'movements' => 5]);
    expect($stats['airports']['points'])->toHaveCount(3);

    expect($stats['routes'])->count->toBe(3);
    expect($stats['routes']['top'])->toMatchArray(['departure' => 'SBGR', 'destination' => 'SBRJ', 'count' => 2]);
    expect($stats['routes']['longest'])->toMatchArray(['departure' => 'SBGR', 'destination' => 'LPPT', 'aircraft' => 'B77W']);
    expect($stats['routes']['shortest']['distance_nm'])->toBeGreaterThan(150)->toBeLessThan(220);

    expect($stats['rhythm'])
        ->longest_streak->toBe(3)
        ->peak_month->toBe(3);
    expect($stats['rhythm']['days'])->toHaveCount(365);
    expect($stats['rhythm']['months'][2])->toBe(3);

    expect($stats['airline'])->toBe(['code' => 'TAM', 'flights' => 5]);
    expect($stats['archetype']['key'])->toBeIn(ArchetypeResolver::KEYS);
});

it('picks the longest flight by hours, not by miles', function () {
    $stats = app(ThrowbackStatsCalculator::class)->calculate(throwbackWith(flights: [
        ['SBGR', 'LPPT', 'B77W', '2026-07-01T02:00:00+00:00', 36000, '41000'],
        ['SBGR', 'SBRJ', 'C172', '2026-07-02T02:00:00+00:00', 40000, '8000'],
    ]));

    expect($stats['routes']['longest'])->toMatchArray(['departure' => 'SBGR', 'destination' => 'SBRJ', 'seconds' => 40000]);
    expect($stats['routes']['shortest'])->toMatchArray(['departure' => 'SBGR', 'destination' => 'SBRJ']);
});

it('leaves another year\'s recap out of the stats', function () {
    throwbackWith(year: 2025, flights: [
        ['SBGR', 'SBRJ', 'A320', '2025-05-01T12:00:00+00:00', 3000, '35000'],
    ]);
    $throwback = throwbackWith(year: 2026, flights: [
        ['SBGR', 'LPPT', 'B77W', '2026-11-09T12:00:00+00:00', 36000, '39000'],
    ]);

    $stats = app(ThrowbackStatsCalculator::class)->calculate($throwback);

    expect($stats)->not->toHaveKey('previous')
        ->and($stats['airports'])->not->toHaveKey('first_time')
        ->and($stats['totals']['flights'])->toBe(1);
});

it('calls a member who mostly flies without a flight plan a free spirit', function () {
    $flights = [];

    foreach (range(1, 14) as $day) {
        // Eight flights without a flight plan, six with one.
        $flights[] = $day <= 8
            ? ['NULL', 'NULL', 'NULL', sprintf('2026-03-%02dT12:00:00+00:00', $day), 3000, 'NULL']
            : ['SBGR', 'SBRJ', 'A20N', sprintf('2026-03-%02dT12:00:00+00:00', $day), 3000, 'NULL'];
    }

    $stats = app(ThrowbackStatsCalculator::class)->calculate(throwbackWith(flights: $flights));

    expect($stats['archetype']['key'])->toBe('free_spirit')
        ->and($stats['totals']['flights'])->toBe(14)
        ->and($stats['totals']['airports'])->toBe(2);
});

it('handles a member with no activity', function () {
    $stats = app(ThrowbackStatsCalculator::class)->calculate(throwbackWith(flights: []));

    expect($stats['totals'])->flights->toBe(0)->online_seconds->toBe(0);
    expect($stats['atc'])->toBeNull();
    expect($stats['routes']['top'])->toBeNull();
    expect($stats['rhythm'])->peak_hour->toBeNull()->favourite_weekday->toBeNull();
    expect($stats['archetype']['key'])->toBe('sunday_flyer');
});

it('picks an archetype from the traits', function (array $traits, string $expected) {
    $base = [
        'flights' => 100, 'flight_seconds' => 360000, 'atc_seconds' => 0, 'countries' => 3, 'types' => 4, 'active_days' => 60,
        'avg_leg_nm' => 500.0, 'night_share' => 0.2, 'dawn_share' => 0.1, 'weekend_share' => 0.3,
        'wide_share' => 0.1, 'ga_share' => 0.1, 'top_route_share' => 0.1, 'no_plan_share' => 0.1,
    ];

    expect((new ArchetypeResolver)->resolve([...$base, ...$traits]))->toBe($expected);
})->with([
    'mostly controlling' => [['atc_seconds' => 900000], 'tower_voice'],
    'both sides' => [['atc_seconds' => 200000], 'double_agent'],
    'few flights' => [['flights' => 5], 'sunday_flyer'],
    'mostly without a flight plan' => [['no_plan_share' => 0.5], 'free_spirit'],
    'few flights, none with a flight plan' => [['flights' => 5, 'no_plan_share' => 1.0], 'sunday_flyer'],
    'many countries' => [['countries' => 14], 'globetrotter'],
    'long legs at night' => [['avg_leg_nm' => 2500.0, 'night_share' => 0.6], 'long_haul_night_owl'],
    'wide-bodies' => [['wide_share' => 0.7], 'heavy_hauler'],
    'one route' => [['top_route_share' => 0.4], 'air_bridge_regular'],
    'general aviation' => [['ga_share' => 0.8], 'pattern_rat'],
    'weekends' => [['weekend_share' => 0.7], 'weekend_warrior'],
    'nothing special' => [[], 'line_captain'],
]);

it('stores the stats and serves them with a percentile', function () {
    $throwback = throwbackWith(flights: [
        ['SBGR', 'SBRJ', 'A20N', '2026-03-07T22:00:00+00:00', 3000, '35000'],
    ]);
    Throwback::create(['cid' => '7654321', 'year' => 2026, 'status' => Status::DONE, 'online_seconds' => 90000]);

    (new GenerateThrowbackStats($throwback))->handle(app(ThrowbackStatsService::class));
    $throwback->update(['status' => Status::DONE]);

    expect($throwback->fresh()->online_seconds)->toBe(3000);

    $this->getJson('/api/throwback/1234567')
        ->assertOk()
        ->assertJsonPath('stats.version', 1)
        ->assertJsonPath('stats.totals.flights', 1)
        ->assertJsonPath('percentile', ['top_percent' => 100, 'of' => 2]);
});
