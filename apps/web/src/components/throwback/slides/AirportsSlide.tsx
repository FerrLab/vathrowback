import { useTranslation } from '@/lib/i18n';
import { fill, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { SlideBody } from '../primitives';
import type { SlideProps } from './types';
import { AirportsBoard } from './AirportsBoard';
import { AirportsMap } from './AirportsMap';
import { HEADLINE } from './slideText';

/** "São Paulo/Guarulhos International Airport" → "São Paulo/Guarulhos": the ICAO code next to it already says airport. */
const shortName = (name: string | null): string | null => name?.replace(/\s+(International\s+)?Airport$/i, '').trim() || null;

/** Slide 4, "your airports": home base, the busiest departures and arrivals, and the map. */
export function AirportsSlide({ stats }: SlideProps) {
  const { t, language } = useTranslation();
  const text = t.slides.airports;
  const { totals, airports } = stats;
  const { home } = airports;
  const count = (value: number) => formatNumber(value, language);

  if (!home) return null;

  // Headline: one sentence per count worth showing, the last one in the gradient.
  const visited = Math.max(1, totals.airports);
  const headline = [visited === 1 ? text.airport : fill(text.airports, { n: count(visited) })];
  if (totals.countries > 1) headline.push(fill(text.countries, { n: count(totals.countries) }));
  if (totals.continents > 1) headline.push(fill(text.continents, { n: count(totals.continents) }));
  if (headline.length === 1 && visited === 1) headline.push(text.tailOneAirport);
  else if (headline.length === 1 && totals.countries === 1) headline.push(text.tailOneCountry);

  const homePlace = shortName(home.name) ?? home.city;
  const boards = (['departures', 'arrivals'] as const).filter((kind) => airports[kind].length > 0);

  return (
    <SlideBody
      className="[&>div]:min-w-0"
      lead={
        <h1 className={cn(HEADLINE, 'text-[34px]')}>
          {headline.map((sentence, index) =>
            index === headline.length - 1 ? (
              <span key={index} className="tb-text-gradient">
                {sentence}
              </span>
            ) : (
              `${sentence} `
            ),
          )}
        </h1>
      }
    >
      <div className="grid grid-cols-2 gap-2.5 lg:gap-4">
        <section className="tb-glass-indigo col-span-2 flex items-center gap-3.5 rounded-[26px] p-4 lg:p-5">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white/[.12]">
            <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" />
              <path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z" />
            </svg>
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="tb-eyebrow text-[11px] text-tb-soft">{text.home}</h2>
            <span className="font-mono text-3xl font-extrabold leading-none">{home.icao}</span>
            {/* One line, the name giving way first. */}
            <span className="flex text-[13px] font-medium text-tb-soft">
              {homePlace && <span className="truncate">{homePlace}</span>}
              {home.movements > 0 && (
                <span className="shrink-0 whitespace-pre">
                  {homePlace && <span> · </span>}
                  {home.movements === 1 ? text.movement : fill(text.movements, { n: count(home.movements) })}
                </span>
              )}
            </span>
          </div>
        </section>

        {boards.map((kind) => (
          <AirportsBoard key={kind} kind={kind} rows={airports[kind]} className={cn('lg:order-1', boards.length === 1 && 'col-span-2')} />
        ))}

        <AirportsMap airports={airports} className="col-span-2 lg:order-1" />
      </div>
    </SlideBody>
  );
}
