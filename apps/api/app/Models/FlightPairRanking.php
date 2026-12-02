<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FlightPairRanking extends Model
{
    public $fillable = [
        'departure',
        'destination',
        'operations',
        'total_distance',
        'total_duration',
    ];
}
