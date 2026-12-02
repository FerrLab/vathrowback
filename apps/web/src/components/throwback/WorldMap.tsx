import { useId, useMemo } from 'react';
import { geoMercator, geoNaturalEarth1, geoPath, type GeoProjection } from 'd3-geo';
import { feature } from 'topojson-client';
import type { FeatureCollection, MultiPoint } from 'geojson';
import atlas from 'world-atlas/countries-110m.json';
import { MAP_THEMES, type MapArc, type MapPoint, type MapTheme } from './mapData';

// Natural Earth 1:110m, as TopoJSON. Small enough to ship with the app.
const topology = atlas as { objects: { land: unknown; countries: unknown } };
const toFeatures = (object: unknown) => feature(topology as never, object as never) as unknown as FeatureCollection;
const LAND = toFeatures(topology.objects.land);
const COUNTRIES = toFeatures(topology.objects.countries);

interface WorldMapProps {
  points?: MapPoint[];
  arcs?: MapArc[];
  /** "world" shows the whole globe. "points" zooms to the points and arcs given. */
  fit?: 'world' | 'points';
  /** viewBox size. The SVG itself scales to its container. */
  width?: number;
  height?: number;
  /** Space kept around the points when fit is "points", in viewBox units. */
  padding?: number;
  theme?: MapTheme;
  className?: string;
  /** Describes the map for screen readers. Without it the map is decorative. */
  label?: string;
}

/**
 * A map drawn from real coordinates: land, optional great-circle arcs and airport dots.
 * Used for "where you landed", the route network and the #1 route.
 */
export function WorldMap({ points = [], arcs = [], fit = 'world', width = 354, height = 180, padding = 24, theme = MAP_THEMES.dark, className, label }: WorldMapProps) {
  const clipId = useId();

  const { path, projection } = useMemo(() => {
    const projection = buildProjection(fit, points, arcs, width, height, padding);
    return { projection, path: geoPath(projection) };
  }, [fit, points, arcs, width, height, padding]);

  const project = (lon: number, lat: number) => projection([lon, lat]);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} preserveAspectRatio="xMidYMid slice">
      <defs>
        <clipPath id={clipId}>
          <rect width={width} height={height} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <path d={path(LAND) ?? undefined} fill={theme.land} />
        <path d={path(COUNTRIES) ?? undefined} fill="none" stroke={theme.border} strokeWidth={0.4} />

        <g fill="none" strokeLinecap="round">
          {arcs.map((arc, index) => (
            <path
              key={index}
              d={path({ type: 'LineString', coordinates: [[arc.from.lon, arc.from.lat], [arc.to.lon, arc.to.lat]] }) ?? undefined}
              stroke={arc.highlight ? theme.highlight : theme.arc}
              strokeWidth={arc.highlight ? 2.2 : 1}
              strokeOpacity={arc.highlight ? 1 : 0.55}
            />
          ))}
        </g>

        {points.map((point, index) => {
          const position = project(point.lon, point.lat);
          if (!position) return null;
          const [x, y] = position;
          const radius = point.size ?? 2.5;
          return (
            <g key={index}>
              {point.highlight && <circle cx={x} cy={y} r={radius * 2.4} fill={theme.highlight} fillOpacity={0.3} />}
              <circle cx={x} cy={y} r={radius} fill={point.highlight ? theme.highlight : theme.point} />
              {point.label && (
                <text x={x + radius + 3} y={y + 3} fill={theme.label} fontFamily="var(--font-mono)" fontSize={9} fontWeight={700}>
                  {point.label}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function buildProjection(fit: 'world' | 'points', points: MapPoint[], arcs: MapArc[], width: number, height: number, padding: number): GeoProjection {
  const coordinates = [
    ...points.map((point) => [point.lon, point.lat]),
    ...arcs.flatMap((arc) => [[arc.from.lon, arc.from.lat], [arc.to.lon, arc.to.lat]]),
  ];

  if (fit === 'world' || coordinates.length === 0) {
    // Antarctica is cropped: nobody flies there and it wastes a quarter of the height.
    return geoNaturalEarth1().fitExtent([[0, 0], [width, height * 1.18]], { type: 'Sphere' });
  }

  const longitudes = coordinates.map(([lon]) => lon);
  const centre = (Math.min(...longitudes) + Math.max(...longitudes)) / 2;
  const target: MultiPoint = { type: 'MultiPoint', coordinates };
  const projection = geoMercator()
    .rotate([-centre, 0])
    .fitExtent([[padding, padding], [width - padding, height - padding]], target);

  // One airport, or two next to each other, would zoom in to street level.
  const maxScale = width * 4;
  if (!Number.isFinite(projection.scale()) || projection.scale() > maxScale) {
    const [lon, lat] = coordinates[0];
    projection.scale(maxScale).center([lon - centre, lat]).translate([width / 2, height / 2]);
  }

  return projection;
}
