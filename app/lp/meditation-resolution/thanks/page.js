import MedresThanks from '@/components/MedresThanks';
import { getEvents, todayET } from '@/lib/events';
import { getSite } from '@/lib/content';
import { medresPlans } from '@/lib/lp/medres';

// Where Kit sends Meditation Resolution 2027 buyers after checkout (set in the Kit product: "After purchase → redirect"). Confirmation
// first, then the reason to keep going after Jan 5 and the two ways to: the Meditation Pass or Wisdom School, with what they gave
// taken off until Sun Jan 17 (lib/lp/medres.js; the gift is looked up in the browser from /api/lp/medres-gift).
// Design: the "Meditation Resolution thank-you" page of Jake's Claude Design canvas.
export const revalidate = 300;
export const metadata = { title: 'You’re in: Meditation Resolution 2027 — Embodied Philosophy', robots: { index: false, follow: false } };

const isMM = e => e.series === 'meditation-mondays';
const isSeminar = e => e.track === 'WSQ' || /workshop|seminar|book club|quarterly/i.test(e.title || '');
const longDay = d => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(d + 'T12:00:00Z'));

// The dashboard button goes to Circle (ss.), where the MedRes Zoom links, replays and any add-ons live; not the sheet's sign-in link,
// which still points at the legacy platform.
export default async function Page() {
  const [site, events] = await Promise.all([getSite(), getEvents().catch(() => [])]);
  // January's Wisdom School lecture (The Attention Project opens), from the Master Schedule once it's in Ops
  const lec = events.filter(e => e.program === 'wisdom' && !isMM(e) && !isSeminar(e) && e.date > '2027-01-05' && e.date < '2027-02-01')
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const lecture = lec ? { when: `${longDay(lec.date)}${lec.time ? `, ${lec.time}` : ''}`, title: lec.title } : null;
  return <MedresThanks base={medresPlans({ site, gift: 0, today: todayET() })} lecture={lecture}
    passMonthly={site.prices.meditationMonthly} dashboard="https://ss.embodiedphilosophy.com/" />;
}
