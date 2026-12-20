'use client';
import { useEffect, useState } from 'react';
import ReplayPlayer from '@/components/ReplayPlayer';
import StartFree, { KEYS, store } from '@/components/StartFree';
import { trackStep } from '@/components/Tracking';
import StripePay from '@/components/StripePay';
import '@/components/funnel.css';

// A "first module free" course dashboard (lib/learn/courses.js): Module 1 plays; the other modules and the bonus lectures are
// listed with what's in them and a lock, and one unlock: the course's pay-what-you-can checkout. Someone who has paid (the welcome
// page marks it on this device) sees every module open, pointing to the course on Circle, where the full course lives.
// What this device remembers is in components/StartFree.js (KEYS). Nothing here is secret: Modules 2–4 are only in Circle.
// The unlock button is a plain link: components/Tracking.js adds the campaign tags and counts the click (Meta + Vercel) for every checkout.
const Lock = () => <svg className="ld-lock" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" strokeWidth="1.8" /><rect x="4.5" y="10" width="15" height="11" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>;
const Check = () => <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>;

export default function Dashboard({ c, slug, checkout, pay = null }) {
  const k = KEYS(c.lesson);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false), [done, setDone] = useState(false), [paid, setPaid] = useState(false), [welcome, setWelcome] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('lesson') === 'open') store.set(k.open, '1');   // the link in the free-lesson emails opens it on any device
    setOpen(store.get(k.open) === '1'); setDone(store.get(k.done) === '1'); setPaid(store.get(k.paid) === '1');
    setWelcome(q.get('welcome') === '1');
    setReady(true);
  }, [k.open, k.done, k.paid]);

  const finish = () => { store.set(k.done, '1'); setDone(true); trackStep('module1_done'); setTimeout(() => document.getElementById('unlock')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); };
  const opened = paid ? c.modules.length : open ? 1 : 0;

  return (
    <div className="ld">
      <header className="ld-head"><div className="wrap ld-head-in">
        <div>
          <span className="eyebrow">Your course · with {c.teacher}</span>
          <h1>{c.title}</h1>
          <p className="ld-sub">{c.subtitle}</p>
        </div>
        <div className="ld-progress" aria-label={`${opened} of ${c.modules.length} modules open`}>
          <div className="ld-pips">{c.modules.map((_, i) => <span key={i} className={i < opened ? 'on' : ''} />)}</div>
          <p>{paid ? 'All four modules open' : open ? `Module 1 open · ${c.modules.length - 1} to unlock` : 'Module 1 is free'}</p>
        </div>
      </div></header>

      <div className="wrap ld-body">
        <nav className="ld-nav" aria-label="Modules">
          <ol>
            {c.modules.map((m, i) => {
              const free = i === 0, can = paid || (free && open);
              return (
                <li key={m.title} className={can ? 'open' : 'locked'}>
                  <a href={can ? (paid && !free ? c.circle : '#module-1') : free ? '#module-1' : '#unlock'}>
                    <span className="ld-n">{i + 1}</span>
                    <span className="ld-t">{m.title}</span>
                    {can ? (free && done ? <span className="ld-done"><Check /></span> : null) : <Lock />}
                  </a>
                </li>
              );
            })}
            {c.bonus.map(([t]) => (
              <li key={t} className={paid ? 'open bonus' : 'locked bonus'}>
                <a href={paid ? c.circle : '#unlock'}><span className="ld-n">+</span><span className="ld-t">{t}</span>{!paid && <Lock />}</a>
              </li>
            ))}
          </ol>
        </nav>

        <main className="ld-main">
          <section id="module-1" className="ld-card ld-current">
            <div className="ld-card-head"><span className="ld-tag free">Module 1 · Free</span><h2>{c.modules[0].title}</h2></div>
            {!ready ? <div className="ld-player-wait" aria-busy="true" />
              : open || paid ? (<>
                {welcome && <p className="ld-welcome" role="status">Welcome. Module 1 is yours to keep, and the link is on its way to your inbox.</p>}
                <ReplayPlayer videoId={c.video.id} title={`${c.title} · Module 1`} crop={c.video.crop} storageKey={k.open} previewMinutes={600} onPlay={() => trackStep('lesson_play')} />
                <p className="ld-text">{c.modules[0].text}</p>
                {c.modules[0].notes && <ul className="ld-notes">{c.modules[0].notes.map(n => <li key={n}>{n}</li>)}</ul>}
                {!paid && (done
                  ? <p className="ld-next">Module 2, <b>{c.modules[1].title}</b>, is next. <a href="#unlock">Unlock the rest of the course</a>.</p>
                  : <button type="button" className="btn btn-ghost" onClick={finish}>I’ve finished Module 1</button>)}
              </>) : (
              <div className="ld-gate">
                <p>Module 1 is free. Enter your email and it opens here straight away. We’ll send you the link too, so you can come back to it on any device.</p>
                <StartFree lesson={c.lesson} onDone={() => { setOpen(true); setWelcome(true); }} button="Open Module 1" />
              </div>
            )}
          </section>

          {c.modules.slice(1).map((m, j) => (
            <section key={m.title} className={`ld-card${paid ? '' : ' ld-locked'}`}>
              <div className="ld-card-head">
                <span className="ld-tag">{paid ? `Module ${j + 2}` : <><Lock /> Module {j + 2}</>}</span>
                <h2>{m.title}</h2>
              </div>
              <p className="ld-text">{m.text}</p>
              {paid ? <a className="btn btn-ghost" href={c.circle}>Open in your course on Circle</a>
                : <a className="ld-unlock-link" href="#unlock">Unlock this module</a>}
            </section>
          ))}

          {!paid && (
            <section id="unlock" className={`ld-unlock${done ? ' ready' : ''}`}>
              <span className="eyebrow">{done ? 'Ready for Module 2?' : 'The rest of the course'}</span>
              <h2>Unlock Modules 2–4 and the three bonus lectures</h2>
              <p>Pay what you think the course is worth, from ${c.min}. A course like this would usually be priced at {c.value}; we offer it by donation so that anyone who wants to study these teachings can. Most people choose around ${c.suggested}, and larger offerings help fund scholarships.</p>
              <ul className="ld-includes">
                {c.modules.slice(1).map((m, j) => <li key={m.title}>Module {j + 2} · {m.title}</li>)}
                {c.bonus.map(([t, by]) => <li key={t}>Bonus · {t}, with {by}</li>)}
                <li>{c.practice}</li>
                <li>Lifetime access, at your own pace</li>
              </ul>
              {pay ? <div className="fn ld-pay"><StripePay f={pay.f} tiers={pay.tiers} /></div>
                : <a className="btn btn-primary" href={checkout}>Unlock the full course — you choose the amount</a>}
              <p className="ld-small">{pay ? '' : 'You’ll enter your amount at checkout. '}Everyone receives the same course, in your Embodied Philosophy dashboard on Circle. Refund requests within 30 days are fully honored.</p>
            </section>
          )}

          {paid && <p className="ld-small ld-paid">Your full course lives in your Embodied Philosophy dashboard on Circle. Your invitation came by email right after you paid; if it hasn’t arrived, write to hello@embodiedphilosophy.com.</p>}
        </main>
      </div>
    </div>
  );
}
