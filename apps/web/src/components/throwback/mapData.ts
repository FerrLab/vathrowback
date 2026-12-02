import type { AirportPoint } from '@/types/throwback';

/**
 * What the WorldMap component draws, and helpers to build it from a recap:
 * points and arcs, the two colour themes, and lookups by ICAO code.
 */

export interface MapPoint {
  lat: number;
  lon: number;
  /** Shown next to the dot when set (keep it to a handful of points). */
  label?: string;
  /** Radius in viewBox units. Defaults to 2.5. */
  size?: number;
  /** Drawn in green with a halo instead of white. */
  highlight?: boolean;
}

export interface MapArc {
  from: { lat: number; lon: number };
  to: { lat: number; lon: number };
  /** Drawn thicker, in green. */
  highlight?: boolean;
}

export interface MapTheme {
  land: string;
  border: string;
  point: string;
  highlight: string;
  arc: string;
  label: string;
}

export const MAP_THEMES: Record<'dark' | 'light', MapTheme> = {
  dark: { land: 'rgba(79,163,222,.20)', border: 'rgba(127,196,238,.28)', point: '#FFFFFF', highlight: '#29B473', arc: '#7FC4EE', label: '#FFFFFF' },
  light: { land: '#DDE1F0', border: '#FFFFFF', point: '#2B3990', highlight: '#1F8F5C', arc: '#2483C5', label: '#0B1033' },
};

/** Look up airports by ICAO code: `const at = airportIndex(stats.airports.points); at.get('SBGR')`. */
export function airportIndex(points: AirportPoint[]): Map<string, AirportPoint> {
  return new Map(points.map((point) => [point.icao, point]));
}

/** Turn routes ("SBGR" to "LPPT") into arcs, skipping airports without coordinates. */
export function routesToArcs(routes: { departure: string; destination: string }[], points: AirportPoint[], highlight?: (route: { departure: string; destination: string }, index: number) => boolean): MapArc[] {
  const at = airportIndex(points);
  return routes.flatMap((route, index) => {
    const from = at.get(route.departure);
    const to = at.get(route.destination);
    return from && to && from.icao !== to.icao ? [{ from, to, highlight: highlight?.(route, index) }] : [];
  });
}
