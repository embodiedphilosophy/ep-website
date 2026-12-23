// The shadow reader (audit step 5): reads the Products tab, when it exists, and LOGS every difference from what the code holds. It never
// changes what is sold, priced or shown; nothing imports its answer. With PRODUCTS_SHADOW off (the default) it does nothing at all, and with
// no Products tab it does nothing either. Read only: one sheet read, no write, no Stripe, Kit or Circle call.
import { readTab } from '@/lib/sheet';
import { PRODUCT_COLUMNS, FREE_COLUMNS, codeRows } from './code';

export const shadowOn = (env = process.env) => /^(on|1|true|yes)$/i.test(String(env.PRODUCTS_SHADOW || '').trim());
const norm = v => String(v ?? '').trim();

// sheet rows (header-keyed, lower-cased) against the code rows → { missing, extra, changed }. Pure.
export function compareProducts(sheetRows, code) {
  const bySheet = new Map(), dupes = [];
  for (const r of sheetRows || []) { const k = norm(r.product_key); if (!k) continue; if (bySheet.has(k)) dupes.push(k); else bySheet.set(k, r); }
  const byCode = new Map(code.map(r => [r.product_key, r]));
  const missing = [...byCode.keys()].filter(k => !bySheet.has(k));
  const extra = [...bySheet.keys()].filter(k => !byCode.has(k));
  const changed = [];
  for (const [k, c] of byCode) {
    const s = bySheet.get(k);
    if (!s) continue;
    for (const col of PRODUCT_COLUMNS) {
      if (FREE_COLUMNS.includes(col)) continue;
      if (norm(s[col]) !== norm(c[col])) changed.push({ product_key: k, column: col, sheet: norm(s[col]), code: norm(c[col]) });
    }
  }
  return { missing, extra, changed, duplicates: dupes };
}

const count = d => d.missing.length + d.extra.length + d.changed.length + d.duplicates.length;

// One look. { read } is for tests. Returns a plain summary and logs one line when there is anything to say.
export async function runShadow({ env = process.env, read = () => readTab('products'), code = codeRows, log = console.warn } = {}) {
  if (!shadowOn(env)) return { off: true };
  const rows = await read();
  if (!rows) return { tab: false };   // no Products tab yet: nothing to compare
  const d = compareProducts(rows, code());
  const n = count(d);
  if (n) log(`[products-shadow] ${n} difference${n === 1 ? '' : 's'} between the Products tab and the code (the code values are still the ones used): ${JSON.stringify({ ...d, changed: d.changed.slice(0, 40) })}`);
  return { tab: true, rows: rows.length, differences: n, ...d };
}
