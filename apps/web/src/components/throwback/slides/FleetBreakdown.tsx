import type { AircraftCategory, FleetStats } from '@/types/throwback';
import { useTranslation } from '@/lib/i18n';
import { fill, formatFlightLevel, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { ArrowUpIcon } from '../primitives';
import { RichText } from '../RichText';

const CATEGORY_COLOURS: Record<AircraftCategory, string> = {
  narrow: 'bg-tb-blue',
  regional: 'bg-tb-green',
  wide: 'bg-tb-mint',
  ga: 'bg-tb-muted',
  other: 'bg-white/30',
};

/** Types ranked 2 to 5, with bars relative to the most flown type, and what is left over. */
export function FleetRunnersUp({ fleet }: { fleet: FleetStats }) {
  const { t, language } = useTranslation();
  const text = t.slides.fleet;
  const [first, ...others] = fleet.top;
  const { rest } = fleet;

  if (others.length === 0 && rest.types <= 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {others.length > 0 && (
        <ol start={2} className="flex flex-col gap-2">
          {others.map((type) => (
            <li key={type.icao} className="grid grid-cols-[52px_1fr_34px] items-center gap-x-2.5 font-mono">
              <span className="truncate text-sm font-bold">{type.icao}</span>
              <span aria-hidden="true" className="h-2.5 rounded-full bg-white/[.08]">
                <span className="block h-full rounded-full bg-tb-blue" style={{ width: `${first.flights > 0 ? Math.min(100, Math.max(3, (type.flights / first.flights) * 100)) : 0}%` }} />
              </span>
              <span className="text-right text-[13px] font-semibold text-tb-muted">{formatNumber(type.flights, language)}</span>
            </li>
          ))}
        </ol>
      )}
      {rest.types > 0 && (
        <p className="text-xs font-medium text-tb-subtle">
          {rest.types === 1 ? text.moreType : fill(text.moreTypes, { n: formatNumber(rest.types, language) })}
          {rest.flights > 0 && `, ${rest.flights === 1 ? text.flight : fill(text.flights, { n: formatNumber(rest.flights, language) })}`}
        </p>
      )}
    </div>
  );
}

/** Flights by kind of aircraft: one stacked bar and its legend. */
export function FleetCategories({ categories }: { categories: FleetStats['categories'] }) {
  const { t, language } = useTranslation();
  const flown = categories.filter((category) => category.flights > 0);

  if (flown.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="tb-eyebrow text-[11px] text-tb-subtle">{t.slides.fleet.categories}</h2>
      <div aria-hidden="true" className="flex h-3.5 gap-0.5 overflow-hidden rounded-full">
        {flown.map((category) => (
          <span key={category.key} className={cn('min-w-1', CATEGORY_COLOURS[category.key] ?? CATEGORY_COLOURS.other)} style={{ flexGrow: category.flights, flexBasis: 0 }} />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-[13px] font-medium text-tb-muted">
        {flown.map((category) => (
          <li key={category.key} className="flex items-start gap-1.5">
            <span aria-hidden="true" className={cn('mt-[5px] size-2.5 shrink-0 rounded-[3px]', CATEGORY_COLOURS[category.key] ?? CATEGORY_COLOURS.other)} />
            <span>
              {t.common.aircraftCategories[category.key] ?? category.key} <strong className="font-mono text-white">{formatNumber(category.flights, language)}</strong>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "Highest cruise: FL430 in the B77W". */
export function FleetCruise({ cruise }: { cruise: FleetStats['highest_cruise'] }) {
  const { t } = useTranslation();
  const text = t.slides.fleet;

  if (!cruise || cruise.altitude <= 0) return null;

  const level = formatFlightLevel(cruise.altitude);

  return (
    <p className="tb-glass flex items-center gap-2.5 rounded-[20px] px-3.5 py-2.5 text-sm font-medium text-tb-muted">
      <ArrowUpIcon size={20} strokeWidth={2} className="shrink-0 text-tb-mint" />
      <span>{cruise.aircraft ? <RichText text={text.cruise} values={{ level, aircraft: cruise.aircraft }} /> : <RichText text={text.cruiseOnly} values={{ level }} />}</span>
    </p>
  );
}
