import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const runtime = 'nodejs';

// A 1200×700 Course Library tile for a Sādhana School term: /api/card/term?id=many-faces-of-kali. Shown whole in the
// Upcoming Programs card, whose red date box sits over the top-left corner, so nothing is drawn there (the left third, down to
// about y=330): the words sit low on the left, the framed painting on the right. The painting is fetched from its museum when
// the tile is drawn; if it can't be reached the frame is drawn empty rather than failing.
const TERMS = {
  'many-faces-of-kali': {
    season: 'Winter', title: 'The Many Faces of Kālī', year: 'The Path of Recognition', dot: 1,
    image: 'https://openaccess-cdn.clevelandart.org/2003.110.a/2003.110.a_web.jpg',
  },
};
const W = 1200, H = 700;
const PAPER = '#F6EFE2', INK = '#1E1A14', RED = '#A5432A', MUTE = '#B9A888', MAT = '#26221C';
const file = f => readFile(path.join(process.cwd(), 'lib/wscards/fonts', f));
const cache = new Map();
const once = (k, f) => { if (!cache.has(k)) cache.set(k, f().catch(e => { cache.delete(k); throw e; })); return cache.get(k); };
// Cormorant: the plain Latin file and the accented one (ā, ī), the same family as the website's headings
const FONTS = [['CGL', 'cormorant-garamond-latin-500-normal.woff', 'normal'], ['CGL', 'cormorant-garamond-latin-500-italic.woff', 'italic'], ['CG', 'cormorant-garamond-latin-ext-400-normal.woff', 'normal'], ['CG', 'cormorant-garamond-latin-ext-400-italic.woff', 'italic'], ['PM', 'ibm-plex-mono-500-normal.woff', 'normal']];

async function picture(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const type = r.headers.get('content-type') || 'image/jpeg';
    if (!/jpe?g|png/.test(type)) return null;
    return `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`;
  } catch { return null; }
}

export async function GET(req) {
  const q = new URL(req.url).searchParams;
  const t = TERMS[q.get('id')];
  if (!t) return new Response('Not found', { status: 404 });
  const [fonts, img] = await Promise.all([
    Promise.all(FONTS.map(([name, f, style]) => once(f, () => file(f)).then(data => ({ name, data, style, weight: name === 'CG' ? 400 : 500 })))),
    once(`img-${t.image}`, async () => { const x = await picture(t.image); if (!x) throw new Error('no picture'); return x; }).catch(() => null), // only a picture that came is kept
  ]);
  const dots = ['Fall', 'Winter', 'Spring', 'Summer'];
  return new ImageResponse(
    <div style={{ width: W, height: H, display: 'flex', background: PAPER, color: INK }}>
      <div style={{ width: 620, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '0 0 92px 100px' }}>
        <div style={{ fontFamily: 'CGL, CG', fontSize: 108, lineHeight: 0.9 }}>{t.season}</div>
        <div style={{ fontFamily: 'CGL, CG', fontSize: 48, lineHeight: 1.1, marginTop: 10 }}>{t.title}</div>
        <div style={{ display: 'flex', alignItems: 'center', marginTop: 28 }}>
          {dots.map((d, i) => <div key={d} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ width: i === t.dot ? 26 : 16, height: i === t.dot ? 26 : 16, borderRadius: 26, background: i === t.dot ? RED : PAPER, border: `2px solid ${i === t.dot ? RED : MUTE}` }} />
            {i < dots.length - 1 ? <div style={{ width: 46, height: 2, background: MUTE, margin: '0 8px' }} /> : null}
          </div>)}
        </div>
        <div style={{ width: 440, height: 2, background: MUTE, marginTop: 26 }} />
        <div style={{ fontFamily: 'CGL, CG', fontStyle: 'italic', fontSize: 40, color: RED, marginTop: 18 }}>{t.year}</div>
      </div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '96px 100px 96px 0', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 50, top: 120, right: 120, bottom: 70, display: 'flex', background: MAT }} />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 360, height: 500, background: '#FFFDF8', border: `3px solid ${PAPER}`, boxShadow: '0 0 0 2px #D8C9AE' }}>
          {img ? <img src={img} width={344} height={484} style={{ objectFit: 'contain' }} /> : null}
        </div>
      </div>
    </div>,
    { width: W, height: H, fonts, headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' } },
  );
}
