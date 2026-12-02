import type { ReactNode } from 'react';
import type { ThrowbackStats } from '@/types/throwback';
import { useTranslation, type Language } from '@/lib/i18n';
import type { Translations } from '@/lib/i18n/translations/en';
import { fill, formatNumber, splitDuration } from '@/lib/format';
import { StatTile } from '../primitives';

type NumbersText = Translations['slides']['numbers'];

interface Tile {
  key: string;
  label: string;
  value: ReactNode;
  note?: string;
}

/** "412h 36m" with the minutes smaller, or "52 min" under an hour. */
function Duration({ seconds, language }: { seconds: number; language: Language }) {
  const { hours, minutes } = splitDuration(seconds);

  if (hours === 0) {
    return (
      <>
        {minutes}
        <span className="text-[0.6em]"> min</span>
      </>
    );
  }

  return (
    <>
      {formatNumber(hours, language)}h<span className="text-[0.6em]"> {String(minutes).padStart(2, '0')}m</span>
    </>
  );
}

/** How often the member flew: "about 1 every 2 days". */
function flightPace(flights: number, daysInYear: number, text: NumbersText, language: Language): string {
  if (flights === 1) return text.flightsOne;

  const perDay = flights / daysInYear;
  if (perDay >= 1.5) return fill(text.flightsPerDay, { n: formatNumber(Math.round(perDay), language) });

  const every = Math.round(daysInYear / flights);
  if (every <= 1) return text.flightsDaily;
  if (every < 14) return fill(text.flightsEveryDays, { n: every });
  if (every < 60) return fill(text.flightsEveryWeeks, { n: Math.round(every / 7) });
  return fill(text.flightsEveryMonths, { n: Math.round(every / 30) });
}

/**
 * The four tiles under the big number: flights, airborne, on frequency (or countries for
 * members who never controlled) and airports. A tile with nothing to show gives its place
 * to active days or ATC positions, so a member who only controlled still gets a full grid.
 */
export function NumbersTiles({ stats }: { stats: ThrowbackStats }) {
  const { t, language } = useTranslation();
  const text = t.slides.numbers;
  const { totals, atc } = stats;
  const firstTime = stats.airports.first_time;
  const count = (value: number) => formatNumber(value, language);

  const airportsNote = () => {
    if (firstTime) {
      if (totals.airports === 1) return firstTime.count > 0 ? text.airportNewOnly : text.airportOldOnly;
      if (firstTime.count <= 0) return text.airportsNewNone;
      if (firstTime.count >= totals.airports) return text.airportsNewAll;
      if (firstTime.count === 1) return text.airportsNewOne;
      return fill(text.airportsNew, { n: count(firstTime.count) });
    }
    // Countries have their own tile when there is no ATC tile.
    return atc && totals.countries > 1 ? fill(text.airportsCountries, { n: count(totals.countries) }) : undefined;
  };

  const countriesNote = () => {
    if (totals.continents > 1) return fill(text.countriesContinents, { n: count(totals.continents) });
    return totals.countries > 1 ? text.countriesOneContinent : text.countryNote;
  };

  const candidates: (Tile | false | null)[] = [
    totals.flights > 0 && {
      key: 'flights',
      label: totals.flights === 1 ? text.flight : text.flights,
      value: count(totals.flights),
      note: flightPace(totals.flights, stats.rhythm.days.length || 365, text, language),
    },
    totals.airborne_seconds > 0 && {
      key: 'airborne',
      label: text.airborne,
      value: <Duration seconds={totals.airborne_seconds} language={language} />,
      note: text.airborneNote,
    },
    atc
      ? {
          key: 'atc',
          label: text.atc,
          value: <Duration seconds={totals.atc_seconds} language={language} />,
          note: totals.atc_sessions === 1 ? text.atcSession : totals.atc_sessions > 1 ? fill(text.atcSessions, { n: count(totals.atc_sessions) }) : undefined,
        }
      : totals.countries > 0 && {
          key: 'countries',
          label: totals.countries === 1 ? text.country : text.countries,
          value: count(totals.countries),
          note: countriesNote(),
        },
    totals.airports > 0 && {
      key: 'airports',
      label: totals.airports === 1 ? text.airport : text.airports,
      value: count(totals.airports),
      note: airportsNote(),
    },
    // Stand-ins for the tiles above.
    totals.active_days > 0 && {
      key: 'days',
      label: totals.active_days === 1 ? text.activeDay : text.activeDays,
      value: count(totals.active_days),
      note: text.activeDaysNote,
    },
    atc && atc.positions > 0 && {
      key: 'positions',
      label: atc.positions === 1 ? text.position : text.positions,
      value: count(atc.positions),
      note: text.positionsNote,
    },
  ];

  const tiles = candidates.filter((tile): tile is Tile => Boolean(tile)).slice(0, 4);
  if (tiles.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-2.5 lg:gap-4 [&>*:last-child:nth-child(odd)]:col-span-2">
      {tiles.map((tile) => (
        <StatTile key={tile.key} label={tile.label} value={tile.value} note={tile.note} className="min-w-0" />
      ))}
    </div>
  );
}
