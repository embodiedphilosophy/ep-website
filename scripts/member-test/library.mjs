// Offline checks for the member Library: who sees what, levels, stable ids, stars against an in-memory Postgres.
// Run: npm i --no-save @electric-sql/pglite && node --import ./scripts/ce-test/register.mjs scripts/member-test/library.mjs
import assert from 'assert/strict';
import { PGlite } from '@electric-sql/pglite';
const L = await import('../../lib/library/load.js');
const S = await import('../../lib/library/store.js');

assert.equal(L.levelOf('Foundations'), 'Foundations'); assert.equal(L.levelOf('deepening'), 'Deepening'); assert.equal(L.levelOf('Advanced'), 'Advanced'); assert.equal(L.levelOf('Start here'), 'Foundations'); assert.equal(L.levelOf(''), 'Foundations');
const rows = [
  { department: 'Kashmir Śaivism', level: 'Foundations', label: 'Learning pathway', title: 'Non-Duality', teachers: 'Jacob', url: 'https://ss.embodiedphilosophy.com/c/a', access: '' },
  { department: 'Kashmir Śaivism', level: 'Deepening', label: 'Sādhana School · Fall', title: 'The Heart of Recognition', url: 'https://ss.embodiedphilosophy.com/c/b', access: 'Sādhana School' },
  { department: 'Kashmir Śaivism', level: 'Advanced', title: 'Mentees only thing', url: 'https://ss.embodiedphilosophy.com/c/c', access: 'mentee' },
  { department: 'Contemplative Practice', level: 'Deepening', title: 'Hidden', access: '', publish: 'FALSE' },
  { department: 'Contemplative Practice', level: 'Deepening', title: 'Typo access', access: 'sadana' },
  { department: 'Śākta Tantra', title: 'Wisdom item', access: 'wisdom school', url: 'javascript:alert(1)' },
];
// Every member sees every row (with a known access word); the ones their plan doesn't open come marked locked
const titles = (tier, admin) => L.shapeLibrary(rows, tier, admin).items.map(i => i.title);
const open = (tier, admin) => L.shapeLibrary(rows, tier, admin).items.filter(i => !i.locked).map(i => i.title);
assert.deepEqual(titles('none'), ['Non-Duality', 'The Heart of Recognition', 'Mentees only thing', 'Wisdom item'], 'a free member sees the whole shelf');
assert.deepEqual(open('none'), ['Non-Duality'], '…with only the open rows unlocked');
assert.deepEqual(open('wisdom'), ['Non-Duality', 'Wisdom item']);
assert.deepEqual(open('ss_year'), ['Non-Duality', 'The Heart of Recognition', 'Wisdom item'], 'Sādhana School also opens Wisdom School rows');
assert.deepEqual(open('mentee'), ['Non-Duality', 'The Heart of Recognition', 'Mentees only thing', 'Wisdom item']);
assert.deepEqual(open('none', true), titles('none', true), 'admins see everything open');
// kinds: Learning Pathways, Certificate Programs, and everything else a Course
assert.equal(L.kindOf({ label: 'Learning pathway' }), 'pathway');
assert.equal(L.kindOf({ group: 'Certificate Programs', label: 'Course' }), 'certificate');
assert.equal(L.kindOf({ kind: 'Certificate' }), 'certificate');
assert.equal(L.kindOf({ group: 'Learning Pathways' }), 'pathway');
assert.equal(L.kindOf({ department: 'Kashmir Śaivism', label: 'Workshop' }), 'course');
assert.equal(L.kindOf({ department: 'Pathways of the heart', id_department: 'Courses' }), 'course', 'the topic name never decides the kind once re-filed');
assert.equal(L.shapeLibrary(rows, 'none', false).items[0].kind, 'pathway');
assert.ok(!titles('mentee').includes('Typo access'), 'an access word we do not know opens nothing, even to a mentee');
assert.ok(titles('none', true).includes('Typo access'), 'admins see it, so a typo can be found');
assert.ok(!titles('mentee', true).includes('Hidden'), 'publish = FALSE hides a row from admins too');
const shaped = L.shapeLibrary(rows, 'mentee', false);
assert.deepEqual(shaped.departments, [{ name: 'Kashmir Śaivism', count: 3 }, { name: 'Śākta Tantra', count: 1 }], 'departments in the order of the rows, with counts');
assert.equal(shaped.items.find(i => i.title === 'Wisdom item').url, '', 'a link that is not http(s) is dropped');
assert.equal(L.itemId('Kashmir Śaivism', 'Non-Duality'), L.itemId('kashmir saivism', ' non-duality '), 'ids ignore case and accents');
assert.match(L.itemId('a', 'b'), /^l[0-9a-f]{12}$/);

