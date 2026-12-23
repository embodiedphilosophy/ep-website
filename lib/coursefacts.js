// Audit steps 8 and 9: the facts a landing page or a card states (how many sessions, which days, what time, how long each one is) come from the
// PROGRAM'S SESSIONS, not from a typed copy. ONE pure module, no imports, the same text in both repos (ep-ops/lib/coursefacts.js and
// ep-website/lib/coursefacts.js: keep the two identical; scripts/ops-test/course-facts.mjs and scripts/lp-test/course-facts.mjs hold the same fixture).
//
//   factsOf(rows, { kindUsual, priceLabel })  → the program's facts, with a flag for anything it cannot say (never a guessed length)
//   findDifferences(content, facts)           → what a landing page's words say that the program does not, each with where, what it says and what to say instead
//   applyDifferences(content, diffs, ids)     → the same content with those differences fixed (a copy; the input is never changed)
//   reconcile(content, facts)                 → both at once, for the website to draw a page from the program (only differences that are safe to fix)
//   cardPatch(card, facts, today)             → the same for one card (next date, start time, the words on it)
//
// What is safe to fix: a session length, a start time, how many sessions, the weekday and the run of dates, in the places a page states them
// (the schedule line, the "what's included" list, the meta description, the plan features). Everything else is only REPORTED, never changed:
// prices (a price is never changed by this), teachers' names, and any number in a sentence this cannot read with confidence.
// A blank is never filled: no session length on the program gives a flag, not 90 minutes.

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const NUMWORD = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const WORDNUM = Object.fromEntries(Object.entries(NUMWORD).map(([w, n]) => [n, w]));

// The one switch's three states. Anything unreadable is OFF (the safe state).
export const modeOf = v => { const s = String(v ?? '').trim().toLowerCase(); return ['on', 'live', '1', 'true', 'yes'].includes(s) ? 'on' : s === 'shadow' ? 'shadow' : 'off'; };

export const NO_LENGTH_FACT = 'The program has no session length yet. Add the length in minutes on its sessions before a page can say it.';
export const MIXED_LENGTH_FACT = 'The program’s sessions run different lengths, so there is no one length to say. Set them to one length, or write it by hand.';
export const NO_TIME_FACT = 'The program’s sessions do not all start at one time, so there is no one time to say.';
const hasText = v => String(v ?? '').trim() !== '';
const minutesIn = v => { const s = String(v ?? '').trim(); if (!/^\d+(\.\d+)?$/.test(s)) return null; const n = Number(s); return n > 0 ? n : null; };

// ---- how a length is written ------------------------------------------------------------------------------------------------------------
// 60 → "1 hour", 90 → "90 minutes", 120 → "2 hours", 150 → "2.5 hours" (the words the design uses), anything else in minutes. Blank → ''.
export function lengthLabel(min) {
  const m = Number(min);
  if (!Number.isFinite(m) || m <= 0) return '';
  if (m === 60) return '1 hour';
  if (m < 120) return `${m} minutes`;
  return m % 30 === 0 ? `${m / 60} hours` : `${m} minutes`;
}
const lengthAdj = min => { const m = Number(min); return m === 60 ? '1-hour' : m >= 120 && m % 30 === 0 ? `${m / 60}-hour` : `${m}-minute`; };

// "9am ET" → 540; blank or unreadable → null. (The rule ep-ops lib/ops/when.js and ep-website lib/lp/sessionsof.js use.)
export const minutesOfTime = t => { const s = String(t || '').trim().toLowerCase(); if (/^noon\b/.test(s)) return 720; const m = s.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/); return m ? (Number(m[1]) % 12 + (m[3] === 'pm' ? 12 : 0)) * 60 + Number(m[2] || 0) : null; };
const plainTime = t => /^\d{1,2}(:\d{2})?\s*(am|pm)\s*ET$/i.test(String(t || '').trim());

// ---- the program's facts ----------------------------------------------------------------------------------------------------------------
const splitNames = s => String(s || '').split(/,|&|\band\b|\+|\/|;/i).map(x => x.trim()).filter(Boolean);
const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').trim();
const sameName = (a, b) => { const x = fold(a).split(/\s+/).filter(Boolean), y = fold(b).split(/\s+/).filter(Boolean); if (!x.length || !y.length) return false; const [s, l] = x.length <= y.length ? [x, y] : [y, x]; return s.every(t => l.includes(t)); };

