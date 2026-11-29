// Retreat booking rules with no sheet or network access (scripts/ops-test/retreat.mjs tests them).
// The sheet side is lib/retreat/bookings.js.
export const HOLD_MINUTES = 20;
// A triple booked by one guest for themselves and two friends: the friends' places stay held this long after the
// first guest's deposit comes in, while they pay their own deposits from the invitation email.
export const GROUP_DAYS = 7;
export const GROUP_SIZE = 3;
// Triples: every room takes three friends, but guests on their own (placed with people they don't know) each need
// their own bed, and only one triple room has three separate beds (Casa Olas 2 at Encanta La Vida).
export const SOLO_TRIPLE_PLACES = 3;
const isTriple = type => low(type) === 'triple';

// A triple booking's group: the first guest's booking ID (friends carry it in roommate), or '' if on their own
export const groupOf = (b, leads) => /^B-/.test(s(b.roommate)) ? s(b.roommate) : leads.has(s(b.booking)) ? s(b.booking) : '';

// Triple rooms left for a group of friends, and places left for guests on their own. Groups fill the rooms with
// a king or queen and a single first; solo guests share the three-bed room. claims = triple bookings taking a place.
export function tripleRoom(claims, total) {
  const leads = new Set(claims.map(b => s(b.roommate)).filter(r => /^B-/.test(r)));
  const groups = new Set(), solo = [];
  for (const b of claims) { const g = groupOf(b, leads); if (g) groups.add(g); else solo.push(b); }
  const rooms = Math.floor(total / GROUP_SIZE), S = solo.length, G = groups.size;
  return {
    rooms, groups: G, solo: S,
    groupRooms: Math.max(0, rooms - G - (S > 0 ? 1 : 0)),
    soloLeft: G < rooms ? Math.max(0, Math.min(SOLO_TRIPLE_PLACES, total) - S) : 0,
    ok: G + (S > 0 ? 1 : 0) <= rooms && S <= SOLO_TRIPLE_PLACES,
  };
}
export const STATUS = { held: 'held', deposit: 'deposit paid', plan: 'on payment plan', full: 'paid in full', cancelled: 'cancelled' };
// Balance payment plans: Kit instalment products with kind balance-2 / balance-3 on the Retreat Checkout tab
export const MAX_PAYMENTS = 3;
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

// Does this booking hold a place right now?
export function takesPlace(b, now = Date.now()) {
  const st = low(b.status);
  if (st === STATUS.deposit || st === STATUS.plan || st === STATUS.full) return true;
  if (st === STATUS.held) return Date.parse(s(b.hold_until)) > now;
  return false;
}
export const holdLapsed = (b, now = Date.now()) => low(b.status) === STATUS.held && !(Date.parse(s(b.hold_until)) > now);

// Room types for one retreat, in order, each with places, taken, held and left
export function availability(retreat, places, bookings, { now = Date.now(), today, checkout = [] } = {}) {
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
      const tri = isTriple(type) ? tripleRoom(of.filter(b => takesPlace(b, now)), total) : null;
      return {
        ...(tri ? { groupRooms: tri.groupRooms, soloLeft: tri.soloLeft, rooms: tri.rooms } : {}),
        room_type: s(p.room_type), label: s(p.label) || s(p.room_type), places: total, paid, held,
        left: tri ? (tri.soloLeft || tri.groupRooms ? Math.max(tri.soloLeft, tri.groupRooms * GROUP_SIZE, 1) : 0) : Math.max(0, total - paid - held), tier,
        price: money(tier === 'early' ? p.price_early : p.price_standard) || money(p.price_standard) || money(p.price_early),
        priceStandard: money(p.price_standard), earlyUntil: s(p.early_until), balanceDue: s(p.balance_due),
        deposit: deposit ? money(deposit.amount) : 0, open: !!(deposit && s(deposit.checkout_url)),
      };
    });
}

export function findProduct(checkout, retreat, type, kind, tier) {
  const rows = checkout.filter(c => !hidden(c) && low(c.retreat) === low(retreat) && low(c.room_type) === low(type) && low(c.kind) === kind);
  return rows.find(c => low(c.tier) === tier) || rows.find(c => !s(c.tier)) || null;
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


// The two friend emails for a group booking: both valid, different from each other and from the guest's own
export function groupFriends(list, ownEmail) {
  const f = (Array.isArray(list) ? list : []).map(cleanEmail).filter(Boolean);
  if (f.length !== GROUP_SIZE - 1) return { error: 'Please add both of your friends’ email addresses.' };
  if (!f.every(validEmail)) return { error: 'Please check your friends’ email addresses.' };
  if (new Set([...f, cleanEmail(ownEmail)]).size !== GROUP_SIZE) return { error: 'Please use a different email address for each person.' };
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
  for (let n = 1; n <= MAX_PAYMENTS; n++) {
    const p = findProduct(checkout, b.retreat, b.room_type, planKind(n), low(b.tier) || 'early');
    if (!p || !s(p.checkout_url)) continue;
    if (n > 1 && (!s(due) || !today || addMonths(today, n - 1) > s(due))) continue;
    const amount = money(p.amount);
    out.push({ n, amount, each: Math.round(amount / n * 100) / 100, url: s(p.checkout_url), last: n > 1 ? addMonths(today, n - 1) : today });
  }
  return out;
}
