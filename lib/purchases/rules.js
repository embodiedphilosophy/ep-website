// What a Kit purchase should set off. Pure rules, no network: lib/purchases/pipeline.js carries them out.
//
// This replaces four Make scenarios that each ran on every Kit purchase (about 26 Make credits per $1 sale):
//   1. "Kit purchase → PWYC bridge": pay-what-you-can on-demand courses → tag by amount, fill the pwyc_* fields,
//      start the Study ($79+) or Practice (under $79) follow-up sequence. Skipped for members and current students.
//   2. "Kit purchase → Circle course": put the buyer in the matching Circle course (made if it doesn't exist yet).
//   3. "Kit purchase → Circle (Haṃsa · Tibetan Book)": the two older courses with their own spaces / sequence.
//   4. "Kit purchase → Meta Conversions API": one Purchase event per paid purchase (Kit Commerce and SamCart).
// The Cyber Week tags were the fifth; lib/kittags/cyber.js already does those on the 15-minute purchase-tags cron.

export const IDS = {
  pwycSupporterTag: 24873172, // PWYC: Supporter ($79+)
  pwycEntryTag: 24873173, // PWYC: Entry (under $79)
  pwycStudySequence: 2938980, // PWYC bridge · Study track
  pwycPracticeSequence: 2938981, // PWYC bridge · Practice track
  hamsaSpace: 2896984, // 🦢 21-Day Haṃsa Sādhana
  tibetanTag: 24274392, // Purchased: Tibetan Book of the Dead
  tibetanSequence: 2915957, // Course delivery · Tibetan Book of the Dead
  tibetanSpace: 2910247,
  newCourseGroup: 1221045, // space group new courses are made in
};

// Courses whose Circle space doesn't match the Kit product's name
const FIXED_SPACES = [
  [/path of the heart/i, 2956092],
  [/metaphor, mantra/i, 2956108],
  [/introduction to sanskrit/i, 2909322],
];

// Old Circle slugs for three courses, used in the PWYC emails' course link
const SLUG_ALIAS = {
  'yogic-perception': 'bonus-seminar-yogic-perception',
  'dream-yoga-awakening-through-lucid-dreaming': 'bonus-seminar-dream-yoga',
  'introduction-to-sanskrit-a-workshop-for-yoga-meditation-and-chanting-practitioners': 'bonus-seminar-introduction-to-sanskrit',
};

// Products with their own access engines (memberships, Sādhana School, Navarātri) or the Haṃsa / Tibetan rules below
const NOT_A_COURSE = ['navaratri', 'sadhana school', 'wisdom school', 'meditation mondays', 'meditation pass', 'sahrdaya', 'slbt', 'hamsa', 'tibetan', 'yoga pass'];

export const ascii = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
const low = s => ascii(s).toLowerCase();

export const courseName = product => String(product || '').split(' (')[0].trim();

