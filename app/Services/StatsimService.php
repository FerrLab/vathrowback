<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Support\Facades\Http;

class StatsimService
{
    const MAX_INTERVAL = 31;
    const TIMEOUT = 90;


    public string $apiUrl = "https://api.statsim.net/api";

    public function __construct(?string $apiUrl = null)
    {
        $this->apiUrl = $apiUrl ?? $this->apiUrl;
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

        $params = [
            'vatsimID' => $cid,
            'from' => $start->format('Y-m-d H:i:s'),
            'to' => $end->format('Y-m-d H:i:s')
        ];

        dd($params);

        $result = $this->get("/Flights/VatsimId", $params);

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

    public function get(string $url, ?array $params = [])
    {
        $response = Http::timeout(self::TIMEOUT)->get(
            $this->apiUrl . $url,
            $params
        );

        if ($response->getStatusCode() !== 200 && $response->getStatusCode() != 404) {
            throw new \Exception(
                "Error while fetching data from VATSIM: status " . $response->status() . " body: " . $response->body(
                ) . " request: " . json_encode(['url' => $url, 'params' => $params])
            );
        }

        return $response->json();
    }
}
