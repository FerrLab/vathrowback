<?php

use App\Enum\StatsimFlightDownload\Status;
use App\Jobs\DownloadStatsimFlightsForDay;
use App\Models\StatsimFlight;
use App\Models\StatsimFlightDownload;
use App\Services\StatsimService;
use Illuminate\Bus\PendingBatch;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Http;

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

    (new DownloadStatsimFlightsForDay('2025-03-01'))->handle(app(StatsimService::class));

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
    $job->handle(app(StatsimService::class));
    $job->handle(app(StatsimService::class));

    expect(StatsimFlight::count())->toBe(1);
});

test('a day that has not ended yet is marked partial', function () {
    Http::fake(['statsim.test/api/Flights/Dates*' => Http::response([])]);

    (new DownloadStatsimFlightsForDay(now('UTC')->toDateString()))->handle(app(StatsimService::class));

    expect(StatsimFlightDownload::first()->status)->toBe(Status::PARTIAL);
});

test('a failed request fails the job and marks the day as failed', function () {
    Http::fake(['statsim.test/api/Flights/Dates*' => Http::response(['error' => 'Invalid API key'], 401)]);

    $job = new DownloadStatsimFlightsForDay('2025-03-01');

    expect(fn () => $job->handle(app(StatsimService::class)))->toThrow(Exception::class);

    $job->failed(new Exception('Invalid API key'));
    expect(StatsimFlightDownload::first()->status)->toBe(Status::FAILED);
});

test('the command queues one sequential job per day and skips completed days', function () {
    Bus::fake();
    StatsimFlightDownload::create(['date' => '2025-01-02', 'status' => Status::DONE]);

    $this->artisan('statsim:download-flights', ['--from' => '2025-01-01', '--to' => '2025-01-05'])
        ->assertSuccessful();

    Bus::assertBatched(function (PendingBatch $batch) {
        // A single chain, so the days run one after another.
        $chain = $batch->jobs->first();

        return $batch->jobs->count() === 1
            && $batch->queue() === 'statsim'
            && collect($chain)->map(fn ($job) => $job->date)->all() === ['2025-01-01', '2025-01-03', '2025-01-04', '2025-01-05'];
    });

    expect(StatsimFlightDownload::where('status', Status::PENDING)->count())->toBe(4);
});

test('by default the command covers last year and this year up to today', function () {
    Bus::fake();
    $this->travelTo(now('UTC')->setDate(2026, 3, 10));

    $this->artisan('statsim:download-flights')->assertSuccessful();

    Bus::assertBatched(function (PendingBatch $batch) {
        $dates = collect($batch->jobs->first())->map(fn ($job) => $job->date);

        return $dates->first() === '2025-01-01' && $dates->last() === '2026-03-10' && $dates->count() === 434;
    });
});
