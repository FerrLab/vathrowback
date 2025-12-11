<?php

namespace App\Jobs;

use App\Enum\FetchTask\Status;
use App\Models\FetchTask;
use App\Models\Flight;
use App\Services\StatsimService;
use Carbon\Carbon;
use Illuminate\Bus\Batchable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class FetchFlightData implements ShouldQueue
{
    use Batchable, Queueable;
    public FetchTask $fetchTask;
    public StatsimService $statsimService;

    public $timeout = 120;

    /**
     * Create a new job instance.
     */
    public function __construct(FetchTask $fetchTask)
    {
        $this->fetchTask = $fetchTask;
        $this->statsimService = new StatsimService();
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $this->fetchTask->update(['status' => Status::STARTED]);

        $flights = $this->statsimService->getFlightsForCid(
            $this->fetchTask->throwback->cid,
            $this->fetchTask->starts_at,
            $this->fetchTask->ends_at
        );

        try {

        $flights = collect($flights)
            ->filter(function($flight){
            return isset($flight['departed']) && isset($flight['arrived']) && $flight['departed'] && $flight['arrived'];
        })->map(function($flight){
            $newFlight =  [
                'fetch_task_id' => $this->fetchTask->id,
                'statsim_id' => $flight['id'],
                'callsign' => $flight['callsign'],
                'departure' => $flight['departure'],
                'destination' => $flight['destination'],
                'aircraft' => explode('/', $flight['aircraft'])[0],
                'altitude' => $flight['altitude'],
                'route' => $flight['route'],
                'departed' => $flight['departed'],
                'arrived' => $flight['arrived'],
                'logged_on' => $flight['loggedOn'],
            ];

            //TODO: calculate distance
            $newFlight['distance'] = 0;

            $newFlight['flight_time'] = Carbon::createFromTimeString($flight['arrived'])->diffInSeconds(Carbon::createFromTimeString($flight['departed']));
            $newFlight['flight_time'] = 0;

            return $newFlight;
        });

        $this->fetchTask->throwback->flights()->createMany($flights->toArray());

        $this->fetchTask->update(['status'=> Status::DONE]);

        } catch (\Exception $e) {
            Log::error($flights);
            $this->fail($e);
        }

    }

    public function fail(Throwable $exception): void
    {
        Log::error($exception);
        Log::error($this->fetchTask);
    }

}
