// What Ops proposes for a person to approve, kept on the "Ads Proposals" tab (so it shows who said yes, and when).
// Today: the day-8 fail-early rule for pay-what-you-can campaigns (rules in adsfail.js). Approving pauses the campaign
// and moves every later slot a week earlier, on the ads schedule AND on the site's pay-what-you-can windows, so the
// landing pages and checkouts follow the ads. Meta changes only happen when ADS_AUTOSTART=live.
import { readPlain, addPlain, updatePlain, createTab } from './store';
import { ADS_PROPOSALS_COLUMNS } from './sitetables';
import { metaClient } from './meta';
import { toCampaign } from './ads';
import { dayEightDue, judge, planShift } from './adsfail';
import { refreshSite } from './refresh';
import { judgePass, mondayAd, mondayAdDue, nextMonday } from './adspass';

const TAB = 'Ads Proposals', WINDOWS = 'Site PWYC Windows', SCHEDULE = 'Ads Schedule';

export async function readProposals() {
  try { return (await readPlain(TAB)).rows.map(r => ({ id: r.row, ...r.values, plan: r.values.plan })); }
  catch (e) { if (/\(400\)|: 400/.test(e.message)) return []; throw e; }
}
async function ensureTab() { try { await readPlain(TAB); } catch (e) { if (/\(400\)|: 400/.test(e.message)) await createTab(TAB, ADS_PROPOSALS_COLUMNS); else throw e; } }

// The 8th-morning check for every running pay-what-you-can campaign that hasn't had one.
// A pass is recorded too (status "passed") so it isn't judged again tomorrow. → [{ c, failed, why, spend, ret, proposalId? }]
export async function runDayEight({ rows, client, today, who = 'Ads morning check' }) {
  const due = rows.map(r => toCampaign(r.values, r.row)).filter(c => c.metaId && dayEightDue(c, today));
  if (!due.length) return [];
  const have = await readProposals();
  const out = [];
  for (const c of due) {
    if (have.some(p => String(p.campaign_row) === String(c.row) && p.kind === 'fail-early')) continue;
    let adsets, insights;
    try { [{ adsets }, insights] = await Promise.all([client.campaign(c.metaId), client.insights7(c.metaId)]); } catch { continue; } // try again tomorrow
    const j = judge({ adsets, insights });
    await ensureTab();
    const base = { created: new Date().toISOString(), campaign: c.campaign, campaign_row: String(c.row), kind: 'fail-early', why: j.why, plan: '' };
    const id = await addPlain(TAB, { ...base, status: j.failed ? 'pending' : 'passed' }, { who });
    out.push({ c, ...j, proposalId: id });
  }
  if (out.length) refreshSite(); // the Ads page and Today must see the new proposals now, not in a minute
  return out;
}

// The Meditation Pass check: judged on cost per drop-in or trial. Over the limit → a proposal to pause it (one at a time per campaign).
// → [{ c, state, why, trialsMissing, proposalId? }]
export async function runPass({ rows, client, settings, today, who = 'Ads morning check' }) {
  const live = rows.map(r => toCampaign(r.values, r.row)).filter(c => c.kind === 'pass' && c.status === 'running' && c.metaId && (!c.ends || today <= c.ends));
  if (!live.length) return [];
  const have = await readProposals();
  const out = [];
  for (const c of live) {
    let insights;
    try { insights = await client.insightsPass(c.metaId); } catch { continue; }
    const j = judgePass({ insights, settings });
    const item = { c, state: j.state, why: j.why, trialsMissing: j.trialsMissing };
    if (j.state === 'over' && !have.some(p => p.kind === 'pass-cost' && String(p.campaign_row) === String(c.row) && ['pending', 'applying'].includes(p.status))) {
      await ensureTab();
      item.proposalId = await addPlain(TAB, { created: new Date().toISOString(), campaign: c.campaign, campaign_row: String(c.row), kind: 'pass-cost', why: j.why, plan: '', status: 'pending' }, { who });
    }
    out.push(item);
  }
  if (out.some(o => o.proposalId)) refreshSite();
  return out;
}

// The weekly "This Monday with [teacher]" ad, drafted from Wednesday for the coming Meditation Monday, once per Monday.
// events: the Master Schedule. → [{ ad, proposalId }]
export async function runMondayAd({ events, today, who = 'Ads morning check' }) {
  if (!mondayAdDue(today)) return [];
  const date = nextMonday(today);
  const e = events.find(x => String(x.track).toUpperCase() === 'MM' && x.date === date);
  if (!e) return [];
  const have = await readProposals();
  if (have.some(p => p.kind === 'monday-ad' && p.campaign_row === date)) return [];
  const ad = mondayAd(e);
  await ensureTab();
  const proposalId = await addPlain(TAB, { created: new Date().toISOString(), campaign: ad.name, campaign_row: date, kind: 'monday-ad', why: ad.warning || ad.text, plan: JSON.stringify(ad), status: 'pending' }, { who });
  refreshSite();
  return [{ ad, proposalId }];
}

const when = () => new Date().toISOString();

