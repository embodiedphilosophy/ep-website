# Ops dashboard test kit

Run the dashboard locally against **synthetic data**, so nothing real is read-then-written: no sheet writes, no
emails, no Motion/Kit/Circle/Make changes. Then check the public website is unchanged against the **live** sheet
before merging.

## Files
| File | What it does |
|---|---|
| `mock.mjs` | One local server (port 4555) standing in for Google (token, Sheets incl. writes, Calendar), Kit (read only), Calendly (read only: one-to-one bookings and what each mentee wrote), Make's image webhook, and a GET-only proxy to Motion. Every write is applied to in-memory data and logged; anything else outbound is refused and logged. Synthetic EP-Programming-Calendar, Social Engine and Team data live at the top of the file. Options: `MOCK_READONLY=1` refuses sheet writes; `MOCK_AUTO=1` marks two Motion tasks auto-completed. |
| `env.sh` | `source` it: points the app at the mock, makes a throwaway `OPS_SECRET` in `out/`. |
| `run.sh` | Starts the mock, builds and starts the app on :3100, mints a sign-in cookie for jacob@ (`out/cookie.txt`, via `cookie.mjs`; pass another email to test as someone else), makes `out/upload-test.png`. `--no-build` skips the build. |
| `shoot.cjs` | Screenshots every /ops page (list in `pages.json`) at desktop and phone width; reports HTTP status, horizontal overflow and page errors. POSTs are blocked. `node scripts/ops-test/shoot.cjs scripts/ops-test/out label` |
| `feed.cjs` `crop.cjs` `newpost.cjs` `email.cjs` | Click-through tests of Content → Social (feed and post editor, crop/upload, new post, snippets/quotes) and Content → Email (promo emails vs Kit). Writes go to the mock; check `out/mock.log` for exactly what would have been written. |
| `today-settings.cjs` | Settings → Website → "Today: teaching" and "Today: sacred days" (what Circle's Today page reads): edit a week, add a week, "Create it" for the missing tab, add a day. Screenshots in `out/today-settings-*.png`. |
| `courses.cjs` | Course Library click-through (filters, live counts, toggle-off chips, Clear all, list view, empty state, phone filter sheet, offering page, buy links). Screenshots in `out/courses-*.png`. |
| `ads-schedule.mjs` | No network: the ads schedule rules (`lib/ops/ads.js`): who may edit (directors and the Ads role), the seed in `data/ads-schedule.json` (21 campaigns, pay-what-you-can dates equal the site's windows, Sunday to Saturday, no overlaps), saving rules, timeline rows. `node scripts/ops-test/ads-schedule.mjs` |
| `ads.cjs` | Ops → Ads in a browser: Create it (fills the 21 campaigns), timeline, edit with a refused end date, add a row, phone list, the Ads role (mint `out/cookie-rebecka.txt` and `out/cookie-irene.txt` with `cookie.mjs rebecka@example.com` / `irene@example.com`). Writes and Change Log lines go to the mock. |
| `meta-mock.mjs` | A stand-in for Meta's Graph API on :4560 (campaigns, ad sets, the pixel, account spend), in memory; `run.sh` starts it and `env.sh` points `META_GRAPH_BASE` at it. A campaign switch is applied in memory and logged in `out/meta.log`; anything else is refused. Control it with `POST /_set`. |
| `ads-autostart.mjs` | No network: the morning auto-start rules (`lib/ops/adstart.js`), each check on its own, the dry run, the sheet switch, the ceiling counting campaigns started earlier in the run. `node --import ./scripts/ce-test/register.mjs scripts/ops-test/ads-autostart.mjs` |
| `ads-morning.cjs` | The morning run end to end against the sheet mock and the Meta stand-in: held (switch off, stale pixel, ceiling), started (Meta, sheet, Change Log, digest email to the mock), Stop from the digest link, the Started this morning list on a phone. Start the app with `OPS_TEST_ADS_LIVE=1 OPS_TEST_RESEND=1 bash scripts/ops-test/run.sh` ("live" = against the stand-in only). |
| `ads-failearly.mjs` | No network: the day-8 fail-early rule (`lib/ops/adsfail.js`): every pass/fail edge ($75, 1.2×, all ad sets paused), the 8th morning, the plan for the real 2027 seed (8 later courses a week earlier, still Sundays, same order, the site's windows follow), Meta's end-of-day time. `node --import ./scripts/ce-test/register.mjs scripts/ops-test/ads-failearly.mjs` |
| `ads-failearly.cjs` | The rule end to end (same start as `ads-morning.cjs`): a 0.71× campaign fails on day 8, the proposal and digest, nothing pauses until a yes, not approvable until the site's windows tab exists, one press moves the schedule, the windows and Meta's end times, a second press does nothing, the Ads role only, a dismissal, phone width. |
| `ads-drafts.mjs` | No network: the Wisdom School draft rules (`lib/ops/adsdrafts.js`) with the doc's lecture dates and the seed: the drafting window, skipped lectures, no double drafts, retargeting dates, templates missing or Meta failing. `node --import ./scripts/ce-test/register.mjs scripts/ops-test/ads-drafts.mjs` |
| `ads-drafts.cjs` | Drafts end to end (same start as `ads-morning.cjs`; the mock Master Schedule has a Jun 1 2027 lecture): off by default, schedule rows without templates, paused Meta copies with templates, never started by themselves, the Drafts to check list on a phone. |
| `ads-pass.mjs` | No network: Meditation Pass judging (`lib/ops/adspass.js`: cost per drop-in or trial, learning/good/watch/over/unset, StartTrial missing) and the weekly “This Monday with [teacher]” ad (which Monday, which days, the no-teacher warning). `node --import ./scripts/ce-test/register.mjs scripts/ops-test/ads-pass.mjs` |
| `ads-pass.cjs` | Pass and Monday ads end to end (same start as `ads-morning.cjs`): an over-the-limit Pass proposes a pause (pauses nothing until approved), one Monday ad per week, approval needs the template and ad set first, the copy lands paused in the Pass ad set, StartTrial-missing flag, phone width. |
| `ads-topup.cjs` | An older Ads Settings tab gets the newer settings from one button, leaving its own rows alone. Run on a fresh mock. |
| `wisdom-hub.mjs` | No network: the Wisdom School hub's rules (`lib/hub/wisdom.js`) with synthetic Circle data and the real config and seed files: plan, locks, October as the current month, Up next, pathways, library, CE, the year, book club, new-since counts. `node scripts/ops-test/wisdom-hub.mjs` |
| `wisdom-hub.cjs` | The hub page in a browser (`/school/wisdom-school`) for each plan, every tab, desktop and phone width, the upgrade pop-up and the phone layout. Needs `circle-mock.mjs` as Circle, the app on :3200 with `DATABASE_URL` unset and an admin `ep_school` cookie in `out/ws-cookie.txt` (docs/wisdom-hub.md). |
| `meditation-hub.mjs` / `.cjs` | The Meditation Pass hub (`docs/meditation-hub.md`): `.mjs` is the rules with no network; `.cjs` is the page in a browser for each plan at desktop and phone width (needs `circle-mock.mjs` and the sheet mock, app on :3200, see the doc). |
| `ws-pathways.cjs` | Settings → "Wisdom School hub: pathways": Create it (fills the seven 2026 pathways), add a pathway. Writes go to the mock. |
| `retreat.mjs` | No network: the retreat booking rules (`lib/retreat/rules.js`): places counted from deposits and running holds, lapsed holds, the same-moment race for the last place, early/standard rates, Kit purchase payloads. `node scripts/ops-test/retreat.mjs`. The full flow (holds, Kit webhook, Ops → Retreats) runs against the mock: start the app with `MEMBERS_WEBHOOK_SECRET` set and POST Kit purchase payloads to `/api/members/kit-purchase?key=…`. |
| `site-check.sh` | The merge gate. Builds origin/main and this checkout with the **real** environment (live sheet, read only) and runs `scripts/compare-site.py` on every public page. The bar: `15 pages compared, 0 differ`. |
| `out/` | Logs, cookie, screenshots (git-ignored). |

## Typical loop
```bash
bash scripts/ops-test/run.sh                    # mock + build + start
node scripts/ops-test/shoot.cjs scripts/ops-test/out after
node scripts/ops-test/newpost.cjs               # or whichever flow you touched
grep -E "WROTE|APPENDED|BLOCKED" scripts/ops-test/out/mock.log
bash scripts/ops-test/site-check.sh             # before merging to main, if lib/ or a site page changed
```
Notes: the mock keeps state until restarted (rerun `run.sh`). Cached sheet reads survive builds in
`.next/cache/fetch-cache` (`run.sh` clears it). Playwright: the cloud image has it in /opt/node-tools; locally `npm i -D playwright`.
When you add a sheet tab or column the dashboard reads, add it to the synthetic data in `mock.mjs` too.
