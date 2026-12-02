import type { ThrowbackData } from '@/types/throwback';

/**
 * A complete throwback for one fictional pilot, the same one as in the design files.
 * Open the app with ?demo to replay it without the API: useful to see every slide with data.
 */
export const DEMO_CID = '1428735';

const MONTHS = [9, 11, 14, 12, 15, 18, 24, 19, 13, 17, 20, 14];

/** Deterministic activity for each day of 2026: busier in July and on Saturdays. */
function demoDays(): number[] {
  let seed = 1428735;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  return Array.from({ length: 365 }, (_, day) => {
    const month = Math.min(11, Math.floor(day / 30.5));
    const weekday = (day + 4) % 7; // 1 January 2026 is a Thursday.
    const weight = MONTHS[month] / 24 + (weekday === 6 ? 0.35 : weekday === 5 ? 0.15 : 0);
    const roll = random() * 1.35;
    if (roll < weight * 0.12) return 4;
    if (roll < weight * 0.24) return 3;
    if (roll < weight * 0.38) return 2;
    if (roll < weight * 0.55) return 1;
    return 0;
  });
}

export const demoThrowback: ThrowbackData = {
  id: 0,
  cid: DEMO_CID,
  year: 2026,
  status: 'done',
  batch_progress: 100,
  percentile: { top_percent: 6, of: 4210 },
  stats: {
    version: 1,
    totals: {
      online_seconds: 1716960,
      flights: 186,
      airborne_seconds: 1485360,
      atc_seconds: 231600,
      atc_sessions: 38,
      distance_nm: 98540,
      earth_laps: 4.6,
      airports: 47,
      countries: 14,
      continents: 4,
      active_days: 142,
    },
    atc: {
      positions: 7,
      home: { callsign: 'SBGR_TWR', seconds: 79800, sessions: 14 },
      top: [
        { callsign: 'SBGR_TWR', seconds: 79800, sessions: 14 },
        { callsign: 'SBRF_APP', seconds: 50400, sessions: 8 },
        { callsign: 'SBGR_GND', seconds: 43200, sessions: 7 },
        { callsign: 'SBGR_DEL', seconds: 21600, sessions: 3 },
        { callsign: 'SBSP_TWR', seconds: 21000, sessions: 4 },
      ],
      ladder: [
        { facility: 'DEL', seconds: 21600 },
        { facility: 'GND', seconds: 43200 },
        { facility: 'TWR', seconds: 100800 },
        { facility: 'APP', seconds: 50400 },
        { facility: 'CTR', seconds: 14400 },
      ],
      longest_session: { callsign: 'SBRF_APP', seconds: 15120, date: '2026-06-14' },
      busiest_month: { month: 10, seconds: 42000 },
    },
    fleet: {
      types: 9,
      top: [
        { icao: 'A20N', flights: 74, seconds: 508800, share: 0.4 },
        { icao: 'B738', flights: 41, seconds: 291600, share: 0.22 },
        { icao: 'E195', flights: 22, seconds: 118800, share: 0.12 },
        { icao: 'B77W', flights: 18, seconds: 468000, share: 0.1 },
        { icao: 'C172', flights: 14, seconds: 43200, share: 0.08 },
      ],
      rest: { types: 4, flights: 17 },
      categories: [
        { key: 'narrow', flights: 122 },
        { key: 'regional', flights: 25 },
        { key: 'wide', flights: 23 },
        { key: 'ga', flights: 16 },
      ],
      highest_cruise: { altitude: 43000, aircraft: 'B77W' },
    },
    airports: {
      home: { icao: 'SBGR', name: 'São Paulo/Guarulhos International Airport', city: 'São Paulo', movements: 74 },
      departures: [
        { icao: 'SBGR', count: 38 },
        { icao: 'SBRJ', count: 19 },
        { icao: 'SBRF', count: 12 },
        { icao: 'SBSP', count: 11 },
        { icao: 'LPPT', count: 6 },
      ],
      arrivals: [
        { icao: 'SBGR', count: 36 },
        { icao: 'SBRJ', count: 21 },
        { icao: 'SBSV', count: 11 },
        { icao: 'SBRF', count: 10 },
        { icao: 'LPPT', count: 6 },
      ],
      continents: [
        { code: 'SA', airports: 34 },
        { code: 'EU', airports: 7 },
        { code: 'NA', airports: 4 },
        { code: 'AS', airports: 2 },
      ],
      points: [
        { icao: 'SBGR', lat: -23.436, lon: -46.473, movements: 74 },
        { icao: 'SBRJ', lat: -22.91, lon: -43.163, movements: 40 },
        { icao: 'SBSP', lat: -23.626, lon: -46.656, movements: 25 },
        { icao: 'SBRF', lat: -8.126, lon: -34.923, movements: 22 },
        { icao: 'SBSV', lat: -12.909, lon: -38.322, movements: 18 },
        { icao: 'LPPT', lat: 38.781, lon: -9.136, movements: 12 },
        { icao: 'SBBR', lat: -15.871, lon: -47.919, movements: 11 },
        { icao: 'SBGL', lat: -22.81, lon: -43.251, movements: 10 },
        { icao: 'SBPA', lat: -29.994, lon: -51.171, movements: 9 },
        { icao: 'SBCT', lat: -25.528, lon: -49.176, movements: 8 },
        { icao: 'SBFZ', lat: -3.776, lon: -38.533, movements: 7 },
        { icao: 'SBEG', lat: -3.039, lon: -60.05, movements: 6 },
        { icao: 'SCEL', lat: -33.393, lon: -70.786, movements: 6 },
        { icao: 'SAEZ', lat: -34.822, lon: -58.536, movements: 6 },
        { icao: 'SKBO', lat: 4.702, lon: -74.147, movements: 4 },
        { icao: 'SPJC', lat: -12.022, lon: -77.114, movements: 4 },
        { icao: 'KMIA', lat: 25.793, lon: -80.291, movements: 4 },
        { icao: 'KJFK', lat: 40.64, lon: -73.779, movements: 4 },
        { icao: 'MMMX', lat: 19.436, lon: -99.072, movements: 2 },
        { icao: 'CYYZ', lat: 43.677, lon: -79.631, movements: 2 },
        { icao: 'LEMD', lat: 40.472, lon: -3.561, movements: 4 },
        { icao: 'LFPG', lat: 49.01, lon: 2.548, movements: 4 },
        { icao: 'EGLL', lat: 51.471, lon: -0.462, movements: 4 },
        { icao: 'EDDF', lat: 50.033, lon: 8.571, movements: 2 },
        { icao: 'LIRF', lat: 41.8, lon: 12.239, movements: 2 },
        { icao: 'LPMA', lat: 32.698, lon: -16.775, movements: 2 },
        { icao: 'OMDB', lat: 25.253, lon: 55.364, movements: 4 },
        { icao: 'OTHH', lat: 25.261, lon: 51.565, movements: 2 },
      ],
      first_time: { count: 21, latest: { icao: 'LPMA', name: 'Madeira International Airport', city: 'Funchal', date: '2026-11-09' } },
    },
    routes: {
      count: 63,
      top: {
        departure: 'SBSP',
        destination: 'SBRJ',
        count: 14,
        distance_nm: 196,
        avg_seconds: 3120,
        departure_name: 'Congonhas Airport',
        destination_name: 'Santos Dumont Airport',
        share: 0.08,
      },
      longest: { departure: 'SBGR', destination: 'OMDB', distance_nm: 6590, seconds: 50700, aircraft: 'B77W' },
      shortest: { departure: 'SBRJ', destination: 'SBGL', distance_nm: 11, seconds: 540, aircraft: 'C172' },
      network: [
        { departure: 'SBSP', destination: 'SBRJ', count: 14 },
        { departure: 'SBRJ', destination: 'SBSP', count: 11 },
        { departure: 'SBGR', destination: 'SBRF', count: 9 },
        { departure: 'SBRF', destination: 'SBGR', count: 8 },
        { departure: 'SBGR', destination: 'SBSV', count: 6 },
        { departure: 'SBGR', destination: 'LPPT', count: 5 },
        { departure: 'LPPT', destination: 'SBGR', count: 5 },
        { departure: 'SBGR', destination: 'SBBR', count: 5 },
        { departure: 'SBGR', destination: 'SBPA', count: 4 },
        { departure: 'SBGR', destination: 'SBCT', count: 4 },
        { departure: 'SBGR', destination: 'SBFZ', count: 3 },
        { departure: 'SBGR', destination: 'SBEG', count: 3 },
        { departure: 'SBGR', destination: 'SCEL', count: 3 },
        { departure: 'SBGR', destination: 'SAEZ', count: 3 },
        { departure: 'SBGR', destination: 'KMIA', count: 2 },
        { departure: 'SBGR', destination: 'KJFK', count: 2 },
        { departure: 'SBGR', destination: 'OMDB', count: 2 },
        { departure: 'SBGR', destination: 'LEMD', count: 2 },
        { departure: 'SBGR', destination: 'LFPG', count: 2 },
        { departure: 'SBGR', destination: 'EGLL', count: 2 },
        { departure: 'SBGR', destination: 'SKBO', count: 2 },
        { departure: 'SBGR', destination: 'SPJC', count: 2 },
        { departure: 'LPPT', destination: 'LPMA', count: 1 },
        { departure: 'SBRJ', destination: 'SBGL', count: 1 },
        { departure: 'KMIA', destination: 'MMMX', count: 1 },
        { departure: 'KJFK', destination: 'CYYZ', count: 1 },
        { departure: 'EGLL', destination: 'EDDF', count: 1 },
        { departure: 'LEMD', destination: 'LIRF', count: 1 },
        { departure: 'OMDB', destination: 'OTHH', count: 1 },
      ],
    },
    rhythm: {
      days: demoDays(),
      months: MONTHS,
      active_days: 142,
      longest_streak: 9,
      favourite_weekday: 6,
      peak_hour: 23,
      peak_month: 7,
    },
    airline: { code: 'TAM', flights: 61 },
    archetype: { key: 'long_haul_night_owl', night_share: 0.61, avg_leg_nm: 530, hub: 'SBGR' },
    previous: { year: 2025, online_seconds: 1242000, flights: 141, airports: 26 },
  },
};
