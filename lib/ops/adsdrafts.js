// Wisdom School campaign drafts. For each monthly lecture (track WSML on the Master Schedule), Ops makes that lecture's
// campaign draft from a template campaign, and a 7-day retargeting draft for the people who bought the drop-in.
//   campaign:     starts 14 days before the lecture, ends on the lecture day (the doc's "ads run the two weeks before")
//   retargeting:  the 7 days after the lecture, for drop-in buyers, pointing at "join Wisdom School"
// Drafts are made `draft_lead_days` (default 14) before the campaign starts, so there is time to look at the ads. A draft is
// a paused copy in Meta (when ADS_AUTOSTART=live) and a row on the ads schedule with status "planned": it only becomes startable
// when a person sets it to "built" after checking it. Pure rules first; the run (Meta copy + sheet rows) after.
import { addDays } from './adsfail';
import { toCampaign } from './ads';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const short = d => `${MONTHS[Number(d.slice(5, 7)) - 1]} ${Number(d.slice(8, 10))}`;
const yes = v => /^(yes|true|on)$/i.test(String(v || '').trim());
export const draftsOn = settings => yes(settings.draft_wisdom);

// events: the Master Schedule ({ date, track, public_title }), rows: the ads schedule rows, settings: key → value.
// → [{ lecture, title, main: values|null, retarget: values|null }] (null = already on the schedule)
export function planWisdomDrafts({ events, rows, settings, today }) {
  const lead = Number(settings.draft_lead_days) > 0 ? Number(settings.draft_lead_days) : 14;
  const skip = String(settings.skip_lectures || '').split(/[\s,]+/).filter(Boolean);
  const have = rows.map(r => toCampaign(r.values || r, r.row));
  const out = [];
  for (const e of events.filter(e => String(e.track).toUpperCase() === 'WSML' && /^\d{4}-\d{2}-\d{2}$/.test(e.date || '')).sort((a, b) => a.date.localeCompare(b.date))) {
    const lecture = e.date, starts = addDays(lecture, -14);
    if (lecture < today || skip.includes(lecture) || today < addDays(starts, -lead)) continue;
    const name = `Wisdom School: ${short(lecture)} lecture`, rname = `Wisdom School: ${short(lecture)} drop-in retargeting`;
    const hasMain = have.some(c => c.kind === 'wisdom' && c.ends === lecture), hasRe = have.some(c => c.kind === 'retarget' && c.starts === addDays(lecture, 1));
    const title = String(e.public_title || '').trim();
    const note = when => `Draft made ${when ? 'from the template' : ''} ${today}.${title ? ` Lecture: ${title}.` : ''} Check the ads, then set it to built.`.replace(/\s+/g, ' ');
    out.push({
      lecture, title,
      main: hasMain ? null : { campaign: name, kind: 'wisdom', goal: 'Sales', starts, ends: lecture, feeds: 'Wisdom School or Plus', landing: '/wisdom-school', status: 'planned', note: note(true) },
      retarget: hasRe ? null : { campaign: rname, kind: 'retarget', goal: 'Sales', starts: addDays(lecture, 1), ends: addDays(lecture, 7), feeds: 'Wisdom School', landing: '/wisdom-school', status: 'planned', note: `Drop-in buyers of the ${short(lecture)} lecture, 7 days, “join Wisdom School”. ${note(true)}` },
    });
  }
  return out.filter(p => p.main || p.retarget);
}

// Makes each draft: a paused copy of the template in Meta (live only), then its row on the ads schedule.
// deps: { plans, settings, client, addRow(values), who }. → [{ campaign, row, metaId, dry, error }]
export async function makeDrafts({ plans, settings, client, addRow }) {
  const out = [];
  for (const p of plans) for (const [which, values, tpl] of [['main', p.main, settings.wisdom_template], ['retarget', p.retarget, settings.retarget_template]]) {
    if (!values) continue;
    let metaId = '', dry = false, error = '';
    if (!String(tpl || '').trim()) error = `No template campaign is set for ${which === 'main' ? 'the lecture campaign' : 'retargeting'} (Ads › Settings), so only the schedule row was made.`;
    else try { const r = await client.copyCampaign(String(tpl).trim(), values.campaign, values.ends); dry = r.dry; metaId = r.id || ''; } catch (e) { error = `Meta couldn’t copy the template: ${e.message}`; }
    const row = await addRow({ ...values, meta_campaign_id: metaId, note: [values.note, dry ? 'Meta draft not made yet (dry run).' : '', error].filter(Boolean).join(' ') });
    out.push({ campaign: values.campaign, lecture: p.lecture, row, metaId, dry, error });
  }
  return out;
}
