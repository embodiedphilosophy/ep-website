import PageHero from '@/components/PageHero';
import { getSite } from '@/lib/content';
import lp from './lp';

export const revalidate = 300;
export const metadata = {
  title: 'Tasting the Real: Rasa, Wonder & the Fruit of Practice — Embodied Philosophy',
  description: 'A live 2.5-hour Open Session with Jacob Kyle, Saturday December 5, 10am ET. Rasa theory as a map for meditation: how a feeling becomes something you taste rather than suffer, and why the fruit of practice is wonder, not calm.',
  openGraph: { images: ['/woman-music.webp'] },
};

// Teacher photo lives in the ep-media Blob store.
const JACOB = 'https://nustrh8agxtgmkrb.public.blob.vercel-storage.com/teachers/jacob-kyle.jpg';

const CSS = `
.tr-note{font-size:14.5px;color:var(--ink-soft);margin-top:-14px}
.tr-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:28px 24px}
.tr-src{display:block;margin-top:8px;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:var(--terra)}
.tr-map{display:grid;grid-template-columns:repeat(4,1fr);gap:0;border:1px solid var(--line);background:var(--ivory)}
.tr-map>div{padding:26px 22px;border-left:1px solid var(--line)}
.tr-map>div:first-child{border-left:0}
.tr-map .skt{display:block;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:var(--terra);font-weight:700;margin-bottom:6px}
.tr-map h3{font-size:24px;margin:0 0 10px}
.tr-map p{font-size:14.5px;color:var(--ink-soft);margin:0}
.tr-map .sit{display:block;margin-top:12px;font-size:14px;color:var(--ink)}
.tr-map .sit b{font-weight:600}
.tr-three{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.tr-three .tier h3{font-size:26px}
.tr-three .tier .feel{font-size:12px;letter-spacing:1.5px;text-transform:uppercase;font-weight:700;margin-top:14px}
.tr-about{align-items:start}
.tr-about .eyebrow{display:block;margin-bottom:12px}
.tr-about h3{font-size:34px;line-height:1.1;margin:0}
.tr-teacher-head{display:flex;align-items:center;gap:28px;margin-bottom:26px}
.tr-teacher-head img{flex:none;width:200px;height:200px;object-fit:cover;object-position:50% 30%;border-radius:50%;border:4px solid var(--ivory);box-shadow:0 0 0 1px var(--line)}
.tr-about .tr-role{font-size:12.5px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:var(--terra);margin:10px 0 0}
.tr-formation{background:var(--ivory);border:1px solid var(--line);border-top:3px solid var(--terra);padding:34px 34px 20px}
.tr-formation h3{font-size:30px;margin-bottom:16px}
.tr-ticket{max-width:440px;margin:0 auto}
.tr-ticket ul{margin:6px 0 0;padding-left:18px;font-size:15px;color:var(--ink-soft)}
.tr-ticket li{margin:4px 0}
@media(max-width:980px){.tr-grid{grid-template-columns:1fr 1fr}.tr-map{grid-template-columns:1fr 1fr}.tr-map>div:nth-child(3){border-left:0}.tr-map>div:nth-child(n+3){border-top:1px solid var(--line)}}
@media(max-width:720px){.tr-grid,.tr-three{grid-template-columns:1fr}.tr-map{grid-template-columns:1fr}.tr-map>div{border-left:0}.tr-map>div+div{border-top:1px solid var(--line)}.tr-teacher-head{flex-direction:column;align-items:flex-start;gap:20px}.tr-teacher-head img{width:168px;height:168px}.tr-about h3{font-size:30px}.tr-formation{padding:26px 22px 12px}}
`;

const FOR = [
  ['Meditators', 'Your practice has been taught as a way to calm down, and you suspect it was meant to do something richer with the feelings that arise when you sit.', 'var(--terra)'],
  ['Yoga & meditation teachers', 'You want a precise, non-psychologizing way to guide students through emotion in practice, and to hear what they tell you afterward.', 'var(--ochre)'],
  ['Lovers of art & ideas', 'You’ve been undone by a piece of music or a play and wondered why a sad story can be a joy to witness. India’s great aesthetic philosophy has an answer.', 'var(--pine)'],
];

