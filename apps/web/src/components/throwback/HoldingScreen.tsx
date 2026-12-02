import type { ThrowbackStatus } from '@/types/throwback';
import { PillButton } from './primitives';

export interface HoldingScreenProps {
  cid: string;
  /** Where the throwback is: created/queued (waiting), fetching (flights and ATC), building (rankings and stats). */
  status: Exclude<ThrowbackStatus, 'done'>;
  /** 0 to 100, progress of the fetch batch. */
  batchProgress: number;
  /** Position in the queue, while the status is created or queued. */
  queue: { position: number; total: number } | null;
  /** Aircraft type picked in the mini-game, or null. */
  guess: string | null;
  onGuess: (icao: string) => void;
  onBack: () => void;
}

export function HoldingScreen({ cid, status, batchProgress, onBack }: HoldingScreenProps) {
  return (
    <div className="tb-screen flex min-h-dvh flex-col items-center justify-center gap-3">
      <p className="font-mono">CID {cid} · {status} · {batchProgress}%</p>
      <PillButton variant="secondary" onClick={onBack}>Back</PillButton>
    </div>
  );
}
