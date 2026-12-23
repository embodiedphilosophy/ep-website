// Audit steps 8 and 9: ONE loader that landing pages and cards both read, so a page and a card say the same thing about a program: how many sessions,
// which days, what time, how long each one is. The rules are in lib/coursefacts.js (pure; the same text as ep-ops/lib/coursefacts.js). Two switches, both
// OFF unless set in Vercel (the website project):
//   LANDING_FROM_COURSE  unset/off: a landing page is drawn exactly as before   shadow: the differences are logged, the page is unchanged   on: the page says what the program says
//   CARDS_FROM_COURSE    the same for the cards on /courses and /events (the catalog row and the hand-made "Upcoming programs" cards)
// With a switch off none of this runs: no sheet is read, no object is copied, and what comes back is the very thing that went in.
// A program with no session length is flagged and its length left alone: never 90 minutes.
import { calendarConfigured, loadCalendar } from './calendar';
import { readRange, toObjects } from './google';
import { factsOf, modeOf, reconcile, logLine, cardPatch, nyToday } from './coursefacts';

export const landingMode = () => modeOf(process.env.LANDING_FROM_COURSE);
export const cardsMode = () => modeOf(process.env.CARDS_FROM_COURSE);

// The program's facts (its sessions on the website; for each track the usual length, so a length that is only the kind's usual is told apart)
async function loaded() {
  const [cal, defs] = await Promise.all([loadCalendar(), readRange(process.env.CALENDAR_SHEET_ID, "'Track Defaults'!A1:T50").catch(() => [])]);
  return { cal, kindUsual: Object.fromEntries(toObjects(defs).filter(d => d.track).map(d => [String(d.track).toUpperCase(), d.duration])) };
}
const factsFrom = ({ cal, kindUsual }, series) => series ? factsOf(cal.filter(e => e.series === series || e.sched_id === series), { kindUsual }) : null;
export async function courseFacts(series) { return calendarConfigured() ? factsFrom(await loaded(), series) : null; }

// A landing page's content, drawn from its program. Off: the same object back, nothing read.
export async function drawLanding(content, series, key = series) {
  const mode = landingMode();
  if (mode === 'off' || !content || typeof content !== 'object' || !series) return content;
  try {
    const facts = await courseFacts(series);
    if (!facts || !facts.count) return content;
    const r = reconcile(content, facts);
    if (r.differences.length) console.log(logLine('landing-shadow', key, r.differences));
    return mode === 'on' ? r.content : content;
  } catch (e) { console.error('Landing page from the program: the page’s own words are shown', e.message); return content; }
}

// The series a catalog card belongs to: its landing page's own (the page names the program), else an entry whose id is the program's series
async function seriesOf(o, ctx) {
  const slug = String(o.pageUrl || '').match(/^(?:https?:\/\/[^/]+)?\/lp\/([a-z0-9-]+)/i)?.[1];
  if (slug) { const r = ctx.landing.find(x => x.slug === slug); if (r?.series) return r.series; }
  return ctx.cal.some(e => e.series === o.id) ? o.id : '';
}
const slotsOf = o => ({ length: o.length, whenLabel: o.whenLabel, promise: o.promise, description: o.description });
const patched = (o, p) => ({ ...o, ...(p.next ? { next: p.next } : {}), ...(p.startTime ? { startTime: p.startTime } : {}), ...(p.texts || {}) });

// The catalog's cards, drawn from their programs. Off: the very same array back, nothing read.
export async function drawCards(items) {
  const mode = cardsMode();
  if (mode === 'off' || !items?.length || !calendarConfigured()) return items;
  try {
    const { landingRows } = await import('./lp/content');
    const ctx = { ...(await loaded()), landing: await landingRows().catch(() => []) }, today = nyToday();
    return await Promise.all(items.map(async o => {
      const series = await seriesOf(o, ctx);
      const facts = series ? factsFrom(ctx, series) : null;
      if (!facts?.count) return o;
      const { differences, patch } = cardPatch({ next: o.next, startTime: o.startTime, priceLabel: o.priceLabel, texts: slotsOf(o) }, facts, today);
      if (differences.length) console.log(logLine('cards-shadow', o.id, differences));
      return mode === 'on' && Object.keys(patch).length ? patched(o, patch) : o;
    }));
  } catch (e) { console.error('Cards from the program: the cards are shown as they are', e.message); return items; }
}

// The hand-made "Upcoming programs" cards (app/courses/programs.js) found by the page they open: { '/lp/many-faces-of-kali': facts }. Off: {} and nothing read.
export async function handCardFacts(hrefs) {
  if (cardsMode() === 'off' || !calendarConfigured()) return {};
  try {
    const { landingRows } = await import('./lp/content');
    const pages = (await import('./lp/pages')).default, ctx = { ...(await loaded()), landing: await landingRows().catch(() => []) };
    const out = {};
    for (const href of hrefs) {
      const slug = href.replace(/^\/lp\//, ''), series = ctx.landing.find(r => r.slug === slug)?.series || pages.find(p => p.slug === slug)?.series;
      const facts = series ? factsFrom(ctx, series) : null;
      if (facts?.count) out[href] = facts;
    }
    return out;
  } catch (e) { console.error('Cards from the program: the hand-made cards are shown as they are', e.message); return {}; }
}
// One hand-made card drawn from its program's facts (a card is { date, time, meta, promise, price, … })
export function drawHandCard(p, facts, today) {
  if (!facts) return p;
  const { differences, patch } = cardPatch({ next: p.date, startTime: p.time, priceLabel: p.price, texts: { meta: p.meta, promise: p.promise } }, facts, today);
  if (differences.length) console.log(logLine('cards-shadow', p.id || p.href, differences));
  if (cardsMode() !== 'on') return p;
  return { ...p, ...(patch.next ? { date: patch.next } : {}), ...(patch.startTime ? { time: patch.startTime } : {}), ...(patch.texts || {}) };
}
