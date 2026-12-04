import { cn } from '@/lib/utils';
import { fill, formatNumber } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { Interpolate } from '../RichText';
import { formatPace } from './queue';
import { useQueuePace } from './useQueuePace';

interface QueueLineProps {
  /** Throwbacks waiting right now, or null when unknown (nothing is shown). */
  count: number | null;
  className?: string;
}

/** "128 pilots in the queue right now", with the measured pace added on wide screens. */
export function QueueLine({ count, className }: QueueLineProps) {
  const { t, language } = useTranslation();
  const copy = t.entry.landing;
  // The pace is only shown next to a queue: without one, the API is not asked for it.
  const secondsPerPosition = useQueuePace(count !== null && count > 0);

  if (count === null || !Number.isFinite(count) || count < 0) return null;

  return (
    <p className={cn('flex items-center justify-center gap-2 text-[13px] font-medium text-tb-muted lg:justify-start lg:text-sm', className)}>
      <span aria-hidden="true" className="size-2 shrink-0 animate-tb-blink rounded-full bg-tb-green shadow-[0_0_0_4px_rgba(41,180,115,.2)]" />
      {count === 0 ? (
        <span>{copy.queueEmpty}</span>
      ) : (
        <span>
          <Interpolate text={count === 1 ? copy.queueOne : copy.queueOther} values={{ count: <strong className="font-mono text-white">{formatNumber(count, language)}</strong> }} />
          <span className="hidden lg:inline"> · {fill(copy.queuePace, { time: formatPace(secondsPerPosition) })}</span>
        </span>
      )}
    </p>
  );
}
