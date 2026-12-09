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
use App\Models\AtcSession;
use App\Models\Flight;
use App\Models\Throwback;
use App\Support\Queues;
use Carbon\Carbon;
use Illuminate\Bus\Batch;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\DB;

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
        $batch = Bus::batch($fetchJobs)->onQueue(Queues::FETCH)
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

    /**
     * Delete every recap of every year, with its flights, ATC sessions, rankings and fetch
     * tasks. The imported VATSIM data stays, so members can ask for their recap again.
     *
     * A recap that was being built goes too: what is left of its jobs finds nothing to work on.
     *
     * @return array{recaps: int, flights: int, atc_sessions: int} what was deleted
     */
    public function deleteAll(): array
    {
        $deleted = [
            'recaps' => Throwback::count(),
            'flights' => Flight::count(),
            'atc_sessions' => AtcSession::count(),
        ];

        if (DB::connection()->getDriverName() === 'pgsql') {
            // Millions of rows: emptying the tables is instant, deleting row by row is not.
            // CASCADE takes every table that hangs from a recap.
            DB::statement('TRUNCATE TABLE throwbacks CASCADE');
        } else {
            // The foreign keys take the rest.
            Throwback::query()->delete();
        }

        return $deleted;
    }
}