// rows: the program's calendar rows as loadCalendar makes them (date, end_date, time, duration_minutes, teachers, website, status, track).
// Only sessions shown on the website count (Event Details' Website column is the existing switch; there is no second one) and never a cancelled one.
// opts.kindUsual: { TRACK: minutes } from Track Defaults, so a length that is only the kind's usual can be told from one set on the program.
export function factsOf(rows, { kindUsual = {}, priceLabel = '' } = {}) {
  const all = (rows || []).filter(r => r && r.date && !/cancel/i.test(String(r.status || '')));
  const eligible = all.filter(r => r.website !== false).sort((a, b) => String(a.date).localeCompare(b.date) || (minutesOfTime(a.time) ?? 1440) - (minutesOfTime(b.time) ?? 1440));
  const flags = [];
  const f = { count: eligible.length, hidden: all.length - eligible.length, first: '', last: '', weekday: '', time: '', minutes: null, label: '', lengthFromKind: false, kind: '', teachers: [], priceLabel: '', flags, dates: eligible.map(r => String(r.date)) };
  if (!eligible.length) { flags.push('The program has no sessions on the website yet.'); return f; }
  f.first = String(eligible[0].date);
  f.last = eligible.reduce((m, r) => { const e = String(r.end_date || r.date); return e > m ? e : m; }, f.first);
  const wds = new Set(eligible.map(r => DAYS[new Date(`${r.date}T12:00:00Z`).getUTCDay()]));
  f.weekday = wds.size === 1 ? [...wds][0] : '';
  // the start time: one time for every session, kept as typed ("9am ET"); otherwise none (never a guess)
  const times = new Set(eligible.map(r => String(r.time || '').trim()));
  if (times.size === 1 && hasText([...times][0])) f.time = [...times][0];
  else if (eligible.some(r => !hasText(r.time))) flags.push('Some sessions have no start time yet.');
  else flags.push(NO_TIME_FACT);
  // the length: one number on every session, else a flag. Blank is blank: never 90.
  const mins = eligible.map(r => minutesIn(r.duration_minutes));
  if (mins.some(m => m == null)) flags.push(NO_LENGTH_FACT);
  else if (new Set(mins).size > 1) flags.push(MIXED_LENGTH_FACT);
  else {
    f.minutes = mins[0]; f.label = lengthLabel(f.minutes);
    const tracks = new Set(eligible.map(r => String(r.track || '').toUpperCase()));
    f.kind = [...tracks].join(', ');
    f.lengthFromKind = [...tracks].every(t => minutesIn(kindUsual[t]) === f.minutes);
  }
  // the price the program's kind carries (Track Defaults' price label), when every session says the same dollar amount; an entry's own typed price is never the source
  const prices = new Set(eligible.map(r => String(r.price || '').trim()).filter(p => /\$\s?\d/.test(p)));
  f.priceLabel = String(priceLabel || '').trim() || (prices.size === 1 ? [...prices][0] : '');
  const names = []; for (const r of eligible) for (const n of splitNames(r.teachers)) if (!names.some(x => sameName(x, n))) names.push(n);
  f.teachers = names;
  return f;
}

