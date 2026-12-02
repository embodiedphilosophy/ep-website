import lp from './lp';

export const revalidate = 300;
export const metadata = {
  title: 'The Many Faces of Kālī: A Winter Sādhana — Sādhana School — Embodied Philosophy',
  description: 'Eight live Wednesday sessions, January 27 – March 17, 2027, with scholars, practitioners and devotees of the Goddess Kālī: worship, history, tantra, devotion and philosophy.',
  openGraph: { images: ['https://openaccess-cdn.clevelandart.org/2003.110.a/2003.110.a_web.jpg'] },
};

// Checkouts: the existing Circle paywalls.
const WINTER = lp.checkout;
const YEAR_FROM_WINTER = 'https://ss.embodiedphilosophy.com/checkout/sadhana-school-join-winter';

// Art: 19th-century Kalighat paintings of Kālī, Cleveland Museum of Art, Open Access (CC0).
// Served from the museum's CDN for now. To move them onto ep-media (Vercel Blob), replace these URLs.
const CMA = id => `https://openaccess-cdn.clevelandart.org/${id}/${id}_web.jpg`;
const ART = {
  hero: { src: CMA('2003.110.a'), alt: 'Kalighat painting of the Goddess Kālī, black-faced with a long red tongue, a garland of heads and four arms' },
  dancing: { src: CMA('1980.216.a'), alt: 'Kalighat painting of Kālī, blue-skinned and four-armed, dancing on Śiva' },
  standing: { src: CMA('2003.110.b'), alt: 'Kalighat painting of Kālī standing on Śiva against a yellow ground' },
  enshrined: { src: CMA('1980.216.b'), alt: 'Kalighat painting of Kālī enshrined, with a garland of heads, on a yellow ground' },
  temple: { src: CMA('2003.163'), alt: 'Kalighat painting of the face of Kālī as worshipped at the Kalighat temple' },
};
const FACES = [ART.hero, ART.dancing, ART.enshrined, ART.standing, ART.temple];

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

const SESSIONS = [
  ['1', 'Wed Jan 27', 'Opening', 'Tova & Nataraj',
    'Who Kālī is, how the sādhana is set up, and the practice that runs through the season.'],
  ['2', 'Wed Feb 3', 'The practitioner’s way in', 'Josseff',
    'How Kālī is worshipped now, from inside a living tradition of twice-daily pūjā at Skanda Vale, with a first look at an untranslated tantra he is working on.'],
  ['3', 'Wed Feb 10', 'Origins and evolution', 'Bihani Sarkar',
    'Where Kālī comes from in the texts, and how she grows out of the wider Śākta and goddess traditions. The historical map for the rest of the season.'],
  ['4', 'Wed Feb 17', 'The tantric Kālī', 'Tova',
    'The goddess as a tantric principle: how the Tantric traditions understand Kālī, and what their teachings open up for practice.'],
  ['5', 'Wed Feb 24', 'Bengal and devotion', 'Guest teacher to be announced',
    'The Bengali Śākta poets, Rāmprasād among them, and the Mother as someone close and loved.'],
  ['6', 'Wed Mar 3', 'Devotion as practice', 'Nataraj',
    'Hymns, bhakti for the Mother, and what it means to live every day with a fierce goddess.'],
  ['7', 'Wed Mar 10', 'Kālī as a philosophical principle', 'Jacob',
    'The goddess as a metaphysical idea, and what the non-dual Śākta-Śaiva philosophers saw in her.'],
  ['8', 'Wed Mar 17', 'Closing', 'Tova & Nataraj',
    'Bringing the season together, students’ reflections, and the hand-off to Spring.'],
];

