import { useEffect, useState } from 'react';

/** The current time in milliseconds, refreshed on an interval. Kept in state because reading the clock while rendering is impure. */
export function useNow(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(interval);
  }, [intervalMs]);

  return now;
}
