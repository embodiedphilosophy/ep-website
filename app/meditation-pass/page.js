import PageHero from '@/components/PageHero';
import ReplayPlayer from '@/components/ReplayPlayer';
import MeditationLead from '@/components/MeditationLead';
import { EVG_CSS, PassPlansEvg, FinalBand } from '@/components/Evergreen';
import { getEvents, getPastEvents, withSessionTitles, todayET } from '@/lib/events';
import { getSite } from '@/lib/content';
import { longDate } from '@/lib/dates';
import { heroEvent, withNames } from '@/lib/upnext';

// /meditation-pass: an evergreen landing page for the Meditation Pass promo campaign. It always leads with this coming
// Monday (live countdown, moving on by itself), and ads choose the main button: ?offer=trial (default) or ?offer=dropin.
export const revalidate = 300;
export const metadata = {
  title: 'Meditation Pass — Meditation Mondays — Embodied Philosophy',
  description: 'A live guided meditation every Monday, rooted in the contemplative traditions. Drop in, or join with the Meditation Pass.',
};

const LEAD = {
  eyebrow: 'Meditation Mondays · The Meditation Pass',
  heading: 'Sit with us',
  lede: 'A live guided meditation every Monday with Wisdom School faculty, drawn from yoga, Tantra and the wider contemplative traditions.',
  where: 'live on Zoom',
};
const STEPS = [
  ['Start your free week', 'Sign up in a minute. Nothing is charged for the first 7 days.'],
  ['Sit with us live', 'The Zoom link comes by email an hour before, and it’s always on your dashboard.'],
  ['Keep going, or don’t', 'Stay for {meditationMonthly} a month with every replay, or cancel from your account before day 7.'],
];
const BENEFITS = [
  ['Steadier attention', 'Returning to the breath again and again trains the very capacity that distraction wears down.'],
  ['Room around hard feelings', 'Practice builds a little distance from anger, fear or grief, enough to feel them without being run by them.'],
  ['Rest for the nervous system', 'Slow breathing and stillness give the body a regular chance to settle out of constant alertness.'],
  ['Clarity in daily life', 'A weekly sitting becomes a reference point you can return to in ordinary moments.'],
  ['A practice that lasts', 'Sitting with others at a set time is one of the most reliable ways to keep practising when motivation fades.'],
  ['A way into the traditions', 'Each session draws on teachings from yoga, Tantra and the wider contemplative world.'],
];
const FAQ = [
  ['I’ve never meditated. Is this for me?', 'Yes. Every session is guided from start to finish. You only need a quiet place to sit and a screen.'],
  ['What’s the difference between a drop-in and the Pass?', 'A drop-in gets you one live Monday. The Pass gets you every Monday plus the full replay library, and the monthly plan starts with a free week.'],
  ['What if I can’t make noon Eastern?', 'Pass members get every replay, posted shortly after the session ends.'],
  ['How do I cancel?', 'From your account, any time. Cancel before day 7 of your free week and you won’t be charged.'],
];
const streamOf = t => String(t || '').split(/\s+·\s+/)[1] || '';

