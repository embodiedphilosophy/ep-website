// Stand-ins for "Upcoming Programs" on the Course Library. The real source is Ops › Website › Course Library: tick
// "Show it under Upcoming Programs" on an entry. As soon as any entry is ticked, these are no longer shown, and this file can go.
// Words follow each landing page (/lp/meditation-resolution, /wisdom-school, /lp/many-faces-of-kali).
// A card drops off by itself once its start date has passed.
// Times are US Eastern. The keynote's time comes from its row in Ops (the Jan 12 Wisdom School lecture) when one is set.

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const longDay = d => `${DOW[new Date(d + 'T12:00:00Z').getUTCDay()]}, ${MON[+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}`;
const startsLine = (date, time) => `Starts ${longDay(date)}${time ? ` at ${time}` : ''}`;

const KEYNOTE_DATE = '2027-01-12';

export function upcomingPrograms(today, wisdomEvents = []) {
  const keynote = wisdomEvents.find(e => e.date === KEYNOTE_DATE);
  const list = [
    {
      id: 'meditation-resolution', date: '2027-01-01', time: '9am ET',
      label: 'Special Event · New Year’s Challenge',
      title: 'Meditation Resolution',
      promise: 'Begin 2027 in practice: five guided meditations on dhāraṇā, dhyāna and samādhi, and five lectures on how the world’s traditions have practised them.',
      meta: 'Jan 1–5 · 5 meditations · 5 lectures · live on Zoom',
      price: 'Pay what you can', cta: 'Save your spot',
      href: '/lp/meditation-resolution', cover: '/mr27/collage-01.webp',
    },
    {
      id: 'attention-project-keynote', date: KEYNOTE_DATE, time: String(keynote?.time || '').trim(),
      label: 'Opening Keynote · The Attention Project',
      title: 'A Scattered Mind in the Modern World',
      promise: 'Where did my attention go? The first live lecture of Wisdom School 2027 opens a twelve-month inquiry into attention.',
      meta: 'Wisdom School 2027 · live on Zoom, recorded',
      price: 'With Wisdom School', cta: 'Become a Member',
      href: `/wisdom-school?event=${KEYNOTE_DATE}`, cover: '/mirror.webp',
    },
    {
      id: 'many-faces-of-kali', date: '2027-01-27', time: '9am ET',
      label: 'Winter 2027 · Sādhana School',
      title: 'The Many Faces of Kālī',
      promise: 'An eight-week sādhana with the fierce Mother: scholars, practitioners and devotees each show you a different face of her.',
      meta: 'with Tova Olsson & Nataraj Chaitanya · 8 Wednesdays',
      price: '$497', cta: 'Enroll Now',
      href: '/lp/many-faces-of-kali', cover: 'https://openaccess-cdn.clevelandart.org/2003.110.a/2003.110.a_web.jpg',
    },
  ];
  return list.filter(p => p.date >= today).map(p => ({ ...p, when: startsLine(p.date, p.time) }));
}
