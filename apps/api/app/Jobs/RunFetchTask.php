<?php

namespace App\Jobs;

use App\Enum\FetchTask\Status;
use App\Enum\FetchTask\Type;
use App\Models\FetchTask;
use App\Models\Flight;
use App\Services\AirportDirectory;
use App\Services\StatsimService;
use Carbon\Carbon;
use Illuminate\Bus\Batchable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class RunFetchTask implements ShouldQueue
{
    use Batchable, Queueable;

    public FetchTask $fetchTask;
    public StatsimService $statsimService;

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
        $this->statsimService = new StatsimService();
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $this->fetchTask->update(['status' => Status::STARTED]);
        $this->fetchTask->throwback->update(['status' => \App\Enum\Throwback\Status::FETCHING]);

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

    public function runFlightFetchTask(): void
    {
        $flights = $this->statsimService->getFlightsForCid(
            $this->fetchTask->throwback->cid,
            $this->fetchTask->starts_at,
            $this->fetchTask->ends_at
        );

        $this->fetchTask->update([
            'response' => json_encode($flights)
        ]);

        $airports = app(AirportDirectory::class);
        $airports->preload(collect($flights)->flatMap(fn ($flight) => [$flight['departure'] ?? null, $flight['destination'] ?? null]));

        try {
            $flights = collect($flights)->filter(function ($flight) {
                if (!isset($flight['loggedOn'])) {
                    $this->fetchTask->discardedFlights()->create([
                        'flight' => $flight,
                    ]);
                    return false;
                }

                return true;
            })->map(function ($flight) use ($airports) {
                $newFlight = [
                    'fetch_task_id' => $this->fetchTask->id,
                    'statsim_id' => $flight['id'],
                    'callsign' => $flight['callsign'],
                    'departure' => $flight['departure'] ?? "NULL",
                    'destination' => $flight['destination'] ?? "NULL",
                    'aircraft' => isset($flight['aircraft']) ? explode('/', $flight['aircraft'])[0] : "NULL",
                    'altitude' => $flight['altitude'] ?? "NULL",
                    'route' => $flight['route'] ?? "NULL",
                    'logged_on' => $flight['loggedOn'],
                ];

                $times = $this->statsimService->getFirstAndLastPingsFromFlight($flight['id']);

                if (!$times) {
                    $times = [
                        $flight['loggedOn'],
                        Carbon::parse($flight['loggedOn'])->addHour(2)->toIso8601String()
                    ];
                }

                $newFlight['departed'] = $times[0];
                $newFlight['arrived'] = $times[1];

                // Great-circle distance in nautical miles (0 when an airport is unknown).
                $newFlight['distance'] = $airports->distanceNm($flight['departure'] ?? null, $flight['destination'] ?? null);

                $newFlight['flight_time'] = Carbon::createFromTimeString($newFlight['departed'])
                    ->diffInSeconds(Carbon::createFromTimeString($newFlight['arrived']));

                return $newFlight;
            });

            $this->fetchTask->throwback->flights()->createMany($flights->toArray());

            $this->fetchTask->update(['status' => Status::DONE]);
        } catch (\Exception $e) {
            Log::error($flights);
            $this->fail($e);
        }
    }

    public function runAtcFetchTask(): void
    {
        $atcSessions = $this->statsimService->getAtcSessionsForCid(
            $this->fetchTask->throwback->cid,
            $this->fetchTask->starts_at,
            $this->fetchTask->ends_at
        );

        $this->fetchTask->update([
            'response' => json_encode($atcSessions)
        ]);

        try {
            $atcSessions = collect($atcSessions)
                ->filter(function ($atcSession) {
                    return isset($atcSession['loggedOn']) && isset($atcSession['loggedOn']) && $atcSession['loggedOn'] && $atcSession['loggedOn'];
                })->map(function ($atcSession) {
                    $newAtcSession = [
                        'fetch_task_id' => $this->fetchTask->id,
                        'statsim_id' => $atcSession['id'],
                        'callsign' => $atcSession['callsign'],
                        'logged_on' => $atcSession['loggedOn'],
                        'logged_off' => $atcSession['loggedOff'],
                    ];

                    $newAtcSession['duration'] = Carbon::createFromTimeString($atcSession['loggedOn'])->diffInSeconds(
                        Carbon::createFromTimeString($atcSession['loggedOff'])
                    );

                    return $newAtcSession;
                });

            $this->fetchTask->throwback->atcSessions()->createMany($atcSessions->toArray());

            $this->fetchTask->update(['status' => Status::DONE]);
        } catch (\Exception $e) {
            Log::error($atcSessions);
            $this->fail($e);
        }
    }

    public function fail(\Throwable $exception): void
    {
        Log::error($exception);
        Log::error($this->fetchTask);
    }

}
