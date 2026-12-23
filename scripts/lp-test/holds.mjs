// Pages on hold (data/page-holds.json): the rules, with no network. node --import ./scripts/ce-test/register.mjs scripts/lp-test/holds.mjs
process.env.STRIPE_SECRET_KEY = 'sk_test_not_real';
process.env.STRIPE_OPEN_SESSIONS = 'two-tongues,shadow-speech,dying-before-death,grace-and-initiation,cult-or-community,spectre-of-authenticity';
process.env.REVALIDATE_SECRET = 'test-secret-not-real';
import crypto from 'node:crypto';
import holds from '../../data/page-holds.json' with { type: 'json' };
import { isHeld, unheld, GROUP_PAGE, heldSlugs } from '../../lib/holds.js';
import { holdState } from '../../lib/holdgate.js';
import { SESSIONS, href, isHeldSession } from '../../components/opensessions/data.js';
import { openSessionOffer, itemFor, OPEN_SESSIONS_ALL, usesStripeCheckout } from '../../lib/purchases/stripecourse.js';
let fails = 0;
const ok = (c, m, x = '') => { console.log(`${c ? 'PASS' : 'FAIL'} ${m} ${x}`); if (!c) fails++; };

const SIX = ['two-tongues', 'shadow-speech', 'dying-before-death', 'grace-and-initiation', 'cult-or-community', 'spectre-of-authenticity'];
ok(SIX.every(isHeld) && heldSlugs().length === 6, 'the six workshops from 6 Feb 2027 on are held');
ok(!isHeld('beneath-the-pose') && !isHeld('tasting-the-real') && !isHeld('slbt-workshops') && !isHeld('subtle-alignment'), 'the two past sessions, the series page and Subtle Alignment are not held');
ok(SIX.every(s => SESSIONS.find(x => x.page === s && x.sat >= '2027-02-06')), 'every held slug is a session dated 2027-02-06 or later');
ok(Object.values(holds).every(h => h.since && h.note), 'each line says since when and why');

ok(SESSIONS.filter(s => isHeldSession(s)).every(s => href(s) === GROUP_PAGE), 'a held session is linked to the whole series');
ok(SESSIONS.filter(s => !isHeldSession(s)).every(s => href(s) === `/lp/${s.page}`), 'the others keep their own page');
ok(unheld('/lp/two-tongues') === GROUP_PAGE && unheld('/courses/shadow-speech') === GROUP_PAGE && unheld('https://www.embodiedphilosophy.com/lp/two-tongues?x=1') === GROUP_PAGE, 'any address of a held page becomes the series page');
ok(unheld('/lp/beneath-the-pose') === '/lp/beneath-the-pose' && unheld('/lp/two-tongues-extra') === '/lp/two-tongues-extra' && unheld('') === '', 'other addresses are left alone');

ok(SIX.every(s => usesStripeCheckout(s)), '(the Stripe switch for the six is on, as in the test setup)');
ok(SIX.every(s => openSessionOffer(s) === null), 'no popup offer for a held workshop, even with its Stripe switch on');
ok(itemFor(OPEN_SESSIONS_ALL)?.openSessionsAll === true && itemFor('open-sessions-ns')?.max === 397, 'all eight (both prices) is still sold');
ok(SIX.every(s => itemFor(s)?.openSession), 'a held workshop’s item still exists, so purchases already made can be fulfilled');

const tok = s => crypto.createHmac('sha256', 'test-secret-not-real').update(`lp-preview:${s}`).digest('hex').slice(0, 24);
let read = false;
const sp = o => ({ then(res) { read = true; return Promise.resolve(o).then(res); } });
let r = await holdState('two-tongues', Promise.resolve({}));
ok(r.held && !r.preview, 'a held page shows the holding page');
r = await holdState('two-tongues', Promise.resolve({ preview: tok('two-tongues') }));
ok(!r.held && r.preview, 'with Jacob’s preview token it shows the page, as a preview');
r = await holdState('two-tongues', Promise.resolve({ preview: tok('shadow-speech') }));
ok(r.held, 'another page’s token does not open it');
for (const bad of ['', 'x', tok('two-tongues') + 'x', tok('two-tongues').slice(0, 10)]) ok((await holdState('two-tongues', Promise.resolve({ preview: bad }))).held, `a wrong token stays held (${JSON.stringify(bad).slice(0, 14)})`);
r = await holdState('beneath-the-pose', sp({}));
ok(!r.held && !r.preview && !read, 'a page that is not held never reads the search params (stays a cached page)');
delete process.env.REVALIDATE_SECRET;
r = await holdState('two-tongues', Promise.resolve({ preview: '' }));
ok(r.held, 'with no secret set, nobody can preview');

console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
