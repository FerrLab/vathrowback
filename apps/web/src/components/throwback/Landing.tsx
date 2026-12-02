import { useState } from 'react';
import { PillButton } from './primitives';

export interface LandingProps {
  /** Called with a validated CID (digits only, up to 7). */
  onSubmit: (cid: string) => void;
  /** Already translated. Shown under the CID field. */
  error: string | null;
  /** Throwbacks waiting in the queue right now, or null when unknown. */
  queueCount: number | null;
}

export function Landing({ onSubmit, error }: LandingProps) {
  const [cid, setCid] = useState('');
  return (
    <form className="tb-screen flex min-h-dvh flex-col items-center justify-center gap-3" onSubmit={(event) => { event.preventDefault(); if (/^\d{1,7}$/.test(cid)) onSubmit(cid); }}>
      <input className="rounded-xl bg-white px-4 py-3 font-mono text-tb-navy" value={cid} onChange={(event) => setCid(event.target.value)} placeholder="CID" inputMode="numeric" />
      <PillButton type="submit">Replay</PillButton>
      {error && <p className="text-tb-danger">{error}</p>}
    </form>
  );
}