const TEACHERS = [
  ['Tova Olsson', 'Season guide · Founder, Saraswati Studies',
    'A scholar of religion, author and yoga teacher with more than twenty years of experience in education. Tova holds an MA in Religious Studies from the University of Gothenburg and is completing a PhD at Umeå University. She lectures internationally on the history, philosophy and mythology of yoga and tantra, and is the author of Yoga and Tantra: History, Philosophy and Mythology (Motilal Banarsidass).'],
  ['Nataraj Chaitanya', 'Season guide · Sādhana School',
    'Nataraj teaches with Jacob in Sādhana School, bringing the devotional heart of the tradition to the school: hymn, bhakti and a lived relationship with the Goddess.'],
  ['Bihani Sarkar', 'Senior Lecturer, Lancaster University',
    'A historian of early Indian religion and literature who works with Sanskrit, Prakrit and Bengali sources. Her first book, Heroic Shāktism (OUP), traces the cult of the Great Goddess in early Indian kingship. She was previously Departmental Lecturer in Sanskrit at Oxford, and has discussed Kālī on BBC Radio 4’s In Our Time.'],
  ['Jacob Kyle', 'Founding Director, Embodied Philosophy',
    'Meditation teacher, writer and philosophy educator. Jacob is a doctoral student at the University of Oxford, researching Pratyabhijñā philosophy, and a devoted practitioner of the Śaiva-Śākta darśana.'],
  ['Josseff', 'Skanda Vale',
    'A practitioner at Skanda Vale, the ashram in Wales whose temple to the Divine Mother keeps a twice-daily pūjā to Kālī.'],
];

const INCLUDED = [
  'Eight live sessions, each two and a half hours, on Wednesdays at 9am ET',
  'Recordings of every session, posted to the Winter space',
  'The Winter space in the Sādhana School community, with study pods and discussion',
];

const FAQ = [
  ['What if I can’t make Wednesdays live?', 'Every session is recorded and posted to the Winter space in the Sādhana School community, so you can follow at your own pace.'],
  ['Do I need to have taken the Fall semester?', 'No. Winter stands on its own. No Sanskrit or prior study is needed.'],
  ['Is this a devotional course or an academic one?', 'Both, deliberately. That’s the point of “many faces”: you’ll learn from scholars who have spent careers with her texts and from practitioners who worship her every day.'],
  ['What if it isn’t right for me?', 'Refund requests within 30 days of purchase are honored in full. Write to hello@embodiedphilosophy.com.'],
];

