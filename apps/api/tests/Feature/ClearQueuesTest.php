<?php

use App\Enum\Throwback\Status;
use App\Enum\VatsimImport\Status as ImportStatus;
use App\Models\Flight;
use App\Models\Throwback;
use App\Models\VatsimImport;
use App\Services\Vatsim\VatsimImporter;
use App\Support\Queues;
use Illuminate\Support\Facades\Cache;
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
        'fetch_task_id' => $task->id, 'throwback_id' => $throwback->id, 'source_id' => uniqid(),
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

describe('imports of VATSIM data that were waiting', function () {
    it('are marked as failed, so the admin page stops calling them queued', function () {
        VatsimImport::create(['source' => 'a.tar.gz', 'status' => ImportStatus::DONE, 'connections' => 100]);
        VatsimImport::create(['source' => 'b.tar.gz', 'status' => ImportStatus::PENDING]);
        VatsimImport::create(['source' => 'c.tar.gz', 'status' => ImportStatus::RUNNING, 'started_at' => '2026-03-10 11:00:00']);

        $this->artisan('recap:clear-queues', ['--force' => true])->assertSuccessful();

        expect(VatsimImport::orderBy('id')->get()->map(fn ($import) => $import->status->value)->all())
            ->toBe(['done', 'failed', 'failed'])
            ->and(VatsimImport::find(2)->error)->toContain('queues were cleared');
    });

    it('lets the next import start at once', function () {
        // What an import leaves behind when its worker is killed.
        VatsimImport::create(['source' => 'c.tar.gz', 'status' => ImportStatus::RUNNING]);
        Cache::lock(VatsimImporter::LOCK, 3600)->get();

        $this->artisan('recap:clear-queues', ['--force' => true])->assertSuccessful();

        expect(Cache::lock(VatsimImporter::LOCK, 10)->get())->toBeTrue();
    });
});

describe('confirmation', function () {
    it('says what is waiting and changes nothing when the answer is no', function () {
        waitingJob(Queues::DEFAULT);
        recapWithAFlight('2222222', Status::QUEUED);
        VatsimImport::create(['source' => 'b.tar.gz', 'status' => ImportStatus::PENDING]);

        $this->artisan('recap:clear-queues')
            ->expectsOutputToContain('Waiting jobs')
            ->expectsConfirmation('Remove all of it?', 'no')
            ->expectsOutputToContain('Nothing was changed')
            ->assertSuccessful();

        expect(DB::table('jobs')->count())->toBe(1)
            ->and(Throwback::count())->toBe(1)
            ->and(VatsimImport::first()->status)->toBe(ImportStatus::PENDING);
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
