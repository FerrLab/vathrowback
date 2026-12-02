/**
 * The VATSIM Recap edition shown by the app.
 * Bump THROWBACK_YEAR once a year: the dates below follow it.
 */
export const THROWBACK_YEAR = 2026;

/** When the site closes: January 5th of the next year at 03:00 UTC. */
export const CLOSING_TIME = new Date(Date.UTC(THROWBACK_YEAR + 1, 0, 5, 3, 0, 0));

/**
 * The day every recap and flight record of this edition is deleted: February 1st of the
 * next year (YYYY-MM-DD). The privacy policy promises this date, so the data must really
 * be deleted on it.
 */
export const DATA_DELETION_DATE = `${THROWBACK_YEAR + 1}-02-01`;
