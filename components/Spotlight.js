'use client';
import { useEffect, useRef, useState } from 'react';

// The homepage hero's rotating spotlight. Items come from lib/spotlight.js (the "Site Spotlight" tab).
// Moves on every 6 seconds, pauses on hover/focus, and stays still for visitors who prefer reduced motion.
// Countdowns and past-date checks run in the visitor's browser, so a cached page never shows a stale number.
const STEP = 6000;
const todayET = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
const daysUntil = (to, today) => Math.round((Date.parse(to + 'T12:00:00Z') - Date.parse(today + 'T12:00:00Z')) / 86400000);

function badge(s, today) {
  if (!s.countdownTo || !today) return '';
  const n = daysUntil(s.countdownTo, today);
  if (n > 1) return `${s.countdownWord} in ${n} days`;
  if (n === 1) return `${s.countdownWord} tomorrow`;
  if (n === 0) return `${s.countdownWord} today`;
  return '';
}

export default function Spotlight({ items: all = [] }) {
  const [items, setItems] = useState(all);
  const [today, setToday] = useState('');
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const [round, setRound] = useState(0); // restarts the tab's progress bar
  const n = items.length;

  useEffect(() => {
    const t = todayET();
    setToday(t);
    setItems(all.filter(s => !s.until || s.until >= t));
  }, [all]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const on = () => setStill(mq.matches);
    on();
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);

  const timer = useRef(null);
  useEffect(() => {
    clearInterval(timer.current);
    if (n < 2 || paused || still) return;
    timer.current = setInterval(() => { setI(x => (x + 1) % n); setRound(r => r + 1); }, STEP);
    return () => clearInterval(timer.current);
  }, [n, paused, still, round]);

  if (!n) return null;
  const cur = i % n;
  const pick = k => { setI(k); setRound(r => r + 1); };

  return (
    <div className={`spot${paused || still ? ' spot-paused' : ''}`}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => { setPaused(false); setRound(r => r + 1); }}
      onFocus={() => setPaused(true)}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) { setPaused(false); setRound(r => r + 1); } }}>
      <div className="spot-stage" role="region" aria-roledescription="carousel" aria-label="Coming up at Embodied Philosophy">
        {items.map((s, k) => {
          const b = badge(s, today);
          return (
            <div key={s.url + k} className={`spot-slide${k === cur ? ' on' : ''}${s.cover ? ' cover' : ''}`}
              style={{ background: s.ground }} aria-hidden={k !== cur}>
              {s.image && <img className="spot-img" src={s.image} alt={k === cur ? s.alt : ''} loading={k === 0 ? 'eager' : 'lazy'} />}
              {b && <span className="spot-badge">{b}</span>}
              <div className={`spot-card${s.right ? ' right' : ''}`}>
                {s.tag && <span className="spot-tag">{s.tag}</span>}
                <h2>{s.title}</h2>
                {s.when && <span className="spot-when">{s.when}</span>}
                {s.blurb && <p>{s.blurb}</p>}
                <a href={s.url} tabIndex={k === cur ? 0 : -1}>{s.cta} <span aria-hidden="true">→</span></a>
              </div>
            </div>
          );
        })}
      </div>
      {n > 1 && (
        <div className="spot-tabs" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {items.map((s, k) => (
            <button key={s.url + k} type="button" className={`spot-tab${k === cur ? ' on' : ''}`}
              aria-pressed={k === cur} aria-label={`Show ${s.title}`} onClick={() => pick(k)}>
              <span className="spot-bar">{k === cur && <span key={round} className="spot-fill" />}</span>
              <span className="spot-tab-when">{s.tabWhen}</span>
              <span className="spot-tab-title">{s.tabTitle}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