// ---- reading what a page says -----------------------------------------------------------------------------------------------------------
const NUMS = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve';
const LENGTH_RES = [
  [/(\d+)\s*hours?\s*(?:and\s+)?(\d+)\s*(?:minutes?|mins?)\b/gi, m => Number(m[1]) * 60 + Number(m[2])],
  [/(\d+(?:\.\d+)?)\s*½?[\s-]*(?:hours?|hrs?)\b/gi, m => Number(m[1]) * 60 + (/½/.test(m[0]) ? 30 : 0)],
  [/(\d+)[\s-]*(?:minutes?|mins?)\b/gi, m => Number(m[1])],
  [/\b(an?|one)\s+hour\s+and\s+a\s+half\b/gi, () => 90],
  [/\b(an?|one|two|three|four|five|six)(\s+and\s+a\s+half)?[\s-]+hours?\b/gi, m => ({ a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 }[m[1].toLowerCase()]) * 60 + (m[2] ? 30 : 0)],
  [/\b(thirty|forty[ -]five|sixty|seventy[ -]five|ninety)[\s-]+minutes?\b/gi, m => ({ thirty: 30, 'forty five': 45, sixty: 60, 'seventy five': 75, ninety: 90 })[m[1].toLowerCase().replace('-', ' ')]],
];
function lengthMatches(text) {
  const found = [];
  for (const [re, minutes] of LENGTH_RES) for (const m of String(text).matchAll(re)) {
    const a = m.index, b = a + m[0].length;
    if (found.some(x => a < x.end && b > x.start)) continue; // already inside a longer match ("2 hours 30 minutes")
    found.push({ start: a, end: b, text: m[0], minutes: minutes(m), adj: /\d[\s]*-\s*(?:hour|minute)|\b(?:an?|one|two|three|four|five|six)-hour/i.test(m[0]) });
  }
  return found.sort((a, b) => a.start - b.start);
}
const insideParens = (text, i) => { let depth = 0; for (let k = 0; k < i; k++) { if (text[k] === '(') depth++; else if (text[k] === ')') depth = Math.max(0, depth - 1); } return depth > 0; };
// A clause: the words between two breaks (a full stop at the end of a sentence, ; · | • or a new line, or a colon before a space); a decimal point or a time's colon is not a break
const isBreak = (t, i) => /[;·|•\n]/.test(t[i]) || ((t[i] === '.' || t[i] === ':') && (i + 1 >= t.length || /\s/.test(t[i + 1])));
const clauseOf = (text, i) => { let a = i, b = i; while (a > 0 && !isBreak(text, a - 1)) a--; while (b < text.length && !isBreak(text, b)) b++; return [a, b]; };
const CONTEXT = /\b(each|every|per session|sessions?|classes|class|meetings?|long|lasts?|runs?)\b/i;
const PART_AFTER = /^[\s)]*(?:,?\s*)?(?:of|for|to)\s|^[\s-]*(?:student|q\s*&\s*a|conversation|discussion|question|break|teaching|practice|reading|lecture|meditation|guided|talk|before|after|early|earlier|later|prior|ahead)/i;
// The length a sentence states for a WHOLE session. Parts of a session ("a 30-minute conversation"), times before or after one, and a sentence with
// two lengths are not read (so they are never flagged and never changed).
export function sessionLengthClaims(text) {
  const t = String(text ?? ''), out = [];
  for (const m of lengthMatches(t)) {
    if (insideParens(t, m.start) || m.minutes == null) continue;
    const [a, b] = clauseOf(t, m.start), clause = t.slice(a, b);
    const others = lengthMatches(clause).filter(x => !insideParens(clause, x.start));
    if (others.length !== 1 || !CONTEXT.test(clause)) continue;
    if (PART_AFTER.test(t.slice(m.end, m.end + 40)) || /\b(?:before|after|within|in)\s+(?:about\s+)?$/i.test(t.slice(Math.max(0, m.start - 14), m.start))) continue;
    out.push(m);
  }
  return out;
}

const TIME_RE = /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\s*(?:ET|EST|EDT)\b/gi;
const TIME_CONTEXT = /\b(sessions?|live|class|classes|meets?|starts?|begins?|Mondays?|Tuesdays?|Wednesdays?|Thursdays?|Fridays?|Saturdays?|Sundays?)\b/i;
export function startTimeClaims(text, anywhere = false) {
  const t = String(text ?? ''), out = [];
  for (const m of t.matchAll(TIME_RE)) {
    const [a, b] = clauseOf(t, m.index), clause = t.slice(a, b);
    if ([...clause.matchAll(TIME_RE)].length !== 1 || !(anywhere || TIME_CONTEXT.test(clause))) continue;
    if (/\b(?:until|by|before|closes?|deadline|ends?|through)\s+(?:at\s+)?$/i.test(t.slice(Math.max(0, m.index - 14), m.index))) continue;
    out.push({ start: m.index, end: m.index + m[0].length, text: m[0], minutes: minutesOfTime(m[0].replace(/\s*(ET|EST|EDT)$/i, '')) });
  }
  return out;
}

