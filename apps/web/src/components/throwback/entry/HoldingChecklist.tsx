import type { ReactNode } from 'react';
import type { ThrowbackStatus } from '@/types/throwback';
import { cn } from '@/lib/utils';
import { fill, formatNumber } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { CheckIcon } from '../primitives';

type PendingStatus = Exclude<ThrowbackStatus, 'done'>;
type StepState = 'done' | 'active' | 'pending';

/** Which of the three steps each status is on: waiting in the queue, fetching, building. */
const CURRENT_STEP: Record<PendingStatus, number> = { created: 0, queued: 0, fetching: 1, building: 2 };

interface HoldingChecklistProps {
  status: PendingStatus;
  /** 0 to 100, progress of the fetch batch. */
  batchProgress: number;
  queue: { position: number; total: number } | null;
  className?: string;
}

/** The three steps between asking for a throwback and watching it. */
export function HoldingChecklist({ status, batchProgress, queue, className }: HoldingChecklistProps) {
  const { t, language } = useTranslation();
  const copy = t.entry.holding;
  const current = CURRENT_STEP[status];
  const stateOf = (step: number): StepState => (step < current ? 'done' : step === current ? 'active' : 'pending');
  const percent = Number.isFinite(batchProgress) ? Math.min(100, Math.max(0, Math.round(batchProgress))) : 0;

  return (
    <ol aria-label={copy.checklist} className={cn('tb-glass flex flex-col gap-3 rounded-3xl px-4 py-3.5', className)}>
      <Step state={stateOf(0)} label={current > 0 ? copy.queueStepDone : copy.queueStep}>
        <Detail>{queue ? fill(copy.queuePosition, { position: formatNumber(queue.position, language), total: formatNumber(Math.max(queue.total, queue.position), language) }) : copy.queueUnknown}</Detail>
      </Step>

      <Step state={stateOf(1)} label={current > 1 ? copy.fetchStepDone : copy.fetchStep}>
        <div role="progressbar" aria-label={copy.fetchStep} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-1.5 overflow-hidden rounded-full bg-white/12">
          <div className="tb-gradient h-full rounded-full transition-[width] duration-500" style={{ width: `${percent}%` }} />
        </div>
        <Detail>{fill(copy.fetchProgress, { percent })}</Detail>
      </Step>

      <Step state={stateOf(2)} label={copy.buildStep}>
        <Detail>{copy.buildDetail}</Detail>
      </Step>
    </ol>
  );
}

/** One row. The children (progress, detail line) are shown only while the step is the active one. */
function Step({ state, label, children }: { state: StepState; label: string; children: ReactNode }) {
  const { t } = useTranslation();
  const copy = t.entry.holding;
  const stateLabel = state === 'done' ? copy.stateDone : state === 'active' ? copy.stateActive : copy.statePending;

  return (
    <li aria-current={state === 'active' ? 'step' : undefined} className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className={cn(
          'flex size-[26px] shrink-0 items-center justify-center rounded-full',
          state === 'done' && 'bg-tb-green text-tb-navy',
          state === 'active' && 'border-2 border-tb-azure',
          state === 'pending' && 'border-2 border-white/24',
        )}
      >
        {state === 'done' && <CheckIcon size={16} />}
        {state === 'active' && <span className="size-2 animate-tb-blink rounded-full bg-tb-azure" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className={cn('text-[15px] leading-[26px]', state === 'active' && 'font-bold text-white', state === 'done' && 'font-medium text-tb-muted', state === 'pending' && 'font-medium text-tb-subtle')}>
          <span className="sr-only">{stateLabel}: </span>
          {label}
        </span>
        {state === 'active' && children}
      </div>
    </li>
  );
}

function Detail({ children }: { children: ReactNode }) {
  return <span className="font-mono text-xs font-medium text-tb-subtle">{children}</span>;
}
