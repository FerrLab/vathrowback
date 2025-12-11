<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FlightAircraftRanking extends Model
{
    public $fillable = [
        'icao',
        'operations',
        'total_distance',
        'total_duration',
    ];
}
