<?php

namespace App\Models;

use App\Enum\VatsimImport\Status;
use Illuminate\Database\Eloquent\Model;

/**
 * One import of a VATSIM data file into vatsim_connections and vatsim_flight_plans.
 */
class VatsimImport extends Model
{
    protected $fillable = [
        'source', 'status', 'connections', 'flight_plans', 'data_from', 'data_to', 'started_at', 'completed_at', 'error',
    ];

    protected function casts(): array
    {
        return [
            'status' => Status::class,
            'connections' => 'integer',
            'flight_plans' => 'integer',
            'data_from' => 'datetime',
            'data_to' => 'datetime',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }
}
