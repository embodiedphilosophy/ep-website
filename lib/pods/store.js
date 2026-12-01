// Study pods in the Neon database (DATABASE_URL), tables made on first use. See lib/pods/logic.js for the rules.
import { neon } from '@neondatabase/serverless';
import { autoMeetLink } from '../meet';
import { MIN, MAX, MAX_OPEN_PER_LEADER } from './logic';

const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
let sqlFn = null, testSql = null;
const sql = () => { if (testSql) return testSql; if (!url()) throw new Error('Study pods aren’t connected yet'); return (sqlFn ||= neon(url())); };
export const podsAvailable = () => !!testSql || !!url();
export function _setSql(fn) { testSql = fn; ready = null; } // tests only

let ready = null;
function ensure() {
  return (ready ||= (async () => {
    const q = sql();
    await q`CREATE TABLE IF NOT EXISTS pod_leaders (
      uid text PRIMARY KEY, email text NOT NULL, name text NOT NULL DEFAULT '', note text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'applied',
      applied_at timestamptz NOT NULL DEFAULT now(), decided_at timestamptz, decided_by text NOT NULL DEFAULT ''
    )`;
    await q`CREATE TABLE IF NOT EXISTS pods (
      id bigserial PRIMARY KEY, leader_uid text NOT NULL, leader_email text NOT NULL, leader_name text NOT NULL DEFAULT '', topic text NOT NULL,
      description text NOT NULL DEFAULT '', schedule text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'open', chat_url text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now(), started_at timestamptz
    )`;
    await q`CREATE TABLE IF NOT EXISTS pod_members (
      pod_id bigint NOT NULL, uid text NOT NULL, email text NOT NULL, name text NOT NULL DEFAULT '', joined_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (pod_id, uid)
    )`;
    await q`ALTER TABLE pods ADD COLUMN IF NOT EXISTS room_url text NOT NULL DEFAULT ''`;
    await q`ALTER TABLE pod_members ADD COLUMN IF NOT EXISTS note text NOT NULL DEFAULT ''`; // what a student wrote to the leader when joining
    // The pod's meetup, which the leader can change any time (lib/pods/meetup.js)
    await q`ALTER TABLE pods ADD COLUMN IF NOT EXISTS meet_at timestamptz`;
    await q`ALTER TABLE pods ADD COLUMN IF NOT EXISTS meet_repeat text NOT NULL DEFAULT ''`;
    await q`ALTER TABLE pods ADD COLUMN IF NOT EXISTS meet_minutes int NOT NULL DEFAULT 60`;
    await q`ALTER TABLE pods ADD COLUMN IF NOT EXISTS meet_tz text NOT NULL DEFAULT ''`;
    await q`ALTER TABLE pods ADD COLUMN IF NOT EXISTS updated_at timestamptz`;
    // The leader can close a pod to new people (it stays listed, without a Join button) and open it again
    await q`ALTER TABLE pods ADD COLUMN IF NOT EXISTS closed boolean NOT NULL DEFAULT false`;
    // Whether staff have put this member into the pod's Circle group chat (Circle's API can't add people to a chat).
    // Everyone in a pod when its chat link is saved counts as in; anyone who joins later waits for staff in Ops.
    await q`ALTER TABLE pod_members ADD COLUMN IF NOT EXISTS in_chat boolean NOT NULL DEFAULT false`;
    await q`ALTER TABLE pod_members ADD COLUMN IF NOT EXISTS added_by text NOT NULL DEFAULT ''`;
    // People who left (or were taken off) a pod whose chat staff may still need to remove them from
    await q`CREATE TABLE IF NOT EXISTS pod_chat_leavers (
      pod_id bigint NOT NULL, email text NOT NULL, name text NOT NULL DEFAULT '', left_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (pod_id, email)
    )`;
  })().catch(e => { ready = null; throw e; }));
}
const lower = e => String(e || '').trim().toLowerCase();
const num = id => { const n = Number(id); if (!Number.isInteger(n) || n < 1) throw new Error('That pod isn’t there.'); return n; };

