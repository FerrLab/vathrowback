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
  /**
   * Lets a slide take the next "next". While a step is set, the next press (the button, a
   * swipe, the arrow key or space) runs that step once and stays on the slide; the press
   * after it moves on. Pass null when nothing is waiting. For a slide that holds something
   * back until the member acts, so that pressing "next" does not skip it.
   */
  setNextStep: (step: (() => void) | null) => void;
}
