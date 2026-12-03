<?php

use App\Enum\StatsimFlightDownload\Status;
use App\Jobs\DownloadStatsimFlightsForDay;
use App\Models\StatsimFlight;
use App\Models\StatsimFlightDownload;
use App\Services\StatsimGapService;
use App\Services\StatsimService;
use Illuminate\Bus\UniqueLock;
use Illuminate\Contracts\Cache\Repository as Cache;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;

function statsimFlight(int $id, string $loggedOn): array
{
    return [
        'id' => $id,
        'vatsimid' => '1234567',
        'callsign' => 'TAP123',
        'departure' => 'LPPT',
        'destination' => 'EGLL',
        'aircraft' => 'A320/L',
        'altitude' => '36000',
        'route' => 'DCT',
        'departed' => null,
        'arrived' => null,
        'loggedOn' => $loggedOn,
    ];
}

beforeEach(function () {
    config([
        'services.statsim.url' => 'https://statsim.test/api',
        'services.statsim.key' => 'test-key',
        'services.statsim.flight_window_hours' => 6,
    ]);
});

test('a day is downloaded in windows and stored under the StatSim id', function () {
    Http::fake([
        'statsim.test/api/Flights/Dates*' => Http::sequence()
            ->push([statsimFlight(1, '2025-03-01T01:00:00Z'), statsimFlight(2, '2025-03-01T05:59:00Z')])
            ->push([statsimFlight(2, '2025-03-01T05:59:00Z'), statsimFlight(3, '2025-03-01T08:00:00Z')])
            ->push([])
            ->push([statsimFlight(4, '2025-03-01T23:30:00Z')]),
    ]);

    (new DownloadStatsimFlightsForDay('2025-03-01'))->handle(app(StatsimService::class), app(StatsimGapService::class));

    Http::assertSentCount(4);
    Http::assertSent(fn (Request $request) => $request->hasHeader('X-API-Key', 'test-key')
        && $request['from'] === '2025-03-01T00:00:00Z'
        && $request['to'] === '2025-03-01T06:00:00Z');
    Http::assertSent(fn (Request $request) => $request['from'] === '2025-03-01T18:00:00Z'
        && $request['to'] === '2025-03-01T23:59:59Z');

    expect(StatsimFlight::pluck('id')->sort()->values()->all())->toBe([1, 2, 3, 4])
        ->and(StatsimFlight::find(1)->loggedOn)->toBe('2025-03-01 01:00:00');

    $download = StatsimFlightDownload::first();
    expect($download->flights)->toBe(4) // flight 2 came back in two windows
        ->and($download->status)->toBe(Status::DONE)
        ->and($download->date->toDateString())->toBe('2025-03-01');
});

test('downloading a day again does not duplicate flights', function () {
    Http::fake(['statsim.test/api/Flights/Dates*' => Http::response([statsimFlight(1, '2025-03-01T01:00:00Z')])]);

    $job = new DownloadStatsimFlightsForDay('2025-03-01');
    $job->handle(app(StatsimService::class), app(StatsimGapService::class));
    $job->handle(app(StatsimService::class), app(StatsimGapService::class));

    expect(StatsimFlight::count())->toBe(1);
});

test('a day that has not ended yet is marked partial', function () {
    Http::fake(['statsim.test/api/Flights/Dates*' => Http::response([])]);

    (new DownloadStatsimFlightsForDay(now('UTC')->toDateString()))->handle(app(StatsimService::class), app(StatsimGapService::class));

    expect(StatsimFlightDownload::first()->status)->toBe(Status::PARTIAL);
});

test('a failed request fails the job and marks the day as failed', function () {
    Http::fake(['statsim.test/api/Flights/Dates*' => Http::response(['error' => 'Invalid API key'], 401)]);

    $job = new DownloadStatsimFlightsForDay('2025-03-01');

    expect(fn () => $job->handle(app(StatsimService::class), app(StatsimGapService::class)))->toThrow(Exception::class);

    $job->failed(new Exception('Invalid API key'));
    expect(StatsimFlightDownload::first()->status)->toBe(Status::FAILED);
});

/**
 * One flight for each of the given hours of the day, which departs and arrives inside its hour.
 *
 * @param  array<int, int>  $hours
 */
