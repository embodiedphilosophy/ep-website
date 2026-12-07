// The Wisdom School page reads each lecture's title, subtitle and description from the Master Schedule (set in Ops,
// Programs → Calendar pop-up). Checks, on the mock only:
//  - a 2027 lecture with a Public Title replaces that month's title on the Attention Project card, and its own
//    Public Note becomes the month's question; a lecture without a note keeps the tab's question;
//  - a named lecture in a month the Annual Themes tab doesn't list is added in its place;
//  - a lecture with no Public Title changes nothing (the track's default name never reaches the card);
//  - the "Monthly lecture" list shows the subtitle and description, never the track's generic note.
// Run with the app built and started against the mock (bash run.sh, with REVALIDATE_SECRET=mock-secret exported first).
const M = process.env.M || 'http://localhost:4555', U = 'http://localhost:3100';
let bad = 0; const ck = (n, c, x = '') => { if (!c) { bad++; console.log('FAIL', n, x); } else console.log('ok  ', n); };
const get = async range => (await (await fetch(`${M}/v4/spreadsheets/mock-sheet/values/${encodeURIComponent(range)}`)).json()).values;
const append = (tab, values) => fetch(`${M}/v4/spreadsheets/mock-sheet/values/${encodeURIComponent(`'${tab}'!A1`)}:append`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ values }) });
const row = (head, o) => head.map(h => o[h] ?? '');

const sH = (await get("'Schedule'!A4:ZZ4"))[0], dH = (await get("'Event Details'!A4:ZZ4"))[0];
if (!sH || !dH) { console.log('FAIL the mock has no Schedule / Event Details headers'); process.exit(1); }
const L = [
  { ID: 'E901', Date: '2027-01-05', title: 'Where Did My Attention Go?', note: 'What scatters the mind?', summary: 'Why the mind wanders, and what the traditions do about it.', who: 'Abha Rajbhandari' },
  { ID: 'E902', Date: '2027-02-02', title: 'Who Is Harvesting My Attention?', note: '', summary: '', who: '' },
  { ID: 'E903', Date: '2027-03-02', title: 'Learning to Hold', note: 'Can I stay with one thing?', summary: '', who: '' },
  { ID: 'E904', Date: '2027-04-06', title: '', note: '', summary: '', who: '' },
];
// The 2027 theme as the Annual Themes tab has it today: January and February only
await append('Site Annual Themes', [['2027', 'The Attention Project', 'What you attend to, you become.', 'A year on attention.', 'Jan | The Scattered Mind | Where did my attention go?; Feb | The Attention Economy | Who is harvesting my attention?', 'TRUE']]);
await append('Schedule', L.map(l => row(sH, { ID: l.ID, Date: l.Date, Track: 'WSML', Event: 'Wisdom School Monthly Lecture', Status: 'Not started', 'Teachers & Hosts': l.who, Time: '7pm ET' })));
await append('Event Details', L.map(l => row(dH, { ID: l.ID, 'Public Title': l.title, 'Public Note': l.note, Summary: l.summary, Website: 'TRUE' })));
const rv = await fetch(`${U}/api/revalidate`, { method: 'POST', headers: { 'x-revalidate-secret': process.env.REVALIDATE_SECRET || 'mock-secret' } });
ck('the website cache refreshes', rv.ok, String(rv.status));
await new Promise(r => setTimeout(r, 500));
const html = await (await fetch(`${U}/wisdom-school`)).text();
const text = html.replace(/<!--.*?-->/gs, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ');
const cStart = text.indexOf('The Attention Project'), cEnd = text.indexOf('What’s happening', cStart);
const card = text.slice(cStart, cEnd > cStart ? cEnd : cStart + 1500);

ck('January takes the lecture’s title', /Jan Where Did My Attention Go\?/.test(card), card.slice(0, 400));
ck('January’s question is the lecture’s subtitle', /Jan Where Did My Attention Go\? “What scatters the mind\?”/.test(card), card.slice(0, 400));
ck('the old January title is gone', !/The Scattered Mind/.test(card));
ck('February takes the title and keeps the tab’s question (no subtitle yet)', /Feb Who Is Harvesting My Attention\? “Who is harvesting my attention\?”/.test(card), card.slice(0, 500));
ck('March, not on the tab, is added with its question', /Mar Learning to Hold “Can I stay with one thing\?”/.test(card), card.slice(0, 600));
ck('a lecture with no title adds nothing for April', !/\bApr\b/.test(card));
ck('the months stay in order', card.indexOf('Jan ') < card.indexOf('Feb ') && card.indexOf('Feb ') < card.indexOf('Mar '));
const pil = text.slice(text.indexOf('The Pilgrimage Project'), text.indexOf('The Attention Project'));
ck('the 2026 card keeps the tab’s wording (2026 lectures with titles don’t change it)', /The Pilgrimage Project/.test(pil) && !/The Return with Wisdom|The Circle Reopens/.test(pil), pil.slice(0, 300));

const lStart = text.indexOf('Monthly lecture'), lEnd = text.indexOf('Workshops & book club', lStart);
const life = text.slice(lStart, lEnd > lStart ? lEnd : lStart + 1500);
ck('the lecture list shows the January lecture by name', /Where Did My Attention Go\?/.test(life), life);
ck('… with its subtitle', /What scatters the mind\?/.test(life));
ck('… its teacher', /With Abha Rajbhandari/.test(life));
ck('… and its description', /Why the mind wanders/.test(life));
ck('the list never shows the track’s generic note', !/Live on Zoom, recorded/.test(life));
ck('the list shows up to six lectures', (life.match(/\b(MON|TUE|WED|THU|FRI|SAT|SUN), /gi) || []).length <= 6, life);
console.log(bad ? `\n${bad} check(s) failed` : '\nall Wisdom School lecture checks passed');
process.exit(bad ? 1 : 0);
