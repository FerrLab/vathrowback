<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DiscardedFlights extends Model
{
    public $fillable = [
        'fetch_task_id',
        'flight'
    ];

    public $casts = [
        'flight' => 'json'
    ];

}
