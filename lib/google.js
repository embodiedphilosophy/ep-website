import crypto from 'crypto';

// Google service account (private access to the calendar sheet).
// Vercel: GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY
const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
const cache = new Map(); // scope → { token, exp }
const b64u = s => Buffer.from(s).toString('base64url');

export const googleConfigured = () => !!(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY);

// GOOGLE_PRIVATE_KEY as it can arrive from a paste into Vercel: the key itself (real line breaks or "\n"), the key with the quote
// marks and comma from the JSON file around it, the whole "private_key": "…" line, or the whole downloaded JSON file. Each becomes
// the plain key. Anything else is refused with a message that says what to paste (never the value itself). Dec 17 2026: a key pasted
// with its quotes failed every sheet read on the site for two hours ("DECODER routines::unsupported").
export function pemKey(raw) {
  let s = String(raw || '').trim();
  if (s.startsWith('{')) { try { const j = JSON.parse(s); if (j && j.private_key) s = String(j.private_key); } catch { /* not the whole file: look inside below */ } }
  s = s.replace(/\\n/g, '\n').replace(/\r/g, '');
  const m = s.match(/-----BEGIN (RSA )?PRIVATE KEY-----[\s\S]*?-----END (RSA )?PRIVATE KEY-----/);
  if (!m) throw new Error('GOOGLE_PRIVATE_KEY isn’t a private key. Paste the private_key value from the service account’s JSON file, from -----BEGIN PRIVATE KEY----- to -----END PRIVATE KEY-----.');
  const [, rsa] = m, kind = rsa ? 'RSA PRIVATE KEY' : 'PRIVATE KEY';
  const body = m[0].replace(/-----(BEGIN|END) (RSA )?PRIVATE KEY-----/g, '').replace(/[^A-Za-z0-9+/=]/g, '');
  return `-----BEGIN ${kind}-----\n${body.match(/.{1,64}/g).join('\n')}\n-----END ${kind}-----\n`;
}

