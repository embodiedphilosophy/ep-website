import PageHero from '@/components/PageHero';
import ReplayPlayer from '@/components/ReplayPlayer';
import { PassHeroA, PassPlansA, PassFinalA } from '@/components/PassFacelift';
import { MPA_CSS, Tag, streamColour, streamOf } from '@/components/PassFaceliftParts';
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
  ['Sit with us on Monday', 'The Zoom link arrives an hour before, and it’s always on your dashboard.'],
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
// The Meditation Resolution strip under the hero shows until the symposium's last day
const MEDRES_UNTIL = '2027-01-05';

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

  const next4 = weeks.map((e, i) => ({ e, stream: streamOf(e.title), thisWeek: i === 0 && Date.parse(e.date + 'T12:00:00Z') - Date.parse(today + 'T12:00:00Z') < 7 * 864e5 }));

  return (
    <div className="mpa">
      <style>{MPA_CSS}</style>
      <PassHeroA events={leadEvents} copy={LEAD} offers={offers} serverNow={serverNow}>
        <PageHero eyebrow="Meditation Mondays" title="The Meditation Pass" img="rui-fish" ground="navy" lede={LEAD.lede}>
          <div className="btns" style={{ marginTop: 28 }}>
            <a className="btn btn-primary" href={site.links.meditationMonthly}>Start your free week — {site.prices.meditationMonthly}/mo</a>
            <a className="btn btn-ghost" href={dropin}>Drop in for {site.prices.dropin}</a>
          </div>
        </PageHero>
      </PassHeroA>

      {today <= MEDRES_UNTIL && (
        <section className="mpa-medres"><div className="mpa-wrap">
          <div className="l">
            <Tag small bg="#D5A13B" fg="#1B1714">Meditation Resolution 2027</Tag>
            <span className="t">Begin the year with five days of practice. Mondays pick up again January 4.</span>
          </div>
          <a href="/lp/meditation-resolution">See the symposium →</a>
        </div></section>
      )}

      {next4.length > 0 && (
        <section className="mpa-sec"><div className="mpa-wrap">
          <div className="mpa-head">
            <Tag>A different door each week</Tag>
            <h2>The next four Mondays</h2>
            <p>All at 12pm ET · shown in your own time zone on the dashboard</p>
          </div>
          <div className="mpa-weeks">
            {next4.map(({ e, stream, thisWeek }) => (
              <div key={e.id || e.date} className="mpa-week">
                <div className="d">{longDate(e.date).split(', ')[1]}</div>
                <div className="s"><Tag small bg={streamColour(stream)} fg="#1B1714">{stream || 'Meditation Monday'}</Tag>{thisWeek && <span className="now">THIS WEEK</span>}</div>
                <div className="w">{e.public_note || e.summary || 'Weekly guided sit'} · {withNames(e.teachers) || 'Wisdom School faculty'}</div>
                <a href={dropin}>Drop in · {site.prices.dropin} →</a>
              </div>
            ))}
          </div>
        </div></section>
      )}

      <section className="mpa-sec tint"><div className="mpa-wrap">
        <div className="mpa-head"><Tag>How the free week works</Tag><h2>Try a Monday on us.</h2></div>
        <div className="mpa-steps">
          {STEPS.map(([h, t], i) => <div key={h}><div className="n">{i + 1}</div><h3>{h}</h3><p>{t.replace('{meditationMonthly}', site.prices.meditationMonthly)}</p></div>)}
        </div>
      </div></section>

      <section className="mpa-sec" id="plans"><div className="mpa-wrap">
        <div className="mpa-head"><Tag>Ways to sit with us</Tag><h2>Drop in once, or make it weekly</h2></div>
        <PassPlansA prices={site.prices} links={site.links} next={next ? `${streamOf(next.title) || 'Meditation Monday'}${withNames(next.teachers) ? ` with ${withNames(next.teachers)}` : ''}, ${longDate(next.date)},` : ''} />
      </div></section>

      <section className="mpa-sec" style={{ paddingTop: 24 }}><div className="mpa-wrap">
        <div className="mpa-head">
          <Tag>Can’t wait for Monday?</Tag>
          <h2>Recent sessions</h2>
          <p>The first 5 minutes of every replay are free.</p>
        </div>
        {replays.length === 0 ? <p className="mpa-empty">Recent session replays will appear here soon.</p> : (
          <div className="mpa-replays">
            {replays.map(e => (
              <article key={e.id || e.date} className="mpa-replay">
                <ReplayPlayer videoId={e.video_id} title={e.title} previewMinutes={Number(e.preview_minutes) || 5} offer={offer} />
                <div className="body">
                  <div className="row"><Tag small bg={streamColour(streamOf(e.title))} fg="#1B1714">{streamOf(e.title) || 'Meditation Monday'}</Tag><span className="date">{longDate(e.date)}</span></div>
                  <h3>{e.public_note || e.summary || 'Meditation Monday'}</h3>
                  {withNames(e.teachers) && <div className="who">{withNames(e.teachers)}</div>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div></section>

      <section className="mpa-sec tint"><div className="mpa-wrap">
        <div className="mpa-head"><Tag bg="#2A2350">Why a weekly sit</Tag><h2>One fixed hour that holds <em>the rest of the week.</em></h2></div>
        <div className="mpa-benefits">{BENEFITS.map(([h, t]) => <div key={h}><h3>{h}</h3><p>{t}</p></div>)}</div>
      </div></section>

      <section className="mpa-sec"><div className="mpa-wrap">
        <div className="mpa-faq">
          <h2>Questions</h2>
          <div className="list">{FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
      </div></section>

      <PassFinalA events={leadEvents} serverNow={serverNow}
        buttons={[['Start your free week', site.links.meditationMonthly], [`Drop in · ${site.prices.dropin}`, dropin]]} />
    </div>
  );
}
