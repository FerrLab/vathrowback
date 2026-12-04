/**
 * Zulu time at which the member at `position` should leave the queue, rounded up to the minute: "1542Z".
 *
 * `secondsPerPosition` is the pace of the queue, measured by the API from the recaps delivered
 * last (see useQueuePace).
 */
export function expectedClearance(position: number, now: number, secondsPerPosition: number): string {
  const at = new Date(Math.ceil((now + position * secondsPerPosition * 1000) / 60000) * 60000);
  return `${String(at.getUTCHours()).padStart(2, '0')}${String(at.getUTCMinutes()).padStart(2, '0')}Z`;
}

/** The pace of the queue, short enough for one line: "18 s", or "3 min" from a minute and a half up. */
export function formatPace(secondsPerPosition: number): string {
  return secondsPerPosition < 90 ? `${Math.max(1, Math.round(secondsPerPosition))} s` : `${Math.round(secondsPerPosition / 60)} min`;
}