const MONTH_RE = '(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const RANGE_RE = new RegExp(`\\b${MONTH_RE}\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(\\s*[–—-]\\s*)(?:${MONTH_RE}\\.?\\s+)?(\\d{1,2})(?:st|nd|rd|th)?(?:(,?\\s+)(\\d{4}))?`, 'gi');
const monthNo = s => MONTHS.findIndex(m => m.toLowerCase().startsWith(String(s).slice(0, 3).toLowerCase())) + 1;
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const RANGE_CONTEXT = /\b(sessions?|live|weeks?|runs?|program|season|term|course|Mondays?|Tuesdays?|Wednesdays?|Thursdays?|Fridays?|Saturdays?|Sundays?)\b/i;
// "January 27 – March 17, 2027" → the two days it names (a year it doesn't give is taken from the program)
export function dateRangeClaims(text, facts) {
  const t = String(text ?? ''), out = [];
  for (const m of t.matchAll(RANGE_RE)) {
    const [a, b] = clauseOf(t, m.index);
    if (!RANGE_CONTEXT.test(t.slice(a, b))) continue;
    const m1 = monthNo(m[1]), m2 = m[4] ? monthNo(m[4]) : m1, d1 = Number(m[2]), d2 = Number(m[5]);
    const y2 = m[7] ? Number(m[7]) : Number(String(facts?.last || '').slice(0, 4)) || 0;
    if (!y2 || (m1 === m2 && d1 === d2)) continue;
    const y1 = m2 < m1 ? y2 - 1 : y2;
    out.push({ start: m.index, end: m.index + m[0].length, text: m[0], from: iso(y1, m1, d1), to: iso(y2, m2, d2), full: m[1].length > 3, dot: /\./.test(m[0]), sep: m[3], twoMonths: !!m[4], year: m[7] || '', yearGap: m[6] || ', ' });
  }
  return out;
}
const dayWord = (d, style) => `${style.full ? MONTHS[+d.slice(5, 7) - 1] : MONTHS[+d.slice(5, 7) - 1].slice(0, 3)}${style.dot && !style.full ? '.' : ''} ${+d.slice(8, 10)}`;
function writeRange(first, last, style) {
  const sameMonth = first.slice(0, 7) === last.slice(0, 7);
  const body = sameMonth && !style.twoMonths ? `${dayWord(first, style)}${style.sep}${+last.slice(8, 10)}` : `${dayWord(first, style)}${style.sep}${dayWord(last, style)}`;
  return style.year ? `${body}${style.yearGap}${last.slice(0, 4)}` : body;
}

const COUNT_RE = new RegExp(`\\b(\\d{1,3}|${NUMS})(\\s+(?:(?:live|weekly|online|recorded)\\s+)?)(sessions)\\b`, 'gi');
const WEEKDAY_COUNT_RE = new RegExp(`\\b(\\d{1,3}|${NUMS})(\\s+)(Mondays|Tuesdays|Wednesdays|Thursdays|Fridays|Saturdays|Sundays)\\b`, 'gi');
const QUALIFIER = /\b(first|last|next|other|remaining|these|those|all|any|every|per|each|final|opening|closing)\s+$/i;
const asNum = s => /^\d+$/.test(s) ? Number(s) : NUMWORD[String(s).toLowerCase()];
const asWord = (n, typed) => { const w = /^\d+$/.test(typed) || n > 12 ? String(n) : WORDNUM[n]; return /^[A-Z]/.test(typed) && !/^\d/.test(w) ? w[0].toUpperCase() + w.slice(1) : w; };
export function countClaims(text) {
  const t = String(text ?? ''), out = [];
  for (const re of [COUNT_RE, WEEKDAY_COUNT_RE]) for (const m of t.matchAll(re)) {
    if (QUALIFIER.test(t.slice(Math.max(0, m.index - 12), m.index))) continue;
    out.push({ start: m.index, end: m.index + m[1].length, text: m[1], n: asNum(m[1]), noun: m[3], weekday: re === WEEKDAY_COUNT_RE ? m[3].slice(0, -1) : '' });
  }
  return out;
}
const WEEKDAY_ONLY_RE = /\b(Mondays|Tuesdays|Wednesdays|Thursdays|Fridays|Saturdays|Sundays)\b/g;

