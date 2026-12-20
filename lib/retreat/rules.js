// Retreat booking rules with no sheet or network access (scripts/ops-test/retreat.mjs tests them).
// The sheet side is lib/retreat/bookings.js.
export const HOLD_MINUTES = 30; // Stripe's shortest checkout is 30 minutes
// Retreats that take one Stripe checkout for the deposit and a payment plan (when STRIPE_SECRET_KEY is set)
export const STRIPE_RETREATS = ['way-of-the-waves', 'being-with-the-heart'];

// Optional extras a guest can add when reserving, added to the price (so spread over the payment plan, or in the
// pay-in-full amount). Kept on the booking's addons column ("flight").
export const ADDONS = {
  'way-of-the-waves': { flight: { price: 320, label: 'Domestic flight, San José ⇄ Puerto Jiménez' } },
};
export const flightFor = retreat => ADDONS[String(retreat ?? '').trim().toLowerCase()]?.flight || null;
export const hasFlight = addons => /\bflight\b/i.test(String(addons ?? ''));
export const addonsTotal = (retreat, addons) => (hasFlight(addons) && flightFor(retreat)?.price) || 0;
// A whole room booked by one guest for themselves and friends (a double or a triple): the friends' places stay held this long after the
// first guest's deposit comes in, while they pay their own deposits from the invitation email.
export const GROUP_DAYS = 7;
export const STATUS = { held: 'held', deposit: 'deposit paid', plan: 'on payment plan', full: 'paid in full', cancelled: 'cancelled' };
// Balance payment plans: Kit instalment products with kind balance-2 / balance-3 on the Retreat Checkout tab
export const MAX_PAYMENTS = 3;
// Monthly plans (Kit) offered for a retreat's balance: 2 and 3 payments finishing by the balance due date, and for
// some retreats a longer plan with its own last date (Being With the Heart: 6 payments, the last by July 15, 2027).
export const LONG_PLANS = { 'being-with-the-heart': { n: 6, until: '2027-07-15' } };
export const planCounts = retreat => { const l = LONG_PLANS[String(retreat || '').trim().toLowerCase()]; return l ? [2, 3, l.n] : [2, 3]; };
export const planDeadline = (retreat, n, due) => { const l = LONG_PLANS[String(retreat || '').trim().toLowerCase()]; return l && n === l.n ? l.until : String(due || '').trim(); };
// Each monthly payment, rounded down to the cent for the long plan (its Kit product's total is rounded down to match)
const perPayment = (retreat, amount, n) => { const l = LONG_PLANS[String(retreat || '').trim().toLowerCase()]; return (l && n === l.n ? Math.floor : Math.round)(amount / n * 100) / 100; };
export const planKind = n => n > 1 ? `balance-${n}` : 'balance';
export const paymentsOf = kind => Number(String(kind || '').split('-')[1]) || 1;

const s = v => String(v ?? '').trim();
const low = v => s(v).toLowerCase();
export const hidden = r => /^(false|no|hide)$/i.test(s(r.publish));
export const money = v => Number(s(v).replace(/[^0-9.]/g, '')) || 0;
export const cleanEmail = v => low(v);
export const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s(v));

// Early rates apply up to and including early_until (a New York date, YYYY-MM-DD). Blank = early rates still on.
export const tierOn = (place, today) => (!s(place.early_until) || today <= s(place.early_until)) ? 'early' : 'standard';

// Shared room types a guest can book whole with friends (people per room), and how many places guests on their
// own can take. Triples: guests on their own each need their own bed; at Encanta La Vida (2027 hosting guide) the
// triple rooms (Treehouse Heart, Mariposa) have three separate beds, so no cap. Doubles all
// have two separate beds. Being With the Heart (Akera): a shared room is two beds, booked whole by two friends
// or shared with a matched retreatant.
export const GROUP_SIZES = { triple: 3, double: 2, shared: 2 };
export const SOLO_PLACES = {};
export const groupSize = type => GROUP_SIZES[low(type)] || 0;

// Who signs the booking emails, per retreat (HTML)
export const SIGN_OFF = { 'way-of-the-waves': 'Patricia &amp; Jacob', 'being-with-the-heart': 'Jacob, Nataraj &amp; the Embodied Philosophy team' };
export const signOff = retreat => SIGN_OFF[low(retreat)] || 'The Embodied Philosophy team';