function statsimFlightsInHours(string $date, array $hours): array
{
    return array_map(fn (int $hour) => [
        ...statsimFlight(1000 + $hour, sprintf('%sT%02d:05:00Z', $date, $hour)),
        'departed' => sprintf('%sT%02d:10:00Z', $date, $hour),
        'arrived' => sprintf('%sT%02d:50:00Z', $date, $hour),
    ], $hours);
}

/*
 * StatSim's own records have holes: hours for which it holds no flight at all. For a window
 * of such hours it answers 404, with an empty JSON string as the body. Nothing can be
 * downloaded for those hours, today or later, so they are not a failure of the download.
 */
describe('hours StatSim has no flights for', function () {
    it('are not a failure: the rest of the day is downloaded, and the hours are kept', function () {
        Http::fake([
            'statsim.test/api/Flights/Dates*' => Http::sequence()
                ->push('""', 404)
                // 06:00 is empty too, inside a window that has flights: what 1 May 2026 looks like.
                ->push(statsimFlightsInHours('2025-03-01', range(7, 11)))
                ->push(statsimFlightsInHours('2025-03-01', range(12, 15)))
                ->push('""', 404),
        ]);

        (new DownloadStatsimFlightsForDay('2025-03-01'))->handle(app(StatsimService::class), app(StatsimGapService::class));

        $download = StatsimFlightDownload::first();
        expect($download->status)->toBe(Status::DONE)
            ->and($download->error)->toBeNull()
            ->and($download->flights)->toBe(9)
            ->and($download->empty_hours)->toBe([0, 1, 2, 3, 4, 5, 6, 16, 17, 18, 19, 20, 21, 22, 23]);
    });

    it('can be the whole day, whatever the size of the windows', function (int $windowHours) {
        config(['services.statsim.flight_window_hours' => $windowHours]);
        Http::fake(['statsim.test/api/Flights/Dates*' => Http::response('""', 404)]);

        (new DownloadStatsimFlightsForDay('2025-03-01'))->handle(app(StatsimService::class), app(StatsimGapService::class));

        $download = StatsimFlightDownload::first();
        expect($download->status)->toBe(Status::DONE)
            ->and($download->flights)->toBe(0)
            ->and($download->empty_hours)->toBe(range(0, 23));
    })->with([6, 5, 24]);

    it('are none on a day with flights in every hour', function () {
        Http::fake([
            'statsim.test/api/Flights/Dates*' => Http::sequence()
                ->push(statsimFlightsInHours('2025-03-01', range(0, 5)))
                ->push(statsimFlightsInHours('2025-03-01', range(6, 11)))
                ->push(statsimFlightsInHours('2025-03-01', range(12, 17)))
                ->push(statsimFlightsInHours('2025-03-01', range(18, 23))),
        ]);

        (new DownloadStatsimFlightsForDay('2025-03-01'))->handle(app(StatsimService::class), app(StatsimGapService::class));

        expect(StatsimFlightDownload::first()->empty_hours)->toBe([]);
    });

    it('are read again when the day is downloaded again', function () {
        Http::fake([
            'statsim.test/api/Flights/Dates*' => Http::sequence()
                ->push('""', 404)->push('""', 404)->push('""', 404)->push('""', 404)
                // StatSim has filled its hole since.
                ->push(statsimFlightsInHours('2025-03-01', range(0, 5)))
                ->push(statsimFlightsInHours('2025-03-01', range(6, 11)))
                ->push(statsimFlightsInHours('2025-03-01', range(12, 17)))
                ->push(statsimFlightsInHours('2025-03-01', range(18, 23))),
        ]);

        $job = new DownloadStatsimFlightsForDay('2025-03-01');
        $job->handle(app(StatsimService::class), app(StatsimGapService::class));

        expect(StatsimFlightDownload::first()->empty_hours)->toHaveCount(24);

        $job->handle(app(StatsimService::class), app(StatsimGapService::class));

        expect(StatsimFlightDownload::first()->empty_hours)->toBe([]);
    });

    it('do not include the hours of today that have not ended', function () {
        $this->travelTo(now('UTC')->setDate(2026, 3, 10)->setTime(7, 30));
        Http::fake(['statsim.test/api/Flights/Dates*' => Http::response([])]);

        (new DownloadStatsimFlightsForDay('2026-03-10'))->handle(app(StatsimService::class), app(StatsimGapService::class));

        $download = StatsimFlightDownload::first();
        // 07:00 is still going on, and the rest of the day has not started.
        expect($download->status)->toBe(Status::PARTIAL)
            ->and($download->empty_hours)->toBe(range(0, 6));
    });
});