delete process.env.DATABASE_URL; delete process.env.POSTGRES_URL;
const db = new PGlite(); S._setSql((s, ...v) => db.sql(s, ...v).then(r => r.rows));
const id = L.itemId('Kashmir Śaivism', 'Non-Duality');
assert.equal((await S.starsOf('u1')).size, 0);
await S.setStar('u1', id, true); await S.setStar('u1', id, true);
assert.deepEqual([...await S.starsOf('u1')], [id], 'starring twice is one star'); assert.equal((await S.starsOf('u2')).size, 0, 'stars are one member’s own');
await S.setStar('u1', id, false); assert.equal((await S.starsOf('u1')).size, 0);
await assert.rejects(() => S.setStar('u1', 'nope', true), /Unknown item/);
console.log('library: ok');
{
  const r = L.catalogRows([{ id: 'x1', programme: 'wisdom_school', depth: 'Deepen', label: 'Course', kind: 'Course', title: 'Tantra I', teachers: [{ name: 'A' }, { name: 'B' }], access: 'ws_plus' }, { id: 'x2', programme: 'meditation_mondays', depth: '', title: 'Sit', teachers: [], access: 'pwyc' }]);
  const m = L.shapeLibrary(r, 'wisdom', false);
  if (m.items.filter(i => !i.locked).length !== 1) throw new Error('catalog rows: wisdom opens only pwyc (the Plus course shows locked)');
  const w = L.shapeLibrary(r, 'wisdom_plus', false);
  if (w.items.length !== 2 || w.items.find(i => i.title === 'Tantra I').level !== 'Deepening' || w.items[0].teachers !== 'A, B') throw new Error('catalog rows mapping');
  console.log('library catalog rows: ok');
}
{
  const sp = [{ id: 1, name: 'Tantra I', space_type: 'course', space_group_name: 'Wisdom School', url: 'https://ss.embodiedphilosophy.com/c/tantra-i' }, { id: 2, name: 'Chat', space_type: 'chat' }];
  const r = L.circleRows(sp, [{ title: 'Tantra I', depth: 'Formation', teachers: [{ name: 'A' }], programme: 'wisdom_school' }]);
  if (r.length !== 1 || r[0].department !== 'Wisdom School' || r[0].level !== 'Advanced' || !r[0].url) throw new Error('circle rows');
  console.log('library circle rows: ok');
}
{
  // Library Topics: re-file by topic, second topic, format badge, note, hide; stars keep their ids; topic order from the tab
  const idx = L.topicIndex([
    { circle_space_id: '11', title: 'Tantra I', topic: 'Kashmir Śaivism & Tantra', topic_2: 'Meditation & Daily Practice', format: 'On-Demand Sādhana', note: 'Sādhana School · Fall 2025', show: 'TRUE' },
    { circle_space_id: '', title: 'Sit', topic: 'Meditation & Daily Practice', format: 'Live Series', show: 'TRUE' },
    { circle_space_id: '13', title: 'Workbook', topic: '', show: 'FALSE' },
  ]);
  const raw = [
    { space_id: '11', department: 'Sādhana School Archive', level: 'Deepening', label: 'Course', title: 'Tantra I (renamed in Circle)', url: 'https://ss.embodiedphilosophy.com/c/t' },
    { space_id: '', department: 'Programmes', level: '', label: 'Course', title: 'Sit', url: 'https://ss.embodiedphilosophy.com/c/s' },
    { space_id: '13', department: 'Mentorship', title: 'Workbook' },
    { space_id: '99', department: 'Workshops', title: 'Unfiled thing' },
  ];
  const filed = raw.map(r => L.applyTopic(r, idx, r.space_id));
  const lib = L.shapeLibrary(filed, 'mentee', false, idx.order);
  assert.deepEqual(lib.departments.map(d => d.name), ['Kashmir Śaivism & Tantra', 'Meditation & Daily Practice', 'Workshops'], 'topics in tab order, unfiled groups after');
  assert.equal(lib.departments.find(d => d.name === 'Meditation & Daily Practice').count, 2, 'second topic counts too');
  const t = lib.items.find(i => i.space_id === undefined && i.title.startsWith('Tantra'));
  assert.equal(t.department, 'Kashmir Śaivism & Tantra'); assert.equal(t.label, 'On-Demand Sādhana'); assert.equal(t.note, 'Sādhana School · Fall 2025'); assert.equal(t.level, 'Deepening');
  assert.equal(t.id, L.itemId('Sādhana School Archive', 'Tantra I (renamed in Circle)'), 'star id stays tied to the original department');
  assert.ok(!lib.items.some(i => i.title === 'Workbook'), 'show = FALSE keeps it out');
  assert.equal(lib.items.find(i => i.title === 'Sit').label, 'Live Series', 'matched by title when there is no id');
  assert.deepEqual(L.applyTopic(raw[3], idx, '99'), raw[3], 'no topic row: unchanged');
  console.log('library topics: ok');
}
{
  // A season (posts space) or Navarātri (events space) joins the Library only when the Library Topics tab files it
  const sp = [{ id: 21, name: 'Fall · The Heart of Recognition', space_type: 'basic', space_group_name: 'Sādhana School' }, { id: 22, name: 'Kula chat', space_type: 'chat' }];
  const listed = s => s.id === 21;
  const r = L.circleRows(sp, [], listed);
  if (r.length !== 1 || r[0].title !== 'Fall · The Heart of Recognition' || r[0].space_id !== '21') throw new Error('filed non-course space');
  if (L.circleRows(sp, []).length !== 0) throw new Error('unfiled non-course spaces stay out');
  console.log('library filed spaces: ok');
}
{
  // A topic row's checkout_url rides along, so a member without access can be sent to the checkout
  const idx = L.topicIndex([{ circle_space_id: '31', title: 'Season', topic: 'Kashmir Śaivism & Tantra', format: 'On-Demand Sādhana', checkout_url: 'https://ss.embodiedphilosophy.com/checkout/x', show: 'TRUE' }]);
  const lib = L.shapeLibrary([L.applyTopic({ space_id: '31', department: 'Archive', title: 'Season', url: 'https://ss.embodiedphilosophy.com/c/season' }, idx, '31')], 'none', false, idx.order);
  if (lib.items[0].checkout !== 'https://ss.embodiedphilosophy.com/checkout/x') throw new Error('checkout carried');
  console.log('library checkout: ok');
}
{
  // One source (Dec 15 2026): once any catalog row carries a Library field, the Library reads the catalog alone
  const base = { status: 'published', access: 'wisdom_school', programme: 'wisdom_school', depth: 'Deepen', kind: 'Course', included: 'Ten sessions', teachers: '[{"name":"A. Teacher"}]' };
  const rows = [
    { ...base, offering_id: 'tantra-i', title: 'Tantra I', library_topic: 'Tantra', library_key: 'Courses', library_url: 'https://ss.embodiedphilosophy.com/c/tantra-i', checkout_url: 'https://ss.embodiedphilosophy.com/checkout/t' },
    { ...base, offering_id: 'path', title: 'Tantra Pathway', library: 'only', library_topic: 'Tantra', library_level: 'Advanced', library_label: 'Learning pathway', library_url: 'https://ss.embodiedphilosophy.com/c/path', library_access: 'everyone', included: '' },
    { ...base, offering_id: 'web-only', title: 'Website Only', library: 'hide' },
    { ...base, offering_id: 'plain', title: 'Plain Listing', programme: 'seasonal' },
    { ...base, offering_id: 'draft', title: 'Draft', status: 'draft', library_topic: 'Tantra' },
    { ...base, offering_id: 'broken', title: 'No Included', included: '' },
    { ...base, offering_id: 'nolink', title: 'Only, no link', library: 'only', library_topic: 'Tantra' },
  ];
  assert.equal(L.catalogMoved(rows), true);
  assert.equal(L.catalogMoved([{ ...base, offering_id: 'x', title: 'X' }]), false, 'no Library field yet: the old sheets are still read');
  const lib = L.libraryFromCatalog(rows);
  const t = n => lib.find(r => r.title === n);
  assert.deepEqual(lib.map(r => r.title).sort(), ['Plain Listing', 'Tantra I', 'Tantra Pathway'], 'published, not hidden, valid (or Library-only with a link)');
  assert.equal(t('Tantra I').department, 'Tantra'); assert.equal(t('Tantra I').id_department, 'Courses', 'the star key stays the old heading');
  assert.equal(t('Tantra I').url, 'https://ss.embodiedphilosophy.com/c/tantra-i'); assert.equal(t('Tantra I').access, 'wisdom');
  assert.equal(t('Tantra I').checkout, 'https://ss.embodiedphilosophy.com/checkout/t');
  assert.equal(t('Tantra Pathway').access, '', 'everyone'); assert.equal(t('Tantra Pathway').level, 'Advanced'); assert.equal(t('Tantra Pathway').label, 'Learning pathway');
  assert.equal(t('Plain Listing').department, 'Seasonal Sādhanas', 'no topic: the programme, as before'); assert.equal(t('Plain Listing').url, 'https://www.embodiedphilosophy.com/courses/plain');
  // stars: the id is the one the old Library gave (old heading + title), so a member's star still points at it
  const shaped = L.shapeLibrary(lib, 'wisdom', false, ['tantra']);
  assert.equal(shaped.items.find(i => i.title === 'Tantra I').id, L.itemId('Courses', 'Tantra I'));
  assert.equal(shaped.departments[0].name, 'Tantra', 'the topic order comes first');
  assert.equal(L.shapeLibrary(lib, 'none', false).items.find(i => i.title === 'Tantra I').locked, true, 'a Wisdom School item shows locked to someone without it');
  assert.equal(L.shapeLibrary(lib, 'wisdom', false).items.find(i => i.title === 'Tantra I').locked, false, '…and open to a Wisdom School member');
  assert.equal(L.shapeLibrary(lib, 'none', false).items.find(i => i.title === 'Tantra Pathway').kind, 'pathway', 'a pathway from the catalog sits on the Learning Pathways shelf');
  console.log('library one source: ok');
}
{
  // A Library-only entry is never a card on /courses
  const C = await import('../../lib/catalog.js');
  assert.equal(C.libraryOnlyRow({ library: 'only' }), true); assert.equal(C.libraryOnlyRow({ library: 'ONLY ' }), true); assert.equal(C.libraryOnlyRow({ library: '' }), false); assert.equal(C.libraryOnlyRow({ library: 'hide' }), false);
  console.log('library-only rows stay off /courses: ok');
{
  // Dec 19 2026: the new categories, kinds and topics, and the old names read as new
  const C = await import('../../lib/catalog.js');
  const row = o => C.toOffering({ offering_id: 'n', status: 'published', title: 'N', access: 'pwyc', included: 'One', ...o });
  assert.equal(row({ programme: 'meditation_mondays' }).programme, 'meditation_pass');
  assert.equal(row({ programme: 'specialization' }).programme, 'specialization');
  assert.equal(row({ programme: 'nope' }).programme, 'on_demand', 'an unknown category still falls back');
  assert.equal(row({ kind: 'Live practice' }).kind, 'Live Online'); assert.equal(row({ kind: 'Certificate' }).kind, 'Certificate Programs'); assert.equal(row({ kind: 'Thematic Sādhanas' }).kind, 'Thematic Sādhanas'); assert.equal(row({ kind: 'Season' }).kind, 'Thematic Sādhanas', 'an old Sādhana School term'); assert.equal(row({ kind: 'Seasonal Sādhanas' }).kind, 'Seasonal Deep Dives'); assert.equal(row({ programme: 'seasonal' }).programme, 'seasonal');
  assert.deepEqual(row({ topics: 'Mantra | Sanskrit | Buddhism | yoga philosophy' }).topics, ['Sanskrit & Mantra', 'Buddhism', 'Yoga Philosophy']);
  const r = L.libraryFromCatalog([{ offering_id: 'mm', status: 'published', title: 'MM', access: 'meditation_pass', included: 'One', programme: 'meditation_mondays', library: '' }, { offering_id: 'od', status: 'published', title: 'OD', access: 'pwyc', included: 'One', programme: 'on_demand', library: '', library_key: '' }, { offering_id: 'sp', status: 'published', title: 'SP', access: 'pwyc', included: 'One', programme: 'specialization', library: 'hide' }]);
  assert.equal(r.find(x => x.title === 'MM').department, 'Meditation Pass'); assert.equal(r.find(x => x.title === 'MM').id_department, 'Meditation Mondays', 'stars kept');
  assert.equal(r.find(x => x.title === 'OD').department, 'On Demand Courses'); assert.equal(r.find(x => x.title === 'OD').id_department, 'On demand', 'stars kept');
  assert.deepEqual(row({ topics: 'psychology | Skills for Therapists & Coaches' }).topics, ['Psychology', 'Skills for Therapists & Coaches'], 'the two new topics');
  console.log('library categories (Dec 19 2026): ok');
}
}

