import type { ArchetypeKey, ThrowbackData, ThrowbackStats } from '@/types/throwback';
import type { Language } from '@/lib/i18n';
import type { Translations } from '@/lib/i18n/translations/en';
import { fill, formatCompact, formatDays, formatNumber, splitDuration } from '@/lib/format';
import { airportIndex } from '../mapData';

/** The "include" checkboxes of the studio. */
export interface ShareOptions {
  showCid: boolean;
  showArchetype: boolean;
  showRoute: boolean;
}

export interface Plural {
  one: string;
  other: string;
}

export const plural = (count: number, forms: Plural): string => (count === 1 ? forms.one : forms.other);

interface LatLon {
  lat: number;
  lon: number;
}

export interface CardRoute {
  departure: string;
  destination: string;
  count: number;
  /** Coordinates of both ends, when the API sent them. */
  from: LatLon | null;
  to: LatLon | null;
}

/**
 * Everything a share card shows, already checked and formatted.
 * A missing value is null (or zero for counts): the cards hide that element.
 */
export interface ShareCardModel {
  year: number;
  /** Time online: "476h", or "52min" under one hour. */
  hero: string;
  /** Days online with one decimal ("19.9"), from two days up. */
  days: string | null;
  /** Null when the member chose to hide it. */
  cid: string | null;
  /** Short archetype name. Null when hidden. */
  archetype: string | null;
  archetypeKey: ArchetypeKey;
  /** "Top N%" by hours online. Null when hidden or when too few members were ranked. */
  topPercent: number | null;
  flights: number;
  airports: number;
  countries: number;
  types: number;
  /** The counts above as text in the current language, plus the distance in two lengths. */
  text: { flights: string; airports: string; countries: string; types: string; distance: string; distanceFull: string };
  atc: { time: string; callsign: string; sessions: number; positions: number } | null;
  topType: { icao: string; flights: string } | null;
  /** Null when there is none or the member turned it off. */
  route: CardRoute | null;
  /** Twelve bars: flights per month, or flights plus ATC sessions for a member who only controlled. */
  months: { values: number[]; kind: 'flights' | 'activity' } | null;
}

/** Fewer ranked members than this and "Top N%" means nothing. */
const MIN_RANKED = 20;

/** "476h", or "52min" under one hour. No thousands separator: it has to stay compact at 150px. */
function shortDuration(seconds: number, t: Translations): string {
  const { hours, minutes } = splitDuration(seconds);
  return hours >= 1 ? `${hours}${t.common.hoursShort}` : `${minutes}min`;
}

/** "98.5k", "985k", then "1.25M": never more than five characters where tiles are narrow. */
function compactDistance(nm: number, language: Language): string {
  if (nm >= 1_000_000) return `${formatNumber(nm / 1_000_000, language, nm < 10_000_000 ? 2 : 1)}M`;
  return formatCompact(nm, language);
}

function monthlyBars(stats: ThrowbackStats, year: number): ShareCardModel['months'] {
  const flights = Array.from({ length: 12 }, (_, month) => stats.rhythm.months[month] ?? 0);
  if (flights.some((count) => count > 0)) return { values: flights, kind: 'flights' };

  const activity = Array<number>(12).fill(0);
  stats.rhythm.days.forEach((count, day) => {
    const date = new Date(Date.UTC(year, 0, day + 1));
    if (date.getUTCFullYear() === year) activity[date.getUTCMonth()] += count;
  });
  return activity.some((count) => count > 0) ? { values: activity, kind: 'activity' } : null;
}

export function buildCardModel(data: ThrowbackData, stats: ThrowbackStats, options: ShareOptions, t: Translations, language: Language): ShareCardModel {
  const { totals } = stats;
  const distance = Math.round(totals.distance_nm);
  const percentile = data.percentile;
  const topType = stats.fleet.top[0];
  const topRoute = stats.routes.top;
  const at = airportIndex(stats.airports.points);

  return {
    year: data.year,
    hero: shortDuration(totals.online_seconds, t),
    days: totals.online_seconds >= 2 * 86400 ? formatDays(totals.online_seconds, language) : null,
    cid: options.showCid ? data.cid : null,
    archetype: options.showArchetype ? (t.archetypes[stats.archetype.key]?.short ?? null) : null,
    archetypeKey: stats.archetype.key,
    topPercent: options.showArchetype && percentile && percentile.of >= MIN_RANKED ? Math.min(100, Math.max(1, Math.ceil(percentile.top_percent))) : null,
    flights: totals.flights,
    airports: totals.airports,
    countries: totals.countries,
    types: stats.fleet.types,
    text: {
      flights: formatNumber(totals.flights, language),
      airports: formatNumber(totals.airports, language),
      countries: formatNumber(totals.countries, language),
      types: formatNumber(stats.fleet.types, language),
      distance: compactDistance(distance, language),
      distanceFull: distance < 1_000_000 ? formatNumber(distance, language) : compactDistance(distance, language),
    },
    atc:
      stats.atc && totals.atc_seconds > 0
        ? { time: shortDuration(totals.atc_seconds, t), callsign: stats.atc.home.callsign, sessions: totals.atc_sessions, positions: stats.atc.positions }
        : null,
    topType: topType ? { icao: topType.icao, flights: formatNumber(topType.flights, language) } : null,
    route:
      topRoute && options.showRoute
        ? { departure: topRoute.departure, destination: topRoute.destination, count: topRoute.count, from: at.get(topRoute.departure) ?? null, to: at.get(topRoute.destination) ?? null }
        : null,
    months: monthlyBars(stats, data.year),
  };
}

/** The caption the studio starts with: "My 2026 on VATSIM: 476h online, 186 flights, 47 airports. Get yours at ..." */
export function defaultCaption(data: ThrowbackData, stats: ThrowbackStats, t: Translations, language: Language): string {
  const copy = t.share.caption;
  const { totals } = stats;
  const parts = [fill(copy.online, { hours: shortDuration(totals.online_seconds, t) })];

  if (totals.flights > 0) parts.push(fill(plural(totals.flights, copy.flights), { n: formatNumber(totals.flights, language) }));
  if (totals.airports > 0) parts.push(fill(plural(totals.airports, copy.airports), { n: formatNumber(totals.airports, language) }));
  if (totals.flights === 0 && totals.atc_seconds > 0) parts.push(fill(copy.atc, { hours: shortDuration(totals.atc_seconds, t) }));

  return fill(copy.text, { year: data.year, stats: parts.join(', '), site: t.common.site });
}
