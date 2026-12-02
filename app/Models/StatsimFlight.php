<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * A flight as logged by StatSim. The primary key is StatSim's own flight id.
 */
class StatsimFlight extends Model
{
    public $incrementing = false;

    protected $fillable = [
        'id', 'vatsimid', 'callsign', 'departure', 'destination', 'aircraft',
        'altitude', 'route', 'departed', 'arrived', 'loggedOn',
    ];
}
