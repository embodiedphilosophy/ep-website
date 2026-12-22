// What one member sees on the Circle pages this site draws (Calendar, Today, My Course Library), beside the Circle spaces they are in.
// For the Tech Issues agent (app/api/ops/member-view). Reads only; anything that can't be read is null ("couldn't look"), never an empty list.
import { circleConfigured, memberIdFor, memberSpaceIds } from '../circle';
import { getCatalogRows } from '../catalog';
import { todayET } from '../events';
import { loadLibrary } from '../library/load';
import { eventsFor } from './joined';
import { fullSchedule, openCards } from './programmes';
import { tierFor } from './tier';

const val = (r, k) => String(r?.[k] ?? '').trim();

// Pure: put the pieces side by side. joined: the Library entries whose Circle space they are in; differences: what a person would notice.
export function compare({ spaces, rows, items, cards, library }) {
  const joined = !spaces || !rows ? null : rows.filter(r => val(r, 'circle_space_id') && spaces.has(val(r, 'circle_space_id')))
    .map(r => ({ title: val(r, 'title'), offering_id: val(r, 'offering_id'), circle_space_id: val(r, 'circle_space_id') }));
  const differences = [];
  for (const j of joined || []) {
    const its = (items || []).filter(i => val(i, 'series').toLowerCase() === j.offering_id.toLowerCase());
    if (its.some(i => i.locked)) differences.push(`${j.title}: they are in its Circle space, but the Calendar shows it as not theirs ("Not in your plan").`);
    if (its.length && !its.some(i => i.locked) && cards && !cards.some(c => c.title === j.title) && its[0].key === 'event') differences.push(`${j.title}: they are in its Circle space, but Today doesn't list it.`);
    const lib = (library || []).find(i => i.title === j.title);
    if (library && lib?.locked) differences.push(`${j.title}: they are in its Circle space, but My Course Library shows it locked.`);
  }
  return { joined, differences };
}

export async function memberView(email) {
  const soft = p => Promise.resolve(p).catch(() => null), today = todayET();
  const id = circleConfigured() ? await soft(memberIdFor(email)) : null;
  const [level, spaces, rows, events] = await Promise.all([
    soft(tierFor(email)), id ? soft(memberSpaceIds(id)) : null, soft(getCatalogRows()), soft(eventsFor(email)),
  ]);
  const tier = level?.tier || 'none';
  const items = events && fullSchedule(events, tier, today), cards = events && openCards({ events, tier, today });
  const lib = await soft(loadLibrary({ email, tier, admin: false, uid: '' }, new Set()));
  const slim = i => ({ title: i.title, date: i.date, programme: i.programme, yours: !i.locked });
  return {
    in_circle: circleConfigured() ? !!id : null, level: level ? tier : null,
    calendar: items && { yours: items.filter(i => !i.locked).length, not_yours: items.filter(i => i.locked).length, one_off: items.filter(i => i.key === 'event' || i.key === 'seasonal').slice(0, 15).map(slim) },
    today: cards && cards.map(c => ({ title: c.title, next: c.next?.start || c.next?.date || null })),
    library: lib && { theirs: lib.items.filter(i => i.owned).map(i => i.title).slice(0, 40), locked: lib.items.filter(i => i.locked).length },
    ...compare({ spaces, rows, items, cards, library: lib?.items || null }),
  };
}
