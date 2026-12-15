# Handoff: read the Uscreen plans and the Circle Plus Annual paywall (browser agent)

For a browser agent (Claude in Chrome) in Jacob's signed-in Uscreen admin and Circle admin.
**Read only: change nothing, cancel nothing, refund nothing, email nobody. Do not copy card or payment details.**
Report to Jacob. This follows `docs/handoff/circle-paywalls-extension.md`.

## Why
We are moving Uscreen members onto Circle paywalls (`docs/uscreen-migration.md`). Some Uscreen plans have no matching
Circle paywall, and we need to know exactly what each one charged and included before we build its replacement.

## Uscreen (admin → Subscription plans / Offers / Storefront)
For each of these plans: Wisdom School (6 Months), Monthly Premium, Annual Premium, (Apps) Monthly Premium, Monthly
Basic, Annual Basic, The Yoga Pass, Yoga Pass for 2025 YTT Students, Wisdom School Plus (Annual), Meditation Pass:
1. Price, currency, billing interval, and whether it renews forever or stops (the 6 Months plan: does it renew after
   6 months, or end?). Any trial, setup fee, or price that differs by country or by store (the Apps plan is probably
   the in-app purchase price, which can differ).
2. What the plan includes: which content, series, courses, live streams or downloads (name them), plus any
   features such as live Q&A, replays, community.
3. For Premium, Apps and Basic: how they differ from each other and from Wisdom School.
4. For The Yoga Pass and the 2025 YTT plan: the exact list of videos, series or collections that make up the
   Yoga Pass content (this content is moving to Meditation Pass).
5. The payment processor for the plan if shown (Stripe or PayPal), and whether Uscreen shows a per-member
   processor in the customer record.
6. Number of active subscribers per plan.

## Circle (admin → Paywalls)
For "Wisdom School Plus" annual (and any other yearly paywall): price, currency, interval, access groups it grants,
checkout link, live or draft. Also list every paywall's checkout link in one table.

## Circle: where the Yoga Pass content would go
Under Spaces, find any space or space group that holds yoga content, and tell Jacob which access group(s) each is
in now. We need to add those spaces to the Meditation Pass access group (162606). Do not change them.

## Report back as
Table: Uscreen plan | price | interval | renews? | what is included | processor | active subscribers.
Then the Circle table. Then "unknown or couldn't see". Do not paste member emails.

## Stop and ask Jacob if
Anything asks you to confirm or save, a Save or Publish button would have to be pressed, or a password is needed.
