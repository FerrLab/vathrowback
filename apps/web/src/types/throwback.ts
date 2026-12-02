/**
 * The throwback returned by GET /api/throwback/{cid}.
 *
 * `stats` mirrors apps/api/app/Services/ThrowbackStatsCalculator.php (VERSION 1).
 * Durations are in seconds, distances in nautical miles, altitudes in feet.
 */

export type ThrowbackStatus = 'created' | 'queued' | 'fetching' | 'building' | 'done';

export type ContinentCode = 'AF' | 'AN' | 'AS' | 'EU' | 'NA' | 'OC' | 'SA';
export type AircraftCategory = 'narrow' | 'wide' | 'regional' | 'ga' | 'other';
export type Facility = 'DEL' | 'GND' | 'TWR' | 'APP' | 'CTR';

export type ArchetypeKey =
  | 'tower_voice'
  | 'double_agent'
  | 'globetrotter'
  | 'long_haul_night_owl'
  | 'heavy_hauler'
  | 'air_bridge_regular'
  | 'pattern_rat'
  | 'night_owl'
  | 'dawn_patrol'
  | 'weekend_warrior'
  | 'type_collector'
  | 'daily_driver'
  | 'puddle_jumper'
  | 'line_captain'
  | 'sunday_flyer';

export interface AtcPosition {
  callsign: string;
  seconds: number;
  sessions: number;
}

export interface AtcStats {
  /** Number of different callsigns controlled. */
  positions: number;
  home: AtcPosition;
  top: AtcPosition[];
  /** Always the five rungs, in order: DEL, GND, TWR, APP (with DEP), CTR (with FSS). */
  ladder: { facility: Facility; seconds: number }[];
  longest_session: { callsign: string; seconds: number; date: string | null };
  /** `month` is 1 for January. */
  busiest_month: { month: number; seconds: number } | null;
}

export interface FleetType {
  icao: string;
  flights: number;
  seconds: number;
  /** Share of all flights, 0 to 1. */
  share: number;
}

export interface FleetStats {
  /** Number of different aircraft types flown. */
  types: number;
  /** Up to five types, most flown first. */
  top: FleetType[];
  /** Everything not in `top`. */
  rest: { types: number; flights: number };
  categories: { key: AircraftCategory; flights: number }[];
  highest_cruise: { altitude: number; aircraft: string | null } | null;
}

export interface AirportPoint {
  icao: string;
  lat: number;
  lon: number;
  /** Departures plus arrivals. */
  movements: number;
}

export interface AirportStats {
  home: { icao: string; name: string | null; city: string | null; movements: number } | null;
  departures: { icao: string; count: number }[];
  arrivals: { icao: string; count: number }[];
  /** Airports visited per continent, most first. */
  continents: { code: ContinentCode; airports: number }[];
  /** Coordinates of the airports visited (up to 250), busiest first. */
  points: AirportPoint[];
  /** Airports missing from last year's throwback. Null when there is no previous throwback. */
  first_time: {
    count: number;
    latest: { icao: string; name: string | null; city: string | null; date: string } | null;
  } | null;
}

export interface RouteLeg {
  departure: string;
  destination: string;
  distance_nm: number;
  seconds: number;
  aircraft: string | null;
}

export interface RouteStats {
  /** Number of different routes (A to B and B to A count separately). */
  count: number;
  top: {
    departure: string;
    destination: string;
    count: number;
    distance_nm: number;
    avg_seconds: number;
    departure_name: string | null;
    destination_name: string | null;
    share: number;
  } | null;
  longest: RouteLeg | null;
  shortest: RouteLeg | null;
  /** Up to 40 routes, most flown first. Coordinates are in `airports.points`. */
  network: { departure: string; destination: string; count: number }[];
}

export interface RhythmStats {
  /** Flights plus ATC sessions for each day of the year (365 or 366 entries). */
  days: number[];
  /** Flights for each month, January first. */
  months: number[];
  active_days: number;
  longest_streak: number;
  /** 0 is Sunday, 6 is Saturday. */
  favourite_weekday: number | null;
  /** Hour of the day in UTC, 0 to 23. */
  peak_hour: number | null;
  /** 1 is January. */
  peak_month: number | null;
}

export interface ThrowbackStats {
  version: number;
  totals: {
    online_seconds: number;
    flights: number;
    airborne_seconds: number;
    atc_seconds: number;
    atc_sessions: number;
    distance_nm: number;
    /** Distance divided by the Earth's circumference at the equator. */
    earth_laps: number;
    airports: number;
    countries: number;
    continents: number;
    active_days: number;
  };
  /** Null when the member never controlled. */
  atc: AtcStats | null;
  fleet: FleetStats;
  airports: AirportStats;
  routes: RouteStats;
  rhythm: RhythmStats;
  /** Most used three-letter callsign prefix, when used at least three times. */
  airline: { code: string; flights: number } | null;
  archetype: {
    key: ArchetypeKey;
    /** Share of flights that departed at night (local solar time), 0 to 1. */
    night_share: number;
    avg_leg_nm: number;
    hub: string | null;
  };
  /** Last year's totals, when the member has a throwback for it. */
  previous: { year: number; online_seconds: number; flights: number; airports: number } | null;
}

export interface ThrowbackData {
  id: number;
  cid: string;
  year: number;
  status: ThrowbackStatus;
  batch_progress?: number;
  stats: ThrowbackStats | null;
  /** Rank by time online among this year's throwbacks. `of` is how many were ranked. */
  percentile: { top_percent: number; of: number } | null;
}