// ---- where a page states its facts --------------------------------------------------------------------------------------------------------
// The places a page's words are read, and the ones that may be changed. A teacher's bio, a quote or a long passage is never read.
const APPLY = [/^meta\.description$/, /^hero\.schedule$/, /^hero\.note$/, /^sessions\.intro$/, /^included\.items\.\d+$/, /^join\.plans\.\d+\.features\.\d+$/];
const READ = [...APPLY, /^hero\.subtitle$/, /^intro\.body$/, /^closing\.text$/, /^faq\.items\.\d+\.[qa]$/];
export const pathsOf = (content, patterns) => {
  const out = [];
  const walk = (v, p) => {
    if (typeof v === 'string') { if (patterns.some(re => re.test(p))) out.push([p, v]); }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, p ? `${p}.${i}` : String(i)));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, p ? `${p}.${k}` : k);
  };
  walk(content, '');
  return out;
};
const getAt = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);

const SAYS = { length: 'each session is', time: 'sessions start at', count: 'there are', weekday: 'the sessions are on', dates: 'the sessions run' };
// The design's words (course-system design handoff, "One difference"): "The landing page says each session is 90 minutes. The program says 2.5 hours."
export function sentence(d) {
  if (d.kind === 'price') return `The landing page says ${d.typed}. The program’s price says ${d.program}. Prices are never changed here; check which is right.`;
  if (d.kind === 'teachers') return d.why;
  if (d.state === 'blank') return d.why;
  return `The landing page says ${SAYS[d.kind] || 'it is'} ${d.typed}. The program says ${d.program}.`;
}
export const buttonLabel = d => d.apply ? `Use the program’s: ${d.program}` : '';

