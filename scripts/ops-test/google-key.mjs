// GOOGLE_PRIVATE_KEY in every form a paste into Vercel can take (lib/google.js pemKey): the key with real line breaks or "\n", with the
// JSON file's quote marks and comma, the whole "private_key": "…" line, the whole JSON file. Each must sign; a paste that isn't a key
// is refused with a message that never repeats what was pasted. A throwaway key made here; no network.
// node --import ./scripts/ce-test/register.mjs scripts/ops-test/google-key.mjs
import crypto from 'node:crypto';
import { pemKey } from '../../lib/google.js';
let bad = 0; const t = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  ' + x}`); if (!ok) bad++; };

const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const pem = privateKey.export({ type: 'pkcs8', format: 'pem' });            // -----BEGIN PRIVATE KEY----- …, as Google gives it
const escaped = pem.replace(/\n/g, '\\n');                                   // as it sits inside the JSON file
const file = JSON.stringify({ type: 'service_account', client_email: 'site@example.iam.gserviceaccount.com', private_key: pem }, null, 2);
const signs = (k, pub = publicKey) => { try { const sig = crypto.createSign('RSA-SHA256').update('x').sign(k); return crypto.createVerify('RSA-SHA256').update('x').verify(pub, sig); } catch { return false; } };

const forms = {
  'the key with real line breaks': pem,
  'the key with \\n (as before)': escaped,
  'the key with its quote marks': `"${escaped}"`,
  'the key with its quote marks and comma': `"${escaped}",`,
  'the whole "private_key": line': `  "private_key": "${escaped}",`,
  'the whole JSON file': file,
  'with spaces and Windows line breaks around it': `\r\n  ${pem.replace(/\n/g, '\r\n')}  \r\n`,
};
for (const [name, raw] of Object.entries(forms)) {
  t(`signs: ${name}`, signs(pemKey(raw)));
}
const old = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), rsa = old.privateKey.export({ type: 'pkcs1', format: 'pem' });
t('an older "RSA PRIVATE KEY" works too', signs(pemKey(rsa), old.publicKey));
for (const [name, raw] of [['empty', ''], ['the email pasted by mistake', 'site@example.iam.gserviceaccount.com'], ['half a key', pem.slice(0, 200)]]) {
  let msg = ''; try { pemKey(raw); } catch (e) { msg = e.message; }
  t(`refused, with what to paste: ${name}`, /isn’t a private key/.test(msg) && (!raw || !msg.includes(raw.slice(30, 60))), msg);
}
console.log(bad ? `\n${bad} FAILED` : '\nall passed'); process.exit(bad ? 1 : 0);
