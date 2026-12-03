<?php

use App\Enum\StatsimFlightDownload\Status as DownloadStatus;
use App\Enum\Throwback\Status;
use App\Models\Flight;
use App\Models\StatsimFlightDownload;
use App\Models\Throwback;
use App\Services\StatsimDownloadService;
use App\Support\Queues;
use Illuminate\Support\Facades\DB;

beforeEach(function () {
    // Jobs really wait in the "jobs" table, as they do on a developer's machine.
    config(['queue.default' => 'database']);
    $this->travelTo(now('UTC')->setDate(2026, 3, 10)->setTime(12, 0));
});

function waitingJob(string $queue): void
{
    DB::table('jobs')->insert([
        'queue' => $queue, 'payload' => '{}', 'attempts' => 0, 'reserved_at' => null,
        'available_at' => now()->timestamp, 'created_at' => now()->timestamp,
    ]);
}

function recapWithAFlight(string $cid, Status $status): Throwback
{
    $throwback = Throwback::create(['cid' => $cid, 'year' => 2026, 'status' => $status]);
    $task = $throwback->fetchTasks()->create(['type' => 'flights', 'starts_at' => '2026-01-01', 'ends_at' => '2026-01-31', 'status' => 'done']);

    Flight::create([
        'fetch_task_id' => $task->id, 'throwback_id' => $throwback->id, 'statsim_id' => uniqid(),
        'callsign' => 'TAM3000', 'departure' => 'SBGR', 'destination' => 'SBRJ', 'aircraft' => 'A20N', 'altitude' => '35000',
        'departed' => '2026-03-07T22:00:00+00:00', 'arrived' => '2026-03-07T23:00:00+00:00', 'logged_on' => '2026-03-07 21:50:00',
        'distance' => 183, 'flight_time' => 3600,
    ]);

    return $throwback;
}

function batchRow(string $id, bool $finished): void
{
    DB::table('job_batches')->insert([
        'id' => $id, 'name' => '', 'total_jobs' => 4, 'pending_jobs' => $finished ? 0 : 3, 'failed_jobs' => 0,
        'failed_job_ids' => '[]', 'created_at' => now()->timestamp, 'finished_at' => $finished ? now()->timestamp : null,
    ]);
}

test('it removes the waiting jobs from every queue of the app, and only those', function () {
    foreach (Queues::ALL as $queue) {
        waitingJob($queue);
        waitingJob($queue);
    }
    waitingJob('someone-elses');

    $this->artisan('recap:clear-queues', ['--force' => true])
        ->expectsOutputToContain('6')
        ->assertSuccessful();

    expect(DB::table('jobs')->pluck('queue')->all())->toBe(['someone-elses']);
});

test('it deletes the recaps that were being built, with what they had fetched', function () {
    $finished = recapWithAFlight('1111111', Status::DONE);
    recapWithAFlight('2222222', Status::QUEUED);
    recapWithAFlight('3333333', Status::FETCHING);
    recapWithAFlight('4444444', Status::BUILDING);

    $this->artisan('recap:clear-queues', ['--force' => true])->assertSuccessful();

    expect(Throwback::pluck('cid')->all())->toBe(['1111111'])
        ->and(Flight::pluck('throwback_id')->all())->toBe([$finished->id]);
});

test('it removes the batches that never finished', function () {
    batchRow('finished', finished: true);
    batchRow('stuck', finished: false);

    $this->artisan('recap:clear-queues', ['--force' => true])->assertSuccessful();

    expect(DB::table('job_batches')->pluck('id')->all())->toBe(['finished']);
});

describe('StatSim days that were waiting', function () {
    it('go back to "not downloaded", so the calendar stops calling them queued', function () {
        StatsimFlightDownload::create(['date' => '2026-03-01', 'status' => DownloadStatus::DONE, 'flights' => 100, 'completed_at' => '2026-03-02 00:40:00']);
        StatsimFlightDownload::create(['date' => '2026-03-02', 'status' => DownloadStatus::FAILED, 'error' => 'Timed out']);
        StatsimFlightDownload::create(['date' => '2026-03-03', 'status' => DownloadStatus::PENDING]);
        StatsimFlightDownload::create(['date' => '2026-03-04', 'status' => DownloadStatus::RUNNING, 'started_at' => '2026-03-10 11:00:00']);

        $this->artisan('recap:clear-queues', ['--force' => true])->assertSuccessful();

        expect(StatsimFlightDownload::orderBy('date')->get()->map(fn ($day) => $day->date->toDateString().' '.$day->status->value)->all())
            ->toBe(['2026-03-01 done', '2026-03-02 failed']);
    });

    it('keep what an earlier download had already fetched', function () {
        // Both were downloaded before, then queued to be downloaded again.
        StatsimFlightDownload::create(['date' => '2026-03-01', 'status' => DownloadStatus::PENDING, 'flights' => 100, 'completed_at' => '2026-03-02 00:40:00']);
        // This one was fetched while the day was still going on.
        StatsimFlightDownload::create(['date' => '2026-03-05', 'status' => DownloadStatus::PENDING, 'flights' => 40, 'completed_at' => '2026-03-05 09:00:00']);

        $this->artisan('recap:clear-queues', ['--force' => true])->assertSuccessful();

        expect(StatsimFlightDownload::orderBy('date')->get()->map(fn ($day) => $day->status->value.' '.$day->flights)->all())
            ->toBe(['done 100', 'partial 40']);
    });

    it('can be queued again at once', function () {
        $downloads = app(StatsimDownloadService::class);
        $downloads->queue('2026-03-01', '2026-03-02');

        expect($downloads->queue('2026-03-01', '2026-03-02')->waiting)->toBe(2);

        $this->artisan('recap:clear-queues', ['--force' => true])->assertSuccessful();

        $again = $downloads->queue('2026-03-01', '2026-03-02');

        expect($again->days)->toBe(['2026-03-01', '2026-03-02'])->and($again->waiting)->toBe(0);
    });
});

describe('confirmation', function () {
    it('says what is waiting and changes nothing when the answer is no', function () {
        waitingJob(Queues::DEFAULT);
        recapWithAFlight('2222222', Status::QUEUED);
        StatsimFlightDownload::create(['date' => '2026-03-03', 'status' => DownloadStatus::PENDING]);

        $this->artisan('recap:clear-queues')
            ->expectsOutputToContain('Waiting jobs')
            ->expectsConfirmation('Remove all of it?', 'no')
            ->expectsOutputToContain('Nothing was changed')
            ->assertSuccessful();

        expect(DB::table('jobs')->count())->toBe(1)
            ->and(Throwback::count())->toBe(1)
            ->and(StatsimFlightDownload::first()->status)->toBe(DownloadStatus::PENDING);
    });

    it('goes ahead when the answer is yes', function () {
        waitingJob(Queues::DEFAULT);

        $this->artisan('recap:clear-queues')
            ->expectsConfirmation('Remove all of it?', 'yes')
            ->assertSuccessful();

        expect(DB::table('jobs')->count())->toBe(0);
    });

    it('has nothing to ask when nothing is waiting', function () {
        recapWithAFlight('1111111', Status::DONE);

        $this->artisan('recap:clear-queues')
            ->expectsOutputToContain('Nothing is waiting')
            ->assertSuccessful();

        expect(Throwback::count())->toBe(1);
    });
});
