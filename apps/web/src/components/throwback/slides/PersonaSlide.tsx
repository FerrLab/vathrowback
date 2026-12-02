import { useTranslation } from '@/lib/i18n';
import { fill, formatNumber, percentChange, wholeHours } from '@/lib/format';
import { cn } from '@/lib/utils';
import { PersonaCard } from './PersonaCard';
import type { SlideProps } from './types';

/** Phones put the comparison tiles side by side, however many there are. Wide screens stack them as rows. */
const PHONE_COLUMNS = ['', 'grid-cols-1', 'grid-cols-2', 'grid-cols-3'];

export function PersonaSlide({ data, stats }: SlideProps) {
  const { t, language } = useTranslation();
  const text = t.slides.persona;
  const { totals, previous } = stats;

  // A line that is zero in both years (flights of a member who only controls) says nothing: it is left out.
  const rows = previous
    ? [
        { label: text.hours, before: wholeHours(previous.online_seconds), after: wholeHours(totals.online_seconds) },
        { label: text.flights, before: previous.flights, after: totals.flights },
        { label: text.airports, before: previous.airports, after: totals.airports },
      ].filter((row) => row.before > 0 || row.after > 0)
    : [];

  return (
    <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-center lg:gap-16">
      <div className="flex flex-col items-center gap-3.5 lg:gap-5">
        <p className="animate-tb-fade text-center text-base font-medium text-tb-muted lg:text-xl">{totals.flights > 0 ? text.intro : text.introAtc}</p>
        <PersonaCard data={data} stats={stats} />
      </div>

      {previous && rows.length > 0 && (
        <section className="mt-1.5 flex animate-tb-rise flex-col gap-2 [animation-delay:200ms] lg:mt-0 lg:w-[380px] lg:gap-3">
          <h2 className="tb-eyebrow text-[11px] text-tb-subtle lg:text-xs">{fill(text.versus, { year: previous.year })}</h2>
          <div className={cn('grid gap-2 lg:grid-cols-1 lg:gap-3', PHONE_COLUMNS[rows.length])}>
            {rows.map((row) => (
              <div key={row.label} className="tb-glass flex min-w-0 flex-col rounded-[18px] p-2.5 lg:flex-row lg:items-center lg:gap-4 lg:rounded-3xl lg:px-6 lg:py-4">
                <span className="text-xs font-medium text-tb-muted lg:flex-1 lg:text-base">{row.label}</span>
                <span className="flex flex-wrap font-mono text-lg font-extrabold leading-[1.25] lg:text-2xl">
                  <span>{formatNumber(row.before, language)}→</span>
                  <span>{formatNumber(row.after, language)}</span>
                </span>
                <Change before={row.before} after={row.after} fresh={text.fresh} />
              </div>
            ))}
          </div>
        </section>
      )}

      {!previous && (
        <section className="tb-glass mt-1.5 flex animate-tb-rise flex-col gap-1 rounded-3xl px-4 py-3.5 [animation-delay:200ms] lg:mt-0 lg:w-[380px] lg:gap-2 lg:p-6">
          <h2 className="tb-eyebrow text-[11px] text-tb-mint lg:text-xs">{text.firstYear}</h2>
          <p className="text-sm leading-[1.45] text-tb-muted lg:text-base">{fill(text.firstYearNote, { year: data.year })}</p>
        </section>
      )}
    </div>
  );
}

/** "+38%" in green when up, muted when flat or down, and a word when last year was zero (there is no percentage of nothing). */
function Change({ before, after, fresh }: { before: number; after: number; fresh: string }) {
  const change = percentChange(after, before);
  const isUp = change === null || change > 0;
  const label = change === null ? fresh : `${change > 0 ? '+' : change < 0 ? '−' : ''}${Math.abs(change)}%`;

  return <span className={cn('font-mono text-xs font-bold lg:w-20 lg:text-right lg:text-base', isUp ? 'text-tb-mint' : 'text-tb-muted')}>{label}</span>;
}
