<?php

namespace App\Jobs;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use Illuminate\Bus\Batchable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;

class GenerateFlightDepartureAirportRanking implements ShouldQueue
{
    use Batchable, Queueable;

    public $throwback;

    /**
     * Create a new job instance.
     */
    public function __construct(Throwback $throwback)
    {
        $this->throwback = $throwback;
    }


    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $this->throwback->update(['status' => Status::BUILDING]);

        $this->throwback->flightDepartureAirportRanking()->delete();

        $data = DB::table('flights')
            ->select(
                DB::raw('departure as icao'),
                DB::raw('count(id) as departures'),
                DB::raw('sum(flight_time) as total_duration'),
                DB::raw('sum(distance) as total_distance')
            )
            ->where('throwback_id', $this->throwback->id)
            ->groupBy('icao')
            ->orderBy('departures', 'desc')
            ->get()
            ->map(function ($item) {
                return (array)$item;
            })
            ->toArray();


        $this->throwback->flightDepartureAirportRanking()->createMany($data);
    }
}
