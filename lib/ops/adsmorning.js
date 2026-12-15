// The 8:30 morning run and the Stop button. Reads the Ads Schedule and Ads Settings tabs, asks Meta (read only
// unless ADS_AUTOSTART=live), applies the rules in adstart.js, writes status changes through store.js (so the
// Change Log records them), and builds the digest. Nothing here starts a campaign unless ADS_AUTOSTART=live
// AND the sheet's Auto-start setting is Yes AND every check passes.
import { readPlain, updatePlain, ensureColumns } from './store';
import { getWindows } from '../learn/pwycwindows';
import { loadTeam } from '../calendar';
import { metaClient, adsLive, metaConfigured } from './meta';
import { runAutoStart } from './adstart';
import { toCampaign } from './ads';
import { sendEmail, layout, button, esc } from './email';
import { refreshSite } from './refresh';
import { canEditAds } from './nav';
import { runDayEight, runPass, runMondayAd } from './adsproposals';
import { loadCalendar } from '../calendar';
import { planWisdomDrafts, makeDrafts, draftsOn } from './adsdrafts';
import { addPlain, ensureColumns as ensureCols } from './store';
import { AD_COLUMNS } from './ads';

const SITE = () => (process.env.ADS_SITE_BASE || 'https://embodiedphilosophy.com').replace(/\/$/, '');
const settingsOf = async () => Object.fromEntries((await readPlain('Ads Settings').catch(() => ({ rows: [] }))).rows.map(r => [r.values.key, r.values.value]));
const checkPage = async path => { const res = await fetch(SITE() + path, { redirect: 'follow', cache: 'no-store' }); return { ok: res.status === 200, status: res.status }; };

export async function runMorning({ today, now = Date.now(), base = '', send = true, fetchImpl } = {}) {
  const { rows } = await readPlain('Ads Schedule');
  const settings = await settingsOf();
  const live = adsLive();
  const client = metaClient(fetchImpl);
  if (!metaConfigured() && !process.env.META_GRAPH_BASE) return { results: [], note: 'Meta isn’t connected (META_ADS_TOKEN, META_AD_ACCOUNT_ID).' };
  const results = await runAutoStart({
    rows, settings, windows: await getWindows(), client, checkPage, pixelId: process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || '', today, now, live,
    onStart: async c => {
      await ensureColumns('Ads Schedule', ['started']);
      await updatePlain('Ads Schedule', c.row, { status: 'running', started: new Date(now).toISOString() }, { who: 'Ads morning start' });
    },
  });
  if (results.some(r => r.action === 'started')) refreshSite();
  // The day-8 check on pay-what-you-can campaigns that have run a week (re-read: the starts above changed the sheet)
  const dayEight = await runDayEight({ rows: (await readPlain('Ads Schedule')).rows, client, today }).catch(e => { console.error('Day-8 check failed', e.message); return []; });
  // Wisdom School lecture drafts (off until Ads › Settings › Make Wisdom School drafts is Yes)
  const drafts = draftsOn(settings) ? await runDrafts({ today, client, settings }).catch(e => { console.error('Drafts failed', e.message); return []; }) : [];
  // Meditation Pass: judged on cost per drop-in or trial, plus the weekly Monday ad drafted for a yes
  const pass = await runPass({ rows: (await readPlain('Ads Schedule')).rows, client, settings, today }).catch(e => { console.error('Pass check failed', e.message); return []; });
  const monday = await runMondayAd({ events: await loadCalendar({ fresh: true }).catch(() => []), today }).catch(e => { console.error('Monday ad failed', e.message); return []; });
  const extra = { pass, monday };
  const digest = results.length || dayEight.length || drafts.length || pass.length || monday.length ? await sendDigest(results, { base, send, today, dayEight, drafts, ...extra }) : { sent: false, reason: 'Nothing was due.' };
  return { live, results: results.map(r => ({ row: r.c.row, campaign: r.c.campaign, action: r.action, reasons: r.reasons })),
    drafts: drafts.map(d => ({ campaign: d.campaign, row: d.row, metaId: d.metaId, dry: d.dry, error: d.error })),
    pass: pass.map(p => ({ row: p.c.row, campaign: p.c.campaign, state: p.state, why: p.why, trialsMissing: p.trialsMissing, proposalId: p.proposalId })),
    monday: monday.map(m => ({ date: m.ad.date, name: m.ad.name, warning: m.ad.warning })),
    dayEight: dayEight.map(d => ({ row: d.c.row, campaign: d.c.campaign, failed: d.failed, why: d.why })), digest };
}

// Makes the Wisdom School drafts that are due (see adsdrafts.js)
async function runDrafts({ today, client, settings }) {
  const [events, { rows }] = await Promise.all([loadCalendar({ fresh: true }), readPlain('Ads Schedule')]);
  const plans = planWisdomDrafts({ events, rows, settings, today });
  if (!plans.length) return [];
  await ensureCols('Ads Schedule', AD_COLUMNS);
  const made = await makeDrafts({ plans, settings, client, addRow: values => addPlain('Ads Schedule', values, { who: 'Ads draft maker' }) });
  if (made.length) refreshSite();
  return made;
}

