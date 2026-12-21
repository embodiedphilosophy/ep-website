// Course funnels (lib/learn/funnels.js, lib/lp/offerclock.js): the data is whole, the prices follow Jacob's rule, and each buyer's 72 hours work.
// node --import ./scripts/ce-test/register.mjs scripts/lp-test/funnels.mjs   (nothing outside is asked)
process.env.REVALIDATE_SECRET ||= 'test-secret-for-funnels';
const F = await import('../../lib/learn/funnels.js'), C = await import('../../lib/lp/offerclock.js'), B = await import('../../lib/lp/buyer.js');
let bad = 0, good = 0;
const ck = (n, c, extra = '') => { if (c) { good++; console.log('ok  ', n); } else { bad++; console.log('FAIL', n, extra); } };
const money = s => Number(String(s).replace(/[^0-9.]/g, ''));
const rule = usual => usual < 200 ? 79 : usual < 350 ? 127 : usual < 600 ? 147 : 197;

// The data
const slugs = F.funnelSlugs();
// the nine 2027 funnel courses, plus the Śiva Sūtras (Dec 2026: sold through our Stripe checkout, with its own welcome page)
ck('nine courses and the Śiva Sūtras', slugs.length === 10 && slugs.includes('shiva-sutras'), slugs.length);
for (const s of slugs) {
  const f = F.funnel(s);
  ck(`${s}: has an offer, a reason, an image and a Kit checkout`, f.o && (f.o.newStudent || f.o.stripe || f.o.bumpOnly) && f.why && f.img && /^https:\/\/go\.embodiedphilosophy\.com\/products\/[a-z0-9-]+$/.test(f.checkout));
  if (!f.lp.startsWith(`/lp/${s}`) || !F.FUNNELS[s].lp) ck(`${s}: a drawn landing page has its words`, f.lede && f.about?.length && f.included?.length && f.bio && f.suggested);
}
for (const [k, o] of Object.entries(F.OFFERS)) {
  // An offer paid through our own Stripe checkout (the Open Sessions) has no Circle paywall, and its price was set by Jacob ($397, Dec 20 2026)
  if (o.bumpOnly) { ck(`${k}: a checkout-only offer has a price, its Circle space and its tick-box words`, money(o.price) >= 79 && o.space > 0 && !!o.bumpText); continue; }
  if (o.stripe) { ck(`${k}: a Stripe offer has a price, a usual price and a public page`, money(o.price) >= 79 && money(o.price) < money(o.usual) && o.standard.startsWith('/')); continue; }
  ck(`${k}: the new-student price follows the rule (usual ${o.usual} → ${o.price})`, money(o.price) === rule(money(o.usual)) && money(o.price) >= 79);
  ck(`${k}: the new-student checkout is a secret Circle paywall, the usual one is not`, /\/checkout\/ns-/.test(o.newStudent) && !/\/checkout\/ns-/.test(o.standard) && o.newStudent.startsWith('https://ss.embodiedphilosophy.com/'));
}
const ss = F.funnel('shiva-sutras');
ck('shiva-sutras: Stripe sends buyers to its own welcome page, cancel back to the course page', /^\/learn\/shiva-sutras\/welcome\?s=/.test(ss.success) && ss.cancel === '/learn/shiva-sutras#unlock' && ss.min === 5 && ss.space === 2907816);
ck('tiers: suggested is in the middle', F.tiersOf(79)[1] === 79 && F.tiersOf(47)[0] < 47 && F.tiersOf(129)[2] > 129);

// The clock
const jar = (o = {}) => ({ get: n => (o[n] !== undefined ? { value: o[n] } : undefined) });
const T0 = Date.UTC(2026, 11, 20, 15), H = 3600e3, slug = 'embodied-anatomy', name = C.clockCookieName(slug);
let st = C.startClock(slug, jar(), T0);
ck('no cookie: the clock starts now, open, with a cookie to keep', st.started === T0 && st.open && st.deadline === T0 + 72 * H && st.setCookie.startsWith(`${name}=`) && /HttpOnly/.test(st.setCookie));
const val = st.setCookie.split(';')[0].split('=').slice(1).join('=');
ck('the cookie holds no email', !/@/.test(Buffer.from(val.split('.')[0], 'base64url').toString()));
const again = C.startClock(slug, jar({ [name]: val }), T0 + 10 * H);
ck('a return visit keeps the first start and sets nothing new', again.started === T0 && again.setCookie === '' && again.open);
ck('71 hours in: still open', C.clockState(slug, jar({ [name]: val }), T0 + 71 * H).open);
ck('72 hours in: ended', !C.clockState(slug, jar({ [name]: val }), T0 + 72 * H).open);
ck('the cookie of another course does not count', !C.readClock('dream-yoga', val));
ck('a tampered cookie does not count', !C.readClock(slug, val.replace(/^./, c => c === 'A' ? 'B' : 'A')));
const buyer = B.buyerCookie('Someone@Example.com', T0 - 2 * H).split(';')[0].split('=').slice(1).join('=');
st = C.startClock(slug, jar({ [B.BUYER_COOKIE]: buyer }), T0);
ck('after the email step: the clock starts when that happened (earlier), not later', st.started === T0 - 2 * H);
st = C.startClock(slug, jar({ [B.BUYER_COOKIE]: buyer.slice(0, -2) + 'xx' }), T0);
ck('a forged buyer note is ignored', st.started === T0);
ck('a signed token reads back as the same moment (for ?t= links)', C.readClock(slug, C.signClock(slug, T0)) === T0);
delete process.env.REVALIDATE_SECRET; delete process.env.MEMBERS_WEBHOOK_SECRET;
ck('no secret: nothing is signed, nothing is trusted', C.signClock(slug, T0) === '' && C.readClock(slug, val) === 0);

console.log(bad ? `FAIL ${bad} of ${good + bad}` : `ok all ${good}`);
process.exit(bad ? 1 : 0);
