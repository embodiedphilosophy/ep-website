import { readPlain, updatePlain, appendPlain, createTab } from '../ops/store';
import { todayET } from '../events';
import { HOLD_MINUTES, GROUP_DAYS, groupSize, signOff, STATUS, cleanEmail, validEmail, hidden, tierOn, takesPlace, availability, findProduct, productFor, purchasesIn, fitsInOrder, groupFriends, friendRows, balanceOptions, paymentsOf, sharedRooms, planChoices, money, STRIPE_RETREATS, stripePlans, stripePayments, flightFor, hasFlight, addonsTotal, codeDeposit, cleanCode } from './rules';
import { stripeConfigured, createCheckout, endPlanAfter, getSession, startPlan } from './stripe';
export { HOLD_MINUTES, GROUP_DAYS, STATUS, balanceOptions, holdLapsed, availability, tierOn, takesPlace, purchasesIn, fitsInOrder } from './rules';
import { sendEmail, layout, button, esc } from '../ops/email';
import { sendMeta } from '../purchases/pipeline';
import { findIntent } from '../attribution/store';

// Retreat bookings: deposits through Kit, places counted so a room type can't be oversold.
//
// Three tabs on EP-Programming-Calendar (plain tables, headers in row 1):
//   Retreat Places    how many places each room type has, its prices, and the early-rate and balance dates
//                     (Settings → Retreat places)
//   Retreat Checkout  one row per Kit product: the deposit and the balance, early and standard, per room type
//                     (Settings → Retreat checkout)
//   Retreat Bookings  one row per guest (Ops → Retreats). Written by the reserve button and the Kit webhook.
//
// How a place is taken: the Reserve button holds one place for HOLD_MINUTES and sends the guest to the Kit
// deposit checkout. Kit's purchase webhook turns the hold into "deposit paid". A hold nobody pays for simply
// lapses. Places left = places − deposit paid − paid in full − holds still running.
export const PLACES_TAB = 'Retreat Places';
export const CHECKOUT_TAB = 'Retreat Checkout';
export const BOOKINGS_TAB = 'Retreat Bookings';
export const PLACES_COLUMNS = ['retreat', 'room_type', 'label', 'places', 'price_early', 'price_standard', 'early_until', 'balance_due', 'order', 'publish'];
export const CHECKOUT_COLUMNS = ['retreat', 'room_type', 'kind', 'tier', 'amount', 'kit_product_id', 'checkout_url', 'publish', 'code'];
export const BOOKING_COLUMNS = ['booking', 'retreat', 'created', 'status', 'name', 'email', 'room_type', 'tier', 'deposit', 'deposit_paid', 'balance', 'balance_paid', 'kit_purchases', 'hold_until', 'bungalow', 'roommate', 'notes', 'payments', 'addons'];

const s = v => String(v ?? '').trim();
const low = v => s(v).toLowerCase();

// ---------- the sheet ----------

async function tab(title, { fresh = false } = {}) {
  try { const t = await readPlain(title, { light: !fresh }); return { ...t, missing: false }; }
  catch (e) { if (/\(400\)|: 400/.test(e.message)) return { head: [], rows: [], missing: true }; throw e; }
}
const asObjects = t => t.rows.map(r => ({ ...r.values, _row: r.row }));

export async function readAll({ fresh = false } = {}) {
  const [p, c, b] = await Promise.all([tab(PLACES_TAB, { fresh }), tab(CHECKOUT_TAB, { fresh }), tab(BOOKINGS_TAB, { fresh })]);
  return {
    places: asObjects(p), checkout: asObjects(c), bookings: asObjects(b),
    missing: [p.missing && PLACES_TAB, c.missing && CHECKOUT_TAB, b.missing && BOOKINGS_TAB].filter(Boolean),
  };
}

