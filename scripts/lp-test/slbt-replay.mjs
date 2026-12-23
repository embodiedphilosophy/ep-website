// The SLBT Workshop replay pages (lib/opensessions/replay.js): key ok / wrong key / not yet open / open / closed after 30 days / series never closes.
// Nothing real is contacted and the secret here is made up. node --import ./scripts/ce-test/register.mjs scripts/lp-test/slbt-replay.mjs
const env = { CRON_SECRET: 'test-secret-one' };
const R = await import('../../lib/opensessions/replay.js');
const { endsAt } = await import('../../lib/opensessions/library.js');
const { SESSIONS } = await import('../../components/opensessions/data.js');
let bad = 0;
const ck = (n, c, extra = '') => { if (c) console.log('ok  ', n); else { bad++; console.log('FAIL', n, extra); } };
const D = 864e5, s = R.sessionBySlug('two-tongues'), end = endsAt(s), days = R.CONFIG.replay_days;
const single = R.singleKey('two-tongues', env), series = R.seriesKey(env);

ck('the 30 days are one setting', days === 30 && R.closesAt(s) === end + 30 * D);
ck('every workshop has a page name', SESSIONS.every(x => R.sessionBySlug(x.page) === x));
ck('a slug that is not a workshop finds nothing', !R.sessionBySlug('nope') && !R.sessionBySlug(''));

// Keys
ck('key ok (single)', R.keyKind('two-tongues', single, env) === 'single');
ck('key ok (series), on any workshop', R.keyKind('two-tongues', series, env) === 'series' && R.keyKind('shadow-speech', series, env) === 'series');
ck('wrong key', R.keyKind('two-tongues', 'x'.repeat(24), env) === '' && R.keyKind('two-tongues', 'short', env) === '');
ck('no key', R.keyKind('two-tongues', undefined, env) === '' && R.keyKind('two-tongues', ['a'], env) === '');
ck('one workshop’s key does not open another', R.keyKind('shadow-speech', single, env) === '');
ck('keys differ per workshop and from the series key', new Set([...SESSIONS.map(x => R.singleKey(x.page, env)), series]).size === SESSIONS.length + 1);
ck('not made from the workshop name alone', !single.includes('two') && single.length === 24 && /^[0-9a-f]+$/.test(single));
ck('a different secret voids the links', R.keyKind('two-tongues', single, { CRON_SECRET: 'other' }) === '' && R.keyKind('two-tongues', series, { CRON_SECRET: 'other' }) === '');
ck('LECTURE_REPLAY_SECRET wins over CRON_SECRET', R.singleKey('two-tongues', { LECTURE_REPLAY_SECRET: 'a', CRON_SECRET: 'b' }) === R.singleKey('two-tongues', { LECTURE_REPLAY_SECRET: 'a' }));
ck('no secret → no keys, nothing opens', !R.singleKey('two-tongues', {}) && !R.seriesKey({}) && R.keyKind('two-tongues', '', {}) === '');
ck('a lecture-ticket key does not open a workshop', R.keyKind('two-tongues', (await import('../../lib/lectures/tickets.js')).replayKey('E053', env), env) === '');

// States
for (const kind of ['single', 'series']) ck(`${kind}: not yet open before the workshop ends`, R.replayState(s, kind, end - 60000) === 'early');
ck('single: open at the end and through day 30', R.replayState(s, 'single', end) === 'open' && R.replayState(s, 'single', end + 30 * D) === 'open');
ck('single: closed after 30 days', R.replayState(s, 'single', end + 30 * D + 1000) === 'closed' && R.replayState(s, 'single', end + 90 * D) === 'closed');
ck('series: open, and never closes', R.replayState(s, 'series', end + 1000) === 'open' && R.replayState(s, 'series', end + 30 * D + 1000) === 'open' && R.replayState(s, 'series', end + 5000 * D) === 'open');
ck('a late joiner’s series link opens an old workshop', R.replayState(SESSIONS.find(x => x.n === 1), 'series', Date.UTC(2027, 1, 1)) === 'open');
ck('days left counts down', R.daysLeft(s, end) === 30 && R.daysLeft(s, end + 29.5 * D) === 1 && R.daysLeft(s, end + 31 * D) === 0);

// Links
ck('link shapes', R.singlePath(s, env) === `/open-sessions/two-tongues/replay?k=${single}` && R.seriesPath(s, env) === `/open-sessions/two-tongues/replay?k=${series}`);
ck('closing day in words', /^[A-Z][a-z]+day, [A-Z][a-z]+ \d+$/.test(R.closesText(s)), R.closesText(s));
console.log(bad ? `\n${bad} FAILED` : '\nall ok'); process.exit(bad ? 1 : 0);
