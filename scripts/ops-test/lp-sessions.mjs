// No network: the Kālī landing page's session list as read from Ops (lib/lp/sessionsof.js + app/lp/many-faces-of-kali/sessions.js),
// with rows shaped like the live calendar on 7 Dec 2026. node scripts/ops-test/lp-sessions.mjs
import { sessionsOf } from '../../lib/lp/sessionsof.js';
import { cardsFor } from '../../app/lp/many-faces-of-kali/sessions.js';
let bad = 0; const t = (n, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', n, ok ? '' : `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`); };
const S = 'sadhana-winter-2027', row = (date, module_title, teachers, summary = '') => ({ date, series: S, module_title, teachers, summary });
const cal = [
  row('2027-03-17', '', 'Tova & Nataraj'), row('2027-02-03', "A Practitioner's Way to Kālī", 'Joseff Howells'),
  row('2027-01-27', 'Who is Goddess Kālī? An introduction to śākta sādhana', 'Tova & Nataraj'), row('2027-02-10', "Kālī's origins and evolution", 'Bihani Sarkar'),
  row('2027-02-17', 'Devotion as Practice', 'Nataraj Chaitanya'), row('2027-02-24', 'Bengal & Devotion', ''),
  row('2027-03-03', 'The Tantrik Kālī', 'Tova Olsson', 'Written in Ops.'), row('2027-03-10', 'Kālī as a Philosophical Principle', 'Jacob Kyle'),
  { date: '2027-02-01', series: 'meditation-mondays', module_title: '', teachers: 'Someone' },
];
const cards = cardsFor(sessionsOf(cal, S));
t('eight sessions, only this series, soonest first', cards.map(c => c[1]), ['Wed Jan 27', 'Wed Feb 3', 'Wed Feb 10', 'Wed Feb 17', 'Wed Feb 24', 'Wed Mar 3', 'Wed Mar 10', 'Wed Mar 17']);
t('titles are the module titles from Ops; the untitled last one is the closing', cards.map(c => c[2])[3], 'Devotion as Practice');
t('…and the last', cards[7][2], 'Closing');
t('teachers from Ops; none yet says so', [cards[1][3], cards[4][3]], ['Joseff Howells', 'Guest teacher to be announced']);
t('a description follows its session when Ops moves it (devotion now 17 Feb)', cards[3][4].startsWith('Hymns, bhakti'), true);
t('Bengal & Devotion gets the Bengal words, not the devotion ones', cards[4][4].startsWith('The Bengali'), true);
t('a description written in Ops wins', cards[5][4], 'Written in Ops.');
t('when Ops can’t be read the page keeps its own eight', cardsFor(null).length, 8);
t('no rows for the series → the page’s own list', sessionsOf(cal, 'nothing'), null);
// Two sessions on one day keep the order of their times, whatever order the sheet holds them in (Dec 18 2026)
{
  const day = [{ series: 'MR', date: '2027-01-02', time: '7:30pm ET', module_title: 'Lecture: evening', _row: 5 },
    { series: 'MR', date: '2027-01-02', time: '9am ET', module_title: 'Meditation: morning', _row: 9 },
    { series: 'MR', date: '2027-01-01', time: '12pm ET', module_title: 'Day one', _row: 12 }];
  t('same day: by time of day, then the date order', sessionsOf(day, 'MR').map(r => r.title).join(' | '), 'Day one | Meditation: morning | Lecture: evening');
}

console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
