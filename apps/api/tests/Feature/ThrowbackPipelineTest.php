<?php

use App\Enum\Throwback\Status;
use App\Filament\Widgets\ThrowbackPipelineWidget;
use App\Jobs\ReleaseThrowback;
use App\Models\Throwback;
use App\Models\User;
use App\Services\ThrowbackPipelineService;
use App\Support\Duration;
use Illuminate\Support\Carbon;
use Livewire\Livewire;

beforeEach(function () {
    config(['throwback.year' => 2026]);
    $this->travelTo(Carbon::parse('2026-12-03 12:00:00', 'UTC'));
});

/** A moment of 2026-12-03 (UTC). */
function pipelineTime(string $time): Carbon
{
    return Carbon::parse("2026-12-03 {$time}", 'UTC');
}

/**
 * A recap with the given status and the times of the stages it went through, as times of
 * 2026-12-03: ['created_at' => '10:00:00', 'queued_at' => '10:00:02', ...].
 */
function pipelineRecap(Status $status, array $times = []): Throwback
{
    static $cid = 2000000;

    return Throwback::forceCreate([
        'cid' => (string) ++$cid,
        'status' => $status,
        ...array_map(fn (string $time) => pipelineTime($time), $times + ['created_at' => '11:59:00']),
    ]);
}

/** The stage of the snapshot with the given status. */
function pipelineStage(array $snapshot, Status $status): array
{
    return collect($snapshot['stages'])->firstWhere('status', $status);
}

describe('moving a recap through the stages', function () {
    it('keeps the moment the recap first reached each stage', function () {
        $throwback = Throwback::create(['cid' => '1234567', 'status' => Status::CREATED]);

        $this->travelTo(pipelineTime('12:00:05'));
        $throwback->enter(Status::QUEUED);

        $this->travelTo(pipelineTime('12:00:35'));
        $throwback->enter(Status::FETCHING);

        $this->travelTo(pipelineTime('12:01:15'));
        $throwback->enter(Status::BUILDING);

        $this->travelTo(pipelineTime('12:01:20'));
        app()->call([new ReleaseThrowback($throwback), 'handle']);

        $throwback->refresh();

        expect($throwback->status)->toBe(Status::DONE)
            ->and($throwback->created_at->toTimeString())->toBe('12:00:00')
            ->and($throwback->queued_at->toTimeString())->toBe('12:00:05')
            ->and($throwback->fetching_at->toTimeString())->toBe('12:00:35')
            ->and($throwback->building_at->toTimeString())->toBe('12:01:15')
            ->and($throwback->delivered_at->toTimeString())->toBe('12:01:20');
    });

    it('lets only the first job of a stage set the time', function () {
        $throwback = Throwback::create(['cid' => '1234567', 'status' => Status::QUEUED]);
        // What another fetch job holds: a copy of the recap from before the stage started.
        $copy = Throwback::find($throwback->id);

        $this->travelTo(pipelineTime('12:00:10'));
        $throwback->enter(Status::FETCHING);

        $this->travelTo(pipelineTime('12:00:40'));
        $copy->enter(Status::FETCHING);
        $throwback->enter(Status::FETCHING);

        expect($throwback->refresh()->fetching_at->toTimeString())->toBe('12:00:10')
            ->and($throwback->status)->toBe(Status::FETCHING);
    });
});

