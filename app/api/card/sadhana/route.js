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
  fall: { title: 'The Heart of Recognition', img: 'yogi-shiva', ground: 'slate' },
  winter: { title: 'The Many Faces of Kālī', img: 'https://openaccess-cdn.clevelandart.org/2003.110.a/2003.110.a_web.jpg', ground: 'vermilion' },
  spring: { title: 'The Philosophy of Poetry', img: 'woman-music', ground: 'navy' },
  summer: { title: 'The Sahṛdaya Meditation Summer Retreat', img: 'savitri-yama', ground: 'saffron' },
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
  // A fetched painting sits framed in the disc; a cutout stands on the disc's lower edge
  const framed = !!cut?.buf, art = framed ? uri(cut.buf, cut.type) : uri(cut);
  const caps = { fontFamily: 'Inter', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 4 };

  const CREAM2 = '#EFE2C6', PALE = '#F4EAD5';
  const ringsSvg = `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" fill="none" stroke="rgba(244,234,213,0.38)" stroke-width="1.6"><circle cx="300" cy="300" r="292"/><circle cx="300" cy="300" r="252"/><circle cx="300" cy="300" r="212"/></svg>`).toString('base64')}`;
  // The workshop cards' pattern (components/opensessions): the painting in the middle on a cream disc with rings and a bindu,
  // the season on the left (low, clear of the date overlay), the title on the right, over the term's riso-grain ground.
  return new ImageResponse(
    <div style={{ width: W, height: H, display: 'flex', position: 'relative', color: PALE }}>
      <img src={uri(groundPng)} width={700} height={700} style={{ position: 'absolute', left: 0, top: 0 }} />
      <img src={uri(groundPng)} width={700} height={700} style={{ position: 'absolute', left: 600, top: 0 }} />
      <div style={{ position: 'absolute', left: 26, top: 26, width: W - 52, height: H - 52, border: '1.5px solid rgba(244,234,213,0.45)', display: 'flex' }} />
      {/* middle: rings, disc, painting, bindu */}
      <img src={ringsSvg} width={640} height={640} style={{ position: 'absolute', left: 280, top: 30 }} />
      <div style={{ position: 'absolute', left: 365, top: 115, width: 470, height: 470, borderRadius: 470, background: CREAM2, border: `7px solid ${PALE}`, overflow: 'hidden', display: 'flex', alignItems: framed ? 'center' : 'flex-end', justifyContent: 'center' }}>
        {framed
          ? <img src={art} width={470} height={470} style={{ objectFit: 'cover', objectPosition: '50% 30%' }} />
          : <img src={art} width={430} height={432} style={{ objectFit: 'contain', objectPosition: 'bottom' }} />}
      </div>
      <div style={{ position: 'absolute', left: 588, top: 100, width: 26, height: 26, borderRadius: 26, background: '#C4472B', border: `6px solid ${PALE}` }} />
      {/* left: the season, low */}
      <div style={{ position: 'absolute', left: 26, top: 0, width: 330, height: H, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 96 }}>
        <div style={{ fontFamily: 'Cormorant', fontWeight: 600, fontSize: yearCard ? 70 : 78, lineHeight: 1 }}>{big}</div>
        <div style={{ ...caps, fontSize: 15, letterSpacing: 4, marginTop: 18, opacity: 0.85 }}>Sādhana School</div>
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 22 }}>
          {seasons.slice(0, 4).map((x, i) => {
            const now = i === at;
            return (
              <div key={x.key} style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ width: now ? 18 : 12, height: now ? 18 : 12, borderRadius: 18, background: now || yearCard ? PALE : 'rgba(244,234,213,0)', border: `2px solid ${PALE}` }} />
                {i < 3 ? <div style={{ width: 26, height: 2, background: 'rgba(244,234,213,0.6)', margin: '0 6px' }} /> : null}
              </div>
            );
          })}
        </div>
      </div>
      {/* right: the title, and the year's theme */}
      <div style={{ position: 'absolute', left: 870, top: 0, width: 300, height: H, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ fontFamily: 'Cormorant', fontStyle: 'italic', fontSize: (yearCard ? theme : title).length > 26 ? 40 : 46, lineHeight: 1.12 }}>{yearCard ? theme : title}</div>
        {yearCard ? null : <div style={{ ...caps, fontSize: 13, letterSpacing: 3, marginTop: 22, opacity: 0.8, lineHeight: 1.6 }}>{theme}</div>}
      </div>
    </div>,
    {
      width: W, height: H,
      fonts: [{ name: 'Cormorant', data: serif, weight: 600, style: 'normal' }, { name: 'Cormorant', data: italic, weight: 500, style: 'italic' }, { name: 'Inter', data: sans, weight: 600, style: 'normal' }],
      headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400' },
    },
  );
}
