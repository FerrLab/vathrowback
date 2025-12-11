<?php

namespace App\Jobs;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use Illuminate\Bus\Batchable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;

class GenerateFlightPairRanking implements ShouldQueue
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

        $this->throwback->flightPairRanking()->delete();

        $data = DB::table('flights')
            ->select(
                'departure',
                'destination',
                DB::raw('count(id) as operations'),
                DB::raw('sum(flight_time) as total_duration'),
                DB::raw('sum(distance) as total_distance')
            )
            ->where('throwback_id', $this->throwback->id)
            ->groupBy('departure', 'destination')
            ->orderBy('operations', 'desc')
            ->get()
            ->map(function ($item) {
                return (array)$item;
            })
            ->toArray();


        $this->throwback->flightPairRanking()->createMany($data);
    }
}
