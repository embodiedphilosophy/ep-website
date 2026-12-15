# Course funnels: handoff for ep-website

**For:** Claude Code sessions working in `embodiedphilosophy/ep-website`
**From:** Jake, with Claude (Cowork), Dec 15 2026
**Companion:** the ep-ops half is `docs/handoff/course-funnels/HANDOFF.md` in `embodiedphilosophy/ep-ops`. Both share the contract below.
**Read first:** this repo's `CLAUDE.md` (safety rules, `scripts/ops-test/`, `site-check.sh`), then this file, then `design/README.md`.

## What you are building, in one paragraph
The site's course landing page gains three versions (free Module 1 only; free Module 1 plus pay what you can; pay what you can
only). The free versions lead to the visitor's own course page with Module 1 playing. Every purchase lands on one generic
thank-you page that welcomes the buyer and makes one next offer for 72 hours, with an add-on at that offer's checkout. All of it
is drawn from rows that Ops (or a Claude session through Ops) writes, so the team can see, edit and pause any funnel from
ops.embodiedphilosophy.com without touching code.

## What already exists (build on it, don't redo it)
- `components/CourseLP.js` + `app/lp/<slug>/page.js` folders: today's pay-what-you-can course pages (the **pwyc** version).
- Branch **`claude/shiva-sutras-free-module-funnel`** (live on a preview, not merged): `components/StartFree.js`, the free-module
  mode of `CourseLP`, `app/learn/Dashboard.js` (the course page, four states: new visitor, just signed up, finished Module 1,
  paid), `app/learn/Welcome.js`, `lib/learn/courses.js` (the Śiva Sūtras defined in code). Merge or rebase it first; it is
  the **free_pwyc** version and the course page. Jake's brief with screenshots of it: https://claude.ai/artifact/EimTKMFBkAmK73g3Q9Bbpa
- `lib/lp/content.js` reads `Site Landing Pages`; `app/lp/[slug]` draws a page from a row alone; preview tokens; `/api/landing-pages`.
- `/api/free-lesson` (Kit tag + follow-up emails), `/api/members/kit-purchase` (the Kit purchase pipeline), `EmailFirstCheckout`.

## The shared contract (identical in ep-website and ep-ops)

### What a course funnel is
An ad sends someone to a **course landing page** (`/lp/<slug>`). Depending on the page's version they either give an email and
get **Module 1 free** on their own **course page** (`/learn/<course>`), or go straight to the course's pay-what-you-can
checkout. After paying they land on the **thank-you page** (`/thank-you/<course>`): their welcome, and **one next offer** at a
new-student price for 72 hours from their purchase, with an optional **add-on** (order bump) at that offer's checkout.

In Ops this whole thing is one **offer path** (`OP001`, `OP002`…), managed at Programs › Offer paths. "Offer path" is the
name on screen and in code; Jake also calls them funnels.

### The one rule: a funnel is data, never code
Every funnel, however it was made (in the Ops editor, by a Claude session, or imported from an older page), is **one row on the
`Site Offer Paths` tab** of EP-Programming-Calendar, plus its landing page's row on the existing **`Site Landing Pages`** tab.
The website draws every funnel page from those rows through generic routes; no funnel's words, prices or links live in
ep-website code. That is what guarantees a funnel set up "with Claude" shows in Ops as live, with every field editable by the
team.

- The tab sits with the other `Site *` tabs that the website already reads (`lib/lp/content.js` reads `Site Landing Pages`
  the same way). Columns by header name; `content` is JSON in one cell (keep under 45,000 characters, as `lib/ops/landing.js`).
- Writes only through ep-ops `lib/ops/store.js` (`addPlain` / `updatePlain`): conflict check, Change Log, `refreshSite()`.
- The full shape, filled in for the Śiva Sūtras: `offer-path.example.json` (beside this file).
- `status`: `draft` · `live` · `paused` · `ended`. Rows are never deleted. The website serves `live` rows to everyone and a
  `draft` only with `?preview=<HMAC of the path id with REVALIDATE_SECRET>`, exactly as landing pages do.
- `source`: `ops` · `claude` · `imported`. Display only (a small label in the list). Nothing behaves differently by source.
- One live path per course (`course_id`, and each id in `entry`). Go live refuses a second.

### Where each part's content lives
| Part | Lives in | Notes |
|---|---|---|
| Landing page words, modules, bonuses, teachers, FAQ, tiers | `Site Landing Pages` row, slug = `lp_slug`, new layout `course` | The `CourseLP` fields (see ep-website `components/CourseLP.js`). A folder page (e.g. `app/lp/shiva-sutras`) shows its code until its row exists, then the row: the existing pattern. |
| Which landing page version | path `lp_version` | `free` · `free_pwyc` · `pwyc` |
| Free module: video, crop, what it covers, start-free copy | path `content.free` | Used by the landing page's start-free section and the course page |
| Course price (minimum, suggested, usual value) and checkout | Library offering (`catalog` tab) | Must match the checkout's own settings |
| Welcome, next offer, add-on, Plus line | path `content.welcome / offer / bump / plus_line` | |
| Offer and add-on products | path `offer_id`, `bump_id` (Library offering ids) + prices | Library supplies the defaults (title, image, included lines) |
| Checkout links, coupons, Kit tags | path `checkout`, `kit_tags` | Written by Go live, never typed |

