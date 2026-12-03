import { useId } from 'react';
import { cn } from '@/lib/utils';
import { AMBER, Cone, Excavator, TowerCrane } from './machines';

/** The scene is drawn in a 560 x 300 box. The ground is the top of the runway. */
const GROUND = 246;
const TILE = { width: 40, height: 24 };

/** Stars, as [x, y, radius, seconds before the first twinkle]. */
const STARS: [number, number, number, number][] = [
  [28, 34, 1.3, 0],
  [96, 18, 1, 0.6],
  [236, 26, 1.2, 1.1],
  [322, 52, 0.9, 0.3],
  [404, 22, 1.3, 0.9],
  [468, 60, 1, 1.4],
  [530, 30, 1.2, 0.5],
];

interface TileProps {
  x: number;
  y: number;
  /** Heights of the three bars, or nothing for the empty place the next tile goes to. */
  bars?: [number, number, number];
  gradient: string;
}

/** One of the stat tiles of the recap: what the site is being built from. */
function Tile({ x, y, bars, gradient }: TileProps) {
  if (!bars) {
    return <rect x={x + 1} y={y + 1} width={TILE.width - 2} height={TILE.height - 2} rx="5" fill="none" strokeWidth="1.2" strokeDasharray="3 3" className="stroke-tb-mint" opacity="0.7" />;
  }

  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="1" y="1" width={TILE.width - 2} height={TILE.height - 2} rx="5" className="fill-tb-indigo" stroke="#fff" strokeOpacity="0.35" strokeWidth="1" />
      {bars.map((height, index) => (
        <rect key={index} x={8 + index * 9} y={TILE.height - 5 - height} width="6" height={height} rx="1.5" fill={`url(#${gradient})`} />
      ))}
    </g>
  );
}

/**
 * The picture of the "under construction" screen: two cranes and two excavators at work on
 * the runway, building the recap out of its stat tiles. Decoration only.
 *
 * The big crane picks a tile from the stack on the left and carries it to the gap in the wall.
 */
export function ConstructionScene({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const hazard = `wip-hazard-${id}`;
  const gradient = `wip-bars-${id}`;
  const ground = `wip-ground-${id}`;
  const edges = `wip-edges-${id}`;
  const row = (level: number) => GROUND - TILE.height * (level + 1);

  return (
    <svg viewBox="0 0 560 300" className={cn('h-auto w-full', className)} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={hazard} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="14" height="14" fill={AMBER} />
          <rect width="7" height="14" fill="#0B1033" />
        </pattern>
        <linearGradient id={gradient} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#4FA3DE" />
          <stop offset="1" stopColor="#29B473" />
        </linearGradient>
        {/* The runway fades out downwards and at both ends, so the picture has no hard border. */}
        <linearGradient id={ground} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B2258" />
          <stop offset="1" stopColor="#1B2258" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${edges}-fade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.1" stopColor="#fff" />
          <stop offset="0.9" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={edges}>
          <rect width="560" height="300" fill={`url(#${edges}-fade)`} />
        </mask>
      </defs>

      {/* Sky */}
      {STARS.map(([x, y, radius, delay]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={radius} fill="#fff" className="wip-beacon" style={{ animationDelay: `${delay}s`, animationDuration: '3.2s' }} />
      ))}
      <g className="wip-drift" fill="#fff" opacity="0.08">
        <ellipse cx="250" cy="74" rx="46" ry="11" />
        <ellipse cx="282" cy="64" rx="28" ry="10" />
      </g>
      <g className="wip-drift" fill="#fff" opacity="0.06" style={{ animationDuration: '34s', animationDirection: 'alternate-reverse' }}>
        <ellipse cx="440" cy="110" rx="52" ry="10" />
        <ellipse cx="410" cy="102" rx="26" ry="9" />
      </g>

      {/* Further away: a second crane and a second excavator */}
      <TowerCrane x={512} y={GROUND} scale={0.6} flip opacity={0.5} period={15} delay={-4} travel={96} cable={70} raise={40}>
        <rect x="-16" y="0" width="32" height="7" rx="1.5" fill={AMBER} />
      </TowerCrane>
      <Excavator x={62} y={GROUND} scale={0.62} flip opacity={0.55} period={7} delay={-2.5} />

      {/* The runway: the centreline is painted as far as the works have got */}
      <g mask={`url(#${edges})`}>
        <rect x="0" y={GROUND} width="560" height={300 - GROUND} fill={`url(#${ground})`} />
        <path d={`M0 ${GROUND} H560`} stroke="#fff" strokeOpacity="0.22" strokeWidth="1.5" />
        {[24, 96, 168, 240, 312].map((x) => (
          <rect key={x} x={x} y="276" width="44" height="5" rx="1" fill="#fff" opacity="0.85" />
        ))}
        {[384, 456, 528].map((x) => (
          <rect key={x} x={x} y="276" width="44" height="5" rx="1" fill="none" stroke="#fff" strokeOpacity="0.4" strokeDasharray="3 3" />
        ))}
      </g>

      {/* The stack the crane picks from, and the wall it builds */}
      <Tile x={170} y={row(0)} bars={[7, 11, 5]} gradient={gradient} />
      <Tile x={270} y={row(0)} bars={[5, 9, 12]} gradient={gradient} />
      <Tile x={310} y={row(0)} bars={[11, 6, 9]} gradient={gradient} />
      <Tile x={270} y={row(1)} bars={[8, 12, 7]} gradient={gradient} />
      <Tile x={310} y={row(1)} gradient={gradient} />

      <TowerCrane x={150} y={GROUND} height={172} jib={206} travel={140} cable={115} raise={66}>
        <Tile x={-TILE.width / 2} y={0} bars={[6, 10, 13]} gradient={gradient} />
      </TowerCrane>

      {/* The excavator and what it has dug so far */}
      <path d={`M366 ${GROUND} Q378 ${GROUND - 20} 392 ${GROUND - 15} Q406 ${GROUND - 24} 418 ${GROUND} Z`} className="fill-tb-indigo" stroke="#fff" strokeOpacity="0.25" />
      <Excavator x={470} y={GROUND} />

      {/* Foreground, on the runway */}
      <g transform="translate(92 256)">
        <path d="M6 0 V22 M46 0 V22" stroke="#C9D0F2" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="0" y="2" width="52" height="11" rx="2" fill={`url(#${hazard})`} stroke="#0B1033" strokeWidth="0.8" />
        <circle cx="6" cy="-3" r="3" fill={AMBER} className="wip-beacon" />
        <circle cx="46" cy="-3" r="3" fill={AMBER} className="wip-beacon" style={{ animationDelay: '0.7s' }} />
      </g>
      <Cone x={232} y={266} />
      <Cone x={254} y={272} scale={1.15} />
      <Cone x={420} y={268} />
      <Cone x={356} y={272} scale={1.1} />
    </svg>
  );
}