export default async function MeditationPass() {
  const site = await getSite();
  const upcoming = await withSessionTitles((await getEvents()).filter(e => e.series === 'meditation-mondays'));
  const replays = await withSessionTitles((await getPastEvents()).filter(e => e.series === 'meditation-mondays' && e.video_id).slice(0, 3));
  const leadEvents = upcoming.slice(0, 6).map(heroEvent);
  const serverNow = Date.now();
  const today = todayET();
  const dropin = site.links.dropinMeditation || '#plans';
  const offers = {
    trial: { href: site.links.meditationMonthly, primary: 'Start your free week', strip: 'Try it free', secondary: `Or just drop in once · ${site.prices.dropin}`, alt_href: dropin, fine: `Then ${site.prices.meditationMonthly}/month. Cancel any time from your account.` },
    dropin: { href: dropin, primary: `Drop in · ${site.prices.dropin}`, strip: 'Save my spot', secondary: 'Or try every Monday free for a week', alt_href: site.links.meditationMonthly, fine: 'One live session, with the Zoom link by email.' },
  };
  const offer = {
    href: site.links.meditationMonthly,
    label: `Start your free week — ${site.prices.meditationMonthly}/month`,
    heading: 'Keep sitting with us',
    text: 'You’ve watched the free preview. The Meditation Pass gives you every live Meditation Monday plus the full replay library. Your first week is free.',
  };
  const weeks = upcoming.slice(0, 4);
  const next = weeks[0];

  return (
    <>
      <style>{EVG_CSS}</style>
      <MeditationLead events={leadEvents} copy={LEAD} offers={offers} serverNow={serverNow}>
        <PageHero eyebrow="Meditation Mondays" title="The Meditation Pass" img="rui-fish" ground="navy" lede={LEAD.lede}>
          <div className="btns" style={{ marginTop: 28 }}>
            <a className="btn btn-primary" href={site.links.meditationMonthly}>Start your free week — {site.prices.meditationMonthly}/mo</a>
            <a className="btn btn-ghost" href={dropin}>Drop in for {site.prices.dropin}</a>
          </div>
        </PageHero>
      </MeditationLead>

      {weeks.length > 0 && (
        <section className="evg-sec sand"><div className="wrap">
          <div className="evg-head">
            <div><span className="eyebrow">A different door each week</span><h2>The next four Mondays</h2></div>
            <span className="aside">All at 12pm ET · shown in your own time zone on the dashboard</span>
          </div>
          <div className="evg-weeks">
            {weeks.map((e, i) => {
              const thisWeek = i === 0 && Date.parse(e.date + 'T12:00:00Z') - Date.parse(today + 'T12:00:00Z') < 7 * 864e5;
              return (
                <div key={e.id || e.date} className={`evg-week${i === 0 ? ' now' : ''}`}>
                  <div className="top"><span className="d">{longDate(e.date).split(', ')[1]}</span>{thisWeek && <span className="tag">This week</span>}</div>
                  <span className="chip">{streamOf(e.title) || 'Meditation Monday'}</span>
                  <div className="t">{e.public_note || e.summary || 'Weekly guided sit'}</div>
                  <div className="w">{withNames(e.teachers) || 'Wisdom School faculty'}</div>
                  <a href={dropin}>Drop in · {site.prices.dropin} →</a>
                </div>
              );
            })}
          </div>
        </div></section>
      )}

      <section className="evg-sec"><div className="wrap">
        <div className="evg-head"><div><span className="eyebrow">How the free week works</span><h2>Try a Monday on us.</h2></div></div>
        <div className="mp-steps">
          {STEPS.map(([h, t], i) => <div key={h}><div className="n">{i + 1}</div><h3>{h}</h3><p>{t.replace('{meditationMonthly}', site.prices.meditationMonthly)}</p></div>)}
        </div>
      </div></section>

      <section className="evg-sec pine"><div className="wrap">
        <div className="evg-head">
          <div><span className="eyebrow">Can’t wait for Monday?</span><h2>Recent sessions</h2></div>
          <span className="aside">The first 5 minutes of every replay are free.</span>
        </div>
        {replays.length === 0 ? <p className="evg-empty">Recent session replays will appear here soon.</p> : (
          <div className="evg-replays">
            {replays.map(e => (
              <article key={e.id || e.date}>
                <ReplayPlayer videoId={e.video_id} title={e.title} previewMinutes={Number(e.preview_minutes) || 5} offer={offer} />
                <div className="meta">{[streamOf(e.title), longDate(e.date)].filter(Boolean).join(' · ')}</div>
                <h3>{e.public_note || e.summary || 'Meditation Monday'}</h3>
                {withNames(e.teachers) && <div className="w">{withNames(e.teachers)}</div>}
              </article>
            ))}
          </div>
        )}
      </div></section>

      <section className="evg-sec"><div className="wrap">
        <div className="evg-head"><div><span className="eyebrow">Why a weekly sit</span><h2>One fixed hour that <em>holds the rest of the week.</em></h2></div></div>
        <div className="evg-benefits">{BENEFITS.map(([h, t]) => <div key={h}><h3>{h}</h3><p>{t}</p></div>)}</div>
      </div></section>

      <section className="evg-sec sand" id="plans"><div className="wrap">
        <div className="evg-head evg-center"><div><span className="eyebrow">Ways to sit with us</span><h2>Drop in once, or make it weekly</h2></div></div>
        <PassPlansEvg prices={site.prices} links={site.links} next={next ? `${streamOf(next.title) || 'Meditation Monday'}${withNames(next.teachers) ? ` with ${withNames(next.teachers)}` : ''}, ${longDate(next.date)},` : ''} />
      </div></section>

      <section className="evg-sec"><div className="wrap">
        <div className="evg-faq">
          <h2>Questions</h2>
          {FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </div></section>

      <FinalBand events={leadEvents} serverNow={serverNow} label="Next sit" param="offer"
        buttons={[['Start your free week', site.links.meditationMonthly], [`Drop in · ${site.prices.dropin}`, dropin]]} />
    </>
  );
}
