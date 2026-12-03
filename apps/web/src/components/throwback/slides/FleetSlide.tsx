import { useCallback, useEffect, useState } from 'react';
import type { FleetStats } from '@/types/throwback';
import { useTranslation } from '@/lib/i18n';
import type { Translations } from '@/lib/i18n/translations/en';
import { fill, formatNumber } from '@/lib/format';
import { soundManager } from '@/lib/sounds';
import { SlideBody } from '../primitives';
import type { SlideProps } from './types';
import { FleetCategories, FleetCruise, FleetRunnersUp } from './FleetBreakdown';
import { FleetHangar, FleetReveal } from './FleetReveal';
import { RichText } from '../RichText';
import { HEADLINE, LEDE } from './slideText';

type FleetText = Translations['slides']['fleet'];

/** How the type guessed on the holding screen did against the real ranking. */
function guessVerdict(guessed: string | null, fleet: FleetStats, text: FleetText): string | null {
  if (!guessed) return null;

  const rank = fleet.top.findIndex((type) => type.icao.toUpperCase() === guessed) + 1;
  if (rank === 1) return text.guessRight;
  if (rank === 2) return fill(text.guessSecond, { type: guessed });
  if (rank > 2) return fill(text.guessRanked, { type: guessed, rank });
  // Without "more types", the top holds everything the member flew.
  if (fleet.rest.types > 0) return fill(text.guessOutside, { type: guessed, n: fleet.top.length });
  return fill(text.guessUnflown, { type: guessed });
}

/**
 * The recaps whose most flown type was revealed on this visit. The slide is built again each
 * time the member comes back to it: without this it would be sealed again, and "next" would
 * ask for the reveal on every pass.
 */
const revealedRecaps = new Set<string>();

/**
 * Slide 3, "your fleet": the most flown type behind a tap. The tap also brings the rest of the
 * hangar into focus. Pressing "next" before the tap does the reveal instead of leaving.
 */
export function FleetSlide({ data, stats, guess, setNextStep }: SlideProps) {
  const { t, language } = useTranslation();
  const text = t.slides.fleet;
  const recap = `${data.cid}:${data.year}`;
  const [revealed, setRevealed] = useState(() => revealedRecaps.has(recap));
  const { fleet } = stats;
  const top = fleet.top[0];

  const reveal = useCallback(() => {
    // The chime itself does not know about the mute button.
    if (!soundManager.getMuted()) soundManager.playSuccess();
    revealedRecaps.add(recap);
    setRevealed(true);
  }, [recap]);

  // Whoever presses "next" without tapping the card gets the reveal first, and moves on with
  // the press after it. Nobody leaves the slide without having seen the answer.
  const waiting = Boolean(top) && !revealed;
  useEffect(() => {
    if (!waiting) return;

    setNextStep(reveal);
    return () => setNextStep(null);
  }, [waiting, reveal, setNextStep]);

  if (!top) return null;

  const guessed = guess?.trim().toUpperCase() || null;
  // `types` counts every type flown; never show fewer than the list proves.
  const types = Math.max(fleet.types, fleet.top.length);

  return (
    <SlideBody
      className="[&>div]:min-w-0"
      lead={
        <>
          <h1 className={HEADLINE}>{types > 1 ? <RichText text={text.headline} values={{ n: formatNumber(types, language) }} /> : <RichText text={text.headlineOne} />}</h1>
          <p className={LEDE}>{guessed ? <RichText text={text.guessed} values={{ type: guessed }} /> : revealed ? text.noGuessRevealed : text.noGuess}</p>
        </>
      }
    >
      {/* These sections are not cards, so they get a little more air than SlideBody gives. */}
      <div className="flex flex-col gap-3.5 lg:gap-4">
        <FleetReveal top={top} verdict={guessVerdict(guessed, fleet, text)} revealed={revealed} onReveal={reveal} />
        <FleetHangar sealed={!revealed} onReveal={reveal}>
          <FleetRunnersUp fleet={fleet} />
          <FleetCategories categories={fleet.categories} />
          <FleetCruise cruise={fleet.highest_cruise} />
        </FleetHangar>
      </div>
    </SlideBody>
  );
}
