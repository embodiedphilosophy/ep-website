# Program parts sold one by one: how a buyer gets access

Ops (ep-ops `lib/ops/partcheckouts.js`) makes a Stripe payment link for each part of a program. The website's Stripe webhook
(`/api/retreat/stripe`) gives the access. Code: `lib/purchases/opsparts.js`, `lib/purchases/stripecourse.js` `fulfil`.
No part is written into the website's code, and Ops needs no new field.

## Where it comes from (read at the moment of payment)

| Buyer gets | Read from |
|---|---|
| Circle course or space | the part's Course Library entry, `circle_course_id` / `circle_space_id`; if empty, `circle_course_space_id` / `circle_home_space_id` on its **Circle Groups** row |
| Circle live-sessions space | `circle_event_space_id` on the **Circle Groups** row |
| Kit "Enrolled" tag (welcome email, one-hour Zoom reminders) | `tag_id` (or `enrolled_tag`) on its **Program Emails** row |
| Kit "Purchased: <part title>" tag | the entry's title, made if missing |

A tab row belongs to a part when its `offering` / `series` is the entry's series or ID.

Receipt: Stripe's own, if the SC account emails receipts. After paying, the buyer sees Stripe's own confirmation page.

## Before publishing a part's link, in Ops
1. Push the part to Circle (or link its space), and publish it there.
2. Set up its student emails and turn the welcome email on.

`/api/course/parts-check` (daily, and by hand with `?key=CRON_SECRET&quiet=1`) lists every part with a checkout and what is missing.

## When something is missing
What is known is still given. The sale is marked failed, `STAFF_ALERT_EMAIL` (default Jacob) is emailed through Resend, and
Stripe tries again, so fixing it in Ops is usually enough. The same happens for a paid course checkout the website doesn't know.

## Limits
- Renaming a part after sales starts a new "Purchased:" tag. The "Enrolled" tag stays.
- A Reminder Rule with its own audience sends to that audience instead of the "Enrolled" tag.
- Refunds remove nothing, as with other purchases.
