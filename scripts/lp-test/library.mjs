// The Open Sessions library (lib/opensessions/library.js, lib/opensessions/emails.js, and the Open Session items in
// lib/purchases/stripecourse.js): who has what, the replay week, the all-eight price with credit, the cookie, the emails.
// Nothing real is contacted. node --import ./scripts/ce-test/register.mjs scripts/lp-test/library.mjs
process.env.REVALIDATE_SECRET ||= 'test-secret';
const L = await import('../../lib/opensessions/library.js'), E = await import('../../lib/opensessions/emails.js'), S = await import('../../lib/purchases/stripecourse.js');
const { SESSIONS } = await import('../../components/opensessions/data.js');
let bad = 0, good = 0;
const ck = (n, c, extra = '') => { if (c) { good++; console.log('ok  ', n); } else { bad++; console.log('FAIL', n, extra); } };
const H = 3600e3, D = 24 * H;
const tt = SESSIONS.find(s => s.n === 3), sh = SESSIONS.find(s => s.n === 4);
const ttTag = L.sessionTag(tt);

// Tags → what someone has
ck('Two Tongues tag name', ttTag === 'Purchased: Two Tongues · Open Session (Sat Feb 6)', ttTag);
ck('an older Circle tag counts (Beneath the Pose)', L.ownsSession(['Purchased: Open Session · Beneath the Pose'], SESSIONS[0]));
ck('another session’s tag doesn’t', !L.ownsSession([ttTag], sh));
const before = L.startsAt(tt) - 2 * D;
let st = L.libraryState([ttTag], before);
ck('one ticket: booked before the Saturday', st.sessions[2].state === 'booked' && st.owned.join() === '3' && !st.series);
ck('the rest locked: given ones are "recorded", later ones "coming"', st.sessions[0].state === 'recorded' && st.sessions[3].state === 'coming');
ck('all eight for them: $497 less $79 = $418', st.credit === 79 && st.upgrade === 418);
ck('live during the session', L.libraryState([ttTag], L.startsAt(tt) + H).sessions[2].state === 'live');
ck('replay for the week after', L.libraryState([ttTag], L.endsAt(tt) + 6 * D).sessions[2].state === 'replay');
ck('closed after the week', L.libraryState([ttTag], L.replayClosesAt(tt) + H).sessions[2].state === 'closed');
ck('the replay ends thirty days after 12:30pm ET', L.replayClosesAt(tt) - L.endsAt(tt) === 30 * D && new Date(L.endsAt(tt)).toISOString() === '2027-02-06T17:30:00.000Z');
const allTags = [...SESSIONS.map(L.sessionTag), L.SERIES_TAG];
st = L.libraryState(allTags, L.replayClosesAt(tt) + 30 * D);
ck('all eight: every past session in the library for good, nothing to upgrade', st.series && st.sessions[2].state === 'library' && st.upgrade === 0 && L.upgradePrice(allTags) === null);
ck('three single tickets: $497 less $237 = $260', L.libraryState(SESSIONS.slice(2, 5).map(L.sessionTag)).upgrade === 260);
ck('credit never takes all eight below one seat', L.libraryState(SESSIONS.slice(0, 7).map(L.sessionTag)).upgrade === 79);
ck('owning every single ticket = all eight', L.libraryState(SESSIONS.map(L.sessionTag)).series);

// The cookie
const c = L.libraryCookie('Me@Example.com', 1000);
const v = c.split(';')[0].split('=')[1];
ck('the cookie reads back as the email', L.libraryEmail(v, 2000) === 'me@example.com');
ck('a changed cookie is refused', L.libraryEmail(v.replace(/.$/, x => (x === 'a' ? 'b' : 'a')), 2000) === '');
ck('the cookie lasts 120 days', L.libraryEmail(v, 1000 + 121 * D) === '' && L.libraryEmail(v, 1000 + 119 * D) === 'me@example.com');

