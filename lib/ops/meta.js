// Ops' connection to Meta's Marketing API (Graph). Reads are plain GETs. The one write, switching a campaign on or
// off, only happens when ADS_AUTOSTART=live; otherwise it is a dry run that says what it would have done.
// Vercel: META_ADS_TOKEN (a token that can read insights and manage ads), META_AD_ACCOUNT_ID (act_123…),
//         NEXT_PUBLIC_META_PIXEL_ID (already set for the site). Tests: META_GRAPH_BASE points at scripts/ops-test/meta-mock.mjs.
const BASE = () => process.env.META_GRAPH_BASE || 'https://graph.facebook.com/v21.0';
export const adsLive = () => process.env.ADS_AUTOSTART === 'live';
export const metaConfigured = () => !!(process.env.META_ADS_TOKEN && process.env.META_AD_ACCOUNT_ID);
const acct = () => { const a = String(process.env.META_AD_ACCOUNT_ID || ''); return a.startsWith('act_') ? a : `act_${a}`; };
// 23:59:59 New York time on a YYYY-MM-DD day, as an ISO time with its offset (EST or EDT)
export function etEndOfDay(day) {
  const off = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', timeZoneName: 'shortOffset' }).formatToParts(new Date(`${day}T17:00:00Z`)).find(p => p.type === 'timeZoneName').value; // GMT-5
  const h = Number(off.replace('GMT', '')) || 0;
  return `${day}T23:59:59${h < 0 ? '-' : '+'}${String(Math.abs(h)).padStart(2, '0')}:00`;
}
const money = cents => Number(cents || 0) / 100;

// → an object with what the morning rules need. `f` is the fetch to use (tests pass a stand-in).
export function metaClient(f = fetch) {
  const get = async (path, params = {}) => {
    const q = new URLSearchParams({ ...params, access_token: process.env.META_ADS_TOKEN || '' });
    const res = await f(`${BASE()}/${path}?${q}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Meta ${path.split('/')[0]}: ${res.status}`);
    return res.json();
  };
  return {
    // A campaign: its status (PAUSED, ACTIVE…), its ad sets and their daily budgets in dollars
    async campaign(id) {
      const [c, sets] = await Promise.all([get(id, { fields: 'name,status,stop_time' }), get(`${id}/adsets`, { fields: 'effective_status,daily_budget', limit: '100' })]);
      const adsets = (sets.data || []).map(s => ({ id: s.id, status: s.effective_status, daily: money(s.daily_budget) }));
      return { id, name: c.name, status: c.status, stopTime: c.stop_time || '', adsets, daily: adsets.reduce((n, s) => n + s.daily, 0) };
    },
    // When the pixel last fired (ms since 1970), or 0
    async pixelLastFired(pixelId) { const p = await get(pixelId, { fields: 'last_fired_time' }); return p.last_fired_time ? Date.parse(p.last_fired_time) : 0; },
    // What the account has committed per day on ad sets that are on now, and spent so far this month and today
    async account() {
      const [on, month, today] = await Promise.all([
        get(`${acct()}/adsets`, { fields: 'daily_budget', effective_status: JSON.stringify(['ACTIVE']), limit: '500' }),
        get(`${acct()}/insights`, { fields: 'spend', date_preset: 'this_month' }),
        get(`${acct()}/insights`, { fields: 'spend', date_preset: 'today' }),
      ]);
      return { committedDaily: (on.data || []).reduce((n, s) => n + money(s.daily_budget), 0), monthSpend: Number(month.data?.[0]?.spend || 0), todaySpend: Number(today.data?.[0]?.spend || 0) };
    },
    // What a campaign returned over the last 7 days (not counting today): spend and purchase value, in dollars
    async insights7(id) {
      const j = await get(`${id}/insights`, { fields: 'spend,action_values', date_preset: 'last_7d' });
      const d = j.data?.[0] || {}, av = d.action_values || [];
      const pick = ['omni_purchase', 'purchase', 'offsite_conversion.fb_pixel_purchase'].map(t => av.find(a => a.action_type === t)).find(Boolean);
      return { spend: Number(d.spend || 0), value: Number(pick?.value || 0) };
    },
    // Counts for the Meditation Pass over the last 7 days: spend, trial starts and purchases (drop-ins)
    async insightsPass(id) {
      const j = await get(`${id}/insights`, { fields: 'spend,actions', date_preset: 'last_7d' });
      const d = j.data?.[0] || {}, act = d.actions || [];
      const count = types => Number(types.map(t => act.find(a => a.action_type === t)).find(Boolean)?.value || 0);
      return { spend: Number(d.spend || 0), trials: count(['omni_start_trial', 'start_trial_total', 'offsite_conversion.fb_pixel_start_trial']), purchases: count(['omni_purchase', 'purchase', 'offsite_conversion.fb_pixel_purchase']) };
    },
    // A paused copy of a template ad inside an ad set, named. Dry run unless ADS_AUTOSTART=live.
    async copyAd(adId, adsetId, name) {
      if (!adsLive()) return { dry: true, id: '' };
      const post = async (path, params) => {
        const res = await f(`${BASE()}/${path}`, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ ...params, access_token: process.env.META_ADS_TOKEN || '' }) });
        if (!res.ok) throw new Error(`${path.split('/')[0]}: ${res.status}`);
        return res.json();
      };
      const copy = await post(`${adId}/copies`, { adset_id: adsetId, status_option: 'PAUSED' });
      const id = copy.copied_ad_id || copy.id;
      if (!id) throw new Error('Meta didn’t say which ad it made');
      await post(id, { name, status: 'PAUSED' });
      return { dry: false, id };
    },
    // Move a campaign's last day (end of that day, New York time). Dry run unless ADS_AUTOSTART=live.
    async setStopTime(id, day) {
      if (!adsLive()) return { dry: true, id, day };
      const res = await f(`${BASE()}/${id}`, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ stop_time: etEndOfDay(day), access_token: process.env.META_ADS_TOKEN || '' }) });
      if (!res.ok) throw new Error(`Meta couldn’t move the end of ${id}: ${res.status}`);
      return { dry: false, id, day };
    },
    // A paused copy of a template campaign (with its ad sets and ads), named and ending when asked. Dry run unless ADS_AUTOSTART=live.
    async copyCampaign(templateId, name, endDay) {
      if (!adsLive()) return { dry: true, id: '' };
      const post = async (path, params) => {
        const res = await f(`${BASE()}/${path}`, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ ...params, access_token: process.env.META_ADS_TOKEN || '' }) });
        if (!res.ok) throw new Error(`${path.split('/')[0]}: ${res.status}`);
        return res.json();
      };
      const copy = await post(`${templateId}/copies`, { deep_copy: 'true', status_option: 'PAUSED' });
      const id = copy.copied_campaign_id || copy.id;
      if (!id) throw new Error('Meta didn’t say which campaign it made');
      await post(id, { name, ...(endDay ? { stop_time: etEndOfDay(endDay) } : {}), status: 'PAUSED' });
      return { dry: false, id };
    },
    // Switch a campaign on or off. Dry run unless ADS_AUTOSTART=live.
    async setStatus(id, status) {
      if (!adsLive()) return { dry: true, id, status };
      const res = await f(`${BASE()}/${id}`, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ status, access_token: process.env.META_ADS_TOKEN || '' }) });
      if (!res.ok) throw new Error(`Meta couldn’t set ${id} to ${status}: ${res.status}`);
      return { dry: false, id, status };
    },
  };
}
