import { Fragment } from 'react';
import { photoKey } from '@/lib/content';
import { minutesOf } from '@/lib/lp/sessionsof';
import { Rich, paras } from './SeasonPage';
import EmailFirstCheckout from '@/components/EmailFirstCheckout';
import { PayButton, PayDialog } from '@/components/MedresPay';

// The symposium landing page layout (first made for Meditation Resolution 2027): days that each pair a meditation and a
// lecture, the idea panel, teachers, the source texts, a quotation, pay-what-you-can tiers, where next, questions and a close,
// in the MR27 palette. Drawn from content: the page's own defaults with anything written in Ops over them (lib/lp/content.js).
// Meditation Resolution (app/lp/meditation-resolution) and any pay-what-you-can page made in Ops (app/lp/[slug]) use it.
const initials = n => n.replace(/^Dr\.?\s+/, '').split(/\s+/).map(w => w[0]).slice(0, 2).join('');
// Photos already on ep-media, used if neither the page nor the Teachers tab has one.
const PHOTOS = { 'floss harry': 'https://nustrh8agxtgmkrb.public.blob.vercel-storage.com/teachers/floss-harry.jpg' };

function Rings() {
  return (
    <svg className="mr-target" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="40" /><circle cx="60" cy="60" r="24" />
      <circle className="dot" cx="60" cy="60" r="9" />
    </svg>
  );
}

const list = x => Array.isArray(x) ? x : [];
const tierAmount = p => { const n = Number(String(p || '').replace(/[^0-9.]/g, '')); return /\d/.test(String(p || '')) && Number.isFinite(n) ? n : null; };

// The program's sessions (Ops: "Meditation: …" and "Lecture: …" on each day) over the page's own words: by day, in date order
export function withSessions(days, rows) {
  days = Array.isArray(days) ? days : [];
  const ses = (rows || []).filter(r => !r.whole && /^(meditation|lecture)\s*:/i.test(r.title));
  if (!ses.length) return days;
  const dates = [...new Set(ses.map(r => r.date))].sort();
  return days.map((d, i) => {
    const mine = ses.filter(r => r.date === dates[i]), med = mine.find(r => /^meditation/i.test(r.title)), lec = mine.find(r => /^lecture/i.test(r.title));
    const strip = t => t.replace(/^(meditation|lecture)\s*:\s*/i, '');
    return { ...d,
      ...(med ? { med_title: strip(med.title) || d.med_title, med_text: med.summary || d.med_text, med_time: med.time, med_teachers: med.teachers } : {}),
      ...(lec ? { lecture_title: strip(lec.title) || d.lecture_title, lecture_text: lec.summary || d.lecture_text, lecture_time: lec.time || d.lecture_time, lecture_teachers: lec.teachers } : {}) };
  });
}

