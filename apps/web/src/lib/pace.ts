import { apiUrl } from '@/lib/api';

/**
 * The pace assumed while the API has not answered, or cannot: the same number the API falls
 * back on while too few recaps have been delivered to measure one.
 */
export const DEFAULT_SECONDS_PER_POSITION = 30;

/** How long to wait for the answer before carrying on with the pace already known. */
const TIMEOUT_MS = 5000;

/**
 * Asks the API how fast the queue moves (GET /api/throwback/queue/pace): the seconds it takes
 * to move one position, measured from the recaps delivered last.
 *
 * Throws when the API cannot be reached or answers something else, so the caller keeps the
 * pace it had.
 */
export async function fetchQueuePace(): Promise<number> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(apiUrl('throwback/queue/pace'), { signal: controller.signal });
    if (!response.ok) throw new Error(`Queue pace: HTTP ${response.status}`);

    const body = (await response.json()) as { seconds_per_position?: unknown } | null;
    const seconds = body?.seconds_per_position;
    if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) throw new Error('Queue pace: unexpected answer');

    return seconds;
  } finally {
    window.clearTimeout(timer);
  }
}
