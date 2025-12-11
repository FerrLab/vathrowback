<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Flight extends Model
{
    public $fillable = [
        'fetch_task_id',
        'throwback_id',
        'statsim_id',
        'callsign',
        'departure',
        'destination',
        'aircraft',
        'altitude',
        'route',
        'departed',
        'arrived',
        'logged_on',
        'distance',
        'flight_time',
    ];
    public function throwback(): BelongsTo
    {
        return $this->belongsTo(Throwback::class);
    }
}
