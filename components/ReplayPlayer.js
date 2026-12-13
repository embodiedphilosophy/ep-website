'use client';
import { useEffect, useRef, useState } from 'react';
import KitForm from './KitForm';

// Vimeo replay with a free preview. After `previewMinutes`, the video pauses and asks for an email.
// Once someone signs up, every replay on this device is unlocked.
const KEY = 'ep-lrl-unlocked';
let apiPromise;
const loadVimeo = () => apiPromise ||= new Promise(res => {
  if (window.Vimeo) return res(window.Vimeo);
  const s = document.createElement('script');
  s.src = 'https://player.vimeo.com/api/player.js';
  s.onload = () => res(window.Vimeo);
  document.head.appendChild(s);
});

export default function ReplayPlayer({ videoId, title, previewMinutes = 15, formId, offer, storageKey = KEY, renderGate, onPlay, startAt = 0, crop }) {
  // crop = { x, y, w, h }: the part of the video frame to show, as fractions of its width and height (e.g. one person's tile of a
  // Zoom recording). Vimeo's own controls fall outside the crop, so the player draws its own.
  // startAt: seconds into the recording where it should open (a recording with dead air at the start); the free minutes count from there
  // offer = { href, label, heading, text } → the gate links to an offer instead of asking for an email
  // renderGate(unlock) → your own email step in the gate (e.g. a course's free lesson); storageKey keeps its unlock separate
  // onPlay() → called once, the first time the video starts
  const frame = useRef(null);
  const player = useRef(null);
  const [unlocked, setUnlocked] = useState(false);
  const [gated, setGated] = useState(false);
  const box = useRef(null);
  const [st, setSt] = useState({ playing: false, t: 0, d: 0, muted: false, started: false });
  const limit = startAt + previewMinutes * 60;
  // Accepts "123456789", "123456789/abc123", a leading slash, or a full vimeo.com link
  const clean = String(videoId).trim().replace(/^https?:\/\/(www\.|player\.)?vimeo\.com\/(video\/)?/, '').replace(/\?.*$/, '').replace(/^\/+|\/+$/g, '');
  const hParam = (String(videoId).match(/[?&]h=([\w]+)/) || [])[1];
  const [id, pathHash] = clean.split('/');
  const hash = pathHash || hParam;
  const src = `https://player.vimeo.com/video/${id}?${hash ? `h=${hash}&` : ''}dnt=1&title=0&byline=0&portrait=0${startAt ? `#t=${Math.round(startAt)}s` : ''}`;

  useEffect(() => {
    if (offer) return; // offer-gated replays never unlock by email
    try {
      // ?lesson=open (the link in the free-lesson email) unlocks it on this device too
      if (renderGate && new URLSearchParams(window.location.search).get('lesson') === 'open') localStorage.setItem(storageKey, '1');
      setUnlocked(localStorage.getItem(storageKey) === '1');
    } catch {}
  }, [offer, storageKey, !!renderGate]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let p;
    loadVimeo().then(Vimeo => {
      if (!frame.current) return;
      p = player.current = new Vimeo.Player(frame.current);
      const check = ({ seconds }) => {
        let open = false;
        if (!offer) { try { open = localStorage.getItem(storageKey) === '1'; } catch {} }
        if (!open && seconds >= limit) {
          p.pause(); p.setCurrentTime(limit - 1).catch(() => {});
          setGated(true);
        }
      };
      p.on('timeupdate', check);
      if (crop) {
        p.on('play', () => setSt(s => ({ ...s, playing: true, started: true })));
        p.on('pause', () => setSt(s => ({ ...s, playing: false })));
        p.on('ended', () => setSt(s => ({ ...s, playing: false })));
        p.on('timeupdate', ({ seconds, duration }) => setSt(s => ({ ...s, t: seconds, d: duration || s.d })));
        p.getDuration().then(d => setSt(s => ({ ...s, d }))).catch(() => {});
      }
      p.on('seeked', check);
      if (onPlay) { let once = false; p.on('play', () => { if (!once) { once = true; onPlay(); } }); }
    });
    return () => { p?.off('timeupdate'); p?.off('seeked'); p?.off('play'); p?.off('pause'); p?.off('ended'); };
  }, [limit]);

  const toggle = () => { const p = player.current; if (!p) return; st.playing ? p.pause() : p.play().catch(() => {}); };
  const seek = e => player.current?.setCurrentTime(Number(e.target.value)).catch(() => {});
  const mute = () => { const m = !st.muted; player.current?.setMuted(m); setSt(s => ({ ...s, muted: m })); };
  const full = () => { const el = box.current; if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen?.(); else (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el); };
  const fmt = n => { n = Math.max(0, Math.floor(n || 0)); const h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60, s = n % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
  const cropStyle = crop && { width: `${100 / crop.w}%`, height: `${100 / crop.h}%`, left: `${-100 * crop.x / crop.w}%`, top: `${-100 * crop.y / crop.h}%` };

  const unlock = () => {
    try { localStorage.setItem(storageKey, '1'); } catch {}
    setUnlocked(true);
    setTimeout(() => { setGated(false); player.current?.play().catch(() => {}); }, 1200);
  };

  return (
    <div className="replay">
      <div className={`replay-frame${crop ? ' replay-cropped' : ''}`} ref={box}>
        <iframe ref={frame} src={src} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen style={cropStyle || undefined} />
        {crop && (<>
          <button type="button" className={`replay-hit${st.playing ? ' is-playing' : ''}`} onClick={toggle} aria-label={st.playing ? 'Pause' : 'Play'}>
            {!st.playing && <span className="replay-big" aria-hidden="true">▶</span>}
          </button>
          {st.started && (
          <div className="replay-bar">
            <button type="button" onClick={toggle} aria-label={st.playing ? 'Pause' : 'Play'}>{st.playing ? '❚❚' : '▶'}</button>
            <input type="range" min="0" max={Math.max(1, unlocked ? st.d : Math.min(st.d || limit, limit))} step="1" value={Math.min(st.t, unlocked ? st.d : limit)} onChange={seek} aria-label="Seek" />
            <span className="replay-time">{fmt(st.t)}</span>
            <button type="button" onClick={mute} aria-label={st.muted ? 'Unmute' : 'Mute'}>{st.muted ? '🔇' : '🔊'}</button>
            <button type="button" onClick={full} aria-label="Full screen">⛶</button>
          </div>)}
        </>)}
        {gated && !unlocked && (
          <div className="gate" role="dialog" aria-label="Keep watching">
            {offer ? (
            <div className="gate-card">
              <h3>{offer.heading || 'Keep watching'}</h3>
              <p>{offer.text}</p>
              <a className="btn btn-primary" href={offer.href}>{offer.label}</a>
              <button className="gate-back" type="button" onClick={() => { setGated(false); player.current?.setCurrentTime(0); }}>Watch the preview again</button>
            </div>
            ) : renderGate ? (
            <div className="gate-card">{renderGate(unlock)}</div>
            ) : (
            <div className="gate-card">
              <h3>Keep watching the full lecture</h3>
              <p>Enter your email to unlock this replay and every Living Room Lecture. We’ll also send you the link so you can come back anytime.</p>
              <KitForm formId={formId} onSuccess={unlock} button="Watch the full replay" success="Unlocked. Enjoy the lecture." />
            </div>
            )}
          </div>
        )}
      </div>
      {!unlocked && <p className="replay-note">Free preview: the first {previewMinutes} minutes.</p>}
    </div>
  );
}
