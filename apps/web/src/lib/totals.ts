import { apiUrl } from '@/lib/api';

/** What the recaps delivered this year add up to. */
export interface RecapTotals {
  year: number;
  /** Recaps delivered. */
  recaps: number;
  /** Flights those recaps cover. */
  flights: number;
  /** Hours online (flying and controlling) those recaps cover. */
  hoursOnline: number;
}

/** How long to wait for the answer before carrying on without the numbers. */
const TIMEOUT_MS = 5000;

const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0;

/**
 * Asks the API what the recaps of the year add up to (GET /api/totals).
 *
 * Returns null while no recap has been delivered, or when the API cannot be reached or answers
 * something else. The landing page then leaves the numbers out.
 */
export async function fetchRecapTotals(): Promise<RecapTotals | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(apiUrl('totals'), { signal: controller.signal });
    if (!response.ok) return null;

    const body = (await response.json()) as { year?: unknown; recaps?: unknown; flights?: unknown; hours_online?: unknown } | null;
    if (!body || !isCount(body.year) || !isCount(body.recaps) || !isCount(body.flights) || !isCount(body.hours_online)) return null;

    return body.recaps > 0 ? { year: body.year, recaps: body.recaps, flights: body.flights, hoursOnline: body.hours_online } : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}
