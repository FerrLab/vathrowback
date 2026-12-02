<?php

namespace App\Services\Stats;

use App\Models\Throwback;
use App\Services\AirportDirectory;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Reads a throwback's flights and ATC sessions and tidies them into a ThrowbackActivity:
 * codes normalised, times parsed, distances filled in.
 */
class ThrowbackActivityLoader
{
    public function __construct(private AirportDirectory $airports) {}

    public function load(Throwback $throwback): ThrowbackActivity
    {
        return new ThrowbackActivity($throwback->year, $this->flights($throwback), $this->sessions($throwback));
    }

    private function flights(Throwback $throwback): Collection
    {
        $rows = DB::table('flights')->where('throwback_id', $throwback->id)->get();

        $this->airports->preload($rows->pluck('departure')->merge($rows->pluck('destination')));

        return $rows->map(function ($row) {
            $dep = AirportDirectory::normalize($row->departure);
            $dest = AirportDirectory::normalize($row->destination);
            $at = $this->time($row->departed) ?? $this->time($row->logged_on);
            $origin = $this->airports->find($dep);

            return [
                'dep' => $dep,
                'dest' => $dest,
                'aircraft' => AirportDirectory::normalize($row->aircraft),
                'altitude' => $this->altitude($row->altitude),
                'callsign' => strtoupper((string) $row->callsign),
                'at' => $at,
                'seconds' => max(0, (int) $row->flight_time),
                'distance' => (int) $row->distance > 0 ? (int) $row->distance : $this->airports->distanceNm($dep, $dest),
                // Solar time at the departure airport: close enough to tell night from day.
                'local_hour' => $at ? (int) floor(fmod($at->hour + $at->minute / 60 + ($origin['lon'] ?? 0) / 15 + 24, 24)) : null,
            ];
        });
    }

    private function sessions(Throwback $throwback): Collection
    {
        return DB::table('atc_sessions')->where('throwback_id', $throwback->id)->get()->map(fn ($row) => [
            'callsign' => strtoupper((string) $row->callsign),
            'at' => $this->time($row->logged_on),
            'seconds' => max(0, (int) $row->duration),
        ]);
    }

    /**
     * Cruise altitude in feet. Flight plans carry "35000", "FL350" or "F350".
     */
    private function altitude(?string $value): ?int
    {
        $feet = (int) preg_replace('/\D/', '', (string) $value);

        if ($feet > 0 && $feet < 1000) {
            $feet *= 100;
        }

        return $feet >= 1000 && $feet <= 60000 ? $feet : null;
    }

    /**
     * Times are stored as ISO strings by the fetch jobs, and as Unix timestamps in older rows.
     */
    private function time(mixed $value): ?CarbonImmutable
    {
        if ($value === null || $value === '') {
            return null;
        }

        try {
            return is_numeric($value)
                ? CarbonImmutable::createFromTimestampUTC((int) $value)
                : CarbonImmutable::parse($value, 'UTC')->utc();
        } catch (\Throwable) {
            return null;
        }
    }
}
