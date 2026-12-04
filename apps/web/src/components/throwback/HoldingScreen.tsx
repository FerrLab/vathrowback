import type { ThrowbackStatus } from '@/types/throwback';
import { fill, formatNumber } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { ChevronLeftIcon, OrbitRings, PillButton } from './primitives';
import { GuessGame } from './entry/GuessGame';
import { HoldingChecklist } from './entry/HoldingChecklist';
import { HOLD_FIX, HoldingRadar } from './entry/HoldingRadar';
import { Interpolate } from './RichText';
import { expectedClearance } from './entry/queue';
import { useNow } from './entry/useNow';
import { useQueuePace } from './entry/useQueuePace';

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

/**
 * Shown while the throwback is prepared: the aircraft holds over RECAP, the checklist
 * follows the status, and a mini-game passes the time.
 */
export function HoldingScreen({ cid, status, batchProgress, queue, guess, onGuess, onBack }: HoldingScreenProps) {
  const { t } = useTranslation();
  const copy = t.entry.holding;
  const waiting = status === 'created' || status === 'queued';
  // Outside the queue stages, or with a position that makes no sense, there is no number to show.
  const sequence = waiting && queue && queue.position > 0 ? queue : null;

  return (
    <div className="tb-screen lg:tb-screen-wide relative min-h-dvh overflow-hidden">
      <OrbitRings size={900} className="-left-[420px] -top-[360px] hidden lg:block" />

      <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-[18px] p-5 lg:justify-center lg:py-10">
        <header className="flex h-11 shrink-0 items-center justify-between">
          <PillButton variant="ghost" size="sm" onClick={onBack}>
            <ChevronLeftIcon size={18} />
            {t.common.back}
          </PillButton>
          <span className="font-mono text-xs font-semibold text-tb-subtle">{fill(t.common.cid, { cid })}</span>
        </header>

        <HoldingRadar className="self-center" />

        <div className="flex flex-col gap-1 text-center">
          <h1 className="text-[28px] font-extrabold leading-[1.1] tracking-[-0.02em]">{fill(copy.title, { fix: HOLD_FIX })}</h1>
          <p role="status" className="text-[15px] leading-[1.45] text-tb-muted">
            {sequence ? <SequenceLine position={sequence.position} /> : waiting ? copy.waiting : status === 'fetching' ? copy.fetching : copy.building}
          </p>
        </div>

        <HoldingChecklist status={status} batchProgress={batchProgress} queue={sequence} />
        <GuessGame guess={guess} onGuess={onGuess} />

        <p className="mt-auto text-center text-[13px] leading-normal text-tb-subtle lg:mt-0">{copy.safeToClose}</p>
      </div>
    </div>
  );
}

/**
 * "Number 12 in sequence · expect further clearance 1542Z". The time moves with the queue, the
 * clock and the pace at which the last recaps were delivered.
 */
function SequenceLine({ position }: { position: number }) {
  const { t, language } = useTranslation();
  const now = useNow(15_000);
  const secondsPerPosition = useQueuePace();
  const value = (text: string) => <strong className="font-mono text-white">{text}</strong>;

  return (
    <Interpolate
      text={t.entry.holding.sequence}
      values={{ position: value(formatNumber(position, language)), time: value(expectedClearance(position, now, secondsPerPosition)) }}
    />
  );
}
