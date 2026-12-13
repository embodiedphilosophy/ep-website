import { readTab, published } from './sheet';
import { todayET } from './events';
import fallback from '@/data/announcements.json';

// The rotating banner at the top of every public page.
// Source: the "Site Announcements" tab in EP-Programming-Calendar, if it exists; otherwise data/announcements.json.
// Columns (header row, any order): tag, message, cta, url, show_from, show_until, order, publish
//   tag        small label before the message, e.g. "New Year Symposium" (optional)
//   message    the sentence itself (required)
//   cta / url  link text and where it goes (url required for a link; cta defaults to "Learn more")
//   show_from  first day to show it, YYYY-MM-DD (blank = now)
//   show_until last day to show it, YYYY-MM-DD (blank = until unpublished); usually the event's start date
//   order      lower numbers first; publish FALSE hides a row
// Dates typed in the sheet as 2027-01-05, 1/5/2027 or a date cell all become YYYY-MM-DD
const day = v => {
  const t = String(v || '').trim(); if (!t) return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(t)) return t.slice(0, 10);
  const m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
  const d = new Date(t); return isNaN(d) ? '' : d.toISOString().slice(0, 10);
};

export async function getAnnouncements() {
  const rows = ((await readTab('announcements').catch(() => null)) || fallback)
    .map(r => ({ ...r, show_from: day(r.show_from), show_until: day(r.show_until) }));
  const today = todayET();
  return rows
    .filter(r => r.message && published(r))
    .filter(r => (!r.show_from || r.show_from <= today) && (!r.show_until || r.show_until >= today))
    .sort((a, b) => Number(a.order || 99) - Number(b.order || 99))
    .map(r => ({ tag: r.tag || '', message: r.message, url: r.url || '', cta: r.url ? (r.cta || 'Learn more') : '', until: r.show_until || '' }));
}