// Leaders ---------------------------------------------------------------------------------------------------
export async function leaderOf(uid) {
  await ensure();
  return (await sql()`SELECT uid, email, name, note, status FROM pod_leaders WHERE uid = ${uid}`)[0] || null;
}
// Ask to lead (once; someone who was declined can ask again with a new note)
export async function apply(me, note) {
  await ensure();
  const cur = await leaderOf(me.uid);
  if (cur?.status === 'approved') throw new Error('You are already a pod leader.');
  if (cur?.status === 'applied') throw new Error('Your request is with us already. We will let you know here.');
  await sql()`INSERT INTO pod_leaders (uid, email, name, note, status) VALUES (${me.uid}, ${lower(me.email)}, ${me.name}, ${note}, 'applied')
    ON CONFLICT (uid) DO UPDATE SET note = EXCLUDED.note, status = 'applied', applied_at = now(), decided_at = NULL, decided_by = '', name = EXCLUDED.name`;
}
export async function decideLeader(uid, approve, by) {
  await ensure();
  await sql()`UPDATE pod_leaders SET status = ${approve ? 'approved' : 'declined'}, decided_at = now(), decided_by = ${String(by || '')} WHERE uid = ${String(uid)} AND status IN ('applied', 'declined', 'approved')`;
}
export async function leaders() {
  await ensure();
  return sql()`SELECT uid, email, name, note, status, applied_at, decided_at, decided_by FROM pod_leaders ORDER BY (status = 'applied') DESC, applied_at DESC`;
}

// Pods -------------------------------------------------------------------------------------------------------
// An approved leader opens a pod. The leader is its first member.
export async function createPod(me, p) {
  await ensure();
  const l = await leaderOf(me.uid);
  if (l?.status !== 'approved') throw new Error('Only approved pod leaders can open a pod.');
  const open = (await sql()`SELECT count(*)::int AS n FROM pods WHERE leader_uid = ${me.uid} AND status IN ('open', 'active')`)[0].n;
  if (open >= MAX_OPEN_PER_LEADER) throw new Error(`You can lead up to ${MAX_OPEN_PER_LEADER} pods at a time.`);
  const row = (await sql()`INSERT INTO pods (leader_uid, leader_email, leader_name, topic, description, schedule, meet_at, meet_repeat, meet_minutes, meet_tz)
    VALUES (${me.uid}, ${lower(me.email)}, ${me.name}, ${p.topic}, ${p.description ?? ""}, ${p.schedule ?? ""}, ${p.meetAt || null}, ${p.meetAt ? p.meetRepeat || 'weekly' : ''}, ${p.meetMinutes || 60}, ${p.meetTz || ''}) RETURNING id`)[0];
  await sql()`INSERT INTO pod_members (pod_id, uid, email, name) VALUES (${row.id}, ${me.uid}, ${lower(me.email)}, ${me.name})`;
  // Its own Google Meet room, made straight away (lib/meet.js); without one the leader pastes a link as before
  const room = await autoMeetLink();
  if (room) await sql()`UPDATE pods SET room_url = ${room} WHERE id = ${row.id}`;
  return String(row.id);
}

// The leader (or staff) changes the pod: title, description, schedule note and meetup (already cleaned with cleanEdit).
// → { before, after, members: [{ uid, email, name }] } so the route can tell the members what changed.
export async function updatePod(me, podId, p, { staff = false } = {}) {
  await ensure();
  const id = num(podId);
  const before = (await sql()`SELECT * FROM pods WHERE id = ${id}`)[0];
  if (!before || !['open', 'active'].includes(before.status)) throw new Error('This pod isn’t running any more.');
  if (!staff && before.leader_uid !== me.uid) throw new Error('Only the pod’s leader can change it.');
  const r = await sql()`UPDATE pods SET topic = ${p.topic}, description = ${p.description}, schedule = ${p.schedule}, meet_at = ${p.meetAt || null}, meet_repeat = ${p.meetAt ? p.meetRepeat : ''},
    meet_minutes = ${p.meetMinutes || 60}, meet_tz = ${p.meetTz || ''}, updated_at = now() WHERE id = ${id} AND status IN ('open', 'active') RETURNING *`;
  if (!r.length) throw new Error('This pod isn’t running any more.');
  const members = await sql()`SELECT uid, email, name FROM pod_members WHERE pod_id = ${id} ORDER BY joined_at`;
  return { before, after: r[0], members };
}

// Pods people can see (open or running) with their members, as { pods, membersBy }
export async function listPods({ all = false } = {}) {
  await ensure();
  const pods = all ? await sql()`SELECT * FROM pods ORDER BY created_at DESC` : await sql()`SELECT * FROM pods WHERE status IN ('open', 'active') ORDER BY (status = 'open') DESC, created_at DESC`;
  const members = pods.length ? await sql()`SELECT pod_id, uid, email, name, note, in_chat, added_by, joined_at FROM pod_members WHERE pod_id = ANY(${pods.map(p => Number(p.id))}) ORDER BY joined_at` : [];
  const membersBy = {};
  for (const m of members) (membersBy[String(m.pod_id)] ||= []).push({ uid: m.uid, email: m.email, name: m.name, note: m.note || '', inChat: !!m.in_chat, addedBy: m.added_by || '' });
  return { pods, membersBy };
}

