# embodiedphilosophy.com + the Ops dashboard

One Next.js 16 app on Vercel (auto-deploys from `main`): the public website, and the staff dashboard at `/ops`
(`app/ops/*`, APIs in `app/api/ops/*`, logic in `lib/ops/*`). Owner: Jacob Kyle (jacob@embodiedphilosophy.com).

**Read `docs/ops-handoff.md` first**: the dashboard's brief, architecture map, design rules and the backlog in
order. This file adds the safety rules and how to test.

## Ground rules
- **Spreadsheets are the hidden source of truth; the dashboard is the interface.** Staff never edit sheets directly.
  Every change goes through `lib/ops/store.js` (`updateRow` / `updatePlain` / `addPlain`): columns found by header
  name, formula columns never written, conflict check against the `before` values (409), every change logged to
  the Change Log tab, and `refreshSite()` after a save so cached reads expire.
- **The same sheets drive the public website.** Never break it. Any change to `lib/` or a public page must pass
  `bash scripts/ops-test/site-check.sh` (all pages SAME against the live sheet) before it reaches `main`.
- **Test with `scripts/ops-test/`** (synthetic mock, see its README). Never test by writing to real systems:
  no real sheet or database writes, emails, Motion tasks, Kit/Circle/Make changes, social posts, and no daily
  cron run.
  Real external writes (a test Instagram post, switching on `CIRCLE_EVENT_SYNC=live`) need Jacob's explicit OK.
- Google allows ~60 sheet reads a minute: display endpoints use light cached reads (`{ light: true }`), saves
  use fresh reads.
- Never print secrets or env values. Credentials are environment variables (Vercel and the cloud environment).
- One branch + PR per piece of work (Jacob merges). Before opening the PR: `npm run build`, the relevant
  `scripts/ops-test/` flows, phone width, and `site-check.sh` if `lib/` or a public page changed. Say in the PR
  what you tested and what you couldn't.
- Write UI copy and messages in plain, warm English; no jargon in what staff read.
- **Ops is the source of truth; hand-made originals are not.** Every fact in an email, page or screen must come from what
  is centred in Ops. Something Jacob once made by hand outside any system (a Kit draft, a sheet tab, a constant in
  code) is a debt to move into Ops, never the truth to copy. When you find one driving an output, say so in the PR and
  record it. Example and plan: `docs/source-of-truth/scaffolding.md`.

## Systems and sheets
- **EP-Programming-Calendar** (`CALENDAR_SHEET_ID`): Schedule + Event Details (header row 4, IDs `E###`) feed the
  Master Schedule formula view; also Team, Task Templates (with `done_when`), Track Defaults, Circle Groups,
  Resources, Teachers, Course Pages, Weekly Scaffolding, Site * tabs (website content), WS Pathways (the Wisdom School hub in Circle, `docs/wisdom-hub.md`), Change Log.
- **EP Social Engine** (`1IWmlLqZNPgmMuPgdM9HkVQagQNwPylAd0zi4YcUtEIM`): Weekly Plan, Image Library, Quote
  Library, Caption Bank, Rules… Make scenario "EP Social: Publish approved posts" publishes `Approved` rows at
  their time, downloading the picture **from Drive** (image_url must be an lh3 Drive link). New pictures (uploads,
  crops) go to Drive through the Make scenario "EP Social: Dashboard images ↔ Drive" (`SOCIAL_IMAGES_HOOK`).
- **EP Revenue & Metrics System (2026)** (`1gK_02Szjd76AYEUCNcUHAXZtJZh5PYIwSpzrek4OSYs`): Insights reads it
  (Make fills it from Stripe, PayPal, Meta).
- **Tarka Operations** (`1BYfIfwxeLiJ1cln855c5t8PVT1Hg6QPqdRYDhI8NShc`): the Tarka journal's tracker (Calendar,
  Tasks, Editorial Pipeline, Editions, Contacts, Targets, Team, Task Templates, Key). Planned Tarka area.
- **Tasks and the time clock** live in Neon Postgres (`DATABASE_URL`); always go through `lib/ops/taskstore.js`.
  Motion only gets Jacob's daily digest. Local tests unset `DATABASE_URL` (tasks then read from Motion, read only).
- **Kit** (email, `KIT_API_KEY`; read-only checks; promo broadcasts carry the
  event ID like `[E047] Promo #2`), **Circle** (community + live streams, `CIRCLE_API_TOKEN`; event sync is a dry
  run until `CIRCLE_EVENT_SYNC=live`), **Make** (automations), **Vercel Blob** (teacher uploads).
- **Three things the rest of these notes don't mention (verified 21 Dec 2026; details in the ep-ops repo, `docs/harmony-knowledge/findings.md`, on branch claude/modest-archimedes-0k5x9c until PR 596 there merges):**
  - **Zapier and Klaviyo are still wired in.** Stripe still sends live events to Zapier (two endpoints on the main account, one enabled) and to Klaviyo (main and Courses accounts). Kit took over email in October 2026. Don't switch either off without checking what still depends on it.
  - **EP has four Stripe accounts:** Main (subscriptions: Wisdom School, Meditation Pass), Circle (paywalls), SC (website checkouts, retreat balances) and Courses (older invoices). The website's own Stripe webhook is switched on in one account and off in two.
  - **Hidden switches in Vercel (website project) decide how a course is sold, and no sheet or dashboard screen shows them.** `STRIPE_OPEN_SESSIONS` lists the Open Session slugs sold on the site's own Stripe checkout (today the six Saturday workshops). `STRIPE_COURSE_CHECKOUT` lists course slugs sold on Stripe instead of Kit; it is a sensitive Vercel value, so it can only be read in Vercel. Adding or renaming a workshop needs a Vercel edit and a deploy, not only an Ops change.
- Being retired: Kajabi, Uscreen, Vimeo (the Vimeo ID only feeds the site's free-preview players).

## People and access (`lib/ops/nav.js`, Team tab)
Directors see everything incl. Settings (`/ops/settings`). Floss, Irene and Jacob edit events. The Social role edits Social.
Teachers see only their own work. Tarka (planned): Jacob, Stephanie Corigliano (Editor-in-Chief), Floss Harry.
