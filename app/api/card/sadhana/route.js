import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getSeasons } from '@/lib/seasons';
import { getSite } from '@/lib/content';
import builtIn from '@/data/seasons.json';

export const runtime = 'nodejs';

// A Sādhana School card in the school's own look (the Practice Report collage: a Kalighat cutout spilling over a riso-grain
// square, the hand-drawn ring, ivory paper, Cormorant and terra): /api/card/sadhana?k=winter-2027, or k=year for the year.
// 1200×700, shaped for the Course Library's picture slot (shown "cover"; everything sits inside a safe area, and the
// top-left corner is left to the date badge). Few words: the season, the four-term strip with this one marked, the year's theme.
// Everything comes from Ops: Content → Website → Seasons (image, ground) and the Sādhana theme in Links & prices.
const W = 1200, H = 700;
const IVORY = '#FAF5EB', CREAM = '#F1E7D3', INK = '#1E1A14', TERRA = '#A5432A', OCHRE = '#B98A3E', SOFT = '#5A5346';
const RINGS = { vermilion: '#F2E9D8', saffron: '#FFF6E0', leaf: '#F6D36B' }; // the ring is ochre-gold except where the ground is already warm
// A hand-drawn heart in the ring's stroke (Summer: sahṛdaya, the one with heart)
const HEART_PATH = 'M20 34C13 28.5 5.5 22.5 5.2 14.6C5 9.4 8.6 5.6 13.1 5.7C16.4 5.8 18.6 8 20 10.9C21.5 7.8 23.9 5.4 27.3 5.4C31.8 5.5 35.1 9.3 34.8 14.4C34.4 22 27.8 27.6 21.6 32.6';
const RING_PATH = 'M21 4.5C31 4 37 12 35.5 21.5C34 31 26 36.5 17.5 35.5C8.5 34.5 3.5 26.5 5 17.5C6 11.5 10.5 6.5 16.5 5';
const root = process.cwd();
const file = (...p) => readFile(path.join(root, ...p));
const cache = new Map();
const once = (k, f) => { if (!cache.has(k)) cache.set(k, f().catch(e => { cache.delete(k); throw e; })); return cache.get(k); };
const uri = (buf, type = 'png') => `data:image/${type};base64,${buf.toString('base64')}`;
const slug = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const GROUNDS = ['navy', 'vermilion', 'black', 'slate', 'saffron', 'leaf'];

// The cards' own wording and paintings for The Path of Recognition (Jacob, Dec 20 2026), by season name. These win over
// Ops' Seasons tab for the card only (the Sādhana School page still shows that tab). A painting is a Kalighat cutout in
// lib/sscards/cut, or the address of a picture (drawn framed; if it can't be fetched, the season's cutout from Ops is used).
const CARD = {
  fall: { title: 'The Heart of Recognition', img: 'mirror' },
  winter: { title: 'The Many Faces of Kālī', img: 'https://openaccess-cdn.clevelandart.org/2003.110.a/2003.110.a_web.jpg' },
  spring: { title: 'The Philosophy of Poetry', img: 'woman-music' },
  summer: { title: 'The Sahṛdaya Meditation Summer Retreat', img: 'yogi-padmasana', ground: 'saffron' },
};
// A picture from elsewhere, fetched once and kept (4 seconds at most)
async function remote(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(4000) });
  const type = r.headers.get('content-type') || '';
  if (!r.ok || !/image\/(jpeg|png)/.test(type)) throw new Error(`picture ${r.status}`);
  return { buf: Buffer.from(await r.arrayBuffer()), type: type.includes('png') ? 'png' : 'jpeg' };
}