// c: content (see app/lp/meditation-resolution/content.js); site: getSite() (teacher photos); checkout: the main link.
// pay: when sold through our own Stripe checkout (lib/purchases/stripecourse.js EVENTS), { slug, addons }: every "save your place" button
// and every tier opens one popup (components/MedresPay.js) for the amount and the email; Stripe's checkout then offers the add-ons.
export default function SymposiumPage({ c, site = {}, checkout = '', pay = null }) {
  const h = c.hero || {}, intro = c.intro || {}, days = c.days || {}, limbs = c.limbs || {}, te = c.teachers || {}, src = c.source || {}, q = c.quote || {}, join = c.join || {}, next = c.next || {}, faq = c.faq || {}, end = c.closing || {};
  const medTime = c.times?.meditation || '', lecTime = d => d.lecture_time || c.times?.lecture || '';
  const lecFirst = d => minutesOf(lecTime(d)) < minutesOf(d.med_time || medTime);
  const cta = (cls, label) => pay ? <PayButton className={cls}>{label}</PayButton>
    : <EmailFirstCheckout className={cls} href={checkout} title="Where should we send your place?" text="Your Zoom links and the schedule go to this address. Next you’ll choose your amount on our secure checkout.">{label}</EmailFirstCheckout>;
  return (
    <div className="mr">
      <style>{CSS}</style>
      {pay && <PayDialog slug={pay.slug} tiers={list(c.join?.tiers).filter(t => t?.name)} addons={pay.addons || []} />}

      <section className="mr-sec mr-indigo mr-hero"><div className="wrap mr-split">
        <div>
          {h.label && <span className="mr-label">{h.label}</span>}
          <h1>{h.title}</h1>
          {h.subtitle && <p className="mr-sub">{h.subtitle}</p>}
          {h.lede && <p className="mr-lede"><Rich text={h.lede} /></p>}
          {list(h.facts).length > 0 && <ul className="mr-facts">{list(h.facts).filter(Boolean).map(f => <li key={f}>{f}</li>)}</ul>}
          <div className="mr-btns">
            {h.cta_label && cta('mr-btn mr-btn-gold', h.cta_label)}
            {h.cta2_label && <a className="mr-btn mr-btn-line" href={h.cta2_href || '#days'}>{h.cta2_label}</a>}
          </div>
        </div>
        {h.image && <img className="mr-art mr-hero-art" src={h.image} alt={h.image_alt || ''} />}
      </div></section>

      {(intro.heading || intro.body) && <section className="mr-sec mr-orange"><div className="wrap mr-split mr-split-rev">
        {intro.image && <img className="mr-art" src={intro.image} alt={intro.image_alt || ''} />}
        <div>
          {intro.heading && <h2 className="mr-big">{intro.heading}</h2>}
          {paras(intro.body).map((p, i) => <p key={i}><Rich text={p} /></p>)}
        </div>
      </div></section>}

      {list(days.list).length > 0 && <section className="mr-sec mr-cream" id="days"><div className="wrap">
        {days.label && <span className="mr-label mr-label-ink">{days.label}</span>}
        {days.heading && <h2 className="mr-h2">{days.heading}</h2>}
        <ol className="mr-days">
          {list(days.list).map((d, i) => (
            <li key={`${d.n}-${i}`} className={`mr-day${d.text === 'light' ? ' mr-day-light' : ''}`} style={d.color ? { background: d.color } : undefined}>
              <div className="mr-day-art">{d.image && <img src={d.image} alt="" />}<span className="mr-day-n">{d.n || i + 1}</span></div>
              <div className="mr-day-body">
                <p className="mr-day-when">{d.date}{d.limb && <> · <i>{d.limb}</i></>}</p>
                <div className="mr-day-cols">
                  {/* The earlier session of the day comes first (Dec 18 2026: on Jan 1 the lecture is at 9am and the meditation at 2pm) */}
                  {(cols => (lecFirst(d) ? [cols[1], cols[0]] : cols))([['med', (<div>
                    <p className="mr-tag">{(d.med_time || medTime) ? <>Meditation · {d.med_time || medTime}</> : 'Meditation'}{d.med_teachers ? <> · with {d.med_teachers}</> : null}</p>
                    <h3>{d.med_title}</h3>
                    {d.sutra && <p className="mr-skt">{d.sutra} <span>{d.ref}</span></p>}
                    {d.med_text && <p><Rich text={d.med_text} /></p>}
                  </div>)], ['lec', (<div>
                    <p className="mr-tag">{d.tradition && lecTime(d) ? <>Lecture · {d.tradition} · {lecTime(d)}</> : d.tradition ? <>Lecture · {d.tradition}</> : lecTime(d) ? <>Lecture · {lecTime(d)}</> : 'Lecture'}{d.lecture_teachers ? <> · with {d.lecture_teachers}</> : null}</p>
                    <h3>{d.lecture_title}</h3>
                    {d.lecture_text && <p><Rich text={d.lecture_text} /></p>}
                  </div>)]])
                    .map(([k, el]) => <Fragment key={k}>{el}</Fragment>)}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div></section>}

      {(limbs.heading || limbs.body) && <section className="mr-sec mr-paper"><div className="wrap mr-split mr-split-rev">
        <figure className="mr-limbs">
          {limbs.image && <img className="mr-art" src={limbs.image} alt={limbs.image_alt || ''} />}
          {list(limbs.captions).length > 0 && <figcaption>{list(limbs.captions).map(x => <span key={x.term}><b>{x.term}</b>{x.meaning}</span>)}</figcaption>}
        </figure>
        <div>
          {limbs.heading && <h2 className="mr-big mr-ink">{limbs.heading}</h2>}
          {paras(limbs.body).map((p, i) => <p key={i}><Rich text={p} /></p>)}
        </div>
      </div></section>}

      {list(te.list).length > 0 && <section className="mr-sec mr-plum" id="teachers"><div className="wrap">
        <div className="mr-head-art">
          <div>
            {te.label && <span className="mr-label">{te.label}</span>}
            {te.heading && <h2 className="mr-h2">{te.heading}</h2>}
            {te.intro && <p className="mr-intro"><Rich text={te.intro} /></p>}
          </div>
          {te.image && <img className="mr-art mr-corner" src={te.image} alt="" />}
        </div>
        <div className="mr-teachers">
          {list(te.list).filter(t => t?.name).map(t => {
            const photo = t.photo || site.photos?.[photoKey(t.name)] || PHOTOS[photoKey(t.name)];
            return (
              <article key={t.name} className="mr-teacher">
                {photo ? <img src={photo} alt={t.name} /> : <span className="mr-initials" aria-hidden="true">{initials(t.name)}</span>}
                <h3>{t.name}</h3>
                {t.role && <p className="mr-role">{t.role}</p>}
                {t.bio && <p><Rich text={t.bio} /></p>}
              </article>
            );
          })}
        </div>
      </div></section>}

      {list(src.list).length > 0 && <section className="mr-sec mr-cream"><div className="wrap mr-sutra-wrap">
        <div>
          {src.label && <span className="mr-label mr-label-ink">{src.label}</span>}
          {src.heading && <h2 className="mr-h2">{src.heading}</h2>}
          <ol className="mr-sutras">
            {list(src.list).map(x => (
              <li key={`${x.ref}-${x.sanskrit}`}><span>YS {x.ref}</span><p className="mr-skt">{x.sanskrit}</p><p>{x.english}</p></li>
            ))}
          </ol>
          {src.note && <p className="mr-fine">{src.note}</p>}
        </div>
        {src.image && <img className="mr-art mr-tree" src={src.image} alt={src.image_alt || ''} />}
      </div></section>}

      {q.text && <section className="mr-sec mr-indigo mr-quote-sec"><div className="wrap">
        <Rings />
        <blockquote className="mr-quote">{q.text}{q.cite && <cite>{q.cite}</cite>}</blockquote>
      </div></section>}

      {list(join.tiers).length > 0 && <section className="mr-sec mr-pink" id="join"><div className="wrap">
        {join.label && <span className="mr-label mr-label-ink">{join.label}</span>}
        {join.heading && <h2 className="mr-h2">{join.heading}</h2>}
        {join.intro && <p className="mr-intro"><Rich text={join.intro} /></p>}
        <div className="mr-tiers">
          {list(join.tiers).filter(t => t?.name).map(t => (
            pay ? <PayButton key={t.name} amount={tierAmount(t.price) ?? 'other'} className={`mr-tier mrp-tier${t.suggested ? ' on' : ''}`}>
              {t.suggested && <span className="mr-label mr-badge">Suggested</span>}
              <h3>{t.name}</h3><div className="amt">{t.price}</div><p>{t.text}</p>
            </PayButton> : <article key={t.name} className={`mr-tier${t.suggested ? ' on' : ''}`}>
              {t.suggested && <span className="mr-label mr-badge">Suggested</span>}
              <h3>{t.name}</h3><div className="amt">{t.price}</div><p>{t.text}</p>
            </article>
          ))}
        </div>
        <div className="mr-center">
          {join.cta_label && cta('mr-btn mr-btn-indigo', join.cta_label)}
          {join.note && <p><Rich text={join.note} /></p>}
        </div>
      </div></section>}

      {list(next.list).length > 0 && <section className="mr-sec mr-blue"><div className="wrap">
        {next.label && <span className="mr-label mr-label-ink">{next.label}</span>}
        {next.heading && <h2 className="mr-h2">{next.heading}</h2>}
        <div className="mr-next">
          {list(next.list).filter(x => x?.title).map(x => (
            <a key={x.title} href={x.href || '#'} className="mr-next-card"><h3>{x.title}</h3><p>{x.text}</p><span>Learn more →</span></a>
          ))}
        </div>
      </div></section>}

      {list(faq.items).length > 0 && <section className="mr-sec mr-paper"><div className="wrap mr-faq">
        {faq.heading && <h2 className="mr-h2">{faq.heading}</h2>}
        {list(faq.items).filter(x => x?.q).map(x => <details key={x.q}><summary>{x.q}</summary><p><Rich text={x.a} /></p></details>)}
      </div></section>}

      {(end.heading || end.cta_label) && <section className="mr-sec mr-black mr-close"><div className="wrap">
        <Rings />
        {end.sanskrit && <p className="mr-skt">{end.sanskrit}</p>}
        {end.heading && <h2>{end.heading}</h2>}
        {end.cta_label && cta('mr-btn mr-btn-gold', end.cta_label)}
      </div></section>}
    </div>
  );
}


// Palette sampled from the MR27 campaign images.
const CSS = `
/* the email step before checkout (components/EmailFirstCheckout.js), as on the course pages */
.efc{position:fixed;inset:0;margin:auto;height:fit-content;border:none;padding:0;background:transparent;max-width:min(440px,calc(100vw - 32px));width:100%}
.efc::backdrop{background:rgba(30,26,20,.55)}
.efc-box{position:relative;background:var(--ivory);border:1px solid var(--line);border-radius:6px;padding:28px 26px 22px;display:flex;flex-direction:column;gap:12px;color:var(--ink)}
.efc-box h3{font-size:26px;margin:0 28px 0 0}
.efc-box p{margin:0;color:var(--ink-soft);font-size:15px}
.efc-label{font-size:14px;font-weight:600;margin-top:4px}
.efc-box input{font:inherit;font-size:16px;padding:12px 14px;border:1px solid var(--line);border-radius:4px;background:#fff;color:var(--ink)}
.efc-box input:focus{outline:2px solid var(--pine);outline-offset:1px}
.efc-box .btn{width:100%;justify-content:center;margin-top:4px}
.efc-err{color:var(--terra-deep)!important;font-size:14px!important}
.efc-small{font-size:13px!important;text-align:center}
.efc-x{position:absolute;top:10px;right:12px;border:none;background:none;font-size:26px;line-height:1;color:var(--ink-soft);cursor:pointer;padding:4px 8px}

.mr{--indigo:#2A234F;--pink:#E790BB;--peach:#EFB399;--sky:#93BADB;--black:#16151B;--orange:#E8603A;--teal:#78B5B0;--cream:#F2ECE0;--paper:#F8F5EE;--plum:#582550;--gold:#D9A93A;--ivory:#FBF8F1;--ink:var(--indigo);color:var(--ink);background:var(--paper)}
.mr p{line-height:1.6}
.mr i{font-style:italic}
.mr a{color:inherit}
.mr-sec{padding:104px 0}
.mr-indigo{background:var(--indigo);color:var(--ivory)}.mr-orange{background:var(--orange);color:var(--ivory)}
.mr-cream{background:var(--cream)}.mr-paper{background:var(--paper)}.mr-plum{background:var(--plum);color:var(--ivory)}
.mr-pink{background:var(--pink)}.mr-blue{background:var(--sky)}.mr-black{background:var(--black);color:var(--ivory)}

/* type: italic serif display, small sans labels */
.mr h1,.mr-h2,.mr-big,.mr h3,.mr-sub,.mr-quote,.mr-close h2{font-family:var(--font-serif),serif;font-style:italic;font-weight:500;letter-spacing:-.3px}
.mr h1{font-size:clamp(54px,7.4vw,104px);line-height:.95;margin:22px 0 0;color:var(--ivory)}
.mr-sub{font-size:clamp(22px,2.4vw,30px);color:var(--gold);margin:16px 0 0}
.mr-h2{font-size:clamp(36px,4.4vw,58px);line-height:1.02;margin:14px 0 26px;color:inherit}
.mr .mr-big{font-size:clamp(38px,4.6vw,62px);line-height:1.02;margin:0 0 26px;color:inherit}
.mr-ink{color:var(--indigo)}
.mr-label{display:inline-block;background:var(--gold);color:var(--black);font-family:var(--font-sans),sans-serif;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;padding:6px 10px}
.mr-label-ink{background:var(--indigo);color:var(--ivory)}
.mr-intro{max-width:640px;font-size:17.5px;margin:-6px 0 40px;opacity:.9}
.mr-lede{max-width:540px;font-size:18.5px;color:rgba(251,248,241,.85);margin:26px 0 0}
.mr-facts{list-style:none;padding:0;margin:24px 0 0;display:flex;flex-wrap:wrap;gap:8px}
.mr-facts li{border:1px solid rgba(251,248,241,.35);font-size:13px;padding:7px 12px;color:rgba(251,248,241,.9)}

/* collage pieces: white torn-paper edge, soft shadow */
.mr-art{display:block;width:100%;height:auto}
.mr-split{display:grid;grid-template-columns:1.05fr .95fr;gap:72px;align-items:center}
.mr-split-rev{grid-template-columns:.9fr 1.1fr}
.mr-orange p,.mr-paper .mr-split p{font-size:17.5px;margin:0 0 16px}
.mr-orange p{color:rgba(251,248,241,.95)}
.mr-paper .mr-split a{text-decoration:underline;text-underline-offset:3px}

/* buttons */
.mr-btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:34px}
.mr-btn{display:inline-block;padding:16px 28px;font-weight:700;font-size:15px;text-decoration:none;border:1.5px solid transparent;transition:transform .2s,filter .2s}
.mr-btn:hover{transform:translateY(-2px);filter:brightness(1.06)}
.mr-btn-gold{background:var(--gold);color:var(--black)!important}
.mr-btn-line{border-color:rgba(251,248,241,.6);color:var(--ivory)!important}
.mr-btn-indigo{background:var(--indigo);color:var(--ivory)!important}

/* days: one coloured panel per day, with its collage */
.mr-days{list-style:none;padding:0;margin:0;display:grid;gap:22px}
.mr-day{display:grid;grid-template-columns:300px 1fr;color:var(--indigo);box-shadow:0 1px 0 rgba(0,0,0,.04)}
.mr-day-light{color:var(--ivory)}
.mr-day-art{position:relative}
.mr-day-art img{display:block;width:100%;height:100%;object-fit:cover}
.mr-day-n{position:absolute;left:18px;bottom:6px;font-family:var(--font-serif),serif;font-style:italic;font-size:88px;line-height:1;color:var(--ivory);text-shadow:0 2px 14px rgba(0,0,0,.25)}
.mr-day-body{padding:34px 38px}
.mr-day-when{font-size:12px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;margin:0 0 14px}
.mr-day-when i{font-family:var(--font-serif),serif;font-size:20px;letter-spacing:0;text-transform:none;font-weight:500}
.mr-day-cols{display:grid;grid-template-columns:1fr 1fr;gap:34px}
.mr-day-cols>div+div{border-left:1px solid currentColor;padding-left:34px;border-color:rgba(42,35,79,.25)}
.mr-day-light .mr-day-cols>div+div{border-color:rgba(251,248,241,.25)}
.mr-tag{font-size:10.5px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 8px;opacity:.75}
.mr-day h3{font-size:28px;line-height:1.08;margin:0 0 8px}
.mr-day-cols p:last-child{font-size:15px;margin:0;opacity:.88}
.mr-skt{font-family:var(--font-serif),serif;font-style:italic;font-size:18px;line-height:1.35!important;margin:0 0 10px}
.mr-skt span{font-family:var(--font-sans),sans-serif;font-style:normal;font-size:10.5px;letter-spacing:1.6px;text-transform:uppercase;opacity:.65;margin-left:4px}
.mr-day-light .mr-skt{color:var(--gold)}

/* three limbs */
.mr-limbs{margin:0}
.mr-limbs figcaption{display:grid;grid-template-columns:repeat(3,1fr);margin-top:-6px;padding:0 6%;text-align:left}
.mr-limbs figcaption span{font-size:12px;color:#6D6488}
.mr-limbs figcaption b{display:block;font-family:var(--font-serif),serif;font-size:20px;font-weight:600;color:var(--indigo)}

/* teachers */
.mr-head-art{display:grid;grid-template-columns:1fr 260px;gap:40px;align-items:center}
.mr-corner{width:260px;margin-top:-40px}
.mr-teachers{display:grid;grid-template-columns:repeat(5,1fr);gap:28px;margin-top:10px}
.mr-teacher img,.mr-initials{display:flex;align-items:center;justify-content:center;width:128px;height:128px;border-radius:50%;object-fit:cover;border:5px solid var(--ivory);box-shadow:0 6px 18px rgba(0,0,0,.28)}
.mr-initials{background:radial-gradient(circle at 35% 30%,#F0C766,var(--gold) 55%,#B9862A);font-family:var(--font-serif),serif;font-style:italic;font-size:44px;color:var(--plum)}
.mr-teacher h3{font-size:26px;line-height:1.1;margin:22px 0 6px;color:var(--ivory)}
.mr .mr-role{font-size:10.5px;letter-spacing:1.8px;text-transform:uppercase;font-weight:700;color:var(--gold);margin:0 0 10px;line-height:1.5}
.mr-teacher p:last-child{font-size:14.5px;color:rgba(251,248,241,.8);margin:0}

/* sūtras */
.mr-sutra-wrap{display:grid;grid-template-columns:1fr 330px;gap:56px;align-items:start}
.mr-tree{position:sticky;top:110px}
.mr-sutras{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.mr-sutras li{background:var(--ivory);padding:22px 22px 20px;box-shadow:0 1px 0 rgba(42,35,79,.08)}
.mr-sutras span{font-size:10.5px;letter-spacing:2px;font-weight:700;color:var(--orange)}
.mr-sutras .mr-skt{font-size:20px;margin:8px 0 6px;color:var(--plum)}
.mr-sutras p:last-child{font-size:15px;margin:0;color:#4B4469}
.mr-fine{font-size:13px;color:#6D6488;margin:14px 0 0}

/* quote */
.mr-quote-sec{text-align:center;padding:96px 0}
.mr-target{width:110px;height:110px;margin:0 auto 26px;display:block}
.mr-target circle{fill:none;stroke:rgba(251,248,241,.55);stroke-width:1}
.mr-target circle.dot{fill:var(--gold);stroke:var(--ivory);stroke-width:3}
.mr-quote{max-width:820px;margin:0 auto;font-size:clamp(26px,3.2vw,40px);line-height:1.18;color:var(--ivory)}
.mr-quote cite{display:block;margin-top:18px;font-family:var(--font-sans),sans-serif;font-style:normal;font-size:11px;letter-spacing:2.4px;text-transform:uppercase;color:var(--gold)}

/* pay what you can */
.mr-tiers{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.mr-tier{position:relative;background:var(--ivory);padding:30px 24px 26px}
.mr-tier h3{font-size:25px;margin:0;line-height:1.1}
.mr-tier .amt{font-family:var(--font-serif),serif;font-size:56px;font-weight:600;line-height:1;margin:14px 0 12px;color:var(--plum)}
.mr-tier p{font-size:15px;margin:0;color:#4B4469}
.mr-tier.on{background:var(--indigo);color:var(--ivory)}
.mr-tier.on .amt{color:var(--gold)}.mr-tier.on p{color:rgba(251,248,241,.85)}
.mr-badge{position:absolute;top:-12px;left:22px}
.mr-center{text-align:center;margin-top:42px}
/* our own checkout: the popup (components/MedresPay.js) */
button.mrp-tier{font:inherit;color:inherit;text-align:left;border:0;cursor:pointer;outline:2px solid transparent;transition:outline-color .15s,transform .15s}
button.mrp-tier:hover{outline-color:var(--indigo);transform:translateY(-2px)}
.mrp-dlg{position:fixed;inset:0;margin:auto;height:fit-content;max-height:calc(100vh - 32px);overflow:auto;border:none;padding:0;background:transparent;max-width:min(620px,calc(100vw - 24px));width:100%;color:var(--indigo)}
.mrp-dlg::backdrop{background:rgba(22,21,27,.62)}
.mrp-box{position:relative;background:var(--paper);padding:30px 28px 24px;display:flex;flex-direction:column;gap:14px;border-top:6px solid var(--pink)}
.mrp-box>.mr-label{align-self:flex-start}
.mrp-amt span{font-size:1em}
.mrp-box h2{font-family:var(--font-serif),serif;font-size:38px;line-height:1.05;margin:0;font-weight:600}
.mrp-x{position:absolute;top:10px;right:14px;background:none;border:0;font-size:30px;line-height:1;color:var(--indigo);cursor:pointer;padding:4px 8px}
.mrp-amts{border:0;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.mrp-amts legend{font-weight:600;margin-bottom:8px;padding:0}
.mrp-chip{display:flex;flex-direction:column;gap:2px;background:var(--ivory);border:2px solid transparent;padding:12px 14px;cursor:pointer}
.mrp-chip input[type=radio]{position:absolute;opacity:0;pointer-events:none}
.mrp-chip b{font-family:var(--font-serif),serif;font-size:30px;line-height:1;color:var(--plum)}
.mrp-chip span{font-size:13px;color:#4B4469}
.mrp-chip.on{border-color:var(--indigo);background:#fff}
.mrp-chip:focus-within{outline:2px solid var(--gold)}
.mrp-chip-other{grid-column:1 / -1}
.mrp-amt{display:flex;align-items:baseline;gap:4px}
.mrp-amt input{width:120px;font:inherit;color:inherit;background:transparent;border:0;border-bottom:2px solid currentColor;outline:none;padding:0}
.mrp-email{display:flex;flex-direction:column;gap:6px;font-weight:600}
.mrp-email input{font:inherit;font-weight:400;font-size:17px;padding:12px 14px;border:2px solid var(--indigo);background:#fff;color:var(--indigo)}
.mrp-email small{font-weight:400;font-size:13px}
.mrp-adds{border:0;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}
.mrp-adds legend{font-family:var(--font-serif),serif;font-size:24px;font-weight:600;line-height:1.1;margin-bottom:10px;padding:0;display:flex;flex-direction:column;gap:8px}
.mrp-adds-tag{align-self:flex-start;font-family:var(--font-sans),sans-serif;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;background:var(--pink);color:var(--black);padding:5px 9px}
.mrp-add{position:relative;display:grid;grid-template-columns:34px 1fr auto;gap:14px;align-items:center;background:var(--ivory);border:2px solid rgba(42,35,79,.22);padding:14px 16px;cursor:pointer;transition:border-color .15s,background .15s,transform .15s}
.mrp-add:hover{border-color:var(--indigo);transform:translateY(-1px)}
.mrp-add input{position:absolute;opacity:0;pointer-events:none}
.mrp-add:focus-within{outline:2px solid var(--gold);outline-offset:2px}
.mrp-add-box{width:34px;height:34px;display:grid;place-items:center;border:2px solid var(--indigo);font-size:20px;font-weight:700;line-height:1;color:var(--indigo);background:#fff}
.mrp-add-body{display:flex;flex-direction:column;gap:3px}
.mrp-add-body b{font-size:17px;line-height:1.2}
.mrp-add-body small{font-size:13px;line-height:1.35;color:#4B4469}
.mrp-add-price{display:flex;flex-direction:column;align-items:flex-end;gap:2px;text-align:right}
.mrp-add-price b{font-family:var(--font-serif),serif;font-size:28px;line-height:1;color:var(--plum)}
.mrp-add-price s{font-size:13px;color:#7A7393}
.mrp-add-price em{font-style:normal;font-size:11px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;background:var(--gold);color:var(--black);padding:3px 6px;margin-top:3px}
.mrp-add.on{border-color:var(--indigo);background:#fff;box-shadow:inset 6px 0 0 var(--pink)}
.mrp-add.on .mrp-add-box{background:var(--indigo);color:var(--ivory)}
.mrp-sum{margin:0;display:flex;justify-content:space-between;align-items:baseline;gap:14px;background:var(--cream);padding:12px 14px;font-size:13.5px}
.mrp-sum b{font-family:var(--font-serif),serif;font-size:26px;color:var(--plum);white-space:nowrap}
.mrp-err{margin:0;font-weight:600;color:var(--plum)}
.mrp-go{align-self:stretch;justify-content:center}.mrp-go[disabled]{opacity:.7;cursor:wait}
.mrp-fine{margin:0;font-size:12.5px;text-align:center;color:#4B4469}
@media (max-width:520px){.mrp-amts{grid-template-columns:1fr}.mrp-box{padding:26px 18px 20px}.mrp-add{grid-template-columns:28px 1fr;gap:10px 12px}.mrp-add-box{width:28px;height:28px;font-size:17px}.mrp-add-price{grid-column:2;flex-direction:row;align-items:baseline;gap:8px}}
.mr-center p{font-size:14px;margin:14px 0 0}

/* next */
.mr-next{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.mr-next-card{display:block;background:var(--ivory);padding:32px 28px;text-decoration:none;transition:transform .2s}
.mr-next-card:hover{transform:translateY(-3px)}
.mr-next-card h3{font-size:30px;margin:0 0 10px}
.mr-next-card p{font-size:15px;color:#4B4469;margin:0 0 16px}
.mr-next-card span{font-size:12px;letter-spacing:1.5px;text-transform:uppercase;font-weight:700;color:var(--orange)}

/* faq */
.mr-faq{max-width:820px}
.mr-faq details{border-bottom:1px solid rgba(42,35,79,.18);padding:20px 0}
.mr-faq summary{font-size:19px;font-weight:600;cursor:pointer}
.mr-faq details p{margin:12px 0 0;font-size:16px;color:#4B4469}

/* close */
.mr-close{text-align:center;padding:130px 0}
.mr-close .mr-skt{color:var(--gold);font-size:22px}
.mr-close h2{font-size:clamp(40px,5.6vw,76px);line-height:1;margin:8px 0 38px;color:var(--ivory)}
.mr-close .mr-target circle.dot{fill:var(--orange)}

@media(max-width:980px){
  .mr-split,.mr-split-rev,.mr-sutra-wrap{grid-template-columns:1fr;gap:44px}
  .mr-hero-art{max-width:460px}
  .mr-tree{position:static;max-width:320px}
  .mr-day{grid-template-columns:220px 1fr}
  .mr-day-cols{grid-template-columns:1fr;gap:22px}.mr-day-cols>div+div{border-left:0;padding-left:0;border-top:1px solid;padding-top:22px}
  .mr-teachers{grid-template-columns:repeat(3,1fr)}.mr-tiers{grid-template-columns:1fr 1fr}.mr-next{grid-template-columns:1fr}
  .mr-head-art{grid-template-columns:1fr 180px}.mr-corner{width:180px}
}
@media(max-width:720px){
  .mr-sec{padding:72px 0}
  .mr-day{grid-template-columns:1fr}.mr-day-art{height:260px}.mr-day-body{padding:26px 22px}
  .mr-head-art{grid-template-columns:1fr}.mr-corner{display:none}
  .mr-teachers{grid-template-columns:1fr 1fr;gap:32px 18px}.mr-teacher img,.mr-initials{width:100px;height:100px}
  .mr-sutras,.mr-tiers{grid-template-columns:1fr}
  .mr-btn{width:100%;text-align:center}
}
`;
