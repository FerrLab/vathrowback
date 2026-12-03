<?php

namespace App\Models;

use App\Enum\StatsimFlightDownload\Status;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

/**
 * Tracks which days of StatSim flights have been downloaded into statsim_flights.
 */
class StatsimFlightDownload extends Model
{
    protected $fillable = ['date', 'status', 'flights', 'empty_hours', 'started_at', 'completed_at', 'error'];

    protected function casts(): array
    {
        return [
            'status' => Status::class,
            'flights' => 'integer',
            // The hours (0 to 23, UTC) StatSim has no flights for: see StatsimGapService.
            'empty_hours' => 'array',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * Stored as a plain Y-m-d so lookups by day match on every database.
     */
    protected function date(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value) => $value ? CarbonImmutable::parse($value, 'UTC') : null,
            set: fn ($value) => CarbonImmutable::parse($value, 'UTC')->toDateString(),
        );
    }
}