describe('the pipeline', function () {
    it('counts the recaps of each stage', function () {
        pipelineRecap(Status::CREATED);
        pipelineRecap(Status::CREATED);
        pipelineRecap(Status::QUEUED);
        pipelineRecap(Status::QUEUED);
        pipelineRecap(Status::QUEUED);
        pipelineRecap(Status::FETCHING);
        pipelineRecap(Status::DONE);

        $snapshot = app(ThrowbackPipelineService::class)->snapshot();

        expect(collect($snapshot['stages'])->mapWithKeys(fn (array $stage) => [$stage['status']->value => $stage['count']])->all())
            ->toBe(['created' => 2, 'queued' => 3, 'fetching' => 1, 'building' => 0])
            ->and($snapshot['in_flight'])->toBe(6)
            ->and($snapshot['waiting'])->toBe(5)
            ->and($snapshot['working'])->toBe(1);
    });

    it('averages the time in each stage over the delivered recaps', function () {
        // 2 s received, 30 s queued, 40 s fetching, 4 s building.
        pipelineRecap(Status::DONE, ['created_at' => '10:00:00', 'queued_at' => '10:00:02', 'fetching_at' => '10:00:32', 'building_at' => '10:01:12', 'delivered_at' => '10:01:16']);
        // 4 s received, 60 s queued, 20 s fetching, 8 s building.
        pipelineRecap(Status::DONE, ['created_at' => '10:10:00', 'queued_at' => '10:10:04', 'fetching_at' => '10:11:04', 'building_at' => '10:11:24', 'delivered_at' => '10:11:32']);

        $snapshot = app(ThrowbackPipelineService::class)->snapshot();

        expect(collect($snapshot['stages'])->mapWithKeys(fn (array $stage) => [$stage['status']->value => $stage['average_seconds']])->all())
            ->toBe(['created' => 3.0, 'queued' => 45.0, 'fetching' => 30.0, 'building' => 6.0])
            ->and($snapshot['timing'])->toBe(['sample' => 2, 'total_seconds' => 84.0, 'waiting_seconds' => 48.0])
            ->and(pipelineStage($snapshot, Status::QUEUED)['share'])->toEqualWithDelta(45 / 84, 0.0001)
            ->and(collect($snapshot['stages'])->sum('share'))->toEqualWithDelta(1.0, 0.0001)
            ->and(app(ThrowbackPipelineService::class)->averageDeliverySeconds())->toBe(84.0);
    });

    it('leaves out recaps delivered before the stage times were recorded', function () {
        pipelineRecap(Status::DONE, ['created_at' => '09:00:00']);
        pipelineRecap(Status::DONE, ['created_at' => '09:00:00', 'delivered_at' => '09:30:00']);
        pipelineRecap(Status::DONE, ['created_at' => '10:00:00', 'queued_at' => '10:00:01', 'fetching_at' => '10:00:11', 'building_at' => '10:00:31', 'delivered_at' => '10:00:33']);

        $snapshot = app(ThrowbackPipelineService::class)->snapshot();

        expect($snapshot['timing'])->toBe(['sample' => 1, 'total_seconds' => 33.0, 'waiting_seconds' => 11.0]);
    });

    it('has no averages while no recap has been measured', function () {
        pipelineRecap(Status::QUEUED);

        $snapshot = app(ThrowbackPipelineService::class)->snapshot();

        expect($snapshot['timing'])->toBe(['sample' => 0, 'total_seconds' => null, 'waiting_seconds' => null])
            ->and(pipelineStage($snapshot, Status::QUEUED)['average_seconds'])->toBeNull()
            ->and(pipelineStage($snapshot, Status::QUEUED)['share'])->toBeNull()
            ->and(app(ThrowbackPipelineService::class)->averageDeliverySeconds())->toBeNull();
    });

    it('says for how long the first recap of a stage has been there, and when that is too long', function () {
        pipelineRecap(Status::QUEUED, ['created_at' => '11:40:00', 'queued_at' => '11:45:00']);
        pipelineRecap(Status::QUEUED, ['created_at' => '11:58:00', 'queued_at' => '11:58:01']);
        pipelineRecap(Status::FETCHING, ['created_at' => '11:59:00', 'queued_at' => '11:59:01', 'fetching_at' => '11:59:30']);

        $snapshot = app(ThrowbackPipelineService::class)->snapshot();

        expect(pipelineStage($snapshot, Status::QUEUED))->toMatchArray(['oldest_seconds' => 900, 'stuck' => true])
            ->and(pipelineStage($snapshot, Status::FETCHING))->toMatchArray(['oldest_seconds' => 30, 'stuck' => false])
            ->and(pipelineStage($snapshot, Status::BUILDING))->toMatchArray(['oldest_seconds' => null, 'stuck' => false]);
    });

    it('counts a recap from its request when the time of its stage was never recorded', function () {
        pipelineRecap(Status::FETCHING, ['created_at' => '11:58:00']);

        expect(pipelineStage(app(ThrowbackPipelineService::class)->snapshot(), Status::FETCHING)['oldest_seconds'])->toBe(120);
    });

    it('counts the deliveries of the last hour, the last day and the year', function () {
        pipelineRecap(Status::DONE, ['created_at' => '11:00:00', 'delivered_at' => '11:59:40']);
        pipelineRecap(Status::DONE, ['created_at' => '11:00:00', 'delivered_at' => '11:30:00']);
        pipelineRecap(Status::DONE, ['created_at' => '08:00:00', 'delivered_at' => '08:00:30']);
        // Finished before the time of the delivery was kept: only the year knows it.
        pipelineRecap(Status::DONE, ['created_at' => '07:00:00']);
        // Last year's recap.
        Throwback::forceCreate(['cid' => '7654321', 'year' => 2025, 'status' => Status::DONE]);

        expect(app(ThrowbackPipelineService::class)->snapshot()['delivered'])
            ->toBe(['year' => 4, 'last_hour' => 2, 'last_day' => 3, 'last_seconds_ago' => 20]);
    });

    it('estimates the wait of a new request from the recaps ahead and the pace of the queue', function () {
        pipelineRecap(Status::CREATED);
        pipelineRecap(Status::QUEUED);
        pipelineRecap(Status::QUEUED);
        pipelineRecap(Status::FETCHING);

        // Nothing delivered yet: the default pace of 30 seconds.
        expect(app(ThrowbackPipelineService::class)->snapshot()['estimate'])
            ->toBe(['ahead' => 3, 'seconds_per_position' => 30.0, 'measured' => false, 'seconds' => 90.0]);
    });

    it('is empty without recaps', function () {
        $snapshot = app(ThrowbackPipelineService::class)->snapshot();

        expect($snapshot['in_flight'])->toBe(0)
            ->and(collect($snapshot['stages'])->pluck('oldest_seconds')->filter()->all())->toBe([])
            ->and($snapshot['delivered'])->toBe(['year' => 0, 'last_hour' => 0, 'last_day' => 0, 'last_seconds_ago' => null])
            ->and($snapshot['estimate']['seconds'])->toBe(0.0);
    });
});