// Which items lead My Courses on a highlighted card (Dec 19 2026): events, pay what you can, courses with a PWYC window
{
  const base = { status: 'published', library: 'only', library_topic: 'Meditation', library_url: 'https://ss.embodiedphilosophy.com/c/x' };
  const rows = [
    { ...base, offering_id: 'medres', title: 'Meditation Resolution 2027', library_label: 'Special Event', checkout_url: 'https://www.embodiedphilosophy.com/lp/meditation-resolution' },
    { ...base, offering_id: 'funnel', title: 'Funnel course', library_label: 'Course', checkout_url: 'https://go.embodiedphilosophy.com/products/shiva-sutras' },
    { ...base, offering_id: 'lp', title: 'LP course', library_label: 'Course', checkout_url: 'https://www.embodiedphilosophy.com/lp/tibetan-book-of-the-dead' },
    { ...base, offering_id: 'plain', title: 'Plain course', library_label: 'Course' },
  ];
  const items = L.shapeLibrary(L.libraryFromCatalog(rows, new Set(['shiva-sutras', 'tibetan-book-of-the-dead'])), 'none', false).items;
  assert.deepEqual(items.map(i => [i.title, i.feature]), [['Meditation Resolution 2027', true], ['Funnel course', true], ['LP course', true], ['Plain course', false]]);
  assert.equal(L.featured({ access: 'pwyc' }), true);
  console.log('library featured items: ok');
}

