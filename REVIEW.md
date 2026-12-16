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

**6. Analytics.** Nothing is measured, but your tables already hold the funnel (sign-up, profile written, photo, interest, chat, numbers swapped, feedback). One admin page can show it with no tracking code.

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
| A4 | **Throughput:** about 10 AI calls an hour in the daytime is about 120 people a day, so with 1,000 members one full round takes over a week. | Medium | Open, and a cost decision. `MATCH_CALLS` raises the cap; use the new cost panel to decide. A cheaper first step: score and shortlist in code, and only call the AI for people with new candidates. |
| A5 | **Children and marriage timeline** are not stored as fields, only inside free-text bios, so they cannot be used in the shortlist. | Medium | Open: add two optional profile questions (want children: yes / no / open; ready to marry: this year / 1-2 years / later), then use them as a hard filter. |
| A6 | Faith is used as a small scoring nudge only when both members entered it. It is special data. | Low | **Lawyer:** confirm, or set the nudge to 0. |
| A7 | **English only** by design (differs from the earlier Hausa-capable version). | Low | Open, later round (Language). |

**Tested** with a mock AI server and real PostgreSQL: batch size, same-town inclusion, pairings saved, usage recorded, admin numbers. Not tested with the real AI provider.

