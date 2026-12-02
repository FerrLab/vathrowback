<?php

use App\Enum\FetchTask\Status as FetchTaskStatus;
use App\Enum\FetchTask\Type;
use App\Enum\Throwback\Status;
use App\Jobs\RunFetchTask;
use App\Models\Throwback;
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
