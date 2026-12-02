import type { ThrowbackData, ThrowbackStats } from '@/types/throwback';

export type SlideId = 'numbers' | 'tower' | 'fleet' | 'airports' | 'routes' | 'rhythm' | 'persona' | 'summary';

/**
 * What every slide receives. A slide renders only its content: the replay shell
 * (ThrowbackViewer) draws the progress bar, the header and the navigation around it.
 */
export interface SlideProps {
  data: ThrowbackData;
  /** Same as data.stats, already checked to exist. */
  stats: ThrowbackStats;
  /** Aircraft type picked in the holding-screen game ("A20N"), or null when the member didn't play. */
  guess: string | null;
  /** Open the share studio. */
  onShare: () => void;
  /** Go back to the first slide. */
  onReplay: () => void;
  /** Leave the replay and ask for another CID. */
  onReset: () => void;
}
