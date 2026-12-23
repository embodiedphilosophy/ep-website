// SLBT_ONE_COURSE=shadow: the site keeps using SESSIONS and sessionsFromOps exactly as it does, and this logs every difference between that list and what the
// one-course loader (lib/course.js) would say, as `[slbt-parts] …` in the runtime logs (the same idea as [products-shadow]). It changes nothing a visitor sees,
// reads nothing but the calendar rows sessionsFromOps already read, writes nothing, and never throws. Any other value of SLBT_ONE_COURSE (or none) does nothing.
import { buildCourse, sessionsFromCourse } from '@/lib/course';
import { SESSIONS } from '@/components/opensessions/data';

export const shadowOn = (env = process.env) => String(env.SLBT_ONE_COURSE || '').trim().toLowerCase() === 'shadow';
const FIELDS = ['n', 'title', 'shownTitle', 'sub', 'sat', 'sun', 'teacher', 'page', 'course', 'fromOps'];

// Pure: the differences between two lists, as sentences. [] when they agree on every field the site reads.
export function differences(today, loader) {
  const out = [];
  if (today.length !== loader.length) out.push(`the lists have ${today.length} and ${loader.length} sessions`);
  today.forEach((a, i) => {
    const b = loader[i]; if (!b) return;
    for (const f of FIELDS) if (a[f] !== b[f]) out.push(`part ${a.n} ${f}: the site says ${JSON.stringify(a[f])}, the course says ${JSON.stringify(b[f])}`);
  });
  return out;
}

// Pure: what one look reports. `list` is what sessionsFromOps returned, `cal` the calendar rows it used.
export function compare(list, cal, today) {
  const course = buildCourse(cal, { today });
  return { problems: course.problems, ready: course.ready, diffs: differences(list, sessionsFromCourse(course, SESSIONS)) };
}

let last = 0;
export function shadowCompare(list, cal, { env = process.env, now = Date.now(), log = console.log, today } = {}) {
  try {
    if (!shadowOn(env) || now - last < 10 * 60 * 1000) return null;   // at most one look every ten minutes per server
    last = now;
    const r = compare(list, cal, today);
    log(`[slbt-parts] ${r.diffs.length} differences, ${r.problems.length} problems${r.ready ? ' (ready)' : ' (not ready: the site keeps using its own list)'}`);
    for (const d of r.diffs.slice(0, 20)) log(`[slbt-parts] ${d}`);
    for (const p of r.problems.slice(0, 20)) log(`[slbt-parts] problem: ${p}`);
    return r;
  } catch (e) { try { log(`[slbt-parts] could not compare: ${String(e.message || e).slice(0, 120)}`); } catch { /* the log itself failed: nothing else to do */ } return null; }
}
export const _forget = () => { last = 0; };   // tests only
