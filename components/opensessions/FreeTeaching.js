'use client';
import { useEffect, useRef, useState } from 'react';
import { track as pixel } from '@/lib/track';
import { getUtm, getFirstTouch } from '@/lib/utm';
import { trackStep } from '@/components/Tracking';
import './free-teaching.css';

// The Subtle Alignment free teaching: one email form, three ways in (the canvas's "Funnel · capture moments").
//   <FreeInline />      a full-width section in the page. Always there; does most of the work.
//   <FreeSlideIn />     a small folio card bottom-right (a bottom sheet on phones) after 55% scroll or, on desktop, exit intent.
//                       Never on entry, shown once, hidden for 30 days after it is closed or anyone signs up, and kept hidden
//                       while the inline section is on screen.
//   <FreeLink />        the text link under the hero buttons; opens the same form centred, only when asked for.
// The email goes to /api/free-lesson (lesson "subtle-alignment": a Kit tag); the teaching is on /lp/subtle-alignment/watch.
export const LESSON = 'subtle-alignment';
export const WATCH = '/lp/subtle-alignment/watch';
const SIGNED = `ep-lesson-${LESSON}`, HIDE = 'ep-sa-door-hidden', DAYS30 = 30 * 86400000;
const ls = { get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const signedUp = () => ls.get(SIGNED) === '1';

function Folio({ small }) {
  return (
    <div className={`ft-leaf${small ? ' sm' : ''}`} aria-hidden="true">
      <div className="in">
        <div className="l"><span className="num">I</span>{!small && <span className="lbl">Free teaching</span>}</div>
        <div className="c"><img src="/kalighat/yogi-padmasana.webp" alt="" />{!small && <span className="play"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span>}</div>
        <div className="r"><span className="skt-d" lang="sa">सूक्ष्म</span><i>sūkṣma{small ? '' : ' · subtle'}</i></div>
      </div>
    </div>
  );
}

export function TeachingForm({ source, light, titleSize, row, onDone }) {
  const [email, setEmail] = useState(''), [state, setState] = useState('idle'), [err, setErr] = useState('');
  async function go(e) {
    e.preventDefault();
    if (state === 'sending') return;
    setState('sending'); setErr('');
    const u = getUtm(), f = getFirstTouch();
    const utm = Object.fromEntries(['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => [k, u[k] || f[k] || '']).filter(([, v]) => v));
    try {
      const r = await fetch('/api/free-lesson', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lesson: LESSON, email, utm, source }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(j.error || 'That didn’t go through. Please try again.'); setState('idle'); return; }
      trackStep('lesson_signup');
      pixel('Lead', { content_name: LESSON });
      ls.set(SIGNED, '1'); ls.set(`ep-learn-${LESSON}-email`, email.trim());
      setState('ok'); onDone?.();
    } catch { setErr('That didn’t go through. Please try again.'); setState('idle'); }
  }
  if (state === 'ok') return (
    <div className={`ft-sent${light ? ' light' : ''}`} role="status">
      <span className="ft-eb">Sent</span>
      <span className="skt-d" lang="sa">सूक्ष्म</span>
      <h3>The page is open.</h3>
      <p>Watch it now, or bookmark the page and come back to it on the mat.</p>
      <a className="ft-btn" href={WATCH}>Watch the teaching now →</a>
    </div>
  );
  return (
    <form className={`ft-form${light ? ' light' : ''}`} onSubmit={go} noValidate>
      <span className="ft-eb">Free · a teaching from Beneath the Pose</span>
      <h3 style={titleSize ? { fontSize: titleSize } : undefined}>Subtle <em>Alignment</em></h3>
      <p className="ft-line">A short teaching on alignment you feel from inside the pose, not correct from outside it. With a one-page practice sheet.</p>
      <label className="ft-lbl" htmlFor={`ft-${source}`}>Email</label>
      <div className={row ? 'ft-row' : undefined}>
        <input id={`ft-${source}`} type="email" required autoComplete="email" inputMode="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        <button className="ft-btn" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'One moment…' : 'Send me the teaching'}</button>
      </div>
      {err && <p className="ft-err" role="alert">{err}</p>}
      <p className="ft-small">One letter a week or so. Unsubscribe in a click.</p>
    </form>
  );
}

// A: the section in the page
export function FreeInline({ source, ink }) {   // ink: on the near-black ground, where the next section is already pine
  return (
    <section className={`ft-inline${ink ? ' ink' : ''}`} id="free-teaching" aria-label="A free teaching"><div className="wrap">
      <Folio />
      <TeachingForm source={`${source}-inline`} row titleSize="clamp(40px,4.4vw,56px)" />
    </div></section>
  );
}

// B / D: the slide-in (a bottom sheet on phones)
export function FreeSlideIn({ source }) {
  const [open, setOpen] = useState(false), [sent, setSent] = useState(false);
  const shown = useRef(false), inlineVisible = useRef(false);
  useEffect(() => {
    if (signedUp()) return;
    const hid = Number(ls.get(HIDE) || 0);
    if (hid && Date.now() - hid < DAYS30) return;
    const inline = document.getElementById('free-teaching');
    let io;
    if (inline && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(([e]) => { inlineVisible.current = e.isIntersecting; if (e.isIntersecting) setOpen(false); }, { threshold: 0.15 });
      io.observe(inline);
    }
    const show = () => {
      if (shown.current || inlineVisible.current || signedUp() || document.querySelector('dialog[open]')) return;
      shown.current = true; ls.set(HIDE, String(Date.now())); setOpen(true);   // shown once: counts as seen for 30 days
    };
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && window.scrollY / h >= 0.55) show();
    };
    const onLeave = e => { if (!e.relatedTarget && e.clientY <= 0 && window.matchMedia('(min-width: 721px)').matches) show(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseout', onLeave);
    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('mouseout', onLeave); io?.disconnect(); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const esc = e => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);
  const y0 = useRef(null);
  if (!open) return null;
  return (
    <aside className={`ft-slide${sent ? ' sent' : ''}`} aria-label="A free teaching"
      onTouchStart={e => { y0.current = e.touches[0].clientY; }}
      onTouchEnd={e => { if (y0.current != null && e.changedTouches[0].clientY - y0.current > 70) setOpen(false); y0.current = null; }}>
      <span className="ft-grab" aria-hidden="true" />
      <button type="button" className="ft-x" aria-label="Close" onClick={() => setOpen(false)}>×</button>
      {!sent && <Folio small />}
      <TeachingForm source={`${source}-slide`} titleSize={30} onDone={() => setSent(true)} />
    </aside>
  );
}

// C: the hero link and its popup
export function FreeLink({ source, className = 'ft-hero-link' }) {
  const dlg = useRef(null);
  return (
    <>
      <button type="button" className={className} onClick={() => dlg.current?.showModal?.()}>Not ready? Start with a free teaching: Subtle Alignment →</button>
      <dialog ref={dlg} className="ft-modal" aria-label="A free teaching" onClick={e => { if (e.target === dlg.current) dlg.current.close(); }}>
        <div className="ft-modal-in">
          <div className="pic" aria-hidden="true"><img src="/kalighat/yogi-padmasana.webp" alt="" /></div>
          <div className="body">
            <button type="button" className="ft-x" aria-label="Close" onClick={() => dlg.current?.close()}>×</button>
            <TeachingForm source={`${source}-modal`} light titleSize={38} />
          </div>
        </div>
      </dialog>
    </>
  );
}
