import { apiUrl } from '@/lib/api';

/** How long to wait for the answer before carrying on as if the site were open. */
const TIMEOUT_MS = 5000;

/**
 * Asks the API whether the site is open (GET /api/site). The staff close and open it from the
 * admin panel.
 *
 * Only a clear "closed" closes the site. If the API cannot be reached or answers anything
 * else, this says "open": the site then behaves as it did before the switch existed.
 */
export async function fetchSiteOpen(): Promise<boolean> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(apiUrl('site'), { signal: controller.signal, cache: 'no-store' });
    if (!response.ok) return true;

    const body: unknown = await response.json();

    return !(typeof body === 'object' && body !== null && (body as { frontend_enabled?: unknown }).frontend_enabled === false);
  } catch {
    return true;
  } finally {
    window.clearTimeout(timer);
  }
}