describe('the pipeline on the dashboard', function () {
    beforeEach(fn () => $this->actingAs(User::factory()->create(['email' => 'admin@ferrlab.com'])));

    it('shows the stages with their recaps and times', function () {
        pipelineRecap(Status::QUEUED, ['created_at' => '11:58:00', 'queued_at' => '11:58:28']);
        pipelineRecap(Status::DONE, ['created_at' => '10:00:00', 'queued_at' => '10:00:02', 'fetching_at' => '10:01:34', 'building_at' => '10:02:12', 'delivered_at' => '10:02:16']);

        Livewire::test(ThrowbackPipelineWidget::class)
            ->assertSee('Recap pipeline')
            ->assertSeeInOrder(['Received', 'Queued', 'Fetching', 'Building', 'Delivered'])
            // Request to delivery, and the time queued.
            ->assertSee('2m 16s')
            ->assertSee('1m 32s')
            // The queued recap has been there for 92 seconds, and one is ahead of a new request.
            ->assertSee('1 ahead, 30s each')
            ->assertSee('about 30s')
            ->assertDontSee('Stuck');
    });

    it('says when a stage is stuck', function () {
        pipelineRecap(Status::FETCHING, ['created_at' => '11:30:00', 'queued_at' => '11:30:01', 'fetching_at' => '11:30:05']);

        Livewire::test(ThrowbackPipelineWidget::class)->assertSee('Stuck: here for more than 10m');
    });

    it('says that nothing is measured yet on a new installation', function () {
        Livewire::test(ThrowbackPipelineWidget::class)
            ->assertSee('No recap in progress')
            ->assertSee('No recap measured yet')
            ->assertSee('The averages appear with the first delivery')
            ->assertSee('No wait');
    });

    it('is on the dashboard', function () {
        $this->get('/admin')->assertOk()->assertSeeLivewire(ThrowbackPipelineWidget::class);
    });
});

describe('a length of time in words', function () {
    it('is worded to the second, in at most two units', function (int|float|null $seconds, string $words) {
        expect(Duration::precise($seconds))->toBe($words);
    })->with([
        [null, '–'],
        [0, '0s'],
        [0.4, 'under 1s'],
        [38, '38s'],
        [60, '1m'],
        [92, '1m 32s'],
        [3600, '1h 00m'],
        [7500, '2h 05m'],
    ]);

    it('is rounded when it is an estimate', function (int|float $seconds, string $words) {
        expect(Duration::rough($seconds))->toBe($words);
    })->with([
        [2, '5s'],
        [93, '1m 35s'],
        [316, '5m 30s'],
        [2076, '35m'],
        [7391, '2h 05m'],
    ]);
});
