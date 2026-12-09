<?php

use App\Enum\FetchTask\Status as FetchTaskStatus;
use App\Enum\FetchTask\Type;
use App\Enum\Throwback\Status;
use App\Jobs\RunFetchTask;
use App\Models\Airport;
use App\Models\FetchTask;
use App\Models\Throwback;
use App\Models\VatsimConnection;
use App\Models\VatsimFlightPlan;
use App\Services\Vatsim\VatsimData;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

// When one fetch job fails for good, the batch's catch callback deletes the throwback,
// and the delete cascades to its fetch tasks. The batch's other RunFetchTask jobs are
// still queued: they should be dropped quietly, not each end up in failed_jobs with a
// ModelNotFoundException.
it('drops a queued fetch job whose throwback was deleted', function () {
    config(['queue.default' => 'database']);

    $throwback = Throwback::create(['cid' => '1234567', 'year' => 2026, 'status' => Status::CREATED]);
    $fetchTask = $throwback->fetchTasks()->create([
        'type' => Type::ATC,
        'starts_at' => '2026-01-01 00:00:00',
        'ends_at' => '2026-01-31 23:59:59',
        'status' => FetchTaskStatus::CREATED,
    ]);

    RunFetchTask::dispatch($fetchTask);
    $throwback->delete();

    $this->artisan('queue:work', ['--once' => true])->assertSuccessful();

    expect(DB::table('jobs')->count())->toBe(0)
        ->and(DB::table('failed_jobs')->count())->toBe(0);
});

/** A fetch task of January 2026 for the member the tests are about. */
function januaryTask(Type $type): FetchTask
{
    return Throwback::create(['cid' => '1234567', 'year' => 2026, 'status' => Status::CREATED])->fetchTasks()->create([
        'type' => $type,
        'starts_at' => '2026-01-01 00:00:00',
        'ends_at' => '2026-01-31 23:59:59',
        'status' => FetchTaskStatus::CREATED,
    ]);
}

function connection(int $id, string $callsign, string $from, string $to, int $cid = 1234567): void
{
    VatsimConnection::create(['id' => $id, 'cid' => $cid, 'callsign' => $callsign, 'connected_at' => $from, 'disconnected_at' => $to]);
}

function flightPlan(?int $connectionId, string $callsign, string $filedAt, ?string $departure, ?string $destination, string $aircraft = 'A20N/M-SDE2E3FGHIRWXY/LB1', int $cid = 1234567): void
{
    VatsimFlightPlan::create([
        'connection_id' => $connectionId, 'cid' => $cid, 'callsign' => $callsign, 'flight_rules' => 'IFR',
        'aircraft' => $aircraft, 'departure' => $departure, 'destination' => $destination, 'filed_at' => $filedAt,
    ]);
}

function copiedFlights(FetchTask $task): Collection
{
    app()->call([new RunFetchTask($task), 'handle']);

    return DB::table('flights')->where('fetch_task_id', $task->id)->orderBy('source_id')->get()->keyBy('source_id');
}

it('makes a flight of each connection as a pilot, timed by the connection', function () {
    Airport::insert([
        ['icao' => 'SBGR', 'name' => 'Guarulhos', 'latitude' => -23.4356, 'longitude' => -46.4731],
        ['icao' => 'SBRJ', 'name' => 'Santos Dumont', 'latitude' => -22.9105, 'longitude' => -43.1631],
    ]);

    connection(1, 'TAM1', '2026-01-10 12:00:00', '2026-01-10 12:45:00');
    flightPlan(1, 'TAM1', '2026-01-10 12:01:00', 'SBGR', 'SBRJ');
    // Another member, a connection as a controller and one outside the month: not this task's flights.
    connection(2, 'GLO9', '2026-01-10 12:00:00', '2026-01-10 13:00:00', cid: 7654321);
    connection(3, 'SBGR_TWR', '2026-01-11 12:00:00', '2026-01-11 13:00:00');
    connection(4, 'TAM4', '2026-02-01 00:00:00', '2026-02-01 01:00:00');

    $task = januaryTask(Type::FLIGHTS);
    $flights = copiedFlights($task);

    expect($flights->keys()->all())->toEqual([1])
        ->and($flights[1]->callsign)->toBe('TAM1')
        ->and($flights[1]->departure)->toBe('SBGR')
        ->and($flights[1]->destination)->toBe('SBRJ')
        ->and($flights[1]->aircraft)->toBe('A20N')
        ->and((int) $flights[1]->flight_time)->toBe(45 * 60)
        // São Paulo to Rio is about 180 nm.
        ->and((int) $flights[1]->distance)->toBeGreaterThan(150)->toBeLessThan(220)
        ->and($task->fresh()->status)->toBe(FetchTaskStatus::DONE);
});

