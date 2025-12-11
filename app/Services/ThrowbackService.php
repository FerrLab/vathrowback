<?php

namespace App\Services;

use App\Enum\FetchTask\Type;
use App\Enum\Throwback\Status;
use App\Jobs\AssembleThrowback;
use App\Jobs\FetchFlightAtc;
use App\Jobs\RunFetchTask;
use App\Models\FetchTask;
use App\Models\Throwback;
use Carbon\Carbon;
use Illuminate\Bus\Batch;
use Illuminate\Support\Facades\Bus;

class ThrowbackService
{
    public function createThrowback(string $cid)
    {
        $alreadyExists = Throwback::where('cid', $cid)->exists();

        if ($alreadyExists) {
            throw new \Exception('Throwback already exists');
        }

        $throwback = Throwback::create([
            'cid' => $cid,
            'status' => Status::CREATED
        ]);

        AssembleThrowback::dispatch($throwback);

        return $throwback;
    }

    public function generateAndDispatchThrowbackAssemblyJobs(Throwback $throwback, Carbon $start, Carbon $end): void
    {
        if ($start->diffInDays($end) <= 31) {
            $intervals = [['start' => $start, 'end' => $end]];
        } else {
            $intervals = $this->breakdownInterval($start, $end);
        }

        $jobs = [];

        foreach ($intervals as $interval) {
            $fetchTaskFlight = $throwback->fetchTasks()->create([
                'type' => Type::FLIGHTS,
                'starts_at' => $interval['start'],
                'ends_at' => $interval['end'],
                'status' => \App\Enum\FetchTask\Status::CREATED
            ]);

            $fetchTaskAtc = $throwback->fetchTasks()->create([
                'type' => Type::ATC,
                'starts_at' => $interval['start'],
                'ends_at' => $interval['end'],
                'status' => \App\Enum\FetchTask\Status::CREATED
            ]);

            $jobs[] = new RunFetchTask($fetchTaskFlight);
            $jobs[] = new RunFetchTask($fetchTaskAtc);
        }

        $batch = Bus::batch(
            $jobs
        )
            ->onQueue('statsim')
            //->before()
            //->progress()
            //->then()
            ->catch(function (Batch $batch, \Throwable $exception) use ($throwback) {
                $throwback->delete();
            })
            //->finally()
            ->dispatch();

        $throwback->update([
            'job_batch_id' => $batch->id
        ]);
    }

    public function breakdownInterval(Carbon $start, Carbon $end)
    {
        //Break the difference between them into 31 day max intervals
        $intervals = [];

        $interval = $start;

        while ($interval->diffInDays($end) >= 31) {
            $intervals[] = ['start' => $interval, 'end' => $interval->copy()->addDays(31)];
            $interval = $interval->copy()->addDays(32);
        }

        $intervals[] = ['start' => $interval, 'end' => $end];

        return $intervals;
    }

}
