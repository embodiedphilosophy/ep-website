// Landing pages written in Ops (Programs → a program → Landing page). Each page is one row of the "Site Landing Pages" tab
// in EP-Programming-Calendar: slug, series (the Ops program), status (draft / live), and content: the page's words, pictures,
// prices and links as JSON, in the shape app/lp/_kit/SeasonPage.js draws (see DEFAULTS in app/lp/many-faces-of-kali/content.js).
// Read with the site's cached sheet reads, so a save in Ops (which pings /api/revalidate) shows on the next visit.
// Best effort: when the tab can't be read, a page with its own content in code shows that.
import crypto from 'node:crypto';
import { readRange, googleConfigured } from '../google';

export const LANDING_TAB = 'Site Landing Pages';
// Rows for pages that live outside /lp/ (their words are edited in Ops like any landing page): never drawn or listed under /lp/
export const OUTSIDE_LP = ['living-room-lectures', 'wisdom-school'];
export const underLp = r => !OUTSIDE_LP.includes(r.slug) && !/^(linked|unlinked)$/i.test(String(r.status || ''));

export async function landingRows() {
  if (!process.env.CALENDAR_SHEET_ID || !googleConfigured()) return [];
  try {
    const [head = [], ...body] = await readRange(process.env.CALENDAR_SHEET_ID, `'${LANDING_TAB}'!A1:H500`);
    const keys = head.map(h => String(h).trim().toLowerCase());
    return body.map(r => Object.fromEntries(keys.map((k, i) => [k, String(r[i] ?? '').trim()]))).filter(r => r.slug)
      .map(r => { let content = null; try { content = r.content ? JSON.parse(r.content) : null; } catch { console.error('Landing page content is not readable', r.slug); } return { ...r, content }; });
  } catch (e) { if (!/\(400\)|: 400/.test(e.message)) console.error('Landing pages tab failed', e.message); return []; }
}

export async function landingRow(slug) {
  return (await landingRows()).find(r => r.slug === slug) || null;
}

// A draft is shown only with ?preview=<token>, the token Ops makes from the same secret it uses to refresh the site
export const previewToken = slug => process.env.REVALIDATE_SECRET ? crypto.createHmac('sha256', process.env.REVALIDATE_SECRET).update(`lp-preview:${slug}`).digest('hex').slice(0, 24) : '';

// What the page shows: the sheet's content over the page's own (each section replaced whole, so a list emptied in Ops stays empty)
export function merged(defaults, sheet) {
  if (!sheet) return defaults;
  const out = { ...defaults };
  for (const [k, v] of Object.entries(sheet)) out[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...(defaults?.[k] || {}), ...v } : v;
  return out;
}
