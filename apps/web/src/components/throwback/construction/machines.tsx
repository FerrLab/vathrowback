import type { CSSProperties, ReactNode } from 'react';
import './construction.css';

/** Construction yellow. The only colours of the scene that are not in the Recap palette. */
export const AMBER = '#FFC53D';
export const AMBER_DEEP = '#E09F1F';
const STEEL = '#C9D0F2';
const DARK = '#0B1033';

/** CSS variables read by construction.css. */
const vars = (values: Record<string, string>) => values as CSSProperties;

interface PlacedProps {
  /** Where the machine stands: the middle of its base, on the ground. */
  x: number;
  y: number;
  scale?: number;
  /** Mirror it, to face the other way. */
  flip?: boolean;
  opacity?: number;
}

const placement = ({ x, y, scale = 1, flip }: PlacedProps) => `translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`;

/** A zigzag between two parallel lines: the lattice of a crane's mast or jib. */
function lattice(length: number, step: number, draw: (along: number, side: 0 | 1) => string): string {
  const points: string[] = [];
  for (let along = 0, index = 0; along <= length; along += step, index++) {
    points.push(draw(along, (index % 2) as 0 | 1));
  }
  return points.join(' ');
}

interface TowerCraneProps extends PlacedProps {
  /** Height of the mast, from the ground to the jib. */
  height?: number;
  /** Length of the jib, the arm that carries the load. */
  jib?: number;
  /** How far the trolley travels along the jib. */
  travel?: number;
  /** Length of the cable with the load down, and how far the hoist lifts it. */
  cable?: number;
  raise?: number;
  /** Seconds for one trip there and back. */
  period?: number;
  /** Seconds to wait before the first trip, so two cranes do not move together. */
  delay?: number;
  /** What hangs from the hook. */
  children?: ReactNode;
}

/**
 * A tower crane. Its trolley runs along the jib, and the hoist lifts the load before each
 * trip and lowers it after.
 */