// Approving a weekly Monday ad: a paused copy of the template ad goes into the Meditation Pass ad set (live only). It is never switched on here.
async function approveMondayAd(p, client, settings, who) {
  const ad = JSON.parse(p.plan || '{}');
  const tpl = String(settings.monday_template_ad || '').trim(), adset = String(settings.pass_adset || '').trim();
  if (!tpl || !adset) throw new Error('Set the template ad and the Meditation Pass ad set in Ads › Settings first, then approve again.');
  const r = await client.copyAd(tpl, adset, ad.name);
  await updatePlain(TAB, p.id, { status: 'approved', decided_by: who, decided_at: when(), plan: JSON.stringify({ ...ad, metaAdId: r.id || '' }) }, { who });
  refreshSite();
  return { status: 'approved', ad: ad.name, dry: r.dry, kind: 'monday-ad' };
}
// Approving a Pass pause: pause the campaign in Meta and mark it stopped on the schedule
async function approvePassPause(p, client, who) {
  const { rows } = await readPlain(SCHEDULE);
  const r = rows.find(x => x.row === Number(p.campaign_row));
  const c = r && toCampaign(r.values, r.row);
  if (!c) throw new Error('That campaign isn’t on the ads schedule any more.');
  const res = c.metaId ? await client.setStatus(c.metaId, 'PAUSED') : { dry: true };
  if (c.status !== 'stopped') await updatePlain(SCHEDULE, c.row, { status: 'stopped' }, { who });
  await updatePlain(TAB, p.id, { status: 'approved', decided_by: who, decided_at: when() }, { who });
  refreshSite();
  return { status: 'approved', paused: c.campaign, dry: res.dry, kind: 'pass-cost' };
}



// A person's yes or no on a proposal. Approving is safe to retry: the plan is saved first and each step checks where it got to.
export async function decide(id, decision, { who, today, fetchImpl } = {}) {
  const p = (await readProposals()).find(x => x.id === Number(id));
  if (!p) throw new Error('That proposal isn’t on the list any more.');
  if (!['pending', 'applying'].includes(p.status)) throw new Error(`It was already ${p.status}.`);
  if (decision === 'dismiss') {
    await updatePlain(TAB, p.id, { status: 'dismissed', decided_by: who, decided_at: when() }, { who });
    refreshSite();
    return { status: 'dismissed' };
  }
  if (decision !== 'approve') throw new Error('Approve or dismiss.');

  const client = metaClient(fetchImpl);
  if (p.kind === 'pass-cost') return approvePassPause(p, client, who);
  if (p.kind === 'monday-ad') {
    const settings = Object.fromEntries((await readPlain('Ads Settings').catch(() => ({ rows: [] }))).rows.map(r => [r.values.key, r.values.value]));
    return approveMondayAd(p, client, settings, who);
  }
  let plan;
  if (p.status === 'applying') plan = JSON.parse(p.plan);
  else {
    const rows = (await readPlain(SCHEDULE)).rows;
    let windowRows;
    try { windowRows = (await readPlain(WINDOWS)).rows; }
    catch { throw new Error('The site’s pay-what-you-can windows aren’t in the sheet yet. In Settings, open “Pay-what-you-can windows” and press Create it, so the site follows the new dates, then try again.'); }
    plan = planShift(rows, Number(p.campaign_row), today, windowRows);
    await updatePlain(TAB, p.id, { plan: JSON.stringify(plan), status: 'applying' }, { who });
  }

  // 1 Meta: pause the failed one, move the end of each later one (dry runs unless ADS_AUTOSTART=live)
  if (plan.failed.metaId) await client.setStatus(plan.failed.metaId, 'PAUSED');
  for (const s of plan.shifts) if (s.metaId && s.to.ends) await client.setStopTime(s.metaId, s.to.ends);
  // 2 The ads schedule and the site's windows. Each row is only written if it still holds the old dates (so a retry never shifts twice).
  const step = async (tab, row, from, to, extra = {}) => {
    const cur = (await readPlain(tab)).rows.find(r => r.row === row)?.values || {};
    const now = Object.fromEntries(Object.keys(to).map(k => [k, String(cur[k] || '').trim()]));
    if (Object.keys(to).every(k => now[k] === to[k])) return;                       // already done
    if (Object.keys(from).some(k => now[k] !== String(from[k] || ''))) throw new Error(`${cur.campaign || cur.course || `Row ${row}`} was changed by someone else. Nothing more was moved; dismiss this proposal and look at the schedule.`);
    await updatePlain(tab, row, { ...to, ...extra }, { before: Object.fromEntries(Object.keys({ ...to }).map(k => [k, cur[k]])), who });
  };
  await step(SCHEDULE, plan.failed.row, { ends: plan.failed.from.ends }, { ends: plan.failed.to.ends }, { status: 'stopped' });
  for (const s of plan.shifts) await step(SCHEDULE, s.row, s.from, s.to);
  for (const w of plan.windows) await step(WINDOWS, w.row, w.from, w.to);
  await updatePlain(TAB, p.id, { status: 'approved', decided_by: who, decided_at: when() }, { who });
  refreshSite();
  return { status: 'approved', paused: plan.failed.campaign, moved: plan.shifts.length, windows: plan.windows.length, dry: !process.env.ADS_AUTOSTART || process.env.ADS_AUTOSTART !== 'live' };
}
