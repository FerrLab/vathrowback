<?php

use App\Enum\Throwback\Status;
use App\Jobs\ReleaseThrowback;
use App\Models\Throwback;
use App\Services\QueuePaceService;
use Illuminate\Support\Carbon;

beforeEach(function () {
    config(['throwback.year' => 2026, 'throwback.pace.sample' => 5, 'throwback.pace.default_seconds' => 30]);
});

/** A recap asked for and delivered at the given times of 2026-12-03 (UTC). */
function deliveredThrowback(string $requested, string $delivered): Throwback
{
    static $cid = 1000000;

    return Throwback::forceCreate([
        'cid' => (string) ++$cid,
        'status' => Status::DONE,
        'created_at' => Carbon::parse("2026-12-03 {$requested}", 'UTC'),
        'delivered_at' => Carbon::parse("2026-12-03 {$delivered}", 'UTC'),
    ]);
}

describe('the pace of the queue', function () {
    it('is the default while no recap has been delivered', function () {
        Throwback::create(['cid' => '1234567', 'status' => Status::QUEUED]);

        expect(app(QueuePaceService::class)->summary())
            ->toBe(['seconds_per_position' => 30.0, 'measured' => false, 'sample' => 0]);
    });

    it('is the default while too few recaps have been delivered to measure it', function () {
        foreach (['10:01:00', '10:02:00', '10:03:00', '10:04:00'] as $delivered) {
            deliveredThrowback('10:00:00', $delivered);
        }

        expect(app(QueuePaceService::class)->summary())
            ->toMatchArray(['seconds_per_position' => 30.0, 'measured' => false]);
    });

    it('is the time between deliveries while recaps are waiting', function () {
        // Six recaps asked for at once and delivered 20 seconds apart. The first one says when
        // the queue started on the second: it is not part of the sample of five.
        foreach (['10:05:00', '10:05:20', '10:05:40', '10:06:00', '10:06:20', '10:06:40'] as $delivered) {
            deliveredThrowback('10:00:00', $delivered);
        }

        expect(app(QueuePaceService::class)->summary())
            ->toBe(['seconds_per_position' => 20.0, 'measured' => true, 'sample' => 5]);
    });

    it('does not count the time in which nobody was waiting', function () {
        // One recap an hour, each delivered 40 seconds after it was asked for.
        foreach (['08', '09', '10', '11', '12', '13'] as $hour) {
            deliveredThrowback("{$hour}:00:00", "{$hour}:00:40");
        }

        expect(app(QueuePaceService::class)->summary()['seconds_per_position'])->toBe(40.0);
    });

    it('counts a recap from its own request when the queue was empty before it', function () {
        // The first five as above, 20 seconds apart. The last was asked for a minute after the
        // queue emptied and took 50 seconds: (4 × 20 + 50) / 5.
        foreach (['10:05:00', '10:05:20', '10:05:40', '10:06:00', '10:06:20'] as $delivered) {
            deliveredThrowback('10:00:00', $delivered);
        }
        deliveredThrowback('10:07:20', '10:08:10');

        expect(app(QueuePaceService::class)->summary()['seconds_per_position'])->toBe(26.0);
    });

    it('is measured from the last recaps only', function () {
        // Slow deliveries in the morning, five minutes apart.
        foreach (['06:05:00', '06:10:00', '06:15:00', '06:20:00'] as $delivered) {
            deliveredThrowback('06:00:00', $delivered);
        }
        // Then six fast ones, 10 seconds apart.
        foreach (['10:01:00', '10:01:10', '10:01:20', '10:01:30', '10:01:40', '10:01:50'] as $delivered) {
            deliveredThrowback('10:00:00', $delivered);
        }

        expect(app(QueuePaceService::class)->summary())
            ->toBe(['seconds_per_position' => 10.0, 'measured' => true, 'sample' => 5]);
    });

    it('follows the size of the sample in the configuration', function () {
        config(['throwback.pace.sample' => 8]);

        foreach (['06:05:00', '06:10:00', '06:15:00', '06:20:00'] as $delivered) {
            deliveredThrowback('06:00:00', $delivered);
        }
        foreach (['10:01:00', '10:01:10', '10:01:20', '10:01:30', '10:01:40', '10:01:50'] as $delivered) {
            deliveredThrowback('10:00:00', $delivered);
        }

        // Two of the slow ones are in the sample now, 300 s each. Then 60 s for the first of
        // the rush (asked for at 10:00, delivered at 10:01), then five times 10 s: 710 / 8.
        expect(app(QueuePaceService::class)->summary())
            ->toBe(['seconds_per_position' => 88.8, 'measured' => true, 'sample' => 8]);
    });

    it('leaves out recaps that are not delivered yet', function () {
        foreach (['10:05:00', '10:05:20', '10:05:40', '10:06:00', '10:06:20', '10:06:40'] as $delivered) {
            deliveredThrowback('10:00:00', $delivered);
        }
        Throwback::create(['cid' => '1234567', 'status' => Status::FETCHING]);
        Throwback::create(['cid' => '1234568', 'status' => Status::DONE]); // delivered before the column existed

        expect(app(QueuePaceService::class)->summary()['seconds_per_position'])->toBe(20.0);
    });

    it('is never under one second', function () {
        foreach (range(1, 6) as $ignored) {
            deliveredThrowback('10:00:00', '10:00:30');
        }

        expect(app(QueuePaceService::class)->summary()['seconds_per_position'])->toBe(1.0);
    });
});

