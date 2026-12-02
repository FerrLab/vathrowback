import { useCallback, useEffect, useRef, useState } from 'react';
import type { ThrowbackData, ThrowbackStatus } from '@/types/throwback';
import { Landing } from '@/components/throwback/Landing';
import { HoldingScreen } from '@/components/throwback/HoldingScreen';
import { ThrowbackViewer } from '@/components/throwback/ThrowbackViewer';
import { soundManager } from '@/lib/sounds';
import { apiUrl } from '@/lib/api';
import { demoThrowback } from '@/lib/demo';
import { useTranslation } from '@/lib/i18n';

type PendingStatus = Exclude<ThrowbackStatus, 'done'>;
type ErrorKey = 'createFailed' | 'fetchFailed' | 'timeout';

interface QueuePosition {
  position: number;
  total: number;
}

const POLL_INTERVAL_MS = 5000;
const MAX_POLLS = 120; // 10 minutes

/**
 * Links the page understands:
 *   ?cid=1234567      opens that member's recap (the share studio's "Copy link")
 *   ?demo             plays the built-in sample, without the API
 *   ?demo&guess=B738  the same, as if B738 had been picked in the holding-screen game
 *   ?demo=holding     shows the holding screen with sample progress, without the API
 */
const query = new URLSearchParams(window.location.search);
const DEMO = query.has('demo');
const DEMO_HOLDING = query.get('demo') === 'holding';
const LINKED_CID = /^\d{1,7}$/.test(query.get('cid') ?? '') ? query.get('cid') : null;
const DEMO_GUESS = DEMO && /^[A-Za-z0-9]{2,4}$/.test(query.get('guess') ?? '') ? query.get('guess')!.toUpperCase() : null;

class ThrowbackError extends Error {
  constructor(public key: ErrorKey) {
    super(key);
  }
}

async function fetchQueue(): Promise<{ cid: string }[]> {
  const response = await fetch(apiUrl('throwback/queue'));
  if (!response.ok) return [];
  const queue = await response.json();
  return Array.isArray(queue) ? queue : [];
}

const Index = () => {
  const { t } = useTranslation();
  const [data, setData] = useState<ThrowbackData | null>(DEMO && !DEMO_HOLDING ? demoThrowback : null);
  const [cid, setCid] = useState<string | null>(DEMO_HOLDING ? demoThrowback.cid : null);
  const [status, setStatus] = useState<PendingStatus>(DEMO_HOLDING ? 'fetching' : 'created');
  const [batchProgress, setBatchProgress] = useState(DEMO_HOLDING ? 62 : 0);
  const [queue, setQueue] = useState<QueuePosition | null>(null);
  const [queueCount, setQueueCount] = useState<number | null>(null);
  const [guess, setGuess] = useState<string | null>(DEMO_GUESS);
  const [error, setError] = useState<ErrorKey | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  /** Update the holding screen from a throwback that isn't done yet. */
  const track = useCallback(async (throwback: ThrowbackData, forCid: string) => {
    if (throwback.status === 'done') return;

    setStatus(throwback.status);
    setBatchProgress(throwback.batch_progress ?? 0);

    if (throwback.status === 'created' || throwback.status === 'queued') {
      const waiting = await fetchQueue().catch(() => []);
      const position = waiting.findIndex((item) => String(item.cid) === forCid) + 1;
      setQueue(position > 0 ? { position, total: waiting.length } : null);
    } else {
      setQueue(null);
    }
  }, []);

  const loadThrowback = useCallback(
    async (forCid: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const { signal } = controller;

      setCid(forCid);
      setStatus('created');
      setBatchProgress(0);
      setQueue(null);
      setGuess(null);
      setError(null);

      const get = () => fetch(apiUrl(`throwback/${forCid}`), { signal });

      try {
        let response = await get().catch(() => {
          throw new ThrowbackError('fetchFailed');
        });

        if (response.status === 404) {
          const created = await fetch(apiUrl(`throwback/${forCid}`), { method: 'POST', signal }).catch(() => null);
          // 409 means someone created it in the meantime: carry on and poll.
          if (!created || (!created.ok && created.status !== 409)) throw new ThrowbackError('createFailed');
          setStatus('queued');
        } else if (!response.ok) {
          throw new ThrowbackError('fetchFailed');
        }

        for (let attempt = 0; attempt < MAX_POLLS; attempt++) {
          if (response.ok) {
            const throwback: ThrowbackData = await response.json();

            if (throwback.status === 'done') {
              soundManager.playSuccess();
              setData(throwback);
              return;
            }

            await track(throwback, forCid);
          }

          await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
          if (signal.aborted) return;
          // A failed poll is retried on the next round.
          response = await get().catch(() => new Response(null, { status: 503 }));
        }

        throw new ThrowbackError('timeout');
      } catch (caught) {
        if (signal.aborted) return;
        setCid(null);
        setError(caught instanceof ThrowbackError ? caught.key : 'fetchFailed');
      }
    },
    [track],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setData(null);
    setCid(null);
    setError(null);
    if (DEMO || LINKED_CID) window.history.replaceState(null, '', window.location.pathname);
  }, []);

  // "128 pilots in the queue right now" on the landing page.
  useEffect(() => {
    if (data || cid) return;
    let cancelled = false;
    fetchQueue()
      .then((waiting) => !cancelled && setQueueCount(waiting.length))
      .catch(() => !cancelled && setQueueCount(null));
    return () => {
      cancelled = true;
    };
  }, [data, cid]);

  useEffect(() => {
    if (LINKED_CID && !DEMO) void loadThrowback(LINKED_CID);
    return () => abortRef.current?.abort();
  }, [loadThrowback]);

  if (data?.stats) {
    return <ThrowbackViewer data={data} stats={data.stats} guess={guess} onReset={reset} />;
  }

  if (cid) {
    return <HoldingScreen cid={cid} status={status} batchProgress={batchProgress} queue={queue} guess={guess} onGuess={setGuess} onBack={reset} />;
  }

  return <Landing onSubmit={loadThrowback} error={error ? t.common.errors[error] : null} queueCount={queueCount} />;
};

export default Index;
