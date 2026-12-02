import { cn } from '@/lib/utils';
import { PlaneIcon } from '../primitives';
import './entry.css';

/** The fix the aircraft holds over. A made-up five-letter waypoint, like the real ones. */
export const HOLD_FIX = 'RECAP';

/** The racetrack, in the 240x160 box inside the scope. The dotted line and the aircraft both use it. */
const HOLD_PATH = 'M70 40 H170 A40 40 0 0 1 170 120 H70 A40 40 0 0 1 70 40 Z';

/**
 * Radar scope with an aircraft flying the holding pattern. Decoration only.
 * The scope is drawn at 260px (the path is in pixels) and scaled down on short screens.
 */
export function HoldingRadar({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('size-[200px] shrink-0 [@media(min-height:800px)]:size-[260px]', className)}>
      <div className="relative flex size-[260px] origin-top-left scale-[0.769] items-center justify-center rounded-full border border-white/12 bg-radial from-tb-deep to-tb-navy to-70% [@media(min-height:800px)]:scale-100">
        <div className="absolute inset-[30px] rounded-full border border-white/8" />
        <div className="absolute inset-[70px] rounded-full border border-white/8" />
        <div className="absolute inset-0 animate-tb-sweep rounded-full bg-conic from-tb-green/35 to-tb-green/0 to-22%" />
        <div className="relative h-40 w-60">
          <svg width="240" height="160" viewBox="0 0 240 160" className="absolute inset-0">
            <path d={HOLD_PATH} fill="none" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" className="stroke-tb-azure" />
            <circle cx="70" cy="120" r="4" className="fill-tb-green" />
            <text x="58" y="146" className="fill-tb-mint font-mono text-[11px] font-semibold">
              {HOLD_FIX}
            </text>
          </svg>
          <div className="absolute left-0 top-0 size-[22px] animate-[tb-hold_9s_linear_infinite] text-white [offset-rotate:auto]" style={{ offsetPath: `path("${HOLD_PATH}")` }}>
            <PlaneIcon size={22} />
          </div>
        </div>
      </div>
    </div>
  );
}
