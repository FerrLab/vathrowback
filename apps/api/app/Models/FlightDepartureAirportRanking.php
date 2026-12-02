<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FlightDepartureAirportRanking extends Model
{
    public $fillable = [
        'icao',
        'departures',
        'total_distance',
        'total_duration',
    ];
}
