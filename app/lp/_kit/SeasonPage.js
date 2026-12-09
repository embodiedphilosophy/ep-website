// The season landing page layout (first made for The Many Faces of Kālī), drawn from content: the page's own defaults with
// anything written in Ops over them (lib/lp/content.js). Any landing page made in Ops uses it (app/lp/[slug]/page.js).
// Sections with nothing in them are left out. In text, [words](link) makes a link, *words* italic; a blank line starts a new paragraph.
import { Fragment } from 'react';

const CSS = `
.mk-note{font-size:14.5px;color:var(--ink-soft);margin-top:-14px}
.mk-frame{position:relative;display:block;background:var(--ivory);border:1px solid var(--line);padding:14px;box-shadow:0 18px 40px -24px rgba(0,0,0,.45)}
.mk-frame img{display:block;width:100%;height:auto}
.mk-hero{max-width:420px;margin-left:auto;transform:rotate(1.2deg)}
.mk-faces{display:grid;grid-template-columns:repeat(5,1fr);gap:16px;margin-top:36px;align-items:end}
.mk-faces .mk-frame{padding:8px}
.mk-faces .mk-frame:nth-child(odd){transform:rotate(-1.2deg)}
.mk-faces .mk-frame:nth-child(even){transform:rotate(1deg)}
.mk-days{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:20px}
.mk-day{display:grid;grid-template-columns:118px 1fr;gap:20px;background:var(--ivory);border:1px solid var(--line);padding:24px 24px 22px;min-width:0}
.mk-day:first-child,.mk-day:last-child{border-top:3px solid var(--terra)}
.mk-when{display:flex;flex-direction:column;gap:4px;min-width:0}
.mk-n{font-family:var(--font-serif),serif;font-size:46px;line-height:1;color:var(--terra)}
.mk-date{font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--ink-soft)}
.mk-body{min-width:0}
.mk-body h3{font-size:24px;line-height:1.15}
.mk-body p{font-size:15px;color:var(--ink-soft);margin-top:8px}
.mk-lead{display:inline-block;margin-top:10px;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:var(--terra)}
.mk-teachers{display:grid;grid-template-columns:repeat(2,1fr);gap:36px 40px}
.mk-teacher h3{font-size:28px}
.mk-role{font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--ink-soft);margin-top:2px}
.mk-split{display:grid;grid-template-columns:1fr 300px;gap:48px;align-items:center}
.mk-split .mk-frame{transform:rotate(-1.4deg)}
.mk-plans{display:grid;grid-template-columns:1fr 1fr;gap:24px;max-width:860px;margin:0 auto}
@media(max-width:980px){.mk-days{grid-template-columns:1fr}.mk-faces{grid-template-columns:repeat(3,1fr)}.mk-faces .mk-frame:nth-child(n+4){display:none}.mk-split{grid-template-columns:1fr}.mk-split .mk-frame{max-width:300px}}
@media(max-width:720px){.mk-teachers,.mk-plans{grid-template-columns:1fr}.mk-day{grid-template-columns:1fr;gap:12px}.mk-when{flex-direction:row;align-items:baseline;flex-wrap:wrap;gap:4px 12px}.mk-n{font-size:36px}.mk-hero{margin:0 auto}}
`;

