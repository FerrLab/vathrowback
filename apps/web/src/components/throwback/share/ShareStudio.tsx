import type { ThrowbackData, ThrowbackStats } from '@/types/throwback';
import { PillButton } from '../primitives';

export interface ShareStudioProps {
  data: ThrowbackData;
  stats: ThrowbackStats;
  /** Return to the replay. */
  onBack: () => void;
}

export function ShareStudio({ onBack }: ShareStudioProps) {
  return (
    <div className="tb-screen flex min-h-dvh items-center justify-center">
      <PillButton variant="secondary" onClick={onBack}>Back</PillButton>
    </div>
  );
}
