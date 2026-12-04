import { apiUrl } from '@/lib/api';

/** A stretch of whole hours for which there is no flight data. Both moments are UTC, ISO 8601. */
export interface DataGap {
  from: string;
  /** Where the gap ends: the start of the first hour with flights again. */
  to: string;
  hours: number;
}

/** The gaps of the recap year, oldest first, and the hours they add up to. */
export interface DataGaps {
  year: number;
  hours: number;
  gaps: DataGap[];
}

/** How long to wait for the answer before carrying on without the warning. */
const TIMEOUT_MS = 5000;

const isGap = (value: unknown): value is DataGap => {
  const gap = value as DataGap | null;

  return (
    typeof gap === 'object' &&
    gap !== null &&
    typeof gap.from === 'string' &&
    typeof gap.to === 'string' &&
    Number.isFinite(Date.parse(gap.from)) &&
    Number.isFinite(Date.parse(gap.to)) &&
    typeof gap.hours === 'number'
  );
};

/**
 * Asks the API for the gaps in the flight data of the recap year (GET /api/statsim/gaps).
 *
 * Returns null when there is no gap, or when the API cannot be reached or answers something
 * else. The warning is then left out: the page works without it.
 */
export async function fetchDataGaps(): Promise<DataGaps | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(apiUrl('statsim/gaps'), { signal: controller.signal });
    if (!response.ok) return null;

    const body = (await response.json()) as Partial<DataGaps> | null;
    if (!body || typeof body.year !== 'number' || typeof body.hours !== 'number' || !Array.isArray(body.gaps)) return null;

    const gaps = body.gaps.filter(isGap);

    return gaps.length > 0 && body.hours > 0 ? { year: body.year, hours: body.hours, gaps } : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}