it('takes the latest flight plan filed on the connection', function () {
    connection(1, 'TAM1', '2026-01-10 12:00:00', '2026-01-10 14:00:00');
    flightPlan(1, 'TAM1', '2026-01-10 12:01:00', 'SBGR', 'SBRJ');
    flightPlan(1, 'TAM1', '2026-01-10 12:20:00', 'SBGR', 'SBSP', 'B738/M-SDE2E3FGHIRWXY/LB1');
    // Filed later under the same callsign, but VATSIM recorded no connection for it: the
    // plans it did record for the connection come first.
    flightPlan(null, 'TAM1', '2026-01-10 12:30:00', 'SBGR', 'SBKP');

    $flight = copiedFlights(januaryTask(Type::FLIGHTS))[1];

    expect($flight->destination)->toBe('SBSP')->and($flight->aircraft)->toBe('B738');
});

it('matches a flight plan without a connection by callsign and time', function () {
    // Filed while connected.
    connection(1, 'TAM1', '2026-01-10 12:00:00', '2026-01-10 14:00:00');
    flightPlan(null, 'TAM1', '2026-01-10 12:00:00', 'SBGR', 'SBRJ');
    flightPlan(null, 'TAM1', '2026-01-10 12:10:00', 'SBGR', 'SBSP');
    // Prefiled twenty minutes before connecting.
    connection(2, 'TAM2', '2026-01-11 12:00:00', '2026-01-11 14:00:00');
    flightPlan(null, 'TAM2', '2026-01-11 11:40:00', 'SBBR', 'SBGL');
    // The plans around this one are another callsign's, another day's and another member's.
    connection(3, 'TAM3', '2026-01-12 12:00:00', '2026-01-12 14:00:00');
    flightPlan(null, 'TAM9', '2026-01-12 12:05:00', 'SBPA', 'SBCT');
    flightPlan(null, 'TAM3', '2026-01-11 12:05:00', 'SBPA', 'SBCT');
    flightPlan(null, 'TAM3', '2026-01-12 14:05:00', 'SBPA', 'SBCT');
    flightPlan(null, 'TAM3', '2026-01-12 12:05:00', 'SBPA', 'SBCT', cid: 7654321);

    $flights = copiedFlights(januaryTask(Type::FLIGHTS));

    expect([$flights[1]->departure, $flights[1]->destination])->toBe(['SBGR', 'SBSP'])
        ->and([$flights[2]->departure, $flights[2]->destination])->toBe(['SBBR', 'SBGL'])
        ->and([$flights[3]->departure, $flights[3]->destination])->toBe(['NULL', 'NULL']);
});

it('makes one flight of the reconnections under the same callsign and flight plan', function () {
    // The simulator crashed twice on the way.
    connection(1, 'TAM1', '2026-01-10 12:00:00', '2026-01-10 12:40:00');
    connection(2, 'TAM1', '2026-01-10 12:45:00', '2026-01-10 13:00:00');
    connection(3, 'TAM1', '2026-01-10 13:10:00', '2026-01-10 14:00:00');
    flightPlan(1, 'TAM1', '2026-01-10 12:01:00', 'SBGR', 'SBRJ');
    // The reconnections carry no flight plan of their own: they find it by callsign and time.
    flightPlan(null, 'TAM1', '2026-01-10 12:45:00', 'SBGR', 'SBRJ');

    $flights = copiedFlights(januaryTask(Type::FLIGHTS));

    expect($flights->keys()->all())->toEqual([1])
        ->and($flights[1]->departed)->toStartWith('2026-01-10T12:00:00')
        ->and($flights[1]->arrived)->toStartWith('2026-01-10T14:00:00')
        // The time connected: 40, 15 and 50 minutes, without the gaps.
        ->and((int) $flights[1]->flight_time)->toBe(105 * 60);
});

it('keeps apart the connections that are not the same flight', function () {
    // The same flight number again the next day.
    connection(1, 'TAM1', '2026-01-10 12:00:00', '2026-01-10 13:00:00');
    connection(2, 'TAM1', '2026-01-11 12:00:00', '2026-01-11 13:00:00');
    flightPlan(1, 'TAM1', '2026-01-10 12:01:00', 'SBGR', 'SBRJ');
    flightPlan(2, 'TAM1', '2026-01-11 12:01:00', 'SBGR', 'SBRJ');
    // The way back, minutes after landing, and then another callsign on the same route.
    connection(3, 'TAM1', '2026-01-11 13:10:00', '2026-01-11 14:00:00');
    flightPlan(3, 'TAM1', '2026-01-11 13:11:00', 'SBRJ', 'SBGR');
    connection(4, 'TAM2', '2026-01-11 14:05:00', '2026-01-11 15:00:00');
    flightPlan(4, 'TAM2', '2026-01-11 14:06:00', 'SBRJ', 'SBGR');

    expect(copiedFlights(januaryTask(Type::FLIGHTS))->keys()->all())->toEqual([1, 2, 3, 4]);
});

