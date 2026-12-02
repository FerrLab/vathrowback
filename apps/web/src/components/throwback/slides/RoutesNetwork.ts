import type { AirportPoint, RouteStats } from '@/types/throwback';
import { airportIndex, routesToArcs, type MapArc, type MapPoint } from '../mapData';

/** viewBox of the "your network" map, as in the artboard. */
export const NETWORK_MAP = { width: 322, height: 140, padding: 24 };

const HIGHLIGHTED_ROUTES = 3;
const MAX_LABELS = 4;
/** WorldMap writes labels in 9px bold mono, starting 3 units right of the dot. */
const LABEL = { charWidth: 5.4, height: 10, offset: 3 };

/** Airports that can be drawn, by ICAO code. An airport without usable coordinates is left off the maps. */
export function locatedAirports(airports: AirportPoint[]): Map<string, AirportPoint> {
  return airportIndex(airports.filter((airport) => Number.isFinite(airport.lat) && Number.isFinite(airport.lon)));
}

/**
 * An invisible dot in the middle of the airports given, to go first in a WorldMap's points.
 * When airports are too close together to zoom in on, WorldMap centres the map on its first
 * point: with this one the whole group sits in the middle rather than a single airport.
 */
export function centreAnchor(airports: { lat: number; lon: number }[]): MapPoint {
  const lats = airports.map((airport) => airport.lat);
  const lons = airports.map((airport) => airport.lon);
  return { lat: (Math.min(...lats) + Math.max(...lats)) / 2, lon: (Math.min(...lons) + Math.max(...lons)) / 2, size: 0 };
}

export interface NetworkMap {
  arcs: MapArc[];
  points: MapPoint[];
}

interface Dot {
  airport: AirportPoint;
  size: number;
  highlight: boolean;
}

/**
 * Arcs and dots for the route network: the three most flown routes in green,
 * the busiest airport as the hub, and a few airports named.
 * `airports` must be sorted busiest first (as `stats.airports.points` is).
 */
export function buildNetworkMap(network: RouteStats['network'], airports: AirportPoint[]): NetworkMap {
  const at = locatedAirports(airports);
  const drawable = network.filter((route) => route.departure !== route.destination && at.has(route.departure) && at.has(route.destination));
  if (drawable.length === 0) return { arcs: [], points: [] };

  // WorldMap paints in order: the most flown routes go last so they stay on top.
  const arcs = routesToArcs([...drawable].reverse(), airports, (_, index) => index >= drawable.length - HIGHLIGHTED_ROUTES);

  const onNetwork = new Set(drawable.flatMap((route) => [route.departure, route.destination]));
  const onTopRoutes = new Set(drawable.slice(0, HIGHLIGHTED_ROUTES).flatMap((route) => [route.departure, route.destination]));
  const dots: Dot[] = airports
    .filter((airport) => onNetwork.has(airport.icao))
    .map((airport, index) => ({ airport, size: index === 0 ? 3.2 : onTopRoutes.has(airport.icao) ? 2.2 : 1.6, highlight: index === 0 }));

  const labelled = pickLabels(dots);
  // Drawn in order too: the hub goes last, on top of the airports around it.
  const points = dots
    .map(({ airport, size, highlight }): MapPoint => ({ lat: airport.lat, lon: airport.lon, size, highlight, label: labelled.has(airport.icao) ? airport.icao : undefined }))
    .reverse();

  return { arcs, points: [centreAnchor(points), ...points] };
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const mercatorY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + toRadians(Math.max(-85, Math.min(85, lat))) / 2));

/**
 * Picks the busiest airports whose names fit on the map without overlapping.
 * WorldMap always writes a label to the right of its dot, so positions are
 * estimated here with the same Mercator fit it uses.
 */
function pickLabels(dots: Dot[]): Set<string> {
  const { width, height, padding } = NETWORK_MAP;
  const xs = dots.map((dot) => toRadians(dot.airport.lon));
  const ys = dots.map((dot) => mercatorY(dot.airport.lat));
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min((width - 2 * padding) / Math.max(maxX - minX, 1e-6), (height - 2 * padding) / Math.max(maxY - minY, 1e-6), width * 4);

  const boxes: { left: number; right: number; top: number; bottom: number }[] = [];
  const labelled = new Set<string>();

  dots.forEach((dot, index) => {
    if (labelled.size >= MAX_LABELS) return;

    const left = width / 2 + (xs[index] - (minX + maxX) / 2) * scale + dot.size + LABEL.offset;
    const top = height / 2 - (ys[index] - (minY + maxY) / 2) * scale - 6;
    const box = { left, right: left + dot.airport.icao.length * LABEL.charWidth, top, bottom: top + LABEL.height };

    const clipped = box.right > width - 2;
    const collides = boxes.some((other) => box.left < other.right + 4 && box.right > other.left - 4 && box.top < other.bottom + 2 && box.bottom > other.top - 2);
    if (clipped || collides) return;

    boxes.push(box);
    labelled.add(dot.airport.icao);
  });

  return labelled;
}
