import '@/components/opensessions/os.css';
import { withStatus, longDate, shortDate, href } from '@/components/opensessions/data';
import { Fonts, Strip, Leaf, Chip, BreathLine, Padlock } from '@/components/opensessions/parts';
import InterestForm from '@/components/opensessions/InterestForm';

export const revalidate = 300;
export const metadata = {
  title: 'Sahṛdaya Upāya | Embodied Philosophy',
  description:
    'A 100-hour apprenticeship in Sahṛdaya Meditation and Subtle Liberation-Based Teaching, held alongside the Sādhana School year. The 2026–27 cohort is under way; applications for 2027–28 are open.',
  openGraph: { images: ['/woman-music.webp'] },
};

const JACOB = 'https://nustrh8agxtgmkrb.public.blob.vercel-storage.com/teachers/jacob-kyle.jpg';

const LIMBS = [
  ['Tapas', 'Deep practice', 'the heat of daily sādhana', 'A personal Sahṛdaya practice every day, sustained across the year. The pedagogy can’t be transmitted by anyone who isn’t practicing.'],
  ['Svādhyāya', 'Textual study', 'reading the sources closely', 'Root texts of the Pratyabhijñā and Śākta traditions, read alongside historical scholarship and articulated in group sessions.'],
  ['Īśvara-praṇidhāna', 'Inquiry into reality', 'turning toward what is', 'Philosophical reflection on what teaching is for, who is teaching, and what a student is being formed into.'],
];
const COMMIT = [
  ['Every day', 'Daily practice', 'A personal Sahṛdaya sādhana, sustained across the year.'],
  ['Ongoing', 'Study', 'Assigned readings, integrated and articulated in group sessions.'],
  ['Monthly', 'Reflection', 'A written post on what is ripening in your practice and your teaching.'],
  ['Between immersions', 'Peer practicum', 'Partnered and small-group languaging practice.'],
  ['Summer', 'Retreat practicum', 'Teach workshops at the Sādhana School summer retreat, in person or online.'],
  ['July', 'Final projects', 'A 60-minute specialized talk; a three-session offering to a real group, which certifies you to teach Sahṛdaya Meditation; and a final report on lineage, positionality and your application of SLBT.'],
];
const SEASONS = [
  ['Fall 2026', 'The Heart of Recognition', 'Kṣemarāja’s Pratyabhijñāhṛdaya.'],
  ['Winter 2027', 'The Many Faces of Kālī', 'The fierce wisdom teachings on the Goddess Kālī.'],
  ['Spring 2027', 'Poetry as Philosophy', 'Utpaladeva’s Śivastotrāvalī, the “Garland of Hymns.”'],
  ['Summer 2027', 'Being With the Heart', 'The Sahṛdaya summer immersion.', '/lp/being-with-the-heart'],
];
const QUOTES = [
  ['What I feel now is an immense joy, a sense of wonder, that I can be a part of this awesome sādhana group from my home in a small African country called Malawi.', 'Katherine'],
  ['You have created an incredible space, filled with so much authenticity. I loved the mixture between the intense practices and the rich theoretical knowledge.', 'Jonah'],
  ['Your deep knowledge, dedication and commitment to the path is what is needed for such precious information.', 'Serena'],
];
const FAQ = [
  ['Can I join this year?', 'The 2026–27 cohort began in October and is full. Every Saturday SLBT Workshop is still open to everyone, live or on demand. Applications for the 2027–28 cohort are open now.'],
  ['Do I need to be enrolled in Sādhana School?', 'Yes. The Sādhana School process of study and practice is foundational to the apprenticeship, so every apprentice is also a year-long Sādhana School student.'],
  ['Do I need teaching experience?', 'In most cases. We look for past experience in teaching, training, coaching or facilitation, though some applicants are accepted on the strength of their interest and background. Without it, you’re very welcome in Sādhana School, including the SLBT Workshop half of every immersion.'],
  ['What did it cost in 2026–27?', '$1,300 on top of the $1,797 Sādhana School year, with pay-over-time options at checkout. Tuition for 2027–28 is confirmed with each offer; nothing is paid unless you’re accepted.'],
  ['Is it online?', 'Yes. The year runs October to July online. The retreat practicum can be completed in person or in the online facilitated version.'],
  ['How much time does it take?', 'About 2–3 hours a week on top of Sādhana School. Immersion weekends carry the most, with a 2.5-hour SLBT Workshop and a 2.5-hour Practicum.'],
  ['Do I need to know Sanskrit?', 'No.'],
];