// [words](link) → a link; *words* → italic
const MARK = /\[([^\]]+)\]\(([^)\s]+)\)|\*([^*\n]+)\*/g;
export function Rich({ text = '' }) {
  const out = [], s = String(text || ''); let last = 0, m, i = 0;
  MARK.lastIndex = 0;
  while ((m = MARK.exec(s))) {
    out.push(s.slice(last, m.index));
    out.push(m[1] ? <a key={i++} href={m[2]}>{m[1]}</a> : <i key={i++}>{m[3]}</i>);
    last = m.index + m[0].length;
  }
  out.push(s.slice(last));
  return <>{out.map((x, k) => <Fragment key={`t${k}`}>{x}</Fragment>)}</>;
}
export const paras = t => String(t || '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
const has = x => Array.isArray(x) ? x.length > 0 : !!String(x || '').trim();

// c: content (see app/lp/many-faces-of-kali/content.js); sessions: [[n, date, title, lead, description]]; checkout: the main link
export default function SeasonPage({ c, sessions = [], checkout = '' }) {
  const h = c.hero || {}, intro = c.intro || {}, ss = c.sessions || {}, te = c.teachers || {}, inc = c.included || {}, join = c.join || {}, faq = c.faq || {}, end = c.closing || {};
  const gallery = (intro.gallery || []).filter(g => g?.src);
  return (
    <>
      <style>{CSS}</style>
      <section className="hero page-hero">
        <div className="wrap hero-inner">
          <div>
            {has(h.eyebrow) && <span className="eyebrow">{h.eyebrow}</span>}
            <h1>{h.title}</h1>
            {has(h.subtitle) && <p className="sub">{h.subtitle}</p>}
            {has(h.schedule) && <p className="upnext" style={{ marginTop: 18 }}><b>{h.schedule}</b></p>}
            {has(h.note) && <p className="mk-note">{h.note}</p>}
            <div className="btns" style={{ marginTop: 22 }}>
              {has(h.cta_label) && checkout && <a className="btn btn-primary" href={checkout}>{h.cta_label}</a>}
              {has(h.cta2_label) && <a className="btn btn-ghost" href={h.cta2_href || '#sessions'}>{h.cta2_label}</a>}
            </div>
          </div>
          {has(h.image) && <div className="hero-aside">
            <figure className="mk-frame mk-hero"><img src={h.image} alt={h.image_alt || ''} /></figure>
          </div>}
        </div>
      </section>

      {(has(intro.heading) || has(intro.body)) && <section className="sec"><div className="wrap">
        <div className="prose" style={{ maxWidth: 760 }}>
          {has(intro.eyebrow) && <span className="eyebrow">{intro.eyebrow}</span>}
          {has(intro.heading) && <h2>{intro.heading}</h2>}
          {paras(intro.body).map((p, i) => <p key={i}><Rich text={p} /></p>)}
        </div>
        {gallery.length > 0 && <div className="mk-faces" aria-label={intro.gallery_label || 'Pictures'}>
          {gallery.map(f => <figure key={f.src} className="mk-frame"><img src={f.src} alt={f.alt || ''} loading="lazy" /></figure>)}
        </div>}
      </div></section>}

      {sessions.length > 0 && <section className="sec path" id="sessions"><div className="wrap">
        <div className="sec-head">{has(ss.eyebrow) && <span className="eyebrow">{ss.eyebrow}</span>}{has(ss.heading) && <h2>{ss.heading}</h2>}
          {has(ss.intro) && <p>{ss.intro}</p>}</div>
        <ol className="mk-days">
          {sessions.map(([n, date, title, lead, desc]) => (
            <li key={n} className="mk-day">
              <div className="mk-when">
                <span className="mk-n">{n}</span>
                <span className="mk-date">{date}</span>
              </div>
              <div className="mk-body">
                <h3>{title}</h3>
                {desc && <p>{desc}</p>}
                {lead && <span className="mk-lead">{lead.startsWith('Guest') ? lead : `With ${lead}`}</span>}
              </div>
            </li>
          ))}
        </ol>
      </div></section>}

      {has(te.list) && <section className="sec"><div className="wrap">
        <div className="sec-head">{has(te.eyebrow) && <span className="eyebrow">{te.eyebrow}</span>}{has(te.heading) && <h2>{te.heading}</h2>}</div>
        <div className="mk-teachers">
          {te.list.filter(t => t?.name).map(t => (
            <div key={t.name} className="mk-teacher prose">
              <h3>{t.name}</h3>
              {has(t.role) && <p className="mk-role">{t.role}</p>}
              {paras(t.bio).map((p, i) => <p key={i}><Rich text={p} /></p>)}
            </div>
          ))}
        </div>
      </div></section>}

      {(has(inc.items) || has(inc.body)) && <section className="sec path"><div className={`wrap${has(inc.image) ? ' mk-split' : ''}`}>
        <div className="prose">
          {has(inc.eyebrow) && <span className="eyebrow">{inc.eyebrow}</span>}
          {has(inc.heading) && <h2>{inc.heading}</h2>}
          {has(inc.items) && <ul>{inc.items.filter(Boolean).map(i => <li key={i}><Rich text={i} /></li>)}</ul>}
          {paras(inc.body).map((p, i) => <p key={i}><Rich text={p} /></p>)}
        </div>
        {has(inc.image) && <figure className="mk-frame"><img src={inc.image} alt={inc.image_alt || ''} loading="lazy" /></figure>}
      </div></section>}

      {has(join.plans) && <section className="sec" id="join"><div className="wrap">
        <div className="sec-head center">{has(join.eyebrow) && <span className="eyebrow">{join.eyebrow}</span>}{has(join.heading) && <h2>{join.heading}</h2>}</div>
        <div className="mk-plans">
          {join.plans.filter(p => p?.name).map(p => (
            <article key={p.name} className={`plan${has(p.badge) ? ' featured' : ''}`}>
              {has(p.badge) && <span className="badge-top">{p.badge}</span>}
              <h3>{p.name}</h3>
              {has(p.price) && <div className="amt">{p.price}</div>}
              {has(p.features) && <ul className="feat">
                {p.features.filter(Boolean).map(f => <li key={f} className="on"><span aria-hidden="true">✓</span>{f}</li>)}
              </ul>}
              {has(p.cta_label) && (p.cta_url || checkout) && <a className="btn btn-primary" href={p.cta_url || checkout}>{p.cta_label}</a>}
            </article>
          ))}
        </div>
        {has(join.note) && <p style={{ textAlign: 'center', marginTop: 18, fontSize: 14, color: 'var(--ink-soft)' }}><Rich text={join.note} /></p>}
      </div></section>}

      {has(faq.items) && <section className="sec path"><div className="wrap prose">
        {has(faq.heading) && <h2>{faq.heading}</h2>}
        {faq.items.filter(f => f?.q).map(f => <details key={f.q} className="faq"><summary>{f.q}</summary><p><Rich text={f.a} /></p></details>)}
      </div></section>}

      {(has(end.heading) || has(end.cta_label)) && <section className="sec"><div className="wrap hs-close">
        {has(end.mantra) && <p className="skt">{end.mantra}</p>}
        {has(end.heading) && <h2>{end.heading}</h2>}
        {has(end.text) && <p><Rich text={end.text} /></p>}
        {has(end.cta_label) && checkout && <a className="btn btn-primary" href={checkout}>{end.cta_label}</a>}
        {has(end.credits) && <p style={{ marginTop: 22, fontSize: 12, color: 'var(--ink-soft)' }}>{end.credits}</p>}
      </div></section>}
    </>
  );
}