### Funnels set up by a Claude session (not the dashboard)
Jake will often ask Claude to set a funnel up. That session must produce exactly what the dashboard would:
1. Write the rows through ep-ops: `node scripts/offer-paths/upsert.mjs <file.json>` (validates against the shape, writes through
   `store.js`, prints the preview links), or `POST /api/ops/offer-paths` with header `x-ops-key: OFFER_PATHS_KEY` (a new key, same pattern as `app/api/ops/recordings/waiting`). Set `source: claude`
   and `created_by: "Claude (for <person>)"`. The landing page goes to `Site Landing Pages` with `POST /api/ops/landing` as today.
2. Leave it `draft`. Going live is pressing **Go live** in Ops (directors and the GM). If Jake explicitly tells a session to make
   it live, the session calls the same Go live action, which runs the same checks and records `approved_by: "Jacob Kyle (via Claude)"`.
3. Never add a funnel's content to ep-website code, a new `app/lp/<slug>` folder or `lib/learn/courses.js`. If a page truly
   needs bespoke code, the words still come from the rows.

Both repos' `CLAUDE.md` get one line saying this (part of the first PR in each).

### Pages built in code before this existed
The website publishes a feed, `GET /api/offer-paths` (like `/api/landing-pages`): every funnel it can serve, each with
`id`, `status`, `source`, the landing page, course page and thank-you addresses, and a `codeOnly: true` flag for any funnel page
the site serves without a row (today: the Śiva Sūtras branch's `lib/learn/courses.js` entry). Ops lists `codeOnly` ones under
**Made outside Ops** with **Connect**, which imports their content into a row (as "Connect an existing landing page" does).
After that the row wins. So nothing the site serves is ever invisible to Ops.

### The honest countdown and the held price
- The deadline is the buyer's purchase time + `window_hours`. It never restarts.
- The thank-you link carries a signed token `t` (path id, a hash of the buyer's email, purchase time; HMAC with
  `REVALIDATE_SECRET` or a new `OFFER_TOKEN_SECRET`). The Kit purchase handler (`/api/members/kit-purchase`) mints it and puts it
  on the link in the welcome email. For the redirect straight after checkout: **verify** what Kit's "redirect after purchase"
  can carry (order or subscriber id). If it can identify the purchase, mint from that. If not, mint on the first visit to
  `/thank-you/<course>` and record it in a cookie, so a reload or a second device via the email link shows the same deadline.
- `/offer/<path>?t=` checks the token server-side, then redirects to the offer checkout with its coupon inside the window, or
  without it after. The page never claims a price the checkout won't honour.
- No token (a shared link): the welcome and the course only. No offer card, no countdown.

### Open decisions (ask Jake if still open)
1. **Where the offer and add-on are paid.** SamCart has order bumps built in. It is not confirmed whether Circle paywalls or Kit
   products support one. Until decided, build the add-on box to post to whichever checkout `checkout.bump` names.
2. **Offer name for path A:** the approved design says "Matsyendrasaṃhitā: thirty days of practice"; the product on the branch is
   "30-Day Chakra Sādhanā". The example JSON uses the product name with the design's italic line. Confirm.
3. Fixed $79 for the offer, or the pay-what-you-can product with $79 suggested (from Jake's brief).
4. Prices still `[price]`: path B offer, path C offer, every add-on, standard prices on expired cards. Path C's add-on is not chosen.

## The pages (designs in `design/`)

### 1. Course landing page, three versions (`design/LP-Free.jpg`, `LP-FreePWYC.jpg`, `LP-PWYC.jpg`)
One component, two switches set from the path's `lp_version`:

| Section | free | free_pwyc | pwyc |
|---|---|---|---|
| Hero eyebrow | On demand · Module 1 free | On demand · Module 1 free | On demand · Pay what you can |
| Hero buttons | **Start Module 1 free** · See the four modules | **Start Module 1 free** · Or unlock the full course, from $5 | **Enroll — from $5** · See the four modules |
| Start-free section (email box, How it works, Module 1 panel) | yes; step 3 doesn't mention a price | yes, plus "Prefer to begin with everything? Unlock the full course now, from $5 →" under the box | no |
| Module tags | Free / In the full course | Free / Pay what you can | none |
| Pay-what-you-can tiers | **no**; a short "After Module 1" band instead (copy in `LP-Free.dc.html`) | yes, plus "Or start with Module 1, free" under the button | yes |
| First FAQ | "What does the full course cost?" | "Do I have to pay to start?" | "How does pay what you can work?" |
| Close buttons | as the hero | as the hero | as the hero |

- Keep everything else from `CourseLP` (intro stat, outcomes, modules, deep dive, bonuses, teacher + included, FAQ, close) and
  the `min > 1` rule (never promise "no one turned away" when the minimum is above $1).
- New in the design: the dark **"Module 1 · with <teacher>"** panel under the start-free copy (a play glyph, the module title),
  linking to the email box.
- The page reads its words from its `Site Landing Pages` row (new layout `course`, the `CourseLP` field names) and its version
  and free-module fields from the live offer path whose `lp_slug` matches. Folder pages keep their code content until a row
  exists. No path for the slug: render as today (`pwyc`, or `free_pwyc` if the folder's code says so) and say so in the feed.
- **Free module 1** the email box posts to `/api/free-lesson` and opens `/learn/<course>?welcome=1` (as `StartFree` does).

### 2. Course page `/learn/[course]` (from the branch; no new design)
Make the branch's `app/learn/shiva-sutras` generic: `app/learn/[course]/page.js` reading the course's landing page row (modules,
bonuses, teacher, image) and its path's `content.free` (video, crop, covers, practice). Keep the four states and the unlock panel.
For a `free` path (no price on the landing page) the unlock panel still shows the course's pay-what-you-can checkout:
Jake wants to be able to sell from the course page before the price appears on the landing page.

### 3. Thank-you page `/thank-you/[course]` (`design/PWYC-ThankYou-A.jpg` … `-Expired.jpg`, `-Phone.jpg`)
- Order: confirmation first (eyebrow, "Welcome to <course>", where it lives, **Go to your course** button, the browser note) →
  a quiet divider → **one** offer card on pine (Kalighat art left; eyebrow, heading with italic turn, why line, 3–5 included
  lines, price with usual price struck through if any, "This price is yours until <weekday, Mon D, h:mm> ET" plus a small
  days/hours/min countdown, **Add <offer> for <price>** → `/offer/<path>?t=…`, "No thanks, take me to my course") → the one
  Plus line → help line and footer.
- Phone: "Go to your course" stays above the fold (the course art is hidden under 760px).
- Expired: the welcome is unchanged; the card becomes the cream "This new-student price has ended" card with the standard
  price and a "Learn about <offer>" link. No countdown. **No pretending.**
- No valid token: welcome only.
- It replaces the branch's `/learn/<course>/welcome` (keep that address as a redirect). Visiting it still marks this browser
  as paid for the course page, as the branch's welcome page does.
- Point every course checkout's "after purchase" redirect here (Kit product settings): list the ones changed in the PR.

### 4. Offer checkout (`design/PWYC-Checkout-Unticked.jpg`, `-Ticked.jpg`)
`/offer/[path]` validates `t` and redirects (see the contract). Where the platform lets us style its page: the summary panel
(image, name, price, short included line), the add-on box (sand panel, 2px terra border, real checkbox, bold first line, one or
two lines on why, small image; **unticked by default**), "Price held until … ET", total, terra pay button, "Secure checkout.
Courses and certificates are refundable within 30 days." Whatever the platform draws stays theirs (the dashed area in the design).

### 5. The feed `GET /api/offer-paths`
For Ops: every funnel the site can serve. `id`, `status`, `source`, `lp_version`, the three addresses, `liveChecks` (each page
answers 200), and `codeOnly: true` for pages served without a row. Cached 5 minutes like `/api/landing-pages`.

## Pull requests (one branch and PR each; Jake merges)
1. **W1, landing page versions:** bring in the branch's free-module work; add the `free` version and the two switches; layout
   `course` for `Site Landing Pages` rows; read the path (`Site Offer Paths`) by `lp_slug`. Add the CLAUDE.md line.
2. **W2, course page:** `/learn/[course]` generic, reading rows; the branch's Śiva Sūtras code becomes the fallback until its
   rows exist.
3. **W3, thank-you and offer:** `/thank-you/[course]`, `/offer/[path]`, the token, the `/learn/<course>/welcome` redirect, expired
   and no-token states, Kit redirect settings listed.
4. **W4, the feed:** `/api/offer-paths` with `codeOnly`.
5. **W5, retire code content:** once Ops has imported the Śiva Sūtras (ep-ops O1 "Connect"), delete `lib/learn/courses.js`'s
   content and the folder's hard-coded copy, keeping only what the row can't hold. Only after Jake confirms the rows look right.

Before each PR: `npm run build`, `scripts/ops-test/` against the mock (add synthetic `Site Offer Paths` rows to `mock.mjs`: OP001
free_pwyc live, OP002 pwyc live, OP003 free draft), phone width (390px), and `bash scripts/ops-test/site-check.sh`: every page
other than the ones you meant to change must show SAME. Never write to the real sheet, Kit or Circle from a test.

## Done means
- A path written by the ep-ops script (no website code change) produces a working landing page, course page, thank-you page
  and offer redirect on preview, and shows in the feed.
- Switching its `lp_version` in the row changes the landing page on the next refresh, nothing else.
- Pausing it (status `paused`) takes the offer card off the thank-you page and the start-free section off the landing page
  (falls back to `pwyc`), within the cache window.