test('the command queues one job per day and skips completed days', function () {
    Bus::fake();
    StatsimFlightDownload::create(['date' => '2025-01-02', 'status' => Status::DONE]);

    $this->artisan('statsim:download-flights', ['--from' => '2025-01-01', '--to' => '2025-01-05'])
        ->assertSuccessful();

    $days = Bus::dispatched(DownloadStatsimFlightsForDay::class)->map(fn ($job) => $job->date)->all();

    expect($days)->toBe(['2025-01-01', '2025-01-03', '2025-01-04', '2025-01-05'])
        ->and(StatsimFlightDownload::where('status', Status::PENDING)->count())->toBe(4);
});

test('each day is a job of its own on the download queue, so one failure does not stop the others', function () {
    Bus::fake();

    $this->artisan('statsim:download-flights', ['--from' => '2025-01-01', '--to' => '2025-01-03'])
        ->assertSuccessful();

    // Neither a batch nor a chain: no job waits for another one.
    Bus::assertNothingBatched();

    $jobs = Bus::dispatched(DownloadStatsimFlightsForDay::class);

    expect($jobs)->toHaveCount(3)
        ->and($jobs->every(fn ($job) => $job->queue === DownloadStatsimFlightsForDay::QUEUE && $job->chained === []))->toBeTrue();
});

test('a day that is still waiting on the queue is not queued twice', function () {
    Queue::fake();

    $this->artisan('statsim:download-flights', ['--from' => '2025-01-01', '--to' => '2025-01-02'])
        ->expectsOutputToContain('Queued 2 day(s)')
        ->assertSuccessful();

    // January 1st and 2nd are already waiting: only the 3rd is new, and the command says so.
    $this->artisan('statsim:download-flights', ['--from' => '2025-01-01', '--to' => '2025-01-03'])
        ->expectsOutputToContain('Queued 1 day(s) from 2025-01-03 to 2025-01-03')
        ->expectsOutputToContain('2 day(s) were already on the queue')
        ->assertSuccessful();

    $this->artisan('statsim:download-flights', ['--from' => '2025-01-01', '--to' => '2025-01-03'])
        ->expectsOutputToContain('Nothing new to queue')
        ->assertSuccessful();

    Queue::assertPushed(DownloadStatsimFlightsForDay::class, 3);
    Queue::assertPushedOn(DownloadStatsimFlightsForDay::QUEUE, DownloadStatsimFlightsForDay::class);
});

test('a day that is being downloaded keeps its status when it is queued again', function () {
    Queue::fake();
    $this->artisan('statsim:download-flights', ['--from' => '2025-01-01', '--to' => '2025-01-01'])->assertSuccessful();

    // The worker has picked the job up.
    StatsimFlightDownload::firstWhere('date', '2025-01-01')->update(['status' => Status::RUNNING]);

    $this->artisan('statsim:download-flights', ['--from' => '2025-01-01', '--to' => '2025-01-01'])->assertSuccessful();

    expect(StatsimFlightDownload::firstWhere('date', '2025-01-01')->status)->toBe(Status::RUNNING);
});

test('a day can be queued again once its job has finished', function () {
    Queue::fake();
    Http::fake(['statsim.test/api/Flights/Dates*' => Http::response([])]);

    $this->artisan('statsim:download-flights', ['--from' => '2025-01-01', '--to' => '2025-01-01'])->assertSuccessful();

    // What the queue worker does with the job: run it, then free the day.
    $job = Queue::pushed(DownloadStatsimFlightsForDay::class)->first();
    $job->handle(app(StatsimService::class), app(StatsimGapService::class));
    (new UniqueLock(app(Cache::class)))->release($job);

    $this->artisan('statsim:download-flights', ['--from' => '2025-01-01', '--to' => '2025-01-01', '--force' => true])
        ->assertSuccessful();

    Queue::assertPushed(DownloadStatsimFlightsForDay::class, 2);
});

test('by default the command covers last year and this year up to today', function () {
    Bus::fake();
    $this->travelTo(now('UTC')->setDate(2026, 3, 10));

    $this->artisan('statsim:download-flights')->assertSuccessful();

    $days = Bus::dispatched(DownloadStatsimFlightsForDay::class)->map(fn ($job) => $job->date);

    expect($days->first())->toBe('2025-01-01')
        ->and($days->last())->toBe('2026-03-10')
        ->and($days)->toHaveCount(434);
});
