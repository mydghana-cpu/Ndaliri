# UI build plan (role 17, written 18 December 2026)

Any chat: read this file, then `REVIEW.md` (board at the top, "UI formats other than cards"), then do the **first step that is not marked Done**. One step per turn. When a step is finished: tick it here, add a short round section to `REVIEW.md`, bump the test count on its board, and give the owner the new zip.

Why this order: each step is chosen by the owner's worry measures in `PRODUCT.md` (codes per new member, unanswered proposals, chats where only one person writes, and the one number: chats that led to a meeting). Look and feel was agreed with the owner in `design/ui-mockup.html` (open it in a browser; it is a sample, not the real site).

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
| 2 | **Meeting planner and pre-meeting safety sheet** | More chats become meetings (the one number) | Chat, "Let's meet" panel; message text from the chosen place, day and time | Not started |
| 3 | **Today screen** (one next action), **countdown chip** on proposals, **five-step bar** on each chat row | Fewer unanswered proposals; fewer one-sided chats | Home and Chats list | Not started |
| 4 | **Toast with Undo** (Interested, proposal answers), **skeleton loaders**, "sending..." state on buttons | Slow-phone trust; no accidental commitments | People, Home, Chats | Not started |
| 5 | **People upgrades**: fit strip (faith, town, age range, work only), sticky filter chips plus "Filters" sheet with age slider and live "Show N people", locked-photo tile, profile as a fact list | Faster scanning, less reading | People, open profile | Not started |
| 6 | **Admin page**: the one number as a large figure with a 30-day line, funnel as horizontal bars with the biggest drop marked, reports as an urgent/waiting/done list, tables stacked on a phone | Owner's 15 minutes a week | `public/admin.html` | Not started |
| 7 | **"You both said yes" celebration screen**, **profile completeness ring** with a checklist | Motivation at the one big moment | Matches, Profile | Not started |
| 8 | **Screens never reviewed**: interview, match screen, help and Contact us dialogs, menu grouped from 14 items into 3, Profile settings dropdowns swapped for tap choices | Round 21 gaps | Several | Not started |

## Step details

### 1. Six-box code entry
- Six one-digit boxes that move on as you type; Backspace goes back; paste or phone autofill fills all six (the first box keeps `autocomplete="one-time-code"`).
- The original `<input id="code">` / `<input id="scode">` stays in the page, hidden, and always holds the joined digits, so the existing code that reads `.value` and the Enter-key rules keep working.
- After the sixth digit, focus moves to the Continue button. It does NOT send by itself (each wrong try counts against the member).
- Boxes are named "Digit 1 of 6" and so on, inside a group named by the visible label "Code we texted you".
- Done when: unit test passes, browser check has a case for typing, pasting and Backspace.

### 2. Meeting planner
- Tap choices for place (Restaurant, Market, Park, Hotel lobby), day (next three days), time (Morning, Afternoon, Evening). Live preview of the text. A bottom sheet "Before you meet" with three tick boxes (public place; told someone; own transport). "Send request" stays off until all three are ticked.
- Must reuse the existing meeting-request route and text rules; check `lib/` and `routes/` for how "Let's meet" works today before changing anything. Server must still refuse a request when the chat is not open or the rules in REVIEW.md (sponsored dates etc.) forbid it.
- Sheet: focus moves in, Escape closes, focus returns to the button.

### 3. Today screen
- One card with the single most useful action: answer an open proposal (with "N days left" from the real expiry), else reply to a chat where it is the member's turn, else finish the profile.
- Chats list: a five-step bar and a short status ("Your turn", "Waiting for them") per row. Use the existing milestone data, do not invent new ones.

### 4 to 8
Follow the table. Before starting 5, 6 or 8, add a short "what exists today" note to this file after reading the current code, because those screens have changed in rounds 21 to 23.

## Not now (on purpose)
Swipe decks, maps, reactions, stories, streaks and activity badges, "online now" lights, video. They fight `BRAND.md` and `PRODUCT.md` section 7.