// What a landing page's words say that the program does not. content: the page's JSON (hero, meta, included, join, faq…); facts: factsOf(...).
// Each difference: { id, kind, path, typed, program, apply (safe to fix), state ('fixable' | 'check' | 'blank'), why, start, end, to }
export function findDifferences(content, facts) {
  const diffs = [];
  if (!content || typeof content !== 'object' || !facts) return diffs;
  const add = d => diffs.push({ ...d, id: `${d.kind}:${d.path}:${d.start ?? 0}` });
  const canApply = path => APPLY.some(re => re.test(path));
  for (const [path, text] of pathsOf(content, READ)) {
    const apply = canApply(path);
    // how long each session is
    for (const c of sessionLengthClaims(text)) {
      if (facts.minutes == null) { add({ kind: 'length', path, typed: c.text, program: '', start: c.start, end: c.end, apply: false, state: 'blank', why: facts.flags.find(x => x === NO_LENGTH_FACT || x === MIXED_LENGTH_FACT) || NO_LENGTH_FACT }); continue; }
      if (c.minutes === facts.minutes) continue;
      const to = c.adj ? lengthAdj(facts.minutes) : lengthLabel(facts.minutes), typed = c.text.trim();
      const kindOnly = facts.lengthFromKind;
      add({ kind: 'length', path, typed, program: lengthLabel(facts.minutes), start: c.start, end: c.end, to, apply: apply && !kindOnly, state: apply && !kindOnly ? 'fixable' : 'check',
        why: kindOnly ? `${lengthLabel(facts.minutes)} is the usual length for ${facts.kind || 'this kind of session'}, not one set on this program’s sessions. Set the length on the program first; then this can be used.` : !apply ? 'This sentence is not changed automatically. Change it by hand if it is wrong.' : '' });
    }
    // what time they start
    if (facts.time) for (const c of startTimeClaims(text, path === 'hero.schedule')) {
      if (c.minutes != null && c.minutes === minutesOfTime(facts.time)) continue;
      const ok = apply && plainTime(facts.time);
      add({ kind: 'time', path, typed: c.text, program: facts.time, start: c.start, end: c.end, to: facts.time, apply: ok, state: ok ? 'fixable' : 'check', why: ok ? '' : 'This sentence is not changed automatically. Change it by hand if it is wrong.' });
    }
    // how many sessions, and the day of the week
    if (facts.count >= 2) for (const c of countClaims(text)) {
      if (c.weekday) {
        if (!facts.weekday) continue; // the program's sessions are on different days: there is nothing to compare with
        if (c.weekday !== facts.weekday) continue; // a different weekday is read below
      }
      if (c.n === facts.count) continue;
      add({ kind: 'count', path, typed: `${c.text} ${c.noun.toLowerCase()}`.trim(), program: `${facts.count} ${c.weekday ? facts.weekday + 's' : 'sessions'}`, start: c.start, end: c.end, to: asWord(facts.count, c.text), apply, state: apply ? 'fixable' : 'check', why: apply ? '' : 'This sentence is not changed automatically. Change it by hand if it is wrong.' });
    }
    if (facts.weekday && path === 'hero.schedule') for (const m of text.matchAll(WEEKDAY_ONLY_RE)) {
      if (m[1].slice(0, -1) === facts.weekday) continue;
      add({ kind: 'weekday', path, typed: m[1], program: `${facts.weekday}s`, start: m.index, end: m.index + m[0].length, to: `${facts.weekday}s`, apply, state: apply ? 'fixable' : 'check', why: '' });
    }
    // the run of dates
    if (facts.first && facts.last && facts.first !== facts.last) for (const c of dateRangeClaims(text, facts)) {
      if (c.from === facts.first && c.to === facts.last) continue;
      add({ kind: 'dates', path, typed: c.text, program: writeRange(facts.first, facts.last, c), start: c.start, end: c.end, to: writeRange(facts.first, facts.last, c), apply, state: apply ? 'fixable' : 'check', why: apply ? '' : 'This sentence is not changed automatically. Change it by hand if it is wrong.' });
    }
  }
  // the price: only reported, never changed (a price is never changed by this)
  const want = String(facts.priceLabel || '').match(/\$\s?\d[\d,]*/)?.[0]?.replace(/[\s,]/g, '');
  if (want) {
    const slots = [['hero.cta_label', getAt(content, 'hero.cta_label')], ['join.plans.0.price', getAt(content, 'join.plans.0.price')]].filter(([, v]) => typeof v === 'string' && /\$\s?\d/.test(v));
    for (const [path, v] of slots) { const typed = v.match(/\$\s?\d[\d,]*/)[0].replace(/[\s,]/g, ''); if (typed !== want) add({ kind: 'price', path, typed, program: want, start: 0, end: 0, apply: false, state: 'check', why: '' }); }
  }
  // teachers: only reported
  if (facts.teachers?.length) {
    const page = (getAt(content, 'teachers.list') || []).map(t => String(t?.name || '').trim()).filter(Boolean);
    if (page.length) {
      const missing = facts.teachers.filter(n => !page.some(p => sameName(p, n))), extra = page.filter(p => !facts.teachers.some(n => sameName(p, n)));
      if (missing.length || extra.length) add({ kind: 'teachers', path: 'teachers.list', typed: page.join(', '), program: facts.teachers.join(', '), start: 0, end: 0, apply: false, state: 'check',
        why: `The landing page ${extra.length ? `lists ${extra.join(', ')}, who ${extra.length === 1 ? 'teaches' : 'teach'} none of the program’s sessions` : ''}${extra.length && missing.length ? '; it ' : ''}${missing.length ? `leaves out ${missing.join(', ')}, who ${missing.length === 1 ? 'is' : 'are'} on the program’s sessions` : ''}. Teachers are never changed here.` });
    }
  }
  return diffs;
}

// The same content with the chosen differences fixed. ids: the ids to fix, or 'all' (every difference marked apply). Never changes its input.
export function applyDifferences(content, diffs, ids = 'all') {
  const pick = diffs.filter(d => d.apply && (ids === 'all' || (Array.isArray(ids) && ids.includes(d.id))));
  if (!pick.length) return { content, applied: [] };
  const out = JSON.parse(JSON.stringify(content));
  const byPath = new Map();
  for (const d of pick) byPath.set(d.path, [...(byPath.get(d.path) || []), d]);
  for (const [path, list] of byPath) {
    const keys = path.split('.'), last = keys.pop(), holder = keys.reduce((o, k) => o?.[k], out);
    let s = holder[last];
    for (const d of list.sort((a, b) => b.start - a.start)) s = s.slice(0, d.start) + d.to + s.slice(d.end);
    holder[last] = s;
  }
  return { content: out, applied: pick };
}

