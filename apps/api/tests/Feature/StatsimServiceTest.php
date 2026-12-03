<?php

use App\Services\StatsimService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    config(['services.statsim.url' => 'https://statsim.test/api', 'services.statsim.key' => 'test-key']);
});

/*
 * StatSim does not answer "nothing found" with an empty list. It answers 404, and the body is
 * an empty JSON string (""): hours without flights, a member without ATC sessions, a flight
 * without positions.
 */
test('a 404 from StatSim means it has nothing for the request', function () {
    Http::fake(['statsim.test/api/*' => Http::response('""', 404)]);

    $statsim = app(StatsimService::class);
    $from = Carbon::parse('2026-05-01 00:00', 'UTC');
    $to = Carbon::parse('2026-05-01 06:00', 'UTC');

    expect($statsim->getAllFlightsBetween($from, $to))->toBe([])
        ->and($statsim->getAtcSessionsForCid('1234567', $from, $to))->toBeNull()
        ->and($statsim->getFirstAndLastPingsFromFlight('99'))->toBeNull();
});

test('any other error from StatSim is an exception', function (int $status) {
    Http::fake(['statsim.test/api/*' => Http::response('""', $status)]);

    app(StatsimService::class)->getAllFlightsBetween(Carbon::parse('2026-05-01 00:00', 'UTC'), Carbon::parse('2026-05-01 06:00', 'UTC'));
})->with([401, 429, 500])->throws(Exception::class);
