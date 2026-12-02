import { PillButton } from './primitives';

export interface IntroScreenProps {
  cid: string;
  year: number;
  /** Number of slides in this member's replay (5 to 8). */
  slideCount: number;
  /** Start the replay at the first slide. Call it once the take-off animation has finished. */
  onStart: () => void;
}

export function IntroScreen({ onStart }: IntroScreenProps) {
  return (
    <div className="tb-screen flex min-h-dvh items-center justify-center">
      <PillButton size="lg" onClick={onStart}>Start the replay</PillButton>
    </div>
  );
}
