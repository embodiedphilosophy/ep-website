// The programmes that head "Upcoming Programs" on the Course Library, before the one-off workshops.
// Course Library entries marked "Show it under Upcoming Programs" in Ops come first (Meditation Resolution 2027, Dec 20 2026);
// the cards below are written here until their programmes have such an entry. Words follow each landing page.
// A card drops off by itself once its start date has passed.
// Times are US Eastern. The Wisdom School card is always the next monthly lecture (track WSML in the Master Schedule): its
// title, question and time come from that row in Ops, and its picture is drawn from the same words (lib/wscards).

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const longDay = d => `${DOW[new Date(d + 'T12:00:00Z').getUTCDay()]}, ${MON[+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}`;
const startsLine = (date, time) => `Starts ${longDay(date)}${time ? ` at ${time}` : ''}`;

import { cardUrl } from '@/lib/wscards';
import { unheld } from '@/lib/holds';
import { drawHandCard } from '@/lib/programcourse';

// The hand-made cards below open these pages; with CARDS_FROM_COURSE on, each is drawn from its program (lib/programcourse.js handCardFacts)
export const HAND_HREFS = ['/lp/meditation-resolution', '/lp/many-faces-of-kali'];

// Singular names and buttons by category (the button rule is the one Ops states under Upcoming Programs)
const SINGULAR = { special_events: 'Special Event', seasonal: 'Seasonal Sādhana', sadhana_school: 'Sādhana School', wisdom_school: 'Wisdom School', meditation_pass: 'Meditation Pass', learning_pathways: 'Learning Pathway', specialization: 'Specialization', on_demand: 'Course' };
const ctaOf = o => o.kind === 'Workshop' ? 'Sign Up' : o.programme === 'special_events' ? 'Save your spot'
  : ['sadhana_school', 'seasonal'].includes(o.programme) ? 'Enroll Now' : ['wisdom_school', 'meditation_pass'].includes(o.programme) ? 'Become a Member' : 'Sign Up';

// A Course Library entry as an Upcoming Programs card
export const entryCard = o => ({
  id: o.id, date: o.next, time: o.startTime,
  label: [SINGULAR[o.programme], o.label].filter(Boolean).join(' · '),
  title: o.title, promise: o.promise,
  meta: [o.whenLabel, o.length, o.liveLabel].filter(Boolean).join(' · '),
  price: o.priceLabel, cta: ctaOf(o),
  href: unheld(o.pageUrl || `/courses/${o.id}`), cover: o.cover,
  // A Sādhana School term gets its term card (l: the card's layout version, so a redrawn card isn't served from the cache) (the school's collage look, drawn from Ops → Seasons)
  ...(o.programme === 'sadhana_school' && /^\d{4}-\d{2}/.test(o.next || '') ? { cover: `/api/card/sadhana?k=${termOf(o.next)}&l=3`, coverBg: '#FAF5EB', coverFit: 'cover' } : {}),
});
// The term a date falls in: Jan–Mar Winter, Apr–Jun Spring, Jul–Sep Summer, Oct–Dec Fall
const termOf = d => `${['winter', 'spring', 'summer', 'fall'][Math.floor((+d.slice(5, 7) - 1) / 3)]}-${d.slice(0, 4)}`;

export function upcomingPrograms(today, wisdomEvents = [], items = [], handFacts = {}) {
  // The next Wisdom School lecture (the first of the year is the Attention Project's opening keynote)
  const lecture = wisdomEvents.filter(e => String(e.track).toUpperCase() === 'WSML' && e.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
  const ly = lecture ? Number(lecture.date.slice(0, 4)) : 0, lm = lecture ? Number(lecture.date.slice(5, 7)) : 0;
  const lTitle = String(lecture?.public_title || lecture?.title || '').trim();
  const list = [
    // Kept here as well (Dec 20 2026): the Ops entry's start date is "Jan 1–5", not a date, so it dropped off the strip. The Ops entry
    // replaces this card as soon as it is marked for Upcoming Programs with a start date (same page, so only one shows).
    {
      id: 'meditation-resolution', date: '2027-01-01', time: '9am ET',
      label: 'Special Event · New Year’s Challenge',
      title: 'Meditation Resolution',
      promise: 'Begin 2027 in practice: five guided meditations on dhāraṇā, dhyāna and samādhi, and five lectures on how the world’s traditions have practised them.',
      meta: 'Jan 1–5 · 5 meditations · 5 lectures · live on Zoom',
      price: 'Pay what you can', cta: 'Save your spot',
      href: '/lp/meditation-resolution', cover: '/mr27/collage-01.webp', coverBg: '#2A234E', // the collage's own navy, edge to edge
    },
    ...(lecture ? [{
      id: `wisdom-lecture-${lecture.date}`, date: lecture.date, time: String(lecture.time || '').trim(),
      label: lm === 1 ? 'Opening Keynote · The Attention Project' : `Wisdom School · Lecture ${String(lm).padStart(2, '0')} of 12`,
      title: lTitle,
      promise: lm === 1 ? 'Where did my attention go? The first live lecture of Wisdom School 2027 opens a twelve-month inquiry into attention.'
        : `${String(lecture.public_note || lecture.note || '').trim() ? `“${String(lecture.public_note || lecture.note).trim()}” ` : ''}This month’s live lecture in The Attention Project.`,
      meta: `Wisdom School ${ly} · live on Zoom, recorded`,
      price: 'With Wisdom School', cta: 'Become a Member',
      href: `/wisdom-school?event=${lecture.date}`, cover: `${cardUrl(ly, lm, lTitle)}&s=tile&l=2`, coverBg: '#EEE9DE', coverFit: 'contain', // l: the tile's layout version
    }] : []),
    {
      id: 'many-faces-of-kali', date: '2027-01-27', time: '9am ET',
      label: 'Winter 2027 · Sādhana School',
      title: 'The Many Faces of Kālī',
      promise: 'An eight-week sādhana with the fierce Mother: scholars, practitioners and devotees each show you a different face of her.',
      meta: 'with Tova Olsson & Nataraj Chaitanya · 8 Wednesdays',
      price: '$497', cta: 'Enroll Now',
      href: '/lp/many-faces-of-kali', cover: '/api/card/sadhana?k=winter-2027&l=3', coverBg: '#FAF5EB', coverFit: 'cover',
    },
  ];
  const fromOps = items.filter(o => o.upcoming && o.next && o.kind !== 'Workshop').map(entryCard); // workshops show below on their own
  const taken = new Set(fromOps.map(p => p.href));
  return [...fromOps, ...list.filter(p => !taken.has(p.href)).map(p => (handFacts[p.href] ? drawHandCard(p, handFacts[p.href], today) : p))].filter(p => p.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date)).map(p => ({ ...p, when: startsLine(p.date, p.time) }));
}
