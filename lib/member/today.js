// The free layer of the Today page: the same for every member, whatever they have bought, and the free tier of the
// practice app. Practice summary, the teaching, the sacred days, and how many sat today. (The pañcāṅga depends on where the
// viewer is, so it is worked out in the browser, and for the app at /api/panchanga: lib/panchanga/.)
// Each part stands alone: if one is unavailable the others still come back.
import { practiceAvailable, practiceSummary, practisingOn, cleanToday, QUALITIES, EXTRAS } from './practice';
import { currentTeaching } from './teaching';
import { sacredAheadNow } from './sacred';

export async function freeToday({ uid, today: rawToday }) {
  const today = cleanToday(rawToday);
  // The sheet tabs and the practice log are independent: ask for all of them at once
  const [teaching, sacred, practice, practisingToday] = await Promise.all([
    currentTeaching(today).catch(() => null),
    sacredAheadNow(today).catch(() => []),
    practiceAvailable() ? practiceSummary(uid, today).then(p => ({ ...p, qualities: QUALITIES, extras: EXTRAS })).catch(() => null) : null,
    practiceAvailable() ? practisingOn(today).catch(() => null) : null,
  ]);
  return { today, teaching, sacred, practice: practice || null, practisingToday: practisingToday ?? null };
}

// The whole page: the free layer plus the member's enrolment. tier is the membership tier name (an admin may preview
// another). Each part stands alone, like the free layer.
import { eventsFor } from './joined';
import { comingUp, openCards, programmesFor, lockedCard, weekAhead } from './programmes';
import { memberSummary, ceReady } from '../ce/service';
import { formationAvailable, formationFor } from './formation';
import config from '@/data/mentee.json';
import { findSeason } from '../school/config';
import { readTab, TABS, assignmentsFor } from '../mentee/content';
import { MENTORS_TAB, mentorOn, sameLink } from '../mentee/mentors';
import { windowTimes, eventTypeFor, calendlyConfigured } from '../mentee/calendly';
import { oneToOnes } from './schedule';
import menteeConfig from '../../data/mentee.json';
import { menteeAvailable, doneIds } from '../mentee/store';
import { weekNumber } from '../mentee/week';

// How many of this week's Sahṛdaya Upāya assignments a mentee hasn't ticked yet (the same list and ticks as "This week")
export async function dueThisWeek(uid, today) {
  const season = findSeason(config.programme, config.season);
  if (!season || !menteeAvailable()) return null;
  const week = weekNumber(season.starts_on, today);
  const [rows, done] = await Promise.all([readTab(TABS.assignments), doneIds(uid)]);
  return assignmentsFor(rows, season.slug, week).filter(a => !done.has(a.id)).length;
}

export async function memberToday({ uid, email, tier, today }) {
  // Everything the page needs is independent of everything else, so all of it is asked for at once (each part stands alone)
  const day = cleanToday(today);
  const [free, events, ce, formation, due, mentors] = await Promise.all([
    freeToday({ uid, today: day }),
    eventsFor(email).catch(() => []),   // with the one-off programmes they signed up for marked as theirs
    tier === 'wisdom_plus' && ceReady() ? memberSummary(email, { tier, wisdomPlus: true }, day).catch(() => null) : null,
    tier === 'mentee' && formationAvailable() ? formationFor(email).catch(() => null) : null,
    tier === 'mentee' ? dueThisWeek(uid, day).catch(() => null) : null,
    tier === 'mentee' ? readTab(MENTORS_TAB).catch(() => []) : [],   // who holds each month's one-to-one
  ]);
  const { locked } = programmesFor(tier);
  const times = tier === 'mentee' ? await windowState(free.today, mentors).catch(() => null) : null;
  return { ...free, tier, cards: openCards({ events, tier, today: free.today, ce, formation, due, mentors, times }), locked: locked.map(lockedCard), comingUp: comingUp(events, tier, free.today, 4, mentors), week: weekAhead(events, tier, free.today, 7, mentors) };
}

// Where the coming one-to-one window stands ('open', 'full', 'soon'); null when there is no open window or Calendly can't say
async function windowState(today, mentors) {
  const win = oneToOnes(today, 1, mentors)[0];
  if (!win?.book || !calendlyConfigured()) return null;
  const m = mentorOn(mentors, win.date, menteeConfig);
  const type = m.eventType || (sameLink(m.url, menteeConfig.booking_url) ? menteeConfig.calendly_event_type : await eventTypeFor(m.url));
  if (!type) return null;
  return windowTimes(type, win.date, win.end_date);
}
