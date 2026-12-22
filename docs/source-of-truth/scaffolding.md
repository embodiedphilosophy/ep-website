# Source of truth: The Weekly Scaffolding

Finding, 22 Dec 2026.

## The rule (Jacob, 22 Dec 2026)

Every fact in an EP email, page or screen is fed by what is centred in **Ops**. A thing Jacob once made by hand,
outside any system (a Kit draft, a spreadsheet tab, a constant typed into code), is never the source. Where such
an original still drives an output, treat it as a debt to move into Ops, not as the truth to copy.

## Why the Scaffolding is an example

The issue is assembled by `lib/scaffolding.js` from four places, none of them a single record in Ops:

| What | Where it comes from today | The ambiguity |
| --- | --- | --- |
| Layout, colours, section order | Copied from the Kit draft "The Weekly Scaffolding — MASTER (duplicate, don't send)", a hand-made draft in Kit | The design's source is a Kit draft nobody edits through Ops |
| The issue's words (subject, reflection, Sanskrit, video, Tarka, P.S.) | One row per issue in the "Weekly Scaffolding" tab of EP-Programming-Calendar | A sheet tab, behind the Ops form |
| This Week's events and buttons | The Master Schedule plus Track Defaults | Already Ops-fed: the model to follow |
| Masthead title, section names, Study With Us cards (copy, prices, colours), the members' block label, member tags | Constants in `lib/scaffolding.js` and the env var `SCAFFOLDING_PILGRIMAGE_TAGS` (in ep-ops, the live copy, also `lib/scaffoldtree.js`) | Fixed in code, invisible to staff |

## Drift found

- **This repo's copy of the builder is the stale one.** Its masthead says **"The Weekly Scaffolding"** and its members'
  block says **"Pilgrimage Weekly"**. The live builder is in the ep-ops repo (`lib/scaffolding.js`, `lib/scaffoldtree.js`),
  where the names are already "The Scaffolding" and "Wisdom School Weekly". The dashboard (`/ops`) no longer lives here.
- In ep-ops those names are typed twice, in two builders, so the next rename can make the preview and the Kit draft disagree.
- "Meditation Pass · $9.99/mo" and the other Study With Us lines are typed in code, so a price or name change in Ops
  would not reach the email.
- The Weekly Scaffolding cron here duplicates the one in ep-ops.

## What "fed by Ops" means here

1. **One issue record in Ops** holds the issue's words. Staff edit it in the Scaffolding page. Whether the record
   lives in Neon or stays in the sheet tab is open (the same question as the course record); either way staff only
   touch it through Ops (`lib/ops/store.js`).
2. **Every fixed piece becomes an Ops setting** with a name staff recognise: masthead title, section names, the
   members' block name and which memberships see it, the Study With Us cards (read from the course and product
   records, so names and prices follow).
3. **Kit is output only.** The Kit draft is built from Ops and never edited as the source; edits made in Kit after
   the build are lost on the next build, and the page says so.
4. **The hand-made MASTER draft in Kit is retired** once its look is fully expressed in code driven by Ops settings.

## For Harmony

The Harmony knowledge base and the live builder are in the ep-ops repo. The same finding is filed there
(`docs/harmony-knowledge/inbox/2026-12-22-scaffolding-source-of-truth.md`). Please:

- Log this as a dated entry in `findings.md`, and Jacob's rule above in the decisions log.
- Treat any output whose words differ from Ops (masthead, block names, card prices) as a "Different" in Connections
  terms. Propose the fix; don't apply it silently.