// `sub`: act as that Workspace user (domain-wide delegation), e.g. for Meet rooms; left out, the service account acts as itself
async function token(scope = SHEETS_SCOPE, sub = '') {
  const ck = sub ? `${scope} ${sub}` : scope;
  const cached = cache.get(ck);
  if (cached && Date.now() < cached.exp) return cached.token;
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64u(JSON.stringify({
    iss: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL, scope, ...(sub ? { sub } : {}),
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
  }));
  const key = pemKey(process.env.GOOGLE_PRIVATE_KEY);
  const sig = crypto.createSign('RSA-SHA256').update(`${head}.${claim}`).sign(key).toString('base64url');
  const res = await fetch(process.env.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, next: { revalidate: 3000 },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${claim}.${sig}` }),
  });
  if (!res.ok) throw new Error(`Google auth failed: ${res.status} ${await res.text()}`);
  const j = await res.json();
  cache.set(ck, { token: j.access_token, exp: Date.now() + (j.expires_in - 60) * 1000 });
  return j.access_token;
}

export const delegatedToken = (scope, sub) => token(scope, sub);

// A Google Doc's full structure (Docs API documents.get, every tab) and its last-changed time (Drive). Cached 5 minutes under `tags`.
// The doc must be readable by the service account (shared with it, or "anyone with the link can view").
export async function readDoc(id, { tags = [SHEET_TAG] } = {}) {
  const t = await token('https://www.googleapis.com/auth/documents.readonly https://www.googleapis.com/auth/drive.readonly');
  const opts = { headers: { Authorization: `Bearer ${t}` }, next: { revalidate: 300, tags } };
  const res = await fetch(`https://docs.googleapis.com/v1/documents/${id}?includeTabsContent=true`, opts);
  if (!res.ok) throw new Error(`Docs read failed: ${res.status} ${(await res.text()).slice(0, 200)}`);
  const doc = await res.json();
  const meta = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?fields=modifiedTime&supportsAllDrives=true`, opts).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
  return { doc, modified: meta.modifiedTime || '' };
}

// Every cached sheet read carries this tag, so a dashboard save can expire them all at once (lib/ops/refresh.js)
export const SHEET_TAG = 'sheet';

// Google allows ~60 sheet reads a minute for the whole site, and a busy page (force-dynamic pages skip Next's
// fetch cache) can use that up in seconds, after which every read, the Zoom recording lookup included, gets 429.
// So, on top of Next's cache, each server instance:
//   - keeps a light read in memory for MEM_TTL and answers repeats from there,
//   - shares one request between identical reads that arrive at the same time,
//   - retries 429 / 5xx with growing pauses (light reads once; pass `retries` for jobs that must get through),
//   - and if Google still refuses a light read, serves the last good copy (up to STALE_MAX old) instead of failing.
// Fresh reads (saves, conflict checks) never get a stale copy: they retry, then fail as before.
const MEM_TTL = 60 * 1000;
const STALE_MAX = 24 * 60 * 60 * 1000;
const mem = new Map();      // key → { values, at }
const inflight = new Map(); // key → Promise
const sleep = ms => new Promise(r => setTimeout(r, ms));
const busy = s => s === 429 || s >= 500;

// render: FORMATTED_VALUE (what people see) or FORMULA (shows "=…" for formula cells)
export async function readRange(sheetId, range, { fresh = false, render = 'FORMATTED_VALUE', retries } = {}) {
  const key = `${sheetId}|${range}|${render}`;
  if (!fresh) {
    const hit = mem.get(key);
    if (hit && Date.now() - hit.at < MEM_TTL) return hit.values;
    if (inflight.has(key)) return inflight.get(key);
  }
  const url = `${process.env.SHEETS_BASE || 'https://sheets.googleapis.com'}/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(range)}?valueRenderOption=${render}`;
  const tries = 1 + (retries ?? (fresh ? 2 : 1));
  const run = (async () => {
    let status = 0;
    for (let i = 0; i < tries; i++) {
      if (i) await sleep(1000 * 2 ** (i - 1) + Math.floor(Math.random() * 500));
      const res = await fetch(url, { headers: { Authorization: `Bearer ${await token()}` }, ...(fresh ? { cache: 'no-store' } : { next: { revalidate: 300, tags: [SHEET_TAG] } }) });
      if (res.ok) {
        const values = (await res.json()).values || [];
        mem.set(key, { values, at: Date.now() });
        return values;
      }
      status = res.status;
      if (!busy(status)) break;
    }
    const stale = mem.get(key);
    if (!fresh && busy(status) && stale && Date.now() - stale.at < STALE_MAX) {
      console.warn(`Sheets busy (${range}): ${status}, using a copy from ${Math.round((Date.now() - stale.at) / 1000)}s ago`);
      return stale.values;
    }
    throw new Error(`Sheets read failed (${range}): ${status}`);
  })();
  if (fresh) return run;
  inflight.set(key, run);
  try { return await run; } finally { inflight.delete(key); }
}

// A dashboard save expires the in-memory copies too (lib/ops/refresh.js calls this alongside revalidateTag)
export const forgetSheetReads = () => mem.clear();

export async function writeRange(sheetId, range, values) {
  const url = `${process.env.SHEETS_BASE || 'https://sheets.googleapis.com'}/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(range)}?valueInputOption=RAW`;
  const res = await fetch(url, { method: 'PUT', headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ values }), cache: 'no-store' });
  if (!res.ok) throw new Error(`Sheets write failed (${range}): ${res.status}`);
}

// Write several single cells in one request: [{ range: "'Tab'!C12", value }]
// typed: write as if a person typed it (so "2026-10-21" becomes a real date); otherwise exactly as given
export async function writeCells(sheetId, cells, { typed = false } = {}) {
  const url = `${process.env.SHEETS_BASE || 'https://sheets.googleapis.com'}/v4/spreadsheets/${sheetId}/values:batchUpdate`;
  const res = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' }, cache: 'no-store',
    body: JSON.stringify({ valueInputOption: typed ? 'USER_ENTERED' : 'RAW', data: cells.map(c => ({ range: c.range, values: [[c.value]] })) }) });
  if (!res.ok) throw new Error(`Sheets write failed: ${res.status}`);
}

// Copy one tab (by its numeric sheet id) from another spreadsheet into this one, then name it
export async function copyTab(fromSheetId, tabId, toSheetId, title) {
  const base = process.env.SHEETS_BASE || 'https://sheets.googleapis.com';
  const auth = { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' };
  const res = await fetch(`${base}/v4/spreadsheets/${fromSheetId}/sheets/${tabId}:copyTo`, { method: 'POST', headers: auth, cache: 'no-store', body: JSON.stringify({ destinationSpreadsheetId: toSheetId }) });
  if (!res.ok) throw new Error(`Couldn’t copy the tab: ${res.status}`);
  const { sheetId } = await res.json();
  const ren = await fetch(`${base}/v4/spreadsheets/${toSheetId}:batchUpdate`, { method: 'POST', headers: auth, cache: 'no-store',
    body: JSON.stringify({ requests: [{ updateSheetProperties: { properties: { sheetId, title }, fields: 'title' } }] }) });
  if (!ren.ok) throw new Error(`Copied, but couldn’t rename it to "${title}": ${ren.status}`);
}

// Add a tab (no-op if Google says it already exists)
export async function addTab(sheetId, title) {
  const url = `${process.env.SHEETS_BASE || 'https://sheets.googleapis.com'}/v4/spreadsheets/${sheetId}:batchUpdate`;
  const res = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' }, cache: 'no-store',
    body: JSON.stringify({ requests: [{ addSheet: { properties: { title } } }] }) });
  if (!res.ok && !/already exists/i.test(await res.text())) throw new Error(`Could not add the "${title}" tab: ${res.status}`);
}

// Make sure a tab has at least `rows` rows (a new row past the end of the grid can't be written otherwise)
export async function ensureRows(sheetId, title, rows) {
  const base = process.env.SHEETS_BASE || 'https://sheets.googleapis.com';
  const auth = { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' };
  const meta = await fetch(`${base}/v4/spreadsheets/${sheetId}?fields=sheets.properties`, { headers: auth, cache: 'no-store' });
  if (!meta.ok) throw new Error(`Sheets read failed (tab sizes): ${meta.status}`);
  const tab = ((await meta.json()).sheets || []).map(s => s.properties).find(p => p.title === title);
  if (!tab) throw new Error(`No "${title}" tab`);
  const have = tab.gridProperties?.rowCount || 0;
  if (have >= rows) return;
  const res = await fetch(`${base}/v4/spreadsheets/${sheetId}:batchUpdate`, { method: 'POST', headers: auth, cache: 'no-store',
    body: JSON.stringify({ requests: [{ appendDimension: { sheetId: tab.sheetId, dimension: 'ROWS', length: Math.max(rows - have, 50) } }] }) });
  if (!res.ok) throw new Error(`Couldn’t add rows to "${title}": ${res.status}`);
}

// Rows → objects, using the first row as headers (lower-cased, spaces → _)
export function toObjects(values) {
  const [head, ...rows] = values;
  if (!head) return [];
  const keys = head.map(h => String(h).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
  return rows.map((r, i) => Object.fromEntries([...keys.map((k, j) => [k, String(r[j] ?? '').trim()]), ['_row', i + 2]]));
}

// Add rows under the last row of a tab
export async function appendRows(sheetId, range, values) {
  const url = `${process.env.SHEETS_BASE || 'https://sheets.googleapis.com'}/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`;
  const res = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ values }), cache: 'no-store' });
  if (!res.ok) throw new Error(`Sheets append failed (${range}): ${res.status}`);
}

// Column letter for a 0-based index (0 → A, 26 → AA)
export const colLetter = i => { let s = ''; i += 1; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };

// Events on a Google Calendar shared with the service account ("See all event details").
// Recurring events are expanded; results are cached for 5 minutes.
export async function calendarEvents(calendarId, timeMin, timeMax) {
  const q = new URLSearchParams({ singleEvents: 'true', orderBy: 'startTime', timeMin, timeMax, maxResults: '250' });
  const url = `${process.env.CALENDAR_API_BASE || 'https://www.googleapis.com'}/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${q}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${await token('https://www.googleapis.com/auth/calendar.readonly')}` }, next: { revalidate: 300 } });
  if (!res.ok) {
    let why = ''; try { why = (await res.json()).error?.message || ''; } catch {}
    throw new Error(`Calendar read failed: ${res.status} ${why}`.trim());
  }
  return (await res.json()).items || [];
}
