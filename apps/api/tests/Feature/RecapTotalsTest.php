<?php

use App\Enum\Throwback\Status;
use App\Models\Flight;
use App\Models\Throwback;
use App\Services\RecapTotalsService;

beforeEach(function () {
    config(['throwback.year' => 2026]);
});

/** A recap with that many flights and that much time online. */
function recapWithFlights(string $cid, Status $status, int $flights, int $onlineSeconds, int $year = 2026): Throwback
{
    $throwback = Throwback::create(['cid' => $cid, 'year' => $year, 'status' => $status, 'online_seconds' => $onlineSeconds]);
    $task = $throwback->fetchTasks()->create(['type' => 'flights', 'starts_at' => "{$year}-01-01", 'ends_at' => "{$year}-01-31", 'status' => 'done']);

    foreach (range(1, $flights) as $number) {
        Flight::create([
            'fetch_task_id' => $task->id, 'throwback_id' => $throwback->id, 'statsim_id' => "{$cid}-{$number}",
            'callsign' => 'TAM3000', 'departure' => 'SBGR', 'destination' => 'SBRJ', 'aircraft' => 'A20N', 'altitude' => '35000',
            'departed' => "{$year}-03-07T22:00:00+00:00", 'arrived' => "{$year}-03-07T23:00:00+00:00", 'logged_on' => "{$year}-03-07 21:50:00",
            'distance' => 183, 'flight_time' => 3600,
        ]);
    }

    return $throwback;
}

describe('the totals of the recap year', function () {
    it('adds up the delivered recaps, their flights and their hours online', function () {
        recapWithFlights('1000001', Status::DONE, flights: 3, onlineSeconds: 10 * 3600);
        recapWithFlights('1000002', Status::DONE, flights: 2, onlineSeconds: 5 * 3600 + 1800);

        expect(app(RecapTotalsService::class)->summary(2026))
            ->toBe(['year' => 2026, 'recaps' => 2, 'flights' => 5, 'hours_online' => 15]);
    });

    it('leaves out recaps that are not delivered, and other years', function () {
        recapWithFlights('1000001', Status::DONE, flights: 3, onlineSeconds: 10 * 3600);
        recapWithFlights('1000002', Status::FETCHING, flights: 4, onlineSeconds: 0);
        recapWithFlights('1000003', Status::DONE, flights: 6, onlineSeconds: 20 * 3600, year: 2025);

        expect(app(RecapTotalsService::class)->summary(2026))
            ->toBe(['year' => 2026, 'recaps' => 1, 'flights' => 3, 'hours_online' => 10]);
    });

    it('is all zeros before the first recap', function () {
        expect(app(RecapTotalsService::class)->summary(2026))
            ->toBe(['year' => 2026, 'recaps' => 0, 'flights' => 0, 'hours_online' => 0]);
    });
});

describe('GET /api/totals', function () {
    it('answers the totals of the current year', function () {
        recapWithFlights('1000001', Status::DONE, flights: 3, onlineSeconds: 10 * 3600);

        $this->getJson('/api/totals')
            ->assertOk()
            ->assertExactJson(['year' => 2026, 'recaps' => 1, 'flights' => 3, 'hours_online' => 10]);
    });

    it('counts again after five minutes, not at every request', function () {
        $this->getJson('/api/totals')->assertJsonPath('recaps', 0);

        recapWithFlights('1000001', Status::DONE, flights: 1, onlineSeconds: 3600);

        $this->getJson('/api/totals')->assertJsonPath('recaps', 0);

        $this->travel(301)->seconds();
        $this->getJson('/api/totals')->assertJsonPath('recaps', 1);
    });
});
