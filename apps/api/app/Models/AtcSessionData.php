<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AtcSessionData extends Model
{
    public $fillable = [
        'callsign',
        'date',
        'sessions',
        'total_duration'
    ];
}
