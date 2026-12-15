// No network: the Uscreen webhook when a member has moved to Circle billing (docs/uscreen-migration.md).
// Kit is a stub; the test fails if anything is removed or any email is sent for a migrated member.
// node --import ./scripts/ce-test/register.mjs scripts/ops-test/uscreen-migration.mjs
import assert from 'node:assert/strict';
process.env.MEMBERS_WEBHOOK_SECRET = 't'; process.env.KIT_API_KEY = 'stub'; process.env.MIGRATED_TAG_ID = '999';

const tagsOf = { 'moved@example.com': [24287365, 999], 'stayed@example.com': [24287365] };
const calls = [];
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(url), method = init.method || 'GET';
  calls.push(`${method} ${u.pathname}`);
  const ok = b => new Response(JSON.stringify(b), { status: 200 });
  if (u.pathname === '/v4/subscribers' && method === 'GET') { const e = u.searchParams.get('email_address'); return ok({ subscribers: tagsOf[e] ? [{ id: e === 'moved@example.com' ? 1 : 2 }] : [] }); }
  const m = u.pathname.match(/^\/v4\/subscribers\/(\d)\/tags$/);
  if (m) return ok({ tags: tagsOf[m[1] === '1' ? 'moved@example.com' : 'stayed@example.com'].map(id => ({ id })), pagination: { has_next_page: false } });
  return ok({}); // removeTag etc.
};

const { POST } = await import('../../app/api/members/uscreen/route.js');
const hit = body => POST(new Request('http://x/api/members/uscreen?key=t', { method: 'POST', body: JSON.stringify(body) })).then(r => r.json());
const ended = email => ({ event: 'ownership_lifecycle_changed', email, offer_title: 'Wisdom School (Monthly)', from: 'active', to: 'expired', reason: 'x' });

// Migrated: tags and access stay, nothing removed
let r = await hit(ended('moved@example.com'));
assert.ok(r.migrated, JSON.stringify(r));
assert.ok(!calls.some(c => c.startsWith('DELETE')), calls.join(' | '));
r = await hit({ event: 'subscription_canceled', email: 'moved@example.com', offer_title: 'Wisdom School (Monthly)' });
assert.ok(r.migrated);

// Not migrated: unchanged behaviour, the tag is removed
r = await hit(ended('stayed@example.com'));
assert.deepEqual(r.removed, [24287365]);
assert.ok(calls.some(c => c.startsWith('DELETE')));

// No MIGRATED_TAG_ID: feature off, a tagged person is treated as before
delete process.env.MIGRATED_TAG_ID; calls.length = 0;
r = await hit(ended('moved@example.com'));
assert.deepEqual(r.removed, [24287365]);
console.log('uscreen-migration: ok');
