import PageHero from '@/components/PageHero';
import Events from '@/components/Events';
import { getSite } from '@/lib/content';
import EventSignup from '@/components/EventSignup';
import ReplayPlayer from '@/components/ReplayPlayer';
import { getEvents, getPastEvents } from '@/lib/events';
import { longDate } from '@/lib/dates';
import { landingRow, merged } from '@/lib/lp/content';
import DEFAULTS from './content';

// The page's words are edited in Ops (any Living Room Lecture → Landing page) and saved to the "Site Landing Pages" tab
// (slug living-room-lectures); until then, or when the tab can't be read, it shows content.js. The lectures are the sheet's own.
export const revalidate = 300;
const SLUG = 'living-room-lectures';
async function content() {
  const row = await landingRow(SLUG).catch(() => null);
  return merged(DEFAULTS, row?.content);
}
export async function generateMetadata() {
  const c = await content();
  return { title: c.meta?.title || DEFAULTS.meta.title, description: c.meta?.description || DEFAULTS.meta.description };
}
const FORM = process.env.NEXT_PUBLIC_KIT_FORM_LRL || process.env.NEXT_PUBLIC_KIT_FORM_LETTER;
const names = t => String(t || '').split(',').map(s => s.trim()).filter(Boolean);
const withLine = t => { const n = names(t); return n.length ? 'With ' + (n.length > 1 ? n.slice(0, -1).join(', ') + ' & ' + n.at(-1) : n[0]) : ''; };

export default async function LivingRoomLectures() {
  const [site, c] = await Promise.all([getSite(), content()]);
  const h = c.hero || {}, up = c.upcoming || {}, pa = c.past || {};
  const upcoming = (await getEvents()).filter(e => e.program === 'lrl');
  const past = (await getPastEvents()).filter(e => e.program === 'lrl' && e.video_id);
  const next = upcoming[0];
  return (
    <>
      <PageHero eyebrow={h.eyebrow} title={h.title || DEFAULTS.hero.title} img="lady-hair" ground="vermilion" ring="#F2E9D8" lede={h.lede}>
        {next && <p className="upnext" style={{ marginTop: 18 }}><b>{h.next_label || DEFAULTS.hero.next_label}</b> {next.title.replace(/^Living Room Lecture:\s*/, '')}, {longDate(next.date)}{next.time ? `, ${next.time}` : ''}</p>}
        <div className="capture" id="signup" style={{ marginTop: 22 }}>
          <EventSignup formId={FORM} eventId={next?.zoom?.toUpperCase?.() === 'TRUE' ? next.id : undefined}
            success={next?.zoom?.toUpperCase?.() === 'TRUE' ? (h.signed_up_zoom || DEFAULTS.hero.signed_up_zoom) : (h.signed_up || DEFAULTS.hero.signed_up)} />
          {h.hint && <div className="hint">{h.hint}</div>}
        </div>
      </PageHero>

      <section className="sec"><div className="wrap">
        <div className="sec-head">{up.eyebrow && <span className="eyebrow">{up.eyebrow}</span>}<h2>{up.heading || DEFAULTS.upcoming.heading}</h2></div>
        <Events events={upcoming} limit={12} hideFilters links={site.links} photos={site.photos} />
      </div></section>

      <section className="sec path" id="past"><div className="wrap">
        <div className="sec-head">{pa.eyebrow && <span className="eyebrow">{pa.eyebrow}</span>}<h2>{pa.heading || DEFAULTS.past.heading}</h2>
          {pa.text && <p>{pa.text}</p>}</div>
        {past.length === 0 ? (
          <div className="events-empty">{pa.empty || DEFAULTS.past.empty} <a href="#signup">Sign up</a> to hear when they’re available.</div>
        ) : (
          <div className="past-grid">
            {past.map(e => (
              <article className="past" key={e.id || e.title + e.date}>
                <ReplayPlayer videoId={e.video_id} title={e.title} previewMinutes={Number(e.preview_minutes) || 15} formId={FORM} />
                <div className="past-meta">{longDate(e.date)}</div>
                <h3>{e.title.replace(/^Living Room Lecture:\s*/, '')}</h3>
                {e.teachers && <div className="past-with">{withLine(e.teachers)}</div>}
                {e.summary && <p>{e.summary}</p>}
              </article>
            ))}
          </div>
        )}
      </div></section>
    </>
  );
}