// Which items come with a membership (Dec 20 2026): "Included with your membership" vs what a member enrolled in themselves
{
  const base = { status: 'published', library: 'only', library_topic: 'Meditation', library_label: 'Course' };
  const rows = [
    { ...base, offering_id: 'ev', title: 'An event', library_url: 'https://ss.embodiedphilosophy.com/c/ev', library_access: 'everyone' },
    { ...base, offering_id: 'ws', title: 'A pathway', library_url: 'https://ss.embodiedphilosophy.com/c/pw', library_access: 'wisdom plus' },
  ];
  const items = L.shapeLibrary(L.libraryFromCatalog(rows), 'wisdom_plus', false).items;
  assert.deepEqual(items.map(i => [i.title, i.plan, i.locked]), [['An event', false, false], ['A pathway', true, false]]);
  assert.deepEqual(L.shapeLibrary(L.libraryFromCatalog(rows), 'none', false).items.map(i => i.locked), [false, true], 'a member without the plan: locked (so if they have it, they bought it)');
  console.log('library plan flag: ok');
}
{
  const P = await import('../../lib/library/progress.js');
  const sections = [{ id: 1, lessons: [{ id: 1, progress: { status: 'complete' } }, { id: 2, progress: { status: 'incomplete' } }] }, { id: 2, lessons: [{ id: 3, status: 'complete' }] }];
  assert.deepEqual(P.countLessons(sections), { done: 2, total: 3 });
  assert.deepEqual(P.countLessons([]), { done: 0, total: 0 });
  console.log('library lesson counts: ok');
}
{
  // the time budget: slow courses are skipped, not waited for; a course they are not in (404) is just left out
  const P = await import('../../lib/library/progress.js');
  const saved = process.env.CIRCLE_HEADLESS_TOKEN; process.env.CIRCLE_HEADLESS_TOKEN = 'test';
  const read = async (email, id) => {
    if (id === 3) { const e = new Error('not found'); e.status = 404; throw e; }
    if (id === 4) await new Promise(r => setTimeout(r, 500));
    return [{ id: 1, lessons: [{ id: 1, progress: { status: id === 1 ? 'complete' : 'incomplete' } }] }];
  };
  const t0 = Date.now();
  const r = await P.courseProgress('m@example.com', [1, 2, 3, 4, '1', 'x'], { budgetMs: 150, at: 2, read });
  assert.ok(Date.now() - t0 < 400, 'did not wait for the slow course');
  assert.deepEqual(r.progress, { 1: { done: 1, total: 1 }, 2: { done: 0, total: 1 } });
  delete process.env.CIRCLE_HEADLESS_TOKEN;
  assert.deepEqual(await P.courseProgress('m@example.com', [1], { read }), { progress: {}, unavailable: true }, 'no Circle member API: nothing, quietly');
  if (saved) process.env.CIRCLE_HEADLESS_TOKEN = saved;
  console.log('library progress budget: ok');
}