// Join, optionally with a note for the leader (kept with the membership so the leader sees it on their pod).
// Fails if the pod is full or closed. Returns { started } = true when this person brought it to the minimum, plus the pod's leader and topic.
export async function join(me, podId, note = '') {
  await ensure();
  const id = num(podId);
  const ins = await sql()`INSERT INTO pod_members (pod_id, uid, email, name, note)
    SELECT ${id}, ${me.uid}, ${lower(me.email)}, ${me.name}, ${String(note || '')} WHERE EXISTS (SELECT 1 FROM pods WHERE id = ${id} AND status IN ('open', 'active') AND NOT closed)
      AND NOT EXISTS (SELECT 1 FROM pod_members WHERE pod_id = ${id} AND email = ${lower(me.email)})
      AND (SELECT count(*) FROM pod_members WHERE pod_id = ${id}) < ${MAX} ON CONFLICT DO NOTHING RETURNING uid`;
  if (!ins.length) {
    const p = (await sql()`SELECT status, closed FROM pods WHERE id = ${id}`)[0];
    if (!p || !['open', 'active'].includes(p.status)) throw new Error('This pod isn’t open any more.');
    if ((await sql()`SELECT 1 FROM pod_members WHERE pod_id = ${id} AND (uid = ${me.uid} OR email = ${lower(me.email)})`).length) throw new Error('You are already in this pod.');
    if (p.closed) throw new Error('This pod isn’t taking new people just now.');
    throw new Error(`This pod is full (${MAX} people).`);
  }
  const started = await sql()`UPDATE pods SET status = 'active', started_at = now() WHERE id = ${id} AND status = 'open' AND (SELECT count(*) FROM pod_members WHERE pod_id = ${id}) >= ${MIN} RETURNING id`;
  const pod = (await sql()`SELECT leader_uid, leader_email, leader_name, topic FROM pods WHERE id = ${id}`)[0] || {};
  return { started: started.length > 0, leaderUid: pod.leader_uid, leaderEmail: pod.leader_email, leaderName: pod.leader_name, topic: pod.topic };
}
export async function leave(me, podId) {
  await ensure();
  const id = num(podId);
  const p = (await sql()`SELECT leader_uid, status FROM pods WHERE id = ${id}`)[0];
  if (!p) throw new Error('That pod isn’t there.');
  if (p.leader_uid === me.uid) throw new Error('As the leader you can cancel the pod instead.');
  const gone = await sql()`DELETE FROM pod_members WHERE pod_id = ${id} AND (uid = ${me.uid} OR email = ${lower(me.email)}) RETURNING email, name, in_chat`;
  await noteLeavers(id, gone);
}
// Someone who was in the pod's Circle chat is listed for staff to take out of it
async function noteLeavers(id, gone) {
  for (const g of gone) if (g.in_chat) await sql()`INSERT INTO pod_chat_leavers (pod_id, email, name) VALUES (${id}, ${g.email}, ${g.name}) ON CONFLICT (pod_id, email) DO UPDATE SET left_at = now(), name = EXCLUDED.name`;
}

