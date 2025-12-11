<?php

namespace App\Jobs;

use App\Enum\Throwback\Status;
use App\Models\Throwback;
use Illuminate\Bus\Batchable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;

class GenerateAtcSessionRankings implements ShouldQueue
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

        $this->throwback->atcSessionRankings()->delete();

        $data = DB::table('atc_sessions')
            ->select(
                'callsign',
                DB::raw('count(id) as sessions'),
                DB::raw('sum(duration) as total_duration')
            )
            ->where('throwback_id', $this->throwback->id)
            ->groupBy('callsign')
            ->orderBy('total_duration', 'desc')
            ->get()
            ->map(function ($item) {
                return (array)$item;
            })
            ->toArray();


        $this->throwback->atcSessionRankings()->createMany($data);
    }
}