export async function publicAvailability(retreat, code = '') {
  const d = await readAll();
  const stripe = usesStripe(retreat);
  return availability(retreat, d.places, d.bookings, { checkout: d.checkout, code: stripe ? code : '' }).map(r => ({ ...r, stripe }));
}
// A booking's deposit: what was set when its place was held (a private code can make it smaller), else the room type's
const depositOf = (b, checkout) => money(b.deposit) || money(findProduct(checkout || [], b.retreat, b.room_type, 'deposit', low(b.tier) || 'early')?.amount);
export const usesStripe = retreat => stripeConfigured() && STRIPE_RETREATS.includes(low(retreat));
const SITE = () => (process.env.SITE_URL || 'https://www.embodiedphilosophy.com').replace(/\/$/, '');
const titleCase = slug => s(slug).split('-').map((w, i) => i && ['of', 'the', 'and', 'in'].includes(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

// Each retreat's checkout: dates and place under the room name, the picture, and the page background behind it
const CHECKOUT_LOOK = {
  'way-of-the-waves': { place: 'Costa Rica', when: 'March 27 – April 2, 2027 · Encanta La Vida', image: `${SITE()}/lp/way-of-the-waves/encanta-shala.jpg`, background: '#F1E8DA' },
  'being-with-the-heart': { place: 'The Catskills, New York', when: 'August 20–26, 2027 · Akera', image: `${SITE()}/img/retreat-taos-2026/taos-10.jpg`, background: '#F8F5EE' },
};

// A Stripe checkout for one held booking: the deposit and the plan chosen (n = 0: the whole price now)
export async function stripeCheckoutFor(b, place, depositAmount, n, today = todayET()) {
  // The price at the rate the place was held at (early or standard)
  const room = (low(b.tier) === 'standard' ? money(place.price_standard) : money(place.price_early)) || money(place.price_standard) || money(place.price_early);
  // Add-ons (the domestic flight) are added to the price, so they're spread over the plan or paid with the rest
  const extra = addonsTotal(b.retreat, b.addons), price = room + extra;
  const plans = stripePlans(price, money(depositAmount), today, s(place.balance_due), b.retreat);
  const plan = plans.find(o => o.n === Number(n)) || plans[plans.length - 1];
  const session = await createCheckout({
    booking: b.booking, retreat: low(b.retreat), title: titleCase(b.retreat), roomLabel: s(place.label || b.room_type),
    tier: money(place.price_early) !== money(place.price_standard) ? low(b.tier) : '', // 'early rate' only where there is one,
    email: b.email, deposit: money(depositAmount), price, plan, addon: extra ? { amount: extra, label: flightFor(b.retreat)?.label || 'Add-ons' } : null, ...(CHECKOUT_LOOK[low(b.retreat)] || {}),
    successUrl: `${SITE()}/lp/${low(b.retreat)}/booked?b=${b.booking}&session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${SITE()}/lp/${low(b.retreat)}#pricing`,
  });
  return { url: session.url, plan };
}

// Booking IDs are made without reading the tab, so two made at the same moment can't clash: B-7K2Q9
const ALPHA = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const newBookingId = () => 'B-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), n => ALPHA[n % ALPHA.length]).join('');
const isoNow = () => new Date().toISOString();

export class BookingError extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }

// The Reserve button: hold one place and return the Kit deposit checkout to send the guest to.
// With friends (a whole triple for the guest and two friends): three places are held, one row each. Once the
// guest's deposit comes in, the friends' rows stay held for GROUP_DAYS and each friend is emailed their own
// deposit link (recordDeposit → inviteFriends).
export async function placeHold({ retreat, room_type, name, email, friends, payments, flight, code }) {
  const addons = flight === true && flightFor(retreat) ? 'flight' : '';
  email = cleanEmail(email); name = s(name).slice(0, 120);
  if (!name) throw new BookingError('Please add your name.');
  if (!validEmail(email)) throw new BookingError('Please check your email address.');
  let group = null;
  if (friends != null) {
    if (!groupSize(room_type)) throw new BookingError('This room type can’t be booked for a group.');
    const g = groupFriends(friends, email, groupSize(room_type));
    if (g.error) throw new BookingError(g.error);
    group = g.friends;
  }
  const d = await readAll({ fresh: true });
  if (d.missing.length) throw new BookingError('Reservations aren’t open yet.', 409);
  const now = Date.now(), today = todayET();
  const place = d.places.find(p => low(p.retreat) === low(retreat) && low(p.room_type) === low(room_type) && !hidden(p));
  if (!place) throw new BookingError('That room type isn’t available.');
  const tier = tierOn(place, today);
  const product = findProduct(d.checkout, retreat, room_type, 'deposit', tier);
  if (!product || !s(product.checkout_url)) throw new BookingError('Reservations for this room type aren’t open yet.', 409);
  // A private code (?code=… on the page) can lower the deposit; the price stays the same
  const special = usesStripe(retreat) ? codeDeposit(d.checkout, retreat, room_type, tier, code) : null;
  const depositAmount = s(special ? special.amount : product.amount);
  const codeNote = special ? `Deposit code ${cleanCode(code)} ($${depositAmount} deposit).` : '';
  const until = new Date(now + HOLD_MINUTES * 60e3).toISOString();

  // Same person, same room type, hold still running (they came back to the page): extend it, don't take a second place
  const mine = d.bookings.find(b => low(b.retreat) === low(retreat) && low(b.room_type) === low(room_type) && b.email === email && low(b.status) === STATUS.held && takesPlace(b, now));
  // (and their friends' holds, if they started a group: a group can't be added to an existing single hold)
  if (mine) {
    const theirs = friendRows(d.bookings, mine);
    if (group && theirs.length !== group.length) throw new BookingError('You already have a place held for yourself. Please wait half an hour for it to lapse, or write to us to book with friends.', 409);
    for (const b of [mine, ...theirs]) await updatePlain(BOOKINGS_TAB, b._row, { hold_until: until, deposit: depositAmount, ...(b === mine ? { addons } : {}) }, { who: 'retreat page' });
    if (usesStripe(retreat)) {
      const st = await stripeCheckoutFor({ ...mine, addons }, place, depositAmount, payments);
      await updatePlain(BOOKINGS_TAB, mine._row, { payments: `stripe:${st.plan.n}` }, { who: 'retreat page' });
      return { url: st.url, booking: mine.booking, minutes: HOLD_MINUTES, group: theirs.length > 0 };
    }
    return { url: s(product.checkout_url), booking: mine.booking, minutes: HOLD_MINUTES, group: theirs.length > 0 };
  }

  const room = availability(retreat, d.places, d.bookings, { now, today, checkout: d.checkout }).find(a => low(a.room_type) === low(room_type));
  // How they'll pay the rest (1 = in full by the due date); only a plan that still finishes in time
  const stripeOn = usesStripe(retreat);
  const plan = stripeOn
    ? `stripe:${(stripePlans(room?.price || 0, money(depositAmount), today, s(place.balance_due), retreat).find(o => o.n === Number(payments)) || { n: 0 }).n}`
    : planChoices(Math.max(0, (room?.price || 0) - money(product.amount)), today, s(place.balance_due), retreat).map(o => o.n).includes(Number(payments)) ? Number(payments) : 1;
  if (!room || room.left <= 0) throw new BookingError('Sorry, that room type has just filled up.', 409);
  const kind = low(place.label || room_type);
  if (group && !room.groupRooms) throw new BookingError(room.soloLeft ? `There isn’t a whole room left to book together. You can still reserve a place for yourself.` : `Sorry, that room type has just filled up.`, 409);
  if (!group && room.soloLeft === 0) throw new BookingError(room.groupRooms ? `The places for guests on their own are taken, but a whole room is still free to book with ${groupSize(room_type) === 2 ? 'a friend or partner' : 'two friends'}.` : 'Sorry, that room type has just filled up.', 409);

  const booking = newBookingId();
  const base = { retreat: low(retreat), created: isoNow(), status: STATUS.held, room_type: s(place.room_type), tier, deposit: depositAmount, hold_until: until };
  const groupNote = group ? `Booking a whole ${kind.replace(/ shared$/, '').replace(/ room$/, '')} room with ${group.length === 1 ? 'a friend or partner' : 'two friends'}.` : '';
  const rows = [{ ...base, booking, name, email, payments: String(plan), addons, ...(group ? { roommate: group.join(', ') } : {}), ...(groupNote || codeNote ? { notes: [groupNote, codeNote].filter(Boolean).join(' ') } : {}) }];
  for (const f of group || []) rows.push({ ...base, booking: newBookingId(), name: '', email: f, roommate: booking, notes: `Invited by ${name} (${booking}). Held while ${name} pays their deposit, then for ${GROUP_DAYS} days.` });
  for (const r of rows) await appendPlain(BOOKINGS_TAB, r, { who: 'retreat page' });

  // Several people pressing Reserve for the last places at the same moment: rows are appended in the order the
  // sheet received them, and the earlier rows keep the places. A group either keeps all its places or none.
  const after = asObjects(await tab(BOOKINGS_TAB, { fresh: true }));
  const mineNow = rows.map(r => after.find(b => b.booking === r.booking)?._row);
  if (mineNow.some(r => !r)) throw new Error('hold row not found after append');
  const cap = Number(s(place.places)) || 0, last = Math.max(...mineNow);
  const fits = groupSize(place.room_type)
    ? sharedRooms(after.filter(b => b._row <= last && low(b.retreat) === low(retreat) && low(b.room_type) === low(place.room_type) && takesPlace(b, Date.now())), cap, place.room_type).ok
    : mineNow.every(r => fitsInOrder(r, place.room_type, retreat, cap, after, Date.now()));
  if (!fits) {
    for (const r of mineNow) await updatePlain(BOOKINGS_TAB, r, { status: STATUS.cancelled, hold_until: '', notes: 'Hold released: the last places went to someone a moment earlier.' }, { who: 'retreat page' });
    throw new BookingError(group ? 'Sorry, someone took the last room a moment ago, so it can’t be held for your group.' : 'Sorry, that room type has just filled up.', 409);
  }
  if (stripeOn) {
    const st = await stripeCheckoutFor({ ...rows[0], _row: mineNow[0] }, place, depositAmount, stripePayments(plan));
    return { url: st.url, booking, minutes: HOLD_MINUTES, group: !!group };
  }
  return { url: s(product.checkout_url), booking, minutes: HOLD_MINUTES, group: !!group };
}

// Kit purchase webhook: deposits turn holds into bookings, balances mark a booking paid in full.
// Safe to receive twice: a purchase already on a booking (kit_purchases) is skipped.
export async function recordPurchases(body) {
  const purchases = purchasesIn(body);
  if (!purchases.length) return [];
  const d = await readAll({ fresh: true });
  if (d.missing.length) return [];
  const results = [];
  for (const pu of purchases) {
    for (const line of pu.products) {
      const product = productFor(d.checkout, line);
      if (!product) continue;
      const key = pu.id ? `${pu.id}:${s(line.pid || line.product_id || line.id)}` : '';
      const fresh = asObjects(await tab(BOOKINGS_TAB, { fresh: true }));
      if (key && fresh.some(b => s(b.kit_purchases).split(/[\s,]+/).includes(key))) { results.push({ email: pu.email, skipped: 'already recorded' }); continue; }
      const r = low(product.kind).startsWith('balance')
        ? await recordBalance(pu, product, key, fresh)
        : await recordDeposit(pu, product, key, fresh, d.places, d.checkout);
      results.push({ email: pu.email, ...r });
    }
  }
  return results;
}

const addKey = (b, key) => [s(b.kit_purchases), key].filter(Boolean).join(', ');
const today = () => todayET();

async function recordDeposit(pu, product, key, bookings, places, checkout) {
  const retreat = low(product.retreat), type = s(product.room_type), now = Date.now();
  const mineAll = bookings.filter(b => low(b.retreat) === retreat && b.email === pu.email);
  // The guest's hold for this room type, else any hold of theirs on this retreat (newest first)
  const hold = [...mineAll].reverse().find(b => low(b.status) === STATUS.held && low(b.room_type) === low(type))
    || [...mineAll].reverse().find(b => low(b.status) === STATUS.held);
  const place = places.find(p => low(p.retreat) === retreat && low(p.room_type) === low(type));
  const capacity = Number(s(place?.places)) || 0;
  const others = bookings.filter(b => b !== hold && low(b.retreat) === retreat && low(b.room_type) === low(type) && takesPlace(b, now)).length;
  const over = others + 1 > capacity;
  const flag = over ? 'Check: this deposit came in after this room type was full (its hold had lapsed or there was none).' : '';
  const changes = { status: STATUS.deposit, room_type: type, tier: s(product.tier), deposit: s(product.amount), deposit_paid: today(), hold_until: '' };
  if (hold) {
    await updatePlain(BOOKINGS_TAB, hold._row, { ...changes, name: s(hold.name) || pu.name, kit_purchases: addKey(hold, key), notes: [s(hold.notes), flag].filter(Boolean).join(' ') }, { who: 'Kit purchase' });
    const invited = await inviteFriends(hold, bookings, checkout);
    try { await sendBalanceChoices({ ...hold, ...changes, name: s(hold.name) || pu.name }, checkout, places); }
    catch (e) { console.error('retreat balance email', e.message); } // Ops → Retreats can resend it
    return { booking: hold.booking, status: STATUS.deposit, over, ...(invited ? { invited } : {}) };
  }
  const booking = newBookingId();
  await appendPlain(BOOKINGS_TAB, { booking, retreat, created: isoNow(), name: pu.name, email: pu.email, ...changes, kit_purchases: key, notes: ['Paid without using the Reserve button.', flag].filter(Boolean).join(' ') }, { who: 'Kit purchase' });
  return { booking, status: STATUS.deposit, over, created: true };
}

// The guest who started a group has paid: hold the friends' places for GROUP_DAYS and email each friend a link
// to pay their own deposit. A friend who pays with that email address takes their held place (recordDeposit).
async function inviteFriends(lead, bookings, checkout) {
  const friends = friendRows(bookings, lead);
  if (!friends.length) return 0;
  const until = new Date(Date.now() + GROUP_DAYS * 864e5);
  const product = findProduct(checkout || [], lead.retreat, lead.room_type, 'deposit', low(lead.tier) || 'early');
  const title = titleOf(lead.retreat), who = s(lead.name) || 'Your friend';
  const roomWord = low(lead.room_type) === 'double' ? 'double' : low(lead.room_type) === 'triple' ? 'triple' : low(lead.room_type);
  const by = until.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/New_York' });
  let sent = 0;
  for (const f of friends) {
    await updatePlain(BOOKINGS_TAB, f._row, { hold_until: until.toISOString() }, { who: 'Kit purchase' });
    const payUrl = usesStripe(lead.retreat) ? `${SITE()}/lp/${low(lead.retreat)}/pay?b=${f.booking}` : s(product?.checkout_url);
    if (!product || !payUrl) continue; // no link to send: Ops shows the hold, staff can follow up
    try {
      await sendEmail({
        to: f.email,
        subject: `${who} has saved you a place at ${title}`,
        html: layout(`A place is waiting for you at ${title}`, `<p>Hello,</p><p>${esc(who)} has booked a ${esc(roomWord)} room at <b>${esc(title)}</b> for themselves and ${friends.length === 1 ? 'you' : 'two friends'}${friends.length === 1 ? '' : ', and one of the places is yours'}.</p><p>We’re holding it for you until <b>${esc(by)}</b>. To claim it, pay your <b>$${esc(Number(depositOf(f, checkout)).toLocaleString('en-US'))}</b> non-refundable deposit here:</p>${button(payUrl, 'Claim my place')}${usesStripe(lead.retreat) ? '<p>You can pay the rest in full or in monthly payments, set up in the same checkout.</p>' : ''}<p>Please use this email address (${esc(f.email)}) at checkout so we can match it to the room. If you haven’t paid by then, the place goes back on sale.</p><p>You can read all about the retreat at <a href="https://www.embodiedphilosophy.com/lp/${esc(low(lead.retreat))}">embodiedphilosophy.com</a>.</p><p>With love,<br>${signOff(lead.retreat)}</p>`),
      });
      sent++;
    } catch (e) { console.error('retreat invite', e.message); }
  }
  return sent;
}
const titleOf = slug => s(slug).split('-').map((w, i) => i && ['of', 'the', 'and', 'in'].includes(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

async function recordBalance(pu, product, key, bookings) {
  const retreat = low(product.retreat), n = paymentsOf(product.kind);
  const mine = [...bookings].reverse().filter(x => low(x.retreat) === retreat && x.email === pu.email);
  const sameType = x => !s(product.room_type) || low(x.room_type) === low(product.room_type);
  // A later monthly payment on a plan already recorded: note it, nothing else changes
  const onPlan = mine.find(x => low(x.status) === STATUS.plan && sameType(x));
  if (n > 1 && onPlan) {
    await updatePlain(BOOKINGS_TAB, onPlan._row, { kit_purchases: addKey(onPlan, key), notes: [s(onPlan.notes), `Payment received ${today()}.`].join(' ').trim() }, { who: 'Kit purchase' });
    return { booking: onPlan.booking, status: STATUS.plan, instalment: true };
  }
  const b = mine.find(x => [STATUS.deposit, STATUS.plan].includes(low(x.status)) && sameType(x))
    || mine.find(x => [STATUS.deposit, STATUS.plan].includes(low(x.status)));
  const changes = n > 1
    ? { status: STATUS.plan, balance: s(product.amount), notes: [s(b?.notes), `Paying the balance in ${n} monthly payments from ${today()}.`].join(' ').trim() }
    : { status: STATUS.full, balance: s(product.amount), balance_paid: today() };
  if (b) {
    await updatePlain(BOOKINGS_TAB, b._row, { ...changes, kit_purchases: addKey(b, key) }, { who: 'Kit purchase' });
    return { booking: b.booking, status: changes.status };
  }
  const booking = newBookingId();
  await appendPlain(BOOKINGS_TAB, { booking, retreat, created: isoNow(), name: pu.name, email: pu.email, room_type: s(product.room_type), tier: s(product.tier), ...changes, kit_purchases: key, notes: [changes.notes, 'Check: a balance was paid but no deposit is on record for this email.'].filter(Boolean).join(' ') }, { who: 'Kit purchase' });
  return { booking, status: changes.status, created: true };
}

// The email after a deposit (and from Ops → Retreats): the balance, and each way to pay it that finishes before
// the due date. Returns how many options were offered (0 = nothing to send yet: no balance checkouts).
export async function sendBalanceChoices(b, checkout, places) {
  const place = places.find(p => low(p.retreat) === low(b.retreat) && low(p.room_type) === low(b.room_type));
  const due = s(place?.balance_due), opts = balanceOptions(checkout, b, { today: todayET(), due });
  if (!opts.length) return 0;
  const title = titleOf(b.retreat), first = s(b.name).split(' ')[0] || 'there';
  const usd = n => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
  const date = d => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const chosen = opts.find(o => o.n === (Number(b.payments) || 0));
  const total = opts[0].amount;
  const item = o => o.n === 1
    ? `<p><b>Pay in full: ${usd(o.amount)}</b>${due ? `<br>Any time before ${date(due)}.` : ''}</p>${button(o.url, `Pay ${usd(o.amount)}`)}`
    : `<p><b>${o.n} monthly payments of ${usd(o.each)}</b><br>The first when you start the plan, the last on ${date(o.last)}.</p>${button(o.url, `Start my ${o.n} payments`)}`;
  const body = chosen
    ? `<p>You chose to pay the rest${chosen.n > 1 ? ` in ${chosen.n} monthly payments` : ' in full'}. ${chosen.n > 1 ? 'Please start your plan now so it finishes in time:' : 'You can pay it here whenever you’re ready:'}</p>${item(chosen)}${opts.length > 1 ? `<p style="margin-top:28px">Changed your mind? You can choose another way instead:</p>${opts.filter(o => o !== chosen).map(item).join('')}` : ''}`
    : `<p>${opts.length > 1 ? 'You can pay it all at once or spread it out:' : 'You can pay it here:'}</p>${opts.map(item).join('')}`;
  await sendEmail({
    to: b.email,
    subject: `${title}: your place is booked`,
    html: layout(`Your place at ${title} is booked`, `<p>Hi ${esc(first)},</p><p>Thank you for your deposit. Your place in a ${esc(s(place?.label || b.room_type).toLowerCase())} is booked.</p><p>Your balance is <b>${usd(total)}</b>${due ? `, due by <b>${esc(date(due))}</b>` : ''}.</p>${body}<p>Please use this email address (${esc(b.email)}) at checkout so we can match it to your booking. Monthly payments are taken automatically from the card you use.</p><p>With love,<br>${signOff(b.retreat)}</p>`),
  });
  return opts.length;
}

// The page a guest lands on after paying their deposit: their booking's state and the links to pay the rest.
// Looked up by the booking ID their browser kept (random, not guessable); no email or other guests' details.
export async function bookingForGuest(id, sessionId) {
  if (sessionId) await confirmStripeSession(id, sessionId).catch(e => console.error('Stripe confirm', e.message));
  const d = await readAll({ fresh: true });
  const b = d.bookings.find(x => s(x.booking) === s(id));
  if (!b) return null;
  const place = d.places.find(p => low(p.retreat) === low(b.retreat) && low(p.room_type) === low(b.room_type));
  const due = s(place?.balance_due);
  return {
    booking: b.booking, retreat: low(b.retreat), status: low(b.status), firstName: s(b.name).split(' ')[0],
    room: s(place?.label || b.room_type), payments: stripePayments(b.payments) ?? (Number(b.payments) || 1), due,
    stripe: usesStripe(b.retreat) && (stripePayments(b.payments) != null || low(b.status) === STATUS.held),
    price: (low(b.tier) === 'standard' ? money(place?.price_standard) : money(place?.price_early)) || money(place?.price_standard),
    deposit: depositOf(b, d.checkout),
    held: low(b.status) === STATUS.held && takesPlace(b), plan: stripePlanOf(b.notes),
    flight: hasFlight(b.addons), flightPrice: flightFor(b.retreat)?.price || 0,
    options: low(b.status) === STATUS.held || low(b.status) === STATUS.deposit ? balanceOptions(d.checkout, b, { today: todayET(), due }) : [],
  };
}

// The balance checkout for a booking: same room type and the tier the deposit was paid at
export const balanceProduct = (checkout, b) => findProduct(checkout, b.retreat, b.room_type, 'balance', low(b.tier) || 'early');

export async function createBookingsTab() { await createTab(BOOKINGS_TAB, BOOKING_COLUMNS); }

// ---------- Stripe: one checkout for the deposit and the plan ----------

// The plan a Stripe booking is on, from the note recordStripeCheckout writes
function stripePlanOf(notes) {
  const m = s(notes).match(/Stripe: deposit paid; (\d) monthly payments? of \$([\d,.]+) on ([\d, -]+)\./);
  return m ? { n: Number(m[1]), each: money(m[2]), dates: m[3].split(',').map(x => x.trim()).filter(Boolean) } : null;
}

const fmtDay = d => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const fmtUsd = n => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const keysOf = b => s(b.kit_purchases).split(/[\s,]+/).filter(Boolean);

// A completed checkout (from the webhook, or the "booked" page as a backup): the booking's deposit is paid and
// its plan is running (or it's paid in full). Safe to run twice (the session ID is kept on the booking).
export async function recordStripeCheckout(session) {
  const meta = session?.metadata || {};
  if (!meta.booking || !(session.status === 'complete' && ['paid', 'no_payment_required'].includes(session.payment_status))) return { skipped: 'not paid' };
  const d = await readAll({ fresh: true });
  const b = d.bookings.find(x => s(x.booking) === s(meta.booking));
  if (!b) { console.error('Stripe checkout for an unknown booking', meta.booking); return { skipped: 'unknown booking' }; }
  const key = `stripe:${session.id}`;
  if (keysOf(b).includes(key)) return { booking: b.booking, skipped: 'already recorded' };
  const n = Number(meta.payments) || 0, each = Number(meta.each) || 0, dates = s(meta.dates).split(',').filter(Boolean);
  const place = d.places.find(p => low(p.retreat) === low(b.retreat) && low(p.room_type) === low(b.room_type));
  const deposit = { amount: String(depositOf(b, d.checkout)) };
  const total = (session.amount_total || 0) / 100;
  const over = low(b.status) === STATUS.held && !takesPlace(b) ? ' Check: this was paid after the hold had lapsed.' : '';
  const changes = n === 0
    ? { status: STATUS.full, deposit: s(deposit?.amount), deposit_paid: today(), balance: String(Math.max(0, total - money(deposit?.amount))), balance_paid: today(),
        notes: [s(b.notes), `Paid in full by Stripe (${fmtUsd(total)}).${over}`].join(' ').trim() }
    : { status: STATUS.plan, deposit: s(deposit?.amount), deposit_paid: today(), balance: String(Math.round(each * n * 100) / 100),
        notes: [s(b.notes), `Stripe: deposit paid; ${n} monthly ${n === 1 ? 'payment' : 'payments'} of ${fmtUsd(each)} on ${dates.join(', ')}.${over}`].join(' ').trim() };
  // The monthly payments: set up now on the saved card (before the booking is marked, so a failure here makes the
  // webhook fail and Stripe sends it again). Older checkouts already came with a subscription.
  let subId = session.subscription || '';
  if (n > 0 && !subId) subId = (await startPlan(session))?.id || '';
  const ids = [key, subId ? `sub:${subId}` : ''].filter(Boolean);
  await updatePlain(BOOKINGS_TAB, b._row, { ...changes, hold_until: '', payments: `stripe:${n}`, name: s(b.name) || s(session.customer_details?.name), kit_purchases: [...keysOf(b), ...ids].join(', ') }, { who: 'Stripe' });
  if (n > 0 && session.subscription && dates.length) { // older checkouts (subscription mode): tell the plan when to stop
    try { await endPlanAfter(session.subscription, dates[dates.length - 1]); }
    catch (e) { console.error('Stripe end plan', e.message); await updatePlain(BOOKINGS_TAB, b._row, { notes: [changes.notes, 'Check: set this plan to end after its last payment in Stripe.'].join(' ') }, { who: 'Stripe' }); }
  }
  const lead = { ...b, ...changes };
  await inviteFriends(lead, d.bookings, d.checkout).catch(e => console.error('retreat invite', e.message));
  await metaPurchase(b, session, total, place).catch(e => console.error('retreat Meta Purchase', String(e.message).slice(0, 200)));
  try {
    const first = s(b.name || session.customer_details?.name).split(' ')[0] || 'there';
    const plan = n === 0 ? `<p>You’ve paid <b>${fmtUsd(total)}</b>: your place is paid in full.</p>`
      : `<p>Today you paid your <b>${fmtUsd(money(deposit?.amount))}</b> non-refundable deposit. The rest is taken automatically from the same card: <b>${n === 1 ? `${fmtUsd(each)} on ${fmtDay(dates[0])}` : `${n} payments of ${fmtUsd(each)}, on ${dates.map(fmtDay).join(', ')}`}</b>.</p>`;
    const fl = addonsTotal(b.retreat, b.addons) ? `<p>This includes <b>${fmtUsd(addonsTotal(b.retreat, b.addons))}</b> for your domestic flight between San José and Puerto Jiménez. We’ll be in touch to book it with you.</p>` : '';
    await sendEmail({
      to: b.email, subject: `${titleCase(b.retreat)}: your place is booked`,
      html: layout(`Your place at ${titleCase(b.retreat)} is booked`, `<p>Hi ${esc(first)},</p><p>Thank you. Your place in a ${esc(s(place?.label || b.room_type).toLowerCase())} is booked.</p>${plan}${fl}<p>Stripe will email you a receipt for each payment. We’ll be in touch before the retreat with everything you need.</p><p>With love,<br>${signOff(b.retreat)}</p>`),
    });
  } catch (e) { console.error('retreat booking email', e.message); }
  return { booking: b.booking, status: changes.status };
}

// Meta's Purchase for a retreat booking paid through Stripe (the deposit, or the whole price), so the retreat ads can optimise for bookings.
// Sent once per checkout session (this runs only when the payment is first recorded); the event id matches the one the "booked" page sends
// from the browser (booked/Booked.js), so Meta counts it once. Browser ids come from the Reserve form's checkout intent, when it was kept.
async function metaPurchase(b, session, total, place) {
  if (!(total > 0) || !b.email) return;
  let intent = null;
  try { intent = await findIntent(b.email, new Date().toISOString()); } catch {}
  await sendMeta({ value: total, currency: String(session.currency || 'usd').toUpperCase(), order_id: session.id, event_id: `retreat-${session.id}`,
    time: new Date().toISOString(), source_url: `${SITE()}/lp/${low(b.retreat)}`, content_name: `${titleCase(b.retreat)}: ${s(place?.label || b.room_type)}` }, b.email, intent);
}

// A monthly payment on a plan: noted on the booking; the last one marks it paid in full. A failed one is flagged
// (Stripe retries it and emails the guest).
export async function recordStripeInvoice(invoice, paid) {
  const meta = invoice?.subscription_details?.metadata || invoice?.parent?.subscription_details?.metadata || {};
  if (!meta.booking) return { skipped: 'not a retreat plan' };
  if (paid && (invoice.billing_reason === 'subscription_create' || !(invoice.amount_paid > 0))) return { skipped: 'the deposit invoice' };
  const d = await readAll({ fresh: true });
  const b = d.bookings.find(x => s(x.booking) === s(meta.booking));
  if (!b) return { skipped: 'unknown booking' };
  const key = paid ? `inv:${invoice.id}` : `fail:${invoice.id}:${invoice.attempt_count || 1}`;
  if (keysOf(b).includes(key)) return { booking: b.booking, skipped: 'already recorded' };
  const n = Number(meta.payments) || 0;
  if (!paid) {
    await updatePlain(BOOKINGS_TAB, b._row, { kit_purchases: [...keysOf(b), key].join(', '), notes: [s(b.notes), `Check: a monthly payment of ${fmtUsd((invoice.amount_due || 0) / 100)} failed on ${today()} (Stripe retries it and emails the guest).`].join(' ').trim() }, { who: 'Stripe' });
    return { booking: b.booking, failed: true };
  }
  const count = keysOf(b).filter(k => k.startsWith('inv:')).length + 1;
  const done = n > 0 && count >= n;
  await updatePlain(BOOKINGS_TAB, b._row, {
    kit_purchases: [...keysOf(b), key].join(', '),
    notes: [s(b.notes), `Payment ${count} of ${n} received ${today()}.`].join(' ').trim(),
    ...(done ? { status: STATUS.full, balance_paid: today() } : {}),
  }, { who: 'Stripe' });
  return { booking: b.booking, payment: count, of: n, done };
}

// The "booked" page's backup: if Stripe's webhook hasn't arrived yet, check the session directly
export async function confirmStripeSession(bookingId, sessionId) {
  if (!stripeConfigured() || !/^cs_[A-Za-z0-9_]+$/.test(s(sessionId))) return null;
  const session = await getSession(sessionId);
  if (s(session?.metadata?.booking) !== s(bookingId)) return null;
  return recordStripeCheckout(session);
}

// The pay page (a friend claiming their place, or anyone whose checkout didn't finish): a new Stripe checkout for
// a booking that is still held
export async function stripeCheckoutForBooking(bookingId, payments, flight) {
  const d = await readAll({ fresh: true });
  const b = d.bookings.find(x => s(x.booking) === s(bookingId));
  if (!b || !usesStripe(b.retreat)) throw new BookingError('We couldn’t find that booking.', 404);
  if (low(b.status) !== STATUS.held) throw new BookingError(low(b.status) === STATUS.cancelled ? 'This place is no longer held. Please reserve again on the retreat page.' : 'This place is already paid for.', 409);
  if (!takesPlace(b)) throw new BookingError('The hold on this place has lapsed. Please reserve again on the retreat page.', 409);
  const place = d.places.find(p => low(p.retreat) === low(b.retreat) && low(p.room_type) === low(b.room_type));
  const deposit = findProduct(d.checkout, b.retreat, b.room_type, 'deposit', low(b.tier) || 'early');
  if (!place || !deposit) throw new BookingError('Reservations for this room type aren’t open.', 409);
  const addons = typeof flight === 'boolean' ? (flight && flightFor(b.retreat) ? 'flight' : '') : s(b.addons);
  const st = await stripeCheckoutFor({ ...b, addons }, place, depositOf(b, d.checkout), payments);
  await updatePlain(BOOKINGS_TAB, b._row, { payments: `stripe:${st.plan.n}`, addons }, { who: 'retreat page' });
  return { url: st.url };
}
