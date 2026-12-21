import { neon } from '@neondatabase/serverless';
import { readRange } from './google';

// Help Centre answers. They live in the support answers database (table kb_answers, kept by Ichha and Ether
// through ep-ops), read with a read-only login (KB_DATABASE_URL). Only Live answers with Public = Yes are shown, and
// only the question and public answer are read: Ether's notes, handoff rules and owners never load here.
// If that database isn't set up (or can't be read) the page falls back to the old "EP Support KB" Google Sheet.

const TOPICS = [
  { name: 'Your Course Dashboard', blurb: 'Signing in, finding your courses, what you can see' },
  { name: 'Live sessions & replays', blurb: 'Joining live, time zones, recordings' },
  { name: 'Memberships & pricing', blurb: 'Wisdom School, Plus, Meditation Pass, Sādhana School' },
  { name: 'Billing, refunds & cancelling', blurb: 'Refunds, cancelling, failed payments' },
  { name: 'The legacy platform', blurb: 'Courses bought before October 2026' },
  { name: 'Certificates & CE hours', blurb: 'Yoga Alliance credits and certificates' },
  { name: 'Email, account & privacy', blurb: 'Newsletters, notifications, your data' },
  { name: 'Books & journal orders', blurb: 'EP Press books and Tarka Journal' },
];

// Answers are written in Ether's voice ("ask me"); on the page they point to Ether instead.
function forPage(text) {
  return String(text || '')
    .replace(/\bthen ask me here\b/g, 'then ask Ether, our chat assistant')
    .replace(/\b([Aa])sk me\b/g, '$1sk Ether')
    .replace(/\bTell me\b/g, 'Tell Ether')
    .replace(/\bSend me\b/g, 'Send Ether');
}

// Reads the Entries tab with the site's Google service account (the same one that reads
// EP-Programming-Calendar). KB_SHEET_ID can override the sheet.
async function readEntries() {
  const sheetId = process.env.KB_SHEET_ID || '1Fn884BCxEK-m_h7oeV3V1JmEfzaiUGahRWCPyEq-Upc';
  const rows = await readRange(sheetId, 'Entries!A1:O500');
  const [head = [], ...body] = rows;
  const col = name => head.indexOf(name);
  const pick = (r, name) => (col(name) >= 0 ? String(r[col(name)] || '').trim() : '');
  return body.map(r => ({
    id: pick(r, 'ID'), topic: pick(r, 'Topic'), question: pick(r, 'Question'),
    answer: pick(r, 'Public answer'), public: pick(r, 'Public'), status: pick(r, 'Status'),
  }));
}

// The live answers from the database → the same shape readEntries() gives, or null when it isn't set up / has nothing / can't be read
async function readLiveFromDb() {
  const url = process.env.KB_DATABASE_URL;
  if (!url) return null;
  try {
    const rows = await neon(url).query(`SELECT code, topic, question, answer, public, status FROM kb_answers WHERE status = 'live' AND lower(public) = 'yes' ORDER BY id`);
    return rows.length ? rows.map(r => ({ id: r.code, topic: r.topic, question: r.question, answer: r.answer, public: r.public, status: r.status })) : null;
  } catch (e) {
    console.error('help centre: answers database read failed', e.message);
    return null;
  }
}

export async function getHelpTopics() {
  // With the database set up only Live answers ever show, whatever KB_STATUSES says. On the sheet fallback the old rule stands:
  // Live and Draft unless KB_STATUSES=Live.
  const fromDb = await readLiveFromDb();
  const statuses = fromDb || process.env.KB_DATABASE_URL ? ['live'] : (process.env.KB_STATUSES || 'Live,Draft').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  try {
    const entries = fromDb || await readEntries();
    const rows = entries.filter(e => e.id && e.public.toLowerCase() === 'yes' && statuses.includes(e.status.toLowerCase()));
    return TOPICS
      .map(t => ({
        ...t,
        entries: rows.filter(e => e.topic === t.name).map(e => ({ id: e.id, q: e.question, a: forPage(e.answer) })),
      }))
      .filter(t => t.entries.length);
  } catch (e) {
    console.error('help centre: KB read failed', e.message);
    return [];
  }
}
