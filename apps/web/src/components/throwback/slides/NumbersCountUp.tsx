import { useEffect, useState } from 'react';
import type { Language } from '@/lib/i18n';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

const DURATION_MS = 1200;

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Goes from 0 to 1 once after mount. Starts at 1 when the member asked for less motion. */
function useProgress(duration: number): number {
  const [progress, setProgress] = useState(() => (prefersReducedMotion() ? 1 : 0));

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let frame = 0;
    let startedAt: number | null = null;

    const tick = (now: number) => {
      if (startedAt === null) startedAt = now;
      const elapsed = Math.min(1, (now - startedAt) / duration);
      setProgress(elapsed);
      if (elapsed < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration]);

  return progress;
}

interface CountUpProps {
  value: number;
  language: Language;
  className?: string;
}

/**
 * The big gradient number: counts up from 0 when the slide appears.
 * The final value is always in the page (transparent) so the width never jumps
 * and screen readers get the real number instead of the animation.
 */
export function CountUp({ value, language, className }: CountUpProps) {
  const progress = useProgress(DURATION_MS);
  const eased = 1 - Math.pow(1 - progress, 3);
  const current = Math.round(value * eased);

  return (
    <span className={cn('inline-grid', className)}>
      <span className="col-start-1 row-start-1 pr-[0.05em] text-transparent">{formatNumber(value, language)}</span>
      <span aria-hidden="true" className="tb-text-gradient col-start-1 row-start-1 pr-[0.05em]">
        {formatNumber(current, language)}
      </span>
    </span>
  );
}