// A booking's group: the first guest's booking ID (friends carry it in roommate), or '' if on their own
export const groupOf = (b, leads) => /^B-/.test(s(b.roommate)) ? s(b.roommate) : leads.has(s(b.booking)) ? s(b.booking) : '';

// Whole rooms left for a group, and places left for guests on their own, in a shared room type. Solo guests fill
// rooms together; a group takes a room. claims = this room type's bookings taking a place.
export function sharedRooms(claims, total, type) {
  const size = groupSize(type), cap = SOLO_PLACES[low(type)] ?? total;
  const leads = new Set(claims.map(b => s(b.roommate)).filter(r => /^B-/.test(r)));
  const groups = new Set(); let S = 0;
  for (const b of claims) { const g = groupOf(b, leads); if (g) groups.add(g); else S++; }
  const rooms = Math.floor(total / size), G = groups.size, soloRooms = Math.ceil(S / size);
  return {
    size, rooms, groups: G, solo: S,
    groupRooms: Math.max(0, rooms - G - soloRooms),
    soloLeft: Math.max(0, Math.min(cap - S, (rooms - G) * size - S)),
    ok: G + soloRooms <= rooms && S <= cap,
  };
}

// Does this booking hold a place right now?
export function takesPlace(b, now = Date.now()) {
  const st = low(b.status);
  if (st === STATUS.deposit || st === STATUS.plan || st === STATUS.full) return true;
  if (st === STATUS.held) return Date.parse(s(b.hold_until)) > now;
  return false;
}
export const holdLapsed = (b, now = Date.now()) => low(b.status) === STATUS.held && !(Date.parse(s(b.hold_until)) > now);

// Room types for one retreat, in order, each with places, taken, held and left
export function availability(retreat, places, bookings, { now = Date.now(), today, checkout = [], code = '' } = {}) {
  today = today || new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(now));
  const mine = bookings.filter(b => low(b.retreat) === low(retreat));
  return places.filter(p => low(p.retreat) === low(retreat) && !hidden(p))
    .sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99))
    .map(p => {
      const type = low(p.room_type), tier = tierOn(p, today);
      const of = mine.filter(b => low(b.room_type) === type);
      const paid = of.filter(b => [STATUS.deposit, STATUS.plan, STATUS.full].includes(low(b.status))).length;
      const held = of.filter(b => low(b.status) === STATUS.held && takesPlace(b, now)).length;
      const total = Math.max(0, Number(s(p.places)) || 0);
      const deposit = findProduct(checkout, retreat, type, 'deposit', tier);
      const special = codeDeposit(checkout, retreat, type, tier, code);
      const off = codeDiscount(checkout, retreat, type, code, bookings, { now, holds: false });
      const sh = groupSize(type) ? sharedRooms(of.filter(b => takesPlace(b, now)), total, type) : null;
      return {
        rooms: sh ? sh.rooms : total, // a private room is one place
        ...(sh ? { groupSize: sh.size, groupRooms: sh.groupRooms, soloLeft: sh.soloLeft } : {}),
        room_type: s(p.room_type), label: s(p.label) || s(p.room_type), places: total, paid, held,
        // Places left; a shared room type is full once neither a whole room nor a solo place is left
        left: sh && !sh.soloLeft && !sh.groupRooms ? 0 : Math.max(0, total - paid - held), tier,
        price: Math.max(0, (money(tier === 'early' ? p.price_early : p.price_standard) || money(p.price_standard) || money(p.price_early)) - (off ? money(off.amount) : 0)),
        priceStandard: Math.max(0, money(p.price_standard) - (off ? money(off.amount) : 0)), earlyUntil: s(p.early_until), balanceDue: s(p.balance_due),
        deposit: special ? money(special.amount) : deposit ? money(deposit.amount) : 0, open: !!(deposit && s(deposit.checkout_url)),
        ...(special || off ? { code: cleanCode(code) } : {}),
        ...(special ? { depositStandard: deposit ? money(deposit.amount) : 0 } : {}),
        ...(off ? { discount: money(off.amount) } : {}),
      };
    });
}

