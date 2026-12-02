/** Rough time one throwback takes to leave the queue. Used for the estimates on the landing and holding screens. */
export const SECONDS_PER_POSITION = 30;

/** Zulu time at which the member at `position` should leave the queue, rounded up to the minute: "1542Z". */
export function expectedClearance(position: number, now: number): string {
  const at = new Date(Math.ceil((now + position * SECONDS_PER_POSITION * 1000) / 60000) * 60000);
  return `${String(at.getUTCHours()).padStart(2, '0')}${String(at.getUTCMinutes()).padStart(2, '0')}Z`;
}