// The leader's pod, still running (staff: any running pod)
async function ledPod(me, id, staff) {
  const p = (await sql()`SELECT * FROM pods WHERE id = ${id}`)[0];
  if (!p || !['open', 'active'].includes(p.status)) throw new Error('This pod isn’t running any more.');
  if (!staff && p.leader_uid !== me.uid) throw new Error('Only the pod’s leader can do that.');
  return p;
}
// The leader adds someone who asked them directly (e.g. by message). `who` = { email, name } of a Sādhana School student, checked by the route.
// They show up as a member straight away; they are matched by email when they next open the pod, so they can leave like anyone else.
// Adding ignores "closed" (closing only stops strangers joining) but not the size limit. → { started, added: { email, name } }
export async function addMember(me, podId, who, { staff = false } = {}) {
  await ensure();
  const id = num(podId), email = lower(who?.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Type the email address they use for Circle.');
  await ledPod(me, id, staff);
  if ((await sql()`SELECT 1 FROM pod_members WHERE pod_id = ${id} AND email = ${email}`).length) throw new Error('They are already in this pod.');
  const name = String(who?.name || '').trim().slice(0, 80) || email.split('@')[0];
  const ins = await sql()`INSERT INTO pod_members (pod_id, uid, email, name, added_by)
    SELECT ${id}, ${'added:' + email}, ${email}, ${name}, ${String(me?.name || 'staff')} WHERE (SELECT count(*) FROM pod_members WHERE pod_id = ${id}) < ${MAX}
    ON CONFLICT DO NOTHING RETURNING uid`;
  if (!ins.length) throw new Error(`This pod is full (${MAX} people).`);
  await sql()`DELETE FROM pod_chat_leavers WHERE pod_id = ${id} AND email = ${email}`;
  const started = await sql()`UPDATE pods SET status = 'active', started_at = now() WHERE id = ${id} AND status = 'open' AND (SELECT count(*) FROM pod_members WHERE pod_id = ${id}) >= ${MIN} RETURNING id`;
  return { started: started.length > 0, added: { email, name } };
}
// The leader (or staff) takes someone out of the pod. Not the leader themself.
export async function removeMember(me, podId, email, { staff = false } = {}) {
  await ensure();
  const id = num(podId), e = lower(email);
  const p = await ledPod(me, id, staff);
  if (e && e === lower(p.leader_email)) throw new Error('The leader can’t be taken out of their own pod.');
  const gone = await sql()`DELETE FROM pod_members WHERE pod_id = ${id} AND email = ${e} RETURNING email, name, in_chat`;
  if (!gone.length) throw new Error('That person isn’t in this pod.');
  await noteLeavers(id, gone);
  return gone[0].name;
}
// The leader closes the pod to new people (or opens it again). Members and the chat carry on as before.
export async function setClosed(me, podId, closed, { staff = false } = {}) {
  await ensure();
  const id = num(podId);
  await ledPod(me, id, staff);
  await sql()`UPDATE pods SET closed = ${!!closed}, updated_at = now() WHERE id = ${id}`;
}
// Staff: everyone listed is now in the pod's Circle chat (added), and/or the leavers listed have been taken out of it
export async function markChatDone(podId) {
  await ensure();
  const id = num(podId);
  await sql()`UPDATE pod_members SET in_chat = true WHERE pod_id = ${id}`;
  await sql()`DELETE FROM pod_chat_leavers WHERE pod_id = ${id}`;
}
export async function chatLeavers() {
  await ensure();
  return sql()`SELECT pod_id, email, name, left_at FROM pod_chat_leavers ORDER BY left_at`;
}
// The leader cancels a pod that has not begun; staff can cancel any
export async function cancelPod(me, podId, { staff = false } = {}) {
  await ensure();
  const id = num(podId);
  const r = staff ? await sql()`UPDATE pods SET status = 'cancelled' WHERE id = ${id} AND status IN ('open', 'active') RETURNING id`
    : await sql()`UPDATE pods SET status = 'cancelled' WHERE id = ${id} AND leader_uid = ${me.uid} AND status = 'open' RETURNING id`;
  if (!r.length) throw new Error(staff ? 'That pod isn’t running.' : 'Only the leader can cancel a pod that hasn’t begun.');
}
// Staff: the pod's chat link (made in Circle)
export async function setChatUrl(podId, urlValue) {
  await ensure();
  const u = String(urlValue || '').trim();
  if (u && !/^https:\/\/\S+$/.test(u)) throw new Error('A full link starting with https://');
  await sql()`UPDATE pods SET chat_url = ${u} WHERE id = ${num(podId)}`;
  // Staff make the chat with the members listed at that moment, so they are all in it
  if (u) { await sql()`UPDATE pod_members SET in_chat = true WHERE pod_id = ${num(podId)}`; await sql()`DELETE FROM pod_chat_leavers WHERE pod_id = ${num(podId)}`; }
}
// The pod's Circle live room (the leader makes a room in Circle's live rooms and pastes its link; staff can too). Only the pod's members are shown it.
export async function setRoomUrl(me, podId, urlValue, { staff = false } = {}) {
  await ensure();
  const u = String(urlValue || '').trim();
  if (u && !/^https:\/\/\S+$/.test(u)) throw new Error('A full link starting with https://');
  const id = num(podId);
  const r = staff ? await sql()`UPDATE pods SET room_url = ${u} WHERE id = ${id} AND status IN ('open', 'active') RETURNING id`
    : await sql()`UPDATE pods SET room_url = ${u} WHERE id = ${id} AND leader_uid = ${me.uid} AND status IN ('open', 'active') RETURNING id`;
  if (!r.length) throw new Error('As the leader you can set the live room of a pod that is running.');
}

// "Make our meeting link" on a pod that has none (e.g. one opened before Meet links): the leader (or staff) gets a new Meet room
export async function autoRoom(me, podId, { staff = false } = {}) {
  await ensure();
  const id = num(podId);
  const r = staff ? await sql()`SELECT room_url FROM pods WHERE id = ${id} AND status IN ('open', 'active')`
    : await sql()`SELECT room_url FROM pods WHERE id = ${id} AND leader_uid = ${me.uid} AND status IN ('open', 'active')`;
  if (!r.length) throw new Error('As the leader you can set the live room of a pod that is running.');
  if (r[0].room_url) return;
  const room = await autoMeetLink();
  if (!room) throw new Error('We couldn’t make a meeting link just now. Please try again, or paste a link of your own.');
  await sql()`UPDATE pods SET room_url = ${room} WHERE id = ${id} AND (room_url IS NULL OR room_url = '')`;
}
