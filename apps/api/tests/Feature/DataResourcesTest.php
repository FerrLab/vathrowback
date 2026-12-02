<?php

use App\Enum\Throwback\Status;
use App\Filament\Resources\AtcSessionResource\Pages\ListAtcSessions;
use App\Filament\Resources\FlightResource\Pages\ListFlights;
use App\Filament\Resources\StatsimFlightResource\Pages\ListStatsimFlights;
use App\Filament\Resources\ThrowbackResource\Pages\ListThrowbacks;
use App\Models\Airport;
use App\Models\AtcSession;
use App\Models\Flight;
use App\Models\StatsimFlight;
use App\Models\Throwback;
use App\Models\User;
use App\Support\AtcCallsign;
use App\Support\Duration;
use Livewire\Livewire;

beforeEach(function () {
    config(['throwback.year' => 2026]);
    $this->actingAs(User::factory()->create(['email' => 'admin@ferrlab.com']));
});

/**
 * A finished throwback with one fetch task, which flights and ATC sessions hang from.
 */
function throwbackFor(string $cid, int $year = 2026): array
{
    $throwback = Throwback::create(['cid' => $cid, 'year' => $year, 'status' => Status::DONE]);
    $task = $throwback->fetchTasks()->create([
        'type' => 'flights', 'starts_at' => "$year-01-01", 'ends_at' => "$year-01-31", 'status' => 'done',
    ]);

    return [$throwback, $task];
}

function flightOf(array $owner, array $attributes = []): Flight
{
    [$throwback, $task] = $owner;

    return Flight::create([
        'fetch_task_id' => $task->id, 'throwback_id' => $throwback->id, 'statsim_id' => uniqid(),
        'callsign' => 'TAM3000', 'departure' => 'SBGR', 'destination' => 'SBRJ', 'aircraft' => 'A20N', 'altitude' => '35000',
        'departed' => '2026-03-07T22:00:00+00:00', 'arrived' => '2026-03-07T23:00:00+00:00', 'logged_on' => '2026-03-07 21:50:00',
        'distance' => 183, 'flight_time' => 3600,
        ...$attributes,
    ]);
}

function sessionOf(array $owner, string $callsign): AtcSession
{
    [$throwback, $task] = $owner;

    return AtcSession::create([
        'fetch_task_id' => $task->id, 'throwback_id' => $throwback->id, 'statsim_id' => uniqid(), 'callsign' => $callsign,
        'logged_on' => '2026-10-03T19:00:00+00:00', 'logged_off' => '2026-10-03T21:00:00+00:00', 'duration' => 7200,
    ]);
}

describe('flights', function () {
    it('lists the flights of every throwback', function () {
        $flight = flightOf(throwbackFor('1111111'));

        $this->get('/admin/flights')->assertOk()->assertSee('TAM3000')->assertSee('1111111');

        Livewire::test(ListFlights::class)->assertCanSeeTableRecords([$flight]);
    });

    it('filters by member, airport, aircraft and missing distance', function () {
        $mine = flightOf(throwbackFor('1111111'));
        $theirs = flightOf(throwbackFor('2222222'), ['departure' => 'LPPT', 'destination' => 'EGLL', 'aircraft' => 'B738', 'distance' => 0]);

        Livewire::test(ListFlights::class)
            ->filterTable('cid', ['cid' => '1111111'])
            ->assertCanSeeTableRecords([$mine])->assertCanNotSeeTableRecords([$theirs])
            ->resetTableFilters()
            ->filterTable('airport', ['value' => 'egll'])
            ->assertCanSeeTableRecords([$theirs])->assertCanNotSeeTableRecords([$mine])
            ->resetTableFilters()
            ->filterTable('aircraft', ['value' => 'A20N'])
            ->assertCanSeeTableRecords([$mine])->assertCanNotSeeTableRecords([$theirs])
            ->resetTableFilters()
            ->filterTable('missing_distance')
            ->assertCanSeeTableRecords([$theirs])->assertCanNotSeeTableRecords([$mine]);
    });

    it('filters by edition', function () {
        $thisYear = flightOf(throwbackFor('1111111', 2026));
        $lastYear = flightOf(throwbackFor('1111111', 2025));

        Livewire::test(ListFlights::class)
            ->filterTable('year', 2025)
            ->assertCanSeeTableRecords([$lastYear])->assertCanNotSeeTableRecords([$thisYear]);
    });

    it('cannot be created, edited or deleted', function () {
        $this->get('/admin/flights/create')->assertNotFound();

        Livewire::test(ListFlights::class)->assertActionDoesNotExist('create');
    });
});

describe('ATC sessions', function () {
    it('lists sessions and filters them by facility and member', function () {
        $tower = sessionOf(throwbackFor('1111111'), 'SBGR_TWR');
        $approach = sessionOf(throwbackFor('2222222'), 'SBWJ_APP');

        $this->get('/admin/atc-sessions')->assertOk()->assertSee('SBGR_TWR')->assertSee('2h 00m');

        Livewire::test(ListAtcSessions::class)
            ->assertCanSeeTableRecords([$tower, $approach])
            ->filterTable('facility', 'TWR')
            ->assertCanSeeTableRecords([$tower])->assertCanNotSeeTableRecords([$approach])
            ->resetTableFilters()
            ->filterTable('cid', ['cid' => '2222222'])
            ->assertCanSeeTableRecords([$approach])->assertCanNotSeeTableRecords([$tower]);
    });

    it('reads the facility from the callsign', function (string $callsign, ?string $facility, ?string $rung) {
        expect(AtcCallsign::facility($callsign))->toBe($facility)
            ->and(AtcCallsign::rung($callsign))->toBe($rung);
    })->with([
        ['SBGR_TWR', 'TWR', 'TWR'],
        ['SBWJ_1_APP', 'APP', 'APP'],
        ['SBGR_DEP', 'DEP', 'APP'],
        ['SBBS_FSS', 'FSS', 'CTR'],
        ['sbgr_gnd', 'GND', 'GND'],
        ['SBGR_ATIS', null, null],
        ['KEWYN_OBS', null, null],
        ['NOSUFFIX', null, null],
    ]);
});

