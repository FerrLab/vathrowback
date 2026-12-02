import type { ThrowbackData, ThrowbackStats } from '@/types/throwback';
import { useTranslation } from '@/lib/i18n';
import { fill, formatLogbook, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { BrandLockup } from '../primitives';

/**
 * The stamp lands from above: it starts large and transparent, overshoots, then settles.
 * `scale` is animated on its own so the tilt set with the rotate utility stays in place.
 */
const STAMP = `
@keyframes tb-summary-stamp { 0% { scale: 1.6; opacity: 0; } 60% { scale: 0.95; opacity: 1; } 100% { scale: 1; opacity: 1; } }
.tb-summary-stamp { animation: tb-summary-stamp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.3s both; }
`;

interface SummaryLogbookProps {
  data: ThrowbackData;
  stats: ThrowbackStats;
  className?: string;
}

/** The year as a page of a paper logbook: totals, highlights and the "see you next year" stamp. */
export function SummaryLogbook({ data, stats, className }: SummaryLogbookProps) {
  const { t, language } = useTranslation();
  const text = t.slides.summary;
  const { totals, atc, fleet, routes } = stats;
  const number = (value: number) => formatNumber(value, language);

  const controlled = totals.atc_sessions > 0;
  // A member who only controlled gets a controller's page instead of four lines of zeros.
  const onlyControlled = totals.flights === 0 && controlled;

  const online = { label: text.online, value: formatLogbook(totals.online_seconds) };
  const atcTime = { label: text.atc, value: formatLogbook(totals.atc_seconds) };
  const cells = onlyControlled
    ? [online, atcTime, { label: text.sessions, value: number(totals.atc_sessions) }, ...(atc ? [{ label: text.positions, value: number(atc.positions) }] : [])]
    : [
        online,
        { label: text.flights, value: number(totals.flights) },
        { label: text.airborne, value: formatLogbook(totals.airborne_seconds) },
        ...(controlled ? [atcTime] : []),
        { label: text.distance, value: `${number(totals.distance_nm)}${t.common.nm}` },
        { label: text.airportsCountries, value: `${number(totals.airports)} / ${number(totals.countries)}` },
      ];

  // Same fallback as the archetype card: a key this app doesn't know yet reads as the default one.
  const archetype = (t.archetypes[stats.archetype.key] ?? t.archetypes.line_captain).short;
  const highlights = [
    { label: text.mostFlown, value: fleet.top[0]?.icao },
    { label: text.favouriteRoute, value: routes.top ? `${routes.top.departure} → ${routes.top.destination}` : undefined },
    { label: text.homePosition, value: atc?.home.callsign },
    { label: text.archetype, value: archetype, plain: true },
  ].filter((row) => row.value);

  return (
    <article className={cn('tb-light relative flex flex-col gap-2.5 rounded-[28px] bg-tb-paper/92 px-4 pb-12 pt-4 text-tb-ink shadow-[0_20px_44px_rgba(0,0,0,.35)] backdrop-blur-[30px] backdrop-saturate-[1.8]', className)}>
      <style href="tb-summary-stamp" precedence="medium">
        {STAMP}
      </style>

      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <span className="tb-eyebrow text-[11px] text-tb-indigo">{fill(onlyControlled ? text.titleAtc : text.title, { year: data.year })}</span>
          <h1 className="truncate text-2xl font-extrabold leading-[1.15] tracking-[-0.02em]">{fill(t.common.cid, { cid: data.cid })}</h1>
        </div>
        <BrandLockup tone="onLight" size="sm" />
      </header>

      <dl className="grid grid-cols-2 border-t-[1.5px] border-tb-ink">
        {cells.map((cell, index) => {
          const isLeft = index % 2 === 0;
          // An odd number of totals (no ATC line) leaves the last one alone: it takes the full row.
          const isAlone = isLeft && index === cells.length - 1;
          return (
            <div key={cell.label} className={cn('flex min-w-0 flex-col border-b border-tb-line py-2', isAlone ? 'col-span-2' : isLeft ? 'border-r pr-2' : 'pl-2.5')}>
              <dt className="truncate text-[10px] font-semibold uppercase leading-[1.2] text-tb-ink-muted">{cell.label}</dt>
              <dd className="truncate font-mono text-[22px] font-extrabold leading-[1.2]">{cell.value}</dd>
            </div>
          );
        })}
      </dl>

      {highlights.length > 0 && (
        <dl className="flex flex-col gap-1.5 text-sm font-medium leading-[1.2]">
          {highlights.map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <dt className="shrink-0 text-tb-ink-muted">{row.label}</dt>
              <dd className={cn('min-w-0 truncate font-bold', !row.plain && 'font-mono')}>{row.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* Decorative: the stamp hangs off the bottom right corner of the page. The bottom padding of
          the page keeps the last row clear of it. */}
      <div
        aria-hidden="true"
        className="tb-summary-stamp absolute -bottom-[66px] right-1.5 flex size-[104px] -rotate-[14deg] flex-col items-center justify-center rounded-full border-[3px] border-[#1F8F5C] bg-tb-paper text-[#1F8F5C] shadow-[0_8px_20px_rgba(0,0,0,.35)]"
      >
        <span className="text-[10px] font-extrabold uppercase leading-[1.2] tracking-[.12em]">{text.stampTop}</span>
        <span className="font-mono text-[28px] font-extrabold leading-none">{data.year + 1}</span>
        <span className="text-[10px] font-extrabold uppercase leading-[1.2] tracking-[.12em]">{text.stampBottom}</span>
      </div>
    </article>
  );
}
