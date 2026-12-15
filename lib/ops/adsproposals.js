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

const when = () => new Date().toISOString();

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
