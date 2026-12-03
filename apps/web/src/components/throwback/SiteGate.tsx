import { useEffect, useState, type ReactNode } from 'react';
import { fetchSiteOpen } from '@/lib/site';
import { BrandMark } from './primitives';
import { UnderConstruction } from './UnderConstruction';

type SiteState = 'checking' | 'open' | 'closed';

/** While the site is closed, ask again this often: the page opens by itself when the staff open the site. */
const RECHECK_MS = 60_000;

/** `/?demo=construction` shows the "under construction" screen without asking the API. */
const FORCED_CLOSED = new URLSearchParams(window.location.search).get('demo') === 'construction';

/**
 * Shows its children only while the site is open. The staff close and open the site from the
 * admin panel ("Public site"); while it is closed, visitors get the "under construction" screen.
 *
 * Nothing of the site is shown before the answer arrives, so a closed site never flashes
 * its landing page first.
 */
export function SiteGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SiteState>(FORCED_CLOSED ? 'closed' : 'checking');

  useEffect(() => {
    if (FORCED_CLOSED || state === 'open') return;

    let cancelled = false;
    const check = () =>
      fetchSiteOpen().then((open) => {
        if (!cancelled) setState(open ? 'open' : 'closed');
      });

    if (state === 'checking') {
      void check();

      return () => {
        cancelled = true;
      };
    }

    const timer = window.setInterval(check, RECHECK_MS);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [state]);

  if (state === 'open') return <>{children}</>;
  if (state === 'closed') return <UnderConstruction />;

  return (
    <div aria-busy="true" className="tb-screen lg:tb-screen-wide flex min-h-dvh items-center justify-center">
      {/* Fades in after a moment: a quick answer shows no logo at all. */}
      <BrandMark decorative className="h-14 w-auto animate-[tb-fade_0.4s_ease-out_0.35s_both]" />
    </div>
  );
}
