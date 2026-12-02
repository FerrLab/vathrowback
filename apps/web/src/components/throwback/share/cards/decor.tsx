import { useId } from 'react';
import { cn } from '@/lib/utils';
import brazilDots from '@/assets/brand/vatbrz-pattern.svg';
import type { CardRoute } from '../cardModel';
import type { ShareFormatId } from '../formats';
import type { ShareTheme } from '../themes';

/*
 * Background drawings of the cards. Colours inside an <svg> are attributes taken from the
 * theme object: classes and CSS variables are lost there when the card is exported.
 */

interface OrbitSpec {
  /** Width and height of the drawing; the dotted circle sits 20px inside. */
  size: number;
  /** Dot diameter and distance between dots. */
  dot: number;
  gap: number;
  opacity: number;
  /** One colour instead of the blue to green gradient. */
  plain?: boolean;
  /** Thin second circle inside the dotted one. */
  ring?: boolean;
  className: string;
}

/** The dotted orbit of the design, placed as on each artboard. The square card draws its own dial. */
const ORBITS: Record<ShareFormatId, OrbitSpec | null> = {
  story: { size: 760, dot: 9, gap: 26, opacity: 0.4, ring: true, className: '-right-[380px] -top-[250px]' },
  feed: { size: 520, dot: 8, gap: 22, opacity: 1, className: '-bottom-[230px] -right-[250px]' },
  square: null,
  landscape: { size: 600, dot: 8, gap: 24, opacity: 0.6, plain: true, className: '-bottom-[380px] -left-[320px]' },
  wide: { size: 640, dot: 8, gap: 22, opacity: 0.35, className: '-left-[260px] -top-[300px]' },
};

/** Division decoration: thin rings, sparkles and the dot map of Brazil. The boarding pass keeps the orbit. */
const DIVISION: Record<ShareFormatId, { rings?: string; sparkles?: string; map?: string } | null> = {
  story: { rings: '-right-[260px] -top-[200px]', sparkles: 'left-[350px] top-[120px]', map: 'left-[150px] top-[250px]' },
  feed: { rings: '-right-[300px] -top-[250px]', sparkles: 'left-[380px] top-[70px]', map: 'left-[150px] top-[215px]' },
  square: { sparkles: 'left-[404px] top-[96px]' },
  landscape: null,
  wide: { rings: '-right-[250px] -top-[330px]', sparkles: 'left-[300px] top-[24px]', map: 'left-[330px] top-[5px]' },
};

function Orbit({ spec, theme }: { spec: OrbitSpec; theme: ShareTheme }) {
  const gradientId = useId();
  const centre = spec.size / 2;
  const [from, to] = theme.art.orbit;

  return (
    <svg aria-hidden="true" width={spec.size} height={spec.size} viewBox={`0 0 ${spec.size} ${spec.size}`} className={cn('pointer-events-none absolute', spec.className)}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={spec.plain ? to : from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <circle cx={centre} cy={centre} r={centre - 20} fill="none" stroke={`url(#${gradientId})`} strokeWidth={spec.dot} strokeLinecap="round" strokeDasharray={`0 ${spec.gap}`} opacity={spec.opacity} />
      {spec.ring && <circle cx={centre} cy={centre} r={centre - 90} fill="none" stroke={theme.art.ring} strokeWidth="1.5" opacity="0.35" />}
    </svg>
  );
}

function Rings({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" width="640" height="640" viewBox="0 0 640 640" className={cn('pointer-events-none absolute', className)}>
      <g fill="none" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1.5">
        <circle cx="320" cy="320" r="319" />
        <circle cx="320" cy="320" r="239" />
        <circle cx="320" cy="320" r="159" />
      </g>
    </svg>
  );
}

const SPARKLE = 'M0 -12 C1 -4 4 -1 12 0 C4 1 1 4 0 12 C-1 4 -4 1 -12 0 C-4 -1 -1 -4 0 -12Z';
const SPARKLES = [
  { x: 80, y: 30, scale: 1.3 },
  { x: 120, y: 130, scale: 0.8 },
  { x: 30, y: 110, scale: 0.6 },
  { x: 102, y: 210, scale: 1 },
];

function Sparkles({ color, className }: { color: string; className: string }) {
  return (
    <svg aria-hidden="true" width="140" height="240" viewBox="0 0 140 240" className={cn('pointer-events-none absolute', className)}>
      <g fill={color}>
        {SPARKLES.map((sparkle) => (
          <path key={sparkle.x} transform={`translate(${sparkle.x} ${sparkle.y}) rotate(15) scale(${sparkle.scale})`} d={SPARKLE} />
        ))}
      </g>
    </svg>
  );
}

// The dot map is a plain latitude/longitude drawing of Brazil: 10px per degree, 420 x 440.
const MAP_WIDTH = 420;
const MAP_HEIGHT = 440;
const MAP_MARGIN = 8;

function toMap(point: { lat: number; lon: number } | null): { x: number; y: number } | null {
  if (!point) return null;
  const x = 750 + 10 * point.lon;
  const y = 60 - 10 * point.lat;
  const inside = x >= MAP_MARGIN && x <= MAP_WIDTH - MAP_MARGIN && y >= MAP_MARGIN && y <= MAP_HEIGHT - MAP_MARGIN;
  return inside ? { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 } : null;
}

/** Brazil in dots, with the member's top route drawn on it when both airports are on the map. */
function BrazilMap({ route, theme, className }: { route: CardRoute | null; theme: ShareTheme; className: string }) {
  const from = toMap(route?.from ?? null);
  const to = toMap(route?.to ?? null);
  const span = from && to ? Math.hypot(to.x - from.x, to.y - from.y) : 0;
  const lift = Math.max(18, span * 0.25);

  return (
    <div aria-hidden="true" className={cn('pointer-events-none absolute h-[440px] w-[420px]', className)}>
      <img src={brazilDots} alt="" className="absolute inset-0 size-full max-w-none" />
      {from && to && (
        <svg width={MAP_WIDTH} height={MAP_HEIGHT} viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="absolute inset-0">
          {span > 1 && (
            <path
              d={`M${from.x} ${from.y} Q ${(from.x + to.x) / 2} ${(from.y + to.y) / 2 - lift} ${to.x} ${to.y}`}
              fill="none"
              stroke={theme.art.routeFrom}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="0 7"
            />
          )}
          <circle cx={from.x} cy={from.y} r="5" fill={theme.art.routeFrom} />
          <circle cx={to.x} cy={to.y} r="5" fill={theme.art.routeTo} />
        </svg>
      )}
    </div>
  );
}

/** Everything behind a card's content. Put it first inside the CardFrame; content goes on top with `relative`. */
export function CardDecor({ format, theme, route = null }: { format: ShareFormatId; theme: ShareTheme; route?: CardRoute | null }) {
  const division = theme.brand === 'vatbrz' ? DIVISION[format] : null;

  if (division) {
    return (
      <>
        {division.rings && <Rings className={division.rings} />}
        {division.map && <BrazilMap route={route} theme={theme} className={division.map} />}
        {division.sparkles && <Sparkles color={theme.css.accent} className={division.sparkles} />}
      </>
    );
  }

  const orbit = ORBITS[format];
  return orbit ? <Orbit spec={orbit} theme={theme} /> : null;
}
