<?php

namespace App\Services;

use App\Models\Request;
use App\Models\StatsimFlight;
use Carbon\Carbon;
use Illuminate\Support\Facades\Http;

class StatsimService
{
    const MAX_INTERVAL = 31;
    const TIMEOUT = 90;


    public string $apiUrl;

    public ?string $apiKey;

    public function __construct(?string $apiUrl = null, ?string $apiKey = null)
    {
        $this->apiUrl = rtrim($apiUrl ?? config('services.statsim.url'), '/');
        $this->apiKey = $apiKey ?? config('services.statsim.key');
    }

    /**
     * Returns every flight logged on VATSIM between two moments (all members).
     *
     * @return array<int, array<string, mixed>>
     *
     * @throws \Exception
     */
    public function getAllFlightsBetween(Carbon $from, Carbon $to): array
    {
        return $this->get('/Flights/Dates', [
            'from' => $from->copy()->utc()->format('Y-m-d\TH:i:s\Z'),
            'to' => $to->copy()->utc()->format('Y-m-d\TH:i:s\Z'),
        ], logResponse: false) ?? [];
    }

    /**
     * Returns a list of flights for a given vatsim ID
     *
     * @param string $cid
     * @param Carbon $start
     * @param Carbon $end
     *
     * @return null
     * @throws \Exception
     */
    public function getFlightsForCid(string $cid, Carbon $start, Carbon $end)
    {
        //Maximum interval between dates is 31,
        if ($end->diffInDays($start) > self::MAX_INTERVAL) {
            throw new \Exception("Maximum interval between dates is 31 days");
        }


        $result = StatsimFlight::where('vatsimid', $cid)
            ->where('loggedOn', '>=', $start)
            ->where('loggedOn', '<=', $end)
            ->get()
            ->toArray();

        return $result;
    }

    public function getAtcSessionsForCid(string $cid, Carbon $start, Carbon $end)
    {
        if ($end->diffInDays($start) > self::MAX_INTERVAL) {
            throw new \Exception("Maximum interval between dates is 31 days");
        }

        $params = [
            'vatsimId' => $cid,
            'from' => $start->format('Y-m-d'),
            'to' => $end->format('Y-m-d')
        ];

        $result = $this->get("/AtcSessions/VatsimId", $params);

        return $result;
    }

    public function getFirstAndLastPingsFromFlight(string $flightId)
    {
        $data = $this->get('/Flights/Id/' . $flightId);

        $positions = isset($data['positions']) ? $data['positions'] : [];

        if (!$positions || !isset($positions[0]['time'])) {
            return null;
        }

        return [$positions[0]['time'], $positions[count($positions) - 1]['time']];
    }

    /**
     * @param  bool  $logResponse  Store the response body in the requests log. Disable it for bulk downloads.
     */
    public function get(string $url, ?array $params = [], bool $logResponse = true)
    {
        $requestLog = Request::create([
            'url' => $url,
            'parameters' => json_encode($params),
            'method' => 'GET',
            'requested_at' => now()
        ]);

        $response = Http::timeout(self::TIMEOUT)
            ->when($this->apiKey, fn ($request) => $request->withHeaders(['X-API-Key' => $this->apiKey]))
            ->get($this->apiUrl.$url, $params);

        $requestLog->update([
            'status' => $response->status(),
            'response' => $logResponse || ! $response->successful() ? $response->body() : null,
            'completed_at' => now()
        ]);

        // StatSim has no empty list: when it holds nothing for the request (hours without
        // flights, a member without ATC sessions) it answers 404, with "" as the body.
        if ($response->status() === 404) {
            return null;
        }

        if ($response->status() !== 200) {
            throw new \Exception(
                "Error while fetching data from VATSIM: status " . $response->status() . " body: " . $response->body(
                ) . " request: " . json_encode(['url' => $url, 'params' => $params])
            );
        }

        return $response->json();
    }
}
