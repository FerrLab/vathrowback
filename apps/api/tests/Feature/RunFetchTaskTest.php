<?php

use App\Enum\FetchTask\Status as FetchTaskStatus;
use App\Enum\FetchTask\Type;
use App\Enum\Throwback\Status;
use App\Jobs\RunFetchTask;
use App\Models\Airport;
use App\Models\StatsimFlight;
use App\Models\Throwback;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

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

it('copies the member\'s flights into the throwback, with the distance between the airports', function () {
    config(['services.statsim.url' => 'https://statsim.test/api', 'services.statsim.key' => 'test-key']);
    // No position reports: the flight's times fall back to its logon time.
    Http::fake(['statsim.test/*' => Http::response(['positions' => []])]);

    Airport::insert([
        ['icao' => 'SBGR', 'name' => 'Guarulhos', 'latitude' => -23.4356, 'longitude' => -46.4731],
        ['icao' => 'SBRJ', 'name' => 'Santos Dumont', 'latitude' => -22.9105, 'longitude' => -43.1631],
    ]);

    $flight = fn (int $id, ?string $departure, ?string $destination) => StatsimFlight::create([
        'id' => $id, 'vatsimid' => '1234567', 'callsign' => "TAM$id", 'departure' => $departure, 'destination' => $destination,
        'aircraft' => 'A20N/M-SDE2E3FGHIRWXY/LB1', 'altitude' => '35000', 'loggedOn' => '2026-01-10 12:00:00',
    ]);
    $flight(1, 'SBGR', 'SBRJ');
    // StatSim has a few flights whose plan names only one of the two airports.
    $flight(2, 'SBGR', null);

    $throwback = Throwback::create(['cid' => '1234567', 'year' => 2026, 'status' => Status::CREATED]);
    $fetchTask = $throwback->fetchTasks()->create([
        'type' => Type::FLIGHTS,
        'starts_at' => '2026-01-01 00:00:00',
        'ends_at' => '2026-01-31 23:59:59',
        'status' => FetchTaskStatus::CREATED,
    ]);

    (new RunFetchTask($fetchTask))->handle();

    $copied = DB::table('flights')->where('throwback_id', $throwback->id)->orderBy('statsim_id')->get();

    expect($copied->pluck('callsign')->all())->toBe(['TAM1', 'TAM2'])
        ->and($copied[0]->aircraft)->toBe('A20N')
        // São Paulo to Rio is about 180 nm; a flight with one unknown end has no distance.
        ->and((int) $copied[0]->distance)->toBeGreaterThan(150)->toBeLessThan(220)
        ->and((int) $copied[1]->distance)->toBe(0)
        ->and($fetchTask->fresh()->status)->toBe(FetchTaskStatus::DONE);
});

it('times a flight without position reports by its stored take-off and landing', function () {
    config(['services.statsim.url' => 'https://statsim.test/api', 'services.statsim.key' => 'test-key']);
    // What StatSim answers for an older flight: it no longer has the position reports.
    Http::fake(['statsim.test/*' => Http::response(['positions' => []])]);

    $flight = fn (int $id, ?string $departed, ?string $arrived) => StatsimFlight::create([
        'id' => $id, 'vatsimid' => '1234567', 'callsign' => "TAM$id", 'departure' => 'SBGR', 'destination' => 'SBRJ',
        'aircraft' => 'A20N', 'altitude' => '35000', 'loggedOn' => '2025-01-10 12:00:00', 'departed' => $departed, 'arrived' => $arrived,
    ]);
    $flight(1, '2025-01-10 12:20:00', '2025-01-10 13:05:00');
    // Only one of the two times, or times out of order: nothing to measure from.
    $flight(2, '2025-01-10 12:20:00', null);
    $flight(3, '2025-01-10 13:05:00', '2025-01-10 12:20:00');

    $throwback = Throwback::create(['cid' => '1234567', 'year' => 2025, 'status' => Status::CREATED]);
    $fetchTask = $throwback->fetchTasks()->create([
        'type' => Type::FLIGHTS,
        'starts_at' => '2025-01-01 00:00:00',
        'ends_at' => '2025-01-31 23:59:59',
        'status' => FetchTaskStatus::CREATED,
    ]);

    (new RunFetchTask($fetchTask))->handle();

    $minutes = DB::table('flights')->where('throwback_id', $throwback->id)->orderBy('statsim_id')->pluck('flight_time')->map(fn ($seconds) => (int) $seconds / 60);

    // 45 minutes from take-off to landing; the other two count as two hours from the logon.
    expect($minutes->all())->toBe([45, 120, 120]);
});