it('joins reconnections that have no flight plan either', function () {
    connection(1, 'PTABC', '2026-01-10 12:00:00', '2026-01-10 12:30:00');
    connection(2, 'PTABC', '2026-01-10 12:31:00', '2026-01-10 13:00:00');
    // More than half an hour later: another flight.
    connection(3, 'PTABC', '2026-01-10 13:31:00', '2026-01-10 14:00:00');

    $flights = copiedFlights(januaryTask(Type::FLIGHTS));

    expect($flights->keys()->all())->toEqual([1, 3])
        ->and((int) $flights[1]->flight_time)->toBe(59 * 60)
        ->and($flights[1]->departure)->toBe('NULL');
});

it('keeps a flight that has no flight plan at all', function () {
    connection(1, 'PTABC', '2026-01-10 12:00:00', '2026-01-10 13:30:00');

    $flight = copiedFlights(januaryTask(Type::FLIGHTS))[1];

    expect($flight->departure)->toBe('NULL')
        ->and($flight->destination)->toBe('NULL')
        ->and($flight->aircraft)->toBe('NULL')
        ->and((int) $flight->distance)->toBe(0)
        ->and((int) $flight->flight_time)->toBe(90 * 60);
});

it('reads the aircraft type out of both equipment formats', function (?string $equipment, ?string $type) {
    expect(VatsimData::aircraftType($equipment))->toBe($type);
})->with([
    ['A320/M-SDE3FGHIRWY/LB1', 'A320'],
    ['H/B744/L', 'B744'],
    ['c172', 'C172'],
    ['', null],
    [null, null],
]);

it('makes an ATC session of each connection as a controller', function () {
    connection(1, 'SBGR_TWR', '2026-01-10 12:00:00', '2026-01-10 14:30:00');
    connection(2, 'SBBS_E_CTR', '2026-01-12 20:00:00', '2026-01-12 21:00:00');
    // Not controlling: an observer, a supervisor, and a flight.
    connection(3, 'SB_OBS', '2026-01-13 20:00:00', '2026-01-13 21:00:00');
    connection(4, 'XX_SUP', '2026-01-14 20:00:00', '2026-01-14 21:00:00');
    connection(5, 'TAM1', '2026-01-15 20:00:00', '2026-01-15 21:00:00');

    $task = januaryTask(Type::ATC);
    app()->call([new RunFetchTask($task), 'handle']);

    $sessions = DB::table('atc_sessions')->where('fetch_task_id', $task->id)->orderBy('source_id')->get();

    expect($sessions->pluck('callsign')->all())->toBe(['SBGR_TWR', 'SBBS_E_CTR'])
        ->and((int) $sessions[0]->duration)->toBe(150 * 60)
        ->and(DB::table('flights')->count())->toBe(0)
        ->and($task->fresh()->status)->toBe(FetchTaskStatus::DONE);
});

it('goes by the connection type VATSIM gives, when the data has it', function () {
    $connect = fn (int $id, string $callsign, int $type) => VatsimConnection::create([
        'id' => $id, 'cid' => 1234567, 'callsign' => $callsign, 'type' => $type,
        'connected_at' => "2026-01-1{$id} 12:00:00", 'disconnected_at' => "2026-01-1{$id} 13:00:00",
    ]);

    $connect(1, 'TAM3001', VatsimData::PILOT);
    // A controller who left the underscore out, and an observer who logged in on a position.
    $connect(2, 'LIPZTWR', VatsimData::CONTROLLER);
    $connect(3, 'SBGR_TWR', 4);
    $connect(4, 'SBGR_APP', VatsimData::CONTROLLER);
    $connect(5, 'SBGR_ATIS', VatsimData::CONTROLLER);

    $data = app(VatsimData::class);
    [$from, $to] = [now()->setDate(2026, 1, 1)->startOfDay(), now()->setDate(2026, 2, 1)->startOfDay()];

    expect($data->flightsFor(1234567, $from, $to)->pluck('callsign')->all())->toBe(['TAM3001'])
        ->and($data->atcSessionsFor(1234567, $from, $to)->pluck('callsign')->all())->toBe(['LIPZTWR', 'SBGR_APP']);
});
