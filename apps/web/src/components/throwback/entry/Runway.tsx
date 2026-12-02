import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';
import './entry.css';

/** How long the take-off roll lasts. The intro waits this long before it calls the aircraft airborne. */
export const ROLL_MS = 3400;

const ROLL_EASING = 'cubic-bezier(.55,0,.85,.55)';

/** Pairs of edge lights, 48px apart, from the threshold to the far end. The last three pairs are amber. */
const EDGE_LIGHTS = 16;
const AMBER_FROM = 13;
/** Red lights across the far end. */
const END_LIGHTS = 6;
/** Threshold stripes, with a gap on the centre line. */
const THRESHOLD_BARS = 7;

interface RunwayProps {
  /** Painted on the threshold: "26". */
  number: string;
  /** Start the take-off roll. Once true, keep it true: the aircraft does not come back. */
  rolling: boolean;
  className?: string;
}

/**
 * The runway seen from behind the aircraft, drawn in CSS 3D: a flat strip tilted away from the viewer.
 * Decoration only. Sizes are in pixels because the perspective depends on them.
 */
export function Runway({ number, rolling, className }: RunwayProps) {
  const roll = (keyframes: string): CSSProperties | undefined => (rolling ? { animation: `${keyframes} ${ROLL_MS}ms ${ROLL_EASING} both` } : undefined);

  return (
    <div aria-hidden="true" className={cn('pointer-events-none absolute inset-x-0 bottom-0 h-[430px] overflow-hidden perspective-[520px] perspective-origin-top', className)}>
      <div className="absolute -bottom-[60px] left-1/2 -ml-[115px] h-[760px] w-[230px] origin-bottom border-x-4 border-white bg-tb-runway transform-3d [transform:rotateX(64deg)]">
        {/* Centre line */}
        <div className="absolute bottom-[150px] left-1/2 top-0 -ml-[3px] w-1.5 bg-[repeating-linear-gradient(180deg,#fff_0_40px,transparent_40px_80px)]" />

        {/* Threshold and runway number */}
        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5 px-2.5">
          {Array.from({ length: THRESHOLD_BARS }, (_, bar) => (
            <span key={bar} className={cn('h-[60px] flex-1', bar !== (THRESHOLD_BARS - 1) / 2 && 'bg-white')} />
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-24 text-center text-[64px] font-extrabold leading-none tracking-[0.04em] text-white">{number}</div>

        {/* Edge lights come on one pair after the other, nearest first. */}
        {Array.from({ length: EDGE_LIGHTS }, (_, row) => {
          const style = { bottom: 14 + row * 48, animationDelay: `${(row * 0.07).toFixed(2)}s, ${(row * 0.12).toFixed(2)}s` };
          const tone = row >= AMBER_FROM ? 'amber' : undefined;
          return [
            <span key={`left-${row}`} data-tone={tone} className="tb-runway-light absolute -left-[15px] size-[9px]" style={style} />,
            <span key={`right-${row}`} data-tone={tone} className="tb-runway-light absolute -right-[15px] size-[9px]" style={style} />,
          ];
        })}
        {Array.from({ length: END_LIGHTS }, (_, light) => (
          <span key={light} data-tone="red" className="tb-runway-light absolute top-1.5 size-[9px]" style={{ left: 18 + light * 36 }} />
        ))}

        {/* The aircraft and its shadow, lying on the runway. */}
        <div
          className="absolute bottom-[214px] left-1/2 -ml-[46px] h-[70px] w-[92px] rounded-full bg-[radial-gradient(closest-side,rgba(0,0,0,.55),transparent)] opacity-55 [transform:translateZ(1px)]"
          style={roll('tb-takeoff-shadow')}
        />
        <div className="absolute bottom-[220px] left-1/2 -ml-12 size-24 transform-3d [transform:translateZ(2px)]" style={roll('tb-takeoff')}>
          <svg width="96" height="96" viewBox="0 0 96 96" className="absolute inset-0 drop-shadow-[0_0_6px_rgba(255,255,255,.35)]">
            <path d="M48 4 C51 4 53 9 53 16 L53 36 L92 58 L92 64 L53 54 L53 76 L64 84 L64 88 L48 85 L32 88 L32 84 L43 76 L43 54 L4 64 L4 58 L43 36 L43 16 C43 9 45 4 48 4 Z" fill="#fff" />
            {/* Engines, cockpit, then the navigation lights (red on the left wing, green on the right) and the tail strobe. */}
            <rect x="24" y="47" width="6" height="11" rx="3" className="fill-tb-muted" />
            <rect x="66" y="47" width="6" height="11" rx="3" className="fill-tb-muted" />
            <path d="M45 10 h6 v4 h-6 z" className="fill-tb-blue" />
            <circle cx="5" cy="61" r="2.6" fill="#FF5A5A" />
            <circle cx="91" cy="61" r="2.6" className="fill-tb-green" />
            <circle cx="48" cy="86" r="5" fill="#fff" className="animate-[tb-strobe_1.2s_linear_infinite]" />
          </svg>
        </div>
      </div>
    </div>
  );
}
