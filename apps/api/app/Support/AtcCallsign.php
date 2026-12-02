<?php

namespace App\Support;

/**
 * Reads the facility out of an ATC callsign: "SBGR_TWR" is a tower, "SBWJ_1_APP" an approach.
 */
class AtcCallsign
{
    /** Callsign suffix → facility name. */
    public const FACILITIES = [
        'DEL' => 'Delivery',
        'GND' => 'Ground',
        'TWR' => 'Tower',
        'APP' => 'Approach',
        'DEP' => 'Departure',
        'CTR' => 'Center',
        'FSS' => 'Flight service',
    ];

    /**
     * The five rungs of the "ladder" on the ATC slide. Departure counts as approach and
     * flight service as center, since members work them as the same step.
     */
    public const LADDER = [
        'DEL' => 'DEL',
        'GND' => 'GND',
        'TWR' => 'TWR',
        'APP' => 'APP',
        'DEP' => 'APP',
        'CTR' => 'CTR',
        'FSS' => 'CTR',
    ];

    /**
     * The facility suffix ("TWR"), or null when the callsign has none we know (observers, ATIS).
     */
    public static function facility(?string $callsign): ?string
    {
        $suffix = strtoupper((string) substr((string) strrchr('_'.$callsign, '_'), 1));

        return isset(self::FACILITIES[$suffix]) ? $suffix : null;
    }

    /**
     * The ladder rung a callsign counts towards ("SBGR_DEP" → "APP"), or null.
     */
    public static function rung(?string $callsign): ?string
    {
        $facility = self::facility($callsign);

        return $facility ? self::LADDER[$facility] : null;
    }
}