export async function GET(req) {
  const q = new URL(req.url).searchParams;
  const k = slug(q.get('k') || 'year');
  const [{ seasons: fromOps }, site] = await Promise.all([getSeasons('sadhana').catch(() => ({ seasons: [] })), getSite().catch(() => ({}))]);
  // The year's terms from Ops, with any term Ops doesn't list yet taken from the built-in list, in calendar order
  const have = new Set(fromOps.map(x => x.key));
  const seasons = [...fromOps, ...builtIn.filter(x => x.program === 'sadhana' && !have.has(x.key))]
    .filter(x => !fromOps[0]?.school_year || !x.school_year || x.school_year === fromOps[0].school_year)
    .sort((a, b) => String(a.start || a.start_date || '').localeCompare(String(b.start || b.start_date || '')));
  // one per season name (Fall, Winter, Spring, Summer), keeping the first
  for (let i = seasons.length - 1; i >= 0; i--) if (seasons.findIndex(x => slug(x.key).split('-')[0] === slug(seasons[i].key).split('-')[0]) !== i) seasons.splice(i, 1);
  const theme = String(site.sadhanaTheme || 'The Path of Recognition').trim();
  const s = seasons.find(x => slug(x.key) === k);
  const yearCard = !s;
  const schoolYear = String((s || seasons[0])?.school_year || '').trim();
  const season = yearCard ? '' : slug(s.key).split('-')[0];
  const card = CARD[season] || {};
  const title = yearCard ? '' : String(card.title || s.title || '').trim();
  const opsImg = yearCard ? 'holyman-tigers' : (s.image || 'mirror');
  // ?img= tries another painting on a card (for choosing; nothing is saved)
  const tryImg = String(q.get('img') || '').replace(/[^a-z-]/g, '');
  const want = tryImg || card.img || opsImg;
  const tryGround = String(q.get('ground') || '').replace(/[^a-z]/g, '');
  const pick = tryGround || (yearCard ? 'vermilion' : (card.ground || s.ground));
  const ground = GROUNDS.includes(pick) ? pick : 'slate';
  const big = yearCard ? (schoolYear || 'The Year') : String(s.key).split(/\s+/)[0];
  const at = yearCard ? -1 : seasons.findIndex(x => x.key === s.key);

  const [serif, italic, sans, groundPng, cut] = await Promise.all([
    once('f1', () => file('lib/ce/fonts/Cormorant-SemiBold.ttf')),
    once('f2', () => file('lib/ce/fonts/Cormorant-MediumItalic.ttf')),
    once('f3', () => file('lib/ce/fonts/Inter-SemiBold.ttf')),
    once(`g-${ground}`, () => file('lib/sscards/grounds', `${ground}.png`)),
    /^https:\/\//.test(want)
      ? once(`r-${want}`, () => remote(want)).catch(() => file('lib/sscards/cut', `${opsImg}.png`).catch(() => file('lib/sscards/cut/mirror.png')))
      : once(`c-${want}`, () => file('lib/sscards/cut', `${want}.png`).catch(() => file('lib/sscards/cut/mirror.png'))),
  ]);
  // A fetched painting is drawn framed on the square; a cutout spills over it
  const framed = !!cut?.buf, art = framed ? uri(cut.buf, cut.type) : uri(cut);
  const tryMark = q.get('mark') === 'heart' ? 'heart' : q.get('mark') === 'ring' ? 'ring' : '';
  const mark = tryMark || card.mark || 'ring';
  const ring = mark === 'heart' ? '#C4291C' : (RINGS[ground] || '#EBA329');
  const ringUri = `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="${mark === 'heart' ? HEART_PATH : RING_PATH}" fill="none" stroke="${ring}" stroke-width="${mark === 'heart' ? 2.6 : 1.4}" stroke-linecap="round"/></svg>`).toString('base64')}`;
  const caps = { fontFamily: 'Inter', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 4 };

  return new ImageResponse(
    <div style={{ width: W, height: H, display: 'flex', background: IVORY, color: INK, position: 'relative' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, display: 'flex', background: 'radial-gradient(ellipse at 25% 70%, rgba(241,231,211,1), rgba(250,245,235,0) 65%)' }} />
      {/* The collage: grain square, ring, cutout spilling over the top */}
      <div style={{ position: 'absolute', left: 670, top: 190, width: 440, height: 420, display: 'flex' }}>
        <img src={uri(groundPng)} width={440} height={420} style={{ position: 'absolute', left: 0, top: 0, borderRadius: 3 }} />
        {mark === 'heart' ? null : <img src={ringUri} width={250} height={250} style={{ position: 'absolute', right: 22, top: 24, opacity: 0.9 }} />}
      </div>
      {framed
        ? <img src={art} width={360} height={470} style={{ position: 'absolute', left: 710, top: 115, objectFit: 'contain', border: `6px solid ${IVORY}`, boxShadow: '4px 6px 0 rgba(0,0,0,0.28)' }} />
        : <img src={art} width={430} height={540} style={{ position: 'absolute', left: 675, top: 70, objectFit: 'contain', objectPosition: 'bottom' }} />}
      {/* Summer's heart sits in front, at the square's right edge */}
      {mark === 'heart' ? <img src={ringUri} width={190} height={190} style={{ position: 'absolute', left: 1010, top: 330 }} /> : null}
      {/* The words */}
      <div style={{ position: 'absolute', left: 90, top: 0, width: 540, height: H, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: 80 }}>
        <div style={{ fontFamily: 'Cormorant', fontWeight: 600, fontSize: yearCard ? 132 : 120, lineHeight: 0.95 }}>{big}</div>
        {title ? <div style={{ fontFamily: 'Cormorant', fontWeight: 600, fontSize: title.length > 28 ? 44 : 52, lineHeight: 1.05, marginTop: 14, color: INK }}>{title}</div> : null}
        <div style={{ display: 'flex', alignItems: 'center', marginTop: title ? 28 : 34 }}>
          {seasons.slice(0, 4).map((x, i) => {
            const now = i === at;
            return (
              <div key={x.key} style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ width: now ? 28 : 20, height: now ? 28 : 20, borderRadius: 28, background: now || yearCard ? TERRA : CREAM, border: `2.5px solid ${now || yearCard ? TERRA : OCHRE}` }} />
                {i < 3 ? <div style={{ width: 54, height: 2.5, background: OCHRE, margin: '0 10px' }} /> : null}
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: 'Cormorant', fontStyle: 'italic', fontSize: title ? 42 : 50, color: TERRA, marginTop: title ? 24 : 34, borderTop: `2px solid ${OCHRE}`, paddingTop: 22, lineHeight: 1.1 }}>{theme}</div>
      </div>
    </div>,
    {
      width: W, height: H,
      fonts: [{ name: 'Cormorant', data: serif, weight: 600, style: 'normal' }, { name: 'Cormorant', data: italic, weight: 500, style: 'italic' }, { name: 'Inter', data: sans, weight: 600, style: 'normal' }],
      headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400' },
    },
  );
}
