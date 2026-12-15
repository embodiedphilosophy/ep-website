// No network: Meditation Pass judging and the weekly Monday ad (lib/ops/adspass.js) and the proposals built on them.
// Run: node --import ./scripts/ce-test/register.mjs scripts/ops-test/ads-pass.mjs
import assert from 'node:assert/strict';
import { judgePass, nextMonday, mondayAdDue, mondayAd, DROPIN } from '../../lib/ops/adspass.js';

const set = { pass_target_cpa: '12', pass_max_cpa: '20', pass_min_spend: '75' };
let j = judgePass({ insights: { spend: 50, trials: 1, purchases: 1 }, settings: set });
assert.equal(j.state, 'learning'); assert.match(j.why, /Under \$75 so far/);
j = judgePass({ insights: { spend: 120, trials: 6, purchases: 4 }, settings: set });
assert.equal(j.state, 'good'); assert.equal(j.results, 10); assert.match(j.why, /\$12 each|within the \$12 target/);
j = judgePass({ insights: { spend: 160, trials: 5, purchases: 3 }, settings: set });
assert.equal(j.state, 'watch'); assert.equal(j.cpa, 20); // exactly at the limit is not over
j = judgePass({ insights: { spend: 210, trials: 5, purchases: 5 }, settings: set });
assert.equal(j.state, 'over'); assert.match(j.why, /over the \$20/);
j = judgePass({ insights: { spend: 200, trials: 0, purchases: 0 }, settings: set });
assert.equal(j.state, 'over'); assert.match(j.why, /none yet/);
// no targets: reported, never judged
j = judgePass({ insights: { spend: 500, trials: 1, purchases: 1 }, settings: {} });
assert.equal(j.state, 'unset'); assert.match(j.why, /Set a target/);
// trials missing: spend past the minimum with no trial at all (the site isn't sending StartTrial yet)
assert.equal(judgePass({ insights: { spend: 100, trials: 0, purchases: 8 }, settings: set }).trialsMissing, true);
assert.equal(judgePass({ insights: { spend: 40, trials: 0, purchases: 1 }, settings: set }).trialsMissing, false);
assert.equal(judgePass({ insights: { spend: 100, trials: 2, purchases: 8 }, settings: set }).trialsMissing, false);

// the coming Monday, and the days it is drafted (Wed to Sun)
assert.equal(nextMonday('2026-12-24'), '2026-12-28'); // Thursday
assert.equal(nextMonday('2027-01-01'), '2027-01-04'); // Friday
assert.equal(nextMonday('2026-12-27'), '2026-12-28'); // Sunday
assert.equal(nextMonday('2026-12-28'), '2027-01-04'); // a Monday looks to the next one
assert.deepEqual(['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27'].map(mondayAdDue), [false, false, true, true, true, true, true]);

// the ad
let ad = mondayAd({ date: '2026-12-28', teachers: 'Mary Reilly Nichols', public_title: 'Meditation Monday · Resting in Awareness', public_note: 'A gentle sit.', time: '12pm ET' });
assert.equal(ad.headline, 'This Monday with Mary Reilly Nichols'); assert.equal(ad.warning, '');
assert.match(ad.text, /December 28 at 12pm ET\. Resting in Awareness\. A gentle sit\./);
assert.ok(ad.text.includes(DROPIN) && /7-day free trial/.test(ad.text));
assert.equal(ad.name, 'This Monday with Mary Reilly Nichols (December 28)');
assert.equal(mondayAd({ date: '2026-12-28', teachers: 'Floss Harry & Irene' }).teacher, 'Floss Harry');
ad = mondayAd({ date: '2027-01-04', teachers: '' });
assert.equal(ad.headline, 'This Monday: live meditation'); assert.match(ad.warning, /No teacher/);
console.log('ads pass rules: ok');
