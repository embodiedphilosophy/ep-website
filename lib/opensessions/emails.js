// The two library emails a single SLBT Workshop ticket brings (app/api/open-sessions/emails): the replay is ready (with the way into the
// library), and the day before the replay week ends. Sent as Kit broadcasts to the session's tag, never to all-eight holders (their
// recordings don't close). Kit's "Text only" template adds the footer. Pure: tested in scripts/lp-test/library.mjs.
import { REPLAY_DAYS, endsAt, replayClosesAt, closesText } from './library';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const C = { paper: '#FAF5EB', ink: '#1E1A14', terra: '#A5432A', body: '#3E3A32', muted: '#5A5346', rule: '#D8C9AE', pine: '#20302A' };
const block = (inner, bg = C.paper, pad = '28px 32px 24px 32px', extra = '') =>
  `<table class="ck-layout-block" width="100%" border="0" cellPadding="0" cellSpacing="0" bgcolor="${bg}" style="background-color:${bg};padding:${pad};margin:0px;${extra}"><tbody><tr><td width="100%" style="vertical-align:top">${inner}</td></tr></tbody></table>`;
const para = t => `<p style="color:${C.body};font-family:Georgia;font-size:16px;line-height:1.6;margin:0 0 12px 0">${t}</p>`;
const btn = (href, label, bg = C.terra) => `<table width="100%"><tbody><tr><td align="left"><a class="email-button" href="${href}" target="_blank" rel="noopener noreferrer" style="border:solid 1px ${bg};background-color:${bg};color:#FFFFFF;display:inline-block;text-decoration:none;padding:13px 20px;margin:8px 0;font-size:13px;font-family:Arial;font-weight:700;letter-spacing:1px;text-transform:uppercase">${esc(label)}</a></td></tr></tbody></table>`;
const kicker = t => `<h4 style="color:${C.terra};font-family:Arial;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 8px 0">${esc(t)}</h4>`;
const h2 = t => `<h2 style="color:${C.ink};font-family:Georgia;font-size:30px;font-weight:400;line-height:1.2;margin:0 0 16px 0">${t}</h2>`;
const sign = [para('Warmly,'), `<h3 style="color:${C.ink};font-family:Georgia;font-size:19px;font-weight:700;margin:0">Jacob Kyle</h3>`,
  `<p style="color:${C.muted};font-family:Arial;font-size:12px;margin:0">Founding Director, Embodied Philosophy</p>`].join('');
const frame = inner => [block(`<p style="margin:0;font-family:Arial;font-size:12px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:${C.ink}">Embodied Philosophy · The SLBT Workshops</p>`, C.paper, '24px 32px 18px 32px', `border-bottom:solid 2px ${C.ink}`), block(inner)].join('');
const hr = `<hr style="width:100%;height:1px;margin:14px 0;border:none;background-color:${C.rule}"/>`;

// The link into the library, signed in as the reader (Kit fills in their id)
export const libraryLink = (site, n) => `${site}/api/library/enter?sid={{ subscriber.id }}${n ? `&n=${n}` : ''}`;

// s: a session (components/opensessions/data.js), site: https://www.embodiedphilosophy.com
export function buildLibraryEmail(kind, s, site) {
  const link = libraryLink(site, s.n), closes = closesText(replayClosesAt(s));
  const keep = [hr, para('Want to keep it? With all eight SLBT Workshops this recording stays in your library for good, beside every other Saturday of the year, and what you paid for this one counts toward the price.'),
    btn(libraryLink(site, 0), 'See all eight in your library', C.pine)].join('');
  if (kind === 'replay') return {
    subject: `Your recording: ${s.title}`,
    preview_text: `In your library until ${closes}.`,
    content: frame([kicker('The SLBT Workshops · Your recording'), h2('The recording is ready.'),
      para('Dear {{ subscriber.first_name | default: "friend" }},'),
      para(`Thank you for joining <em>${esc(s.title)}</em> with ${esc(s.teacher)}. Whether you were there live or not, the full recording is waiting in your library, open until <strong>${esc(closes)}</strong>.`),
      btn(link, 'Open my library →'), keep, sign].join('')),
  };
  if (kind === 'lastday') return {
    subject: 'Your recording closes tomorrow',
    preview_text: `${s.title}: open until ${closes}.`,
    content: frame([kicker('The SLBT Workshops · Last day tomorrow'), h2('One more day with the recording.'),
      para('Dear {{ subscriber.first_name | default: "friend" }},'),
      para(`Your recording of <em>${esc(s.title)}</em> closes on <strong>${esc(closes)}</strong>. If you meant to come back to it, now is a good moment.`),
      btn(link, 'Open my library →'), keep, sign].join('')),
  };
  throw new Error(`no email "${kind}"`);
}

// Which of the two are due now for a session, by marker (a broadcast is never made twice: its description carries the marker)
export function libraryEmailsDue({ s, now = Date.now(), made = [], hasVideo = false }) {
  const out = [], seen = new Set(made), closes = replayClosesAt(s), end = endsAt(s);
  const due = (kind, send) => { const marker = `[OS-${kind.toUpperCase()} ${s.n}]`; if (!seen.has(marker)) out.push({ kind, marker, send_at: new Date(send).toISOString() }); };
  if (hasVideo && now >= end && now < closes - 24 * 3600e3) due('replay', now + 10 * 60000);
  const lastDay = closes - 24 * 3600e3;
  if (seen.has(`[OS-REPLAY ${s.n}]`) && now >= lastDay - 6 * 3600e3 && now < lastDay) due('lastday', Math.max(now + 10 * 60000, lastDay - 4 * 3600e3));
  return out;
}
export { REPLAY_DAYS };
