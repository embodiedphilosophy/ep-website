// Ops' connection to Meta's Marketing API (Graph). Reads are plain GETs. The one write, switching a campaign on or
// off, only happens when ADS_AUTOSTART=live; otherwise it is a dry run that says what it would have done.
// Vercel: META_ADS_TOKEN (a token that can read insights and manage ads), META_AD_ACCOUNT_ID (act_123…),
//         NEXT_PUBLIC_META_PIXEL_ID (already set for the site). Tests: META_GRAPH_BASE points at scripts/ops-test/meta-mock.mjs.
const BASE = () => process.env.META_GRAPH_BASE || 'https://graph.facebook.com/v21.0';
export const adsLive = () => process.env.ADS_AUTOSTART === 'live';
export const metaConfigured = () => !!(process.env.META_ADS_TOKEN && process.env.META_AD_ACCOUNT_ID);
const acct = () => { const a = String(process.env.META_AD_ACCOUNT_ID || ''); return a.startsWith('act_') ? a : `act_${a}`; };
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
      const [c, sets] = await Promise.all([get(id, { fields: 'name,status,end_time' }), get(`${id}/adsets`, { fields: 'effective_status,daily_budget', limit: '100' })]);
      const adsets = (sets.data || []).map(s => ({ id: s.id, status: s.effective_status, daily: money(s.daily_budget) }));
      return { id, name: c.name, status: c.status, endTime: c.end_time || '', adsets, daily: adsets.reduce((n, s) => n + s.daily, 0) };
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
    // Switch a campaign on or off. Dry run unless ADS_AUTOSTART=live.
    async setStatus(id, status) {
      if (!adsLive()) return { dry: true, id, status };
      const res = await f(`${BASE()}/${id}`, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ status, access_token: process.env.META_ADS_TOKEN || '' }) });
      if (!res.ok) throw new Error(`Meta couldn’t set ${id} to ${status}: ${res.status}`);
      return { dry: false, id, status };
    },
  };
}
