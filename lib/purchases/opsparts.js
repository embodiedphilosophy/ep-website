// Parts of a program sold one by one, made in Ops (ep-ops lib/ops/partcheckouts.js: a Stripe payment link for each part). Nothing about
// a part is written in this code. What a buyer gets is read, at the moment of payment, from what Ops keeps:
//   the part           its Course Library entry (database table ops_offerings, the same database as ep-ops)
//   Circle             the entry's course or space (circle_course_id / circle_space_id), and the program's row on the "Circle Groups"
//                      tab of EP-Programming-Calendar (its live-sessions space; its course or home space when the entry has none)
//   Kit                the program's "Enrolled" tag on the "Program Emails" tab (its welcome email and Zoom-link reminders go to it),
//                      and "Purchased: <part title>", as for any other workshop
// The link itself carries the part's name and Circle space as they were when the checkout was made (metadata title, space; only our
// Stripe key can set them). The name is used for the "Purchased:" tag, so renaming a part doesn't start a new tag. The space is used when
// the entry has none any more.
// Anything that can't be found is returned as a problem, never skipped: the sale is marked failed, staff are emailed and Stripe tries again.
import { neon } from '@neondatabase/serverless';
import { readRange, toObjects } from '@/lib/google';
import { sendEmail, layout, esc } from '@/lib/ops/email';

// The marks ep-ops puts on a part's payment link (Stripe copies them to each checkout). No checkout made by this website has them.
export const isOpsPart = m => m?.kind === 'course' && !!(m.ops_program || String(m.ops_key || '').startsWith('ep_part_'));

const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
let sqlFn = null, sheetFn = null;
const sql = () => { if (sqlFn) return sqlFn; if (!url()) throw new Error('DATABASE_URL is not set'); return (sqlFn = neon(url())); };
const tab = async name => {
  if (sheetFn) return sheetFn(name);
  if (!process.env.CALENDAR_SHEET_ID) throw new Error('CALENDAR_SHEET_ID is not set');
  return toObjects(await readRange(process.env.CALENDAR_SHEET_ID, `'${name}'!A1:Z3000`, { fresh: true }));
};
export const _setSources = ({ sql: s = null, tab: t = null } = {}) => { sqlFn = s; sheetFn = t; };   // tests only

const low = v => String(v ?? '').trim().toLowerCase();
const num = v => (/^\d+$/.test(String(v ?? '').trim()) ? Number(String(v).trim()) : 0);

// Pure: the entry, the two tabs and the link's metadata → { item (as lib/purchases/stripecourse.js sells one), problems, notes }
export function partItem(entry, groups, emails, link = {}) {
  const slug = entry.offering_id, title = String(link.title || entry.title || '').trim();
  const keys = new Set([entry.series, slug].map(low).filter(Boolean));
  const mine = rows => rows.find(r => keys.has(low(r.offering ?? r.series)));
  const g = mine(groups) || {}, mail = mine(emails) || {};
  const home = num(entry.circle_course_id) || num(entry.circle_space_id) || num(g.circle_course_space_id) || num(g.circle_home_space_id) || num(link.space);
  const spaces = [...new Set([home, num(g.circle_event_space_id)].filter(Boolean))];
  const enrolled = String(mail.enrolled_tag || '').trim(), tagId = num(mail.tag_id);
  const problems = [], notes = [];
  if (!title) problems.push({ kind: 'title', error: `The Course Library entry “${slug}” has no title, so it has no “Purchased:” tag.` });
  if (!home) problems.push({ kind: 'circle', error: `“${title || slug}” has no course or space in Circle. In Ops, open it and push it to Circle (or link its space).` });
  if (!tagId && !enrolled) problems.push({ kind: 'kit', error: `“${title || slug}” has no “Enrolled” tag (no row on Program Emails), so no welcome or Zoom-link emails. In Ops, open its Student emails and set them up.` });
  if (!tagId && enrolled) notes.push({ kind: 'reminders', error: `Ops has named the tag “${enrolled}” but not made it in Kit, so its Zoom-link reminders may not be scheduled. Open Student emails in Ops and press “Set up again”.` });
  if ((tagId || enrolled) && mail.welcome_state !== 'on') notes.push({ kind: 'welcome', error: `The welcome email for “${title || slug}” isn’t turned on in Ops.` });
  return {
    problems, notes,
    item: {
      slug, kind: 'event', opsPart: true, credit: false, title: title || slug, kitName: title || slug, page: '/courses', bumps: [], spaces,
      ...(tagId ? { tag: tagId } : {}), tagNames: [...(!tagId && enrolled ? [enrolled] : []), ...(title ? [`Purchased: ${title}`] : [])],
    },
  };
}

const sources = () => Promise.all([tab('Circle Groups'), tab('Program Emails')]);

// Throws when the database or the sheet can't be read: nothing is given, and Stripe tries again. An entry that isn't there is a problem of
// its own: the buyer still gets what the link names.
export async function loadPart(slug, link = {}) {
  const data = (await sql()`SELECT data FROM ops_offerings WHERE id = ${slug}`)[0]?.data;
  const part = partItem({ ...data, offering_id: slug }, ...(await sources()), link);
  if (!data) part.problems.unshift({ kind: 'entry', error: `No Course Library entry “${slug}” in the database this website reads. Was it deleted in Ops, or do the website and Ops use different databases?` });
  return part;
}

// Every part with a checkout made in Ops, and what a buyer of it would get today (for app/api/course/parts-check)
export async function checkParts() {
  const rows = (await sql()`SELECT data FROM ops_offerings WHERE data ? 'stripe_checkout'`).map(r => r.data).filter(d => d.stripe_checkout?.url);
  if (!rows.length) return [];
  const [groups, emails] = await sources();
  return rows.map(d => {
    const { item, problems, notes } = partItem(d, groups, emails);
    return { id: item.slug, title: item.title, circle: item.spaces, kit_tag_id: item.tag || null, kit_tags: item.tagNames, problems: problems.map(p => p.error), notes: notes.map(n => n.error) };
  });
}

export const staffEmail = () => process.env.STAFF_ALERT_EMAIL || 'jacob@embodiedphilosophy.com';
// An email to staff. Never throws (the caller still fails the sale), and says so in the log if it couldn't be sent.
export async function alertStaff(subject, lines) {
  try {
    await sendEmail({ to: staffEmail(), subject, html: layout(subject, lines.filter(Boolean).map(l => `<p>${esc(l)}</p>`).join('')) });
    return true;
  } catch (e) { console.error('STAFF ALERT NOT SENT:', subject, e.message); return false; }
}
