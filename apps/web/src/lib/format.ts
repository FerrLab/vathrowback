import type { Language } from '@/lib/i18n';

const LOCALES: Record<Language, string> = { en: 'en-GB', pt: 'pt-BR' };

export const localeOf = (language: Language): string => LOCALES[language];

/** 98540 → "98,540" (en) or "98.540" (pt). */
export function formatNumber(value: number, language: Language = 'en', digits = 0): string {
  return new Intl.NumberFormat(LOCALES[language], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

/** 98540 → "98.5k" (en) or "98,5k" (pt). Values under 10,000 are shown in full. */
export function formatCompact(value: number, language: Language = 'en'): string {
  if (value < 10000) return formatNumber(value, language);
  return `${formatNumber(value / 1000, language, value < 100000 ? 1 : 0)}k`;
}

/** Whole hours, rounded down: 1716000 → 476. */
export const wholeHours = (seconds: number): number => Math.floor(seconds / 3600);

/** Split a duration: 1485360 → { hours: 412, minutes: 36 }. */
export function splitDuration(seconds: number): { hours: number; minutes: number } {
  return { hours: Math.floor(seconds / 3600), minutes: Math.floor((seconds % 3600) / 60) };
}

/** "412h 36m", "52 min" under an hour, or "0 min". */
export function formatDuration(seconds: number): string {
  const { hours, minutes } = splitDuration(seconds);
  if (hours === 0) return `${minutes} min`;
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

/** Logbook style: 1716960 → "476:56". */
export function formatLogbook(seconds: number): string {
  const { hours, minutes } = splitDuration(seconds);
  return `${hours}:${String(minutes).padStart(2, '0')}`;
}

/** Days with one decimal: 1716000 → "19.9". */
export function formatDays(seconds: number, language: Language = 'en'): string {
  return formatNumber(seconds / 86400, language, 1);
}

/** 43000 → "FL430". */
export const formatFlightLevel = (feet: number): string => `FL${String(Math.round(feet / 100)).padStart(3, '0')}`;

/** 23 → "23Z". */
export const formatZulu = (hour: number): string => `${String(hour).padStart(2, '0')}Z`;

/** "2026-06-14" → "14 Jun" (en) or "14 de jun." (pt). */
export function formatDayMonth(isoDate: string, language: Language = 'en'): string {
  return new Intl.DateTimeFormat(LOCALES[language], { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${isoDate}T00:00:00Z`));
}

/** The UTC day of a moment: "2026-05-01T16:00:00Z" → "1 May" (en) or "1 de mai." (pt). */
export function formatUtcDay(iso: string, language: Language = 'en'): string {
  return new Intl.DateTimeFormat(LOCALES[language], { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso));
}

/** The UTC time of a moment, on a 24-hour clock: "2026-05-01T16:00:00Z" → "16:00". */
export function formatUtcTime(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC' }).format(new Date(iso));
}

/** "2026-12-02" → "2 December 2026" (en) or "2 de dezembro de 2026" (pt). */
export function formatDate(isoDate: string, language: Language = 'en'): string {
  return new Intl.DateTimeFormat(LOCALES[language], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${isoDate}T00:00:00Z`));
}

/** Month name from 1 to 12: 10 → "October". */
export function monthName(month: number, language: Language = 'en', width: 'long' | 'short' | 'narrow' = 'long'): string {
  const name = new Intl.DateTimeFormat(LOCALES[language], { month: width, timeZone: 'UTC' }).format(new Date(Date.UTC(2026, month - 1, 1)));
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** Weekday name from 0 (Sunday) to 6: 6 → "Saturday". */
export function weekdayName(weekday: number, language: Language = 'en', width: 'long' | 'short' = 'long'): string {
  // 4 January 2026 is a Sunday.
  const name = new Intl.DateTimeFormat(LOCALES[language], { weekday: width, timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 0, 4 + weekday)));
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** Year-over-year change as a whole percentage: (476, 345) → 38. Null when there is no baseline. */
export function percentChange(current: number, previous: number): number | null {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 100);
}

/** Fill the {placeholders} of a translated sentence: fill("{n} flights", { n: 12 }). */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => (key in values ? String(values[key]) : match));
}