// Dec 20 2026: a course the member has joined in Circle is theirs, whatever their plan says (never "Locked · See how to join")
{
  const owned = L.ownedFrom([{ id: 2900104, name: 'Awakened Body Certificate', slug: 'awakened-body-certificate' }, { id: 1, name: 'Not mine', is_space_member: false }]);
  const r = [
    { department: 'Yoga', title: 'Awakened Body Certificate', url: 'https://www.embodiedphilosophy.com/courses/awakened-body-certificate', access: 'wisdom plus', space_id: '2900104', checkout: 'https://ss.embodiedphilosophy.com/checkout/x' },
    { department: 'Yoga', title: 'Wisdom item', url: 'https://ss.embodiedphilosophy.com/c/w', access: 'wisdom plus' },
    { department: 'Yoga', title: 'Not mine', url: 'https://ss.embodiedphilosophy.com/c/n', access: 'wisdom plus', space_id: '1' },
  ];
  const it = L.shapeLibrary(r, 'none', false, [], owned).items;
  assert.equal(it[0].locked, false, 'a bought certificate is open to a member with no plan'); assert.equal(it[0].owned, true); assert.equal(it[0].bought, true);
  assert.equal(it[0].url, 'https://ss.embodiedphilosophy.com/c/awakened-body-certificate', '…and its card opens the Circle space');
  assert.equal(it[1].locked, true, 'what they have not joined stays locked'); assert.equal(it[2].locked, true, 'a space they are not a member of is not theirs');
  assert.equal(L.shapeLibrary(r, 'wisdom_plus', false, [], owned).items[0].bought, false, 'on the plan that opens it, it is not counted as bought');
  assert.equal(L.shapeLibrary(r, 'none', false).items[0].locked, true, 'without the Circle lookup, the plan decides as before');
}
console.log('library owned-course checks passed');
