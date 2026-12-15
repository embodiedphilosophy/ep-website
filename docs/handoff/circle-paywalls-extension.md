# Handoff: find out how our Circle paywalls are set up (browser extension)

For a browser agent (Claude in Chrome) working in Jacob's signed-in Circle admin. **Read only: change nothing,
cancel nothing, refund nothing, email nobody.** Do not copy card or payment details. Report to Jacob.

## Why
We are moving Wisdom School, Plus, Meditation Pass and Sādhana School members from Uscreen billing to Circle
paywalls (`docs/uscreen-migration.md`). The Admin API cannot tell us who pays through a paywall or what each paywall
grants, so we need it from the admin screens. The community is ss.embodiedphilosophy.com (Circle).

## Find, for every paywall
Look under Settings → Paywalls (also check Plans / Monetization if it is named differently). For each paywall:
1. Name, status (live or draft), and the checkout link members would use.
2. Each price: amount, currency, monthly / annual / 6 months / one-time, any trial.
3. Which access group(s) a purchase puts people in. Match to these ids if you can:
   Meditation Pass 162606, Wisdom School 162607, Wisdom School Plus 162608, Sādhana School year 162496,
   Mentorship 162494, seasons 162490 to 162493.
4. Payment processor behind it (Stripe or PayPal) if shown.
5. Subscriber count, and whether the screen has an Export (CSV) button.

## Then export, if the button exists
Export the subscribers for each paywall (email, paywall, price, status, next charge date). Tell Jacob where each file
was saved. Do not paste the list into chat or a public page; it is member data.

## Report back as
A table: paywall | live? | prices | access group(s) granted | processor | subscribers | exported?
Then answer: which Uscreen plans have no matching paywall yet (Uscreen plans: Wisdom School Monthly / 6 Months /
Annual, Plus Monthly / Annual, Premium Monthly / Annual, Wisdom School + Sadhana School, Meditation Pass Monthly,
Yoga Pass). Say plainly anything you could not see or are unsure of.

## Stop and ask Jacob if
Circle asks you to confirm anything, shows a Save or Publish button you would have to press, or asks for a password.