describe('delivering a recap', function () {
    it('keeps the moment of the delivery', function () {
        $this->travelTo(Carbon::parse('2026-12-03 10:00:00', 'UTC'));
        $throwback = Throwback::create(['cid' => '1234567', 'status' => Status::BUILDING]);

        $this->travelTo(Carbon::parse('2026-12-03 10:02:30', 'UTC'));
        app()->call([new ReleaseThrowback($throwback), 'handle']);

        $throwback->refresh();

        expect($throwback->status)->toBe(Status::DONE)
            ->and($throwback->delivered_at->toDateTimeString())->toBe('2026-12-03 10:02:30');
    });
});

describe('GET /api/throwback/queue/pace', function () {
    it('answers the measured pace', function () {
        foreach (['10:05:00', '10:05:20', '10:05:40', '10:06:00', '10:06:20', '10:06:40'] as $delivered) {
            deliveredThrowback('10:00:00', $delivered);
        }

        $this->getJson('/api/throwback/queue/pace')
            ->assertOk()
            ->assertExactJson(['seconds_per_position' => 20.0, 'measured' => true, 'sample' => 5]);
    });

    it('answers the default pace while there is nothing to measure', function () {
        $this->getJson('/api/throwback/queue/pace')
            ->assertOk()
            ->assertExactJson(['seconds_per_position' => 30.0, 'measured' => false, 'sample' => 0]);
    });

    it('is not taken for a CID', function () {
        // "/throwback/{cid}" comes after it in the routes: "queue" must not reach that one.
        $this->getJson('/api/throwback/queue/pace')->assertOk()->assertJsonMissingPath('message');
    });

    it('measures again after half a minute, not at every request', function () {
        $this->travelTo(Carbon::parse('2026-12-03 12:00:00', 'UTC'));
        $this->getJson('/api/throwback/queue/pace')->assertJsonPath('measured', false);

        foreach (['10:05:00', '10:05:20', '10:05:40', '10:06:00', '10:06:20', '10:06:40'] as $delivered) {
            deliveredThrowback('10:00:00', $delivered);
        }

        $this->getJson('/api/throwback/queue/pace')->assertJsonPath('measured', false);

        $this->travel(31)->seconds();
        $this->getJson('/api/throwback/queue/pace')->assertJsonPath('measured', true);
    });
});