export function findProduct(checkout, retreat, type, kind, tier) {
  const rows = checkout.filter(c => !hidden(c) && !s(c.code) && low(c.retreat) === low(retreat) && low(c.room_type) === low(type) && low(c.kind) === kind);
  return rows.find(c => low(c.tier) === tier) || rows.find(c => !s(c.tier)) || null;
}

// Private deposit codes (Settings → Retreat checkout): a deposit row with a code is used only by guests who come to
// the retreat page with that code (/lp/way-of-the-waves?code=WAVES500). The room price stays the same: a smaller
// deposit just leaves a bigger balance for the payment plan. Room type or tier blank = every room type / both rates.
// Stripe retreats only (a Kit deposit product has a fixed price).
export const cleanCode = v => s(v).toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40);
export function codeDeposit(checkout, retreat, type, tier, code) {
  const c = cleanCode(code);
  if (!c) return null;
  return checkout.find(r => !hidden(r) && cleanCode(r.code) === c && low(r.retreat) === low(retreat) && low(r.kind) === 'deposit'
    && (!s(r.room_type) || low(r.room_type) === low(type)) && (!s(r.tier) || low(r.tier) === low(tier)) && money(r.amount) > 0) || null;
}

// Private discount codes (Settings → Retreat checkout): a row with kind "discount", a code and an amount takes that
// amount off the room price for the one guest who comes to the retreat page with the code
// (/lp/way-of-the-waves?code=ALUMNI200). Single use: once a booking with the code is paid, or its hold is still
// running for someone else, the code no longer applies. Room type blank = every room type. Stripe retreats only.
export const discountNote = (code, amount) => `Discount code ${cleanCode(code)} ($${money(amount)} off).`;
export const discountOf = notes => { const m = s(notes).match(/Discount code [A-Z0-9-]+ \(\$([\d,.]+) off\)\./); return m ? money(m[1]) : 0; };
export function codeDiscount(checkout, retreat, type, code, bookings = [], { now = Date.now(), email = '', holds = true } = {}) {
  const c = cleanCode(code);
  if (!c) return null;
  const row = checkout.find(r => !hidden(r) && cleanCode(r.code) === c && low(r.retreat) === low(retreat) && low(r.kind) === 'discount'
    && (!s(r.room_type) || low(r.room_type) === low(type)) && money(r.amount) > 0);
  if (!row) return null;
  const used = bookings.some(b => low(b.retreat) === low(retreat) && s(b.notes).includes(`Discount code ${c} (`)
    && ([STATUS.deposit, STATUS.plan, STATUS.full].includes(low(b.status)) || (holds && low(b.status) === STATUS.held && takesPlace(b, now) && low(b.email) !== low(email))));
  return used ? null : row;
}

// Which retreat product a Kit purchase line is, by Kit product id
export function productFor(checkout, line) {
  const ids = [line.pid, line.product_id, line.id].map(s).filter(Boolean);
  return checkout.find(c => s(c.kit_product_id) && ids.includes(s(c.kit_product_id))) || null;
}

// Kit's purchase webhook: one purchase, or a batch of events. Same shapes lib/member/credits.js reads.
export function purchasesIn(body) {
  const list = Array.isArray(body?.events) ? body.events.map(e => e?.data?.purchase || e?.purchase).filter(Boolean) : [body?.purchase || body].filter(Boolean);
  const pick = (...v) => v.find(x => s(x));
  return list.filter(pu => !pu.status || /paid|complete|succeeded/i.test(pu.status)).map(pu => ({
    id: s(pick(pu.id, pu.transaction_id, pu.purchase_id)),
    email: cleanEmail(pick(pu.email_address, pu.email, pu.subscriber?.email_address, body?.subscriber?.email_address)),
    name: s(pick(pu.first_name, pu.subscriber?.first_name, body?.subscriber?.first_name)),
    products: Array.isArray(pu.products) ? pu.products : [],
  })).filter(p => p.email);
}

// Is the new row (at sheet row `row`) within the places when the claims are taken in row order?
export function fitsInOrder(row, type, retreat, places, bookings, now = Date.now()) {
  const claims = bookings.filter(b => low(b.retreat) === low(retreat) && low(b.room_type) === low(type) && takesPlace(b, now))
    .sort((a, b) => a._row - b._row);
  const pos = claims.findIndex(b => b._row === row);
  return pos >= 0 && pos < places;
}


