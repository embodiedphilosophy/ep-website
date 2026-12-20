// The network side of the Open Sessions library (lib/opensessions/library.js has the rules). Read-only.
import { findSubscriber, subscriberTagIds, listTags } from '@/lib/kit';
import { eventRows } from '@/lib/events';
import { listEvents } from '@/lib/circle';
import { vimeoIn } from '@/lib/school/tabs';
import { OPEN_SESSIONS } from '@/lib/purchases/stripecourse';

let tagCache = { at: 0, map: null };
async function tagNames() {
  if (tagCache.map && Date.now() - tagCache.at < 10 * 60000) return tagCache.map;
  const map = new Map((await listTags()).map(t => [t.id, t.name]));
  tagCache = { at: Date.now(), map };
  return map;
}
// A person's Kit tag names, or null when they aren't in Kit
export async function tagsOf(email) {
  if (!process.env.KIT_API_KEY || !email) return null;
  const sub = await findSubscriber(email);
  if (!sub) return null;
  const [ids, names] = await Promise.all([subscriberTagIds(sub.id), tagNames()]);
  return { first: sub.first_name || '', names: ids.map(id => names.get(id)).filter(Boolean) };
}

const player = v => {
  const m = /^(\d{5,})(?:\/([0-9a-f]{6,}))?$/i.exec(String(v || '').trim());
  return m ? `https://player.vimeo.com/video/${m[1]}${m[2] ? `?h=${m[2]}&` : '?'}dnt=1` : '';
};
const etDay = iso => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(iso));
// A session's recording as a Vimeo player address, or ''. In order: a Vimeo video ID typed on its event in Ops (Event Details ›
// Vimeo Video ID, or the schedule's Video ID); then the link the recording automation puts on its Circle event (the Open Sessions
// space, that Saturday).
export async function recordingFor(s) {
  try {
    const row = (await eventRows()).find(e => e.date === s.sat && /open session/i.test(`${e.title || ''} ${e.public_title || ''} ${e.series || ''}`)
      || (e.date === s.sat && String(e.public_title || e.title || '').toLowerCase().includes(s.title.toLowerCase())));
    const typed = player(row?.vimeo_video_id) || player(row?.video_id);
    if (typed) return typed;
  } catch (e) { console.error('library: calendar row', String(e.message || e).slice(0, 160)); }
  if (!process.env.CIRCLE_API_TOKEN) return '';
  try {
    const evs = (await listEvents()).filter(e => e.starts_at && etDay(e.starts_at) === s.sat && String(e.space?.id || e.space_id) === String(OPEN_SESSIONS.space));
    for (const e of evs) { const v = vimeoIn(e); if (v) return v; }
  } catch (e) { console.error('library: Circle recording', String(e.message || e).slice(0, 160)); }
  return '';
}
