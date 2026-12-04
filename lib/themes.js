import { readTab, published } from './sheet';
import fallback from '@/data/themes.json';

// Annual Wisdom School themes from the "Annual Themes" tab. The current year is chosen by date,
// so the feature moves on by itself on January 1.
export async function getThemes() {
  const rows = ((await readTab('themes')) || fallback).filter(r => r.year && r.title && published(r));
  // THEME_YEAR (optional Vercel setting) previews another year, e.g. 2027, before January 1
  const year = Number(process.env.THEME_YEAR) || Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric' }).format(new Date()));
  const themes = rows.map(r => ({
    ...r, year: Number(r.year),
    months: String(r.months || '').split(';').map(m => m.split('|').map(x => x.trim())).filter(m => m[0] && m[1])
      .map(([month, title, question]) => ({ month, title, question: question || '' })),
  })).sort((a, b) => a.year - b.year);
  const current = themes.find(t => t.year === year) || [...themes].reverse().find(t => t.year < year) || themes[0];
  return { themes, current: current?.year, year };
}

// Each month of a theme takes its title and question from that month's Wisdom School lecture (track WSML), once the
// lecture has a Public Title in the Master Schedule (set in Ops). The lecture's own Public Note (not the track default) is the month's question.
// Until then the month keeps what the Annual Themes tab says, so nothing disappears while lectures are being named.
// Only from 2027 (The Attention Project) on: earlier years' cards keep the tab's wording exactly.
const FIRST_LINKED_YEAR = 2027;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function withLectures(result, events = []) {
  const lectures = events.filter(e => String(e.track).toUpperCase() === 'WSML' && String(e.public_title || '').trim() && /^\d{4}-\d{2}/.test(e.date || ''))
    .sort((a, b) => a.date.localeCompare(b.date));
  const themes = result.themes.map(t => {
    if (t.year < FIRST_LINKED_YEAR) return t;
    const mine = lectures.filter(e => Number(e.date.slice(0, 4)) === t.year);
    if (!mine.length) return t;
    const byMonth = {};
    for (const e of mine) byMonth[MONTHS[Number(e.date.slice(5, 7)) - 1]] ||= e; // the first lecture of the month
    const listed = t.months.map(m => {
      const e = byMonth[MONTHS.find(x => x.toLowerCase() === String(m.month).slice(0, 3).toLowerCase())];
      return e ? { ...m, title: e.public_title.trim(), question: String(e.public_note || '').trim() || m.question } : m;
    });
    // A named lecture in a month the tab doesn't list yet is added in its place in the year
    const have = new Set(listed.map(m => String(m.month).slice(0, 3).toLowerCase()));
    const added = Object.entries(byMonth).filter(([k]) => !have.has(k.toLowerCase())).map(([k, e]) => ({ month: k, title: e.public_title.trim(), question: String(e.public_note || '').trim() }));
    const order = m => MONTHS.findIndex(x => x.toLowerCase() === String(m.month).slice(0, 3).toLowerCase());
    return { ...t, months: [...listed, ...added].sort((a, b) => order(a) - order(b)) };
  });
  return { ...result, themes };
}
