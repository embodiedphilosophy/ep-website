'use client';
import { useState } from 'react';

// One press to pause a running campaign. `ask` shows a short confirm first (when arriving from the digest link).
export default function StopButton({ row, name, ask = false }) {
  const [state, setState] = useState(ask ? 'ask' : 'idle');
  const [msg, setMsg] = useState('');
  const stop = async () => {
    setState('busy'); setMsg('');
    const res = await fetch('/api/ops/ads/stop', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ row }) }).catch(() => null);
    const j = await res?.json().catch(() => ({}));
    if (res?.ok) { setState('done'); setMsg(j.dry ? 'Marked stopped. Nothing changed in Meta (dry run).' : 'Paused in Meta.'); setTimeout(() => location.assign('/ops/ads'), 1500); }
    else { setState('idle'); setMsg(j?.error || 'Couldn’t stop it. Try again.'); }
  };
  if (state === 'done') return <span className="hint">{msg}</span>;
  return (
    <span className="ops-stop">
      {state === 'ask' && <span className="hint">Stop {name}?</span>}
      <button type="button" className="chip" disabled={state === 'busy'} onClick={stop}>{state === 'busy' ? 'Stopping…' : state === 'ask' ? 'Yes, stop it' : 'Stop'}</button>
      {state === 'ask' && <a className="chip" href="/ops/ads">Leave it on</a>}
      {msg && <span className="hint">{msg}</span>}
    </span>
  );
}
