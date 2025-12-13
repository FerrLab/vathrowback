<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Request extends Model
{
    public $fillable = ['method', 'url', 'parameters', 'body', 'status', 'response', 'requested_at', 'completed_at'];

    public $casts = [
        'requested_at' => 'datetime',
        'completed_at' => 'datetime'
    ];

}
