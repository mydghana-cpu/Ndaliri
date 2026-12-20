# N'Daliri review: STATUS BOARD (read this first)

*Last updated: 20 December 2026, after Round 41 (independent full review: see the end of this file; tests 454 with a database, 274 without). Roles 1 to 16 finished in rounds 1 to 14; round 15 and role 17 (UI) in rounds 15 to 18. Round 21 is the final line-by-line audit, one role per chat turn: see "Round 21 audit tracker" below. Any new chat: read this board, then the round sections below, before doing anything. When you finish a role, update this board, add a round section, and bump the test count.*

## How the work is done
For each role: (1) review as that expert and write the findings with a severity; (2) build the fixes; (3) test against a real PostgreSQL (`TEST_DATABASE_URL`, see README), and put an old bug back once to confirm the tests can fail; (4) record what was **not** tested; (5) update this file and the zip. Anything marked **Lawyer** needs a Ghanaian lawyer. Anything marked **You** needs the owner, not code.

## The roles (1 to 17)
| # | Role | Status | Where |
|---|---|---|---|
| 1 | Trust and safety lead | **Done** (round 1); **re-audited in round 21**: T1, T2, T5, T6, T7 confirmed, T3 fixed again, T4 limits noted; T8 small fix done (hide-after-two-reports not done) **R41 verdict: Mostly sound.** | T1 to T8 |
| 2 | Security engineer | **Done** (round 1); S4, S5, S7, S8 open **R41 verdict: Sound.** | S1 to S9 |
| 3 | Data protection officer (Act 843) | **Done** (round 1); **re-audited in round 21**: D1 to D4, D6 confirmed, D10 fixed; D5, D7 open; D9 is the owner's decision; lawyer to confirm **R41 verdict: Mostly sound.** | D1 to D14 |
| 4 | Product manager | **Done** (round 13); M6, M7 are the owner's decisions, M8 waits for role 15 **R41 verdict: Sound (little to check).** | M1 to M12, Round 13, `PRODUCT.md` |
| 5 | Growth / marketplace strategist | **Done** (round 7); G4, G5, G6, G7 open **R41 verdict: Mostly sound (lightly checked).** | G1 to G9, Round 7 |
| 6 | Conversion and retention analyst | **Done** (round 6); **re-audited in round 21**: C1 to C6 confirmed, C9 ("ready" counted wrongly) fixed, C10, C11 got tests; C7, C8, C12, C13 open **R41 verdict: Sound.** | C1 to C13, Round 6 |
| 7 | UX researcher | **Done as far as code reading can go** (round 12); U4 to U7 need real users, run `UX-TEST.md` **R41 verdict: Mostly sound (U5 broke later).** | U1 to U9, Round 12 |
| 8 | Localization and language | **Done** (round 8): English only, decided; L8 open. **Not re-audited in round 21: skipped on your instruction** **R41 verdict: Mostly sound (L5 lost).** | L1 to L9, Round 8 |
| 9 | Brand and copywriter | **Done** (round 11); B6, B15 are the owner's **R41 verdict: Mostly sound.** | B1 to B16, Round 11 |
| 10 | Accessibility specialist | **Done** (round 10); **re-audited in round 23**: X1 to X9, X11 still hold in a real browser; X12 to X15 (new screens) fixed; X10 is deliberate **R41 verdict: Mostly sound.** | X1 to X15, Round 10, Round 23 |
| 11 | Backend architect / SRE | **Done** (round 3); R9 is the owner's **R41 verdict: Sound.** | R1 to R9 |
| 12 | Performance engineer | **Done** (round 9); **re-audited in round 22**: P10 (admin funnel panel) fixed, 1.1 s to 0.2 s at 20,000 members; P5 is a watch item **R41 verdict: Sound.** | P1 to P10, Round 9, Round 22 |
| 13 | QA / test engineer | **Done** (round 3); Q4 gaps **R41 verdict: Mostly sound (browser tests too weak).** | Q1 to Q4 |
| 14 | AI / prompt engineer | **Done** (rounds 2 and 4); A7 closed in round 8 **R41 verdict: Mostly sound (AI quality unchecked).** | A1 to A7, Round 4 |
| 15 | Payments and fintech | Not started (plans are switched off) | |
| 16 | Operations and community manager | **Done** (round 14); O6, O7 are the owner's decisions **R41 verdict: Mostly sound (lightly checked).** | O1 to O12, Round 14, `OPERATIONS.md` |
| 17 | UI and interaction designer | **Built** (rounds 16 to 18); screens reviewed in round 21; **round 24: build plan in `UI-BUILD-PLAN.md`, steps 1 (six-box code entry) and 2a ("Before you meet" sheet) built, 2b (planner) waits for an owner decision; round 25: step 3 (Today screen, countdown chip, five-step bar on chat rows) built; steps 4 to 8 not started** **R41 verdict: Weak on proof.** | Rounds 16 to 18, Round 21, Round 24, `UI-BUILD-PLAN.md` |

**Agreed order:** 2, 3, 1, 14, 11, 13, 6, 5, 8, 12, 10, 9, 7, 4, 16 (all done). Only role 15 (payments) is left, and only when plans return.

## Open items inside finished roles
- **You (owner), new in round 14:** (1) In Render, set `ADMIN_PHONE` to your number **and a second person's**, separated by a comma (`0241234567,0209876543`); then make two test members and send a "asked for money" report to see the text arrive (set-up step 4 in `OPERATIONS.md`). (2) Read `OPERATIONS.md` once (about two pages): change the times in its section 1 to ones you can keep, and write down who covers when you are away. (3) Set the low-balance alert in Arkesel if you have not (the new admin card **Texts that failed** shows the damage afterwards, not before). (4) Decide O6 (tell the person who reported what happened?) and O7 (a "warn" step between Pause and Dismiss?). (5) Open the admin page on your phone once; I looked at it in a phone-sized browser, not on a phone.
- **Later (owner), noted at the owner's request in round 11:** replace the personal Gmail (`harrunalansah@gmail.com`) shown as the contact address in the privacy notice ("Your rights") and in the paused-account message with a dedicated address, ideally on your own domain (B15, same job as G7). When you have it: set `CONTACT_EMAIL` in Render (that already drives the "Email us" button in the help windows), and change the two places in `public/index.html` that still have it written in (the "Your rights" paragraph and the paused-account message). No other file names it.
- **Code, not yet built:** S4 (one admin key per admin, separate key for ID images, page the overview), S5 (move inline scripts out, use a nonce), Q4 (tests for photos, ID checks, coach, plans, pause and delete by member, browser screens), A7 (language: closed in round 8, English only).  (Moving the routes out of `server.js` was done in round 5.)
- **You (owner), new in round 13:** read `PRODUCT.md` once (it is one page); change the targets in its sections 3 and 4 to ones you believe; answer the three questions in its section 8 (the day-3 reminder, couples who go quiet, the targets); then do the 15-minute weekly routine in section 5. Look once, on your own phone, at the first page, the "Your profile is ready" card and a brand-new chat (I checked them in a phone-sized browser, not on a phone, and the on-screen keyboard is the part I could not see).
- **You (owner), new in round 12:** run `UX-TEST.md` with five real people (about an hour, no code); it is the only way to settle U4 (is sign-up too long?), U5 (do first chats stall?) and U6 (do the pop-up boxes work inside WhatsApp's and Facebook's own browsers?). Look at the first page and the "Your profile is ready" card once on your phone.
- **You (owner), new in round 11:** ask a Dagbani speaker to confirm that N'Daliri means "my soulmate" and that it is spelt right, then decide whether to say so on the How it works page (B6); put a contact address that is not a personal Gmail in the privacy notice and the paused-account message (B15, same job as G7); read the first page once on your phone, and read two or three real AI interviews to see that the AI introduces itself (B9).
- **You (owner), new in round 9:** after deploying, check that compression is on (`curl -sI -H "Accept-Encoding: br" https://your-address/ | grep -i content-encoding` should say `br`) and open the site once on a phone; keep an eye on P5 (the member list) once you pass about 10,000 members. Nothing to set.
- **You (owner), new in round 8:** try the microphone button in the interview on a real phone once (it now listens for Ghanaian English first); ask your lawyer to look at the reworded privacy notice (wording only, meaning unchanged; no version bump needed unless the lawyer says so).
- **You (owner), new in round 7:** the growth plan in Round 7 below (give each group its own tagged link, recruit the short side first, read the Growth table every two weeks); optionally set `SRC_TAGS` in Render; if you move to your own web address, change `og:url` and `og:image` in the page heads (G7).
- **You (owner), new in round 6:** read the new "Funnel and retention" panel on the admin page once a week (what to look at is in the Round 6 section); tell the lawyer about the new records in D8 below.
- **You (owner):** R9 (paid Render database with backups, free uptime monitor on `/healthz`, health check path), D7 (register with the Data Protection Commission, name the responsible person, fill in the breach plan, set `PHOTO_KEY` and back it up), S7 (Render two-step sign-in, few people with access), set a low-balance alert in Arkesel, try the photo-change and browser screens on a phone once after deploying, decide whether to bump the privacy notice version.
- **Lawyer:** D3, D4, D5, D6 and the notice wording; the two new profile answers (round 4).

## Current state of the code
Test run: `npm test` = **405 tests**, all passing on PostgreSQL 16 in round 28 (341 in round 21). Quick ones need no database (226 now; the rest are skipped without `TEST_DATABASE_URL`). Code layout: `server.js` (about 60 lines, wiring only), `lib/` (shared code, now including `compress.js`), `routes/` (one file per area); see README. Never tested: the real AI and Arkesel services, a real phone or a real screen reader (TalkBack, VoiceOver), Render, Node 20. Browser check (by hand, not in `npm test`): `test/a11y/`, see its README; it was run in round 13 in real Chromium: **64 checks passed** (not re-run in round 14: only the admin page changed, which it does not cover; I looked at the admin page by hand, see Round 14). Latest zip: `Ndaliri-round21-role3.zip`. The writing rules are in `BRAND.md`; the script for watching real users is `UX-TEST.md`; what we are aiming at and how we know is `PRODUCT.md`; how to run the site day to day is `OPERATIONS.md`.

---

# N'Daliri: expert review, round 1

Method: I read all of `server.js` (about 1,040 lines), the browser code for dangerous patterns, the service worker, and the three project documents. I did not attack the live site, and the only database test I could run was in memory (the sign-in code logic). Anything marked **Lawyer** needs a Ghanaian lawyer, not me.

Severity: **High** = fix before the 20-30 person trial grows. **Medium** = fix before public launch. **Low** = tidy later.

---

## Role 2. Security engineer

**What is already strong:** passwords use scrypt; the sign-in cookie is signed, expires, and dies when the session number changes; every database query I read is parameterised (the two places that build SQL text use whitelists or whole numbers); the browser code writes member text with `textContent`, so stored script injection is unlikely; the site refuses to start on Render with weak secrets; the layered defence against AI prompt injection is better than most sites have.

| # | Finding | Sev | Status |
|---|---|---|---|
| S1 | **Text-bill abuse.** Codes were limited per phone number, but the only per-IP limit was 300 per 10 minutes, and nothing capped the whole site. A bot using many numbers could burn your Arkesel credit. | High | **Fixed:** 20 codes per IP per hour (`OTP_IP_HOURLY`) and a site-wide ceiling of 1500 a day (`SMS_DAILY_CAP`). Also set a low-balance alert in Arkesel. |
| S2 | **Sign-in code guessing race.** The code was read, then the try counted, in two steps. Parallel requests could all be counted as try 1. | High | **Fixed:** one atomic step. Tested: 20 parallel wrong guesses, only 5 examined. |
| S3 | **Profile scraping.** Any signed-in account got up to 500 full bios (town, work, religion) per call with no limit, and visitors got 500 cards. A SIM costs little, so the sign-up wall is a weak barrier. | High | **Fixed (follow-up):** 30 per page with "Show more"; town and work only on the open profile (`/api/profile`); visitors 30 cards. |
| S4 | **One admin key does everything**, including opening Ghana Card images, and the overview returns every member's phone number in one reply. Lock-out is per IP only. | High | **Open (design change):** one key per admin, a separate key for ID checks, overview paged like the people list. |
| S5 | **Scripts allowed inline** in the security policy (`unsafe-inline`). Fine today because the code is careful, but one future slip becomes exploitable. | Medium | Open: move scripts to files, use a nonce. |
| S6 | **Photo header check** (`x-nd-view`) is not a security control; anyone can add a header. The real protection is mutual consent plus the one-minute window. Screenshots cannot be stopped by any website. | Medium | **Fixed (follow-up):** privacy and safety wording now says "we make it hard, we cannot make it impossible". |
| S7 | Chats, bios and reports sit in plain text in the database; only photos and ID images are encrypted. Whoever gets into your Render account gets everything. | Medium | Open: Render two-step sign-in, fewest possible people, no database downloads. |
| S8 | Anyone can lock a member's password for 15 minutes by entering 5 wrong passwords. The code route still works, so it is a nuisance only. | Low | Accepted. |
| S9 | The SMS log held recipient numbers from Arkesel replies. | Low | **Fixed.** |

## Role 3. Data protection officer (Act 843)

I am not your lawyer; these are the points I would put in front of one.

| # | Finding | Sev | Status |
|---|---|---|---|
| D1 | **Your own code says "texts have no names", but they do.** "X sent you their photo", "Say hello to X", and the meeting text carries a name and a full phone number. SMS shows on lock screens and shared phones. | High | **Fixed (follow-up):** no first names in any text except the meeting text (name and number, after both agree). Your choice, confirm with the lawyer. |
| D2 | **Admin phone receives names and numbers of couples by SMS.** The admin page already has them. | Medium | **Fixed (follow-up):** admin texts say "see the admin page". No names or numbers by SMS. |
| D3 | **Chat reading by one person without the other's agreement** (Premium coach). | High | **Fixed (follow-up), lawyer to confirm:** the coach reads a chat only if both people agree; either can stop it and reading stops at once. |
| D4 | **AI-written judgements about people are never shown to them.** Match ratings and "check" notes are stored, but "Download my data" leaves them out. | Medium | **Fixed (follow-up), lawyer to confirm:** ratings and notes are now in "Download my data". Chosen over deleting them, because deleting would make the AI re-rate the same pairs. |
| D5 | **Special data goes abroad.** Religion, age, gender and profile text go to the AI provider; the coach interview holds values and dealbreakers. | Medium | **Lawyer:** consent wording and transfer. Check the provider's data-retention setting. |
| D6 | Reports and blocked-number hashes are kept with no stated period. | Low | **Fixed (follow-up):** reports 12 months, blocked numbers 24, admin log 12, enforced by the nightly clean-up. Periods are my suggestion; a lawyer should confirm. |
| D7 | Still needs you, not code: register with the Data Protection Commission, name the responsible person, fill in and print the breach plan, set `PHOTO_KEY` and back it up. | High | Open. |

## Role 1. Trust and safety lead

| # | Finding | Sev | Status |
|---|---|---|---|
| T1 | **A reported person could delete their account**, wiping the report and the evidence, and then sign up again. | High | **Fixed:** deleting while a report is pending (or while paused) blocks the number. Admin delete of a paused member keeps the block too. |
| T2 | **Pausing a member deleted the report text.** | Medium | **Fixed:** the reasons are written to the admin log first. |
| T3 | **Interest blasting.** Up to 60 interests per 10 minutes, no daily limit: the shape of harassment and of scraping. | High | **Fixed:** 25 new interests a day (`INTEREST_DAILY`). |
| T4 | **Phone numbers could be hidden in chat** as words ("zero two four ...") and "mo-mo" or "m0mo" got past the money filter. | Medium | **Fixed** and tested. Filters only catch the careless; the real defences are the Confirmed badge, fast reports and pausing. |
| T5 | **No appeal route** for a paused member anywhere in the code or documents. | Medium | **Fixed (follow-up):** "Contact us about my account" in the menu (works for paused members), stated reply time 2 working days, shown in the admin list with days waiting. |
| T6 | Reports are free text, with one SMS to one phone. No categories, no queue age, no priority for "asked for money" or "threatened me". | Medium | **Fixed (follow-up):** report buttons; admin queue is urgent first (money, rude or threatening), then oldest first, with days waiting. |
| T7 | Profile photo is not matched to the ID selfie, so the Confirmed badge proves a card exists, not that the profile photo is that person. | Medium | **Fixed (follow-up):** the reviewer sees the profile photo beside the selfie and must tick that they match. A changed profile photo removes the badge until the ID is sent again. |
---

## First pass on the next roles (full reviews to follow)

**14. AI quality.** Candidates for each person are chosen by age closeness only, 10 at a time, so a better fit a few years older is never seen. At most 10 AI calls an hour in the daytime means about 120 people a day: with 1,000 members one full round takes over a week. Build a short list by town, faith, children and timeline first, then let the AI rank it. You already record feedback ("going well / not for me / not met"): measure how often "strong" ratings lead to a chat and a meeting. The code throws away the AI's token usage, so you cannot see cost per member today. The code is English-only by design (language forced to English), which differs from the earlier Hausa-capable version.

**11. Reliability.** Fixed this round: database connection errors no longer crash the site, `/healthz` for Render's health check, clean shutdown on restart, safe error replies, start-up failure is logged, indexes added. Still open: the sign-in check reads the database on every request; `/api/match` runs 3 to 4 queries per chat (up to 50 chats); the admin overview is unbounded; the hourly matcher runs inside the web server. Check in Render that your database is on a paid plan with backups (I believe free databases are time-limited, but verify this in Render). Add a free uptime monitor on `/healthz`.

**13. Testing.** There are no tests, and `package.json` has no test command. The code is one file that starts a server on load, so it cannot be tested in pieces. Plan: split the filters, matching rules and chat rules into small modules, then add a test run that does sign-up, interview, interest, chat and number swap against a throwaway database.

**5. Growth.** Supply decides everything. Watch the men-to-women count on the admin page weekly. Recruit women first through trusted groups (churches, mosques, MYD Ghana youth networks, alumni), and give early members the invite link.

**8. Language.** Interface and interview are English. Hausa is realistic with a native reviewer. Dagbani needs a person to write and check the prompts, and real recorded audio rather than machine speech.

---

## Changed in this round
`server.js`, `.env.example`, `README.md`. New settings (all optional): `OTP_IP_HOURLY`, `SMS_DAILY_CAP`, `GUEST_CARDS`, `INTEREST_DAILY`. In Render, set the health check path to `/healthz`.

---

## Round 1 follow-up (this version)
Built after your instruction: S3, S6, D1, D2, D3, D4, D6, T5, T6, T7. Not changed: S4, S5, S7, S8, D5, D7 and the later roles (they belong to later rounds, or need you or a lawyer).

**Tested** against a real PostgreSQL database with the server running: paging, report categories and queue order, the contact form for a paused member, coach agreement (reading is attempted only after both agree, and stops after withdrawal), export contents, ID-check rules, retention deletes, and the text messages (no names except the meeting text). **Not tested end to end:** the removal of the badge when a photo changes (the photo upload needs the AI photo check, which needs a live AI key), and the screens in a real browser. Please try those once on your phone after deploying.

**For your lawyer:** D3 (both-agree coaching), D4 (export vs delete), D5 (data abroad), D6 (the periods) and the wording of the new notice paragraphs.

**Behaviour changes you will notice:** chats where a member had already switched the coach on stop being read until the other person agrees. Members with a Confirmed badge who change their photo lose the badge until they send their ID again. The privacy notice text changed, so you may want to bump the notice version if you want members to re-accept it.

---

## Round 2. AI quality (role 14)

| # | Finding | Sev | Status |
|---|---|---|---|
| A1 | **Candidates were chosen by age closeness only**, 10 at a time, so a better fit a few years older was never seen. | Medium | **Fixed:** candidates are scored (showed interest, same town, same faith as a small nudge, close age, newcomer). The AI sees the best 10 plus 5 picked at random from the next 50. Settings: `MATCH_TOP`, `MATCH_EXPLORE`. Tested: all six same-town candidates reached the AI even with a 10-year age gap. |
| A2 | **The AI's token use was thrown away**, so cost per member was invisible. | Medium | **Fixed:** every AI call now records its purpose and token counts (no text). Admin page, "AI quality and cost", shows the last 7 days by purpose and tokens per member. Kept 90 days. |
| A3 | **Nobody could tell if the ratings help.** | Medium | **Fixed:** the same panel shows, for strong / possible / weak, how many were proposed, became chats, agreed to meet and were "going well". If "strong" does not beat "possible", the ratings add nothing. Wait for dozens of proposals before judging. |
| A4 | **Throughput:** about 10 AI calls an hour in the daytime is about 120 people a day, so with 1,000 members one full round takes over a week. | Medium | **Cheaper first step done in Round 4** (see below). Raising `MATCH_CALLS` is still a cost decision: use the cost panel. |
| A5 | **Children and marriage timeline** are not stored as fields, only inside free-text bios, so they cannot be used in the shortlist. | Medium | **Fixed in Round 4** (see below). |
| A6 | Faith is used as a small scoring nudge only when both members entered it. It is special data. | Low | **Fixed in Round 4:** the nudge is now 0 (`MATCH_FAITH`). The AI still sees religion when it compares two profiles (D5, lawyer). |
| A7 | **English only** by design (differs from the earlier Hausa-capable version). | Low | **Closed in round 8:** the owner decided English only, for good. See Round 8. |

**Tested** with a mock AI server and real PostgreSQL: batch size, same-town inclusion, pairings saved, usage recorded, admin numbers. Not tested with the real AI provider.


---

## Round 3. Reliability and tests (roles 11 and 13)

Method: I read the filter code, `/api/match`, the admin overview, the hourly matcher and the start-up code, then built the tests and ran them against a real PostgreSQL 16 database with a pretend text service and a pretend AI. **Not tested:** the real Arkesel and AI services, a real browser, Render itself, or Node 20 (I used Node 22; `package.json` still says 20 or newer).

### Role 11. Reliability

