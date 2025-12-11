<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AtcSessionRanking extends Model
{
    public $fillable = [
        'callsign',
        'sessions',
        'total_duration'
    ];
}
