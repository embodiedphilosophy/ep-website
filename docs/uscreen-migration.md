# Moving members from Uscreen billing to Circle billing

Why: Uscreen still charges members who should now pay through a Circle paywall. Access already works in Circle for
Uscreen members (Uscreen webhook → Kit tags → Circle groups, `lib/membership.js`), so being "in Circle" does not mean
they pay Circle. Billing has to be moved on purpose, one person at a time, without losing their access.

## The safe order for each person
1. They subscribe through the matching Circle paywall (Circle puts them in the access group).
2. Confirm it in Circle (paywall subscribers list).
3. Tag them in Kit **Migrated: Circle billing**. Its tag id goes in the environment variable `MIGRATED_TAG_ID`
   (Vercel + cloud environment). Unset = the feature is off and nothing below changes.
4. Cancel their Uscreen subscription (and refund any overlap if you choose to).

## What the code does (`app/api/members/uscreen/route.js`)
- Uscreen "access ended" for a tagged person: their member tags stay, so the Kit → Circle sync does **not** remove the
  Circle groups the paywall gave them. No director email.
- Uscreen "cancellation" for a tagged person: no director email.
- Everyone else: exactly as before (tags removed when access ends, directors told).
- Test, no network: `node --import ./scripts/ce-test/register.mjs scripts/ops-test/uscreen-migration.mjs`.

## Known gaps
- If a migrated member later cancels on Circle, Circle removes the group but their Kit tags stay. Circle cancellation
  handling still has no data source (see `docs/ops-handoff.md` section 7).
- Nothing yet applies the Migrated tag in bulk or lists who still needs to move; the audit so far was a one-off
  comparison of the Uscreen customers export with Circle access groups.
- The Uscreen export has no payment processor column. Cards may be movable Stripe to Stripe by Uscreen support;
  PayPal agreements cannot be moved, those members re-subscribe.

## Decisions made (Dec 2026)
- A Wisdom School 6 Months paywall is to be created in Circle (Circle admin only; its API cannot create paywalls).
- Premium and Apps (54 people) get their own paywall at their old price; Plus Annual already has a Circle paywall.
- Basic and Yoga Pass members move to Meditation Pass. All Yoga Pass content moves into the Meditation Pass access
  group (162606): add the yoga spaces to that group in Circle. `TAG.yoga` has no Circle group in
  `lib/membership.js` today, so yoga access is not tag-driven; check this before the move.
- Open: whether billing can be switched without members acting. See docs/uscreen-migration-emails.md (A or B).
  Drafts are not sent. Reading the plans: docs/handoff/uscreen-plans-extension.md.
