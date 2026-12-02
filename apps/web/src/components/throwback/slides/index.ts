import type { ComponentType } from 'react';
import type { ThrowbackStats } from '@/types/throwback';
import type { SlideId, SlideProps } from './types';
import { NumbersSlide } from './NumbersSlide';
import { TowerSlide } from './TowerSlide';
import { FleetSlide } from './FleetSlide';
import { AirportsSlide } from './AirportsSlide';
import { RoutesSlide } from './RoutesSlide';
import { RhythmSlide } from './RhythmSlide';
import { PersonaSlide } from './PersonaSlide';
import { SummarySlide } from './SummarySlide';

export type { SlideId, SlideProps } from './types';

interface SlideDefinition {
  id: SlideId;
  component: ComponentType<SlideProps>;
  /** Ambient sound played while the slide is on screen (see lib/sounds.ts). */
  ambient: 'atc' | 'aircraft' | 'airport' | 'route' | 'summary';
  /** Slides without data are skipped: a pilot who never controlled gets no ATC slide. */
  available: (stats: ThrowbackStats) => boolean;
}

const SLIDES: SlideDefinition[] = [
  { id: 'numbers', component: NumbersSlide, ambient: 'summary', available: () => true },
  { id: 'tower', component: TowerSlide, ambient: 'atc', available: (stats) => stats.atc !== null },
  { id: 'fleet', component: FleetSlide, ambient: 'aircraft', available: (stats) => stats.fleet.top.length > 0 },
  { id: 'airports', component: AirportsSlide, ambient: 'airport', available: (stats) => stats.airports.home !== null },
  { id: 'routes', component: RoutesSlide, ambient: 'route', available: (stats) => stats.routes.top !== null },
  { id: 'rhythm', component: RhythmSlide, ambient: 'airport', available: (stats) => stats.rhythm.active_days > 0 },
  { id: 'persona', component: PersonaSlide, ambient: 'aircraft', available: () => true },
  { id: 'summary', component: SummarySlide, ambient: 'summary', available: () => true },
];

/** The slides to play for a throwback, in order. */
export const slidesFor = (stats: ThrowbackStats): SlideDefinition[] => SLIDES.filter((slide) => slide.available(stats));