// Same slug rule as the Make scenario: ascii, lower case, punctuation to spaces, words joined with "-"
export function slugOf(product) {
  return low(courseName(product)).replace(/'/g, '').replace(/[&:,.?!/\-]/g, ' ').split(' ').filter(Boolean).join('-');
}

const money = v => { const n = Number(String(v ?? '').replace(/[^0-9.\-]/g, '')); return Number.isFinite(n) ? n : NaN; };

// A purchase from Kit's API or its webhook, made uniform
export function normalise(p) {
  const pu = p?.purchase || p || {};
  return {
    id: pu.id,
    txn: String(pu.transaction_id ?? ''),
    status: pu.status ?? null,
    source: String(pu.source || ''),
    email: String(pu.email_address || pu.email || '').trim().toLowerCase(),
    currency: String(pu.currency || 'USD').toUpperCase(),
    time: pu.transaction_time || new Date().toISOString(),
    total: money(pu.total),
    products: Array.isArray(pu.products) ? pu.products : [],
  };
}

// SamCart purchases reach Kit with an all-digit transaction id; Kit Commerce ids have letters
export const isSamcart = pu => /samcart/i.test(pu.source) || /^\d+$/.test(pu.txn);
// Courses are only given for Kit's own checkout (Commerce); SamCart, Shopify and Uscreen have their own routes
const isCommerce = pu => !isSamcart(pu) && !/shopify|uscreen/i.test(pu.source);

// Tag names that mean "already a member or student: no PWYC follow-up". tagNames: lower-cased names.
export function isMemberOrStudent(tagNames) {
  return tagNames.some(n => n.startsWith('member:') || n.includes('exclude: current student') || n.includes('practice reset'));
}

// The Circle space for a course, or null. spaces: [{ id, name, slug }]
export function matchSpace(product, spaces) {
  const name = courseName(product);
  for (const [re, id] of FIXED_SPACES) if (re.test(name)) return id;
  const byName = spaces.find(s => String(s.name || '').trim() === name);
  if (byName) return byName.id;
  const slug = slugOf(product);
  const bySlug = spaces.find(s => String(s.slug || '') === slug);
  return bySlug ? bySlug.id : null;
}

// The steps for one purchase. Each: { kind, ...details }. Needs the buyer's tag names only when a PWYC product is
// in the purchase (needsTags tells the caller), and the Circle spaces when a course is.
export function plan(raw, { tagNames = [], spaces = [] } = {}) {
  const pu = normalise(raw);
  const steps = [];
  if (!pu.email.includes('@')) return { pu, steps, skipped: 'no email' };
  if (pu.status && !/paid|complete|succeeded/i.test(pu.status)) return { pu, steps, skipped: `status ${pu.status}` };

  if (isCommerce(pu)) {
    for (const prod of pu.products) {
      const name = String(prod?.name || '').trim();
      if (!name) continue;
      const n = low(name);

      // 1. Pay-what-you-can on-demand course → follow-up sequence by amount
      if (n.includes('(on demand)') && !isMemberOrStudent(tagNames)) {
        const amount = Number.isFinite(money(prod.unit_price)) ? money(prod.unit_price) : pu.total;
        const supporter = amount >= 79;
        const slug = slugOf(name);
        steps.push({
          kind: 'pwyc', product: name, amount,
          tag: supporter ? IDS.pwycSupporterTag : IDS.pwycEntryTag,
          sequence: supporter ? IDS.pwycStudySequence : IDS.pwycPracticeSequence,
          fields: { pwyc_amount: String(amount), pwyc_course: courseName(name), pwyc_course_url: `https://ss.embodiedphilosophy.com/c/${SLUG_ALIAS[slug] || slug}` },
        });
      }

      // 3. Haṃsa Sādhana and the Tibetan Book of the Dead
      if (n.includes('hamsa')) steps.push({ kind: 'space', product: name, space: IDS.hamsaSpace });
      else if (n.includes('tibetan book')) {
        steps.push({ kind: 'tag', product: name, tag: IDS.tibetanTag });
        steps.push({ kind: 'sequence', product: name, sequence: IDS.tibetanSequence });
        steps.push({ kind: 'space', product: name, space: IDS.tibetanSpace });
      } else if (!NOT_A_COURSE.some(x => n.includes(x))) {
        // 2. Any other course → its Circle space, made if missing
        const space = matchSpace(name, spaces);
        steps.push(space ? { kind: 'space', product: name, space } : { kind: 'newCourse', product: name, name: courseName(name), slug: slugOf(name) });
      }
    }
  }

  // 4. Meta Purchase event, once per paid purchase (same event ids as the Make scenario, so Meta dedupes)
  if (pu.total > 0) {
    const sc = isSamcart(pu);
    steps.push({
      kind: 'meta',
      event_id: sc ? `samcart-${pu.txn}` : `kit-${pu.id}`,
      order_id: sc ? `samcart-${pu.txn}` : pu.txn,
      source_url: sc ? 'https://embodiedphilosophy.com' : 'https://go.embodiedphilosophy.com/products',
      value: pu.total, currency: pu.currency, time: pu.time,
      content_name: sc ? pu.products.map(p => p?.name).filter(Boolean).join(', ').replace(/"/g, '') : undefined,
    });
  }
  return { pu, steps };
}

// Whether planning this purchase needs the buyer's tags (only for PWYC on-demand products from Kit's checkout)
export function needsTags(raw) {
  const pu = normalise(raw);
  return isCommerce(pu) && pu.products.some(p => low(p?.name).includes('(on demand)'));
}
