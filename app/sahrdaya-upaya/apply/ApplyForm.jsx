'use client';

import { useEffect, useRef, useState } from 'react';
import { COHORT, PREREQS, STEPS, QUESTIONS, visible, missingIn, isEmail, answerText } from './questions';

// The 2027–28 application, in five steps (the layout follows the Acharya School prototype's /apply).
// Answers are kept in this browser as the applicant goes, so "Save and finish later" just means coming back.
const DRAFT_KEY = 'su-apply-draft-2027';

const COMMITMENTS = [
  'A daily Sahṛdaya Meditation practice, kept across the year',
  'The monthly weekend immersion: the Saturday SLBT Workshop and the Sunday Practicum (apprentices only)',
  'Ten one-to-ones with a mentor, usually Jacob, sometimes a guest mentor',
  'A written reflection each month, shared with the cohort',
  'Monthly articulation practice with a partner you arrange within the cohort',
  'The retreat practicum at the summer retreat, in person or online',
  'A final teaching project, offered live and recorded, and a written report',
];

const words = s => (String(s || '').trim().match(/\S+/g) || []).length;
const ago = t => { if (!t) return ''; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m === 1 ? '1 min ago' : m < 60 ? `${m} min ago` : 'earlier'; };

function Question({ q, form, set, bad, togglePrereq }) {
  const id = `f-${q.key}`;
  const head = (Tag = 'label') => (
    <>
      <Tag {...(Tag === 'label' ? { htmlFor: id } : {})}>{q.label}{q.req && <span className="req" aria-hidden="true"> *</span>}</Tag>
      {q.hint && <p className="hint">{q.hint}</p>}
    </>
  );
  const cls = `su-field${bad ? ' bad' : ''}`;

  if (q.type === 'radio') return (
    <fieldset className={cls}>
      {head('legend')}
      <div className="su-choices">
        {q.options.map(o => (
          <label key={o} className={form[q.key] === o ? 'on' : ''}>
            <input type="radio" name={q.key} value={o} checked={form[q.key] === o} onChange={() => set(q.key, o)} />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
  if (q.type === 'prereqs') return (
    <fieldset className={cls}>
      {head('legend')}
      <div className="su-choices">
        {PREREQS.map(v => (
          <label key={v} className={(form.prereqs || []).includes(v) ? 'on' : ''}>
            <input type="checkbox" checked={(form.prereqs || []).includes(v)} onChange={() => togglePrereq(v)} />
            <span>{v}</span>
          </label>
        ))}
      </div>
      <input className="su-other" type="text" placeholder="Or describe your equivalent experience" aria-label="Equivalent experience"
        value={form.prereqsOther || ''} onChange={e => set('prereqsOther', e.target.value, 'prereqs')} />
    </fieldset>
  );
  if (q.type === 'check') return (
    <div className={cls}>
      <label className="su-agree">
        <input type="checkbox" checked={form[q.key] === 'Yes'} onChange={e => set(q.key, e.target.checked ? 'Yes' : '')} />
        <span>{q.text}</span>
      </label>
    </div>
  );
  const long = q.type === 'long';
  const Tag = long ? 'textarea' : 'input';
  return (
    <div className={cls}>
      {head()}
      <Tag id={id} name={q.key} type={long ? undefined : (q.type || 'text')} rows={long ? (q.rows || 4) : undefined}
        autoComplete={q.auto} value={form[q.key] || ''} onChange={e => set(q.key, e.target.value)} />
      {q.words && <p className="su-count">{q.words} · {words(form[q.key])} so far</p>}
    </div>
  );
}

export default function ApplyForm() {
  const [form, setForm] = useState({ prereqs: [] });
  const [step, setStep] = useState(0);
  const [done, setDone] = useState([]);       // steps passed at least once
  const [missing, setMissing] = useState([]);
  const [savedAt, setSavedAt] = useState(0);
  const [, tick] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [state, setState] = useState('idle'); // idle | sending | sent
  const [error, setError] = useState('');
  const top = useRef(null);
  const loaded = useRef(false);

  // Restore a saved draft, and keep saving as they type
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (d?.form) { setForm({ prereqs: [], ...d.form }); setStep(d.step || 0); setDone(d.done || []); setSavedAt(d.at || 0); }
    } catch {}
    loaded.current = true;
    const t = setInterval(() => tick(n => n + 1), 30000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!loaded.current || state === 'sent') return;
    const at = Date.now();
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ form, step, done, at })); setSavedAt(at); } catch {}
  }, [form, step, done, state]);

  const set = (k, v, clear = k) => { setForm(f => ({ ...f, [k]: v })); setMissing(m => m.filter(x => x !== clear)); };
  const togglePrereq = v => { const p = form.prereqs || []; set('prereqs', p.includes(v) ? p.filter(x => x !== v) : [...p, v]); };
  const cur = STEPS[step];
  const qs = QUESTIONS.filter(q => q.step === cur.id && visible(q, form));

  function go(i) {
    setStep(i); setMissing([]); setError('');
    setTimeout(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  }
  function check(stepId) {
    const m = missingIn(stepId, form);
    if (stepId === 'you' && form.email && !isEmail(form.email)) m.push('email');
    return m;
  }
  function next() {
    const m = check(cur.id);
    if (m.length) { setMissing(m); setError('Please answer the questions marked below.'); return; }
    setDone(d => (d.includes(cur.id) ? d : [...d, cur.id]));
    go(step + 1);
  }
  // Jump from the step list: forwards only through steps that are complete
  function jump(i) {
    if (i <= step) return go(i);
    for (let s = step; s < i; s++) {
      const m = check(STEPS[s].id);
      if (m.length) { go(s); setMissing(m); setError('Please answer the questions marked below.'); return; }
    }
    go(i);
  }

  async function submit(e) {
    e.preventDefault();
    for (let s = 0; s < STEPS.length; s++) {
      const m = check(STEPS[s].id);
      if (m.length) { go(s); setMissing(m); setError('Please answer the questions marked below.'); return; }
    }
    if (!confirm) { setError('Please tick the box to confirm your application is accurate.'); return; }
    setError(''); setState('sending');
    try {
      const res = await fetch('/api/apply/sahrdaya-upaya', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) {
        const firstBad = STEPS.findIndex(s => QUESTIONS.some(q => q.step === s.id && (out.missing || []).includes(q.key)));
        if (firstBad >= 0) { go(firstBad); setMissing(out.missing); }
        throw new Error(out.error || 'Something went wrong. Please try again.');
      }
      try { localStorage.removeItem(DRAFT_KEY); } catch {}
      setState('sent');
      setTimeout(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    } catch (err) { setError(err.message); setState('idle'); }
  }

  if (state === 'sent') {
    const first = String(form.name || '').trim().split(/\s+/)[0];
    return (
      <div className="su-apply-done" ref={top} role="status">
        <span className="eyebrow">Application received · {COHORT}</span>
        <h2>Thank you{first ? `, ${first}` : ''}.</h2>
        <p>Your application is with Jacob. Applications are read as they arrive, and we&apos;ll write to you at <b>{form.email}</b> once yours has been reviewed.</p>
        <div className="su-next">
          <span className="k">What happens next</span>
          <ol className="su-apply-steps" style={{ marginTop: 0, width: '100%' }}>
            <li><b>We read your application</b>, and may ask for a short call.</li>
            <li><b>If you&apos;re offered a place</b>, we send a link to enroll in Sādhana School {COHORT} and Sahṛdaya Upāya together, with pay-over-time options.</li>
            <li><b>Nothing is paid</b> until you&apos;ve been accepted.</li>
          </ol>
          <p>In the meantime, every Saturday SLBT Workshop is open to you. <a href="/sahrdaya-upaya#immersions">See the immersions →</a></p>
        </div>
        <p className="hint" style={{ marginTop: 22 }}>Questions? Write to <a href="mailto:hello@embodiedphilosophy.com">hello@embodiedphilosophy.com</a>.</p>
      </div>
    );
  }

  return (
    <div className="su-stepper" ref={top}>
      <nav className="su-steps-nav" aria-label="Application steps">
        <span className="eyebrow">Application · {COHORT} cohort</span>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.id} className={i === step ? 'now' : done.includes(s.id) ? 'ok' : ''}>
              <button type="button" onClick={() => jump(i)} aria-current={i === step ? 'step' : undefined}>
                <span className="n">{done.includes(s.id) && i !== step ? '✓' : String(i + 1).padStart(2, '0')}</span>
                <span>{s.title}</span>
              </button>
            </li>
          ))}
        </ol>
        {savedAt > 0 && <p className="su-saved">Saved in this browser · {ago(savedAt)}</p>}
      </nav>

      <form className="su-form" onSubmit={step === STEPS.length - 1 ? submit : e => { e.preventDefault(); next(); }} noValidate>
        <input className="hp" type="checkbox" name="hp_trap" tabIndex={-1} aria-hidden="true"
          checked={!!form.hp_trap} onChange={e => set('hp_trap', e.target.checked)} />

        <div className="su-block">
          <div className="su-block-head">
            <span className="num">{step + 1} of {STEPS.length}</span>
            <div><h2>{cur.title}</h2><p>{cur.blurb}</p></div>
          </div>

          {cur.id === 'sample' && (
            <p className="su-small">Send us 10–15 minutes of a real class, guided meditation, talk or workshop. If you don&apos;t have one, skip this step: it won&apos;t count against you, and we may ask for one later.</p>
          )}
          {cur.id === 'review' && (
            <>
              <p className="su-small">Over the {COHORT} year, every apprentice is expected to keep:</p>
              <ul className="su-reqs">{COMMITMENTS.map(c => <li key={c}>{c}</li>)}</ul>
              <p className="su-small">The immersion weekends run monthly through the Sādhana School year, from October 2027, with the retreat practicum the following summer. Dates are published before offers go out.</p>
            </>
          )}

          {qs.map(q => (
            <div key={q.key}>
              {q.key === 'payment' && (
                <p className="su-small" style={{ marginBottom: 14 }}><b>Tuition.</b> Sahṛdaya Upāya is taken alongside the Sādhana School year. For 2026–27 it was $1,300 on top of the $1,797 year; {COHORT} tuition is confirmed with your offer, and nothing is paid until you&apos;re accepted. A small number of scholarships and Work Study places are available.</p>
              )}
              <Question q={q} form={form} set={set} bad={missing.includes(q.key)} togglePrereq={togglePrereq} />
            </div>
          ))}
        </div>

        {cur.id === 'review' && (
          <div className="su-block su-review">
            <div className="su-block-head"><span className="num">✓</span><div><h2>Your answers</h2><p>Check them over before you send.</p></div></div>
            {STEPS.slice(0, -1).map((s, i) => (
              <div key={s.id} className="su-review-step">
                <div className="su-review-head"><h3>{s.title}</h3><button type="button" className="su-link" onClick={() => go(i)}>Edit</button></div>
                <dl>
                  {QUESTIONS.filter(q => q.step === s.id && visible(q, form)).map(q => {
                    const a = answerText(q, form);
                    return (
                      <div key={q.key}>
                        <dt>{q.type === 'prereqs' ? 'Prerequisites' : q.label}</dt>
                        <dd className={a ? '' : 'none'}>{a ? (a.length > 220 ? `${a.slice(0, 220)}…` : a) : 'Not provided'}</dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            ))}
            <label className="su-agree">
              <input type="checkbox" checked={confirm} onChange={e => { setConfirm(e.target.checked); setError(''); }} />
              <span>I confirm that this application is accurate.</span>
            </label>
          </div>
        )}

        {error && <p className="su-err" role="alert">{error}</p>}
        <div className="su-step-btns">
          {step > 0 && <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)}>Back</button>}
          <span className="su-later">Your answers save as you go. Come back to this page on this device to finish later.</span>
          {step < STEPS.length - 1
            ? <button className="btn btn-primary" type="submit">Continue to {STEPS[step + 1].title.toLowerCase()} →</button>
            : <button className="btn btn-primary" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Submit application'}</button>}
        </div>
      </form>
    </div>
  );
}
