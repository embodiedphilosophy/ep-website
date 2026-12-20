// The network side of lecture tickets (lib/lectures/tickets.js has the rules): the calendar row of a lecture, and where its
// recording is. Read-only.
import { eventRows } from '@/lib/events';
import { listEvents } from '@/lib/circle';
import { vimeoIn } from '@/lib/school/tabs';
import wsHub from '@/data/ws-hub.json';

export async function lectureRow(id) {
  const want = String(id || '').toUpperCase();
  if (!want) return null;
  return (await eventRows()).find(e => String(e.sched_id || '').toUpperCase() === want) || null;
}

const etDay = iso => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date(iso));
const player = v => {
  const m = /^(\d{5,})(?:\/([0-9a-f]{6,}))?$/i.exec(String(v || '').trim());
  return m ? `https://player.vimeo.com/video/${m[1]}${m[2] ? `?h=${m[2]}&` : '?'}dnt=1` : '';
};

// The lecture's recording as a Vimeo player address, or ''. In order:
//   1. a Vimeo video ID typed on the event in Ops (Event Details › Vimeo Video ID, or the schedule's Video ID)
//   2. the recording link the automation ("EP trimmed recording → Vimeo → Circle") puts on the lecture's Circle event page
//      (the Wisdom School live space or a pathway's space, the same day)
export async function findRecording(row) {
  const typed = player(row?.vimeo_video_id) || player(row?.video_id);
  if (typed) return { video: typed, from: 'ops' };
  if (!row?.date || !process.env.CIRCLE_API_TOKEN) return { video: '', from: '' };
  const spaces = new Set([wsHub.circle.live_space_id, ...(wsHub.circle.pathway_space_ids || [])].map(String));
  const links = String(row.circle_event || '').split(/\s+/).filter(u => /^https:\/\//.test(u));
  try {
    const evs = (await listEvents()).filter(e => e.starts_at && etDay(e.starts_at) === row.date
      && (links.includes(e.url) || spaces.has(String(e.space?.id || e.space_id))));
    for (const e of evs) { const v = vimeoIn(e); if (v) return { video: v, from: 'circle' }; }
  } catch (e) { console.error('lecture recording lookup', String(e.message || e).slice(0, 160)); }
  return { video: '', from: '' };
}
