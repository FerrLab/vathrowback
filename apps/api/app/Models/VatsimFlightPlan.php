<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * A flight plan as a member filed or amended it. `connection_id` is null when VATSIM did not
 * record the connection it was filed on.
 */
class VatsimFlightPlan extends Model
{
    public $timestamps = false;

    protected $fillable = ['connection_id', 'cid', 'callsign', 'flight_rules', 'aircraft', 'departure', 'destination', 'filed_at'];

    protected function casts(): array
    {
        return [
            'filed_at' => 'datetime',
        ];
    }
}
