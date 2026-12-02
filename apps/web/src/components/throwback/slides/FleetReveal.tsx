import type { FleetType } from '@/types/throwback';
import { useTranslation } from '@/lib/i18n';
import { fill, formatDuration, formatNumber } from '@/lib/format';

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
        <button
          type="button"
          onClick={onReveal}
          className="flex min-h-[172px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[28px] border-2 border-dashed border-tb-azure/60 bg-tb-blue/[.14] backdrop-blur-xl backdrop-saturate-[1.7] transition-colors duration-150 hover:bg-tb-blue/25"
        >
          <span aria-hidden="true" className="font-mono text-[64px] font-extrabold leading-none text-tb-azure">
            ????
          </span>
          <span className="text-[15px] font-bold">{text.reveal}</span>
        </button>
      )}
    </div>
  );
}
