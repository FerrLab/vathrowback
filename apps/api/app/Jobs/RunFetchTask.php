<?php

namespace App\Jobs;

use App\Enum\FetchTask\Status;
use App\Enum\FetchTask\Type;
use App\Models\FetchTask;
use App\Services\AirportDirectory;
use App\Services\Vatsim\VatsimData;
use Illuminate\Bus\Batchable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class RunFetchTask implements ShouldQueue
{
    use Batchable, Queueable;

    public FetchTask $fetchTask;

    private VatsimData $vatsimData;

    public $timeout = 120;

    public $tries = 5;

    /**
     * Drop the job instead of failing it when its fetch task no longer exists,
     * which happens when a failed batch deletes the throwback.
     */
    public $deleteWhenMissingModels = true;

    public function backoff(): array
    {
        return [1, 5, 10, 30, 60];
    }

    /**
     * Create a new job instance.
     */
    public function __construct(FetchTask $fetchTask)
    {
        $this->fetchTask = $fetchTask;
    }

    /**
     * Execute the job.
     */
    public function handle(VatsimData $vatsimData): void
    {
        $this->vatsimData = $vatsimData;
        $this->fetchTask->update(['status' => Status::STARTED]);
        $this->fetchTask->throwback->enter(\App\Enum\Throwback\Status::FETCHING);

        switch ($this->fetchTask->type) {
            case Type::FLIGHTS:
                $this->runFlightFetchTask();
                break;
            case Type::ATC:
                $this->runAtcFetchTask();
                break;
            default:
                throw new \Exception('Unknown fetch task type');
                break;
        }
    }

    /**
     * A flight is a connection as a pilot, with the reconnections that belong to it. Its airports and aircraft come from the flight plan
     * VatsimData finds for it; a connection without one still counts, with nothing to rank.
     */
    public function runFlightFetchTask(): void
    {
        $flights = $this->vatsimData->flightsFor(
            $this->fetchTask->throwback->cid,
            $this->fetchTask->starts_at,
            $this->fetchTask->ends_at
        );

        $airports = app(AirportDirectory::class);
        $airports->preload($flights->flatMap(fn (array $flight) => [$flight['departure'], $flight['destination']]));

        $this->fetchTask->throwback->flights()->createMany($flights->map(fn (array $flight) => [
            'fetch_task_id' => $this->fetchTask->id,
            'source_id' => $flight['connection_id'],
            'callsign' => $flight['callsign'],
            'departure' => $flight['departure'] ?? 'NULL',
            'destination' => $flight['destination'] ?? 'NULL',
            'aircraft' => $flight['aircraft'] ?? 'NULL',
            // VATSIM's flight plans come without cruise altitude or route.
            'altitude' => 'NULL',
            'route' => null,
            'logged_on' => $flight['connected_at']->toIso8601String(),
            'departed' => $flight['connected_at']->toIso8601String(),
            'arrived' => $flight['disconnected_at']->toIso8601String(),
            // Great-circle distance in nautical miles (0 when an airport is unknown).
            'distance' => $airports->distanceNm($flight['departure'], $flight['destination']),
            'flight_time' => $flight['seconds'],
        ])->all());

        $this->fetchTask->update(['status' => Status::DONE]);
    }

    public function runAtcFetchTask(): void
    {
        $sessions = $this->vatsimData->atcSessionsFor(
            $this->fetchTask->throwback->cid,
            $this->fetchTask->starts_at,
            $this->fetchTask->ends_at
        );

        $this->fetchTask->throwback->atcSessions()->createMany($sessions->map(fn (array $session) => [
            'fetch_task_id' => $this->fetchTask->id,
            'source_id' => $session['connection_id'],
            'callsign' => $session['callsign'],
            'logged_on' => $session['connected_at']->toIso8601String(),
            'logged_off' => $session['disconnected_at']->toIso8601String(),
            'duration' => $session['seconds'],
        ])->all());

        $this->fetchTask->update(['status' => Status::DONE]);
    }

    public function fail(\Throwable $exception): void
    {
        Log::error($exception);
        Log::error($this->fetchTask);
    }
}
