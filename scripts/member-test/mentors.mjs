// Who holds the monthly one-to-ones (Ops → Settings → Sahṛdaya Upāya → One-to-one mentors; lib/mentee/mentors.js) and what mentees
// are shown: the mentor on a day (dated row, usual row, Jacob), and the schedule's one-to-one windows naming that mentor and opening
// their booking link. No network. Run: node --import ./scripts/ce-test/register.mjs scripts/member-test/mentors.mjs
import assert from 'assert/strict';
const { mentorOn, mentorList, allMentors, firstName, sameLink } = await import('../../lib/mentee/mentors.js');
const { oneToOnes, buildSchedule, BOOKING } = await import('../../lib/member/schedule.js');
const { weekAhead, fullSchedule, openCards } = await import('../../lib/member/programmes.js');

const GUEST_URL = 'https://calendly.com/embodied-philosophy/sahrdaya-upaya-1-1-with-mary';
const rows = [{ mentor: 'Mary Reilly Nichols', email: 'Guest@Example.com', from: '2027-01-01', to: '2027-01-31', booking_url: GUEST_URL, publish: 'TRUE' }];
const config = { booking_url: BOOKING, calendly_event_type: 'jacob-type' };

// The mentor on a day
assert.equal(mentorOn(rows, '2027-01-25', config).name, 'Mary Reilly Nichols');
assert.equal(mentorOn(rows, '2027-02-22', config).name, 'Jacob Kyle');
assert.equal(mentorOn(rows, '2027-02-22', config).url, BOOKING);
assert.equal(mentorOn([], '2027-01-25', config).name, 'Jacob Kyle', 'no rows: Jacob');
assert.equal(mentorOn([{ ...rows[0], publish: 'No' }], '2027-01-25', config).name, 'Jacob Kyle', 'a hidden row is ignored');
assert.equal(mentorOn([{ ...rows[0], booking_url: '' }], '2027-01-25', config).name, 'Jacob Kyle', 'a row with no link is ignored');
assert.equal(mentorList(rows)[0].email, 'guest@example.com', 'emails lower-cased');
// A usual mentor (no dates) and a dated one: the dated one wins in its days
const usual = { mentor: 'Nataraj Chaitanya', email: '', from: '', to: '', booking_url: 'https://calendly.com/embodied-philosophy/other', publish: '' };
assert.equal(mentorOn([usual, ...rows], '2027-01-10', config).name, 'Mary Reilly Nichols');
assert.equal(mentorOn([usual, ...rows], '2027-03-10', config).name, 'Nataraj Chaitanya');
// Every mentor Ops reads: Jacob added unless a row already is him
assert.equal(allMentors(rows, config).length, 2);
assert.equal(allMentors([{ mentor: 'Jacob Kyle', booking_url: BOOKING + '/' }], config).length, 1);
assert.ok(sameLink(GUEST_URL + '?month=2027-01', GUEST_URL.toUpperCase()));
assert.equal(firstName({ name: 'Mary Reilly Nichols' }), 'Mary');

// The schedule's windows: January names Mary and opens her link; February is Jacob's again
const jan = oneToOnes('2027-01-10', 2, rows);
assert.match(jan[0].title, /January one-to-one with Mary/);
assert.equal(jan[0].book, GUEST_URL);
assert.match(jan[1].title, /February one-to-one with Jacob/);
assert.equal(oneToOnes('2027-01-10', 1)[0].title.includes('with Jacob'), true, 'no rows: Jacob, as before');
assert.equal(oneToOnes('2027-01-10', 1)[0].book, BOOKING);
const sched = buildSchedule([], 'mentee', '2027-01-10', rows).filter(i => i.kind === 'one');
assert.equal(sched[0].book, GUEST_URL);
// The Today page, the week ahead and the Schedule page follow it
assert.equal(weekAhead([], 'mentee', '2027-01-24', 7, rows).find(i => i.key === 'mentor').href, GUEST_URL);
assert.match(fullSchedule([], 'mentee', '2027-01-10', rows).find(i => i.key === 'mentor').title, /with Mary/);
const card = openCards({ events: [], tier: 'mentee', today: '2027-01-10', mentors: rows }).find(c => c.key === 'mentor');
assert.equal(card.primary.href, GUEST_URL);
assert.match(card.nextLine, /with Mary/);
console.log('mentors: ok');
