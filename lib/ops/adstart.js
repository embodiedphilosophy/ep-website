// The morning auto-start. A paused draft campaign starts on its start date only if every check passes:
//   1 its landing page is live      2 its checkout is in its pay-what-you-can window (pay-what-you-can campaigns)
//   3 the pixel fired in the last 24 hours      4 it fits the spending ceiling (today and this month)
// Otherwise it stays paused and an alert says why. Pure rules here; the run and the Meta calls are below.
import { stateOf } from '../learn/pwycwindows';
import { toCampaign } from './ads';

export const DAY = 864e5;
const daysIn = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const dollars = n => `$${Math.round(n * 100) / 100}`.replace(/\.0+$/, '');

// ctx: { c (campaign), today 'YYYY-MM-DD', now ms, meta { status, daily }, page { ok, status }, windows, pixelMs, account { committedDaily, monthSpend }, settings { daily_ceiling, monthly_ceiling } }
// → { ok, reasons: [plain-English reasons it can't start] }
export function checkStart(ctx) {
  const { c, today, now, meta, page, windows, pixelMs, account, settings } = ctx, why = [];
  if (!c.metaId) return { ok: false, reasons: ['It has no Meta campaign ID yet, so there is nothing to switch on.'] };
  if (!meta) return { ok: false, reasons: ['Meta didn’t answer, so nothing was started.'] };
  if (meta.status !== 'PAUSED') return { ok: false, reasons: [`It isn’t a paused draft in Meta (it is ${String(meta.status).toLowerCase()}).`] };
  if (!meta.adsets.length) why.push('The campaign has no ad sets.');
  if (c.ends && c.ends < today) why.push('Its end date has passed.');
  // 1 landing page
  if (!c.landing) why.push('No landing page is listed for it on the ads schedule.');
  else if (!page?.ok) why.push(`Its landing page (${c.landing}) isn’t live${page?.status ? ` (it answered ${page.status})` : ''}.`);
  // 2 checkout window (pay-what-you-can campaigns): open now, and open through the campaign's last day
  if (c.kind === 'pwyc') {
    const st = stateOf(windows, c.slug, now);
    if (st.scheduled) {
      const w = st.current;
      if (!w) why.push('Its pay-what-you-can checkout isn’t open today.');
      else if (c.ends && w.ends < c.ends) why.push(`Its pay-what-you-can checkout closes ${w.ends}, before the campaign ends ${c.ends}.`);
    }
  }
  // 3 pixel
  if (!pixelMs) why.push('Meta has never seen the pixel fire.');
  else if (now - pixelMs > DAY) why.push('The pixel hasn’t fired in the last 24 hours.');
  // 4 spending ceiling
  const dayCap = Number(settings.daily_ceiling), monthCap = Number(settings.monthly_ceiling);
  if (!(dayCap > 0) || !(monthCap > 0)) why.push('The daily and monthly spending ceilings aren’t set yet (Ads › Settings).');
  else if (account) {
    const [y, m, d] = today.split('-').map(Number), left = daysIn(y, m) - d + 1;
    const dailyAfter = account.committedDaily + meta.daily, monthAfter = account.monthSpend + dailyAfter * left;
    if (dailyAfter > dayCap) why.push(`It would take daily spend to ${dollars(dailyAfter)}, over the ${dollars(dayCap)} ceiling.`);
    if (monthAfter > monthCap) why.push(`It would take this month’s spend to about ${dollars(monthAfter)}, over the ${dollars(monthCap)} ceiling.`);
  } else why.push('Meta didn’t say what is already running, so the ceiling can’t be checked.');
  return { ok: why.length === 0, reasons: why };
}

// The campaigns due this morning: a paused draft (status built) whose start date is today or earlier and that hasn't ended
export const dueToday = (rows, today) => rows.map(r => toCampaign(r.values || r, r.row))
  .filter(c => c.campaign && c.status === 'built' && c.starts && c.starts <= today && (!c.ends || c.ends >= today));

// deps: { rows, settings, windows, client, checkPage(path) → { ok, status }, pixelId, today, now, live, start(c, meta) , alert }
// Returns what happened to each due campaign: started | would-start | held (with reasons).
export async function runAutoStart(deps) {
  const { rows, settings, windows, client, checkPage, pixelId, today, now, live, onStart } = deps;
  const due = dueToday(rows, today), out = [];
  if (!due.length) return out;
  const on = /^(yes|true|on)$/i.test(String(settings.autostart || '').trim());
  let pixelMs = 0, account = null, pixelErr = '';
  try { pixelMs = await client.pixelLastFired(pixelId); } catch (e) { pixelErr = e.message; }
  try { account = await client.account(); } catch { account = null; }
  // Campaigns started earlier in this run count against the ceiling for the ones after them
  for (const c of due) {
    let meta = null; try { meta = c.metaId ? await client.campaign(c.metaId) : null; } catch { meta = null; }
    const page = c.landing ? await checkPage(c.landing).catch(() => ({ ok: false, status: 0 })) : null;
    const r = checkStart({ c, today, now, meta, page, windows, pixelMs, account, settings });
    if (!on) { out.push({ c, action: 'held', reasons: ['Auto-start is switched off (Ads › Settings), so it stays paused.', ...r.reasons] }); continue; }
    if (!r.ok) { out.push({ c, action: 'held', reasons: r.reasons }); continue; }
    const res = await client.setStatus(c.metaId, 'ACTIVE');
    if (account) account = { ...account, committedDaily: account.committedDaily + meta.daily };
    await onStart?.(c, { live: !res.dry });
    out.push({ c, action: res.dry ? 'would-start' : 'started', reasons: [], daily: meta.daily });
  }
  return out;
}
