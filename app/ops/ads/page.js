import { canEditAds } from '@/lib/ops/nav';
import { readPlain } from '@/lib/ops/store';
import { timeline, kindLabel, toCampaign } from '@/lib/ops/ads';
import { dueToday } from '@/lib/ops/adstart';
import { readProposals } from '@/lib/ops/adsproposals';
import { planShift } from '@/lib/ops/adsfail';
import StopButton from './StopButton';
import ProposalCard from './ProposalCard';
import { todayET } from '@/lib/events';
import Shell, { opsUser } from '../Shell';
import SiteEditor from '../content/SiteEditor';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ads — Embodied Philosophy', robots: { index: false, follow: false } };

const RANGE = ['2026-12-01', '2027-06-05'];

// Ads schedule: every paid campaign (start, end, kind, the program it feeds) on a timeline, and the table behind it.
// Directors and the Ads role edit; every change is written to the Change Log tab.
export default async function AdsPage({ searchParams }) {
  const sp = await searchParams;
  const user = await opsUser(canEditAds);
  // A fresh read: Stop and the morning run change the sheet, and the 60-second copy each server keeps would show a stopped campaign as running
  const data = await readPlain('Ads Schedule').catch(() => null);
  const today = todayET();
  // Day-8 proposals waiting for a yes, each with exactly what approving would change
  const windowRows = (await readPlain('Site PWYC Windows').catch(() => null))?.rows || [];
  const pending = (await readProposals().catch(() => [])).filter(p => ['pending', 'applying'].includes(p.status)).map(p => {
    if (p.kind === 'monday-ad') { let ad = {}; try { ad = JSON.parse(p.plan || '{}'); } catch {} return { id: p.id, kind: p.kind, title: `Monday ad: ${ad.headline || p.campaign}`, why: ad.text || p.why, error: '', summary: ad.warning || 'Approving puts a paused copy of your template ad in the Meditation Pass ad set. You switch it on after a last look in Meta.', moves: [] }; }
    if (p.kind === 'pass-cost') return { id: p.id, kind: p.kind, title: `${p.campaign}: drop-ins and trials cost too much`, why: p.why, error: '', summary: 'Approving pauses the campaign in Meta and marks it stopped on the schedule.', moves: [] };
    let plan = null, error = '';
    try { plan = p.status === 'applying' ? JSON.parse(p.plan) : planShift(data?.rows || [], Number(p.campaign_row), today, windowRows); } catch (e) { error = e.message; }
    const f = s => s.replace(/^\d{4}-/, '');
    return { id: p.id, kind: p.kind, title: `${p.campaign} has failed its day-8 check`, why: p.why, error,
      summary: error ? error : windowRows.length ? `Approving pauses it and moves ${plan.shifts.length} later course${plan.shifts.length === 1 ? '' : 's'} a week earlier, on the schedule and on the site.` : 'The site’s pay-what-you-can windows aren’t in the sheet yet (Settings › Pay-what-you-can windows › Create it), so this can’t be approved yet.',
      moves: plan ? plan.shifts.map(s => `${s.campaign}: ${f(s.from.starts)} → ${f(s.to.starts)}`) : [] };
  });
  const cs = data ? data.rows.map(r => toCampaign(r.values, r.row)) : [];
  const since = new Date(Date.now() - 3 * 864e5).toISOString();
  const started = cs.filter(c => c.status === 'running' && c.started && c.started >= since);
  const askRow = Number(sp?.stop) || 0, askFor = cs.find(c => c.row === askRow && c.status === 'running');
  const drafts = cs.filter(c => c.status === 'planned' && /Draft made/.test(c.note));
  const waiting = data ? dueToday(data.rows, today) : [];
  const t = data ? timeline(data.rows, RANGE[0], RANGE[1], todayET()) : null;
  return (
    <Shell user={user} current="ads" eyebrow="Dec 2026 to May 2027" title="Ads">
      {pending.length > 0 && <section className="ops-ads-now" id="proposals" aria-label="Needs your yes"><h2 className="ops-sub">Needs your yes</h2><ul>{pending.map(p => <ProposalCard key={p.id} {...p} />)}</ul></section>}
      {(started.length > 0 || askFor || waiting.length > 0 || drafts.length > 0) && <section className="ops-ads-now" id="started" aria-label="This morning">
        {askFor && <p className="ops-stop-ask"><StopButton row={askFor.row} name={askFor.campaign} ask /></p>}
        {started.length > 0 && <><h2 className="ops-sub">Started this morning</h2><ul>{started.map(c => <li key={c.row}><span><b>{c.campaign}</b><small>Started {new Date(c.started).toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} ET</small></span><StopButton row={c.row} name={c.campaign} /></li>)}</ul></>}
        {drafts.length > 0 && <><h2 className="ops-sub">Drafts to check</h2><ul>{drafts.map(c => <li key={c.row}><span><b>{c.campaign}</b><small>{c.starts} to {c.ends}. {c.metaId ? 'A paused copy is in Meta.' : 'No Meta draft yet.'} Check the ads, then set it to built on the schedule.</small></span><a className="chip" href={`#r${c.row}`}>Open</a></li>)}</ul></>}
        {waiting.length > 0 && <><h2 className="ops-sub">Waiting for the morning check</h2><ul>{waiting.map(c => <li key={c.row}><span><b>{c.campaign}</b><small>Due {c.starts}. Stays paused until the landing page, checkout, pixel and spending ceiling all check out. Reasons come in the 8:30 digest.</small></span></li>)}</ul></>}
      </section>}
      {t && <section className="ops-ads-tl" aria-label="Campaign timeline">
        <div className="scroll"><div className="grid">
          <div className="months">{t.months.map(m => <span key={m.start} style={{ left: `${m.left}%` }}>{m.name}</span>)}</div>
          {t.today != null && <i className="today" style={{ left: `${t.today}%` }} title="Today" />}
          {t.lanes.map(l => (
            <div key={l.name} className="lane" style={{ height: 24 + l.lines * 24 }}><b>{l.name}</b>
              {l.bars.map(b => <a key={b.row} className={`bar${b.proposed ? ' proposed' : ''}${b.open ? ' open' : ''}`} style={{ left: `${b.left}%`, width: `${b.width}%`, top: 20 + b.line * 24 }} href={`#r${b.row}`}
                title={`${b.campaign} · ${b.starts || 'running'} to ${b.ends || 'evergreen'}${b.feeds ? ` · feeds ${b.feeds}` : ''}`}><span>{b.campaign}</span></a>)}
            </div>
          ))}
        </div></div>
        <ul className="ops-ads-list">{t.lanes.flatMap(l => l.bars).sort((a, b) => (a.starts || '').localeCompare(b.starts || '')).map(b => (
          <li key={b.row} id={`r${b.row}`}><b>{b.campaign}</b><span>{b.starts || 'Running'} to {b.ends || 'evergreen'} · {kindLabel(b.kind)}{b.proposed ? ' · proposed' : ''}</span>{b.feeds && <small>Feeds: {b.feeds}</small>}</li>
        ))}</ul>
      </section>}
      <SiteEditor scope="ads" initial="ads" base="/ops/ads?" />
    </Shell>
  );
}
