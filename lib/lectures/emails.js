// The three emails a lecture ticket brings (lib/lectures/tickets.js emailsDue): the Zoom link an hour before, the replay page once the
// recording is ready, and the day before the replay closes. Kit's "Text only" template wraps this and adds the unsubscribe footer.
// Pure: previewed by app/api/lecture-tickets?preview=… and tested in scripts/lp-test/lecture-tickets.mjs.
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const C = { paper: '#EEE9DE', ink: '#16140F', red: '#D7341F', body: '#3E3A32', muted: '#5E584D', rule: '#CFC7B6' };
const block = (inner, bg = C.paper, pad = '28px 32px 24px 32px', extra = '') =>
  `<table class="ck-layout-block" width="100%" border="0" cellPadding="0" cellSpacing="0" bgcolor="${bg}" style="background-color:${bg};padding:${pad};margin:0px;${extra}"><tbody><tr><td width="100%" style="vertical-align:top">${inner}</td></tr></tbody></table>`;
const para = t => `<p style="color:${C.body};font-family:Georgia;font-size:16px;line-height:1.6;margin:0 0 12px 0">${t}</p>`;
const btn = (href, label, bg = C.red, fg = '#FFFFFF') => `<table width="100%"><tbody><tr><td align="left"><a class="email-button" href="${esc(href)}" target="_blank" rel="noopener noreferrer" style="border:solid 1px ${bg};background-color:${bg};color:${fg};display:inline-block;text-decoration:none;padding:13px 20px;margin:8px 0;font-size:13px;font-family:Arial;font-weight:700;letter-spacing:1px;text-transform:uppercase">${esc(label)}</a></td></tr></tbody></table>`;
const kicker = t => `<h4 style="color:${C.red};font-family:Arial;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 8px 0">${esc(t)}</h4>`;
const h2 = t => `<h2 style="color:${C.ink};font-family:Georgia;font-size:30px;font-weight:400;line-height:1.2;margin:0 0 16px 0">${t}</h2>`;
const sign = [para('Warmly,'), `<h3 style="color:${C.ink};font-family:Georgia;font-size:19px;font-weight:700;margin:0">Jacob Kyle</h3>`,
  `<p style="color:${C.muted};font-family:Arial;font-size:12px;margin:0">Founding Director, Embodied Philosophy</p>`].join('');
const frame = inner => [
  block(`<p style="margin:0;font-family:Arial;font-size:12px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:${C.ink}">Embodied Philosophy · Wisdom School</p>`, C.paper, '24px 32px 18px 32px', `border-bottom:solid 2px ${C.ink}`),
  block(inner),
].join('');
const hr = `<hr style="width:100%;height:1px;margin:14px 0;border:none;background-color:${C.rule}"/>`;

// l: { id, title, teachers, when, timeText, zoom, replayUrl, closes, days, joinUrl, price }
export function buildLectureEmail(kind, l) {
  const who = l.teachers ? ` with ${esc(l.teachers)}` : '';
  const year = joinLine => [hr, para(joinLine), btn(l.joinUrl, `Join Wisdom School${l.price ? ` · ${l.price}/month` : ''}`, C.ink)].join('');
  if (kind === 'reminder') return {
    subject: `${l.title}: we begin in one hour`,
    preview_text: `Live at ${l.timeText}${l.teachers ? ` with ${l.teachers}` : ''}. Here’s your link.`,
    content: frame([kicker('Wisdom School · Live today'), h2('We begin in one hour.'),
      para('Dear {{ subscriber.first_name | default: "friend" }},'),
      para(`<em>${esc(l.title)}</em>${who} starts at <strong>${esc(l.timeText)}</strong>. Bring a notebook, find a quiet seat, and join a few minutes early so we can begin together.`),
      l.zoom ? btn(l.zoom, 'Join live on Zoom →') : para('Your Zoom link will follow shortly in a separate email.'),
      para(`Can’t make it live? The recording comes to you afterwards on a private page, open for ${l.days} days.`),
      sign].join('')),
  };
  if (kind === 'replay') return {
    subject: `Your recording: ${l.title}`,
    preview_text: `Watch it any time until ${l.closes}.`,
    content: frame([kicker('Wisdom School · Your recording'), h2(`The recording is ready.`),
      para('Dear {{ subscriber.first_name | default: "friend" }},'),
      para(`Thank you for joining <em>${esc(l.title)}</em>${who}. Whether you were there live or not, the full recording is waiting on your private page, open until <strong>${esc(l.closes)}</strong>.`),
      btn(l.replayUrl, 'Watch the recording →'),
      year('This lecture is one month of The Attention Project. In Wisdom School the recording stays, with a live lecture every month and Meditation Mondays every week.'),
      sign].join('')),
  };
  if (kind === 'lastday') return {
    subject: `Your recording closes tomorrow`,
    preview_text: `${l.title}: open until ${l.closes}.`,
    content: frame([kicker('Wisdom School · Last day tomorrow'), h2('One more day with the recording.'),
      para('Dear {{ subscriber.first_name | default: "friend" }},'),
      para(`Your recording of <em>${esc(l.title)}</em> closes on <strong>${esc(l.closes)}</strong>. If you meant to come back to it, now is a good moment.`),
      btn(l.replayUrl, 'Watch the recording →'),
      year('Want to keep it? Wisdom School members keep this recording and every lecture of the year, and next month’s is already on the calendar.'),
      sign].join('')),
  };
  throw new Error(`no email "${kind}"`);
}
