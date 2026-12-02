import { useId } from 'react';
import { cn } from '@/lib/utils';
import { fill } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { soundManager } from '@/lib/sounds';

/** The four types on offer. The answer is revealed on the fleet slide. */
const OPTIONS = ['A20N', 'B738', 'B77W', 'C172'];

interface GuessGameProps {
  /** Aircraft type picked so far, or null. */
  guess: string | null;
  onGuess: (icao: string) => void;
  className?: string;
}

/** "While you hold": guess your most flown aircraft type. The pick can be changed until the replay starts. */
export function GuessGame({ guess, onGuess, className }: GuessGameProps) {
  const { t } = useTranslation();
  const copy = t.entry.holding;
  const questionId = useId();

  const pick = (icao: string) => {
    if (icao === guess) return;
    soundManager.playClick();
    onGuess(icao);
  };

  return (
    <section aria-labelledby={questionId} className={cn('tb-glass-accent flex flex-col gap-3 rounded-3xl p-4', className)}>
      <div className="flex flex-col gap-0.5">
        <span className="text-[11px] font-bold uppercase tracking-[.14em] text-tb-mint">{copy.gameEyebrow}</span>
        <h2 id={questionId} className="text-[17px] font-bold leading-[1.3]">
          {copy.gameQuestion}
        </h2>
      </div>
      <div role="group" aria-labelledby={questionId} className="grid grid-cols-4 gap-2">
        {OPTIONS.map((icao) => (
          <button
            key={icao}
            type="button"
            aria-pressed={guess === icao}
            onClick={() => pick(icao)}
            className={cn(
              'h-12 cursor-pointer rounded-xl font-mono text-[15px] font-bold transition-colors duration-150',
              guess === icao ? 'border-2 border-white bg-white text-tb-navy' : 'border-[1.5px] border-white/24 bg-tb-navy/55 text-white hover:border-white/60',
            )}
          >
            {icao}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-[13px] font-medium text-tb-muted">
        {guess ? fill(copy.gameLocked, { icao: guess }) : copy.gamePick}
      </p>
    </section>
  );
}
