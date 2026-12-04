<?php

namespace App\Services;

use App\Enum\FetchTask\Type;
use App\Enum\Throwback\Status;
use App\Jobs\AssembleThrowback;
use App\Jobs\GenerateAtcSessionData;
use App\Jobs\GenerateAtcSessionRankings;
use App\Jobs\GenerateFlightAircraftRanking;
use App\Jobs\GenerateFlightDepartureAirportRanking;
use App\Jobs\GenerateFlightDestinationAirportRanking;
use App\Jobs\GenerateFlightPairRanking;
use App\Jobs\GenerateThrowbackStats;
use App\Jobs\ReleaseThrowback;
use App\Jobs\RunFetchTask;
use App\Models\Throwback;
use App\Support\Queues;
use Carbon\Carbon;
use Illuminate\Bus\Batch;
use Illuminate\Support\Facades\Bus;

class ThrowbackService
{
    const MAX_INTERVAL_SINGLE_QUERY_IN_DAYS = 31;

    const FETCH_INTERVAL_IN_DAYS = 31;

    public function createThrowback(string $cid)
    {
        $alreadyExists = Throwback::forCurrentYear()->where('cid', $cid)->exists();

        if ($alreadyExists) {
            throw new \Exception('Throwback already exists');
        }

        $throwback = Throwback::create([
            'cid' => $cid,
            'year' => Throwback::currentYear(),
            'status' => Status::CREATED,
        ]);

        // A member without last year's recap gets it built too, to compare the two years.
        // It is queued first: its jobs are then ahead of this year's, and it is ready in time.
        app(PreviousYearRecapService::class)->queueFor($cid, $throwback->year);

        AssembleThrowback::dispatch($throwback);

        return $throwback;
    }

    public function generateAndDispatchThrowbackAssemblyJobs(Throwback $throwback, Carbon $start, Carbon $end): void
    {
        if ($start->diffInDays($end) <= self::MAX_INTERVAL_SINGLE_QUERY_IN_DAYS) {
            $intervals = [['start' => $start, 'end' => $end]];
        } else {
            $intervals = $this->breakdownInterval($start, $end);
        }

        $fetchJobs = [];

        foreach ($intervals as $interval) {
            $fetchTaskFlight = $throwback->fetchTasks()->create([
                'type' => Type::FLIGHTS,
                'starts_at' => $interval['start'],
                'ends_at' => $interval['end'],
                'status' => \App\Enum\FetchTask\Status::CREATED,
            ]);

            $fetchTaskAtc = $throwback->fetchTasks()->create([
                'type' => Type::ATC,
                'starts_at' => $interval['start'],
                'ends_at' => $interval['end'],
                'status' => \App\Enum\FetchTask\Status::CREATED,
            ]);

            $fetchJobs[] = new RunFetchTask($fetchTaskFlight);
            $fetchJobs[] = new RunFetchTask($fetchTaskAtc);
        }

        $generateJobs = [
            new GenerateAtcSessionData($throwback),
            new GenerateAtcSessionRankings($throwback),
            new GenerateFlightAircraftRanking($throwback),
            new GenerateFlightDepartureAirportRanking($throwback),
            new GenerateFlightDestinationAirportRanking($throwback),
            new GenerateFlightPairRanking($throwback),
            new GenerateThrowbackStats($throwback),
        ];

        $this->dispatchJobsInSequence($throwback, $fetchJobs, $generateJobs);
    }

    public function dispatchJobsInSequence(Throwback $throwback, array $fetchJobs, array $generateJobs): Batch
    {
        $batch = Bus::batch($fetchJobs)->onQueue(Queues::STATSIM)
            // ->before()
            // ->progress()
            ->then(function (Batch $batch) use ($throwback, $generateJobs) {
                $this->dispatchGenerateJobs($throwback, $generateJobs);
            })
            ->catch(function (Batch $batch, \Throwable $exception) use ($throwback) {
                $throwback->delete();
            })
            // ->finally()
            ->dispatch();

        $throwback->update([
            'job_batch_id' => $batch->id,
        ]);

        return $batch;
    }

    public function dispatchGenerateJobs(Throwback $throwback, array $jobs): Batch
    {
        $batch = Bus::batch($jobs)
            // ->before()
            // ->progress()
            ->then(function (Batch $batch) use ($throwback) {
                ReleaseThrowback::dispatch($throwback);
            })
            ->catch(function (Batch $batch, \Throwable $exception) use ($throwback) {
                $throwback->delete();
            })
            // ->finally()
            ->dispatch();

        $throwback->update([
            'job_batch_id' => $batch->id,
        ]);

        return $batch;
    }

    public function breakdownInterval(Carbon $start, Carbon $end)
    {
        $intervals = [];

        $interval = $start;

        while ($interval->diffInDays($end) >= self::FETCH_INTERVAL_IN_DAYS) {
            $intervals[] = [
                'start' => $interval,
                'end' => $interval->copy()->addDays(self::FETCH_INTERVAL_IN_DAYS)->endOfDay(),
            ];
            $interval = $interval->copy()->addDays(self::FETCH_INTERVAL_IN_DAYS + 1);
        }

        $intervals[] = ['start' => $interval, 'end' => $end];

        return $intervals;
    }
}