// The rasa-sūtra's four terms, in the theatre and in a sit (from the immersion handout).
const MAP = [
  ['vibhāva', 'The cause', 'What sets a feeling going: in the theatre, a garden, a loss, a tiger.', 'A memory, a sound, a sensation, the teacher’s voice.'],
  ['anubhāva', 'The expression', 'How the feeling shows: tears, trembling, a change in the voice.', 'The breath, a tight jaw, tears, a softening face.'],
  ['vyabhicāribhāva', 'The passing mood', 'The weather that moves through it: anxiety, dejection, a flash of joy.', 'Restlessness, doubt, irritation, relief.'],
  ['sthāyibhāva', 'The lasting emotion', 'The deeper feeling underneath: grief, love, fear, wonder.', 'What the weather is passing through.'],
];

const THREE = [
  ['Drowning', '“It’s mine.” The feeling becomes my story, here and now, and sets off clinging, guarding and pushing away.', 'Feels like suffering', 'var(--terra)'],
  ['Bypassing', '“It’s just a thought.” The feeling is held at a distance, or covered over with a quick return to peace that is really indifference.', 'Feels like flatness', 'var(--ochre)'],
  ['Tasting', 'Neither mine nor theirs. The feeling is held whole, savored to completion, and comes to rest in the ground it arose from.', 'Feels like wonder', 'var(--pine)'],
];

const EXPLORE = [
  ['A map of feeling', 'The rasa-sūtra’s teaching as a working map for what arises in meditation: an emotion’s cause, its expression, passing moods associated with it, and the lasting rasa being relished beneath it.', 'Nāṭyaśāstra 6'],
  ['Savoring a dynamic emotion', 'For Abhinavagupta, rasa is not a state you reach and keep. It is an act of savoring that lasts only as long as the savoring does. Why that changes how we meditate.', 'Abhinavabhāratī'],
  ['Wonder as the ground of yoga', 'Abhinavagupta’s list of words for awareness freed of obstacles (wonder, absorption, savoring, rest), set beside the Śiva Sūtra’s claim that the stages of yoga are wonder.', 'Śiva Sūtra 1.12'],
  ['Neither mine nor theirs', 'Bhaṭṭa Nāyaka’s dilemma (if a feeling is mine I suffer it, if it is theirs I am left cold) and Abhinavagupta’s answer, in the image of a frightened fawn.', 'Bhaṭṭa Nāyaka · Śakuntalā'],
  ['Why sorrow can be a joy', 'Suffering lies not in the emotion itself but in not coming to rest. Peace (śānta) is not more feeling but the dynamic ground every emotion returns to once it has been tasted.', 'Abhinavabhāratī on śānta'],
  ['The seven obstacles', 'Abhinavagupta’s list of what blocks tasting, and how the theatre removes each one. A practical checklist for anyone who meditates, or who teaches others to meditate.', 'Abhinavabhāratī, p. 658'],
];

const FAQ = [
  ['Do I need to be a teacher?', 'No. The Open Session is a complete, standalone workshop. You don’t need to teach, or intend to, for it to change how you practice.'],
  ['Do I need to know Sanskrit or the texts?', 'No. Every passage comes in Jacob’s own translation, with the Sanskrit alongside for those who want it. You’ll receive the full handout before the session.'],
  ['Is this therapy, or will it stir up difficult emotions?', 'It isn’t therapy. The guided practice invites a feeling that is already present and gentle, never a painful memory, and you can open your eyes and rest at any point. Nothing needs forcing.'],
  ['When is it, and how long?', 'Saturday, December 5, 2026, 10:00am–12:30pm ET (3:00–5:30pm in the UK), live on Zoom. You’ll receive the link by email after you register.'],
  ['What if I can’t make it live?', 'Register anyway: the recording is sent to everyone who signs up.'],
  ['I’m already in Sādhana School. Do I need to buy this?', 'No. Open Sessions are included for year-long Sādhana School students. Join from your Today page in Circle as usual.'],
  ['What if it isn’t right for me?', 'Write to hello@embodiedphilosophy.com within 30 days and we’ll refund you in full.'],
];