export function digestHtml(results, base, dayEight = [], drafts = [], { pass = [], monday = [] } = {}) {
  const link = row => `${base}/ops/ads?stop=${row}`;
  const part = (title, list, f) => list.length ? `<h3 style="margin:18px 0 6px">${esc(title)}</h3>${list.map(f).join('')}` : '';
  const started = results.filter(r => r.action === 'started'), would = results.filter(r => r.action === 'would-start'), held = results.filter(r => r.action === 'held');
  return layout('Ads this morning',
    part('Started', started, r => `<p><b>${esc(r.c.campaign)}</b>, ${r.daily ? `$${r.daily} a day` : 'now on'}.<br><a href="${esc(link(r.c.row))}">Stop it</a> (opens Ops; you stop it in one press)</p>`)
    + part('Would have started (a dry run: nothing was switched on)', would, r => `<p><b>${esc(r.c.campaign)}</b> passed every check.</p>`)
    + part('Held, still paused', held, r => `<p><b>${esc(r.c.campaign)}</b><br>${r.reasons.map(esc).join('<br>')}</p>`)
    + part('Day-8 check: needs a yes', dayEight.filter(d => d.failed), d => `<p><b>${esc(d.c.campaign)}</b> has failed. ${esc(d.why)}<br>Pausing it moves every later course a week earlier. <a href="${esc(`${base}/ops/ads#proposals`)}">Review and approve</a></p>`)
    + part('Day-8 check: passed', dayEight.filter(d => !d.failed), d => `<p><b>${esc(d.c.campaign)}</b>. ${esc(d.why)}</p>`)
    + part('Drafts made: check them, then set each to built', drafts, d => `<p><b>${esc(d.campaign)}</b>${d.error ? `<br>${esc(d.error)}` : d.dry ? '<br>Schedule row only (a dry run: nothing was copied in Meta).' : '<br>A paused copy of the template is in Meta.'}</p>`)
    + part('Meditation Pass', pass, r => `<p><b>${esc(r.c.campaign)}</b>. ${esc(r.why)}${r.proposalId ? ` Over the limit: <a href="${esc(`${base}/ops/ads#proposals`)}">review and decide</a>.` : ''}${r.trialsMissing ? '<br>No free-trial starts are showing in Meta yet, so the site may not be sending the StartTrial event. Results are drop-ins only until it does.' : ''}</p>`)
    + part('This Monday’s ad: needs a yes', monday, m => `<p><b>${esc(m.ad.name)}</b><br>${esc(m.ad.text)}${m.ad.warning ? `<br><b>${esc(m.ad.warning)}</b>` : ''}<br><a href="${esc(`${base}/ops/ads#proposals`)}">Review and approve</a></p>`)
    + button(`${base}/ops/ads`, 'Open Ads'));
}

async function sendDigest(results, { base, send, today, dayEight = [], drafts = [], pass = [], monday = [] }) {
  if (!send || !process.env.RESEND_API_KEY) return { sent: false, reason: 'Email isn’t set up here.' };
  const team = await loadTeam().catch(() => []);
  const to = team.filter(canEditAds).map(t => t.email).filter(Boolean);
  if (!to.length) return { sent: false, reason: 'No director or Ads role to send to.' };
  const started = results.filter(r => r.action === 'started').length;
  await sendEmail({ to, subject: `Ads ${today}: ${started} started, ${results.filter(r => r.action === 'held').length} held${dayEight.some(d => d.failed) ? ', 1 needs your yes' : ''}${drafts.length ? `, ${drafts.length} draft${drafts.length === 1 ? '' : 's'} made` : ''}${monday.length ? ', Monday ad to approve' : ''}${pass.some(p => p.proposalId) ? ', Pass over its limit' : ''}`, html: digestHtml(results, base, dayEight, drafts, { pass, monday }) });
  return { sent: true, to: to.length };
}

// The Stop button: pause the campaign in Meta (live only) and mark it stopped on the schedule
export async function stopCampaign(row, { who, fetchImpl } = {}) {
  const { rows } = await readPlain('Ads Schedule');
  const r = rows.find(x => x.row === Number(row));
  if (!r) throw new Error('That campaign isn’t on the ads schedule.');
  const c = toCampaign(r.values, r.row);
  if (c.status !== 'running') throw new Error(`${c.campaign} isn’t running.`);
  if (!c.metaId) throw new Error(`${c.campaign} has no Meta campaign ID.`);
  const res = await metaClient(fetchImpl).setStatus(c.metaId, 'PAUSED');
  await updatePlain('Ads Schedule', c.row, { status: 'stopped' }, { who });
  refreshSite();
  return { campaign: c.campaign, dry: res.dry };
}