// The friends' emails for a group booking (one fewer than the room takes): valid, all different, not the guest's own
export function groupFriends(list, ownEmail, size = 3) {
  const f = (Array.isArray(list) ? list : []).map(cleanEmail).filter(Boolean);
  const want = size - 1, them = want === 1 ? 'your friend’s or partner’s email address' : 'both of your friends’ email addresses';
  if (f.length !== want) return { error: `Please add ${them}.` };
  if (!f.every(validEmail)) return { error: `Please check ${want === 1 ? 'your friend’s or partner’s email address' : 'your friends’ email addresses'}.` };
  if (new Set([...f, cleanEmail(ownEmail)]).size !== size) return { error: 'Please use a different email address for each person.' };
  return { friends: f };
}

// The friends' rows held for a guest's group booking (the friend rows carry the guest's booking ID in roommate)
export const friendRows = (bookings, lead) => bookings.filter(b => s(b.roommate) === s(lead.booking) && low(b.status) === STATUS.held);

// A date (YYYY-MM-DD) plus some months, kept within the month (Jan 31 + 1 → Feb 28)
export function addMonths(day, m) {
  const [y, mo, d] = s(day).split('-').map(Number);
  const last = new Date(Date.UTC(y, mo - 1 + m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, mo - 1 + m, Math.min(d, last))).toISOString().slice(0, 10);
}

// How a guest can pay their balance today: in full, or in 2 or 3 monthly payments (the first today), offered
// only when the last payment lands on or before the balance due date (Retreat Places → balance_due).
export function balanceOptions(checkout, b, { today, due } = {}) {
  const out = [];
  for (const n of [1, ...planCounts(b.retreat)]) {
    const p = findProduct(checkout, b.retreat, b.room_type, planKind(n), low(b.tier) || 'early');
    if (!p || !s(p.checkout_url)) continue;
    if (n > 1 && (!s(due) || !today || addMonths(today, n - 1) > planDeadline(b.retreat, n, due))) continue;
    const amount = money(p.amount);
    out.push({ n, amount, each: perPayment(b.retreat, amount, n), url: s(p.checkout_url), last: n > 1 ? addMonths(today, n - 1) : today });
  }
  return out;
}

// The ways to pay a balance that finish by the due date, for showing before checkout: in full (by the due date),
// or 2 or 3 monthly payments, the first on `today` (the guest starts the plan right after their deposit).
export function planChoices(balance, today, due, retreat) {
  const out = [{ n: 1, amount: balance, each: balance, dates: [] }];
  for (const n of planCounts(retreat)) {
    if (!s(due) || !today) break;
    const dates = Array.from({ length: n }, (_, i) => addMonths(today, i));
    if (dates[n - 1] > planDeadline(retreat, n, due)) continue;
    out.push({ n, amount: balance, each: perPayment(retreat, balance, n), dates });
  }
  return out;
}
export const todayInNewYork = (now = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(now));

// The one-checkout ways to pay (Stripe): n = 0 the whole price now; n ≥ 1 the deposit now, then n monthly
// payments ending on the due date (Feb 15 → Dec 15, Jan 15, Feb 15), each at least a few days after today.
// A retreat's long plan (LONG_PLANS) ends on its own date instead (Being With the Heart: 6 payments ending July 15).
// Payments are rounded down to the cent (the guest never pays more than the price).
export function stripePlans(price, deposit, today, due, retreat) {
  const balance = Math.max(0, price - deposit);
  const out = [{ n: 0, total: price, each: 0, dates: [] }];
  if (!balance || !s(due) || !today) return out;
  const soonest = addDays(today, 3);
  for (const n of [1, ...planCounts(retreat)]) {
    const last = planDeadline(retreat, n, due);
    const dates = Array.from({ length: n }, (_, i) => addMonths(last, i - (n - 1)));
    if (dates[0] < soonest) continue;
    out.push({ n, total: price, each: Math.floor(balance / n * 100) / 100, dates });
  }
  return out;
}
export const addDays = (day, n) => new Date(Date.parse(`${s(day)}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
// The payments column: '2' (Kit: 2 monthly payments of the balance) or 'stripe:2' (Stripe: deposit + 2 monthly)
export const stripePayments = v => /^stripe:\d$/.test(s(v)) ? Number(s(v).slice(7)) : null;
