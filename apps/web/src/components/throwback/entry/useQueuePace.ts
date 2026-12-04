import { useQuery } from '@tanstack/react-query';
import { DEFAULT_SECONDS_PER_POSITION, fetchQueuePace } from '@/lib/pace';

/** The API measures the pace again every half minute: asking more often changes nothing. */
const REFRESH_MS = 30_000;

/**
 * The seconds the queue takes to move one position, measured by the API from the recaps
 * delivered last. Asked again while the screen stays open, because the pace changes with
 * the load.
 *
 * The landing page and the holding screen share one answer. Until it arrives, and whenever the
 * API cannot say, this is the default pace. Pass `enabled: false` while nothing on screen
 * needs the number, so the API is not asked for it.
 */
export function useQueuePace(enabled = true): number {
  const { data } = useQuery({
    queryKey: ['queue-pace'],
    queryFn: fetchQueuePace,
    enabled,
    staleTime: REFRESH_MS,
    refetchInterval: REFRESH_MS,
    retry: 1,
  });

  return data ?? DEFAULT_SECONDS_PER_POSITION;
}
