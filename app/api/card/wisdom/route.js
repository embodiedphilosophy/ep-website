import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { cardWords } from '@/lib/wscards';

export const runtime = 'nodejs';

// A 1200×600 Wisdom School card in the Attention Project look: /api/card/wisdom?y=2027&m=1 (m=0 is the year card).
// The words come from Ops each time (see lib/wscards); the address carries a version so a renamed lecture gets a new picture.
// Used by the Course Library's Upcoming Programs and the "Upcoming lectures" row on /wisdom-school. Reads only its own files.
const W = 1200, H = 600;
const PAPER = '#EEE9DE', PAPER2 = '#E4DDCD', INK = '#16140F', RED = '#D7341F', MUTE = '#5E584D';
const file = (...p) => readFile(path.join(process.cwd(), 'lib/wscards', ...p));
const cache = new Map();
const once = (k, f) => { if (!cache.has(k)) cache.set(k, f().catch(e => { cache.delete(k); throw e; })); return cache.get(k); };
const RING = `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220"><circle cx="110" cy="110" r="92" fill="none" stroke="${RED}" stroke-width="2.4"/><circle cx="110" cy="110" r="62" fill="none" stroke="${RED}" stroke-width="2.4"/><path d="M110 0v34M110 186v34M0 110h34M186 110h34" stroke="${RED}" stroke-width="2.4"/><circle cx="110" cy="110" r="8" fill="${RED}"/></svg>`).toString('base64')}`;

// Each family in one file (basic + accented Latin). Instrument Serif, Plex Mono and Newsreader have no ṇ or ṭ, so, as on the
// website, Cormorant Garamond fills in for those letters.
const FONTS = [
  ['IS', 'instrument-serif-400-normal.woff', 'normal'], ['IS', 'instrument-serif-400-italic.woff', 'italic'],
  ['PM', 'ibm-plex-mono-500-normal.woff', 'normal'], ['NR', 'newsreader-400-italic.woff', 'italic'],
  ['CG', 'cormorant-garamond-latin-ext-400-normal.woff', 'normal'], ['CG', 'cormorant-garamond-latin-ext-400-italic.woff', 'italic'],
];

export async function GET(req) {
  const q = new URL(req.url).searchParams;
  const year = Number(q.get('y')) || 2027, month = Math.max(0, Math.min(12, Number(q.get('m')) || 0));
  const w = await cardWords(year, month);
  const [fonts, plate] = await Promise.all([
    Promise.all(FONTS.map(([name, f, style]) => once(f, () => file('fonts', f)).then(data => ({ name, data, style, weight: name.startsWith('PM') ? 500 : 400 })))),
    once(`p-${w.plate}`, () => file('plates', `${w.plate}.jpg`)),
  ]);
  // The headline's last word in red italic, as on the page
  const words = String(w.title).trim().split(/\s+/), last = words.pop(), head = words.join(' ');
  const big = w.title.length > 30 ? 64 : w.title.length > 22 ? 74 : 84;
  const question = month ? `“${w.question}”` : w.question;
  const mono = { fontFamily: 'PM, CG', fontSize: 16, letterSpacing: 2.2, textTransform: 'uppercase' };
  return new ImageResponse(
    <div style={{ width: W, height: H, display: 'flex', background: PAPER, color: INK }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '0 40px 54px 64px' }}>
        <div style={{ ...mono, color: MUTE, marginBottom: 20 }}>{w.top}</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', fontFamily: 'IS, CG', fontSize: big, lineHeight: 0.98, letterSpacing: -0.5 }}>
          {head ? <span style={{ marginRight: 18 }}>{head}</span> : null}
          <span style={{ fontStyle: 'italic', color: RED }}>{last}</span>
        </div>
        <div style={{ fontFamily: 'NR, CG', fontStyle: 'italic', fontSize: 30, lineHeight: 1.25, marginTop: 20 }}>{question}</div>
        <div style={{ ...mono, fontSize: 14, color: RED, borderTop: `1.5px solid ${INK}`, paddingTop: 18, marginTop: 26, display: 'flex', alignItems: 'center' }}>
          <div style={{ width: 9, height: 9, borderRadius: 9, background: RED, marginRight: 12 }} />{String(w.foot).replace(/^●\s*/, '')}
        </div>
      </div>
      <div style={{ width: 470, display: 'flex', flexDirection: 'column', background: PAPER2, borderLeft: `1.5px solid ${INK}`, position: 'relative' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '34px 34px 10px' }}>
          <img src={`data:image/jpeg;base64,${plate.toString('base64')}`} width={402} height={440} style={{ objectFit: 'contain' }} />
        </div>
        <div style={{ ...mono, fontSize: 12, letterSpacing: 1, color: MUTE, padding: '0 34px 26px', lineHeight: 1.5 }}>{`FIG. — ${w.credit}`}</div>
        <img src={RING} width={130} height={130} style={{ position: 'absolute', right: -30, top: -30 }} />
      </div>
    </div>,
    { width: W, height: H, fonts, headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' } },
  );
}
