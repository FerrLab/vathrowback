import { useEffect, useRef, useState } from 'react';
import { fill, formatNumber } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { soundManager } from '@/lib/sounds';
import { BrandMark, PillButton, PlaneIcon } from './primitives';
import { ROLL_MS, Runway } from './entry/Runway';

export interface IntroScreenProps {
  cid: string;
  year: number;
  /** Number of slides in this member's replay (5 to 8). */
  slideCount: number;
  /** Start the replay at the first slide. Call it once the take-off animation has finished. */
  onStart: () => void;
}

type Phase = 'ready' | 'rolling' | 'airborne';

/** Time spent on a slide, used for the "about N minutes" chip. */
const SECONDS_PER_SLIDE = 15;
/** Pause between lift-off and the first slide. With the roll it adds up to 4s, when the intro sound lands its chord. */
const AIRBORNE_BEAT_MS = 600;
/** With reduced motion there is no roll to watch, so the wait is cut short. */
const REDUCED_MOTION_ROLL_MS = 1200;

const CHIP = 'tb-chip rounded-full px-3 py-1.5 text-[13px] font-medium text-tb-muted';

/**
 * "Cleared for takeoff": the last screen before the slides.
 * One tap starts the roll; the replay begins by itself once the aircraft is airborne.
 */
export function IntroScreen({ cid, year, slideCount, onStart }: IntroScreenProps) {
  const { t, language } = useTranslation();
  const copy = t.entry.intro;
  const [phase, setPhase] = useState<Phase>('ready');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const takeOff = () => {
    if (phase !== 'ready') return;

    soundManager.playEpicIntro();
    setPhase('rolling');

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = window.setTimeout(
      () => {
        setPhase('airborne');
        timer.current = window.setTimeout(onStart, AIRBORNE_BEAT_MS);
      },
      reducedMotion ? REDUCED_MOTION_ROLL_MS : ROLL_MS,
    );
  };

  // The edition gives the flight its callsign, runway and tower frequency: 2026 → RCP26, runway 26, 118.260.
  const yy = String(year % 100).padStart(2, '0');
  const radio = { callsign: `RCP${yy}`, runway: yy };
  const message = phase === 'ready' ? copy.atcReady : phase === 'rolling' ? copy.atcRolling : copy.atcAirborne;
  const minutes = Math.max(1, Math.round((slideCount * SECONDS_PER_SLIDE) / 60));

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-linear-to-b from-tb-navy via-tb-deep via-55% to-tb-navy text-white">
      <Runway number={yy} rolling={phase !== 'ready'} className="lg:origin-bottom lg:scale-125" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-tb-navy via-tb-navy/88 to-tb-navy/0" />

      {/* Spacing and headline follow the viewport height, so the button stays on screen while a mobile browser shows its toolbars. */}
      <div className="relative mx-auto flex w-full max-w-[560px] flex-1 flex-col gap-[clamp(14px,2.6dvh,22px)] px-[22px] py-[clamp(16px,2.85dvh,24px)]">
        <header className="flex h-11 shrink-0 items-center justify-between">
          <BrandMark className="h-9" />
          <span className="font-mono text-xs font-semibold text-tb-subtle">{fill(t.common.cid, { cid })}</span>
        </header>

        <div className="mt-[clamp(0px,2.1dvh,18px)] flex flex-col gap-2">
          <span className="tb-eyebrow text-tb-mint">{copy.eyebrow}</span>
          <h1 className="text-[clamp(32px,min(11.3vw,5.2dvh),44px)] font-extrabold leading-[1.02] tracking-[-0.03em] lg:text-[clamp(40px,6.2dvh,56px)]">
            {fill(copy.title, { year })} <span className="bg-linear-to-r from-tb-azure to-tb-green bg-clip-text text-transparent">{copy.titleAccent}</span>
          </h1>
        </div>

        {/* Glass card with an indigo tint. tb-glass sets its own background, hence the "!". */}
        <div className="tb-glass flex items-start gap-3 rounded-3xl bg-linear-155! from-tb-indigo/55 to-tb-navy/45 px-4 py-3.5">
          <div aria-hidden="true" className="flex h-8 shrink-0 items-center gap-[3px] pt-0.5">
            <span className="h-7 w-[3px] animate-tb-wave rounded-sm bg-tb-green" />
            <span className="h-7 w-[3px] animate-tb-wave rounded-sm bg-tb-green [animation-delay:150ms]" />
            <span className="h-7 w-[3px] animate-tb-wave rounded-sm bg-tb-green [animation-delay:300ms]" />
            <span className="h-7 w-[3px] animate-tb-wave rounded-sm bg-tb-green [animation-delay:450ms]" />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-mono text-xs font-semibold uppercase text-tb-mint">{fill(copy.tower, { frequency: `118.${yy}0` })}</span>
            <span aria-live="polite" className="text-base font-medium leading-[1.4]">
              <span key={phase} className="block animate-tb-fade">
                {fill(message, radio)}
              </span>
            </span>
          </div>
        </div>

        {slideCount > 0 && (
          <ul className="flex flex-wrap gap-2">
            <li className={CHIP}>{fill(slideCount === 1 ? copy.slidesOne : copy.slidesOther, { count: formatNumber(slideCount, language) })}</li>
            <li className={CHIP}>{fill(minutes === 1 ? copy.minutesOne : copy.minutesOther, { count: formatNumber(minutes, language) })}</li>
            <li className={CHIP}>{copy.sound}</li>
          </ul>
        )}

        {/* Room for the aircraft, which sits on the runway between the chips and the button. */}
        <div aria-hidden="true" className="min-h-[104px] flex-1 lg:min-h-[160px]" />

        <div className="flex flex-col items-center gap-2.5">
          {phase === 'ready' ? (
            <PillButton size="lg" fullWidth autoFocus onClick={takeOff}>
              {copy.start}
              <PlaneIcon />
            </PillButton>
          ) : (
            <div role="status" className="tb-chip flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full text-base font-semibold">
              <span aria-hidden="true" className="size-2 rounded-full bg-tb-green shadow-[0_0_10px_var(--color-tb-green)]" />
              {phase === 'rolling' ? copy.rolling : copy.airborne}
            </div>
          )}
          <span className="flex h-6 items-center text-xs font-medium text-tb-muted">
            <span className="lg:hidden">{copy.hintTouch}</span>
            <span className="hidden lg:inline">{t.common.keyboardHint}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
