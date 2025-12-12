<?php

namespace App\Models;

use App\Enum\FetchTask\Status;
use App\Enum\FetchTask\Type;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FetchTask extends Model
{
    public $fillable = [
        'throwback_id',
        'type',
        'starts_at',
        'ends_at',
        'status',
        'request',
        'response'
    ];

    public $casts = [
        'status' => Status::class,
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
        'type' => Type::class
    ];

    public function throwback(): BelongsTo
    {
        return $this->belongsTo(Throwback::class);
    }

    public function flights(): HasMany
    {
        return $this->hasMany(Flight::class);
    }

    public function discardedFlights(): HasMany
    {
        return $this->hasMany(DiscardedFlights::class);
    }
}

