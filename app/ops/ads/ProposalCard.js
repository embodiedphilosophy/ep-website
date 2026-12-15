'use client';
import { useState } from 'react';

// One proposal: what failed and exactly what approving changes, with one press to approve (or keep it running)
const WORDS = {
  'monday-ad': { yes: 'Approve this ad', no: 'Skip this week', done: j => j.dry ? 'Approved. Nothing was copied in Meta (dry run).' : 'Approved: a paused copy is in the Pass ad set.', no_done: 'Skipped.' },
  'pass-cost': { yes: 'Pause it', no: 'Keep it running', done: j => j.dry ? 'Marked stopped. Nothing changed in Meta (dry run).' : 'Paused in Meta.', no_done: 'Left running.' },
};
export default function ProposalCard({ id, kind, title, why, summary, moves }) {
  const w = WORDS[kind];
  const [state, setState] = useState('idle');
  const [msg, setMsg] = useState('');
  const go = async decision => {
    setState('busy'); setMsg('');
    const res = await fetch('/api/ops/ads/proposal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, decision }) }).catch(() => null);
    const j = await res?.json().catch(() => ({}));
    if (res?.ok) { setState('done'); setMsg(w ? (decision === 'approve' ? w.done(j) : w.no_done) : decision === 'approve' ? (j.dry ? `Done on the schedule and the site. Nothing changed in Meta (dry run).` : 'Done: paused in Meta and every later course moved.') : 'Left running.'); setTimeout(() => location.assign('/ops/ads'), 1800); }
    else { setState('idle'); setMsg(j?.error || 'Couldn’t do that. Try again.'); }
  };
  return (
    <li className="ops-proposal">
      <div><b>{title}</b><small>{why}</small><small>{summary}</small>
        {moves?.length > 0 && <ul className="moves">{moves.map(m => <li key={m}>{m}</li>)}</ul>}
      </div>
      {state === 'done' ? <span className="hint">{msg}</span> : (
        <span className="ops-stop">
          <button type="button" className="chip primary" disabled={state === 'busy'} onClick={() => go('approve')}>{state === 'busy' ? 'Working…' : (w?.yes || 'Pause it and move the rest')}</button>
          <button type="button" className="chip" disabled={state === 'busy'} onClick={() => go('dismiss')}>{w?.no || 'Keep it running'}</button>
          {msg && <span className="hint">{msg}</span>}
        </span>
      )}
    </li>
  );
}
