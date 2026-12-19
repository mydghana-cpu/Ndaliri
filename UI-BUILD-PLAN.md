# UI build plan (role 17, written 18 December 2026)

Any chat: read this file, then `REVIEW.md` (board at the top, "UI formats other than cards"), then do the **first step that is not marked Done**. One step per turn. When a step is finished: tick it here, add a short round section to `REVIEW.md`, bump the test count on its board, and give the owner the new zip.

Why this order: each step is chosen by the owner's worry measures in `PRODUCT.md` (codes per new member, unanswered proposals, chats where only one person writes, and the one number: chats that led to a meeting). Look and feel was agreed with the owner in `design/ui-mockup.html` (open it in a browser; it is a sample, not the real site).

## Owner decisions, round 29 (19 December 2026). READ BEFORE ANY STEP. They override older text in this file.
These came from the owner after step 6. Every later chat must follow them. Status is kept in the table below ("R29-a" to "R29-d").

**R29-a. Chat heads (Messenger style).** Members must be able to chat with two or more people at the same time, without leaving the screen they are on.
- A small dock at the **bottom right** shows one round "head" per open chat (the person's first letter), **stacked vertically**, newest message on top. Like the AI chat button in the corner of the Arkesel site, but one head per person.
- Tapping a head opens that chat as a small panel beside the heads; the other heads stay visible so one tap switches chat. On a phone one panel shows at a time; on a wide screen up to three panels sit side by side.
- A **notification** when a message arrives for a chat that is not open: red count on the head, a short "Name: first words" pop beside it, a screen-reader announcement, and the number in the page title. An open chat that is on screen shows no badge.
- The dock can be shrunk to one bubble ("Hide chat heads") and the choice is remembered. It is hidden during the interview, when signed out, and while the full-screen chat is open.
- Same rules as the full-screen chat (same code): numbers, photos, meet sheet, report, block. No new data about messages is sent to the page: only counts and the preview line that the Chats list already had.

**R29-b. Welcome page: the three "how it works" steps.** They took too much space. Show them as one compact row of three short labels (icon-sized number, five words each), not three full-width lines. The long sentences move to the "How it works" page, where they already live.

**R29-c. Chat rule: no minimum number of days.** We do not force people to chat for 7 days; a good conversation can happen in one day. **Remove the 7-day rule. Keep only the 20 messages from each person before numbers and "Let's meet" open.** `CHAT_GATE_DAYS` now defaults to `0` (still settable); with 0 days the "Taking time" step is dropped and the journey has **four** steps (You matched, Getting to know, Real conversation, Ready to meet). Do not write "7 days of chatting" anywhere. (The 7 days a proposal stays open for an answer is a different rule and is unchanged.)

**R29-d. Today: a yes or a no must not take over the whole screen.** After "Yes" or "No" on a proposal, and after both have said yes, the card shrinks into a compact row (name, one line of status, one button such as "Open chat"). The member can keep browsing: People, other proposals, Chats. No full-screen takeover, no screen they must dismiss. Step 7's "You both said yes" moment must follow this: a small celebration inside the compact row or a toast, not a full-screen page.

If you add a feature that touches chat, Today, the welcome page or the chat rule, re-read this block first.

## Rules for every step
- No new dependencies. Keep the compact code style of `public/index.html`.
- Words follow `BRAND.md` (plain, British spelling, "Interested" not "like", "Confirmed" not "verified", no "safe"). Texts to members: 160 plain characters, no names except the one meeting text both people asked for, no links.
- Never show the children or marriage-timing answers anywhere (promise A9 in `REVIEW.md`).
- Photos stay private until both swap; nothing is photo-first.
- Phone first (about 360 px wide), light and dark, touch targets at least 44 px, visible focus, respects "reduce motion".
- Each new control needs: a name a screen reader can read, keyboard use, and a check in `test/a11y/check.py` (add to the 90 existing checks).
- Before handing over: `node --check` on every changed `.js` file, syntax-check the inline script of `public/index.html`, `npm test`, and (by hand) `bash test/a11y/run.sh` if Chromium is available. Say plainly what was NOT seen in a real browser.
- If the server, `lib/` or `routes/` change, re-run the end-to-end test.

## The steps

| # | Step | Goal (which measure) | Where | Status |
|---|---|---|---|---|
| 0 | Clickable mock-up of steps 1 to 3 | Owner sees it before code | `design/ui-mockup.html` | **Done** |
| 1 | **Six-box code entry** | Fewer retries (codes per new member, worry if over 2) | `#code` (sign-up) and `#scode` (forgot password) in `public/index.html` | **Built, round 24** (checked in Chromium by script; not on a real phone) |
| 2a | **"Before you meet" sheet**: three ticks before "Let's meet" (replaces the browser confirm box) | More chats become meetings, with care (the one number) | Chat, "Let's meet" button (`askSafe`, `#safe` in `public/index.html`) | **Built, round 24** (Chromium by script and axe; not on a real phone) |
| 2b | **Meeting planner** (place, day, time chips and a live message) | Same | Chat, plus server | **Not started: OWNER DECISION NEEDED first** (see below) |
| 3 | **Today screen** (one next action), **countdown chip** on proposals, **five-step bar** on each chat row | Fewer unanswered proposals; fewer one-sided chats | The screen at `#match` (tab now called "Today") and the Chats list in `public/index.html`; numbers from `routes/matches.js` | **Built, round 25** (database tests and Chromium by script, light and dark; not on a real phone) |
| 4 | **Toast with Undo** (Interested, proposal answers), **skeleton loaders**, "sending..." state on buttons | Slow-phone trust; no accidental commitments | People, Home, Chats | **Built, round 26** (database tests and Chromium by script, light and dark; not on a real phone) |
| 5 | **People upgrades**: fit strip (faith, town, age range, work only), sticky filter chips plus "Filters" sheet with age slider and live "Show N people", locked-photo tile, profile as a fact list | Faster scanning, less reading | People, open profile | **Built, round 27** (see below) |
| 6 | **Admin page**: the one number as a large figure with a 30-day line, funnel as horizontal bars with the biggest drop marked, reports as an urgent/waiting/done list, tables stacked on a phone | Owner's 15 minutes a week | `public/admin.html` | **Built, round 28** (see below) |
| 7 | **"You both said yes" moment** (compact, see R29-d: NOT a full-screen page), **profile completeness ring** with a checklist | Motivation at the one big moment | Today, Profile | **Built, round 30** (browser checks in Chromium, light and dark; not on a real phone) |
| R29-a | **Chat heads**: bottom-right dock, one head per chat stacked vertically, panels, unread badge and pop | Chat with several people at once; fewer unanswered messages | `public/index.html` (dock beside `chatView`) | **Built, round 29** |
| R29-b | **Welcome page**: three steps as one compact row | Less scrolling before sign-up | `public/index.html` (`#welcome`, `.steps`) | **Built, round 29** |
| R29-c | **Remove the 7-day chat rule**; keep 20 messages each | Meaningful chats can open meeting in a day | `routes/talk.js`, `routes/matches.js`, chat screen, Chats list | **Built, round 29** |
| R29-d | **Today: yes/no and "both yes" become a compact row**, not the whole screen | Member keeps browsing | `public/index.html` (`loadMatch0`) | **Built, round 29** |
| 8 | **Screens never reviewed**: interview, match screen, help and Contact us dialogs, menu grouped from 14 items into 3, Profile settings dropdowns swapped for tap choices | Round 21 gaps | Several | Not started |

## Step details

### 1. Six-box code entry
- Six one-digit boxes that move on as you type; Backspace goes back; paste or phone autofill fills all six (the first box keeps `autocomplete="one-time-code"`).
- The original `<input id="code">` / `<input id="scode">` stays in the page, hidden, and always holds the joined digits, so the existing code that reads `.value` and the Enter-key rules keep working.
- After the sixth digit, focus moves to the Continue button. It does NOT send by itself (each wrong try counts against the member).
- Boxes are named "Digit 1 of 6" and so on, inside a group named by the visible label "Code we texted you".
- Done when: unit test passes, browser check has a case for typing, pasting and Backspace.

### 2a. "Before you meet" sheet (built)
- Pressing "Let's meet" opens a bottom sheet with three ticks (busy public place in daytime; told someone; own way there and back). "Ask to meet" stays off until all three are ticked; "Not yet", the cross, Esc and a tap outside close it without sending. Focus returns to the button. No server change.
- "Share my number" still uses the browser's confirm box; moving it to a similar sheet is a small follow-up.

### 2b. Meeting planner (NOT built; read this before starting)
What the site does today (found in round 24, `routes/talk.js`, `/api/talk/meet`): "Let's meet" is a yes from each person. When BOTH have said yes the server texts both people the other's name and number plus one fixed place from the `MEET_PLACE` setting (default "Jubilee Park"), "in daytime". There is no place, day or time chosen by the couple, nothing stored about it, and the text is limited to 160 plain characters.
The mock-up's planner (place, day, time chips) would therefore be a NEW feature, not a re-skin: new columns on `matches`, a change to the route and to the two texts, a decision on what happens when the two people choose differently, and database and end-to-end tests that need PostgreSQL. Questions for the owner before it is built: (1) keep one fixed public place, or let couples choose from a short list of public places? (2) should the day and time be agreed in the app or in the chat? (3) who sees the choice, and is it passed to the team (promise: the team sees only that they agreed to meet)? Only start 2b after the owner answers.

### 3. Today screen
- One card with the single most useful action: answer an open proposal (with "N days left" from the real expiry), else reply to a chat where it is the member's turn, else finish the profile.
- Chats list: a five-step bar and a short status ("Your turn", "Waiting for them") per row. Use the existing milestone data, do not invent new ones.

### 3. Today screen (built, round 25)
What "Home" means in the code: **People** is `#home`. The screen that already showed the current match and the proposal is `#match`, so that is where Today lives; the tab is renamed "Today", the address `#match` is unchanged (texts to members link to it).
- **Countdown chip** on a proposal: "N days left to answer" (to answer yes or no), or "N days left for them to answer" after you said yes. Highlighted at 2 days or fewer; "Closing soon" at 0 (the hourly job has not closed it yet). The fixed "7 days" sentences were removed: a fixed number is wrong on day 3. The days come from `proposed_at` on the server (`daysLeft` in `/api/match`); `PROPOSAL_DAYS` in `routes/matches.js` must equal the interval in `lib/matcher.js` (a unit test checks).
- **One next action:** (1) a proposal waiting for your answer is the card itself (no second card); else (2) the chat where the other person wrote last, newest first: a card "Name wrote to you" with "Reply to Name"; if that chat is already the open-chat card, it carries a "Your turn" chip instead of a duplicate; else (3) the existing waiting or "Finish your profile" card. No new "Finish my profile" button: a signed-in member without a profile is sent to the interview straight after sign-up, and `#me` has no way in to it.
- **Chats list:** each row gets a chip ("Your turn", "Waiting for Name", "Say hello" when nobody has written, nothing for an ended chat), a five-segment bar and "N of 5 steps done. Next: ...". The bar is decoration (`aria-hidden`); the words carry the meaning. The five steps are the SAME milestones as the chat screen (`JNAMES`, `journeyFill` in `public/index.html`; 7 days and 20 messages each by default). Rows get only counts (`sent`, `got`, `days`, `open`), never message text beyond the preview that was already there.
- If the server does not send the counts (older server), rows show no bar and still work.
- Not changed: the five-box "Profile / Matching / Match / Both yes / Feedback" bar at the top of Today (it is the member's whole journey; the new bar is per chat). Do not merge them without asking.

### 4 to 8
Follow the table. Before starting 5, 6 or 8, add a short "what exists today" note to this file after reading the current code, because those screens have changed in rounds 21 to 23.

## Not now (on purpose)
Swipe decks, maps, reactions, stories, streaks and activity badges, "online now" lights, video. They fight `BRAND.md` and `PRODUCT.md` section 7.

### 4. Toast with Undo, loaders, "Sending..." (built, round 26)
**The rule that shaped it:** a yes or no to a proposal texts the other person the moment the server gets it (`/api/match/answer`), so it cannot be taken back afterwards, and the server was not changed. So the answer is **held in the browser for 6 seconds** (`UNDO_MS`); nothing is sent and nobody is texted until then. Undo cancels it with no server call. Leaving the screen, hiding the app or closing the page sends it at once (`keepalive`), because the member did press the button. If the phone dies inside the 6 seconds the answer is simply never sent and the proposal stays open.
- **Held card:** "Sending your yes... You can undo it for a few seconds." with an Undo button in the card (focus moves to it, so a keyboard user can reach it) and a toast with the same Undo. The yes/no buttons are not shown while held, so a second press is not possible.
- **Interested** is sent at once and the toast offers Undo, which sends the take-back (it only deletes the row). When both are interested a chat opens and the other person is texted, so the toast says "You are both interested" with **Open chat** and no Undo. Taking it back does not refund the daily interest count (25 a day), so Undo then Interested again counts twice. No toast is shown behind an open profile dialog (the button there toggles back).
- **Toast:** one at a time, 6 s (3 s for a plain message), above the bottom tab bar (its height is measured, not guessed), 44 px button, words go to a hidden live region (`#say`); the visible copy is `aria-hidden`. Hidden on any change of screen.
- **"Sending..."** (`sending()`): Interested (card and profile), Let's meet, Send report, Ask for a call. Disabled, `aria-busy`, words restored on failure. Not added to the feedback tiles, Open chat, Meet someone new or the message box (the message box already blocks a double send).
- **Loaders:** the three grey boxes in People had no style at all (invisible); now styled. Today shows two placeholder cards and Chats four placeholder rows on the first load only (not on later refreshes, so the page does not flicker). `aria-hidden` placeholders, `aria-busy` on the container, no shimmer under "reduce motion".
- Not changed: the `confirm()` boxes (End chat, Block, Meet someone new, Not for me) and the Share my number box; they are a separate small follow-up like the one noted under 2a.

### 5. People upgrades (built, round 27)
All in `public/index.html`; **no server change**. Filters only change what the member sees and send nothing.
- **Sticky bar** under the header: **Same faith**, **New**, **Filters** (shows how many are on). 44 px chips.
- **Filters sheet:** Youngest and Oldest sliders (22 to 45, the sign-up range; they cannot cross), Faith and Marital status chips built from the people actually loaded, a live **"Show N people"** button, Clear. However the sheet is closed (Show, X, Esc) the list matches the filters. An empty result says "No one matches your filters" with Clear filters.
- **Counts cover the loaded pages only** (30 a time). The sheet says so when there are more pages ("This counts the people loaded so far"). Server-side filtering would be exact but needs a server change and database tests: left for a decision.
- **Fit chips on a card:** "Same faith as you" and "Age within 3 years of yours", only when true, with a tick. Never a negative, a score or a warning. Uses only what the card already shows plus the member's own age and faith from `/api/me`.
- **Open profile:** a labelled fact list (Marital status, Marriage view, Town, Faith, Work) instead of chips, and a note "Photos stay private. You can swap photos in the chat, once you are both interested." (no photo is shown, nothing new is sent). The children and marriage-timing answers are still never shown.
- **Decision needed (owner):** the plan said the fit strip would show "faith, town, age range, work". Town and work are shown **only on the open profile** on purpose (round 21, `DATA-PROTECTION.md`: slows copying of the list). I did not reverse that, so the card strip is faith and age only; town and work are in the profile's fact list. There is no "age range" a member sets for the other person, so "age range" became the age filter. Say if you want town or work on cards after all; it is a one-line change but a data-protection change.

### 6. Admin page (built, round 28)
Mostly `public/admin.html`; one small read-only server addition (`GET /api/admin/hero`, admin key, counts and days only).
- **The one number** is first on the page: a large figure, "N chats led to a meeting in the last 30 days" (the number defined in `PRODUCT.md` section 3, and the same figure as the 30-day funnel), with a 30-day line of meetings arranged each day. The line is a named image for screen readers.
- **Funnel as horizontal bars**, one per step, with the **biggest drop** marked: the step with the lowest share of the step before it, only counting steps with **5 or more people before them** and never the optional photo. The men and women table is kept one tap away ("Show the numbers for men and women").
- **Reports** are grouped **Urgent** (asked for money, rude or threatening), **Waiting**, then **Decided lately**, which reads the last 40 entries of the admin activity log (paused or dismissed).
- **Tables stack on a phone** (under 600 px): each row becomes a small card with every value labelled; on a wide screen they are real tables again.
- **Decision for you:** the big number counts chats that **started** in the last 30 days (as the funnel and `PRODUCT.md` already do); the line counts the **day each meeting was arranged**. They can differ a little, and the page says so under the line. If you would rather have one definition, the simplest is to change `PRODUCT.md` and the funnel to count meetings by the day they were arranged.
- Not changed: the profiles list, the matches list and the ID check cards (their own tables are not the funnel tables).

## Owner decisions, round 31 (19 December 2026). READ BEFORE ANY STEP.
Ordered list agreed with the owner. Do the first line that is not Done.
1. **R31-a Welcome wording.** DONE (round 31). The lines "We write your profile for you. Your number stays private..." and the loose Tamale line are gone. The welcome has a short "About N'Daliri" block instead.
2. **R31-b Welcome is about the site.** DONE (round 31). No profile cards on it. One "Browse profiles" button leads visitors to `#people`, which shows what visitors could already see (first name, age, headline, town, work, Confirmed). Signed-in members are unchanged.
3. **R31-c Chat dock rework, phone first.** BUILT, round 31 (needs a real-phone check). Phone: full-screen chat on a solid background, page behind frozen and switched off, other chats as a row of heads under the title bar, the box follows the keyboard, no auto-keyboard on open, Back button closes the chat. Desktop: side dock, narrower and shorter. Was: Full-screen chat with a solid background on phones (page behind frozen), other chats as heads at the top, keyboard-safe message box (`visualViewport`, `dvh`, safe areas), tidier docked panel on desktop, open chat kept across pages, unread dots in sync.
4. **R31-d Activity widgets on Today.** BUILT, round 31 (not seen on a real phone). A strip under the progress bar: people waiting for your reply, new people this week, couples who said yes this week, people looking for a match now, plus a photo note for members without one. Counts under 5 show as "a few", zero is left out, one new endpoint `/api/pulse` (members only, shared counts kept for a minute). Profile views are NOT shown: the site does not record them, and recording them is a new data decision for you. Was: Honest numbers only (new people this week, both-yes matches, profile views, waiting for your reply, photo nudge). A count under 5 shows as "a few". Needs one new server endpoint.
5. **Step 8** screens nobody has reviewed. PART 1 BUILT, round 31: menu in 3 groups (Explore; Matching and help; Account and safety, Delete last); the six Profile dropdowns are tap choices (the real select stays hidden, so loading and saving are unchanged); Help and Contact us are phone bottom sheets with the message box lifted above the keyboard and no wrong fee line while loading; the interview keeps its answer box above the keyboard. STILL TO DO: the match screen review (and a look at the interview wording), which need to be seen on a phone first. Was: TO DO.
6. **Step 2b** meeting planner. Waiting for the owner.
