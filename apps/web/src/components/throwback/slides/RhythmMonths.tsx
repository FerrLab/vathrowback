import { useTranslation } from '@/lib/i18n';
import { formatNumber, monthName } from '@/lib/format';
import { cn } from '@/lib/utils';

interface RhythmMonthsProps {
  /** Flights for each month, January first. */
  months: number[];
  /** Month to highlight, 1 to 12. Defaults to the tallest bar. */
  peakMonth: number | null;
  className?: string;
}

/** Flights per month: twelve bars with their count on top, the peak month in the logo gradient. */
export function RhythmMonths({ months, peakMonth, className }: RhythmMonthsProps) {
  const { t, language } = useTranslation();
  const text = t.slides.rhythm;
  const busiest = Math.max(0, ...months);

  if (busiest === 0) return null;

  const peak = peakMonth != null ? peakMonth - 1 : months.indexOf(busiest);
  const summary = months.map((count, index) => `${monthName(index + 1, language)} ${formatNumber(count, language)}`).join(', ');

  return (
    <section className={cn('flex flex-col gap-1.5 lg:gap-2.5', className)}>
      <h2 className="tb-eyebrow text-[11px] leading-[1.2] text-tb-subtle lg:text-xs">{text.perMonth}</h2>

      <div role="img" aria-label={`${text.perMonth}: ${summary}`} className="flex flex-col gap-1.5">
        <div className="grid h-24 grid-cols-12 gap-1.5 lg:h-28 lg:gap-2.5">
          {months.map((count, index) => (
            <div key={index} className="flex h-full min-w-0 flex-col items-center justify-end gap-1">
              <span className="font-mono text-[10px] font-semibold leading-none text-tb-muted lg:text-xs">{formatNumber(count, language)}</span>
              {/* 30px is the room kept for the count above the tallest bar. */}
              <span
                className={cn('min-h-0.5 w-full rounded-b-[2px] rounded-t-[5px]', index === peak ? 'bg-linear-to-b from-tb-green to-tb-blue' : 'bg-tb-blue opacity-75')}
                style={{ height: `calc((100% - 30px) * ${count / busiest})` }}
              />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-12 gap-1.5 text-center font-mono text-[10px] font-semibold leading-none text-tb-subtle lg:gap-2.5 lg:text-xs">
          {months.map((_, index) => (
            <span key={index}>{monthName(index + 1, language, 'narrow')}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
