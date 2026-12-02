import { useMemo } from 'react';
import type { AirportPoint, RouteStats } from '@/types/throwback';
import { useTranslation } from '@/lib/i18n';
import { fill, formatDuration, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { routesToArcs, type MapPoint } from '../mapData';
import { WorldMap } from '../WorldMap';
import { centreAnchor, locatedAirports } from './RoutesNetwork';

type TopRoute = NonNullable<RouteStats['top']>;

/**
 * viewBox of the map: a wide strip, as in the artboard. The padding leaves room for the ICAO
 * label that WorldMap writes to the right of the eastern airport.
 */
const MAP = { width: 300, height: 124, padding: 34 };

/**
 * Draws the route in after the card has risen. WorldMap paints a highlighted arc 2.2 wide,
 * which is what the selector matches; without a match the arc is simply static.
 */
const ARC_DRAW = `
@keyframes tb-routes-draw { from { stroke-dasharray: 0 480; } to { stroke-dasharray: 480 0; } }
.tb-routes-top path[stroke-width="2.2"] { animation: tb-routes-draw 2.4s linear 0.4s backwards; }
`;

/** "Santos Dumont Airport" → "Santos Dumont": the ICAO code above already says it is an airport. */
const shortName = (name: string | null) => name?.replace(/\s+(International\s+)?Airport$/i, '') || null;

interface RoutesTopCardProps {
  top: TopRoute;
  /** `stats.airports.points`: where the coordinates come from. */
  airports: AirportPoint[];
  className?: string;
}

/** The "#1 route" card: the two airports on a real map, how often, how far and how long. */
export function RoutesTopCard({ top, airports, className }: RoutesTopCardProps) {
  const { t, language } = useTranslation();
  const text = t.slides.routes;
  const { departure, destination } = top;
  // Circuits and training flights: the favourite "route" can start and end at the same airport.
  const isLocal = departure === destination;

  const map = useMemo(() => {
    const at = locatedAirports(airports);
    const dot = (airport: AirportPoint): MapPoint => ({ lat: airport.lat, lon: airport.lon, label: airport.icao, size: 3.5, highlight: true });
    const from = at.get(departure);
    const to = at.get(destination);
    if (!from || !to) return null;
    if (isLocal) return { points: [dot(from)], arcs: [] };
    return { points: [centreAnchor([from, to]), dot(from), dot(to)], arcs: routesToArcs([{ departure, destination }], airports, () => true) };
  }, [airports, departure, destination, isLocal]);

  const departureName = shortName(top.departure_name);
  const destinationName = shortName(top.destination_name);
  const hasNames = Boolean(departureName || (!isLocal && destinationName));
  const percent = Math.round(top.share * 100);

  const facts = [
    isLocal ? text.local : null,
    !isLocal && top.distance_nm > 0 ? `${formatNumber(top.distance_nm, language)} ${t.common.nm}` : null,
    top.avg_seconds > 0 ? fill(text.average, { time: formatDuration(top.avg_seconds) }) : null,
    percent > 0 ? fill(text.share, { percent }) : null,
  ].filter(Boolean);

  return (
    <section className={cn('tb-glass flex flex-col gap-1 rounded-[28px] px-4 pb-4 pt-3.5 lg:gap-2 lg:p-5', className)}>
      <style href="tb-routes-draw" precedence="medium">
        {ARC_DRAW}
      </style>
      <h2 className="tb-eyebrow text-[11px] leading-[1.2] text-tb-mint lg:text-xs">{text.topRoute}</h2>

      {map && (
        <WorldMap
          fit="points"
          points={map.points}
          arcs={map.arcs}
          width={MAP.width}
          height={MAP.height}
          padding={MAP.padding}
          label={isLocal ? fill(text.localMap, { airport: departure }) : fill(text.topMap, { from: departure, to: destination })}
          className="tb-routes-top block h-auto w-full [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)] lg:mx-auto lg:max-w-[460px]"
        />
      )}

      <div className="flex items-end justify-between gap-3">
        <Endpoint code={departure} name={hasNames ? departureName : undefined} />
        <span className="shrink-0 pb-0.5 font-mono text-[26px] font-extrabold leading-none text-tb-mint lg:text-[32px]">{fill(text.times, { n: formatNumber(top.count, language) })}</span>
        {!isLocal && <Endpoint code={destination} name={hasNames ? destinationName : undefined} alignEnd />}
      </div>

      {facts.length > 0 && <p className="mt-1.5 text-center text-[13px] font-medium leading-[1.3] text-tb-muted lg:text-[15px]">{facts.join(' · ')}</p>}
    </section>
  );
}

/** An ICAO code with the airport name under it. `name` undefined: no name line at all; null: an empty line of the same height, to keep both codes level. */
function Endpoint({ code, name, alignEnd }: { code: string; name: string | null | undefined; alignEnd?: boolean }) {
  return (
    <div className={cn('flex min-w-0 flex-1 flex-col', alignEnd && 'items-end text-right')}>
      <span className="font-mono text-[30px] font-extrabold leading-none lg:text-4xl">{code}</span>
      {name !== undefined && <span className="min-h-4 max-w-full truncate text-xs font-medium text-tb-muted lg:min-h-5 lg:text-sm">{name}</span>}
    </div>
  );
}