// What the website draws: the page with every safe fix made (the same ones the director's button makes), and what it found. No differences → the very same object.
export function reconcile(content, facts) {
  const differences = findDifferences(content, facts);
  const { content: next, applied } = applyDifferences(content, differences, 'all');
  return { content: next, differences, applied };
}

// A line for the runtime log, with no personal details: what differs and where, nothing else.
export const logLine = (what, key, diffs) => `[${what}] ${key}: ${diffs.length} difference${diffs.length === 1 ? '' : 's'}${diffs.length ? ' · ' + diffs.map(d => `${d.kind} in ${d.path} "${d.kind === 'teachers' ? 'names' : d.typed}" vs "${d.kind === 'teachers' ? 'names' : d.program}"${d.apply ? '' : ' (not changed)'}`).join(' · ') : ''}`;

// ---- a card -----------------------------------------------------------------------------------------------------------------------------
// card: { next: 'YYYY-MM-DD' | '', startTime, texts: { slot: string }, priceLabel }. The first upcoming session is the card's date; a card with no date is left as it is.
// Returns { differences, patch: { next?, startTime?, texts? } }. Prices are reported, never changed.
const TEXT_SLOTS_APPLY = /^(length|whenLabel|promise|description|meta|included\.\d+)$/;
export function cardPatch(card, facts, today) {
  const differences = [], patch = {};
  if (!card || !facts || !facts.count) return { differences, patch };
  const upcoming = (facts.dates || []).find(d => d >= today) || '';
  if (card.next && /^\d{4}-\d{2}-\d{2}$/.test(card.next)) {
    if (upcoming && upcoming !== card.next) { differences.push({ id: `next:${card.next}`, kind: 'next', path: 'next', typed: card.next, program: upcoming, apply: true, state: 'fixable', why: '' }); patch.next = upcoming; }
    else if (!upcoming && card.next >= today) differences.push({ id: `next:${card.next}`, kind: 'next', path: 'next', typed: card.next, program: 'no session on or after today', apply: false, state: 'check', why: 'The program has no session left to show; the card’s date is not changed.' });
  }
  if (card.startTime && facts.time && minutesOfTime(card.startTime) !== minutesOfTime(facts.time)) {
    const ok = plainTime(facts.time);
    differences.push({ id: `startTime:${card.startTime}`, kind: 'time', path: 'startTime', typed: card.startTime, program: facts.time, apply: ok, state: ok ? 'fixable' : 'check', why: '' });
    if (ok) patch.startTime = facts.time;
  }
  const texts = {};
  for (const [slot, text] of Object.entries(card.texts || {})) {
    if (typeof text !== 'string' || !TEXT_SLOTS_APPLY.test(slot)) continue;
    const found = findDifferences({ hero: { schedule: text } }, { ...facts, priceLabel: '', teachers: [] }).map(d => ({ ...d, path: slot, id: d.id.replace('hero.schedule', slot) }));
    if (!found.length) continue;
    differences.push(...found);
    const { content } = applyDifferences({ hero: { schedule: text } }, found.map(d => ({ ...d, path: 'hero.schedule' })), 'all');
    if (content.hero.schedule !== text) texts[slot] = content.hero.schedule;
  }
  if (Object.keys(texts).length) patch.texts = texts;
  const want = String(facts.priceLabel || '').match(/\$\s?\d[\d,]*/)?.[0]?.replace(/[\s,]/g, ''), typed = String(card.priceLabel || '').match(/\$\s?\d[\d,]*/)?.[0]?.replace(/[\s,]/g, '');
  if (want && typed && want !== typed) differences.push({ id: `price:${typed}`, kind: 'price', path: 'priceLabel', typed, program: want, apply: false, state: 'check', why: '' });
  return { differences, patch };
}

// Today in New York as YYYY-MM-DD (the day the site's cards and pages count in)
export const nyToday = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