export default async function TastingTheReal() {
  const site = await getSite();
  const checkout = site.links[lp.checkoutKey] || lp.checkout;
  const price = site.prices.tastingTheReal || lp.price;
  const Cta = ({ children, className = 'btn btn-primary' }) => checkout
    ? <a className={className} href={checkout}>{children}</a>
    : <a className={className} href="mailto:hello@embodiedphilosophy.com?subject=Tasting%20the%20Real">Registration opening soon: email us</a>;
  return (
    <>
      <style>{CSS}</style>
      <PageHero eyebrow="Open Session · Saturday, December 5" title="Tasting the Real" img="woman-music" ground="navy" ring="#EBA329"
        lede="Rasa, wonder and the fruit of practice. Most meditation sold today promises calm. The Non-Dual Tantrik tradition promised something stranger: the capacity to be moved. A live workshop on rasa theory as a map for meditation, and on how a feeling becomes something you taste rather than suffer.">
        <p className="upnext" style={{ marginTop: 18 }}><b>One live session · Sat Dec 5 · 10am–12:30pm ET</b></p>
        <p className="tr-note">Live on Zoom with Jacob Kyle. Recording and translated handout for everyone who registers.</p>
        <div className="btns" style={{ marginTop: 22 }}>
          <Cta>Save your seat — {price}</Cta>
          <a className="btn btn-ghost" href="#explore">What we’ll explore</a>
        </div>
      </PageHero>

      <section className="sec"><div className="wrap hs-intro">
        <div className="hs-stat"><div className="n">1.12</div><div className="l">The stages of yoga are wonder</div></div>
        <div className="prose">
          <p>We were taught to think of meditation as a way to quiet the mind: to get past our feelings and arrive somewhere calm. A good sit is a peaceful one. A hard feeling is a problem to be breathed away.</p>
          <p>India’s philosophers of theatre asked a different question: why do we love to watch a tragedy? Their answer, refined by Abhinavagupta a thousand years ago, is that a feeling held whole, neither clung to nor pushed away, stops being something that happens to you and becomes something you taste. That taste is <em>rasa</em>. Its flavor is wonder. And the peace that follows is not the absence of feeling but its fullness.</p>
          <p className="hs-ask">This Open Session brings that theory off the stage and into the seat of practice.</p>
        </div>
      </div></section>

      <section className="sec path"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">The map</span><h2>One line, four terms, any feeling</h2>
          <p><span className="skt">vibhāvānubhāva-vyabhicāri-saṃyogād rasa-niṣpattiḥ</span> · Rasa ripens from the coming-together of the causes, the expressions and the passing moods. (Nāṭyaśāstra 6)</p></div>
        <div className="tr-map">
          {MAP.map(([skt, h, p, sit]) => <div key={skt}><span className="skt">{skt}</span><h3>{h}</h3><p>{p}</p><span className="sit"><b>In a sit:</b> {sit}</span></div>)}
        </div>
      </div></section>

      <section className="sec"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">Three ways to meet a feeling</span><h2>Drowning, bypassing, tasting</h2>
          <p>Abhinavagupta was writing about theatre and poetry, not meditation. But his account names the two ways we usually miss a feeling in practice, and a third way of meeting it.</p></div>
        <div className="tr-three">
          {THREE.map(([h, p, feel, c]) => <div key={h} className="tier" style={{ borderTopColor: c }}><h3>{h}</h3><p>{p}</p><span className="feel" style={{ color: c }}>{feel}</span></div>)}
        </div>
      </div></section>

      <section className="sec path"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">Who it’s for</span><h2>For anyone who has ever been moved</h2></div>
        <div className="path-grid">
          {FOR.map(([h, p, c]) => <div key={h} className="tier" style={{ borderTopColor: c }}><h3>{h}</h3><p>{p}</p></div>)}
        </div>
      </div></section>

      <section className="sec" id="explore"><div className="wrap">
        <div className="sec-head"><span className="eyebrow">What we’ll explore</span><h2>From the stage, to the seat, to the Self</h2>
          <p>Passages from the Nāṭyaśāstra and Abhinavagupta’s commentary, the Abhinavabhāratī. We’ll practice a guided rasa-based meditation culminating in haṃsa practice, followed by conversation and Q&amp;A.</p></div>
        <div className="tr-grid">
          {EXPLORE.map(([h, p, src]) => <div key={h} className="hs-step"><h3>{h}</h3><p>{p}</p><span className="tr-src">{src}</span></div>)}
        </div>
      </div></section>

      <section className="sec path"><div className="wrap prose">
        <blockquote className="hs-verse"><span className="skt">aviśrānti-rūpataiva duḥkham</span>Happiness, in its very body, is rest without obstruction. Suffering is nothing but not-resting.<cite>Abhinavagupta, Abhinavabhāratī</cite></blockquote>
      </div></section>

      <section className="sec"><div className="wrap hs-two tr-about">
        <div className="prose">
          <div className="tr-teacher-head">
            <img src={JACOB} alt="Jacob Kyle" />
            <div>
              <span className="eyebrow">Your teacher</span>
              <h3>Jacob Kyle</h3>
              <p className="tr-role">Founding Director, Embodied Philosophy</p>
            </div>
          </div>
          <p>Meditation teacher, writer, philosophy educator and publisher. His work turns on the conviction that the modern divorce between scholarship and spirituality has impoverished both, and that healing it is among the more urgent tasks of our time.</p>
          <p>Jacob is a doctoral student at the University of Oxford, researching Pratyabhijñā philosophy and Abhinavagupta’s aesthetics with Diwakar Acharya and Monima Chadha. He holds an MPhil in Classical Indian Religions from Oxford, an MA in Philosophy from the New School for Social Research, and an MSc in Political Theory from the London School of Economics.</p>
        </div>
        <div className="prose tr-formation">
          <span className="eyebrow">Part of a year of formation</span>
          <h3>The second of eight Open Sessions</h3>
          <p>Tasting the Real is the second of this year’s Sādhana School weekend immersions. Each one is a complete workshop on a single theme in teaching the subtle. Last month’s, <a href="/lp/beneath-the-pose">Beneath the Pose</a>, explored leading movement practitioners into the subtle.</p>
          <p>Open Sessions are included for year-long <a href="/sadhana-school">Sādhana School</a> students. Teachers who want to put rasa theory to work in their own classes continue on Sunday in the Practicum of <a href="/sahrdaya-upaya">Sahṛdaya Upāya</a>, our 100-hour mentorship.</p>
        </div>
      </div></section>

      <section className="sec path" id="join"><div className="wrap">
        <div className="sec-head center"><span className="eyebrow">Join us live</span><h2>Save your seat for Saturday</h2></div>
        <article className="plan featured tr-ticket">
          <span className="badge-top">Open Session</span>
          <h3>Tasting the Real</h3>
          <div className="amt">{price}<span> one live session</span></div>
          <ul>
            <li>2.5 hours live with Jacob Kyle on Zoom</li>
            <li>Teaching, a guided rasa meditation and Q&amp;A</li>
            <li>A 14-page handout: every passage in Jacob’s translation, with reflection exercises</li>
            <li>The full recording, posted on the session page in Circle</li>
          </ul>
          <Cta>Save your seat</Cta>
        </article>
        <div className="hs-cta"><p>Saturday, December 5 · 10:00am–12:30pm ET · Refund requests within 30 days are fully honored.</p></div>
      </div></section>

      <section className="sec"><div className="wrap prose">
        <h2>Questions</h2>
        {FAQ.map(([q, a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
      </div></section>

      <section className="sec path"><div className="wrap hs-close">
        <p className="skt">vismayo yoga-bhūmikāḥ</p>
        <h2>Not calm. Wonder.</h2>
        <p>Spend a Saturday morning learning to taste what’s already here.</p>
        <Cta>Save your seat — {price}</Cta>
      </div></section>
    </>
  );
}