export default function SahrdayaUpayaPage() {
  const all = withStatus();
  const next = all.find(s => s.status === 'next');
  const pics = all.slice(0, 5).map(s => ({ img: s.img, alt: s.alt }));
  return (
    <div className="os su2">
      <Fonts />
      <Strip />
      <style>{`
.su2 .su-hero{background:var(--ivory);color:var(--ink)}
.su2 .su-hero h1{font-size:clamp(56px,7.5vw,104px);line-height:.98;margin:0}
.su2 .su-hero h1 em{color:var(--terra)}
.su2 .su-hero .os-eyebrow{color:var(--terra)}
.su2 .su-hero .os-lede{color:var(--ink-soft)}
.su2 .su-hero .btn-ghost{color:var(--ink);border-color:var(--ink)}
.su2 .su-hero .btn-ghost:hover{background:var(--ink);color:var(--ivory)}
.su2 .su-stats{display:grid;grid-template-columns:repeat(5,1fr);gap:20px;margin-top:40px;border-top:1px solid var(--line);padding-top:24px}
.su2 .su-stats .n{font-family:var(--font-serif);font-size:44px;line-height:1;color:var(--terra)}
.su2 .su-stats .l{font-size:13.5px;color:var(--ink-soft);margin-top:6px}
.su2 .su-imm{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.su2 .su-imm>*{position:relative;display:flex;flex-direction:column;min-height:300px;padding:20px;background:var(--g);color:var(--ivory);text-decoration:none;overflow:hidden}
.su2 .su-imm .rn{font-family:var(--font-serif);font-size:44px;line-height:1}
.su2 .su-imm .dv{font-family:var(--deva);font-size:17px;margin-top:4px}
.su2 .su-imm img{position:absolute;right:10px;top:12px;height:92px;width:auto}
.su2 .su-imm .meta{margin-top:auto;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;font-weight:600;color:var(--gold)}
.su2 .su-imm h3{font-size:24px;margin:6px 0 2px;line-height:1.15}
.su2 .su-imm .sub{font-family:var(--font-serif);font-style:italic;font-size:15px;color:rgba(250,245,235,.78)}
.su2 .su-imm .bot{display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid rgba(250,245,235,.2);font-size:13px;font-weight:600}
.su2 .su-imm .os-chip.coming{color:var(--ivory);border-color:rgba(250,245,235,.5)}
.su2 .su-imm a.cardlink:hover h3{text-decoration:underline}
.su2 .su-three{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.su2 .su-three>div{border-top:1px solid rgba(250,245,235,.25);padding-top:16px}
.su2 .su-three b{display:block;font-family:var(--font-serif);font-weight:500;font-size:24px;color:var(--gold);margin-bottom:6px}
.su2 .su-three span{font-size:14.5px;color:rgba(250,245,235,.8)}
.su2 .su-quote{font-family:var(--font-serif);font-size:clamp(26px,3vw,38px);line-height:1.3;max-width:900px;margin:0}
.su2 .su-quote em{color:var(--gold)}
.su2 .su-commit{display:grid;grid-template-columns:repeat(3,1fr);gap:0 40px}
.su2 .su-commit>div{border-top:1px solid var(--line);padding:20px 0}
.su2 .su-commit .k{font-size:11px;letter-spacing:.18em;text-transform:uppercase;font-weight:600;color:var(--terra)}
.su2 .su-commit h3{font-size:24px;margin:6px 0}
.su2 .su-commit p{font-size:14.5px;color:var(--ink-soft);margin:0;line-height:1.6}
.su2 .su-quotes{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.su2 .su-quotes figure{margin:0;background:var(--ivory);border:1px solid var(--line);padding:26px}
.su2 .su-quotes blockquote{margin:0 0 14px;font-family:var(--font-serif);font-size:20px;line-height:1.4}
.su2 .su-quotes figcaption{font-size:13px;color:var(--ink-soft)}
.su2 .su-price{display:grid;grid-template-columns:1fr auto 1fr 1.2fr;gap:14px;align-items:stretch}
.su2 .su-price .plus{align-self:center;font-family:var(--font-serif);font-size:30px;color:var(--terra)}
@media(max-width:980px){.su2 .su-imm{grid-template-columns:1fr 1fr}.su2 .su-stats{grid-template-columns:repeat(3,1fr)}.su2 .su-commit,.su2 .su-three,.su2 .su-quotes{grid-template-columns:1fr 1fr}.su2 .su-price{grid-template-columns:1fr}.su2 .su-price .plus{display:none}}
@media(max-width:720px){.su2 .su-imm,.su2 .su-commit,.su2 .su-three,.su2 .su-quotes{grid-template-columns:1fr}.su2 .su-stats{grid-template-columns:1fr 1fr}}
`}</style>

      <section className="os-hero su-hero"><div className="wrap">
        <span className="os-eyebrow">Sahṛdaya Upāya · Teacher formation in Subtle Liberation-Based Teaching</span>
        <div className="os-hero-top">
          <h1>Nothing is acquired. <em>Consciousness is already full.</em></h1>
          <div>
            <p className="os-lede">A 100-hour apprenticeship for experienced teachers, run alongside the Sādhana School year. Training in the practice of Sahṛdaya Meditation and the pedagogy that frames it. The 2026–27 cohort is under way; applications for 2027–28 are open.</p>
            <div className="os-btns"><a className="btn btn-primary" href="/sahrdaya-upaya/apply">Apply for 2027–28</a><a className="btn btn-ghost" href="#immersions">See the eight immersions</a></div>
          </div>
        </div>
        <Leaf numeral="◆" label="Teacher formation" deva="सहृदय" term="sahṛdaya" pics={pics} />
        <div className="su-stats">
          <div><div className="n">100</div><div className="l">hours of formation, on top of 100 in Sādhana School</div></div>
          <div><div className="n">8</div><div className="l">weekend immersions, November to May</div></div>
          <div><div className="n">10</div><div className="l">one-to-ones with a mentor</div></div>
          <div><div className="n">11</div><div className="l">months, October to August</div></div>
          <div><div className="n">1</div><div className="l">certificate in SLBT and Sahṛdaya Meditation</div></div>
        </div>
      </div></section>

      <section className="os-sec os-dark"><div className="wrap os-two">
        <div><span className="os-eyebrow">Why formation, not information</span><h2>A teacher must first be <em>a mature student.</em></h2></div>
        <div style={{ fontSize: 16.5, lineHeight: 1.7, color: 'rgba(250,245,235,.85)', display: 'grid', gap: 16 }}>
          <p>In a yoga marketplace saturated with fitness, SLBT starts from a different premise. A teaching is liberatory when it removes what obscures the knowledge that was always there, not when it installs new information.</p>
          <p>SLBT is both a theory of education and the pedagogical model behind Sādhana School. It treats our inherited model of education as one object of study among several, and trains teachers to transmit from experiential knowledge earned through sustained sādhana, rather than to perform scripts or repeat doctrine.</p>
        </div>
      </div></section>

      <section className="os-sec" id="immersions"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">The eight immersions · November to May</span><h2>Eight colours, <em>one thread</em></h2></div>
          <p>Each weekend opens with a public Saturday SLBT Workshop anyone can join, then closes with a Sunday practicum for apprentices. Past Saturdays stay on demand.</p></div>
        <div className="su-imm">{all.map(s => {
          const inner = <>
            <span className="rn">{s.rn}</span><span className="dv" lang="sa">{s.deva}</span>
            <img src={`/kalighat/${s.img}.webp`} alt="" />
            <span className="meta">{longDate(s.sat)} · {s.teacher}</span>
            <h3>{s.title}</h3><span className="sub">{s.sub}</span>
            <span className="bot"><Chip status={s.status} />{href(s) && <span>{s.status === 'demand' ? 'Watch' : 'Details'} →</span>}</span>
          </>;
          return href(s)
            ? <a key={s.n} className="cardlink" href={href(s)} style={{ '--g': s.ground }}>{inner}</a>
            : <div key={s.n} style={{ '--g': s.ground }}>{inner}</div>;
        })}</div>
      </div></section>

      <section className="os-sec os-sand"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">How each immersion works</span><h2>One weekend a month, <em>in two halves</em></h2></div>
          <p>Saturday’s teachings become Sunday’s exercises: apprentices rehearse, embody and translate concepts into teaching skill, with supervision and feedback.</p></div>
        <div className="os-week">
          <div className="os-sat"><span className="os-eyebrow">Saturday · 10am ET · 2.5 hours</span><h3>The SLBT Workshop</h3>
            <p>A complete, standalone workshop on one pedagogical theme. Open to every year-long Sādhana School student, and to anyone for a single ticket.{next && href(next) && <> Next: <a href={href(next)} style={{ color: 'var(--gold)' }}>{next.title}, {shortDate(next.sat)}</a>.</>}</p></div>
          <div className="os-sun"><div className="top"><span className="os-eyebrow">Sunday · 10am ET · 2.5 hours</span><span className="os-lock"><Padlock /> Apprentices only</span></div>
            <h3>The Practicum</h3>
            <p>Teachers in formation rehearse in front of a mentor and the cohort, with affirming and critical feedback. Open only to the 2026–27 cohort.</p></div>
        </div>
      </div></section>

      <section className="os-sec"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">The pedagogy</span><h2>Rigorous, relational, <em>revelatory</em></h2></div>
          <p>The training is rooted in the liberative aims of kriyā-yoga. Each of its three limbs shapes how an apprentice studies, practices and teaches.</p></div>
        <div className="os-cards">{LIMBS.map(([k, h, i, p]) => <div key={k} className="os-card"><span className="os-eyebrow">{k}</span><h3>{h}</h3><p style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 17, color: 'var(--terra)', marginBottom: 10 }}>{i}</p><p>{p}</p></div>)}</div>
      </div></section>

      <section className="os-sec os-black"><div className="wrap">
        <span className="os-eyebrow" style={{ color: 'var(--gold)' }}>Why now</span>
        <h2 style={{ marginBottom: 24 }}>Yoga teaching has outgrown <em style={{ color: 'var(--gold)' }}>the model it inherited</em></h2>
        <p style={{ maxWidth: 760, fontSize: 16.5, lineHeight: 1.7, color: 'rgba(250,245,235,.82)', margin: '0 0 36px' }}>The drop-in class as the basic unit. The 60-minute fitness session as the product. The student as a customer whose commitment is entirely optional. That model offers real stress relief, but it asks nothing of us with regard to yoga’s deeper framework, and what asks nothing of us cannot change us. Meanwhile, the origin myths that carried yoga through the 2000s have expired, and many teachers who took the new scholarship seriously have quietly lost confidence in what they teach.</p>
        <div className="su-three">
          <div><b>Some will stick to the script.</b><span>Same class, same cues, less conviction.</span></div>
          <div><b>Some will leave the profession.</b><span>The ground gave way and nothing replaced it.</span></div>
          <div><b>Others will refine, integrate and expand.</b><span>Sahṛdaya Upāya is for this third group.</span></div>
        </div>
      </div></section>

      <section className="os-sec os-cream"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">A year of formation</span><h2>What the year <em>asks of you</em></h2></div>
          <p>About 2–3 hours a week on top of Sādhana School. Immersion weekends carry the most; spring carries more as final projects take shape.</p></div>
        <div className="su-commit">{COMMIT.map(([k, h, p]) => <div key={h}><span className="k">{k}</span><h3>{h}</h3><p>{p}</p></div>)}</div>
      </div></section>

      <section className="os-sec os-dark"><div className="wrap">
        <span className="os-eyebrow">What is Sahṛdaya Meditation?</span>
        <p className="su-quote">The discipline of meeting the good, the bad and the ugly with a heart awake to the wonder in everything: to <em>recognize</em>, to <em>relish</em>, and to <em>remember</em>.</p>
        <p style={{ maxWidth: 680, marginTop: 24, color: 'rgba(250,245,235,.78)', fontSize: 16 }}>Where most meditation asks you to muscle down the mind, Sahṛdaya Meditation includes the mind’s activity rather than transcending it. Its ground is mantra, beginning with haṃsa, the breath-mantra.</p>
      </div></section>

      <section className="os-sec"><div className="wrap os-teacher">
        <img src={JACOB} alt="Jacob Kyle" />
        <div><span className="os-eyebrow">Teacher &amp; mentor</span><h3>Jacob Kyle</h3>
          <p>Meditation teacher, writer, philosophy educator and publisher, and founding director of Embodied Philosophy. His work turns on the conviction that the modern divorce between scholarship and spirituality has impoverished both, and that healing the rift is among the more urgent tasks of our time.</p>
          <p>A doctoral student at the University of Oxford researching Pratyabhijñā philosophy with Diwakar Acharya and Monima Chadha, he is lead mentor and assessor. Guest mentors include Mary Reilly Nichols and Nataraj Chaitanya.</p></div>
      </div></section>

      <section className="os-sec os-sand"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">The foundation</span><h2>Every apprentice is a <em>Sādhana School student first</em></h2></div>
          <p>The Sādhana School year of study and practice is the ground the apprenticeship stands on.</p></div>
        <div className="os-cards" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>{SEASONS.map(([w, h, p, l]) => <div key={h} className="os-card"><span className="os-eyebrow">{w}</span><h3>{l ? <a href={l} style={{ color: 'inherit' }}>{h}</a> : h}</h3><p>{p}</p></div>)}</div>
      </div></section>

      <section className="os-sec"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">Sādhana School is in its third year</span><h2>From past and current <em>students</em></h2></div></div>
        <div className="su-quotes">{QUOTES.map(([q, w]) => <figure key={w}><blockquote>“{q}”</blockquote><figcaption>{w} · Sādhana School student</figcaption></figure>)}</div>
      </div></section>

      <section className="os-sec os-cream" id="interest"><div className="wrap">
        <div className="os-head"><div><span className="os-eyebrow">The next cohort · 2027–28</span><h2>Two programmes, <em>one year</em></h2></div>
          <p>Sahṛdaya Upāya is open only to students in the Sādhana School year, by application. Applications for 2027–28 are open now and read as they arrive. Nothing is paid unless you’re accepted.</p></div>
        <div className="su-price">
          <article className="os-ticket"><span className="os-eyebrow" style={{ color: 'var(--ink-soft)' }}>Sādhana School · the year</span><div className="amt">$1,797</div>
            <ul><li>Three live seasons, with recordings</li><li>All eight SLBT Workshops</li><li>The summer immersion</li></ul>
            <a className="btn btn-ghost" href="/sadhana-school">Explore Sādhana School</a></article>
          <span className="plus" aria-hidden="true">+</span>
          <article className="os-ticket"><span className="os-eyebrow" style={{ color: 'var(--ink-soft)' }}>Sahṛdaya Upāya</span><div className="amt">$1,300</div>
            <ul><li>Eight Sunday practicums</li><li>Ten one-to-ones with a mentor</li><li>The retreat practicum</li><li>100-hour certificate</li></ul>
            <p className="note">2026–27 tuition. 2027–28 to be announced.</p></article>
          <article className="os-interest" style={{ gridColumn: 'auto' }}><span className="os-eyebrow">Together · 2027–28</span>
            <h3>Teach from the ground of <em>your own practice.</em></h3>
            <p>Applications are open and read as they arrive. The cohort is capped at twelve.</p>
            <a className="btn btn-primary" href="/sahrdaya-upaya/apply">Start your application</a>
            <p style={{ marginTop: 18, fontSize: 14 }}>Not ready to apply? Leave your email for updates.</p>
            <InterestForm source="sahrdaya-upaya" cta="Keep me posted" /></article>
        </div>
        {next && href(next) && <p style={{ marginTop: 24, fontSize: 15 }}>Not ready for a year? <a href={href(next)}>Join the next SLBT Workshop, {next.title}, {longDate(next.sat)} →</a></p>}
      </div></section>

      <section className="os-sec"><div className="wrap">
        <h2 style={{ marginBottom: 28 }}>Questions</h2>
        <div className="os-faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div></section>

      <section className="os-sec os-close" style={{ '--g': 'var(--terra)' }}><div className="wrap">
        <p className="skt-d" lang="sa">सहृदय</p>
        <p style={{ marginTop: 18 }}>Sahṛdaya, “one with heart”: classical aesthetics’ word for the person in whom a work of art lands.</p>
        <BreathLine color="var(--ivory)" />
        <a className="btn btn-light" href="/sahrdaya-upaya/apply">Apply for 2027–28</a>
      </div></section>
    </div>
  );
}
