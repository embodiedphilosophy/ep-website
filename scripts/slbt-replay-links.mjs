// Prints the two replay links of an SLBT Workshop, ready to paste into Kit. Reads the site's existing secret from the
// environment (LECTURE_REPLAY_SECRET, else CRON_SECRET) and never prints it. Writes nothing and contacts nothing.
//   node --import ./scripts/ce-test/register.mjs scripts/slbt-replay-links.mjs <slug>        e.g. beneath-the-pose
//   node --import ./scripts/ce-test/register.mjs scripts/slbt-replay-links.mjs all           every workshop
// Plain steps for Matt: docs/slbt-replay-links.md
import { SESSIONS } from '../components/opensessions/data.js';
import { SITE, CONFIG, sessionBySlug, singlePath, seriesPath } from '../lib/opensessions/replay.js';

const site = String(process.env.SITE_URL || SITE).replace(/\/$/, '');
const arg = String(process.argv[2] || '').trim().toLowerCase();
const known = SESSIONS.filter(s => s.page).map(s => s.page);

if (!process.env.LECTURE_REPLAY_SECRET && !process.env.CRON_SECRET) {
  console.error('The site’s secret isn’t set here (LECTURE_REPLAY_SECRET or CRON_SECRET), so no links can be made. Run this in the cloud environment.');
  process.exit(1);
}
const picked = arg === 'all' ? SESSIONS.filter(s => s.page) : [sessionBySlug(arg)].filter(Boolean);
if (!picked.length) {
  console.error(`${arg ? `No workshop called "${arg}". ` : ''}Use one of: ${known.join(', ')}, or "all".`);
  process.exit(1);
}
for (const s of picked) {
  console.log(`\n${s.n}. ${s.title} (${s.sat})`);
  console.log(`   Single ticket (closes ${CONFIG.replay_days} days after the workshop):\n   ${site}${singlePath(s)}`);
  console.log(`   Whole series (never closes):\n   ${site}${seriesPath(s)}`);
}
console.log('');
