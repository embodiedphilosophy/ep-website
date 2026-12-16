import './links.css';

// The link in bio (Instagram): our main pages, then the feed's pictures again, each opening the link its post points to.
// Everything comes from the Ops dashboard's public, read-only /api/links (the EP Social Engine sheet), refreshed every 5 minutes.
// Staff change the buttons on Ops → Instagram Feed (Link in bio) and each post's link in its pop-up ("Where it leads").
export const revalidate = 300;
export const metadata = {
  title: 'Embodied Philosophy — Links',
  description: 'Courses, practice and the latest from Embodied Philosophy on Instagram.',
  alternates: { canonical: '/links' },
};

const OPS = (process.env.OPS_ORIGIN || 'https://ops.embodiedphilosophy.com').replace(/\/$/, '');
const FALLBACK = [
  { label: 'Upcoming courses & events', url: '/events' },
  { label: 'Sādhana School', url: '/sadhana-school' },
  { label: 'Wisdom School', url: '/wisdom-school' },
  { label: 'CHITHEADS podcast', url: '/podcast' },
];

async function loadLinks() {
  try {
    const r = await fetch(`${OPS}/api/links`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`Ops answered ${r.status}`);
    const j = await r.json();
    return { buttons: j.buttons?.length ? j.buttons : FALLBACK, posts: Array.isArray(j.posts) ? j.posts : [] };
  } catch (e) {
    console.error('Link in bio: Ops unreachable', e.message);
    return { buttons: FALLBACK, posts: [] };
  }
}

// Our own pages open in the same tab (with Instagram's source kept for the stats); anything else opens in a new one
const own = url => /^\/(?!\/)/.test(url) || /^https:\/\/(www\.)?embodiedphilosophy\.com(\/|$)/.test(url);
const tagged = url => {
  try {
    const u = new URL(url, 'https://www.embodiedphilosophy.com');
    if (!own(url) || u.searchParams.has('utm_source')) return url;
    u.searchParams.set('utm_source', 'instagram'); u.searchParams.set('utm_medium', 'social'); u.searchParams.set('utm_campaign', 'link_in_bio');
    return /^\//.test(url) ? u.pathname + u.search + u.hash : u.toString();
  } catch { return url; }
};
const ext = url => (own(url) ? {} : { target: '_blank', rel: 'noopener noreferrer' });

export default async function LinksPage() {
  const { buttons, posts } = await loadLinks();
  return (
    <div className="lib-page">
      <header className="lib-head">
        <a href="/" aria-label="Embodied Philosophy home"><img src="/brand/ep-mark-black.png" alt="" width="57" height="60" /></a>
        <h1>Embodied Philosophy</h1>
        <a className="lib-handle" href="https://www.instagram.com/embodiedphilosophy/" target="_blank" rel="noopener noreferrer">@embodiedphilosophy</a>
      </header>
      <nav className="lib-buttons" aria-label="Our main pages">
        {buttons.map(b => <a key={b.label} href={tagged(b.url)} {...ext(b.url)}>{b.label}</a>)}
      </nav>
      {posts.length > 0 && (
        <section aria-label="From our Instagram">
          <h2 className="lib-sub">Tap a post to go to its link</h2>
          <ul className="lib-grid">
            {posts.map(p => (
              <li key={p.id}><a href={tagged(p.href)} {...ext(p.href)} aria-label={p.alt}>
                <img src={`${OPS}${p.img}`} alt={p.alt} loading="lazy" decoding="async" width="320" height="400" />
              </a></li>
            ))}
          </ul>
        </section>
      )}
      <p className="lib-foot"><a href="/">embodiedphilosophy.com</a></p>
    </div>
  );
}
