<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FlightDestinationAirportRanking extends Model
{
    public $fillable = [
      'icao',
      'arrivals',
      'total_distance',
      'total_duration',
    ];
}
