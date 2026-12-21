// The SLBT Workshops' names from Ops (lib/opensessions/fromops.js), pure, no network:
// nothing changes until the program's sessions carry their own titles (Title Prefix = off); then titles, subtitles, dates and
// teachers follow Ops, matched in order (a moved date still finds its workshop), by date when the counts differ; practicums ignored.
// node --import ./scripts/ce-test/register.mjs scripts/lp-test/slbt-from-ops.mjs
import { overlayOps, splitTitle } from '../../lib/opensessions/fromops.js';
import { SESSIONS, withStatus, shown } from '../../components/opensessions/data.js';
let fails = 0;
const ok = (c, m, x = '') => { console.log(`${c ? 'PASS' : 'FAIL'} ${m} ${x}`); if (!c) fails++; };
const row = (s, extra = {}) => ({ series: 'ss-open-sessions', date: s.sat, title: `Open Session: ${s.title}`, module_title: s.title, teachers: s.teacher, title_prefix: '', ...extra });
const cal = SESSIONS.map(s => row(s)).concat(SESSIONS.map(s => ({ series: 'su-practicum', date: s.sun, title: 'Practicum', module_title: 'Practicum' })));

ok(JSON.stringify(splitTitle('Two Tongues: Teaching the Subtle in Secular Rooms')) === JSON.stringify({ title: 'Two Tongues', sub: 'Teaching the Subtle in Secular Rooms' }), 'a title splits at its first colon');
ok(splitTitle('Cult or Community?').sub === '', 'a title with no colon has no subtitle');
ok(overlayOps(SESSIONS, cal) === SESSIONS, 'while the program puts its name first, the code’s list is used as it is');
ok(overlayOps(SESSIONS, []) === SESSIONS, 'no calendar: the code’s list');

const off = SESSIONS.map((s, i) => row(s, { title_prefix: 'off', module_title: i === 2 ? 'Two Tongues: Teaching the Subtle in Secular Rooms' : s.title, teachers: i === 4 ? 'Tias Little' : s.teacher, date: i === 6 ? '2027-05-15' : s.sat }));
const got = overlayOps(SESSIONS, off.concat(cal.filter(e => e.series === 'su-practicum')));
ok(got[2].shownTitle === 'Two Tongues' && got[2].sub === 'Teaching the Subtle in Secular Rooms', 'switched over: the title and subtitle come from Ops', `(${got[2].shownTitle} | ${got[2].sub})`);
ok(got[2].title === SESSIONS[2].title, 'the code’s title (Stripe and Kit names) is kept apart');
ok(got[0].sub === SESSIONS[0].sub, 'a session with no subtitle in Ops keeps the code’s');
ok(got[4].teacher === 'Tias Little', 'teachers follow Ops');
ok(got[6].sat === '2027-05-15' && got[6].shownTitle === SESSIONS[6].title, 'a date moved in Ops still finds its workshop (matched in order)');
ok(got.every(s => s.page === SESSIONS.find(x => x.n === s.n).page && s.img), 'pages and pictures stay as written');
ok(shown(got[2]) === 'Two Tongues' && shown(SESSIONS[2]) === SESSIONS[2].title, 'shown() prefers the Ops title');
ok(withStatus('2027-01-01', got).find(s => s.status === 'next')?.n === 3, 'the status follows the given list');
const short = overlayOps(SESSIONS, off.slice(0, 7));
ok(short[7] === SESSIONS[7] && short[2].shownTitle === 'Two Tongues', 'counts differ: matched by date, the missing one left as written');
console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
