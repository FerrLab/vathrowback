<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * One connection of a member to the VATSIM network, as a pilot or as a controller. The primary
 * key is VATSIM's own connection id.
 */
class VatsimConnection extends Model
{
    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = ['id', 'cid', 'callsign', 'type', 'connected_at', 'disconnected_at'];

    protected function casts(): array
    {
        return [
            'connected_at' => 'datetime',
            'disconnected_at' => 'datetime',
        ];
    }
}
