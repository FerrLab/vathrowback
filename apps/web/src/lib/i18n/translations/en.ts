import { entry } from '../slices/entry';
import { slides } from '../slices/slides';
import { share } from '../slices/share';

/**
 * English texts. Portuguese (pt.ts) must have the same keys.
 *
 * - `common` and `archetypes` live here.
 * - `entry` (landing, holding screen, intro), `slides` (the eight slides) and `share`
 *   (share studio and image cards) each have their own file in ../slices.
 *
 * Sentences with {placeholders} are filled with fill() from '@/lib/format'.
 */
export const en = {
  common: {
    brand: 'Recap',
    vatsim: 'VATSIM',
    cid: 'CID {cid}',
    site: 'vatrecap.ferrlab.com',
    back: 'Back',
    close: 'Close replay',
    mute: 'Mute sound',
    unmute: 'Unmute sound',
    share: 'Share',
    previousSlide: 'Previous slide',
    nextSlide: 'Next slide',
    slideOf: '{current} / {total}',
    next: 'Next: {slide}',
    lastSlide: 'Last slide',
    keyboardHint: 'Arrow keys, space or click to move',
    slideNavigation: 'Slide navigation',
    language: 'Language',
    hours: 'hours',
    hoursShort: 'h',
    flights: 'flights',
    nm: 'nm',
    /**
     * The site footer: data credits, disclaimers and the links to the legal pages.
     * {statsim}, {ourairports} and {ferrlab} become links. The terms of service repeat
     * the first three lines (lib/legal/terms.ts): keep them in step.
     */
    footer: {
      data: 'Flight and ATC data provided by {statsim}. Airport data provided by {ourairports}.',
      flightPlans: 'StatSim only records flights that have a flight plan, so flights flown without one are not counted.',
      independent: 'Recap is an independent project by {ferrlab}. It is not affiliated with or endorsed by VATSIM.',
      legal: 'Legal',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      home: 'Back to Recap',
      effective: 'In effect since {date}',
    },
    /** Eyebrow shown in the replay header for each slide. */
    slideTitles: {
      numbers: 'The big picture',
      tower: 'On frequency',
      fleet: 'Your fleet',
      airports: 'Your airports',
      routes: 'Your routes',
      rhythm: 'Your rhythm',
      persona: 'Your archetype',
      summary: 'Your logbook',
    },
    /** Used after "Next:" in the slide navigation. */
    slideNext: {
      numbers: 'the big picture',
      tower: 'on frequency',
      fleet: 'your fleet',
      airports: 'your airports',
      routes: 'your routes',
      rhythm: 'your rhythm',
      persona: 'who you are up there',
      summary: 'your logbook',
    },
    continents: {
      AF: 'Africa',
      AN: 'Antarctica',
      AS: 'Asia',
      EU: 'Europe',
      NA: 'N. America',
      OC: 'Oceania',
      SA: 'South America',
    },
    aircraftCategories: {
      narrow: 'Narrow-body',
      wide: 'Wide-body',
      regional: 'Regional',
      ga: 'GA and bizjets',
      other: 'Other',
    },
    errors: {
      invalidCid: 'A CID is a number with up to 7 digits.',
      createFailed: "We couldn't start your recap. Try again in a moment.",
      fetchFailed: "We couldn't reach the server. Check your connection and try again.",
      timeout: 'This is taking longer than usual. Enter your CID again later and you will pick up where you left off.',
    },
  },

  /**
   * Pilot archetypes: one per key of ArchetypeResolver (apps/api).
   * `name` follows "you are" and has its article; `short` fits on a share card.
   */
  archetypes: {
    tower_voice: {
      name: 'The Voice of the Tower',
      short: 'Voice of the Tower',
      blurb: 'More time giving clearances than receiving them. Half the pilots on this network have read back to you.',
    },
    double_agent: {
      name: 'The Double Agent',
      short: 'Double Agent',
      blurb: 'Headset on both sides of the frequency. You know exactly what the controller is about to say, because some days it is you.',
    },
    globetrotter: {
      name: 'The Globetrotter',
      short: 'Globetrotter',
      blurb: 'Your logbook reads like a departures board. Customs officers on four continents know your callsign.',
    },
    long_haul_night_owl: {
      name: 'The Long-Haul Night Owl',
      short: 'Long-Haul Night Owl',
      blurb: 'Pushes back after dark, cruises while everyone sleeps, still makes the 0600Z arrival.',
    },
    heavy_hauler: {
      name: 'The Heavy Hauler',
      short: 'Heavy Hauler',
      blurb: 'If it has fewer than two aisles, it is a taxi. You say "heavy" on every call and mean it.',
    },
    air_bridge_regular: {
      name: 'The Air Bridge Regular',
      short: 'Air Bridge Regular',
      blurb: 'One route, flown until the charts are memorised. Ground crews at both ends wave when you taxi in.',
    },
    pattern_rat: {
      name: 'The Pattern Rat',
      short: 'Pattern Rat',
      blurb: 'Low, slow and happy. Why cruise at FL380 when the view is better at 3,000 feet?',
    },
    night_owl: {
      name: 'The Night Owl',
      short: 'Night Owl',
      blurb: 'Runway lights are your natural habitat. You have seen more sunrises from the flight deck than from your bed.',
    },
    dawn_patrol: {
      name: 'The Dawn Patrol',
      short: 'Dawn Patrol',
      blurb: 'First wave out, coffee in hand, before the frequency gets busy. The early slot is always yours.',
    },
    weekend_warrior: {
      name: 'The Weekend Warrior',
      short: 'Weekend Warrior',
      blurb: 'Monday to Friday belongs to real life. Saturday and Sunday belong to the network.',
    },
    type_collector: {
      name: 'The Type Collector',
      short: 'Type Collector',
      blurb: 'A new cockpit every week. Your type ratings would not fit on a single licence.',
    },
    daily_driver: {
      name: 'The Daily Driver',
      short: 'Daily Driver',
      blurb: 'Rain or shine, event or empty skies, you were there. The network is part of your routine.',
    },
    puddle_jumper: {
      name: 'The Puddle Jumper',
      short: 'Puddle Jumper',
      blurb: 'Short hops, quick turnarounds, top of climb already the top of descent. No time for the cruise checklist.',
    },
    line_captain: {
      name: 'The Line Captain',
      short: 'Line Captain',
      blurb: 'By the book, on schedule, block to block. The steady hands every airline wants on the roster.',
    },
    sunday_flyer: {
      name: 'The Sunday Flyer',
      short: 'Sunday Flyer',
      blurb: 'You fly when the mood strikes, and every flight is an occasion. Quality over quantity.',
    },
  },

  entry: entry.en,
  slides: slides.en,
  share: share.en,
};

export type Translations = typeof en;
