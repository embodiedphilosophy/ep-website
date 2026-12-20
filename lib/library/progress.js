// How far a member is in each of their Circle courses, for "My Course Library": a course they have started (one lesson or
// more marked complete) moves up into My Courses even when their membership is what opened it. Read as the member through
// Circle's headless API (courseSections in lib/school/circle.js, lesson progress.status 'complete'), a few courses at a time,
// cached ten minutes per course, and cut off after a time budget so the page never waits long; courses not read in time just
// count as not started.
import { headlessConfigured, courseSections } from '../school/circle';
import { normSection } from '../hub/wisdom';

export const MAX_COURSES = 80;
const TTL = 10 * 60 * 1000;

// Pure: a course's sections → { done, total } lessons
export function countLessons(sections) {
  let done = 0, total = 0;
  for (const s of sections || []) for (const l of normSection(s).lessons) { total++; if (l.done) done++; }
  return { done, total };
}

export async function courseProgress(email, ids, { budgetMs = 8000, at = 6, read = courseSections } = {}) {
  if (!headlessConfigured() || !email) return { progress: {}, unavailable: true };
  const list = [...new Set((ids || []).map(Number).filter(n => Number.isInteger(n) && n > 0))].slice(0, MAX_COURSES);
  const progress = {};
  let next = 0, stop = false;
  const timer = new Promise(res => setTimeout(() => { stop = true; res(); }, budgetMs));
  async function worker() {
    while (!stop && next < list.length) {
      const id = list[next++];
      try { progress[id] = countLessons(await read(email, id, TTL)); }
      catch (e) { if (![403, 404].includes(e.status)) console.error('library progress', id, e.message); }
    }
  }
  await Promise.race([Promise.all(Array.from({ length: at }, worker)), timer]);
  stop = true;
  return { progress, unavailable: false };
}