| # | Finding | Sev | Status |
|---|---|---|---|
| R1 | **`/api/match` asked the database a lot.** For each chat (up to 50) it ran 3 more queries, so one opening of the Matches tab could cost up to 153 calls. | Medium | **Fixed:** one query returns the whole list. A test compares the new answer to the old method on 55 chats of every kind and they are identical, and another test fails if the call count goes above 3. |
| R2 | **The admin overview had no limit.** It sent every member (with phone number) on every load, and every report. | Medium | **Fixed:** it sends only the people that its lists mention (the full list is the paged People list); reports are capped at 200. Phone numbers are still in that reply: that is S4 and stays open. |
| R3 | **No time limits on the database.** One stuck query could hold a connection for ever, and when all 10 were busy a request waited for ever. | Medium | **Fixed:** a query is stopped after 30 seconds (`PG_STATEMENT_MS`), and a request waits at most 10 seconds for a free connection (`PG_WAIT_MS`). |
| R4 | **The hourly matcher runs inside the web server.** A slow run competes with members for the same process. | Medium | **Option added, default unchanged.** `ROLE=web` serves the site only; `ROLE=worker` runs the hourly jobs only and opens no port; the default `ROLE=all` is the old behaviour. To use it, make two services on Render from the same code (the worker is a "Background Worker", which costs money). Not worth it for 20-30 people; worth it when a matcher run is noticeable. Tested locally as separate processes, not on Render. |
| R5 | **The sign-in check reads the database on every request.** | Low | **Accepted, on purpose.** It is one lookup by number. A cache would make "pause" and "sign out" take effect late, which is worse. Look again above about 5,000 active members. |
| R6 | **The admin log line was written after the reply went out**, so a crash at the wrong moment could lose a record of who did what (including who opened an ID image). | Low | **Fixed:** the line is written first. |
| R7 | **A small memory leak** in the chat wait list (one empty entry stayed for every chat ever opened). | Low | **Fixed.** |
| R8 | **Odd words crashed things** (found by the new tests). A report category of `constructor` or `__proto__` was accepted, then crashed the text to the admin. The same pattern was in the admin People list sort and status filters (admin only, and it ended in an error, not data loss). | Medium | **Fixed** with a lookup that ignores inherited names, with tests. |
| R9 | Still needs you, not code: database on a paid plan with backups, a free uptime monitor on `/healthz`, health check path set in Render. | High | Open (I cannot see Render). |

### Role 13. Testing

