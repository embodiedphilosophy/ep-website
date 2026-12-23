// One loader for a course and its parts (audit step 5.6 and 6: docs/course-system/step-6-slbt-eight-parts-design.md section 4). First user: the SLBT Workshops
// 2026–27, one course with eight parts. READ ONLY, and nothing a visitor sees or buys reads it: it runs only in SHADOW (SLBT_ONE_COURSE=shadow), where
// lib/opensessions/partsshadow.js compares what it would say with what the site says today and logs the differences. Without that switch it is never called.
//
// A session belongs to a part when its `Course ID` equals the course and its `Part` equals the part's id ('part-3'). There is NO fallback to position,
// title or date. A row with a Course ID but no Part is "unlinked", two rows claiming one part is a problem, and none of it is guessed: `problems[]` says so.
//
// buildCourse() is pure (rows in, course out). loadCourse() is the one calendar read (cached like lib/calendar.js).
import { SESSIONS, nyToday, isHeldSession } from '@/components/opensessions/data';
import { PART_ART } from '@/components/opensessions/partart';
import { startsAt, endsAt } from '@/lib/opensessions/library';
import record from '../data/slbt-parts.json';

const clean = v => String(v ?? '').trim();
const practicum = e => /practicum/i.test(`${e.title || ''} ${e.internal_title || ''} ${e.module_title || ''}`);
// "Title: Subtitle" → { title, sub } at the first colon (the same rule as lib/opensessions/fromops.js splitTitle; a copy so this file has no network imports)
const split = t => { const s = clean(t), i = s.indexOf(': '); return i > 0 ? { title: s.slice(0, i).trim(), sub: s.slice(i + 2).trim() } : { title: s, sub: '' }; };

export const COURSE_PARTS = record.parts;

// The course Ops stored on the Saturdays: the Course ID most of the part Saturdays carry ('' until step 4 has written one)
function courseIdOf(rows, parts) {
  const sats = new Set(parts.map(p => p.saturday)), count = new Map();
  for (const e of rows) if (!practicum(e) && sats.has(e.date) && clean(e.course_id)) count.set(clean(e.course_id), (count.get(clean(e.course_id)) || 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] || '';
}

// rows: loadCalendar()'s rows (they carry course_id and part)   → the course, with `problems[]` and `ready`
//   ready: every part has exactly one Saturday linked, nothing is unlinked or doubled, and every Saturday names itself (Title Prefix = off):
//          the same condition under which sessionsFromOps lets Ops's titles over the code's list
export function buildCourse(rows = [], { today = nyToday(), parts = COURSE_PARTS } = {}) {
  const courseId = courseIdOf(rows, parts), problems = [];
  const mine = courseId ? rows.filter(e => clean(e.course_id) === courseId) : [];
  const ids = new Set(parts.map(p => p.part_id));
  const out = parts.map(p => ({ partId: p.part_id, n: p.n, saturdayRows: [], sundayRows: [] }));
  for (const e of mine) {
    const part = clean(e.part).toLowerCase();
    if (!part) { problems.push(`${e.sched_id || e.id} is in the course but has no Part`); continue; }
    if (!ids.has(part)) { problems.push(`${e.sched_id || e.id} names ${part}, which is not one of the ${parts.length}`); continue; }
    out.find(p => p.partId === part)[practicum(e) ? 'sundayRows' : 'saturdayRows'].push(e);
  }
  for (const p of out) {
    if (p.saturdayRows.length > 1) problems.push(`${p.saturdayRows.length} Saturday sessions claim ${p.partId}`);
    if (p.sundayRows.length > 1) problems.push(`${p.sundayRows.length} Sunday sessions claim ${p.partId}`);
    if (!p.saturdayRows.length) problems.push(`${p.partId} has no Saturday session`);
  }
  if (!courseId) problems.unshift('no Saturday carries a Course ID yet');
  const named = mine.filter(e => !practicum(e)).every(e => e.title_prefix === 'off') && mine.some(e => !practicum(e));
  const next = [...parts].sort((a, b) => a.saturday.localeCompare(b.saturday)).find(p => (out.find(o => o.partId === p.part_id).saturdayRows[0]?.date || p.saturday) >= today);
  return {
    courseId, name: record.name, aliases: record.aliases, problems, ready: !problems.length && named,
    parts: parts.map((p, i) => {
      const sat = out[i].saturdayRows[0], sun = out[i].sundayRows[0], satDate = sat?.date || p.saturday, s = { sat: satDate };
      return {
        partId: p.part_id, n: p.n, title: p.title, subtitle: p.subtitle, teachers: p.teachers, landing: p.landing, courseSlug: p.course_slug,
        saturday: { date: satDate, startsAt: startsAt(s), endsAt: endsAt(s), status: satDate < today ? 'demand' : p === next ? 'next' : 'coming', row: sat || null },
        sunday: { date: sun?.date || p.sunday, row: sun || null },
        art: PART_ART[p.part_id], legacy: { productName: p.legacy.product_name, tagName: p.legacy.tag_name },
        held: isHeldSession({ page: p.landing, course: p.course_slug || undefined }),
      };
    }),
  };
}

// Exactly today's SESSIONS shape, so a first swap changes nothing: { n, rn, title, sub, sat, sun, teacher, page, course, img, alt, ground, deva, term, competency,
// thread, shownTitle?, fromOps? }. `title` stays the code's frozen title (it names Stripe products and Kit tags); what Ops says is `shownTitle`.
// Not ready (a problem, or the program not switched over to its own titles): the code's list, untouched, as sessionsFromOps does.
export function sessionsFromCourse(course, list = SESSIONS) {
  if (!course?.ready) return list;
  return list.map(s => {
    const part = course.parts.find(p => p.partId === `part-${s.n}`), e = part?.saturday.row;
    if (!e) return s;
    const { title, sub } = split(e.module_title || e.title);
    const teacher = String(e.teachers || '').split(',').map(x => x.trim()).filter(Boolean).join(' & ');
    return { ...s, shownTitle: title || s.title, sub: sub || s.sub, sat: e.date || s.sat, teacher: teacher || s.teacher, fromOps: true };
  });
}

// The one calendar read. Never throws: a calendar that can't be read gives a course that is not ready, and the problem says why.
export async function loadCourse({ today } = {}) {
  try {
    const { loadCalendar, calendarConfigured } = await import('@/lib/calendar');
    if (!calendarConfigured()) return { ...buildCourse([], { today }), problems: ['the calendar is not configured'] };
    return buildCourse(await loadCalendar(), { today });
  } catch (e) {
    return { ...buildCourse([], { today }), problems: [`the calendar could not be read: ${String(e.message || e).slice(0, 80)}`] };
  }
}
