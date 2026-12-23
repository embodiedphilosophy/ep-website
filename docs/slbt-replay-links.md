# SLBT Workshop replay links: a guide for Matt

The replay emails for the Saturday SLBT Workshops point to a private page for each workshop. This is how they work, what you
need to do, and where each link goes.

## What people get (Jacob's decisions, 23 December 2026)

- **One workshop ticket:** the recording stays open for **30 days** after the workshop ends. After that, the page says it has
  closed and points to the whole series.
- **The whole series (all eight):** every recording, for good. It never closes.
- **People who join the series late** get the earlier replays too. The series link opens every workshop's page, so someone
  who signs up in April can watch the February recordings straight away.

The 30 days is one setting for every page: `replay_days` in `data/slbt-replay.json`. Change it there and every page changes.
Nothing else in the website needs touching.

## When the recording exists

The page opens when the workshop **ends** (Saturday 12:30pm New York time). Before that it says the workshop hasn't happened yet.
Once it has ended, the page shows the recording as soon as you have typed in its Vimeo ID (next step). Until then it says
"The recording is being prepared", so it's safe to send the email before the ID is in, but people will see that message.

## Where you type the Vimeo ID in Ops

1. In Ops, open the **Events** page and open the Saturday workshop (not the Sunday practicum).
2. In the **After** section, fill in **Vimeo video ID**. Paste it the way Vimeo gives it, for example `1231410525/33eeae6021`
   (the number, then a slash and the code if the video is private).
3. Save. The replay page picks it up within a few minutes. No deploy is needed.

(The help line under that box still says it is only for the free preview players. It now also feeds these replay pages.)

## How to get the links

You run one small script in the cloud environment. It prints the links and **never prints the site's secret**. It changes
nothing and sends nothing.

```
NODE_NO_WARNINGS=1 node --import ./scripts/ce-test/register.mjs scripts/slbt-replay-links.mjs two-tongues
```

Replace `two-tongues` with the workshop's name from the table below, or write `all` to get all eight at once. It prints:

```
3. Two Tongues (2027-02-06)
   Single ticket (closes 30 days after the workshop):
   https://www.embodiedphilosophy.com/open-sessions/two-tongues/replay?k=…
   Whole series (never closes):
   https://www.embodiedphilosophy.com/open-sessions/two-tongues/replay?k=…
```

Copy the links as they are, and don't shorten or edit the part after `k=`. If the script says the secret isn't set, you're not
in the cloud environment. Run it there.

| Workshop | Name to type | Saturday |
|---|---|---|
| I · *Beneath the Pose* | `beneath-the-pose` | 14 Nov 2026 |
| II · *Tasting the Real* | `tasting-the-real` | 5 Dec 2026 |
| III · *Two Tongues* | `two-tongues` | 6 Feb 2027 |
| IV · *Shadow Speech* | `shadow-speech` | 20 Feb 2027 |
| V · *Dying Before Death* | `dying-before-death` | 13 Mar 2027 |
| VI · *Grace & Initiation* | `grace-and-initiation` | 10 Apr 2027 |
| VII · *Cult or Community?* | `cult-or-community` | 8 May 2027 |
| VIII · *The Practice (& Spectre) of Authenticity* | `spectre-of-authenticity` | 29 May 2027 |

## Which Kit emails use them

The replay emails S4, S7 and S10 go out after the workshops of **6 February** (*Two Tongues*), **20 February**
(*Shadow Speech*) and **13 March** (*Dying Before Death*). Each of those emails needs **two versions of the link**:

- To people who bought **that one workshop**: the **single ticket** link (it closes after 30 days). Say plainly when it closes.
- To people who have **the whole series**: the **series** link (it never closes).

Never send the series link to single-ticket holders. It opens all eight recordings, and it can't be taken back without
making every series link stop working.

## If something goes wrong

- **A link says "page not found":** the link was copied wrongly (check the end of it), or the workshop name is wrong.
  Run the script again and paste the new link.
- **"Being prepared" after the workshop:** the Vimeo ID isn't saved on that workshop's event yet.
- **A link got out to people it shouldn't have:** tell Jacob. Changing the site's secret stops *every* replay link, the
  Wisdom School lecture links too, so it is not a quick fix.

## For developers

`lib/opensessions/replay.js` holds the rules (keys, the 30 days, open and closed). The page is
`app/open-sessions/[slug]/replay/page.js`. Tests: `node --import ./scripts/ce-test/register.mjs scripts/lp-test/slbt-replay.mjs`.
The keys are signed with `LECTURE_REPLAY_SECRET`, or `CRON_SECRET` if that isn't set (the same secret the Wisdom School lecture
replay links use, under a different label so one kind of key never opens the other).
