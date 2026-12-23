'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

// Rotating announcement banner for big upcoming events. Items come from lib/announcements.js.
// Rotates every 7 seconds, pauses on hover/focus, and stays still for visitors who prefer reduced motion.
const HIDE_ON = ['/ops', '/teach', '/lp/', '/wisdom-school'];

// Pages cached longer than a day still drop an announcement once its last day has passed
const todayET = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());

export default function AnnouncementBar({ items: all = [] }) {
  const path = usePathname() || '';
  const [items, setItems] = useState(all);
  useEffect(() => { const t = todayET(); setItems(all.filter(a => !a.until || a.until >= t)); }, [all]);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;

  useEffect(() => {
    if (n < 2 || paused) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setI(x => (x + 1) % n), 7000);
    return () => clearInterval(t);
  }, [n, paused]);

  // The homepage hero has its own spotlight of the same events, so the bar stays off there
  if (!n || path === '/' || HIDE_ON.some(p => path.startsWith(p))) return null;
  const go = d => setI(x => (x + d + n) % n);
  const cur = i % n;

  return (
    <div className="announce" role="region" aria-label="Announcements"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="wrap announce-inner">
        {n > 1 && <button className="announce-arw" onClick={() => go(-1)} aria-label="Previous announcement">‹</button>}
        <div className="announce-track" aria-live="polite">
          {items.map((a, k) => (
            <div key={k} className={`announce-item${k === cur ? ' on' : ''}`} aria-hidden={k !== cur}>
              {a.tag && <span className="announce-tag">{a.tag}</span>}
              <span className="announce-msg">{a.message}</span>
              {a.url && <a className="announce-cta" href={a.url} tabIndex={k === cur ? 0 : -1}>{a.cta} <span aria-hidden="true">→</span></a>}
            </div>
          ))}
        </div>
        {n > 1 && <button className="announce-arw" onClick={() => go(1)} aria-label="Next announcement">›</button>}
      </div>
    </div>
  );
}
