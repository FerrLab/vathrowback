import type { ComponentType } from 'react';
import type { ArchetypeKey } from '@/types/throwback';
import { cn } from '@/lib/utils';
import { AirBridgeRegularArt, GlobetrotterArt, HeavyHaulerArt, LongHaulNightOwlArt, PatternRatArt, PuddleJumperArt, TypeCollectorArt } from './PersonaArtFlying';
import { DailyDriverArt, DawnPatrolArt, DoubleAgentArt, FreeSpiritArt, LineCaptainArt, NightOwlArt, SundayFlyerArt, TowerVoiceArt, WeekendWarriorArt } from './PersonaArtHabits';

/** One illustration per archetype of ArchetypeResolver (apps/api). */
const SCENES: Record<ArchetypeKey, ComponentType> = {
  tower_voice: TowerVoiceArt,
  double_agent: DoubleAgentArt,
  free_spirit: FreeSpiritArt,
  globetrotter: GlobetrotterArt,
  long_haul_night_owl: LongHaulNightOwlArt,
  heavy_hauler: HeavyHaulerArt,
  air_bridge_regular: AirBridgeRegularArt,
  pattern_rat: PatternRatArt,
  night_owl: NightOwlArt,
  dawn_patrol: DawnPatrolArt,
  weekend_warrior: WeekendWarriorArt,
  type_collector: TypeCollectorArt,
  daily_driver: DailyDriverArt,
  puddle_jumper: PuddleJumperArt,
  line_captain: LineCaptainArt,
  sunday_flyer: SundayFlyerArt,
};

/** The picture on the archetype card. Decorative: the card names the archetype in text. */
export function PersonaArt({ archetype, className }: { archetype: ArchetypeKey; className?: string }) {
  // An archetype added to the API before this app knows it gets the default one's picture.
  const Scene = SCENES[archetype] ?? SCENES.line_captain;

  return (
    <div className={cn('overflow-hidden rounded-[14px] bg-[radial-gradient(circle_at_70%_30%,var(--color-tb-indigo),var(--color-tb-navy)_75%)]', className)}>
      <svg viewBox="0 0 272 150" aria-hidden="true" className="block h-auto w-full">
        <Scene />
      </svg>
    </div>
  );
}