describe('StatSim flights', function () {
    function statsimRow(int $id, array $attributes = []): StatsimFlight
    {
        return StatsimFlight::create([
            'id' => $id, 'vatsimid' => '1111111', 'callsign' => 'TAP123', 'departure' => 'LPPT', 'destination' => 'EGLL',
            'aircraft' => 'A320/M-SDE3FGHIRWY/LB1', 'altitude' => '36000', 'loggedOn' => '2026-03-07 10:00:00',
            ...$attributes,
        ]);
    }

    it('lists the raw download with the aircraft type only', function () {
        statsimRow(1);

        $this->get('/admin/statsim-flights')->assertOk()->assertSee('TAP123')->assertSee('A320');
    });

    it('filters by member, callsign prefix, airport and day', function () {
        $mine = statsimRow(1);
        $theirs = statsimRow(2, ['vatsimid' => '2222222', 'callsign' => 'BAW5', 'departure' => 'EGLL', 'destination' => 'RJTT', 'loggedOn' => '2026-04-01 08:00:00']);

        Livewire::test(ListStatsimFlights::class)
            ->assertCanSeeTableRecords([$mine, $theirs])
            ->filterTable('cid', ['value' => '2222222'])
            ->assertCanSeeTableRecords([$theirs])->assertCanNotSeeTableRecords([$mine])
            ->resetTableFilters()
            ->filterTable('callsign', ['value' => 'tap'])
            ->assertCanSeeTableRecords([$mine])->assertCanNotSeeTableRecords([$theirs])
            ->resetTableFilters()
            ->filterTable('airport', ['value' => 'RJTT'])
            ->assertCanSeeTableRecords([$theirs])->assertCanNotSeeTableRecords([$mine])
            ->resetTableFilters()
            ->filterTable('logged_on', ['from' => '2026-04-01', 'until' => '2026-04-01'])
            ->assertCanSeeTableRecords([$theirs])->assertCanNotSeeTableRecords([$mine]);
    });
});

describe('throwbacks and airports', function () {
    it('recalculates the stats of a finished throwback', function () {
        Airport::insert([
            ['icao' => 'SBGR', 'name' => 'Guarulhos', 'latitude' => -23.4356, 'longitude' => -46.4731, 'country' => 'BR', 'continent' => 'SA'],
            ['icao' => 'SBRJ', 'name' => 'Santos Dumont', 'latitude' => -22.9105, 'longitude' => -43.1631, 'country' => 'BR', 'continent' => 'SA'],
        ]);
        $owner = throwbackFor('1111111');
        $flight = flightOf($owner, ['distance' => 0]);

        Livewire::test(ListThrowbacks::class)
            ->callTableAction('recalculateStats', $owner[0])
            ->assertNotified('Stats recalculated for CID 1111111');

        expect($owner[0]->fresh())
            ->online_seconds->toBe(3600)
            ->stats->totals->flights->toBe(1);
        expect($flight->fresh()->distance)->toBeGreaterThan(150);
    });

    it('shows the stats on the view page', function () {
        [$throwback] = throwbackFor('1111111');
        $throwback->update(['online_seconds' => 7200, 'stats' => [
            'totals' => ['online_seconds' => 7200, 'airborne_seconds' => 3600, 'atc_seconds' => 3600, 'active_days' => 2, 'flights' => 1, 'atc_sessions' => 1, 'distance_nm' => 183, 'airports' => 2, 'countries' => 1],
            'airports' => ['home' => ['icao' => 'SBGR']],
            'routes' => ['top' => ['departure' => 'SBGR', 'destination' => 'SBRJ', 'count' => 1]],
            'fleet' => ['top' => [['icao' => 'A20N']]],
            'atc' => ['home' => ['callsign' => 'SBGR_TWR']],
            'archetype' => ['key' => 'sunday_flyer'],
            'previous' => null,
        ]]);

        $this->get("/admin/throwbacks/{$throwback->id}")
            ->assertOk()
            ->assertSee('SBGR → SBRJ ×1')
            ->assertSee('SBGR_TWR')
            ->assertSee('sunday_flyer')
            ->assertSee('Recalculate stats');
    });

    it('lists airports with their country and continent', function () {
        Airport::create(['icao' => 'LPPT', 'name' => 'Lisbon', 'latitude' => 38.78, 'longitude' => -9.13, 'country' => 'PT', 'continent' => 'EU']);

        $this->get('/admin/airports')->assertOk()->assertSee('PT')->assertSee('Europe');
    });
});

it('formats durations', function (int $seconds, string $expected) {
    expect(Duration::human($seconds))->toBe($expected);
})->with([[0, '0m'], [59, '0m'], [720, '12m'], [3600, '1h 00m'], [6585, '1h 49m'], [360000, '100h 00m']]);