export function TowerCrane({ height = 170, jib = 190, travel = 110, cable = 78, raise = 44, period = 12, delay = 0, children, opacity, ...place }: TowerCraneProps) {
  const top = -height;
  const motion = vars({ '--wip-travel': `${travel}px`, '--wip-raise': `${raise}px`, '--wip-cable-up': String((cable - raise) / cable), '--wip-period': `${period}s`, '--wip-delay': `${delay}s` });

  return (
    <g transform={placement(place)} opacity={opacity} style={motion}>
      {/* Base and mast */}
      <rect x="-16" y="-6" width="32" height="6" rx="1.5" fill={STEEL} />
      <path d={`M-6 0 V${top} M6 0 V${top}`} stroke={AMBER} strokeWidth="2.4" fill="none" />
      <polyline points={lattice(height, 12, (along, side) => `${side ? 6 : -6},${-along}`)} stroke={AMBER} strokeWidth="1.2" fill="none" />

      {/* Jib and counter-jib, held from the top of the tower */}
      <path d={`M0 ${top - 34} L${jib - 14} ${top - 12} M0 ${top - 34} L-46 ${top - 12}`} stroke={STEEL} strokeWidth="1" fill="none" />
      <path d={`M-52 ${top - 12} H${jib} M-52 ${top - 5} H${jib - 6}`} stroke={AMBER} strokeWidth="2.2" fill="none" />
      <polyline points={lattice(jib - 8, 10, (along, side) => `${along},${side ? top - 5 : top - 12}`)} stroke={AMBER} strokeWidth="1" fill="none" />
      <path d={`M0 ${top - 12} V${top - 34}`} stroke={AMBER} strokeWidth="2.4" />
      <rect x="-54" y={top - 5} width="18" height="13" rx="1.5" fill={DARK} stroke={STEEL} strokeWidth="1" />

      {/* Operator's cab */}
      <rect x="6" y={top - 3} width="13" height="12" rx="2" fill={AMBER_DEEP} />
      <rect x="9" y={top} width="8" height="6" rx="1" className="fill-tb-sky" />

      <circle cx="0" cy={top - 36} r="2.6" fill="#FF5C6C" className="wip-beacon" />

      {/* Trolley, cable and load */}
      <g transform={`translate(40 ${top - 5})`}>
        <g className="wip-trolley">
          <rect x="-7" y="0" width="14" height="4" rx="1" fill={STEEL} />
          <g transform="translate(0 4)">
            <rect className="wip-cable" x="-0.6" y="0" width="1.2" height={cable} fill={STEEL} />
          </g>
          <g transform={`translate(0 ${4 + cable})`}>
            <g className="wip-load">
              <path d="M0 0 v4 a3.2 3.2 0 1 1 -3.2 3.2" stroke={STEEL} strokeWidth="1.4" fill="none" strokeLinecap="round" />
              {children && <g transform="translate(0 10)">{children}</g>}
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

interface ExcavatorProps extends PlacedProps {
  /** Seconds for one scoop. */
  period?: number;
  delay?: number;
}

/**
 * An excavator, digging to its left. The boom, the stick and the bucket each turn on their
 * own joint, like the real machine.
 */
export function Excavator({ period = 6, delay = 0, opacity, ...place }: ExcavatorProps) {
  const motion = vars({ '--wip-period': `${period}s`, '--wip-delay': `${delay}s` });

  return (
    <g transform={placement(place)} opacity={opacity} style={motion}>
      {/* Tracks */}
      <rect x="-36" y="-13" width="72" height="13" rx="6.5" fill={DARK} stroke={STEEL} strokeWidth="1.2" />
      {[-25, -8, 8, 25].map((wheel) => (
        <circle key={wheel} cx={wheel} cy="-6.5" r="3.4" className="fill-tb-indigo" stroke={STEEL} strokeWidth="0.8" />
      ))}
      <rect x="-9" y="-17" width="18" height="5" rx="1" fill={STEEL} />

      <g className="wip-idle">
        {/* Exhaust smoke */}
        <circle cx="22" cy="-50" r="3" fill={STEEL} className="wip-puff" />
        <circle cx="22" cy="-50" r="3" fill={STEEL} className="wip-puff" style={vars({ '--wip-delay': `${delay + 1.2}s` })} />

        {/* House: engine at the back, cab at the front */}
        <rect x="20" y="-48" width="3.5" height="10" rx="1" fill={DARK} stroke={STEEL} strokeWidth="0.8" />
        <path d="M-6 -17 H30 a4 4 0 0 0 4 -4 V-34 a6 6 0 0 0 -6 -6 H-6 Z" fill={AMBER_DEEP} />
        <path d="M-22 -17 H2 V-52 a4 4 0 0 0 -4 -4 H-14 a4 4 0 0 0 -3.6 2.3 L-22 -40 Z" fill={AMBER} />
        <path d="M-18.5 -40 L-14.8 -51.5 H-2.5 V-40 Z" className="fill-tb-sky" opacity="0.85" />
        <path d="M8 -33 H27 M8 -28 H27 M8 -23 H27" stroke={DARK} strokeWidth="1" opacity="0.35" strokeLinecap="round" />

        {/* The arm: each wrapper puts a joint at its own origin */}
        <g transform="translate(-16 -30)">
          <g className="wip-boom">
            <path d="M0 0 Q-8 -40 -44 -46" stroke={AMBER} strokeWidth="7" fill="none" strokeLinecap="round" />
            <path d="M-4 -12 L-30 -40" stroke={STEEL} strokeWidth="1.6" strokeLinecap="round" />
            <g transform="translate(-44 -46)">
              <g className="wip-stick">
                <path d="M0 0 L-20 46" stroke={AMBER_DEEP} strokeWidth="5.5" strokeLinecap="round" />
                <circle r="3.2" fill={DARK} stroke={STEEL} strokeWidth="1" />
                <g transform="translate(-20 46)">
                  <g className="wip-bucket">
                    <path d="M-8 -3 H7 L5 8 Q-3 15 -11 6 Z" fill={DARK} stroke={AMBER} strokeWidth="1.6" strokeLinejoin="round" />
                    <path d="M-11 6 l-2.5 3 M-7 9.5 l-1.5 3.5 M-2 11 l-0.5 3.6" stroke={STEEL} strokeWidth="1.3" strokeLinecap="round" />
                  </g>
                </g>
              </g>
            </g>
            <circle r="3.4" fill={DARK} stroke={STEEL} strokeWidth="1" />
          </g>
        </g>
      </g>
    </g>
  );
}

/** A traffic cone. */
export function Cone({ x, y, scale = 1 }: PlacedProps) {
  return (
    <g transform={placement({ x, y, scale })}>
      <path d="M-3.4 -15 H3.4 L7 0 H-7 Z" fill={AMBER_DEEP} />
      <path d="M-4.9 -9 H4.9 L5.9 -5 H-5.9 Z" fill="#fff" />
      <rect x="-9" y="-2" width="18" height="3" rx="1" fill={AMBER_DEEP} />
    </g>
  );
}