// What is sold: a single seat opens no Circle space; all eight does (and tags all eight + the series tag)
const env = { STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_OPEN_SESSIONS: 'two-tongues' };
const seat = S.itemFor('two-tongues');
ck('a single seat: no Circle space, its own tag, back to the library', !seat.space && seat.tagNames.join() === ttTag && seat.success.startsWith('/api/library/enter?s='));
ck('no earlier recordings sold one by one', !seat.bumps.some(b => /^s\d$/.test(b.key)));
const allB = seat.bumps.find(b => b.key === 'all');
ck('the all-eight add-on: Circle + every other tag + the series tag', allB.space === S.OPEN_SESSIONS.space && allB.tagNames.includes(L.SERIES_TAG) && allB.tagNames.length === 8);
const all = S.itemFor(S.OPEN_SESSIONS_ALL);
ck('all eight from the library: every tag, the series tag, Circle', all.tagNames.length === 9 && all.space === S.OPEN_SESSIONS.space);
ck('all eight is on when any Open Session is', S.usesStripeCheckout(S.OPEN_SESSIONS_ALL, env) && !S.usesStripeCheckout(S.OPEN_SESSIONS_ALL, { STRIPE_SECRET_KEY: 'x' }));
const body = S.sessionBody({ item: all, cents: 41800, email: 'a@b.co' });
ck('its Stripe session charges what the route worked out', body.line_items[0].price_data.unit_amount === 41800 && body.metadata.course === S.OPEN_SESSIONS_ALL);
ck('reading it back finds the item', S.readSession({ metadata: body.metadata, customer_details: { email: 'a@b.co' } })?.item.slug === S.OPEN_SESSIONS_ALL);
ck('all eight can add the certificate ($197, its own space)', all.bumps.length === 1 && all.bumps[0].key === 'yp' && all.bumps[0].cents === 19700 && all.bumps[0].space === S.OPEN_SESSIONS.ypSpace);
const withYp = S.sessionBody({ item: all, cents: 49700, bumps: ['yp'], email: 'a@b.co' });
ck('with the certificate ticked, the Stripe session has both lines', withYp.line_items.length === 2 && withYp.line_items[1].price_data.unit_amount === 19700);
ck('the series page shows the same add-on', S.seriesAddOn().price === 197 && S.seriesAddOn().usual === 297 && S.seriesAddOn().key === 'yp');
ck('the single seat still offers the certificate', seat.bumps.some(b => b.key === 'yp' && b.cents === 19700));

// The emails
const site = 'https://www.embodiedphilosophy.com';
const rep = E.buildLibraryEmail('replay', tt, site);
ck('replay email: the library link signs them in', rep.content.includes('/api/library/enter?sid={{ subscriber.id }}&amp;n=3') || rep.content.includes('/api/library/enter?sid={{ subscriber.id }}&n=3'));
ck('replay email names the closing day', rep.preview_text.includes('Mon, Mar 8'), rep.preview_text);
const end = L.endsAt(tt), closes = L.replayClosesAt(tt);
ck('replay due once the recording is found', E.libraryEmailsDue({ s: tt, now: end + H, hasVideo: true }).map(d => d.kind).join() === 'replay');
ck('not before the recording', E.libraryEmailsDue({ s: tt, now: end + H, hasVideo: false }).length === 0);
ck('never twice', E.libraryEmailsDue({ s: tt, now: end + H, hasVideo: true, made: ['[OS-REPLAY 3]'] }).length === 0);
ck('last day: only after the replay email, the day before', E.libraryEmailsDue({ s: tt, now: closes - 26 * H, made: ['[OS-REPLAY 3]'] }).map(d => d.kind).join() === 'lastday'
  && E.libraryEmailsDue({ s: tt, now: closes - 26 * H }).length === 0);

console.log(bad ? `FAILED ${bad} of ${good + bad}` : `ok all ${good}`);
process.exit(bad ? 1 : 0);
