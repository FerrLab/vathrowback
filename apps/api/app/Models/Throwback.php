<?php

namespace App\Models;

use App\Enum\Throwback\Status;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Bus;

class Throwback extends Model
{
    public $fillable = [
        'cid',
        'year',
        'status',
        'job_batch_id',
        'stats',
        'online_seconds',
        'queued_at',
        'fetching_at',
        'building_at',
        'delivered_at',
    ];

    public $casts = [
        'year' => 'integer',
        'status' => Status::class,
        'stats' => 'array',
        'online_seconds' => 'integer',
        'queued_at' => 'datetime',
        'fetching_at' => 'datetime',
        'building_at' => 'datetime',
        'delivered_at' => 'datetime',
    ];

    /**
     * The year new throwbacks cover (config/throwback.php).
     */
    public static function currentYear(): int
    {
        return (int) config('throwback.year');
    }

    protected static function booted(): void
    {
        static::creating(function (Throwback $throwback) {
            $throwback->year ??= static::currentYear();
        });
    }

    /**
     * Move the recap to a stage of the pipeline, and keep the moment it first got there.
     *
     * Every job of a stage calls this, and the fetch jobs of one recap run at the same time.
     * The time is written only where it is still empty, so the first job to arrive sets it and
     * the others leave it alone.
     */
    public function enter(Status $status): void
    {
        $this->update(['status' => $status]);

        $column = $status->enteredAtColumn();
        $now = now();

        $first = static::query()->whereKey($this->getKey())->whereNull($column)->update([$column => $now]);

        if ($first) {
            $this->setAttribute($column, $now)->syncOriginalAttribute($column);
        }
    }

    /**
     * Limit the query to throwbacks of the current year.
     */
    public function scopeForCurrentYear(Builder $query): void
    {
        $query->where('year', static::currentYear());
    }

    public function flights(): HasMany
    {
        return $this->hasMany(Flight::class);
    }

    public function atcSessions(): HasMany
    {
        return $this->hasMany(AtcSession::class);
    }

    public function fetchTasks(): HasMany
    {
        return $this->hasMany(FetchTask::class);
    }

    public function batch(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->job_batch_id ? Bus::findBatch($this->job_batch_id) : null
        );
    }

    public function batchCancelled(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->batch ? $this->batch->cancelled() : false
        );
    }

    public function batchProgress(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->batch ? $this->batch->progress() : 0
        );
    }

    public function atcSessionRankings(): HasMany
    {
        return $this->hasMany(AtcSessionRanking::class)->orderBy('total_duration', 'desc')->orderBy('sessions', 'desc');
    }

    public function atcSessionData(): HasMany
    {
        return $this->hasMany(AtcSessionData::class)->orderBy('total_duration', 'desc')->orderBy('date');
    }

    public function flightDepartureAirportRanking(): HasMany
    {
        return $this->hasMany(FlightDepartureAirportRanking::class)->orderBy('departures', 'desc');
    }

    public function flightDestinationAirportRanking(): HasMany
    {
        return $this->hasMany(FlightDestinationAirportRanking::class)->orderBy('arrivals', 'desc');
    }

    public function flightPairRanking(): HasMany
    {
        return $this->hasMany(FlightPairRanking::class)->orderBy('operations', 'desc');
    }

    public function flightAircraftRanking(): HasMany
    {
        return $this->hasMany(FlightAircraftRanking::class)->orderBy('operations', 'desc');
    }
}
