'use client';
import { useEffect, useState } from 'react';

// Shared by the evergreen heroes (WisdomLead, MeditationLead).
// The clock starts at the moment the server built the page, then ticks in the browser, so a cached page still
// counts down to the minute and moves on to the next session by itself once one has started.
export function useNow(serverNow, every = 30000) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(t);
  }, [every]);
  return now;
}

// A query parameter (?event=…, ?offer=…), read after the page loads so the page itself can stay cached.
export function useParam(name) {
  const [v, setV] = useState('');
  useEffect(() => { setV(new URLSearchParams(window.location.search).get(name) || ''); }, [name]);
  return v;
}

export const LEAD_CSS = `
.lead-hero .btn,.lead-ways .btn{border-radius:999px}
.lead-strip{background:var(--pine);color:var(--ivory);font-size:14px}
.lead-strip .wrap{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;justify-content:center;padding-top:10px;padding-bottom:10px;text-align:center}
.lead-strip .live{display:inline-flex;align-items:center;gap:8px;font-weight:600;color:#D4A95C}
.lead-strip .dot{width:8px;height:8px;border-radius:50%;background:#E06B4C;flex:none}
.lead-strip a{color:var(--ivory);font-weight:600}
.lead-passed{background:var(--sand);font-size:15px}
.lead-passed .wrap{padding-top:14px;padding-bottom:14px}
.lead-hero .eyebrow{display:block}
.lead-hero h1{line-height:1.02}
.lead-meta{display:flex;flex-wrap:wrap;gap:10px 26px;margin-top:24px;padding:14px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);font-size:15px}
.lead-meta span{display:inline-flex;align-items:center;gap:8px}
.lead-meta svg{flex:none}
.lead-hero .btns{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:26px}
.lead-hero .alt{font-weight:600;color:var(--ink);text-decoration:underline;text-underline-offset:4px;text-decoration-color:var(--ochre);padding:12px 2px}
.lead-hero .fine{font-size:14px;color:var(--ink-soft);margin-top:14px}
.lead-aside{position:relative;display:flex;justify-content:center}
.lead-count{position:absolute;left:0;bottom:28px;background:var(--pine);color:var(--ivory);padding:18px 22px;display:flex;gap:16px;align-items:center;box-shadow:0 12px 32px rgba(30,26,20,.18)}
.lead-count .n{font-family:var(--font-serif),serif;font-size:58px;line-height:1;font-weight:600;color:#D4A95C}
.lead-count .l{font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#D4A95C;font-weight:600}
.lead-ways{background:var(--sand)}
.lead-ways .grid{display:grid;grid-template-columns:5fr 7fr;gap:22px;margin-top:34px}
.lead-ways .card{background:var(--ivory);border:1px solid var(--line);padding:34px;display:flex;flex-direction:column;gap:16px}
.lead-ways .card.deep{background:var(--pine);color:var(--ivory);border-color:var(--pine);position:relative}
.lead-ways .k{font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:600;color:var(--ink-soft)}
.lead-ways .deep .k{color:#D4A95C}
.lead-ways .t{font-family:var(--font-serif),serif;font-size:32px;font-weight:600;line-height:1.1}
.lead-ways .p{font-size:36px;font-weight:600}
.lead-ways .p small{font-size:15px;font-weight:400;color:var(--ink-soft)}
.lead-ways .deep .p small{color:#E6DCC8}
.lead-ways ul{list-style:none;margin:0;padding:0;display:grid;gap:9px 22px;font-size:15px}
.lead-ways .deep ul{grid-template-columns:1fr 1fr}
.lead-ways li{display:flex;gap:10px}
.lead-ways li:before{content:'✓';color:var(--terra);flex:none}
.lead-ways .deep li:before{color:#D4A95C}
.lead-ways .badge{position:absolute;top:-13px;right:26px;background:var(--ochre);color:var(--ink);font-size:11.5px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;padding:6px 12px}
.lead-ways .note{font-size:14px;color:#E6DCC8;padding:12px 14px;border:1px dashed #5E6E62}
.lead-ways .card .btn{margin-top:auto;justify-content:center}
.mp-card{background:var(--pine);color:var(--ivory);width:100%;max-width:480px;overflow:hidden}
.mp-card .body{padding:26px 30px 30px;display:flex;flex-direction:column;gap:12px}
.mp-card .chip{align-self:flex-start;font-size:11.5px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;background:var(--terra);color:#fff;padding:6px 12px;border-radius:999px}
.mp-card .when{font-size:14px;color:#D4A95C;font-weight:600}
.mp-card .ttl{font-family:var(--font-serif),serif;font-size:36px;font-weight:600;line-height:1.05}
.mp-card .who{font-size:15px;color:#E6DCC8}
.mp-card .boxes{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:6px}
.mp-card .box{background:var(--pine-soft);padding:12px;text-align:center}
.mp-card .box .n{font-family:var(--font-serif),serif;font-size:38px;font-weight:600;line-height:1;color:#D4A95C}
.mp-card .box .l{font-size:11px;letter-spacing:1.5px;text-transform:uppercase;margin-top:6px}
.mp-card .collage{height:240px;max-width:none}
.mp-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:34px}
.mp-steps > div{border-top:2px solid var(--terra);padding-top:22px}
.mp-steps .n{font-family:var(--font-serif),serif;font-size:44px;font-weight:600;line-height:1;color:var(--terra)}
.mp-steps h3{font-size:19px;margin:10px 0 6px;font-family:var(--font-sans),sans-serif;font-weight:600}
.mp-steps p{margin:0;color:var(--ink-soft)}
@media(max-width:900px){
  .lead-ways .grid,.lead-ways .deep ul,.mp-steps{grid-template-columns:1fr}
  .lead-hero .hero-aside.keep{display:flex;margin-top:8px;justify-content:flex-start}
  .lead-hero .hero-aside.keep .collage{display:none}
  .lead-count{position:static;margin-top:0}
}
`;

export const Icon = {
  date: <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ color: 'var(--terra)' }}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>,
  time: <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ color: 'var(--terra)' }}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  zoom: <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ color: 'var(--terra)' }}><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></svg>,
  who: <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ color: 'var(--terra)' }}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>,
};
