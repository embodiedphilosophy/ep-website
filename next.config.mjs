import { readFileSync } from 'node:fs';
/** @type {import('next').NextConfig} */

// When the old WordPress site is moved to its own subdomain (e.g. https://archive.embodiedphilosophy.com),
// set ARCHIVE_ORIGIN in Vercel. Any old URL the new site doesn't have (articles, author pages, etc.)
// is then served from the archive automatically, so no old link breaks.
const ARCHIVE = process.env.ARCHIVE_ORIGIN;

// The team dashboard and teacher onboarding now live in their own project (ep-ops). Once OPS_ORIGIN is set
// (https://ops.embodiedphilosophy.com), old /ops and /teach links, including sign-in links already in
// people's inboxes, forward there.
const OPS = process.env.OPS_ORIGIN?.replace(/\/$/, '');

// Archived articles whose address also ends in a number (mostly "-2" reposts). They must not be caught by the
// podcast-episode redirect below; they fall through to the archive instead.
const ARTICLE_SLUGS = JSON.parse(readFileSync(new URL('./data/archive-article-slugs.json', import.meta.url), 'utf8'))
  .flatMap(s => { const e = encodeURIComponent(s); return e === s ? [s] : [s, e, e.toLowerCase()]; });
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NOT_ARTICLE = `(?!(?:${ARTICLE_SLUGS.map(escapeRe).join('|')})$)`;

const nextConfig = {
  // The certificate PDF reads its fonts from disk (lib/ce/pdf.js)
  outputFileTracingIncludes: { '/api/ce/certificate/[id]': ['./lib/ce/fonts/**'], '/api/thumb/meditation': ['./lib/ce/fonts/**', './lib/hub/thumb-art/**'], '/api/card/wisdom': ['./lib/wscards/**'], '/api/card/sadhana': ['./lib/ce/fonts/**', './lib/sscards/**'] },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        // Kalighat cutouts live in public/ (copied from the Practice Report app).
        { source: '/kalighat/:file', destination: '/:file' },
        // Teachers' supplement: a static page in public/samyama/ (Next doesn't serve index.html for a folder)
        { source: '/samyama', destination: '/samyama/index.html' },
      ],
      fallback: ARCHIVE ? [{ source: '/:path*', destination: `${ARCHIVE}/:path*` }] : [],
    };
  },
  // "This week" (Sahṛdaya Upāya) is drawn inside Circle only: no other site may frame it
  async headers() {
    return [
      { source: '/school/sahrdaya-upaya/this-week', headers: [{ key: 'Content-Security-Policy', value: 'frame-ancestors https://ss.embodiedphilosophy.com https://embodied-philosophy.circle.so' }] },
      // Today's Pañcāṅga is framed inside Circle (and by the site itself). No X-Frame-Options anywhere: it would override this.
      // The Circle scripts are kept for five minutes (then checked again in the background), so a repeat visit doesn't wait on them
      // The manual PDF stays unlisted, like the page that links to it
      { source: '/school/:path*.pdf', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
      { source: '/circle/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=300, stale-while-revalidate=86400' }] },
      { source: '/today/panchanga', headers: [{ key: 'Content-Security-Policy', value: "frame-ancestors 'self' https://ss.embodiedphilosophy.com https://*.circle.so" }] },
    ];
  },
  async redirects() {
    const r = (source, destination) => ({ source, destination, permanent: true });
    const ops = OPS ? ['/ops', '/ops/:path*', '/teach', '/teach/:path*', '/api/ops/verify']
      .map(p => ({ source: p, destination: `${OPS}${p}`, permanent: false })) : [];
    return [
      ...ops,
      // Podcast
      r('/chitheads', '/podcast'),
      r('/chitheads/:path*', '/podcast'),
      r('/type/audio', '/podcast'),
      r('/type/audio/:path*', '/podcast'),
      // Old podcast episode posts end in the episode number, e.g. /what-karma-actually-means-with-philip-goldberg-184/
      // (archived articles that also end in a number are excluded, see ARTICLE_SLUGS)
      r(`/:slug(${NOT_ARTICLE}[a-z0-9%-]+-\\d{1,3})`, '/podcast'),
      // Landing pages moved under /lp/
      r('/hamsa-sadhana', '/lp/hamsa-sadhana'),
      r('/tibetan-book-of-the-dead', '/lp/tibetan-book-of-the-dead'),
      r('/navaratri', '/lp/navaratri'),
      r('/christian-mysticism', '/lp/christian-mysticism'),
      // The whole-series page was renamed SLBT Workshops (Dec 2026)
      r('/lp/open-sessions', '/lp/slbt-workshops'),
      // Short links shared for the Costa Rica retreat
      r('/way-of-the-waves', '/lp/way-of-the-waves'),
      r('/costa-rica', '/lp/way-of-the-waves'),
      r('/retreat', '/lp/way-of-the-waves'),
      // Programs
      r('/wisdom-school-courses', '/wisdom-school'),
      r('/wisdom-school-courses/:path*', '/wisdom-school'),
      r('/certificate-programs', '/wisdom-school'),
      r('/certificate-programs/:path*', '/wisdom-school'),
      // Tarka issues now live on tarkajournal.com
      r('/journals', 'https://www.tarkajournal.com'),
      r('/journals/:path*', 'https://www.tarkajournal.com'),
      // Get involved
      r('/submissions', '/contribute'),
      r('/submissions/:path*', '/contribute'),
    ];
  },
};
export default nextConfig;
