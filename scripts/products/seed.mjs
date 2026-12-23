// Audit step 5: builds the Products table's rows from the constants in code (lib/products/code.js) and prints them.
//   node --import ./scripts/ce-test/register.mjs scripts/products/seed.mjs [--json=rows.json] [--md=table.md] [--ops-repo=../ep-ops] [--to-mock]
// Reads files only. It writes nothing to a sheet unless --to-mock, which refuses to run unless the sheet address (SHEETS_BASE) is this
// machine (the synthetic mock in scripts/ops-test/mock.mjs). It never reads a Stripe, Kit, Circle or Google secret.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const { buildProducts, PRODUCT_COLUMNS } = await import('../../lib/products/code.js');

const entries = buildProducts();

// The pay-what-you-can windows are also typed in the other repo (ep-ops data/pwyc-windows.json): compare them when it is given
const ops = arg('ops-repo');
if (ops) {
  const other = JSON.parse(fs.readFileSync(path.join(ops, 'data/pwyc-windows.json'), 'utf8'));
  for (const e of entries) {
    const slug = e.row.product_key.startsWith('course-') ? e.row.course_id : '';
    const o = slug && other.find(w => w.slug === slug);
    if (!o || !e.row.window_starts) continue;
    const mine = `${e.row.window_starts} to ${e.row.window_ends}`, theirs = `${o.starts} to ${o.ends}`;
    e.copies.push({ where: 'the window in the other repo (ep-ops data/pwyc-windows.json) vs this one', value: mine === theirs ? mine : `${mine} vs ${theirs}` });
    if (mine !== theirs) { e.differs = true; e.why = [e.why, 'the pay-what-you-can window differs between the two repos (audit 4.1 conflict 4)'].filter(Boolean).join('; '); }
  }
}

// "file:line" for where each product starts in code, found now, so the numbers are right on the day the table is made
const read = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n'); } catch { return []; } };
const find = (f, re) => { const i = read(f).findIndex(l => re.test(l)); return i < 0 ? '' : `${f}:${i + 1}`; };
function where(e) {
  const k = e.row.product_key, c = e.row.course_id;
  const out = [];
  if (k.startsWith('os-seat-')) out.push(find('components/opensessions/data.js', new RegExp(`\\{ n: ${e.row.part},`)), find('lib/purchases/stripecourse.js', /export const OPEN_SESSIONS = /), find('lib/opensessions/library.js', /export const SEAT/));
  else if (k === 'os-series') out.push(find('lib/purchases/stripecourse.js', /export const OPEN_SESSIONS = /), find('lib/opensessions/library.js', /export const SEAT/), find('lib/learn/funnels.js', /opensessions: \{/));
  else if (k === 'os-series-ns') out.push(find('lib/purchases/stripecourse.js', /function openSessionsNs/), find('lib/learn/funnels.js', /opensessions: \{/));
  else if (k === 'os-bump-yoga-philosophy') out.push(find('lib/purchases/stripecourse.js', /const ypBump/), find('lib/learn/funnels.js', /^ {2}yp: \{/));
  else if (k === 'medres-2027') out.push(find('lib/purchases/stripecourse.js', /'meditation-resolution': \{/));
  else if (k.startsWith('medres-bump-')) out.push(find('lib/purchases/stripecourse.js', new RegExp(`key: '${k.slice(12)}'`)));
  else if (k.startsWith('course-')) out.push(find('lib/learn/funnels.js', new RegExp(`^ {2}'${c}': \\{`)), c === 'shiva-sutras' ? find('lib/learn/courses.js', /'shiva-sutras': \{/) : '', e.row.window_starts ? find('data/pwyc-windows.json', new RegExp(`"slug": "${c}"`)) : '');
  else if (k.startsWith('offer-')) out.push(find('lib/learn/funnels.js', new RegExp(`^ {2}${k.slice(6)}: \\{`)));
  else if (k.startsWith('wisdom-school')) out.push(find('data/ws-hub.json', /"join_price"/), find('lib/site.js', /wisdomJoin/));
  return [...new Set(out.filter(Boolean))];
}

const money = v => (v === '' ? '' : `$${(Number(v) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 })}`);
const cell = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const lines = [];
lines.push('| Product key | Course (series key) | Part | Kind | Frozen name (on receipts and tags today) | Price | Usual / min | Checkout (names only) | Window | Sold by | Source line | Differs between copies? |');
lines.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const e of entries) {
  const r = e.row;
  const usual = [r.usual_price_cents && `usual ${money(r.usual_price_cents)}`, r.pwyc_min_cents && `min ${money(r.pwyc_min_cents)}`].filter(Boolean).join(', ');
  const win = r.window_starts ? (r.window_starts === r.window_ends ? r.window_starts : `${r.window_starts} → ${r.window_ends}`) : '';
  const diff = e.differs ? `**Yes.** ${e.why}. Copies: ${e.copies.map(c => `${c.where} = ${c.value}`).join('; ')}` : (e.copies.length ? `No (${e.copies.length} copies agree)` : 'Single copy');
  lines.push(`| \`${r.product_key}\` | ${cell(r.course_id)} | ${r.part} | ${r.kind} | ${cell(r.frozen_name)} | ${money(r.price_cents)} | ${usual} | ${cell(r.checkout_system)} | ${win} | ${cell(r.sold_by)} | ${where(e).map(x => `\`${x}\``).join('<br>')} | ${cell(diff)} |`);
}
const md = lines.join('\n');

if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(entries.map(e => e.row), null, 2) + '\n');
if (arg('md')) fs.writeFileSync(arg('md'), md + '\n');
if (!arg('json') && !arg('md') && !process.argv.includes('--to-mock')) console.log(md);
console.error(`${entries.length} products, ${entries.filter(e => e.differs).length} where the copies differ`);

if (process.argv.includes('--to-mock')) {
  const base = process.env.SHEETS_BASE || '';
  if (!/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(base)) { console.error('Refusing: --to-mock only writes when SHEETS_BASE is this machine (the synthetic mock). Nothing written.'); process.exit(2); }
  const { addTab, writeRange, colLetter } = await import('../../lib/google.js');
  const id = process.env.CALENDAR_SHEET_ID;
  await addTab(id, 'Products');
  const rows = [PRODUCT_COLUMNS, ...entries.map(e => PRODUCT_COLUMNS.map(c => e.row[c]))];
  await writeRange(id, `'Products'!A1:${colLetter(PRODUCT_COLUMNS.length - 1)}${rows.length}`, rows);
  console.error(`Wrote ${entries.length} rows to the Products tab on the mock at ${base}`);
}