| # | Finding | Sev | Status |
|---|---|---|---|
| Q1 | **There were no tests.** | High | **Fixed:** `npm test` runs 151 tests (88 quick ones, 63 against a database). Without a database set up it runs the 88 and skips the rest. |
| Q2 | **One file that starts the server when loaded, so nothing could be tested in pieces.** | High | **Partly fixed.** The rules that decide things now live in `lib/filters.js` (links, phone numbers, money talk, names, report categories) and `lib/matching.js` (shortlist, reading the AI's reply, order of proposals). `server.js` now only starts when run directly and can be started by a test. The routes are still in `server.js`: moving them is a bigger change that I would do one area at a time, with these tests as the safety net. **Parked for a later round on purpose.** |
| Q3 | **Nothing runs the tests for you.** | Medium | **Added** `.github/workflows/test.yml`: on every push to GitHub it starts a database and runs `npm test`. It works only once the code is on GitHub. |
| Q4 | **Not covered yet:** photos and ID checks, the AI coach, plans and grants, pause and un-pause by the member, account deletion by the member, the screens in a browser. | Medium | Open: next test round. |

What the database tests do, in order: start-up and safety nets (bad JSON, oversize body, other-site writes, admin key); sign-up and sign-in (codes, wrong code race, lock-out, cookies); the interview and profile rules, including the AI being down; AI matching to chat to meeting (two people through the real routes), with a check that no text message carries a name except the meeting text; interest, reports, admin pause and delete, and the retention periods; the query count and the admin overview size; the candidate shortlist (same-town candidates with a big age gap reach the AI, blocked and already-matched people do not); and the three process roles.

I also checked that the tests can fail: I put the old category bug, a weaker money filter, a per-chat query and an unbounded overview back one at a time, and each one was caught.

### Changed in this round
`server.js`, new `lib/filters.js`, `lib/matching.js`, `test/` (unit and e2e), `package.json` (test commands), `.github/workflows/test.yml`, `.gitignore`, `.env.example`, `README.md`. New settings (all optional): `ROLE`, `PG_STATEMENT_MS`, `PG_WAIT_MS`, `SMS_URL` (for tests only). Members see no change.

### One small behaviour change
The "explore" picks in AI matching used a shuffle that is slightly uneven; it is now a fair shuffle (tested over 6,000 runs).


---

## Round 4. Matching cost, two new profile answers, faith nudge (A4, A5, A6)

Done on your instruction. **Tested** against a real PostgreSQL 16 with the pretend AI and text service: `npm test` runs 166 tests (was 151), all passing, three runs in a row. **Not tested:** the real AI provider, a real browser (the two new drop-downs in Profile settings), Render, Node 20.

| # | What changed |
|---|---|
| A4 | **Fewer AI calls.** (1) Choosing and scoring candidates is plain database work, done for up to `MATCH_SCAN` (300) people per hourly run; only an AI call is capped by `MATCH_CALLS` (10). Before, a person with nobody new to rate could sit behind the cap. (2) A person who has already had an AI call, and has fewer than `MATCH_MIN_NEW` (3) new candidates, waits until enough gather or `MATCH_WAIT_DAYS` (3) pass. Someone never rated goes straight away. (3) People over the cap keep their place at the front of the next run. (4) The hard filter below removes clashing pairs before the AI sees them, so those tokens are never spent. The admin run summary shows a new "Waiting" count. **How much this saves depends on your member numbers; I could not measure it with real traffic. Check the cost panel after a week.** |
| A5 | **Two optional questions** in Profile settings: want children (yes / no / open to it) and ready to marry (this year / 1 to 2 years / later). Used as a **hard filter**: two people are never put together only when both answered and clearly clash (children yes vs no; marriage this year vs later). "Open", "1 to 2 years" and blank never exclude anyone. They are **not shown on cards or profiles**; they are sent to the AI with the profile, included in "Download my data", and shown to their owner. When someone changes an answer, saved suggestions that now clash are dropped. A page left open from before the update does not wipe the answers. |
| A6 | Faith adds **0** to the score. `MATCH_FAITH=2` would bring the old nudge back. |
| Q2 | Moving the routes out of `server.js` was parked in round 3 and **done in round 5**. |

**Known limits:** (a) The filter only works on people who answered; with few answers it excludes few pairs. (b) Pairs rated before this update are not re-checked except when someone saves new answers. (c) `MATCH_EXPLORE=0` does not switch exploring off (a zero falls back to 5); this was already so. (d) With the wait rule, a person with one new candidate may wait up to 3 days; lower `MATCH_MIN_NEW` to 1 to turn the rule off.

**Lawyer:** the two new answers are personal data about plans for family life. They are optional, hidden from other members and the privacy notice paragraph now says so (text changed, so you may want to bump the notice version). Please include them in the review of D5 (data going to the AI provider).

**Changed:** `server.js`, `lib/filters.js`, `lib/matching.js`, `public/index.html`, `public/admin.html`, tests, `.env.example`, `README.md`, `DATA-PROTECTION.md`. New settings (all optional): `MATCH_SCAN`, `MATCH_MIN_NEW`, `MATCH_WAIT_DAYS`, `MATCH_FAITH`. New database columns (added automatically): `users.want_children`, `users.marry_when`, `users.ai_at`.


---

## Round 5. Routes moved out of `server.js` (Q2)

Done on your instruction, before starting role 6. **No behaviour was meant to change.**

**What was done.** `server.js` was 1,163 lines. It is now about 55 lines that start the site and wire the parts together. The code was moved by script, unchanged, not retyped:

| File | Holds |
|---|---|
| `lib/core.js` | database pool, secret checks and start-up refusal, security headers, sign-in cookie, rate limits (kept in Postgres), password hashing, audit log, database lock |
| `lib/services.js` | text messages (Arkesel), the AI call and its usage log, `text()`, `person()`, profile check |
| `lib/plans.js` | tiers, prices, fees, `tierOf` |
| `lib/photos.js` | photo checks, encryption of photos and ID images, sharing helpers |
| `lib/chatcore.js` | live chat wake-ups (Postgres LISTEN/NOTIFY), new-message texts, `mineMatch`, `starter` |
| `lib/coachlib.js` | coach questions, summaries, notes |
| `lib/matcher.js` | the hourly matching run, coach digests, retention clean-up |
| `lib/migrate.js` | the database tables |
| `routes/*.js` | `auth`, `account`, `profiles`, `matches`, `talk`, `photos`, `requests`, `plans`, `coach`, `admin` |

Two small additions, so that `stop()` no longer reaches into other parts' private variables: `cancelMatchSoon()` (matcher) and `stopListening()` (chat). `stop()` calls them; the code inside them is the old line, moved. The `ctx` object is also exported next to `app` for the new test.

**How it was checked.**
1. The route table (method, path, number of handlers on each) was recorded before and after: **all 64 routes present, same handler counts**; only the order changed (grouped by area).
2. `npm test` against a real PostgreSQL 16: **168 passing, three runs in a row** (was 166; the two new tests are in `test/unit/wiring.test.js`). Without a database: 97 quick tests pass.
3. A lint pass for undefined names across `server.js`, `lib/`, `routes/`: **zero**. (It also found four stray unused names the move had added; removed.)
4. The real server booted with `node server.js` against the test database: `/healthz` 200, home page 200, admin call without a key 403, clean exit on SIGTERM. `ROLE=worker` boots and serves nothing, as intended.
5. **Old bugs put back once, to see if the tests can fail:** admin key check removed, caught (1 failure). A broken name in the shared toolbox, caught by the new wiring test.

**What the tests do NOT catch (be honest about this).** Two bugs put back in moved code were **not** caught: (a) a shared photo not being withdrawn (`forgetShares`), (b) the chat wake-up being cut (`wake`). Photos, ID checks, the coach and live chat have no behaviour tests; this is the existing **Q4** gap, not something round 5 added. The move is protected there only by the route table, the lint pass, the wiring test and the real boot. **Do Q4 next if you want that area safe to change.**

**One thing to know when you deploy.** Rate limits are stored in Postgres under keys numbered in the order the limits are created. The move changed that order, so for up to one hour after the first deploy, a limit's old count may be read by a different route (a member could be blocked for a few minutes early, or get a few extra tries). It clears by itself. Nothing is lost.

**Not tested:** Render itself, Node 20 (tested on Node 22), the real AI and Arkesel services, a real browser. `stamp()` in `lib/photos.js` is never called (it was already dead code); left alone.

**Changed:** `server.js` (rewritten as wiring), new `lib/` and `routes/` files, `test/unit/wiring.test.js`, `README.md`, `BUILD-LIST.md`, this file. The README line saying `MONEY` is in `server.js` was wrong; it is in `lib/filters.js`.


---

## Round 6. Conversion and retention analyst (role 6)

**The aim:** to be able to answer, from the admin page and with no tracking code, "where do members get stuck, and do they come back?" Everything below counts people and events. Nothing identifies anyone, and nothing leaves your own database.

| # | Finding | Sev | Status |
|---|---|---|---|
| C1 | **The admin page showed totals, not a funnel.** You could see how many members and chats there were, but not how many of the people who joined got as far as a profile, a proposal, a chat, a meeting. | Medium | **Fixed:** new panel "Funnel and retention" (Everyone / Men / Women, each step as a count and a percentage, for the last 7, 30, 90 days or everything). |
| C2 | **The top of the funnel was invisible**: how many visitors looked at the cards, how many sign-in codes were texted, how many accounts resulted. Codes per new member is also your sign-up text bill. | Medium | **Fixed:** daily counters (numbers only): `guest_browse`, `code_sent`, `signup`, `deleted`. Shown week by week, with "codes per new member". A returning member who sets a new password is not counted as a new account. |
| C3 | **Nobody could tell whether members come back.** | Medium | **Fixed:** members grouped by the week they joined: came back after a day, after a week, seen in the last 7 days. Plus a once-a-day reading of the site (members, men, women, men and women ready to be matched, active in 7 and 30 days) so the trend is kept. |
| C4 | **Nobody could see who has waited for a first proposal, or for how long.** In a two-sided service this is the first sign of the supply problem. | Medium | **Fixed:** waiting list by gender (under 3 days, 3 to 7, over 7, median) and the median wait of those who did get a first proposal. |
| C5 | **A proposal answer had no time, and "said no" looked the same as "never answered".** Both were just "declined". | Medium | **Fixed:** the time of each answer is kept, and a proposal now ends as `no` or `no_answer`. The panel shows the split and the median time to answer. |
| C6 | **Chat evidence disappears after 30 days.** Whether both people wrote and whether numbers were swapped lived only in messages, which are deleted after 30 days. | Medium | **Fixed:** the time of each person's first message and of the number swap are kept on the match. Panel: both wrote / one wrote / nobody wrote, swapped, chats gone quiet for a week. |
| C7 | **Members who delete their account vanish from every figure** (their matches and chats go with them), so the funnel looks slightly better than reality. | Low | **Open, by design.** Deleting is counted per day (the "Left" column) so you can see the size of it. Not fixable without keeping data about people who asked to be deleted. |
| C8 | **"Seen" is only the last day someone opened the site.** It shows who is still around, not how often they use it, and the time a profile was first written is not kept (it is overwritten when the interview is redone). | Low | **Open.** Fine for 20 to 200 members. If you later need daily-active curves, add a daily activity counter (a number per day, not a record per member). |

**Decided, not changed:** no third-party analytics (Google Analytics and similar). The site's security rules would block them anyway, they would send visitor data abroad (the D5 problem again), and your own tables already answer the questions that matter.

**What changed in the code.**
- New columns on `matches`: `a_answer_at`, `b_answer_at`, `declined_how`, `a_spoke_at`, `b_spoke_at`, `numbers_at`. New table `daily_counts(day, k, n)`: three columns, no member id, no phone number.
- New `lib/funnel.js` and route `GET /api/admin/funnel` (admin key needed; it never returns a name or a phone number). The panel is on the admin page under "AI quality and cost".
- The hourly run takes one daily reading (`snapshot`); counters older than 400 days are deleted.
- "Download my data" now includes the member's **own** answer time and first-message time per match. It does not include the other person's times or why a proposal ended.
- Nothing about how members use the site changed.

**What the panel can and cannot tell you on day one.** Steps that come from old columns work back in time (joined, profile, proposed, said yes, chat, meeting, going well, who came back). Everything new starts **from the day this version is first started** (the panel prints the date): answer times, no vs no-answer, who wrote first, number swaps, and the week-by-week counters. Older proposals are shown as "ended before we recorded why".

**How to read it (first month).**
1. "Where do members get stuck?" The biggest drop between two steps is the thing to work on. Compare men and women: if one side drops at "Was proposed a match", that side is short of candidates.
2. "Waiting for a first proposal": if many are waiting over 7 days, supply is the problem; go to role 5 (growth) before changing anything else.
3. "What happens to proposals": a big "nobody answered" means the text message or the 7-day window is failing, not the matching.
4. "Do chats get going?": if both-wrote is low, the chat starter line or the notification is the problem.
5. Percentages from fewer than about 20 people mislead. The panel says so when the group is that small.

**Checked.**
- `npm test` against a real PostgreSQL 16: **189 passing, three runs in a row** (was 168). 21 new tests: counters (incl. returning member, guest page 1 only, deletion), answer times, no vs no-answer vs timeout, first-message stamps that survive message deletion, number swap (with and without the meet buttons), every step of the funnel with exact numbers, the proposal split, waiting buckets, the period list (a bad period falls back to 30 days, text injected into it does nothing), cohorts, the daily reading (twice gives the same answer), clean-up, the report holds no name or phone number, admin key needed, empty database, and the new export fields.
- **Old bugs put back once:** timeout recorded as a no (caught), returning members counted as new sign-ups (caught), first-message time overwritten (caught), chat-tracking window broken (not caught at first, so a test was added, now caught), own answer time missing from the export (caught).
- The real admin page was opened in a simulated browser against a database with 30 invented members; the panel drew without errors and its figures matched the data.
- Lint: no undefined names.

**Not tested:** the panel in a real phone browser (the tables scroll sideways on a narrow screen; please look once), Render itself, Node 20, the real AI and Arkesel services. The daily counters use the database's date (UTC; Ghana is on the same time, so no difference for you).

**D8 (Lawyer, low).** New records: when each member answered a proposal and wrote first (kept with the match, deleted with the account, in "Download my data"), and anonymous daily counters kept for 400 days. They serve the existing purpose (running the matching service), but the privacy notice's list of what is kept may want one sentence. Nothing is sent to any other company.


---

## Round 7. Growth and marketplace strategy (role 5)

**The aim:** a two-sided service lives or dies on supply, so this round is about three questions: which side is short, which recruiting channel actually brings people, and what the owner should do next. Like round 6, it adds counts only: no tracking code, no cookies, nothing that identifies a person.

| # | Finding | Sev | Status |
|---|---|---|---|
| G1 | **The site cannot see where visitors come from.** The security rules send no referrer (`Referrer-Policy: no-referrer`) and there is no analytics, so a church group, a radio mention and a WhatsApp forward all look the same. You could not tell which recruiting effort works. | Medium | **Fixed:** a link can carry a tag (`/?s=church`). First visits and sign-ups from each tag are counted as numbers. |
| G2 | **The Invite a friend link was untagged**, so invites from members were invisible among everything else. | Medium | **Fixed:** it now carries the tag `m`. The panel shows how many came from members. |
| G3 | **The short side was not named.** Round 6 shows ready men and women, but you had to compare the numbers yourself, and there was no weekly view of new men against new women. | Medium | **Fixed:** the panel says which side is short (at least 10 ready members and a gap of 1.5 to 1 or more), and lists new members by week and side. |
| G4 | **Cold start.** With about 20 to 30 members the first problem is not growth but balance and density: too few of the short side, spread over too many towns. | High | **Owner (plan below).** Not code. |
| G5 | **Balance by gating** (a waiting list for the bigger side, or a cap) would protect the short side's experience, but it turns people away and is a product and fairness decision. | Medium | **Decided in round 13 (M9): no gate for now**, and the trigger that would change that is in `PRODUCT.md`. First try the soft levers below. |
| G6 | **Invite prompts appear only in the menu and on empty lists**, not at a moment of success (a chat has started, a couple agreed to meet). | Low | **Open** (role 7 and 9: where and how to ask). |
| G7 | **The address.** `og:url` and `og:image` in the page heads are fixed to `ndaliri.onrender.com`; `SITE_URL` in `.env.example` is not used by any code. A shared link on a new domain would still preview the old address. A long `onrender.com` address also looks less trustworthy than your own, and I believe a free Render web service goes to sleep when idle, so the first person from a forwarded link can wait a long time (verify in Render; it is the same item as R9). | Low | **Open (owner).** |
| G8 | The invite message is English only. | Low | **Closed:** English only is the decision (round 8). |
| G9 | **Who invited whom** (a code per member) was considered and **decided against**: it would record in your database that person A brought person B, which is personal data about two people, to answer a question that group-level tags already answer. | Low | **Decided, not built.** |

**What changed in the code.**
- `lib/filters.js`: `srcTag` and `srcList` (the rule for which tags count). Tags are one short lowercase word. Only `m` and the tags in `SRC_TAGS` are kept; any other well-formed tag is counted as `other`, and anything that is not a plain short word is ignored, so nobody can flood the counters with made-up names. Default list: `church, mosque, alumni, youth, whatsapp, facebook, radio, poster, friend`.
- New route `POST /api/hello` (limited to 60 an hour per IP, no sign-in needed): counts one first visit for a tag.
- `POST /api/verify`: a new account adds a sign-up count under its tag and side (`src_signup:church:woman`). A returning member setting a new password is not counted. No tag is counted as `direct`.
- `public/index.html`: the first time a phone opens a tagged link it sends the tag once and keeps it on the phone until sign-up, then removes it. The member's Invite link is `/?s=m`.
- `lib/funnel.js` and `public/admin.html`: new part of the Funnel panel, "Growth": which side is short, new members by week and side, a table by tag (opened, men joined, women joined, joined per 10 opened) for the chosen period, and a list of ready-made links.
- No new table or column. The counters use the existing `daily_counts` (day, name, number), kept 400 days. See `DATA-PROTECTION.md`.

**Growth plan for the owner (not code; my suggestions, adjust to what you know on the ground).**
1. **Tag every group you recruit from** and give each its own link: one for each church, mosque, alumni group, youth network, radio slot or poster. Copy the links from the Growth table. If you need more than the default tags, set `SRC_TAGS` in Render (short words, comma separated).
2. **Recruit the short side first.** The panel names it. A person who joins and sees nobody to meet leaves, and tells friends. Do not push hard on the bigger side until the short side has caught up.
3. **Use soft levers before any gate (G5).** Ask members of the bigger side to invite one person they trust from the short side; use "Invite a friend". Do not offer rewards for invites: they attract fake accounts and pressure people into inviting.
4. **Go town by town.** Matching works on closeness, so 40 members in Tamale are worth more than 40 spread across the region. Say in your recruiting where you are live.
5. **Every two weeks, read the Growth table.** Keep the one or two tags with the most joined per 10 opened and the better share of the short side; stop spending time on the tags that bring nobody. Judge only once a tag has about 20 or more opens; fewer is noise.
6. **Watch cost.** "Codes per new member" (Week by week) times the price of one text is your sign-up text cost per member.

**Limits of the numbers (be honest about these).**
- A first visit is counted once per phone and only if the phone allows the browser to keep a small note. Someone who opens a link inside WhatsApp's own browser and signs up later in another browser is counted as `direct`. So tagged sign-ups are a **minimum**, and `direct` is partly hidden word of mouth.
- Members who joined before this version have no tag. Everything starts from the day you deploy it.
- Per-side sign-up counts per tag per day can be tiny (one person). They hold no identity, but do not share them outside the team.

**Checked.**
- `npm test` against a real PostgreSQL 16: **203 passing, three runs in a row** (was 189). 14 new tests: tag rules (unit), counting, unlisted and junk tags, made-up-tag flooding, sign-ups by tag and side, returning member, counters hold numbers only, sources in the report, period, short-side rule, paused member not counted as ready, weekly joins, the invite link, admin key. The route list in the wiring test now has `POST /api/hello` (66 routes).
- **Old bugs put back once:** any tag accepted (caught), returning member counted as new (caught), short-side rule loosened (caught), invite link without its tag (caught), period ignored in the sources table (caught). One of my own new tests was found to be timing-dependent (the counters are written just after the reply) and was fixed to wait for all four counters.
- The real admin page code was run in a simulated browser against four invented sign-ups: the Growth part drew, and the figures matched.

**Not tested:** the panel and tagged links on a real phone, WhatsApp's own browser, how a link with `?s=m` previews in a WhatsApp chat (it should show the same card as the plain address), Render, Node 20, the real AI and Arkesel services.

**D8 (Lawyer, low), extended.** The privacy notice's list of what is kept may also want one sentence: "we count, without identifying anyone, which kind of link people used to find us."

**Changed:** `lib/filters.js`, `lib/funnel.js`, `routes/auth.js`, `public/index.html`, `public/admin.html`, tests (`test/unit/filters.test.js`, `test/unit/wiring.test.js`, `test/e2e/e2e.test.js`, `test/e2e/helpers.js`), `.env.example`, `README.md`, `DATA-PROTECTION.md`, this file. New setting (optional): `SRC_TAGS`.


---

## Round 8. Language (role 8): English only

**The decision (owner, 17 December 2026): N'Daliri is in English only, no other language.** So this round does not add languages. It checks that the English works for people in Tamale and the Northern Region: plain words, the chat filters, the text messages, the AI's wording and the voice features. Hausa, Dagbani and Twi are not planned; the first-pass notes about them no longer apply.

| # | Finding | Sev | Status |
|---|---|---|---|
| L1 | **The language question was open** (A7, G8). | Low | **Closed:** English only is the decision. The README says so. |
| L2 | **The chat filters did not know how Ghanaians say things in English.** "Zero two four double five ..." and "triple five" slipped past the phone-number check. Money asks like "dash me small something", "load my phone", "buy me credit", "top up my phone", "send me data bundle" or "I need small help with my hospital bill" slipped past the money check. | Medium | **Fixed.** "Double", "triple", "treble" and "nought" are understood inside spelled-out numbers; the money check has the phrases above. Kept narrow on purpose, so that "my friend dash me a gift", "we can load the car", "help me save money", "send me data on your work" and "I will buy me a car in 2030" still go through (tested both ways). |
| L3 | **Text messages could silently cost 3 times more.** One letter outside the plain GSM set (a curly quote, or the Twi letters open o, open e and eng in a member's name) turns a whole text into Unicode: 70 characters a part instead of 160. The meeting text carries a name, so it was the one at risk. | Medium | **Fixed:** `gsmSafe` swaps such characters for plain ones (open o becomes o, open e becomes e, eng becomes ng, curly quotes and long dashes become plain) just before sending, for every text. Only the text message changes; the member's name on the site is untouched. Other accents are kept if the GSM set has them (e, e acute) and stripped if not. |
| L4 | **The AI was only told "simple English".** Nothing on spelling, idioms, understanding Ghanaian English and Pidgin, or what to do when someone answers in Twi or Hausa. | Medium | **Fixed** for the interview, the private coach, the match sentences and the coach notes: British spelling, no slang or idioms, understand Ghanaian English and Pidgin but answer in plain English, and if the person writes in a language it cannot follow, say kindly that N'Daliri works in English only and ask the same question again. |
| L5 | **Visitors were not told it is English only** until the interview. Someone who cannot read English would find out late. | Low | **Fixed:** one line under the three steps on the first page: "N'Daliri works in English only, in simple words." |
| L6 | **Voice features:** the microphone listened for British English, and the "hear your profile" button on the sign-up page used a fixed British voice while the rest of the site chose a Ghanaian or Nigerian English voice first. | Low | **Fixed:** the microphone listens for Ghanaian English first and falls back to British English if the phone says it does not have it; one voice choice is used everywhere. **Not tested on a real phone** (see below). |
| L7 | **Reading level of the privacy notice.** The site's own text is already plain (about grade 5 for the page, 7 for the safety tips, 6 for the notices). But the privacy notice, which people must understand to consent, had 15 sentences of more than 25 words. | Low | **Improved:** long sentences split, nothing added or removed. Notice average grade 6.6 down to 5.8; long sentences 15 down to 8 (the rest are lists). **Lawyer:** wording only, but it is legal text, so please confirm. The notice version was not bumped. |
| L8 | **The chat filters work in English only.** Members can type to each other in any language. A money ask or a phone number in Twi, Hausa or Dagbani passes the filters. | Medium | **Open, not fixable by me.** I cannot write or check those words reliably, and a wrong list either misses scams or blocks innocent talk. The defences that remain are the reports (money and "rude or threatening" go to the top of the admin queue), the Confirmed badge and pausing. If scams show up in another language, ask a native speaker for a short list of money and number words in that language and add it to `lib/filters.js`. |
| L9 | The `lang` column on members is always "English" (start-up resets anything else). | Low | **Left alone:** harmless; remove with a database change when convenient. |

**What changed in the code.**
- `lib/filters.js`: `numberish` (double, triple, treble, nought), the money pattern, and new `gsmSafe`.
- `lib/services.js`: `sms()` runs every message through `gsmSafe` first.
- `routes/profiles.js`, `lib/coachlib.js`, `lib/matcher.js`: the language rules in the AI instructions (L4).
- `public/index.html`: the English-only line, the reworded notice sentences, dictation and read-aloud (L6).
- No new setting, no database change, nothing new stored.

**Checked.**
- `npm test` against a real PostgreSQL 16: **216 passing, three runs in a row** (was 203). 13 new tests: spelled-out numbers (caught and not caught, both ways), Ghanaian money phrases (caught and not caught, both ways), plain-character text rules, a chat in which these are refused, a text with Ghanaian letters going out plain, every text sent during the whole run being plain and at most 160 characters, the AI instructions, and the page line and dictation fallback.
- **Old bugs put back once:** "double/triple" not expanded (caught), texts not made plain (caught), British spelling missing from the interview (caught), "dash me" dropped (caught), the money check made too broad (caught, it blocked "help me save money"), English-only line removed (caught). My first attempt at the "dash me" check changed nothing (a command that did not match), so I did it again properly and it was caught.
- **Reading level** measured with a simple readability formula over the site's own text, before and after (L7).

**Not tested:** the microphone and read-aloud on real phones (does the phone have a Ghanaian English voice and does speech recognition accept it; the fallback exists but I could not run it), the real AI following the new language instructions (the tests prove the instructions are sent, not how the real AI obeys them: read a few interviews yourself), how a text with a Ghanaian letter in the name looks on a real phone, Render, Node 20, the real Arkesel service.

**Changed:** `lib/filters.js`, `lib/services.js`, `lib/matcher.js`, `lib/coachlib.js`, `routes/profiles.js`, `public/index.html`, tests (`test/unit/filters.test.js`, `test/e2e/e2e.test.js`), `README.md`, this file.


---

## Round 9. Performance (role 12)

**The aim:** find out what is actually slow or heavy before touching anything. I filled a PostgreSQL 16 database with invented members (3,000, then 20,000, with chats, messages, interests, photos for a third of them) and timed the busy routes, the hourly jobs and the start-up, then fixed what the numbers pointed at. The numbers are from my own machine with invented data: they show the shape (what grows, what does not), not what Render will give you.

**What the measurements said.** At 3,000 members nothing is slow: member routes answer in 10 to 60 ms with 10 people at once, the hourly matcher takes a few seconds, the server starts in 0.4 s. The costs were in the **bytes**: every page and reply went out uncompressed with no caching, and the code read members' encrypted photos from the database when it only needed a name. On a slow mobile connection the first matters most.

| # | Finding | Sev | Status |
|---|---|---|---|
| P1 | **Nothing was compressed.** The home page is 118 KB of text and travelled in full on every visit. The admin overview was 390 KB. | Medium | **Fixed:** pages, scripts and styles are compressed once at start-up (brotli and gzip) and sent from memory; big JSON replies are gzipped (in worker threads, so a big reply does not hold up others). Home page 117,835 bytes to **29,346** (brotli) or 33,756 (gzip). The admin overview 389,896 to 13,909, **but that is on my invented, repetitive data; real data will shrink less** (the home page is the real figure). Browsers that do not ask for compression, or refuse it (`q=0`), get the plain file. |
| P2 | **No caching rules.** Every visit asked the server for everything again; fonts and pictures never stayed on the phone. | Medium | **Fixed:** pages are revalidated with an ETag (a repeat visit gets a tiny "not changed", each encoding has its own tag), fonts are kept a year, pictures a week. **Know this:** a font file must get a new name if it ever changes; a replaced picture can take up to a week to appear on phones that already have it. |
| P3 | **`select *` pulled photos out of the database.** `person()` (used all over the code), the AI interview (every turn), the Matches tab and the hourly matcher (up to 300 people, 60 candidates each) all read the whole member row, including the encrypted photo (up to 400 KB). | Medium | **Fixed:** `person()` and the matcher now read every column except `photo` and `voice` (the list is read from the database once, so a column added later is included automatically); `/api/match` reads only the three fields it uses. At 3,000 members, the hourly matching run went from **3.7 s to 2.1 s**, its memory growth from +50 MB to about 0, and the process peak from 207 MB to 165 MB (one run each; treat as a rough guide). |
| P4 | **The admin overview is big** (200 matches with every column). | Low | **Open, left alone:** it is opened by one person, and compression cuts the download. Trim the columns if it ever feels slow on a poor connection. |
| P5 | **The member list grows with the number of members.** `/api/profiles` ranks every visible member of the other gender for each request. One request: about 8 ms at 3,000 members. With 20,000 members and 10 requests at once: about 400 to 500 ms each. | Low now, Medium later | **Watch item, not built.** I tried a rewrite (look up the member's own chats and blocks once instead of once per row): about twice as fast (8 to 4 ms) but the same ordering rules in new SQL is a risk not worth taking for a speed-up nobody can feel at your size. **Revisit above about 10,000 members**, or if the Matches/Browse screens feel slow. |
| P6 | **Funnel and retention panel:** about 0.1 s at 3,000 members, 1.0 s at 20,000. | Low | **Accepted:** one person opens it once a week. |
| P7 | **Hourly matcher:** 2 s for 300 people at 3,000 members, 11 s at 20,000 (database work only; the real AI calls are extra and capped by `MATCH_CALLS`). The text-sending step (`propose`) took 4.7 s at 20,000 with the pretend text service. | Low | **Accepted.** It does not block members (the work is in the database). If it ever does, use `ROLE=worker` (R4). |
| P8 | **Start-up and cold start.** The site itself starts in 0.4 s (including compressing the pages). The long wait a first visitor can have after the site has been idle is Render's own wake-up of a sleeping free web service (I believe free services sleep when idle; verify in Render). | Medium | **Open (owner):** same item as R9 and G7: a paid plan, or a free uptime monitor on `/healthz` to keep it awake. I cannot see or change Render. |
| P9 | **Looked at and left alone, on purpose:** the sign-in check reads the database on every request (R5: a cache would make "pause" and "sign out" slow to take effect); rate limits write one row to the database per limited call (cheap at this size, cleaned daily); chat "waiting" requests hold no database connection while they wait (checked in the code); the page's script is inside `index.html`, so it cannot be cached on its own (moving it out is S5, and after compression plus "not changed" answers the gain is small); the service worker only keeps the offline page (keeping more risks showing an old page after a deploy). | Low | Left as is. |

**What changed in the code.**
- New `lib/compress.js` (no new package, Node's own `zlib`): `accepts` (reads the browser's Accept-Encoding, honours `q=0`), `jsonReplies` (wraps `s.json`), `staticFiles` (pages, scripts, styles from memory; only files found at start-up are ever served, so no address from a browser reaches the disk), `assetHeaders` (long cache for fonts and pictures).
- `server.js`: wires them in; `public/` is now found from the folder the file is in, not from the folder the site was started in (this is why my first benchmark showed the home page as an error).
- `lib/services.js`: `person()` and a new `userCols()`; `lib/matcher.js`, `routes/profiles.js` (interview), `routes/matches.js` use them.
- **Because pages are read at start-up, restart the site after changing a file in `public/`** (a Render deploy does it by itself). Nothing else changes for members. No new setting, no database change, nothing new stored (so nothing new for the lawyer).

**Checked.**
- `npm test` against a real PostgreSQL 16: **244 passing, three runs in a row** (was 216). 28 new tests: 19 quick ones (which encoding is chosen, `q=0`, brotli and gzip and plain all unpack to the same file, tiny files left alone, "not changed" answers and separate tags per encoding, HEAD, addresses that try to leave the folder, POST, cache headers, JSON compressed and identical after unpacking, small and non-asking replies left alone, status codes kept) and 9 against the database (the real home page and every page, script and style compressed and identical after unpacking, repeat visit, fonts and pictures cached, big JSON identical, a wrong admin key still refused, `person()` returns every column except the two big ones, the Matches tab, the interview and the hourly run read **zero bytes of photo** with 200 KB photos in the database, and the hourly run still makes its matches).
- **Old bugs put back once, to see if the tests can fail:** no compressed pages (caught), no JSON compression (caught), `person()` back to `select *` (caught), matcher back to `u.*` (caught), no long cache for fonts and pictures (caught), `/api/match` reading the whole row (caught), the interview reading the whole row (caught), no "not changed" answer (caught), one tag shared by every encoding (caught), `q=0` ignored (caught), tiny replies compressed (caught), gzip header with an unpacked body (caught), status code lost on a compressed error reply (caught). One of my own bug edits did nothing at first (the text I tried to change was not there), so I redid it properly and it was caught.
- Timings and sizes: measured before and after on the same invented databases (3,000 members; 20,000 for the growth check). Raw timing runs are not part of the zip.

**Not tested:** a real phone on a real slow network (I measured bytes, not seconds on 3G); Render itself, including whether its front door passes brotli and gzip through untouched (I believe so; the `curl` check in the status board settles it in ten seconds); a real browser; Node 20 (tested on Node 22; the `zlib` calls used exist in Node 20); real photo sizes (I used 70 KB random data for a third of members); the real AI and Arkesel services.

**Changed:** new `lib/compress.js`, `test/unit/compress.test.js`; `server.js`, `lib/services.js`, `lib/matcher.js`, `routes/profiles.js`, `routes/matches.js`, `test/e2e/e2e.test.js`, `README.md`, this file.

## Round 10. Accessibility (role 10)

**The aim:** find out who the site fails today (a screen reader user, someone using only a keyboard, someone with low vision or on a bright street, someone who zooms) and fix what stops them, measured in a real browser rather than guessed from the code. Most people here are on Android phones, so TalkBack matters most; I could not run TalkBack (see Not tested).

**How I checked.** I booted the real site with the pretend text and AI services, signed in a seeded member, and drove Chromium (375 px phone width, then 320 px, light and dark, plus Windows-style forced colours). I ran axe-core (an automated checker) on every screen, then did what axe cannot: walked the keyboard through each flow, read the browser's accessibility tree (what a screen reader is given), computed every colour pair in both themes, and tested zoom, text spacing and tap size. Round 8 and earlier work held up well: axe found **no violations on any screen at the start**, tap targets, reduced motion, the zoom and 320 px reflow, dialogs (native `<dialog>`, focus inside, Esc, focus back) and form labels were already right. What was wrong was behaviour that axe cannot see.

| # | Finding | Sev | Status |
|---|---|---|---|
| X1 | **Nothing told you where you were.** Changing tab or opening a chat left focus on the page body, kept the same page title and had no heading at all on member screens (the only `h1` was in the welcome block, which disappears for members and after 3 seconds for guests). | High | **Fixed:** one page heading (`h1`, hidden visually) that always names the screen (People, Matches, Chats, My profile, Join or sign in, Your interview, Add your photo, Chat with Ama); focus moves to it when you change screen (not on first load); the page title follows it. The guest home keeps its full search and sharing title. The welcome line became an `h2` that looks identical. |
| X2 | **An open chat was not a real overlay.** It covers the screen, but Tab walked out of it onto the menu button and tab bar hidden behind it (and screen readers still read the page behind). Focus was lost on opening and on Back. Esc did not close the chat's menu, and opening the menu left focus outside it. | High | **Fixed:** while a chat is open everything behind it is switched off (`inert`); focus goes to the person's name on opening and back to that chat's row on Back; the menu takes focus when opened, Esc closes it and returns focus. The chat is named "Chat with Ama". |
| X3 | **Screen readers could not tell who said what.** Your messages and hers differed only by colour and side. | High | **Fixed:** each message starts with hidden "You:" or her name. |
| X4 | **The "Interested" button threw focus away.** It redraws the whole list, so a keyboard user landed back at the top of the page after every press (same in the profile dialog). The 30-second refresh did the same on Chats and Matches. | High | **Fixed:** focus returns to the same button after pressing it, and refreshes keep your place. |
| X5 | **The whole people list was one live region**, so every filter or "Interested" re-read all the cards. | Medium | **Fixed:** no live region on the list; a small status line says "6 people shown". |
| X6 | **Current tab not exposed** (`aria-current` was empty, which is ignored), **sent/read ticks** had their name on a plain `span` (often not read), **the Chats badge** read "Chats 2", **the chat log** announced the whole history on opening. | Medium | **Fixed:** `aria-current="page"`; the ticks have real hidden words ("sent", "read"); the badge says "2 unread"; the log only announces messages that arrive after it first loads. The AI coach conversation is now announced too. |
| X7 | **Buttons did not say who they were for**: six "Interested", six "Read more", six "Message" in a row. The profile dialog was always called "Profile". | Medium | **Fixed:** "Interested in Abena", "Read more about Abena", "Message Abena"; each card is named "Abena, 25"; the dialog is "Abena's profile". The visible words are still at the start of each name. |
| X8 | **Colour, where axe could not look.** (a) In dark mode the locked-photo tiles showed white text on a light purple and pink gradient: **2.4 to 3.0 : 1** for the line that tells you how to see the photo. (b) The focus ring on the chat header was the same purple as the header (**invisible**) in light mode. (c) Field borders and filter pills were **1.4 : 1** against the page (the standard needs 3 : 1 to see where a field is). (d) Nothing for Windows high-contrast mode: pressed and current states vanished. | High | **Fixed:** the tiles use a fixed darker gradient (white on it: 6.9 and 5.9 : 1); the header ring is white; one new colour `--edge` for field and pill borders (4.2 to 5.8 : 1 in both themes); forced-colours rules mark pressed and current states. All text pairs were already 4.5 : 1 or better, checked for both themes. |
| X9 | **Sign-up errors** were announced but not tied to the field. | Low | **Fixed:** the field is marked invalid, linked to its message and focused. |
| X10 | **The one-minute photo viewer.** A shared photo is deliberately shown for one minute (privacy). Someone who needs longer cannot extend it. | Low | **Open, deliberate:** this is a safety rule (WCAG treats security limits as allowed), and the photo can be opened again. Say so in plain words if a member asks. |
| X11 | **Looked at and fine:** zoom to 400 % and 320 px wide (no sideways scrolling), text spacing raised (nothing clipped), tap sizes (the only small target is the inline "Sign in" link, now given a bigger tap area), reduced motion, the 3-second welcome collapse (under 5 s), speech input (typing always works), forms and labels, `lang`, the admin page and how-it-works. | | Checked. |

**What changed in the code.** `public/index.html` (screen heading and title, focus handling, chat overlay, labels, colour tokens, forced-colours rules), `public/coach.js` (announce replies), `public/coach.css` (bigger "Sign in" link area). No server change, no new package, no setting, no database change, nothing new stored. Restart after the deploy as always (pages are read at start-up).

**Checked.**
- `npm test` against PostgreSQL 16: **255 passing** (was 244). 11 new quick tests in `test/unit/a11y.test.js`: they read the colour variables from the page and check each pair in light and dark (4.5 : 1 for text, 3 : 1 for field borders and the focus ring), and guard the markup a screen reader depends on (one `h1`, no empty `aria-current`, no big live region, sender words, `inert`, no `aria-label` on plain spans, alt text, `lang`).
- A browser check, `test/a11y/` (run by hand, needs Playwright and axe-core, see its README): **52 checks pass** in light and dark: axe on every screen, focus after every move, Tab never leaving a chat, the sender words, the ticks, Esc, Back, the colours, forced colours.
- **Old bugs put back once to see if the checks can fail: 12 for the browser check** (empty current tab, no `inert`, no sender words, old dark tile colours, focus lost after "Interested", no focus move on tab change, invisible header ring, Esc not closing the menu, tick with only an `aria-label`, faint field borders, unnamed profile dialog, field not marked invalid) **and 8 for the quick tests** (tile colours, light and dark colour values, empty `aria-current`, a second `h1`, live list, no sender words, header ring): **all caught.** (My first run of the browser check also caught three mistakes of mine in the check itself, which I corrected.)

**Not tested, say so plainly:** **a real screen reader** (TalkBack on Android, VoiceOver on iPhone): I read the browser's accessibility tree, which is what they are given, but I did not listen to them; **a real phone**, including the on-screen keyboard covering the message box; **Windows high-contrast mode itself** (I emulated forced colours and saw the states hold, not on a real machine); Firefox and Safari (only Chromium; `inert` needs Chrome 102, Safari 15.5 or Firefox 112, on older phones the chat simply is not switched off behind and nothing else changes); the admin page beyond axe. **Please try it with TalkBack once** (Settings, Accessibility, TalkBack): open People, press Interested, open a chat and listen for the sender words. That is ten minutes and the best next check.

**Changed:** `public/index.html`, `public/coach.js`, `public/coach.css`, new `test/unit/a11y.test.js`, new `test/a11y/` (`harness.js`, `check.py`, `run.sh`, `README.md`), `README.md`, `.gitignore`, this file.


## Round 11. Brand and copywriter (role 9)

**The aim:** read every word a member meets (the pages, the menu, the buttons, the error messages, the text messages, the first chat line, and the instructions that decide how the AI sounds) as someone who has to trust a stranger with a marriage search. The questions: does it say the same thing everywhere, can every promise be kept, and does it sound like one careful matchmaker? I did not rewrite the voice: round 8 already made the English plain (grade 5 to 7) and the texts and safety wording were mostly good. The problems were a few promises that were not quite true, a few places that said different things, and a few cold lines.

| # | Finding | Sev | Status |
|---|---|---|---|
| B1 | **The Confirmed badge was described two ways, and one was untrue.** How it works and the profile dialog said "our team has spoken with this person". The badge dialog and privacy notice (correctly) say the team checks the Ghana Card against the name and photo. Nobody is spoken to. A trust badge that claims more than it did is the worst place for this. | High | **Fixed:** one meaning everywhere: "Our team checked this person's Ghana Card against their name and photo." (short form in the profile dialog.) |
| B2 | **"Nobody sees your number"** on the first page. Not true: you can share it from a chat, and the meeting text carries both numbers. | High | **Fixed:** "Your number stays private until you choose to share it." |
| B3 | **The invite message called N'Daliri "a safe place".** The Safety notice says the opposite ("we cannot make it impossible"). A friend forwarding this is making that promise for us. | Medium | **Fixed:** "a careful and private way to meet someone serious about marriage". |
| B4 | **The first page never said "marriage".** "Serious and ready" is a good line, but ready for what? Only the hidden page data and the Terms said it. | Medium | **Fixed:** one plain line under the three steps: "For single people in Tamale and the Northern Region who want to marry." (kept in front of the English-only line). The headline is unchanged. |
| B5 | **No search description on the home page** (only the preview card for WhatsApp). Search engines would pick any scrap of text. | Medium | **Fixed:** a description that says who it is for and what happens. |
| B6 | **The meaning of the name is hidden.** The page data says N'Daliri means "my soulmate" in Dagbani; no member ever sees it. It is the best sentence the brand has. I cannot check Dagbani. | Medium | **Open (owner):** have a Dagbani speaker confirm the meaning and spelling, then add one line to How it works. Not changed. |
| B7 | **Cold or code-word error messages** a member can reach: "No account." (data download), "No chat here." (a chat that is gone, three places), "Finish your own profile first, or this profile is no longer available." (two different problems in one line). | Medium | **Fixed:** each says what happened and what to do. Left alone on purpose: admin-only messages and ones only reachable by tampering ("Unknown item.", "Request blocked."). |
| B8 | **The AI coach sat under "Help from our team".** The page promises a person behind the service, and here the AI was listed as "our team". | Medium | **Fixed:** the section is called "Help". Rule added to BRAND.md: "we" is the team, the AI is always called the AI. |
| B9 | **The interview never said it was an AI.** The page says so, but the first bubble was a greeting and a question with nothing to show who was asking. | Medium | **Fixed:** the instructions now tell the AI to say in one short sentence, in its first message, that it is N'Daliri's AI matchmaker. (Tests prove the instruction is sent; I could not hear the real AI. See below.) |
| B10 | **Texts.** Nearly all were already good (short, no names, say what to do). One was cold: "Your last match will not go ahead." | Low | **Fixed:** "Your last match did not work out this time. We will keep looking for you." |
| B11 | **The first line in a new chat** was "Welcome, Ama and Kofi. You can chat here." It is the one moment both people have just said yes. | Low | **Improved:** "... You both said yes. Take your time, and share your number only when you are ready." (A short, true nudge that matches the safety advice.) |
| B12 | **One action, three names.** Join, Build my profile, Create my profile. | Low | **Partly fixed:** How it works now ends with the same button as the home page ("Join N'Daliri. It is free."). Left: the sign-up heading "Build your profile" and the button "Create my profile", which name different steps. |
| B13 | **Loose text outside paragraphs** at the end of the Safety and Terms notices (a sentence after `</p>`), so it did not get paragraph spacing. | Low | **Fixed.** No words changed. |
| B14 | **No written rules for the voice.** Every earlier round added words in its own style. | Medium | **Fixed:** `BRAND.md`, one page: voice, what we may and may not promise, the words we use, buttons, errors, texts, the AI's voice. |
| B15 | **The contact address is a personal Gmail** (`harrunalansah@gmail.com`), shown in the privacy notice and to paused members. People are asked to trust the service with an ID photo; a personal address looks less like a service. | Low | **Open (owner):** a dedicated address, ideally on your own domain (same job as G7). Not changed: I will not invent an address. |
| B16 | **Looked at and fine:** the headline and title ("meet someone serious and ready"), the three steps, the privacy and safety wording (round 8 already simplified it; the Jubilee Park example is a good local touch), empty states, loading and slow-connection messages, report categories, the "Interested" privacy line, confirmations before ending a chat or blocking, the offline page, "bio" (common and clear in Ghana), British spelling (counselling, colour), the install help. | | Checked. |

**Not reviewed:** the admin page (internal), the plan and payment wording (plans are switched off), and the coach and match-line instructions to the AI beyond the interview (they already follow the round 8 language rules).

**What changed in the code.** `public/index.html` (B1 to B5, B8, B13), `public/how-it-works.html` (B1, B12), `routes/profiles.js` (B9), `routes/account.js`, `routes/talk.js`, `routes/coach.js`, `routes/matches.js` (B7, B10), `lib/chatcore.js` (B11), new `BRAND.md` (B14), new `test/unit/copy.test.js`, `test/e2e/e2e.test.js`, `README.md`, this file. No new package, setting or database change; nothing new stored. The privacy notice wording was **not** changed (so no lawyer step and no version bump). Pages are read at start-up, so restart after deploying as always.

**Checked.**
- `npm test` against PostgreSQL 16: **271 passing** (was 255). 13 new quick tests in `test/unit/copy.test.js` (one meaning for Confirmed, no "verified"; no "nobody sees your number" and no "safe place"; the invite keeps its tag; no loose text in the notices; the home page description; the marriage line; one name for the main action; the menu heading; the cold error messages are gone and every error starts with a capital and ends with a full stop; every fixed text fits 160 plain characters; `BRAND.md` exists) and 3 against the database (the AI introduces itself and still asks one question; a missing chat gets the new reply; the chat welcome line).
- **Old wording put back once to see if the tests can fail: 16, all caught** (badge "spoken with" in both places, "nobody sees your number", "safe place", no description, marriage line removed, menu heading, how-it-works button, loose text in Safety, "No account.", "No chat here." in two files, the old match-ended text, a text longer than one message, the AI no longer introducing itself, the old chat welcome). Two of my first attempts did not count: one edit did not match the file (redone), and one used a text built from two pieces that the length check cannot read (redone with a real long text, caught). **Limit:** the length check reads fixed texts written as one piece; texts built with `${...}` (the meeting text, the plan texts) are checked only by the round 8 test that scans every text sent during the run.

**Not tested, say so plainly:** **the first page and the menu in a browser** (I could not install a browser in this environment): the new line under the steps is plain text that wraps like the rest, but look at it once on a phone. **The real AI introducing itself**: the tests prove the instruction reaches it, not how it obeys; read two or three interviews. **Any member reading the words**: I am not a Tamale reader. Two or three members from different groups (a woman in her twenties, a man in his forties, someone who reads English slowly) reading the first page aloud would tell you more than I can. The quick `a11y` and wiring tests still pass, but the **browser check in `test/a11y/` was not run** this round (no browser); no markup it checks was changed except the menu heading text and two notice paragraphs.

**Changed:** see "What changed in the code".


## Round 12. UX researcher (role 7)

**What this round is, and is not.** A UX researcher watches real people. I cannot. So this is a **walk-through of every journey in the code** (a guest looking around, joining, the interview, showing interest, a match proposal, chatting, meeting, coming back later), looking for the places where a new person would not know what to do or what is happening, plus a **script for you to watch five real people** (`UX-TEST.md`), which is the part that counts. I fixed only what a first-time member would hit for certain and that costs nothing to change; anything that needs people to settle is left open.

| # | Finding | Sev | Status |
|---|---|---|---|
| U1 | **A new member finished the interview and landed on their own profile with no word about what happens next.** Buttons for Listen, Edit, Answer more, Redo, but nothing about People, Interested, or that matches are being looked for. The Matches tab explains it, but nothing sends them there. This is the moment after the most effort the site asks for. | High | **Fixed:** a "Your profile is ready" card, shown once right after the profile is written: press Interested on anyone you like (and your interest stays private unless they are interested too); we are also looking for matches and will text you, which can take a few days; two buttons, See people and My matches. It goes away when used. |
| U2 | **A returning visitor had only a person icon to sign in.** Someone whose sign-in expired lands on the People page as a visitor. The only way in was an icon with no word (the "Already have a profile?" link only appears after tapping Join). | Medium | **Fixed:** a plain "Already a member? Sign in" line on the first page, with a big tap area. |
| U3 | **Waiting screens gave no time.** "We are looking for your match. We will text you." and "Waiting for their answer": for how long? The real rules: a proposal is closed after **7 days** without an answer; matching runs hourly but a person with few new candidates can wait up to 3 days, and the supply is the limit. | Medium | **Fixed:** "This can take a few days."; "waiting for their answer, for up to 7 days"; "You have 7 days to answer." A test checks the 7 on the page equals the 7 in the matcher. |
| U4 | **Sign-up is long before the first reward**: phone, code, name and password and age, optional photo, then up to 8 questions. Visitors do see people first, which is right. Whether it is too long cannot be told from the code. | Medium | **Open, on purpose.** Do not cut blind: the funnel panel (round 6) shows where people leave; the watch session shows why. |
| U5 | **A first chat has no help starting.** The "what you have in common" line is shown on the proposal but not inside the chat, where a shy person most needs it. | Medium | **Closed in round 13 (M5):** decided to build it, and built: see Round 13. Whether it helps is for the watch session to show. |
| U6 | **The chat uses the phone's own pop-up boxes** (Share my number, End chat, Block, Let's meet). They are familiar and safe, but I have heard that some apps' built-in browsers can block them, which would make a button seem dead. I could not check. | Medium | **Open: test it** (WhatsApp's and Facebook's own browsers) in the watch session. |
| U7 | **"Interested" confirms only by the heart changing** (and a spoken "pressed" for screen readers). Is that enough, and do people understand the other person is not told? | Low | **Open: watch it** (task 6 in `UX-TEST.md`). |
| U8 | **After "Answer more questions" or "Redo", the "Your profile is ready" card shows again.** It is shown after any interview, not only the first. | Low | Accepted: harmless, and it is still true. |
| U9 | **Looked at and fine:** guests see people before joining; two ways to sign in (password or a code) with a clear way out of a forgotten password; the interview is saved on the phone and survives a reload; "Write my profile now" is always there, and after two answers the site writes the profile itself if the AI is slow; the progress bar on Matches; every irreversible action asks first; the privacy line over the people list; empty lists offer an invite; the "have you met yet?" check-in; error messages (round 11); the page is usable one-handed on a small phone (round 10). | | Checked. |

**What changed in the code.** `public/index.html` (the sign-in line, the next-step card and its show/hide, the three waiting messages), `public/coach.css` (tap area for the new link), new `UX-TEST.md`, new `test/unit/ux.test.js`, `README.md`, this file. No server change, no new package, setting or database change; nothing new stored. Restart after deploying as always.

**Checked.**
- `npm test` against PostgreSQL 16: **278 passing** (was 271), also from a clean unpack of the new zip. 7 new quick tests in `test/unit/ux.test.js`.
- **Old behaviour put back once: 8, all caught** (sign-in line removed, its tap area removed, the card without "a few days", the card always shown, never dismissed, the matches text without a time, the answer window not stated, and the page saying 7 days while the matcher says 10).
- **A simulated browser (jsdom, not part of the project)** loaded the real page against the real site with seeded members: the new link is on the page and opens the sign-in form; a signed-in member who finishes an interview sees the card, pressing See people hides it and goes to People, a later normal sign-in does not show it; the Matches tab shows "You have 7 days to answer."; **no script errors**.

**Not tested, say so plainly:** **any real person.** Everything above is my reading of the code; I have no evidence about how real members behave. **A real browser or phone** (jsdom does not draw anything, so how the new line and the card look is unseen: it uses the page's existing card and button styles, so it should match, but look once). The browser check in `test/a11y/` was not re-run (no browser could be installed); the new card is plain headings, text and links, and the quick accessibility tests still pass. **Whether "a few days" is true for you:** it follows from the matching rules (hourly, up to a 3-day wait when few new people are available, and supply), but with your real numbers it may be hours or more than a week: read the Waiting panel in the funnel after a few weeks and change the wording if it is wrong.

**Changed:** see "What changed in the code".


---

## Round 13. Product manager (role 4)

**What this round is, and is not.** A product manager decides what the product is for, how you will know it works, and what not to build yet. I cannot see your members, your money or your market, so I worked from the code and from the instruments rounds 6 and 7 built into the admin page. The main result is a page, `PRODUCT.md`, that turns those instruments into decisions: the one number to watch, the worry measures, when the 20 to 30 person trial is "done", a 15-minute weekly routine, the decisions already made (with what would reopen each), and what is parked. **The targets in it are my suggestions, not facts about Ghana or your members; you set them.** I built only what was clear: a first-chat helper (U5) and a fix to a number the page depends on.

| # | Finding | Sev | Status |
|---|---|---|---|
| M1 | **No single measure of success.** The funnel panel has about 40 numbers and none is "the" number, so every weekly read is a judgement call and the owner can be pleased by sign-ups while nobody meets anybody. | Medium | **Fixed (page):** the one number is **chats that led to a meeting** (last 30 days), because it is the first moment the site has done its job, needs both people to agree, and cannot be gained by sending more texts. Six worry measures sit beside it, each with where to read it and when to worry (`PRODUCT.md`, section 3). |
| M2 | **"Numbers swapped" undercounted.** When both people press "Let's meet", the server texts each the other's name and number, but it never stamped the swap time (`numbers_at`); only "Share my number" did. So "Numbers swapped in N" in **Do chats get going?** missed every couple who used the meet buttons, and so did the "median time to numbers". (The count "chats led to a meeting" was right, which is why it is the main number.) | Medium | **Fixed:** the meet buttons stamp it too (`routes/talk.js`, one line; `coalesce`, so a later "Share my number" does not move it). One new end-to-end test: one person asking is not a swap; both is, and the funnel count goes up by one. Nothing is changed for chats that already happened: those stay uncounted in that line. |
| M3 | **No definition of "done" for the trial.** A 20 to 30 person trial with no end rule runs forever, or grows on a feeling. | Medium | **Suggested (page):** review after 8 weeks, or when 20 are ready. Go wider if at least 5 chats led to a meeting, both people wrote in at least half of chats, no urgent report waited, fewer than 1 in 3 proposals went unanswered, and the watch session found no stuck point shared by 3 of 5. Fix first if under 2 meetings with 20 or more ready. Rethink if the short side is still under 10 after 12 weeks of recruiting. **You confirm or change these.** |
| M4 | **Nothing says what to do with the panels each week.** Rounds 6 and 7 say how to read them, not what to do. | Medium | **Fixed (page):** a 15-minute routine and an "if you see, then" table (`PRODUCT.md`, section 5). One change at a time. |
| M5 | **U5: a first chat has no help starting.** The only first line is the welcome from the site ("You both said yes. Take your time..."). The "what you have in common" line exists, but it was shown only on the proposal, not in the chat where a shy person needs it. A chat where nobody writes is the commonest way a two-sided site fails after the hard work of matching. | Medium | **Decided: build. Built:** a new chat shows "What you have in common" (when we have the line; chats that began with both pressing Interested have none) and three optional questions: "What is a weekend like for you?", "What do you enjoy doing most?", "What was growing up like for you?". Tapping one fills the message box (it does not send), the member can change it. It steps aside while the keyboard is open and is gone as soon as anyone writes. Fixed questions, no AI call, nothing stored, nothing new on the server. Chosen over an AI-written opener (costs money, can say something odd) and over a script (feels like a form). |
| M6 | **A person who has not answered a proposal is never reminded, and the other person is held for up to 7 days.** `propose()` sends one text. `followUp()` texts only at day 7, and only the person who had said yes. Meanwhile the waiting person is neither offered others nor shown picks. With a thin supply this is where a trial loses weeks. | Medium | **Open: your decision, with a trigger.** Not built, because it needs one new column and one new text, for a problem round 6 built a measure for but which has no numbers yet. **Trigger:** once about 20 proposals have ended, if "Nobody answered in 7 days" is more than 1 in 3, add one reminder at day 3 (daytime only, no name, to the person who has not answered). If you would rather not wait, say so and I will build it first in the next round. |
| M7 | **Couples who swapped numbers and then go quiet in the app are put back in the matching pool after 21 days.** `followUp()` closes a connected match 21 days after the latest of: the chat opening, the meeting being agreed, or the last message, "so both can be matched again". The day-3 "have you met yet?" text is sent once. A couple who moved to WhatsApp look the same as a dead chat, and unless they pressed "going well" they can be sent "We found a promising match for you" while seeing someone. (From reading the code; I did not watch it happen.) | Medium | **Open: your decision** (`PRODUCT.md`, section 8). Options: leave it; or give couples who agreed to meet a longer window (my advice: 60 days, because a wrong early close hurts a real couple, while a late close costs a few weeks of one person not being offered others). |
| M8 | **When plans come back, three rules would hurt the short side.** (1) The monthly cap applies to **both** people of a pair, so a free woman who has had her 3 proposals this month blocks every pairing, even with a Premium man: the short side's scarce attention is rationed. (2) A pair is ranked by the **higher** tier of the two, so a free member paired with a paying one jumps ahead of a stronger free pair. (3) Everyone is offered the same plans; nothing charges the bigger side more than the smaller. Checked by running `hasRoom` and `proposalOrder` on those cases. | Medium | **Not changed (plans are off).** Rules for role 15: never cap or charge the short side; charge or cap the bigger side; reports, blocking and the "going well" check must never be plan features. |
| M9 | **G5: balance by gating the bigger side.** | Low | **Decided: no gate for the trial.** Turning people away early costs more than a longer wait. **Trigger:** the bigger side's median wait for a first proposal is over 14 days for 4 weeks in a row. |
| M10 | **Scope.** The site already has plans, an AI coach, photo swaps, ID checks and meeting help, for a trial of 20 to 30 people. Each is built; none is proven. | Low | **Decided: nothing new until the first review** unless it moves the main number or a worry measure and you can say which. The parked list (other languages, calls, payments, ratings of members, more coach features, a phone app, group events, more invite prompts, an "online now" light) is in `PRODUCT.md`, section 7. |
| M11 | **One open proposal per person at a time**, while "Interested" can go to many people. | Low | **Decided: keep.** It gives one real candidate a person's attention. **Trigger:** people answer within a day and then sit idle for days (the **Waiting for a first proposal** table). |
| M12 | **Looked at and fine:** both must say yes before anyone is matched; the AI only suggests; a "no" ends the pair for good (it is never proposed again) and the other person is told kindly if they had said yes; a declined or timed-out proposal frees both people; "going well" stops new matches for that person; every text carries no name until the meeting text; the funnel and growth panels answer the right questions (round 6 and 7); block from inside a chat ends the chat and hides both people from each other. (I read the code for these; I did not test pause or delete this round.) | | Checked. |

**What changed in the code.**
- `public/index.html`: the three starter questions (`OPENERS`), the helper block in the chat screen, and two small lines in the message drawing so it knows when someone has written. `public/coach.css`: its style. Page only; no server change for this.
- `routes/talk.js`: one line (M2).
- New `PRODUCT.md`. `UX-TEST.md` (task 7 now watches the starter questions), `README.md`, this file.
- Tests: `test/unit/ux.test.js` (+11), `test/e2e/e2e.test.js` (+1), and `test/a11y/check.py` and `harness.js` (an empty chat, in light and dark).
- No new package, setting, database column or stored data. Restart after deploying as always (the page files are read at start-up).

**Checked.**
- `npm test` against PostgreSQL 16: **290 passing** (was 278), also from a clean unpack of the new zip. 170 of them are quick.
- **Old behaviour put back once: 10 tried, all caught.** The helper never going away, staying while typing, a question sending itself, the common line put in as markup, a question asking for a phone number, a question about money, a question too long for one line, its hide rule removed from the style sheet, an admin heading renamed so `PRODUCT.md` points at nothing, and the meet buttons not counting as a swap. **One was missed at first:** the chat filter only stops digits, so a starter question asking for a phone number in words got through; I added an explicit rule against contact, money and photo words and it is now caught.
- **A real browser this time (Chromium, phone-sized 375 by 812 and a small 360 by 640).** In an empty chat the helper shows with and without the common line; a tap fills the box and does not send; it steps aside while typing; after the first message it is gone and stays gone; it never shows in a chat that already has messages; each question is one line at 360 wide and the message area keeps room; no script errors. I also looked at the first page (the "Already a member? Sign in" line), the "Your profile is ready" card after a new member finished the interview, and the helper: they draw as intended.
- **`test/a11y/` run in real Chromium: 64 checks passed, 0 failed** (52 before this round; 12 new ones for an empty chat in light and dark, including axe-core, tap-target size and focus). It fails when I shrink the tap targets.

**Not tested, say so plainly:** **any real person.** Whether the starter questions actually help is not known: the test is task 7 in `UX-TEST.md`, and later the **both people wrote in** figure after about 20 chats. **A real phone**: I checked screen sizes in a desktop browser, not touch, fonts as drawn on your phone, or the on-screen keyboard (it is why the helper hides while the box is focused). A real screen reader. The targets in `PRODUCT.md`: they are mine; they have not met your members. Render, Node 20 (the CI file runs 20 and 22; I ran 22), the real AI and Arkesel services.

**Changed:** see "What changed in the code".

---

## Round 14. Operations and community manager (role 16)

**What this round is, and is not.** An operations manager asks: when something goes wrong for a member, who finds out, how fast, and what do they do? I cannot see your phone, your Arkesel account or your members, so I worked from the code and the admin page, ran the site against a real PostgreSQL, and looked at the admin page in a phone-sized browser. The main result is `OPERATIONS.md`: what members were promised, a 15-minute set-up, a 10-minute daily list, what to do for each kind of report or request, and a monthly check. **The times in it (1 day for money or threats, 2 days for the rest, 3 for ID checks) are my suggestions; you set them.** I built only what makes the promises checkable.

| # | Finding | Sev | Status |
|---|---|---|---|
| O1 | **Alerts were one text per event and then silence.** A report, help request or ID check texted the owner once. If that text was missed, or the owner was busy, nothing ever reminded them, and the admin page showed no sign that something had waited too long. `PRODUCT.md` lists "a report about money or threats left unread past the next day" as a worry, but nothing could notice it. | **High** | **Fixed.** `overdue()` counts what has waited longer than promised (money or threats: 1 day; other reports, help requests: 2 days; ID checks: 3 days; only things still open: a decided report, a done request or an ID check with no images is not counted). The admin page shows a red box "Waiting longer than we promised members", and `adminNudge()` texts the team once a day, in daytime only (08:00 to 20:00 Ghana time), while anything is overdue, with counts and no names ("Waiting longer than promised: 1 urgent report, 2 requests. Please open the admin page."). It runs in the hourly job. The marker for "sent today" is one plain number in the daily counters. |
| O2 | **One phone gets every alert.** `ADMIN_PHONE` was a single number, so a trial run by one person had no cover for sickness, travel or a lost phone, and with it unset every alert was silently dropped. | **High** | **Fixed.** `ADMIN_PHONE` may hold up to three numbers separated by commas (spaces inside a number are fine: `024 123 4567`); duplicates are dropped; every alert (reports, requests, ID checks, couples, the new reminder) goes to each. One helper, `adminText()`, replaced eight copies of the same line. With it unset, the admin page now shows a warning (it does not stop the site from starting). A single number gets no warning: that would nag every one-person owner. |
| O3 | **Failed texts were invisible.** When Arkesel rejected a text (empty balance, wrong sender name), the server wrote one line in a log nobody reads. For members, that means no sign-in codes, and the first sign is a member telling you. | **High** | **Fixed (the sign, not the cause).** Every failed text, to a member or a sign-in code, adds one to a daily number (`sms_fail`); the admin page has a card **Texts that failed** (last 7 days) that turns red when it is not 0, and `OPERATIONS.md` says what to check first. This tells you after the first failures, not before: the Arkesel low-balance alert (owner, R9 list) is what prevents it. |
| O4 | **The promised times were never measured.** Members are told "2 working days" and "urgent ones first", and the admin page showed ages only as small tags on each card. | Medium | **Fixed** by O1: one box, one count, one text. The limits are calendar hours (24, 48, 72), stricter than "working days": a request made on Friday evening is reminded on Sunday. See O10. |
| O5 | **No written way of working.** The admin page showed what was waiting, nowhere said what to do about it, in what order, how to treat a member who wrote in after being paused, or what to ask a couple on the phone. With one person running everything, that lives in a head. | Medium | **Fixed (page):** `OPERATIONS.md`. |
| O6 | **The person who reports never hears what happened.** The screens say "Our team will read it and decide what to do" and the privacy notice says reports are read, urgent first. Nothing afterwards tells the reporter. A member whose report seems to vanish stops reporting, and the reports are the safety system. | Medium | **Open: your decision.** Suggested: one neutral text to the reporter when you decide, the same words whether you paused or dismissed (so it tells them nothing about the other person): "We have read your report. Thank you for telling us. If you feel unsafe, use Contact us in the menu." It needs a few lines in the two decision routes and about five tests. I did not build it because it is a promise about what members will hear and it should be yours. |
| O7 | **Only two outcomes for a report: Pause or Dismiss.** A first, small offence (rude, but not threatening) has no step between them except a phone call. | Low | **Open: your decision.** I would not add a "warn" button before there is a case that needs it; the phone call is allowed and `OPERATIONS.md` says how. |
| O8 | **The admin page cannot write to a member** (it only texts fixed sentences, with no names). | Low | **Decided: keep.** You call. A free-text channel from the admin page to a member's phone would be easy to misuse and would put names and details into SMS logs. |
| O9 | **Pausing from a profile report and from a chat report leave different records.** From a profile report, the words are copied into the admin log (first 300 letters) and the report removed; from a chat report, the log says only "match 12" and the words stay on the chat for 12 months. | Low | **Not changed; written down** in `OPERATIONS.md`. Both end at 12 months, as the privacy notice says. |
| O10 | **"2 working days" is not what the code counts.** The reminder uses 48 calendar hours, so on a weekend it can remind you of something that is still within the promise. | Low | **Left, on purpose:** a reminder that comes a little early is harmless, and one that comes late for an urgent report is not. Urgent reports are the same on any day. |
| O11 | **A text to a member that fails is never tried again** (a code is asked for again by the member, but "We found a match for you" is not). | Low | **Not changed.** Now that failures are counted (O3), you will see if it matters. Trigger: more than a handful a week with a good Arkesel balance. |
| O12 | **Looked at and fine:** a paused member can still write to us (the "Contact us" request works for them and is marked "Account paused" on the card); pausing signs the person out at once and closes their open matches; a paused person's number is kept blocked after they are deleted; ID check images are deleted when you decide; the admin log is written before the reply; every admin text carries no names and no numbers except the meeting text between two people who both agreed. (The first two I now test: a paused member signs in again, can send "Contact us" and nothing else, the appeal shows in the admin queue, and Unpause puts them back. The rest is from reading the code; I did not test pause and delete by the member this round.) | | Checked. |

**What changed in the code.**
- `lib/services.js`: `adminText()` and `adminPhones()` (new), failed texts counted, `daytime()` can be given an hour (so a test can pretend it is night). `lib/matcher.js`: `overdue()` and `adminNudge()`, called in the hourly run. `routes/admin.js`: the overview now includes `overdue`, `sms_failed7`, and the ADMIN_PHONE warning. `routes/auth.js`: a failed sign-in code text is counted. `routes/matches.js`, `requests.js`, `talk.js`, `photos.js`, `plans.js`: the eight alert lines now call `adminText()` (same wording as before).
- `public/admin.html`: the red box and the card.
- New `OPERATIONS.md`. `PRODUCT.md` (two lines), `README.md`, `DATA-PROTECTION.md` (what is stored: two plain daily numbers), `.env.example`, this file.
- Tests: `test/e2e/e2e.test.js`, +11 tests in "operations (round 14)".
- No new package, no new database column, nothing new about any member. Restart after deploying as always.

**Checked.**
- `npm test` against PostgreSQL 16: **301 passing** (was 290), all from this tree.
- **Old or wrong behaviour put back once: 15 tried, all caught.** The reminder sent more than once a day; the urgent limit at 48 hours instead of 24; a decided chat report still counted; an ID check with no images counted; only the first admin number texted; more than three numbers; failed texts not counted; failed sign-in code texts not counted; no warning when `ADMIN_PHONE` is unset; the reminder left out of the hourly run; the red box missing from the admin page; the failed-texts card missing; a name put into the reminder; the reminder ignoring the time of day; the night starting at 23:00. **One was missed at first** (the time of day: a test cannot change the clock); I made the hour injectable, added a test, and it is now caught.
- **One real bug found by my own test before it shipped:** I first split the phone list on spaces too, which would have broken a number typed as `024 777 0000`. It now splits only on commas, semicolons and line breaks.
- **A real browser (Chromium, phone-sized 390 by 844):** the admin page opens with a seeded overdue queue, shows the red box with one line for each kind, the ADMIN_PHONE warning and the failed-texts card, and no script errors. I looked at the picture.

**Not tested, say so plainly:** **a real text arriving on a real phone**, and the real Arkesel behaviour when the balance is empty (I made texts fail by pointing at a port with nothing on it); **whether you will act on the reminder** (it is one text a day; if you start ignoring it, it has failed); the admin page on a real phone; **any real member**: whether the phone-call advice in `OPERATIONS.md` works with your members, and whether a welcome call is welcome, are not known; the times in it are mine. `test/a11y/` was not re-run (it does not cover the admin page). Render, Node 20 (I ran 22), the real AI and Arkesel.

**Changed:** see "What changed in the code".

## Round 15: marital status and polygamy

Two self-declared answers, required before showing interest or being matched,, shown to signed-in members only. Hard filter: "one wife only" never meets "plans polygamy"; a married man meets only someone who chose open. A married woman is refused. Not verified: whether anyone tells the truth. Open: lawyer to check privacy notice and terms (an Ordinance marriage cannot take a second wife). Existing chats are not closed. New admin page fields: none.

## Rounds 16 to 18. UI and interaction designer (role 17)

Why: "too much text" is a layout problem, not a copy problem. Round 11 looked at words, round 12 at whether people finish tasks; neither looked at how screens are laid out.

Done
- People cards: long bio removed (it stays under Read more), "Picked for you" is a short label, the reason is on the full profile.
- Profile settings: grouped into Your photo, About you, Only for matching, on an even grid for computer and phone.
- Chat: a vertical milestone rail on the right opens a bottom sheet with five steps; number sharing and Let's meet stay hidden until open; the photo-swap box is shorter.
- Voice notes: microphone button, tap to record and tap to send, a play button in the bubble.
- Welcome page: the line reads "For single people in Tamale and the Northern Region who want to meet someone serious and ready to marry." (owner's decision; married men may still join under the terms, so a reviewer should flag this mismatch but not change it). The English-only line was removed at the owner's request.
- Checked on a phone-sized browser: welcome, sign-up phone step, chat with rail and sheet, Profile settings (also at computer width).

Not done, for the next review to check
- Interview, match, admin and member-facing help screens were not looked at on a screen.
- Photos stay private until both swap, so cards cannot be photo-first; they use initials.
- One question per screen for the interview was not built.
- The voice button and recording were not tested with a real microphone.
- Contrast, touch size, focus order and screen-reader labels were not re-run on the new rail, sheet and microphone button (round 10 covered only the earlier screens).
- The English-only notice is gone from the welcome page; check whether a visitor who cannot read English is confused.


---

## Round 21: launch check (final review, in progress)

**Changed in this round (code, tests pass 329/329 on PostgreSQL 16 after the role 3, role 1, role 14 and role 11 audits and the round 21 follow-ups; 305 before):** chat area now fills the screen height (`.jrow`), so the message box no longer drops off-screen in long chats; People hides members who have not answered marital status and polygamy; a married man must say "Customary" or "Islamic" (`users.marriage_kind`) and cannot choose "one wife only" (server and screen); **voice notes are now OFF at launch** (owner's decision): no microphone, no voice step text, the server refuses them (404) unless `VOICE_NOTES=on` is set; the voice sentences were removed from the safety text and the privacy notice, so if you switch them on again put them back, add a per-chat limit (S10) and re-check the promises; sponsored dates need both people ID-Confirmed, the admin's "called" tick, run one at a time, and give a clear reason when refused; menu item "Contact us"; privacy notice says the two answers are required. People for visitors (not signed in) now shows town and work on the short card again (owner's decision, round 21); signed-in members still see them only on the open profile; bios are never in the list. Welcome line unchanged: "For single people in Tamale..." (owner's decision).

**Known gaps found in round 21, not yet fixed**
- **Members are not told to answer the two marital questions: BUILT later in round 21.** Sign-up now asks them as tap choices (marital status; "Your marriage: Customary or Islamic" for a married man; how many wives, or for a woman whether she would accept a husband with other wives; "One wife only" is greyed out for a married man). A one-line bar with an "Answer" button shows on People and Home until a member has answered, and opens the same tap choices in a box. Checked: the picker logic in a simulated page, and the server rules by tests. **Not seen in a real browser.** Profile settings still uses dropdowns (next UI fix: swap them for the same tap choices).
- **Terms say a married man must be customary or Islamic;** the site now asks, but nothing is checked and a lawyer should confirm the wording (Ordinance marriages cannot take a second wife).
- **Terms do not mention sponsored dates.**
- **Browser screens of the chat fix were not seen** (no browser could be installed in the working environment). Check on a real phone: a chat with 10 or more messages, the box and microphone stay in view.

### Round 21 audit tracker: one role at a time

Each role: read its findings in this file, open the code, mark every "fixed" as **Confirmed**, **Partly** or **Not fixed**, and check every "open" still makes sense. A new chat should continue with the first row that says **Next**, then update this table and add a section below.

| Order | Role | Audit status |
|---|---|---|
| 1 | Role 2 Security | **Done** (below) |
| 2 | Role 3 Data protection | **Done** (below) |
| 3 | Role 1 Trust and safety | **Done** (below) |
| 4 | Role 14 AI quality | **Done** (below) |
| 5 | Role 11 Reliability | **Done** (below) |
| 6 | Role 13 Testing | **Done** (below) |
| 7 | Role 6 Conversion and retention | **Done** (below) |
| 8 | Role 5 Growth | **Done** (below) |
| 9 | Role 8 Language | **Skipped by you** (round 8 stands) |
| 10 | Role 12 Performance | **Done** (Round 22, below) |
| 11 | Role 10 Accessibility | **Done** (Round 23, below) |
| 12 | Role 9 Brand | Not started |
| 13 | Role 7 UX research | Not started |
| 14 | Role 4 Product manager | Not started |
| 15 | Role 16 Operations | Not started |
| 16 | Role 17 UI and interaction (screens) | Partly (round 21 screenshots; help dialog and older Android not seen) |
| - | Role 15 Payments | Parked |

#### Audit: Role 2 Security (round 21)

| # | Claimed | Result in the code |
|---|---|---|
| S1 | Fixed: per-IP and site-wide text limits | **Confirmed.** `OTP_IP_HOURLY` (20 an hour) and `SMS_DAILY_CAP` (1500 a day) are in `routes/auth.js`. |
| S2 | Fixed: atomic code tries | **Confirmed.** One `update ... tries=tries+1 ... returning` step. |
| S3 | Fixed: pages of 30, town and work only on the open profile, visitors 30 cards | **Partly; and changed by the owner in round 21: visitors now see town and work on their 30 cards.** Town and work are removed from list replies, and visitors get short cards. But a signed-in member still receives each person's full bio, marital status and polygamy answer in the list, and can ask for up to 200 pages at 60 calls per 10 minutes (about 1,800 profiles in 10 minutes). Should fix soon: lower the page ceiling or add a daily cap per member, and send the bio only when a card is opened. |
| S4 | Open: one admin key for everything | **Still open, still right.** One `ADMIN_KEY`; it also guards ID images, the sponsor action and the paying decision. The new sponsor action raises the stakes a little. |
| S5 | Open: inline scripts allowed | **Still open, still right.** `script-src 'self' 'unsafe-inline'` in `lib/core.js`. |
| S6 | Fixed: wording ("hard, not impossible") | **Confirmed.** The `x-nd-view` header is still only a courtesy check, as the finding says. |
| S7 | Open: plain text in the database | **Still open, still right.** Photos, ID images and now voice notes are encrypted (same key); chats and bios are not. |
| S8 | Accepted: password lock nuisance | **Still right.** |
| S9 | Fixed: no recipient numbers in the SMS log | **Confirmed in production.** The log prints status only. With no Arkesel key (testing), the number and text are printed: fine for testing, but never run production without the key (the start-up warning says so). |

**New finding S10 (Medium): voice-note storage (only matters if voice notes are switched on again).** A voice note can be up to 1 MB and the only limit is 20 per 10 minutes per member, with no cap per chat, so one member could fill the database. Fix: cap voice notes per chat (for example 30) and per day.
**New finding S11 (Low):** `/api/talk/voice` accepts three audio types by the first bytes of the file; tested with random bytes and HTML (both refused). Good. Not tested: a real audio file that carries something else hidden inside it.

#### Audit: Role 3 Data protection (round 21)

Method: read every place a text is sent, the coach reading loop, the export, the nightly clean-up, the account delete and what is sent to the AI; ran the whole suite on PostgreSQL 16 (305 passed before I changed anything); put each old bug back once to see whether a test fails.

| # | Claimed | Result in the code |
|---|---|---|
| D1 | Fixed: no names in texts except the meeting text | **Confirmed.** I read all 20 places that send a text. Only `routes/talk.js` (the meeting text) has a name and a number, and only after both people have tapped "meet". Test: "no text message anywhere in this flow carried a name". Cannot be fixed by code: the text still starts "N'Daliri:" and says "You both said yes", which shows on a lock screen. |
| D2 | Fixed: the team's phone gets no names or numbers | **Confirmed.** All 8 team texts are fixed sentences ("See the admin page", or counts). Tested (`adminTexts ... See the admin page`). |
| D3 | Fixed: coach reads a chat only if both agree | **Confirmed in code, but it had NO test.** The "Tested" line in Round 1 follow-up was true when written, but no test was left in the suite: I removed the both-agree check and all 305 tests still passed. **Added 4 tests** (asking is not enough; only messages after the second agreement are read; a stranger cannot agree; withdrawing stops reading even when a note is due). With the check removed, 3 of them fail; with the time window cut back to the first agreement, 1 fails. |
| D4 | Fixed: ratings and notes in "Download my data" | **Confirmed**, tested. **Partly complete:** see D12. |
| D5 | Open (lawyer): data goes abroad | **Still open, still right.** Exact list in D5 below. |
| D6 | Fixed: reports 12 months, blocked numbers 24, log 12 | **Confirmed**, tested ("retention removes old reports, blocked numbers and logs"). Runs in the daytime hourly run. Also deleted: coach notes after 90 days, AI usage counts after 90 days, daily counters after 400 days. |
| D7 | Open (owner) | **Still open, still right.** The red admin warning for a missing `PHOTO_KEY` is in `lib/core.js`. **The "N'Daliri Breach Response Plan" that `DATA-PROTECTION.md` says exists is not in this zip**; `OPERATIONS.md` only points to rule 13 (two lines). Please confirm you have the one-page plan, or ask me to write it. |
| D8 | Open (lawyer, low): round 6 counters | **Unchanged.** |

**D5 in detail (what leaves Ghana, read from the code), for the lawyer.**
- Matching: age, man or woman, town, religion, work, whether they want children, when they hope to marry, and the whole profile text. No name, no phone number. Marital status and polygamy view are **not** sent (the database filters on them).
- The interview: first name, age, man or woman, and the answers. The profile check sends the headline and profile text each time a profile is saved. The photo check sends the photo itself. ID images and selfies are **never** sent.
- The coach interview: the answers. Coach notes on a chat: both first names and ages, the recent chat messages (text only, up to 150, first 300 characters of each, never photos or shared numbers), the asker's own coach answers and the other person's answers that they ticked as shareable.
- The privacy notice names: interview answers, profile, town, religion, work, photos, coach answers and chat reading. It does **not** say that age, man or woman, wanting children and marriage timing go in matching, that first names go in the coach notes, or that the profile text is checked by the AI each time it is saved.

**New findings in this audit**

| # | Finding | Sev | Status |
|---|---|---|---|
| D9 | **The privacy notice is out of date about visitors.** It says visitors see only first name, age, man or woman and headline. Since the owner's round 21 decision the visitor card also has **town, work, the Confirmed badge and a "new" flag** (religion, bio, marital status and polygamy are still hidden). `DATA-PROTECTION.md` said the same wrong thing. | Medium | **Fixed (option A chosen by the owner):** the notice sentence is reworded in `public/index.html`. Notice version NOT bumped: decide with the lawyer. (Options were: (A) reword the notice, for example: "Visitors who are not signed in see only your first name, age, man or woman, headline, town, work and whether you are Confirmed. Signed-in members also see your religion tag and bio." (and decide whether to bump the notice version, because this is a change of meaning), or (B) take town and work off the visitor cards again. I changed `DATA-PROTECTION.md` only, not the notice. |
| D10 | **Anyone could read every profile without signing in.** `/api/profiles?page=2, 3, ...` worked for visitors, 30 cards a page, so one person could read all public profiles (name, age, headline, town, work) at 60 pages per window. The Role 2 audit marked "visitors get 30 cards" as Confirmed; that was wrong, it only checked page 1. | High | **Fixed now:** a visitor always gets page 1 (`routes/profiles.js`). A signed-in member can still page. Test added; with the old line back it fails ("a visitor read 75 different profiles"). The "visitor browse" counter still counts only real page-1 visits. |
| D11 | **Coach notes outlive a withdrawal.** When one person stops agreeing, reading stops, but notes already written (they can quote what the other person wrote) stay with the asker for 90 days, and the notice does not say 90 days. | Low | **Lawyer / your decision:** say it in the notice, or delete a chat's notes when someone withdraws. |
| D12 | **"Download my data" leaves out some things we hold:** the reports the member sent, the result of their ID check, their plan, and the exact words of their coach interview while they still exist (up to `COACH_RAW_DAYS`, default 7). The people they showed interest in are given as a count only (right, those are other people's details). | Low | Open. Easy to add; ask. |
| D13 | **IP addresses are kept** (as the key of the rate-limit table) for about a day after each limit window; the notice does not mention them. | Low | Lawyer: one sentence in the notice. |
| D14 | **`DATA-PROTECTION.md` contradicted the code** in two places: it still said one member can switch chat reading on alone (replaced by the both-agree rule in round 1), and that visitors see only first name, age and headline. | Doc | **Fixed now** (see the file). |

**Also checked and fine:** the admin page cannot read chat messages (it only counts them); deleting an account removes the person and, through the database, their chats, interests, requests, reports, ID check and coach data (only a scrambled number is kept if the account was paused after a report); sessions last 1 day, or 90 days with "remember me", as the notice says; accounts unused for 12 months get a warning text at 11 months and are deleted a month later; voice notes are off, so there is nothing about them in the notice and no stored recordings are reachable.

**Not tested:** the real AI provider's retention setting (D5, you must check it in your Anthropic account), a real Arkesel text on a real lock screen, and the notice wording with a lawyer.

#### Audit: Role 1 Trust and safety (round 21)

Method: read the code behind each finding, ran the suite (311 then 312 tests, all on PostgreSQL 16), probed two weak spots with real requests, and put each old bug back once to see whether a test fails.

| # | Claimed | Result in the code |
|---|---|---|
| T1 | Fixed: a reported or paused person cannot delete and rejoin | **Confirmed** for deleting by the member, by the team, and by the 12-month clean-up: the scrambled number is blocked and sign-up refuses it. Tested. The report itself is still deleted with the account (the blocked number is what remains, for 24 months). |
| T2 | Fixed: pausing keeps the report text | **Confirmed.** Pausing from the member list writes the reasons to the log first; pausing from a chat report keeps the text on the chat for 12 months. Tested. |
| T3 | Fixed: 25 new interests a day | **Partly, now fixed.** Probe: with a cap of 3, taking 3 interests back let 3 more through, because the cap counted rows and taking an interest back deletes the row. So one person could like everyone, 25 at a time. Now counted in a separate 24-hour counter (`rate_hits`, key `interest:<id>`); liking someone already liked is not counted again. Test added; with the old code back it fails. |
| T4 | Fixed: number words and money disguises | **Confirmed as written** ("catches only the careless"). Probe results: caught: digits, spaced or dotted digits, "zero two four ...", "O241...", "+233 ...", "send me money", "dash me 20 cedis". **Not caught (Low, not fixed):** full-width and Arabic-Indic digits, keycap emoji digits, a number split over two messages, "m o m o me 50". Profile text: "zero two four ..." in words passes the pattern check and relies on the AI profile check. |
| T5 | Fixed: appeal route for a paused member | **Confirmed**, tested (a paused member can still sign in, write to us, and the appeal shows as paused in the admin queue). |
| T6 | Fixed: report categories and queue order | **Confirmed.** Urgent (money, rude or threatening) first, then oldest; the team phones get "URGENT report". Tested in part (text and ordering of the reports list); see T8. |
| T7 | Fixed: photo must match the selfie; new photo removes the badge | **Confirmed in code, and it had NO test** (Round 1 said so). Added a test using a small fake JPEG: approval is refused without the "same person" tick (and with it set to false), accepted with it, and a new photo removes the badge and marks the ID check `photo_changed`. With either rule removed the test fails. |

**New finding**

| # | Finding | Sev | Status |
|---|---|---|---|
| T8 | **Repeat reports are not joined up.** A report ends only the reporter's chat; the reported person stays active until the team pauses them (reports no longer pause anyone automatically, round 1). If three members each report the same person, the admin page shows three separate cards, with no "reported 3 times". Someone asking many members for money can stay visible until the first card is read (promise: 2 working days; urgent ones are texted). | Medium | **Small fix done (round 21).** Each card now shows "Also reported by N other members" when different members have undecided reports (profile and chat reports together; one member reporting twice counts once; decided reports do not count). Tested. **Not done, by your choice:** hiding a person after two reports; that stays an open option if false reports turn out to be rare. |

**Not tested:** a real photo through the real AI photo check, a real phone, how fast you actually answer reports.

#### Audit: Role 14 AI quality (round 21)

Method: read the matcher, the shortlist rules, the AI call wrapper and the admin panel; ran the suite (312, then 315 tests, all on PostgreSQL 16 with the pretend AI); probed one suspected weak spot with a test; put each old bug back once to see whether a new test fails.

| # | Claimed | Result in the code |
|---|---|---|
| A1 | Fixed: candidates are scored, not just ordered by age | **Confirmed.** Score = interest shown (5 each way) + same town (3) + age closeness (up to 3, nothing beyond 5 years apart) + newcomer (1, first 14 days). The AI sees the best 10 and 5 picked at random from the next 50. Tested (all six same-town men reached the AI with a 12-year gap). Note A10 below. |
| A2 | Fixed: AI token use is recorded | **Confirmed, with one gap closed.** Every call site names its purpose (matching, interview, coach interview, coach summary, coach notes, photo check, profile check); only counts are stored, never text (a test checks the columns). Nothing tested the **matching** purpose: a test now does. A reply is recorded only when the provider answers successfully. Limit: a reply cut off at its length limit is recorded like any other, so the panel cannot show it (see "Watch" below). |
| A3 | Fixed: the panel shows whether ratings lead to chats | **Partly, now fixed.** The panel worked out chats and meetings as a share of pairs **rated**. Strong pairs are proposed first and a person holds only one open match, so "possible" pairs wait longer for a turn and look worse for that reason alone. It now shows chats, meetings and "going well" as a share of pairs **proposed**, and the note says so. It also warns that members see the "strong" label, so part of any difference is the label and not the AI's skill. |
| A4 | Fixed: fewer AI calls (scan many, call few; wait for 3 new faces; over-cap people keep their place; clashing pairs removed first) | **Confirmed, but found a bug (A8, fixed).** The arithmetic holds: 12 daytime runs a day times 10 calls is 120 calls a day (one call also rates pairs for the candidates, so more people are covered). People over the cap keep their place at the front; people with nothing new move to the back and use no call. Tested. |
| A5 | Fixed: children and marriage timing as a hard filter | **Confirmed.** The database rule and the plain-code rule agree on every combination (tested), and only clashes where both answered are removed. The marital and polygamy rule is in the same filter; a woman cannot save "Plans polygamy" (the server turns it into "Open to it"). |
| A6 | Fixed: faith adds 0 to the score | **Confirmed**, tested both ways (`MATCH_FAITH` unset and set). |
| A7 | Closed: English only | **Confirmed.** The matching instructions carry the English and British-spelling rules; the interview ones are tested (round 8). |

**New findings**

| # | Finding | Sev | Status |
|---|---|---|---|
| A8 | **A failed AI call used up the person's turn.** The matcher marked the person as "had an AI call" before calling. If the provider was down or the reply was unusable, a person with fewer than 3 new candidates then waited **3 days** for the next try. | Medium | **Fixed.** `ai_at` is now set only after a call works. The person still goes to the back of the queue, so one bad reply cannot block everybody. Test added; with the old code back it fails. |
| A9 | **The AI could repeat the hidden answers.** The AI is given each person's "children" and "marriage timing" answers, and the notice says they are never shown on the card and are used only to avoid suggesting people who clearly want something different. Nothing stopped the AI writing "she wants children soon" in the sentence shown to the other member. | Medium (lawyer) | **Instructions fixed, wording open.** The matching instructions now say to use those two answers only to judge the rating and never to state or hint at them. Tested that the instruction is sent; I cannot test that the real AI obeys, so read some sentences yourself. **Notice wording done (round 21, your yes):** "What we keep" now says the AI service reads the children and marriage-timing answers when it rates a pair, and "AI and other services" lists them among what is compared. New sign-ups record notice version `2026-12b`; existing members keep `2026-12` and are not asked again (nothing re-prompts on a version change). **Lawyer:** please confirm the wording and whether existing members must be told. |
| A10 | **Ties go to the oldest accounts.** When scores tie (common: same town, same age band) the list is ordered by member number, so the oldest accounts are shown first to everyone, and newcomers get only +1 for 14 days. | Low | **Not fixed.** Matters once you have many members. Fix when needed: break ties at random, or by who has been offered least. |
| A11 | **The rating belongs to whoever was processed first.** A pair is rated once, as "how compatible is this candidate with PERSON". From the other side the same pair might read differently. | Low | **Not fixed.** Look at it only if the panel shows "strong" pairs where one side says "not for me" often. |
| A12 | **The data download includes the AI's check note about a pairing**, which can mention the other person. The other person's name is given only if you were introduced. | Low (lawyer) | **Not fixed.** Include in the D5 review. |

**Watch (cannot be tested without the real AI).** (1) Matching calls ask for at most 4,000 tokens out. If "tokens out" per matching call on the panel sits near that figure, replies are being cut off and every cut-off call is wasted: lower `MATCH_TOP` or raise the limit. (2) My rough guess for one matching call is about 5,000 to 6,000 tokens in and 2,000 or fewer out (16 profiles of up to 1,200 characters); at the full 120 calls a day that is about 0.7 million tokens in and 0.2 million out a day. This is an estimate, not a measurement: use the panel after a week.

**Tests:** `npm test` on PostgreSQL 16: **315 passing** (312 before; 3 new: failed call does not use up the turn, matching usage recorded and the hidden-answers instruction, panel wording). **Old bugs put back once:** ai_at set before the call (caught), hidden-answers instruction removed (caught), panel shares of rated and no warning (caught).

**Not tested:** the real AI provider (rating quality, whether it obeys the new instruction, whether replies are cut off), the admin panel in a real phone browser, real token costs.

**Changed:** `lib/matcher.js`, `public/admin.html`, `test/e2e/e2e.test.js`, this file.

#### Audit: Role 11 Reliability (round 21)

Method: read the start-up, shutdown, database, session, admin and chat-waiting code; ran the suite (315, then 324 tests, all on PostgreSQL 16); probed five weak spots with tests (database refusing, all connections busy, the chat listener being cut, a restart during a request, a web-only server); put each old bug back once.

| # | Claimed | Result in the code |
|---|---|---|
| R1 | Fixed: `/api/match` uses one query | **Confirmed**, tested (same answer as the old method on 55 chats; call count capped). |
| R2 | Fixed: admin overview bounded | **Confirmed.** Requests 100, reports 200, people only those the lists mention; tested. Phone numbers still in the reply (S4, open). |
| R3 | Fixed: 30 s query limit, 10 s wait for a connection | **Confirmed**, and now **also proved under load** (R13 below): with every connection busy, requests fail in the wait time and everything recovers afterwards. |
| R4 | Option added: `ROLE=web / worker / all` | **Partly; fixed (R14).** The web role still ran the matcher after member actions (see below). Process-role tests existed and still pass. |
| R5 | Accepted: sign-in check reads the database every request | **Still right.** See R11 for what happens when that read fails. |
| R6 | Fixed: admin log line written before the reply | **Confirmed in code** (`await audit(...)` comes before `s.send`, including for ID images). No test for the order. |
| R7 | Fixed: chat wait list leak | **Confirmed in code** (the empty set is removed). No test. |
| R8 | Fixed: odd words (`constructor`, `__proto__`) | **Confirmed**, tested for report categories and the lookup helper. |
| R9 | Open: paid database with backups, uptime monitor, health check path | **Still yours** (I cannot see Render). Still the most important item in this role. |

**New findings**

| # | Finding | Sev | Status |
|---|---|---|---|
| R10 | **A restart cut requests in the middle.** The code said it would "finish open requests", but it closed every connection the moment shutdown started. A message being sent, or an interview reply being written, during a Render restart or deploy was lost and the member saw an error. | Medium | **Fixed** (`lib/shutdown.js`). Open requests finish; idle connections close at once; waiting chat polls are answered at once; anything still open after 8 s is cut (`SHUTDOWN_GRACE_MS`). Tested with a real slow request; with the old behaviour back, two tests fail. |
| R11 | **A database hiccup made members look signed out.** When the sign-in check could not reach the database, the request carried on as if nobody were signed in, so the page answered "Please sign in first" and the start-up screen sent a signed-in member to the front page. | Medium | **Fixed.** A member with a valid cookie now gets 503 "We are having a short problem. Please try again in a minute."; the page retries three times, 2.5 s apart, before giving up. Visitors are unaffected. Tested (database refusing the check); with the old code back it fails. |
| R12 | **Live-chat connection after a database restart.** I suspected it would not come back, or would come back twice. | n/a | **Not a problem.** Probe: the listening connection was cut twice; each time exactly one new one appeared within seconds. Kept as a test. |
| R13 | **All connections busy.** I suspected requests would hang. | n/a | **Not a problem** after R3. Probe: with all 10 held, requests and `/healthz` fail with 503 within the wait time and everything works again when connections come back. Kept as a test. |
| R14 | **A web-only server still ran the matcher.** Many member actions (turning matching on, saving a profile, answering "not for me") start a matcher run one minute later in the same process, whatever `ROLE` is. So `ROLE=web` did not keep AI calls and matching off the web server. | Medium (only if you split the service) | **Fixed.** With `ROLE=web` those actions no longer start a run. **Trade-off:** in a split set-up a member's change waits for the worker's next hourly run instead of about a minute. Default `ROLE=all` unchanged. Tested. |
| R15 | **`jimp` is installed but only used by dead code** (`stamp()`, never called; the saved-copy stamp is made in the browser). | Low | **Fixed (round 21).** `jimp` and the unused `stamp()` are removed (package, lock file, `lib/photos.js`); nothing else used them. Tested. |

**Still open from before:** R9 (Render database, backups, monitor). The hourly matcher still runs inside the web server by default (right for 20 to 30 members). Statement time limit of 30 s also applies to the hourly clean-up deletes; fine now, look again at several thousand members.

**Tests:** `npm test` on PostgreSQL 16: **324 passing** (315 before; 9 new: 5 in `test/unit/reliability.test.js`, 4 database tests). **Old bugs put back once:** immediate connection cut (caught by two tests), session check ignoring a database failure (caught), web role scheduling the matcher (caught). R12 and R13 passed on the first run, so they are coverage, not fixes.

**Not tested:** Render itself (restarts, health check, backups, the worker as a second service), Node 20, a real database outage lasting minutes (the probes cut one connection or held all of them), the page's retry in a real browser (checked in the code and by a test of the page text only).

**Changed:** `lib/shutdown.js` (new), `lib/core.js`, `lib/matcher.js`, `server.js`, `public/index.html`, `.env.example`, tests, this file.

#### Audit: Role 13 Testing (round 21)

Method: ran the whole suite on PostgreSQL 16 (329 passing) and again with no database; listed all 69 routes and searched every test for a call to each (the wiring test is left out, because it only checks that a route is registered, not what it does); read what Q4 said was missing; added tests for the riskiest gaps; put five bugs back one at a time to prove the new tests can fail.

| # | Claimed | Result in the code |
|---|---|---|
| Q1 | Fixed: `npm test` runs tests, quick ones without a database | **Confirmed.** The claim said 151 tests; there are now **337** (179 quick ones that need no database, 158 that do). With no database set the 158 are skipped as groups and the 179 pass. |
| Q2 | Partly fixed: rules in `lib/`, routes still in `server.js` | **Confirmed, and finished.** The routes now live in `routes/` (10 files) and `server.js` is 62 lines. `test/unit/wiring.test.js` checks all 69 routes are still registered and that every name a part takes from the shared toolbox exists. |
| Q3 | Added: GitHub workflow runs the tests on every push | **Partly.** The file is there and runs the same command I ran (database service, `npm ci`, `npm test`, Node 20 and 22). I cannot see GitHub, so I cannot say it has ever run. I ran Node 22 only; Node 20 is untested here. |
| Q4 | Open: photos and ID checks, AI coach, plans and grants, pause, account deletion, screens in a browser | **Partly done earlier, still partly open.** Since that note, tests were added for photo upload, ID approval, admin pause, account deletion, the coach agreeing to read a chat, and the export. Still not covered: the points under Q6. |

**New findings**

| # | Finding | Sev | Status |
|---|---|---|---|
| Q5 | **Password recovery had no test.** `/api/login` is the "sign in with a code and choose a new password" route, which is how a locked-out or forgetful member gets back in. Nothing called it, nor the member's own "Pause my profile", the yearly privacy reminder or the "show my profile" switch. | High | **Fixed: 8 new tests** (the file ends with three groups). They check: a wrong code or a short password changes nothing; the right code sets the new password, and the old password and the old sign-in both stop working; a code works once; a lock-out is cleared; a number with no profile gets 404; pausing hides the member and ends open suggestions but leaves chats under way; pausing twice still restores the first settings; a flagged member cannot come back by pausing and resuming; the "show my profile" switch cannot turn on for a paused or flagged member; the privacy reminder appears after a year and clears when tapped. The routes tested need a sign-in or a code. |
| Q6 | **29 of the 69 routes are still not called by any test.** By area: coach (`/api/coach`, `notes`, `compare`, `interview`, `reset`, `share`); plans and grants (`/api/plans`, `/api/plans/request`, `/api/fees`, `/api/admin/grant`); ID and photos (`/api/idcheck`, `/api/admin/idchecks`, `/api/admin/idimage`, `/api/photo/mine`, `/api/photo/remove`, `/api/talk/photo` both ways); matching (`/api/matching`, `/api/match/next`, `/api/match/feedback`); admin (`/api/admin/note`, `/api/admin/report`, `/api/admin/request`, `/api/admin/run`); other (`/api/setup`, `/api/gender`, `/api/next`, `/api/contact`, `/api/otp/peek`). Some may be covered by tests that call the code directly instead of the route; I did not check each one. | Medium | Open. Next to cover, in this order: `/api/idcheck` and `/api/admin/idimage` (private ID images), `/api/admin/grant` and `/api/plans/request` (money and access), `/api/photo/remove`, `/api/matching` (the on/off switch for matching), `/api/match/feedback`. |
| Q7 | **The browser accessibility check is not part of `npm test` or the GitHub run.** It needs Chromium and Python and is run by hand (`bash test/a11y/run.sh`). No test opens the real page: the sign-up picker, the chat box, the pause button and the help dialog are checked only by reading code or by that hand run. | Medium | Open (by design; needs a browser in CI to change). |
| Q8 | **All end-to-end tests share one server and one database, run in order.** One group's leftovers can change another group's result, and a failure in an early group can show up later. They have passed on every run here (about 55 seconds). | Low | Accepted. Look again if a test starts failing only in the full run. |

**Tests:** `npm test` on PostgreSQL 16: **337 passing** (329 before; 8 new, all in `test/e2e/e2e.test.js`). **Old bugs put back once** (all caught by the new tests): login no longer ends old sign-ins; login no longer clears the lock; a second pause overwrites the saved settings; resume ignores the flagged mark; the public switch ignores a pause. **Not put back:** the privacy reminder test (it passed first time and I did not break it to see it fail), so treat it as coverage, not proof.

**Not tested:** the GitHub workflow itself, Node 20, a real browser, Render, the real text and AI services (all tests use pretend ones).

**Changed:** `test/e2e/e2e.test.js` and this file. No site code changed.

#### Audit: Role 6 Conversion and retention (round 21)

Method: ran the whole suite on PostgreSQL 16 (337 passing); read `lib/funnel.js`, every place a counter or a time is written (`routes/auth.js`, `routes/matches.js`, `routes/talk.js`, `routes/profiles.js`, `routes/account.js`, `lib/matcher.js`) and the panel code in `public/admin.html`; checked each claim against the tests that guard it; fixed what was wrong; put bugs back one at a time to prove the new tests can fail.

| # | Claimed | Result in the code |
|---|---|---|
| C1 | Fixed: funnel panel, men and women apart | **Confirmed**, and tested step by step. One step was added in this audit (see C9). |
| C2 | Fixed: daily counters (looked at cards, codes texted, new accounts, deleted) | **Confirmed.** Two wording limits, see C12. |
| C3 | Fixed: members who came back, and a daily reading of the site | **Confirmed**, with a limit on how exact "came back" is, see C10. The daily reading runs once a day in the daytime run and a second reading replaces the first (tested). |
| C4 | Fixed: waiting list and wait to first proposal | **Partly, now fixed.** The numbers were right for the old rules, but the page still used the rule from before round 15. See C9. |
| C5 | Fixed: time of each answer, no versus no answer | **Confirmed.** A yes and a no both stamp the member's own answer time (`routes/matches.js`); the 7-day timeout is the only writer of "no answer". |
| C6 | Fixed: first message and number swap kept after messages are deleted | **Confirmed.** Stamped once per person in `routes/talk.js`; the tests delete the messages and the stamps stay. |
| C7 | Open, by design: deleted members vanish from the figures | **Still right.** The "Left" column is the only trace. |
| C8 | Open: "seen" is only a day, no first-profile time | **Still right, and now exact.** `last_seen` moves at most once a day (opening the app) or when someone signs in. First-profile time is still overwritten when the interview is redone. |

**New findings**

| # | Finding | Sev | Status |
|---|---|---|---|
| C9 | **The admin page counted people as "ready to be matched" who could not be matched.** Since round 15 a member must answer two questions (marital status and polygamy) before matching. The matcher and the daily reading used that rule, but "Waiting for a first proposal" and the "which side is short" count still used the old one. Every member who had a profile but had not yet answered the two questions looked like someone the site was failing to match. That would send you to recruit the wrong side. | Medium | **Fixed.** One shared rule `READY` in `lib/filters.js`, used by the matcher, the funnel, the waiting list, the supply count and the daily reading. New funnel row "Ready to be matched now", so you can see how many profile-writers are stuck on the two questions. 2 new tests; put back three ways, all caught. |
| C10 | **Nothing tested that "seen" is recorded.** The come-back figures depend on `last_seen`, but the cohort test wrote that column directly. If opening the app stopped recording it, the panel would show nobody coming back and no test would fail. | Medium | **Fixed: 1 new test** (a second visit within a day does not move it; a visit after a day does; coming back clears an inactivity warning; a visitor without a sign-in changes nothing; signing in with a password counts). Put back two ways, both caught. **Accuracy:** because it moves at most once a day, "came back after a day / a week" can be off by up to one day for a member whose visits fall just either side of the line. Accepted at 20 to 200 members; a daily activity counter would remove it (C8). |
| C11 | **The 12-month unused-account clean-up had no test.** It warns after 11 months and deletes after 12 months plus 30 days since the warning, using the same `last_seen`. A mistake here deletes members who are still active. | Medium | **Fixed: 1 new test** (deleted only when unseen over 12 months and warned over 30 days ago; not deleted when warned 10 days ago, never warned, or seen two days ago with an old warning; the deletion is written to the admin log). Put back two ways, both caught. **Not tested:** the warning text itself, because it is only sent between 08:00 and 20:00 in the daytime run. |
| C12 | **Two figures mean slightly less than their names.** "Looked at cards" counts each time the cards were opened, not different people. "Codes per new member" includes codes sent to returning members who set a new password. | Low | **Accepted; wording on the admin page now says so.** |
| C13 | **The funnel stops at "going well".** It has no step for the ID check (Confirmed badge) or for sponsored dates, which are new since round 6. | Low | **Open.** Add them when the first sponsored dates are run, so there is something to count. |

**Tests:** `npm test` on PostgreSQL 16: **341 passing** (337 before; 4 new, all in `test/e2e/e2e.test.js`). Without a database the 179 quick tests pass. **Old bugs put back once** (all caught): waiting list on the old rule; supply count on the old rule; the new funnel row counting the wrong thing; coming back no longer clears the warning; every visit moves `last_seen`; the clean-up ignoring `last_seen`; the clean-up ignoring the 30-day wait. The two new "ready" tests had to be written to add and remove only their own members, because the tests in this group share one database (Q8).

**Not tested:** the panel in a real browser (only that the page's script parses; the new row and the wording change were not seen on screen), the warning text for unused accounts, Node 20, Render, the real text and AI services.

**Noticed outside this role (for the role 3 follow-up, not changed):** when a number that already has an account goes through sign-up again, `routes/auth.js` stamps the member as having accepted notice version `2026-12`, while a brand new member gets `2026-12b`. Check whether that is intended.

**Changed:** `lib/filters.js` (shared `READY`), `lib/matcher.js` and `lib/funnel.js` (use it), `public/admin.html` (new row, caption, wording), `test/e2e/e2e.test.js` and this file.


#### Audit: Role 5 Growth (round 21)

Method: ran the whole suite on PostgreSQL 16 (341 passing at the start); read `lib/filters.js` (`srcTag`, `srcList`), `routes/auth.js` (`/api/hello`, sign-up counters), `lib/funnel.js` (Growth part, short side), `public/index.html` (tagged links, invite link, invite prompts) and the page heads.

| # | Claimed | Result in the code |
|---|---|---|
| G1 | Fixed: tagged links, first visits and sign-ups counted | **Confirmed.** Only `m` and the tags in `SRC_TAGS` are kept, any other plain short word counts as `other`, anything else is ignored, so the counters cannot be flooded with made-up names (at most 31 names). `/api/hello` is limited per IP and the server trusts one proxy hop (Render), so the limit sees each visitor's own address. |
| G2 | Fixed: Invite a friend link carries the tag `m` | **Confirmed.** It uses the page's own address (`location.origin`), so it keeps working on a new domain. |
| G3 | Fixed: the short side is named | **Confirmed**, and correct after the round 21 fix in role 6: it counts only people who can actually be matched (shared `READY` rule). |
| G4 | Owner: cold start | **Still right.** Not code. |
| G5 | Decided in round 13: no gate | **Still right.** |
| G6 | Open: invite prompts only in the menu and on empty lists | **Still right.** The invite card inside a chat is about photos, not about inviting. Left for roles 7 and 9. |
| G7 | Open: the address | **Still right.** `og:url` and `og:image` are fixed to `ndaliri.onrender.com`, and `SITE_URL` in `.env.example` is read by no code. Decide on your own address first, then this is a small change. |
| G8, G9 | Closed / decided | **Still right.** |

**New finding**

| # | Finding | Sev | Status |
|---|---|---|---|
| G10 | **New members could end up invisible and unmatched without anyone noticing.** The two marriage answers (round 15) were asked on the last sign-up step, but the page saved them in a second request after the account was made, and ignored it if that failed. The server never required them. A member whose second request failed had a profile but was hidden from the People page and from matching. This is also why the short side looked smaller than it was. | High | **Fixed.** The answers now travel inside the sign-up request itself. The server checks them with the same rules as Profile settings (a woman cannot be married, a married man must say customary or Islamic and cannot say "one wife only") **before** the text code is used up, so a member can correct a mistake without asking for a new code. A returning member who sets a new password keeps the answers already saved, and one who never gave them (signed up before round 15) now gets them. |

**Members who signed up before this fix and never answered:** first handled by showing them a bar; **changed in round 22 on your instruction: they now stay visible and matchable, and the two answers are required only of new sign-ups** (see Round 22 below).

**Tests:** `npm test` on PostgreSQL 16: **348 passing** (341 before; 7 new: 3 quick ones in `test/unit/round21.test.js`, 4 in `test/e2e/e2e.test.js`). **Bugs put back once** (all caught): server stops requiring the answers, returning member's saved answers overwritten, page stops sending the answers. The test helper `signUp` now saves the answers through sign-up itself, so every other test also exercises the new path.

**Not tested:** the sign-up page in a real browser (only that the page's script parses and that it sends the answers), tagged links in WhatsApp's own browser, Node 20, Render.

**Changed:** `lib/filters.js` (`marriageAnswers`), `routes/auth.js`, `public/index.html`, `test/e2e/helpers.js`, `test/e2e/e2e.test.js`, `test/unit/round21.test.js` and this file.


---

---

## UI formats other than cards (owner's request, role 17)

Goal: less reading. The idea is that each kind of content gets the smallest form that works, and words are kept for things that need explaining. Photos stay private until both swap, so nothing here is photo-first.

| Instead of text, use | Good for on N'Daliri | Where it fits first |
|---|---|---|
| **Tap choices (segmented buttons)** | Man/Woman, marital status, polygamy view, kids, marry when | Profile settings and sign-up (replace five dropdowns) |
| **Tags / chips** | town, work, faith, "Picked for you", "Confirmed" | People cards (already partly) |
| **Status labels** | "Both interested", "Waiting for them", "ID pending", "Sponsored" | People, Chats list, admin |
| **Toggles (switches)** | Pause my profile, Show religion, matching on or off | Profile settings and menu |
| **Bottom sheets** | milestone steps, report, safety tips, "Arrange our meeting" | Chat (milestone sheet exists; move the safety and photo-swap text into sheets too) |
| **One-line bars** | the photo-swap box, "Two answers needed", the privacy notice nudge | top of chat, People, Home |
| **Progress dots or a stepper with a short label** | the 5-step chat rail ("Day 3 of 7 · 11 of 20"), the Matches progress, the ID check steps | Chat, Home, ID check |
| **One question per screen (wizard)** | sign-up details, marital questions, ID check | Sign-up, first-time questions |
| **Expand rows ("Read more")** | bio, Terms, Privacy, help answers | already used; keep the first line short |
| **Icon with a 1-word label** | Message, Pause, Share, Call | menu (14 items today; group into 3 and shorten) |
| **Inline "Why?" hint** | why a match was picked, why a question is asked | match card, settings |
| **Quick replies** | first-message openers in a new chat | chat |
| **Empty-state one-liner with one button** | no matches yet, no chats yet | Home, People, Chats |
| **Settings list rows (label on the left, value on the right)** | Profile settings after saving | Profile settings |
| **Audio first** | voice note instead of typing a long reply | chat (exists) |

Order I would build in: tap choices in sign-up and settings; one-line bars for notices; the rail label; wizard for sign-up; menu grouping. Not looked at in a real browser by this review: help and Contact us dialogs, older Android phones.

## Round 21 follow-ups (after role 11)

Done on your instructions: R15 (`jimp` and dead `stamp()` removed), T8 ("Also reported by N other members" on report cards, from `repcount` in `/api/admin/overview`), A9 (privacy notice names the two matching answers; notice version `2026-12b` for new sign-ups).

**Tests:** `npm test` on PostgreSQL 16: **329 passing** (324 before; 1 database test for the report count, 4 in `test/unit/round21.test.js`). **Put back once:** the `repcount` field, the notice sentence, the admin page wording and the `jimp` require; each made a new test fail.

**Not tested:** the admin page in a real browser (checked in the code and by a test of the page text only), Render, Node 20.

## Round 22. Earlier members stay visible; performance re-audit (role 12)

### 1. Members from before the two marriage questions stay visible and matchable

**Your decision:** the two answers (marital status, polygamy) are required of new profiles only. Anyone who signed up before they were required keeps showing in People, can be matched, and can show interest, without answering.

**How:** a new column `users.marriage_legacy`. The first time the site starts after this change, the migration sets it to true for every member who has no answer or only one, and **never again** (the migration checks whether the column already exists), so nobody who joins later is ever exempt. The single rule `READY` (`lib/filters.js`) now reads "answered, or legacy". Everything that used the old rule was moved to it: the matcher, the admin funnel and supply counts, the People list, and showing interest (both the sender and the person receiving it). Sign-up still demands both answers from everyone, including a returning legacy member who sets a new password. A legacy member who later fills in Profile settings is checked by the same rules as before. `/api/me` now includes `marriage_legacy`, so the page no longer shows them the "Two answers needed" bar.

**What it does not change:** matching treats a missing answer as "no preference" (it always did: the filter ignores blanks), so an earlier member without answers is never excluded by someone else's answer, and a married man still needs a partner open to polygamy. A legacy married man who never answered is simply not known as married. That is the cost of your decision; the Terms still require married men to say so, and reports for hiding a marriage still work.

**Tests:** 4 new in `test/e2e/e2e.test.js`: an earlier member is ready, waiting and in People while a new member with blank answers is not; the earlier member can send and receive interest while a new one cannot; `/api/me` and the page agree; the migration stamps only members with a missing answer, only once.
**Bugs put back once (all caught):** the rule ignoring the flag; the migration stamping everybody; the page ignoring the flag.

### 2. Role 12 Performance: re-audit

Same method as round 9: invented members in PostgreSQL 16 (3,000, then 20,000, about three matches each, in every state), the admin funnel timed query by query. The numbers are from my machine with invented data. They show the shape, not what Render will give you.

| # | Finding | Sev | Status |
|---|---|---|---|
| P1 to P4, P7 to P9 | Compression, caching, photo columns, the admin overview size, the matcher, start-up, the left-alone list | | **Still right.** Nothing new found by reading the code. |
| P5 | The People list ranks every visible member per request | Low now | **Still a watch item.** The rule change in part 1 adds one `or` to its filter; the plan and time are unchanged (2.4 ms either way at 20,000). |
| P6 | The funnel and retention panel | Low | **Was wrong: it had got slower.** At 3,000 members round 9 measured 0.1 s; the panel took 0.9 s, and about 1.1 s to 1.5 s at 20,000. See P10. |
| P10 (new) | **The funnel "steps" query asked the matches table ten separate questions for every member** (proposed, said yes, chat, spoke, met and so on). Each new step added in rounds 6 and 21 made it worse: members times steps times matches. It was 90 % of the panel's time. The "first proposal" query had the same shape. | Low (one person, once a week), but it grew fastest | **Fixed.** Matches are read once, folded into one row per member, and joined. Same counts (checked on invented data in every window, with and without the tracking date, old code against new). **Admin funnel, 3,000 members: 0.75 s to 0.03 s; 20,000 members: 1.2 to 1.5 s to 0.18 to 0.23 s.** |

**Tests:** `npm test` on PostgreSQL 16: **353 passing** (348 before; 4 for part 1, 1 for P10). The P10 test compares every funnel step to the old member-by-member definition (kept inside the test as the reference), on matches written from both sides, with chats before and after the tracking date. **Bugs put back once (all caught):** "said yes" ignoring which side said it, "spoke" ignoring the tracking date, feedback read from one side only.

**Not done / not tested:** the sign-up page and admin page in a real browser (checked by reading the code and by tests of their text only); Render; real data (invented data is more even than real data).

## Round 23. Accessibility re-audit (role 10)

Same method as round 10: the real site in Chromium at phone width (light and dark), axe-core on every screen, then the things axe cannot see. The round 10 browser check (`test/a11y/`) was rerun first: **its findings X1 to X9 and X11 still hold.** It needed one repair of its own: its seeded members had never answered the two marriage questions, so since round 15 the People list was empty in that check (a fault in the check, not the site). I then pointed it at what was built after round 10: the two marriage questions (sign-up box, "answer now" dialog, the bar), the invitation on an empty list, and the admin page with its funnel and growth panels, which round 10 had only looked at through axe at a glance.

| # | Finding | Sev | Status |
|---|---|---|---|
| X10 | One-minute photo viewer | Low | Open, deliberate (safety rule), unchanged. |
| X12 | **The invitation on an empty People list used a level-4 heading under the level-1 page title** (skips two levels; it came with the growth work in round 21). Screen reader users who jump by heading land in a broken outline. | Low | **Fixed:** level 2, same look. |
| X13 | **The marriage tap-choices had no name.** Each row ("Marital status", "How many wives?") is a group of buttons, but the group was announced just as "group", not by its question. | Medium | **Fixed:** each group is named by its question. |
| X14 | **The greyed-out "One wife only"** (shown to a married man) just read as "dimmed", with no reason. | Medium | **Fixed:** it now reads "One wife only (not available when you are married)"; sighted users see no change. |
| X15 | **Admin page** (one person, but she must be able to use it): (a) two funnel tables had a column heading with no text; (b) tables wider than a phone scroll sideways but the keyboard could not reach them; (c) the overview's section titles were level 3 with no level 2 above them; there was no way to jump by heading in order. | Low | **Fixed:** (a) hidden word "Group"; (b) each table area can be focused, is named by its caption, and scrolls with the arrow keys; (c) level 2. |

**Tests:** `npm test` on PostgreSQL 16: **356 passing** (353 before; 3 new quick ones in `test/unit/a11y.test.js`). The browser check went from 52 to **90 checks, all passing** (new: the invite prompt, the marriage box and dialog for a single and a married man, the bar, the admin page in both themes). **Bugs put back once (all caught, by the browser check and, where possible, a quick test):** the level-4 heading; unnamed groups; the unexplained greyed-out option; the empty table heading; the unreachable scrolling table; the level-3 headings.

**Not tested, as in round 10:** a real screen reader (TalkBack, VoiceOver), a real phone, real Windows high-contrast mode, Firefox and Safari. New this round: the **sign-up page itself** in the browser check is covered only through the same marriage-question code (the box is built by one function, used there and in the dialog), not by walking the whole sign-up flow; the admin page was checked with axe and the keyboard rules above, not by a person using it with a screen reader.

**Changed:** `public/index.html`, `public/admin.html`, `test/a11y/check.py`, `test/a11y/harness.js`, `test/unit/a11y.test.js`, this file. No server change, no database change, nothing new stored. Restart after the deploy (pages are read at start-up).

## Round 24: UI build plan and step 1 (role 17)

**Read `UI-BUILD-PLAN.md` first; it says what to build next and in what order.** The owner asked for formats other than cards, saw a clickable mock-up (`design/ui-mockup.html`, open in a browser) and asked for the work to be written down so any chat can continue step by step.

**Built (step 1): six-box code entry** for the sign-up code (`#code`) and the forgot-password code (`#scode`) in `public/index.html` (function `codeBoxes`, CSS `.codeboxes`).
- The real fields stay in the page, hidden, and always hold the joined digits, so the existing code that reads `.value` and the Enter-key rules are unchanged. No server change.
- Typing moves to the next box; Backspace deletes the digit before; paste or phone autofill of six digits fills all boxes; letters are refused. After six digits focus moves to Continue (or to the new-password field); it does NOT send by itself, because each wrong try counts.
- Each box is named "Digit 1 of 6" and so on; the group is named by the visible label "Code we texted you". Boxes are 56 px high.

**Tests:** 5 new quick tests (`test/unit/round24.test.js`), all passing; all 190 quick tests pass here. The database tests were NOT run in this round (no PostgreSQL in this workspace); the expected total is 361 (356 + 5), unconfirmed. 8 new cases were added to `test/a11y/check.py` but that script was NOT run (it needs the database). Instead the same behaviour (six boxes, typing, Backspace, autofill, letters, Enter, size at 360 px) was checked by hand in real Chromium on the page with the network blocked: 13 of 13 passed. Axe was run afterwards on the boxes and the sheet in Chromium (light and dark): no violations.

**Not seen:** a real phone, SMS autofill from a real text (it depends on the phone and keyboard), a screen reader, Firefox or Safari. Wrong-code behaviour: the boxes keep the old digits and the next focus selects the digit, so a retry means typing over; consider clearing them after a wrong code if testers find it slow.

**Next:** step 2 in `UI-BUILD-PLAN.md` (meeting planner and the pre-meeting safety sheet). Read how "Let's meet" works in `routes/` and `lib/` before changing it.

**Built (step 2a): "Before you meet" sheet.** Pressing "Let's meet" in a chat now opens a sheet with three ticks (busy public place in daytime; told a family member or friend; own way there and back). "Ask to meet" stays off until all three are ticked. It replaces the browser's confirm box (`askSafe` and `<dialog id="safe">` in `public/index.html`). No server change; the lines follow the Safety note in the notices and avoid the banned word "safe". Checked by script in Chromium at 360 px (16 of 16: opens, named, off until three ticks, Esc, Not yet, focus returns, nothing sent when closed, at the bottom of the screen) and with axe in light and dark (no violations). Seen in a real chat: NO (the chat needs the database). 4 new quick tests, 194 quick tests pass; the database tests and the full browser check were not run (no PostgreSQL here); 4 more cases were added to `test/a11y/check.py` and not run.

**Found, and why step 2b is on hold:** the mock-up showed a place, day and time planner, but the site has no such thing. Today both people say yes and the server texts each the other's number and ONE fixed place (`MEET_PLACE`, default Jubilee Park). A planner is a new feature with database and text changes, so it needs the owner's answers listed in `UI-BUILD-PLAN.md` (step 2b) first.

**Next:** step 3 (Today screen, proposal countdown, five-step bar on each chat row).

## Round 25: UI step 3, Today screen, proposal countdown, five-step bar on chat rows (role 17)

**Built** (details and decisions in `UI-BUILD-PLAN.md`, step 3): the tab at `#match` is now called **Today**; a proposal shows a live "N days left to answer" chip (the fixed "7 days" sentences are gone); when no proposal is waiting, the chat where it is the member's turn becomes one "Name wrote to you / Reply to Name" card; every row in Chats shows "Your turn", "Waiting for Name" or "Say hello", a five-segment bar and "N of 5 steps done. Next: ...", using the same milestones as the chat screen.

**Server change (small, read-only):** `GET /api/match` now also returns `gate` (days and messages needed), `daysLeft` on a proposal, `preview.med` (last line is from the team, not a person), and per chat `sent`, `got`, `days`, `open`. All come from data that already existed (no new columns, no new texts). The counts are two more sub-selects in the one query, on the existing `messages(match_id,id)` index; the "3 database calls however many chats" test still passes. Speed with thousands of chats was NOT measured.

**Tests:** 381 tests (204 quick, 177 database), all passing on PostgreSQL 16 (this workspace had no database in round 24; I installed one this time). 16 new: 10 quick ones in `test/unit/round25.test.js` (and one old wording test in `ux.test.js` changed on purpose: it used to require the fixed "7 days" text), 6 database tests in `test/e2e/e2e.test.js` (countdown from the real start time checked at 7, 5, 6.5, 6.96 and 8 days, counts exclude shared numbers and photos, "open" equals the chat screen's rule, same numbers on both screens); the old per-chat reference loop in the reliability test now computes the new fields the slow way, which cross-checks the SQL on 55 chats. I put two bugs back once (floor instead of ceil; shared numbers counted as chatting): the tests caught both. Browser check `bash test/a11y/run.sh`: **169 passed, 0 failed** in Chromium at 360 px, light and dark (was 102 passed, 1 failed at the start of this round), with axe on Today (proposal, waiting, reply card, chat card with "Your turn") and on the Chats list. A new seeded chat in `harness.js` (8 days, 20 messages each) covers "All 5 steps done".

**Found on the way:** (1) the round 24 axe check on the "Before you meet" sheet failed this time: a timing slip in the check (the button fades from half to full opacity in 0.2 s and axe measured it half-faded). The button is fine at rest; the check now waits for the fade. (2) The four extra round 24 browser cases ran for the first time and pass. (3) In the real code "Home" is People; Today lives where Matches was.

**Not seen:** a real phone, TalkBack or VoiceOver, Firefox or Safari, real members' data. How the new Chats rows read aloud (button name = name, time, last message, chip, steps) was checked as text, not heard. Whether members understand "N of 5 steps done. Next: Taking time" needs real people (add to `UX-TEST.md` when it is next run). Selecting one "next action" is a rule in code, not tested with users.

**Next:** step 4 (toast with Undo, skeleton loaders, "sending..." on buttons). Before starting it, read how `button()` and `answer()` work in `loadMatch`: the Undo for proposal answers must not delay the server call for a "No" (the other person is texted).

## Round 26: UI step 4, toast with Undo, held proposal answers, "Sending..." buttons, loaders (role 17)

**Built** (design and the reasons in `UI-BUILD-PLAN.md`, step 4). The key point: answering a proposal texts the other person at once and cannot be reversed, so the answer is held in the browser for 6 seconds with Undo and only then sent (sent immediately if the member leaves, hides the app or closes the page). Interested is sent at once with an Undo toast, except when both are interested (chat opens, other person texted): then the toast offers "Open chat". Buttons that send say "Sending..." and cannot be pressed twice. The placeholder boxes in People had no style (invisible); they are styled now, and Today and Chats show placeholders on first load.

**Server:** not changed. All of this is in `public/index.html`.

**Tests:** 389 tests (212 quick, 177 database), all passing on PostgreSQL 16. 8 new quick ones in `test/unit/round26.test.js`. I broke three rules one at a time (the hold time, the send on page close, Undo on a mutual interest) and the tests failed each time, then passed again. Browser check (`test/a11y`, Chromium at 360 px, light and dark): **232 checks pass** (169 before). The 63 new ones cover a held yes and no (nothing reaches the server inside the window, exactly one call after it), Undo in the card and in the toast, leaving the screen sends at once, the toast (44 px button, inside the screen, above the tab bar, live-region text, axe), Interested with "Sending...", Undo and the mutual case, the loaders, and reduced motion. The server answers are faked in those checks so the shared test data stays as it was.

**Found on the way:** (1) my first version never sent a held answer, because it paused while focus was on Undo and focus moves there by itself; a browser check caught it and the rule is gone. (2) The toast first covered the bottom tab bar (axe `target-size` on the Me tab); it is now placed from the tab bar's measured position. (3) The three grey boxes in People had no CSS at all.

**Not seen:** a real phone, TalkBack or VoiceOver (how the toast announcement sounds was checked as text only), Firefox or Safari, real network delay. The 6 second window is a guess: add it to `UX-TEST.md`. The toast sits over the lower part of the screen for a few seconds (it can cover the card just pressed).

**Next:** step 5 (People upgrades). Open question for the owner: is 6 seconds right for Undo? A longer window helps slow thumbs but delays the other person's text.

## Round 27: UI step 5, People upgrades (role 17)

**Built** (design in `UI-BUILD-PLAN.md`, step 5): sticky filter bar (Same faith, New, Filters), a Filters sheet with age sliders, faith and marital chips and a live "Show N people", fit chips on cards ("Same faith as you", "Age within 3 years of yours"), and an open profile that is a labelled fact list with a private-photo note.

**Server:** not changed. **Privacy:** town and work are still off the list cards (round 21 rule); filters send nothing; the children and marriage-timing answers are never shown. The plan's "town and work on the fit strip" was not done for that reason: owner decision, see the plan.

**Tests:** 397 (220 quick, 177 database), all passing on PostgreSQL 16. 8 new quick ones in `test/unit/round27.test.js`; I broke the age limit, the slider-crossing guard, a negative fit chip and a children line on the profile one at a time and the tests failed each time. Browser check (Chromium at 360 px, light and dark): **290 pass** (232 before). The 58 new ones cover the bar (sticky, under the header, 44 px chips), the sheet (labels, live count, sliders cannot cross, faith chip, Esc applies, empty result, Clear), New and Same faith chips, fit chips, the fact list, the photo note, no town or work on cards, and axe on the sheet, a filtered list, an empty result and the profile.

**Found on the way:** the `.member` class forces `display:inline-block` and would have overridden the bar's `hidden`, so the bar does not use it (a test guards this).

**Weak spots:** counts and filters work on the loaded pages only (stated in the sheet). The "Same faith" test is weak when the test member has no faith set. Not seen on a real phone, with TalkBack or VoiceOver, Firefox or Safari. Whether members find the fit chips useful or pushy needs real people (`UX-TEST.md`).

**Next:** step 6.

## Round 28: UI step 6, admin page (role 17)

**Built** (design in `UI-BUILD-PLAN.md`, step 6): the one number first, as a large figure with a 30-day line; the funnel as horizontal bars with the biggest drop marked (the table kept inside a details); reports as Urgent / Waiting / Decided lately; tables stacked on a phone.

**Server:** one new read-only route, `GET /api/admin/hero` (admin key; counts and days only, no names or numbers), and `heroReport()` in `lib/funnel.js`. Nothing else changed.

**Tests:** 405 (226 quick, 179 database), all passing on PostgreSQL 16. 6 new quick ones in `test/unit/round28.test.js` (I broke four rules one at a time and the tests failed each time); 2 new database tests (admin only, counts only, the figure and the line against matches I insert with known dates, and the figure equals the 30-day funnel). One older test (`a11y.test.js`, "headings start at level 2") was narrowed on purpose: the only level-3 headings allowed are the Urgent and Waiting groups directly under the Reports heading. Browser check (Chromium, light and dark at 375 px and light at 900 px): **333 pass** (290 before). The 43 new ones cover the one number and its line, the bars and the single marked drop, the details with the table, report order, Decided lately, stacked rows with every value labelled, no sideways scroll, real tables on a wide screen, and axe with everything open. The overview is faked in these checks to add two reports and a decided one, so the shared test data stays as it was.

**Found on the way:** (1) the pink Urgent heading and the biggest-drop bar were too dim in dark mode (axe `color-contrast`); they now use a lighter pink in dark. (2) the "Biggest drop" tag inherited a grey text colour from my own selector. (3) The first stacked-table version squeezed the caption into a narrow column and pushed each number and its percentage to opposite edges; fixed after looking at screenshots.

**Weak spots:** with few members the bars are a rough guide (the page already says so below 20 members). "Biggest drop" ignores steps with fewer than 5 people before them, so on a small trial it may name an early step while a later one is worse. Decided lately only knows the last 40 logged actions. Not seen on a real phone or in Firefox or Safari.

**Next:** step 7 (the "You both said yes" celebration screen and the profile completeness ring).


## Round 29: owner decisions (chat heads, welcome steps, no minimum days, compact Today rows) (role 17)
Written first into `UI-BUILD-PLAN.md` ("Owner decisions, round 29", R29-a to R29-d) so later chats follow them.
- **R29-a Chat heads.** Bottom-right dock, one head per chat stacked vertically (newest message on top), tap to open a small panel beside the heads (up to three side by side on a wide screen, one on a phone). New message on a closed chat: count on the head, a pop with the first words, a screen-reader announcement, count in the title for a background tab. "Hide chat heads" shrinks it to one bubble and is remembered. Same `chatView` code as the full-screen chat (option `dock`). Drafts survive minimise. Refresh every 10 s reads the same `/api/match` list the Chats tab reads; no new message data.
- **R29-b Welcome steps.** One compact row of three short labels; the privacy line stays.
- **R29-c No minimum days.** `CHAT_GATE_DAYS` defaults to 0; the journey has four steps ("Taking time" appears only if days are set above 0). 20 messages each still opens numbers and "Let's meet". The 7 days a proposal stays open is unchanged.
- **R29-d Today.** After Yes/No and after both said yes, the card is a compact row with one action ("Open chat" opens a panel) and a "Browse people" link. The meeting-arranged state is unchanged.
- Found while testing: a long chat log could not be scrolled by keyboard (now focusable); two open chats could have saved each other's photo (the photo viewer now follows the chat the member pressed).
- **Checked:** 417 of 417 unit and database tests; 511 of 511 browser checks (Chromium, light and dark at 375 px, light at 900 px, axe included). Broke four rules one at a time (days back to 7, five steps back, photo viewer mix-up, both-yes back to a big card) and the tests failed each time.
- **Not checked:** a real phone keyboard (the dock lifts with `visualViewport`, tested only by resizing), Firefox, Safari, long names in heads, more than five chats (the "+N" link is only unit-tested).
- **Follow-ups:** a lighter endpoint for the 10 s refresh if members grow; step 7's "both said yes" moment must stay compact (R29-d).

- **Round 29 follow-up:** "Browse people" on Today now shows only once the profile is written (idea taken from the other chat's step 10 zip).


## Round 30: UI step 7, completeness ring and the "both said yes" moment (role 17)
- **Ring (Me screen):** seven items of equal weight (bio, marital and polygamy answers, photo, faith, town, work, hopes for children and marriage). The ring and the words show the percentage; the list shows only what is missing, and each button opens the right field. It reads only what `/api/me` already returned; no new data and no server change.
- **"You both said yes":** kept compact as the owner asked (R29-d). Once per match on this device: a toast "You and Name both said yes." with Open chat (opens the small panel), and a small pop on the Today row (off under reduced motion). If the browser blocks storage it does not repeat.
- **Checked:** unit and database tests, and 546 browser checks (Chromium, light and dark at 375 px, axe included).
- **Not checked:** a real phone; whether the toast is enough for the big moment (see `UX-TEST.md`); "once per match" is per device, so a second device shows it again.

## Round 31: welcome page is about the site (R31-a, R31-b)
- Removed the two welcome lines the owner disliked. Added an "About N'Daliri" block (who it is for, in two sentences) and one "Browse profiles" button.
- Visitors now have a separate People page at `#people` (menu "People", `/profiles.html` and the Browse button lead there). The welcome no longer slides away after three seconds. No profiles are loaded on the welcome page. Same data as before: the server and `/api/profiles` are unchanged.
- Tests: new `test/unit/round31.test.js`; three older tests that guarded the removed lines were updated (`copy.test.js`, `ux.test.js`, `round29.test.js`) and `test/a11y/check.py` line for the old privacy line.
- Checked: all 249 unit tests that run without a database pass. NOT run in this round: the database tests and the browser checks (no Postgres here). Run `test/a11y/run.sh` before sending this out.

## Round 31, step 3 (R31-c): chat dock rework
- Phone chat is full screen with a solid background; `#dock` heads hide while it is open; `main`, header and tab bar are inert.
- Heads strip under the title bar switches chats. Size follows `visualViewport` (`--vvh`, `--vvt`); `html.kbopen` removes the home-bar gap while the keyboard is up.
- One history step is pushed while a phone chat is open so Back closes it.
- Not checked: a real phone (iOS Safari and Android Chrome keyboard behaviour), the browser checks (no Postgres here).

## Round 31, step 4 (R31-d): activity numbers on Today - REMOVED in round 35 at the owner's request (strip, endpoint `/api/pulse` and `lib/pulse.js` deleted).

## Round 31, step 8 part 1, and the welcome spacing
- Welcome: fills the screen (`--hdrh` measured from the header); steps, About, Browse profiles and Sign in spread down the page.
- Menu: three groups; Delete my account moved to the end, above Sign out.
- Profile dropdowns: tap choices mirroring the hidden `<select>` (`value` setter redraws them); the Me checklist buttons focus the first choice.
- Help/Contact/Report dialogs: phone bottom sheets; interview answer box sticks above the keyboard.
- Not checked: a real phone, the browser/accessibility checks (no Postgres here). Not done: match screen review.

## Round 35: accessibility review of the whole site (axe-core in Chromium, 375px phone, light and dark, plus desktop)
Scanned: welcome, People (visitor and member), sign-in, sign-up, Today (with and without a proposal), Chats, full-screen chat, phone chat-head chat, Me with settings, menu, Help/Contact, interview, photo step, every dialog, and the four other pages. Keyboard, 320px width, 200% text, forced colours.
Found and fixed:
- Chat heads: the label "Chat with Fati" did not contain the visible letter (WCAG 2.5.3). The name is now real hidden text inside the head.
- Journey rail in a chat had no name until the journey loaded: hidden until named.
- Phone chat-head chat: focus was left on the page behind it, so Escape did nothing. Focus now goes into the chat.
- Me at 320px scrolled sideways: the hidden dropdowns behind the tap choices were 320px wide. Now 1px.
- Photo step heading jumped from level 1 to 3: now level 2. Photo viewer had no default name.
Result: 0 axe violations on every screen above; no sideways scroll at 320px or 200% text; menu and phone chat close with Escape and return focus.
Not covered: a screen reader on a real phone (VoiceOver, TalkBack), the real server (no Postgres here), and the existing `test/a11y/run.sh`. Run both. The new no-database scan is `bash test/a11y/quick/run.sh`.

## Round 36: the menu groups open when tapped
- The three menu groups (Explore, Matching and help, Account and safety) are buttons (`aria-expanded`, `aria-controls`); their items sit in a hidden group until tapped. The menu starts with all groups closed every time it opens. Sign out stays visible at the bottom.
- Fixed a mistake from round 34: the last group was members-only, so visitors lost Privacy, Safety and Terms. It is now shown to everyone (its member-only items stay member-only).
- Checked in Chromium (visitor and member): open/close, keyboard Enter, reopens closed, Contact us still opens from inside a group, axe 0 violations.

## Round 37: match screen review (Today) and welcome fit
Looked at every Today state in Chromium on a 375px phone (no match yet, proposal, you said yes, both said yes, meeting and check-in), light mode, with a chat waiting.
Fixed:
- The browser's own "are you sure?" pop-ups (8 of them: new match, end match, end chat, block, share number, pause profile, remove photo, save a copy) are now one in-page dialog (`ask()` and `#ask`), a bottom sheet on phones. Cancel has focus first; Escape cancels.
- The floating chat heads covered the right edge of the Yes / No buttons: answer buttons now keep a 58px gutter while a chat head is showing (phone only).
- After you said yes the button read "No thanks"; it now reads "Change my mind".
- "Browse people" on Today is now "Browse profiles", as everywhere else.
- Welcome: shorter picture, smaller headline, tighter steps and About so About, Browse profiles and Sign in fit the first screen (checked at 667, 740 and 812px high; about 9px of scroll on the smallest).
Noted, not changed (owner's call): the safety line above the progress bar takes three lines on every visit; the "account paused" text on Today contains a personal email address written in the code (better to use "Contact us" or a setting).
Not checked: a real phone; dark mode of the new dialog; the real server.

## Round 39: step 2b decided, welcome spacing redone
- Step 2b (meeting planner): owner chose the recommendation. One fixed public place, day and time agreed in the chat. Nothing built, nothing stored.
- Welcome: one even column. The same gap (`--wg`, grows with the screen height) sits between the headline, steps, About and the buttons; free space is shared evenly; the picture grows with the screen; About no longer carries 48px of padding above and below; visitors no longer get the tab-bar space under the page. Fits without scrolling at 667, 740 and 812px high.

## Round 40: interview wording review
Read every line a member sees from sign-up to the finished profile (code step, "Nearly there" form, photo step, the interview, the AI's instructions, error lines). The wording was already plain English and short, so little changed:
- "Write my profile now" is now "Finish and write my profile" (it is on the screen from the first question, so it should say it ends the interview).
- The interviewer's instructions now ask it to keep each question to about 20 words and, after the first message, to start with a few kind words about the last answer before the next question (so it feels like a conversation, not a form). Not tested with the live AI: please read a real interview and tell me if the tone is right.
- The coach screen (`public/coach.js`) still used the browser's own pop-ups (confirm and alert): now the in-page `ask()` dialog and the toast.
- Found a mistake of mine from round 31: the script that measures the header height was written inside the coach.js script tag, so it never ran (the welcome only worked because 64px is the default). It now has its own tag and runs (header measured at 61px).
- Left as they are: the staff page (`admin.html`) still uses browser pop-ups; it is for your team only.
- Not changed, for you to judge: "Age (22 to 45)" shows the limits in the label; the line "Members see your answers on your card" appears before the two quick questions.

## Rounds 31 to 40: which role did what (added at the owner's request)
All work was done by one assistant working through these roles; none is a full re-audit except where stated.
| Work | Role |
|---|---|
| Welcome page layout and spacing, chat dock rework (phone full screen, heads strip, keyboard, Back button), menu in 3 collapsible groups, Profile tap choices, match screen review, Help and Contact dialogs, in-page "are you sure?" dialog | UI and interaction designer (17) |
| Accessibility review of the whole site (axe in Chromium, keyboard, 320px, 200% text, forced colours); six fixes | Accessibility specialist (10): a real re-audit |
| Welcome, interview and button wording | Brand and copywriter (9) |
| Interviewer instructions (short questions, react to the last answer) | AI and prompt engineer (14) |
| Unit tests; pretend-server browser checks in `test/a11y/quick/` | QA and test engineer (13) |
| Meeting planner decision (not built), removal of the Today activity numbers, profile views left undecided | Product manager (4) |
| Small counts shown as "a few" (while the strip existed); no profile views because none are recorded | Data protection officer (3): a check only |
| Delete my account moved away from the safety links; Privacy, Safety and Terms kept visible to visitors | Trust and safety lead (1): light |
Not touched in these rounds: 2 security, 5 growth, 6 conversion, 7 UX research (needs real users, `UX-TEST.md`), 8 language, 11 backend, 12 performance, 15 payments, 16 operations.


---

## Round 41. Independent full review (20 December 2026)

**How it was done.** A real PostgreSQL 16 was installed in the sandbox (the earlier note that none could run was wrong), so `npm test` ran in full: **448 passed before, 454 after** (unit tests without a database: 268 before, 274 after). The real site was then run on that database and driven in a real browser (Chromium via Playwright), as a signed-in member, a visitor and a paused member, at 375 and 320 px. New: `test/a11y/live/` (`bash test/a11y/live/run.sh`, 31 checks, needs Postgres with a superuser `nd`/`nd` and Playwright for Python) and `claims1.py` to `claims5.py` there, which test earlier "Fixed" claims against the running site. Break-on-purpose: the first-chat bug was put back and two checks failed (32 px wide), then passed again.

### What was wrong and is now fixed
| # | Finding | Sev | Fixed |
|---|---|---|---|
| N1 | **The first screen of every new chat was broken.** The "Start with a question" box (three opening questions) was placed inside the two-column journey grid and squeezed into a 32 px strip at the right edge, unreadable. Found only because the real server sends real data; the earlier browser scans use pretend answers that never contain a new chat. | High | Yes: `jr.after(op)` in `public/index.html`. Browser check added. |
| N2 | **Chat did not stop web links** (`t.me/..`, `bit.ly/..`, `www..`, `kofi.com`), the usual way to move someone off the site. | High | Yes: `WEBLINK` in `lib/filters.js`. App names ("WhatsApp") and @handles are left alone on purpose. |
| N3 | Phone number hidden as digits mixed with number words ("0two4 1two3 4five67") passed. | Medium | Yes (`numberish` now reads words next to digits; "someone", "phone" untouched). |
| N4 | Money asks in "GHC" spelling ("help me with 200 ghc") and "can you pay my bills" passed. | Medium | Yes. |
| N5 | **Your personal Gmail was written into the "account paused" message.** | Medium | Yes: now says to use "Contact us" (proved to work for a paused member). The privacy notice (line 627) still has it: your decision, D below. |

### Found, not changed (needs you, or is bigger)
| # | Finding | Sev |
|---|---|---|
| N6 | **A visitor with no account sees first name, age, town and work for the 30 newest members**; a signed-in member's list shows less (town and work only on the open profile). The privacy notice says this, so it is disclosed, but it undoes the round 1 scraping fix (S3) and is more than members get. | Medium (your decision) |
| N7 | **The English-only sentence (L5) was lost** when the welcome page was rewritten in round 31 (the element `enonly` is still there, with other words). Visitors learn it is English only at the interview. | Medium (wording is yours) |
| N8 | **The welcome states "N'Daliri means my soulmate in Dagbani" as fact.** B6 (ask a Dagbani speaker) was never closed. | Medium (yours) |
| N9 | **"Never screenshot or share profiles or chats" is a request, not a protection.** Nothing in the code can enforce it on the web (no watermark, no block). It is true as a rule members agree to; do not describe it as something the site does. Photos are shown for one minute only and only to the app. | Low (wording) |
| N10 | `admin.html` still uses browser pop-ups (lines 214, 280, 312, 354); one shared admin key sees every phone number (S4); inline scripts allowed (S5). Unchanged, as before. | Low / Medium |
| N11 | **Registration with the Data Protection Commission (D7) is more urgent than this board says.** Act 843 sections 27, 53 and 56: processing personal data without registering is an offence; the Commission announced an enforcement drive for 2026 and reported spot checks in October 2026; registration is renewed every two years. One news report puts the small-controller fee at GH¢156 (not confirmed on the Commission's own site). A draft Data Protection Bill (2025) that would replace Act 843 had not passed as at July 2026 (one source). | High (yours) |
| N12 | **SMS sender name.** One source (Twilio) says MTN blocks unregistered sender names from 8 July 2026; Arkesel says the regulator does not require sender-name registration. The sources disagree. Ask Arkesel in writing that your sender name is registered on MTN, and test a code to an MTN number. Sunday and 8-to-7 rules apply to promotional texts; sign-in codes are not promotional, but this was not checked in the code. | Medium (yours) |
| N13 | "Arrange our meeting" in the chat menu promises that the team "can be there". That is an operations promise (role 16) to confirm you can keep. | Low |
| N14 | A harmless 404 (`/api/photo/mine`) shows for a member with no photo; if the AI is down nobody can save a profile (it refuses safely). | Low |
| N15 | Findings are not traceable to tests by ID; the scans that passed "0 problems" used pretend server data (Q7 admitted the gap, but the UI rounds relied on them). | Medium |

### Independent verdicts (what was checked, how many)
| # | Role | Verdict | Checked (live unless said) |
|---|---|---|---|
| 1 | Trust and safety | Mostly sound | T1, T5, block, pause, chat privacy, filters probed (5+). Gaps: N2, N3, N4. |
| 2 | Security | Sound | S1, S2, S3, headers, cookie flags, cross-site POST, sign-out, 401s (8+). S4, S5 still open. |
| 3 | Data protection | Mostly sound | D4 export (1 live); D7 more urgent (N11); N6. Fewer than 5 checked. |
| 14 | AI / prompts | Mostly sound | A2, A5, interviewer instructions read; no AI key here, so answer quality not tested. |
| 11 | Backend / SRE | Sound | R2, R11, R13 and recovery in a real database outage. |
| 13 | QA | Mostly sound | Counts true and higher than the board; browser tests too weak (N1, N15). |
| 6 | Conversion | Sound | C1, C2 live. |
| 5 | Growth | Mostly sound | G2 live; rest is the owner's plan. Lightly checked. |
| 8 | Language | Mostly sound | L5 lost (N7); L2/L3 probed. L8 open. |
| 12 | Performance | Sound | P1 (45 KB vs 183 KB), P2 (304). |
| 10 | Accessibility | Mostly sound | X1, X2, X3, X13, 320 px on real data (5). Scans used pretend data. |
| 9 | Brand | Mostly sound | B2, B3, B9, B11, B15 (5). B6 now published as fact (N8). |
| 7 | UX | Mostly sound | U2, U5 (broken since a later round, N1), U3. Real users still needed. |
| 4 | Product | Sound | Little to verify by running; decisions are yours. |
| 16 | Operations | Mostly sound | O12, O2 (2). Lightly checked. |
| 17 | UI design | Weak on proof | Rounds 31 to 40: menu groups, confirm box, Escape, tap choices, no pop-ups, paused member all passed live; but the new-chat screen was broken and nothing could have shown it. |
| 15 | Payments | Not started | Before payments return: register with the Commission (N11), a mobile-money provider contract, refund and price wording in the Terms, a lawyer's read of the Terms. |

### Not checked
Real SMS and real AI answers (no keys); real phones and in-app browsers (WhatsApp, Facebook); Hausa/Twi text; the Render settings (R9); the Data Protection Commission and Arkesel accounts; most "Fixed" claims in roles 3, 4, 5, 7, 14, 16 were sampled by fewer than 5 checks.
