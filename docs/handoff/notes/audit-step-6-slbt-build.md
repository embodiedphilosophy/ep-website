# Audit step 6 (website half): SLBT Workshops as one course with eight parts, built switched off

The full note is in **ep-ops**: `docs/handoff/notes/audit-step-6-slbt-build.md`. This is the website's half. **Merge it together with the ep-ops pull request** (both change `lib/calendar.js` the same way and carry the same `data/slbt-parts.json`).

**Nothing a visitor sees or buys changes.** No file that names, prices, tags or sells a workshop was edited (`lib/purchases/stripecourse.js`, `lib/opensessions/library.js`, `lib/kittags/purchases.js`, `lib/learn/funnels.js`, `components/opensessions/data.js` are untouched).

| Piece | Where |
|---|---|
| The eight parts, with each frozen product name and Kit tag copied verbatim (the same file as in ep-ops; both tests pin its hash) | `data/slbt-parts.json` |
| The art of each part, keyed by part id (a copy of what `SESSIONS` holds; a test fails if they differ) | `components/opensessions/partart.js` (not `parts.js`: that is the React pieces) |
| The loader: `buildCourse(rows)`, `sessionsFromCourse(course)` (exactly today's `SESSIONS` shape), `loadCourse()` | `lib/course.js` |
| `SLBT_ONE_COURSE=shadow`: logs `[slbt-parts] N differences, M problems` and each difference, at most once in ten minutes | `lib/opensessions/partsshadow.js` |
| The hook: three lines in `sessionsFromOps`, which do nothing unless the switch says `shadow`, and never change the list it returns | `lib/opensessions/fromops.js` |
| `course_id` and `part` on every calendar row (two extra strings read from Event Details) | `lib/calendar.js` |

**Switch:** `SLBT_ONE_COURSE=shadow` in the website's Vercel project, then a **redeploy** of `ep-website`. Unset (or any other word, "live" included) does nothing. There is no live mode: the swap of the readers (design commit 7) waits for Jacob's yes and a week with no replay window open (6, 20 Feb; 13 Mar). To go back: unset it.

**Test:** `node --import ./scripts/ce-test/register.mjs scripts/lp-test/slbt-one-course.mjs`. It proves, on synthetic rows and a stand-in sheet on localhost: the data copies equal `SESSIONS`; `osProduct`, `osProductName`, `sessionTag` and every Kit tag of the series checkout are byte-identical to literals written in the test, for all eight; old tags still own exactly their session; the loader gives what `sessionsFromOps` gives today, field by field, when all eight are linked; a swap of two weeks' dates keeps each title on its own part (position matching gets it wrong: shown); a ninth row, a doubled part and a stray part are reported, not guessed; `sessionsFromOps` returns the same list with the switch unset, `live`, `1` or `shadow`, and only `shadow` logs.
`site-check.sh` (all pages SAME against the live sheet) needs the live sheet and was **not run**: see the pull request.
