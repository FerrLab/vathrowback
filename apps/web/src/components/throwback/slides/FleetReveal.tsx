import type { ReactNode } from 'react';
import type { FleetType } from '@/types/throwback';
import { useTranslation } from '@/lib/i18n';
import { fill, formatDuration, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

interface FleetRevealProps {
  /** The most flown type. */
  top: FleetType;
  /** How the guess from the holding screen did ("So close! B738 is #2"), or null without a guess. */
  verdict: string | null;
  revealed: boolean;
  onReveal: () => void;
}

/** The most flown type, hidden behind a card until the member taps it. */
export function FleetReveal({ top, verdict, revealed, onReveal }: FleetRevealProps) {
  const { t, language } = useTranslation();
  const text = t.slides.fleet;

  const percent = Math.round(top.share * 100);
  const facts = [
    top.flights === 1 ? text.flight : fill(text.flights, { n: formatNumber(top.flights, language) }),
    top.seconds > 0 && formatDuration(top.seconds),
    percent >= 1 && fill(text.share, { percent }),
  ].filter(Boolean);

  return (
    // The live region is always there, so the answer is announced when it replaces the button.
    <div aria-live="polite" className="flex flex-col">
      {revealed ? (
        <div className="flex min-h-[172px] animate-tb-pop flex-col justify-between gap-2 rounded-[28px] bg-[linear-gradient(140deg,#1C6BA3_0%,#1A7F55_100%)] px-[18px] py-4 shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_16px_36px_rgba(3,6,30,.4)]">
          <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1.5">
            <span className="tb-eyebrow py-1 text-[11px]">{text.mostFlown}</span>
            {verdict && <span className="rounded-full bg-tb-navy px-2.5 py-1 text-xs font-bold">{verdict}</span>}
          </div>
          <span className="font-mono text-[clamp(3rem,18.5vw,4.5rem)] font-extrabold leading-[0.9] tracking-[-0.02em] wrap-anywhere">{top.icao}</span>
          <span className="text-[15px] font-bold">{facts.join(' · ')}</span>
        </div>
      ) : (
        // It has to look like something to press, and say so: a card that only sat there was
        // skipped. It shakes now and then until it is tapped, and holds still under the pointer.
        <button
          type="button"
          onClick={onReveal}
          className="group flex min-h-[172px] animate-tb-nudge cursor-pointer flex-col items-center justify-center gap-3 rounded-[28px] border-2 border-tb-azure/70 bg-[linear-gradient(140deg,rgba(28,107,163,.5)_0%,rgba(26,127,85,.36)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_16px_36px_rgba(3,6,30,.4)] backdrop-blur-xl backdrop-saturate-[1.7] transition-colors duration-150 hover:border-tb-sky hover:[animation-play-state:paused] focus-visible:[animation-play-state:paused]"
        >
          <span aria-hidden="true" className="font-mono text-[64px] font-extrabold leading-none text-tb-sky">
            ????
          </span>
          {/* White, because the green pill of a screen is its "next" button. */}
          <span className="rounded-full bg-white px-4 py-2 text-[15px] font-bold text-tb-navy shadow-[0_6px_18px_rgba(3,6,30,.35)] transition-transform duration-150 group-hover:scale-[1.04] group-active:scale-[0.98]">
            {text.reveal}
          </span>
        </button>
      )}
    </div>
  );
}

interface FleetHangarProps {
  /** Out of focus until the most flown type is revealed. */
  sealed: boolean;
  onReveal: () => void;
  children: ReactNode;
}

/**
 * The rest of the fleet. Until the reveal it is out of focus: there to be seen, not to be read,
 * so the tap is the way in. It keeps its place, so nothing jumps when the answer appears.
 */
export function FleetHangar({ sealed, onReveal, children }: FleetHangarProps) {
  return (
    // A tap on the blurred part reveals too: it is what people try. The card above is the
    // real button, for the keyboard and for screen readers.
    <div onClick={sealed ? onReveal : undefined} className={cn(sealed && 'cursor-pointer')}>
      <div
        inert={sealed}
        aria-hidden={sealed}
        className={cn(
          'flex flex-col gap-3.5 transition-[filter,opacity] delay-150 duration-700 ease-out lg:gap-4',
          sealed && 'pointer-events-none select-none opacity-45 blur-[10px]',
        )}
      >
        {children}
      </div>
    </div>
  );
}