export default function ManyFacesOfKali() {
  return (
    <>
      <style>{CSS}</style>
      <section className="hero page-hero">
        <div className="wrap hero-inner">
          <div>
            <span className="eyebrow">Sādhana School · Winter 2027</span>
            <h1>The Many Faces of Kālī</h1>
            <p className="sub">An eight-week sādhana with the fierce Mother. Scholars, practitioners and devotees each show you a different face of her: in the temple, in the texts, in the tantras, in devotion and in philosophy.</p>
            <p className="upnext" style={{ marginTop: 18 }}><b>8 live sessions · Wednesdays, January 27 – March 17, 2027 · 9am ET</b></p>
            <p className="mk-note">Live on Zoom, with recordings of every session.</p>
            <div className="btns" style={{ marginTop: 22 }}>
              <a className="btn btn-primary" href={WINTER}>Join the Winter sādhana — $497</a>
              <a className="btn btn-ghost" href="#sessions">See the eight sessions</a>
            </div>
          </div>
          <div className="hero-aside">
            <figure className="mk-frame mk-hero"><img src={ART.hero.src} alt={ART.hero.alt} /></figure>
          </div>
        </div>
      </section>

      <section className="sec"><div className="wrap">
        <div className="prose" style={{ maxWidth: 760 }}>
          <span className="eyebrow">The season</span>
          <h2>She is never only one thing</h2>
          <p>Kālī is the goddess most people think they already know. She’s dark, wild, garlanded with skulls and standing on Śiva. Look closer and she turns into many goddesses. She’s a living presence in daily pūjā. She has a long history running through India’s goddess traditions. In the tantras she is a principle of consciousness itself. To her devotees she’s a mother who is close and loved, and to philosophers she’s a way of thinking about time, death and what is real.</p>
          <p>This winter we spend eight weeks with each of these faces in turn. Every week has a different teacher: a scholar who has spent years with her texts, or a practitioner who worships her every day. Between sessions you keep up a daily practice, so what you learn about the goddess becomes something you live with.</p>
        </div>
        <div className="mk-faces" aria-label="Five Kalighat paintings of Kālī">
          {FACES.map(f => <figure key={f.src} className="mk-frame"><img src={f.src} alt={f.alt} loading="lazy" /></figure>)}
        </div>
      </div></section>

      <section className="sec path" id="sessions"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">The eight sessions</span><h2>Eight Wednesdays with the Mother</h2>
          <p>Tova Olsson and Nataraj Chaitanya guide the season, opening and closing it together. In between, a different teacher each week shows you another of her faces.</p></div>
        <ol className="mk-days">
          {SESSIONS.map(([n, date, title, lead, desc]) => (
            <li key={n} className="mk-day">
              <div className="mk-when">
                <span className="mk-n">{n}</span>
                <span className="mk-date">{date}</span>
              </div>
              <div className="mk-body">
                <h3>{title}</h3>
                <p>{desc}</p>
                <span className="mk-lead">{lead.startsWith('Guest') ? lead : `With ${lead}`}</span>
              </div>
            </li>
          ))}
        </ol>
      </div></section>

      <section className="sec"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">Your teachers</span><h2>Scholars, practitioners and devotees</h2></div>
        <div className="mk-teachers">
          {TEACHERS.map(([name, role, bio]) => (
            <div key={name} className="mk-teacher prose">
              <h3>{name}</h3>
              <p className="mk-role">{role}</p>
              <p>{bio}</p>
            </div>
          ))}
        </div>
      </div></section>

      <section className="sec path"><div className="wrap mk-split">
        <div className="prose">
          <span className="eyebrow">What’s included</span>
          <h2>A season of study and practice</h2>
          <ul>{INCLUDED.map(i => <li key={i}>{i}</li>)}</ul>
          <p>It’s for practitioners who feel drawn to Kālī and want more than the iconography. It’s for students of Tantra and the Śākta traditions who want to learn from people who know the texts. And it’s for anyone who wants a structured season of practice through the darkest months of the year. You don’t need any background, just a willingness to practise.</p>
        </div>
        <figure className="mk-frame"><img src={ART.dancing.src} alt={ART.dancing.alt} loading="lazy" /></figure>
      </div></section>

      <section className="sec" id="join"><div className="wrap">
        <div className="sec-head center"><span className="eyebrow">Join</span><h2>Join for Winter, or for the rest of the year</h2></div>
        <div className="mk-plans">
          <article className="plan">
            <h3>Winter only</h3>
            <div className="amt">$497</div>
            <ul className="feat">
              <li className="on"><span aria-hidden="true">✓</span>Eight live sessions, January 27 – March 17</li>
              <li className="on"><span aria-hidden="true">✓</span>Recordings of every session</li>
              <li className="on"><span aria-hidden="true">✓</span>The Winter community space</li>
            </ul>
            <a className="btn btn-primary" href={WINTER}>Join the Winter sādhana</a>
          </article>
          <article className="plan featured">
            <span className="badge-top">Best value</span>
            <h3>The rest of the year</h3>
            <div className="amt">$1,497</div>
            <ul className="feat">
              <li className="on"><span aria-hidden="true">✓</span>Winter 2027: The Many Faces of Kālī</li>
              <li className="on"><span aria-hidden="true">✓</span>Spring 2027: Poetry as Philosophy</li>
              <li className="on"><span aria-hidden="true">✓</span>Summer 2027: Being With the Heart</li>
              <li className="on"><span aria-hidden="true">✓</span>Fall 2026: The Heart of Recognition, on demand</li>
            </ul>
            <a className="btn btn-primary" href={YEAR_FROM_WINTER}>Join for the year from Winter</a>
          </article>
        </div>
        <p style={{ textAlign: 'center', marginTop: 18, fontSize: 14, color: 'var(--ink-soft)' }}>Refund requests within 30 days are honored in full. <a href="/sadhana-school">Read more about Sādhana School</a>.</p>
      </div></section>

      <section className="sec path"><div className="wrap prose">
        <h2>Questions</h2>
        {FAQ.map(([q, a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
      </div></section>

      <section className="sec"><div className="wrap hs-close">
        <p className="skt">oṃ krīṃ kālikāyai namaḥ</p>
        <h2>Eight weeks with the Mother.</h2>
        <p>Spend the darkest months of the year with the goddess of time.</p>
        <a className="btn btn-primary" href={WINTER}>Join the Winter sādhana</a>
        <p style={{ marginTop: 22, fontSize: 12, color: 'var(--ink-soft)' }}>Paintings: Kalighat, Kolkata, c. 1890. The Cleveland Museum of Art, Open Access (CC0).</p>
      </div></section>
    </>
  );
}
