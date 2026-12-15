import { canEditAds } from '@/lib/ops/nav';
import { readPlain } from '@/lib/ops/store';
import { timeline, kindLabel } from '@/lib/ops/ads';
import { todayET } from '@/lib/events';
import Shell, { opsUser } from '../Shell';
import SiteEditor from '../content/SiteEditor';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ads — Embodied Philosophy', robots: { index: false, follow: false } };

const RANGE = ['2026-12-01', '2027-06-05'];

// Ads schedule: every paid campaign (start, end, kind, the program it feeds) on a timeline, and the table behind it.
// Directors and the Ads role edit; every change is written to the Change Log tab.
export default async function AdsPage() {
  const user = await opsUser(canEditAds);
  const data = await readPlain('Ads Schedule', { light: true }).catch(() => null);
  const t = data ? timeline(data.rows, RANGE[0], RANGE[1], todayET()) : null;
  return (
    <Shell user={user} current="ads" eyebrow="Dec 2026 to May 2027" title="Ads">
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
