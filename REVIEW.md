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
| S3 | **Profile scraping.** Any signed-in account got up to 500 full bios (town, work, religion) per call with no limit, and visitors got 500 cards. A SIM costs little, so the sign-up wall is a weak barrier. | High | **Partly fixed:** rate limit, 60 cards for visitors. **Still open:** paginate to about 30 per page and show work and town only on the open profile. |
| S4 | **One admin key does everything**, including opening Ghana Card images, and the overview returns every member's phone number in one reply. Lock-out is per IP only. | High | **Open (design change):** one key per admin, a separate key for ID checks, overview paged like the people list. |
| S5 | **Scripts allowed inline** in the security policy (`unsafe-inline`). Fine today because the code is careful, but one future slip becomes exploitable. | Medium | Open: move scripts to files, use a nonce. |
| S6 | **Photo header check** (`x-nd-view`) is not a security control; anyone can add a header. The real protection is mutual consent plus the one-minute window. Screenshots cannot be stopped by any website. | Medium | Be honest in the safety wording: "we make it hard", not "impossible". |
| S7 | Chats, bios and reports sit in plain text in the database; only photos and ID images are encrypted. Whoever gets into your Render account gets everything. | Medium | Open: Render two-step sign-in, fewest possible people, no database downloads. |
| S8 | Anyone can lock a member's password for 15 minutes by entering 5 wrong passwords. The code route still works, so it is a nuisance only. | Low | Accepted. |
| S9 | The SMS log held recipient numbers from Arkesel replies. | Low | **Fixed.** |

## Role 3. Data protection officer (Act 843)

I am not your lawyer; these are the points I would put in front of one.

| # | Finding | Sev | Status |
|---|---|---|---|
| D1 | **Your own code says "texts have no names", but they do.** "X sent you their photo", "Say hello to X", and the meeting text carries a name and a full phone number. SMS shows on lock screens and shared phones. | High | **Decision for you:** keep the meeting text (that is the consented purpose) but remove first names from every other text, or change the document. I have not changed wording without you. |
| D2 | **Admin phone receives names and numbers of couples by SMS.** The admin page already has them. | Medium | Recommend: "Couple agreed to meet, see the admin page" only. |
| D3 | **Chat reading by one person without the other's agreement** (Premium coach). | High | **Lawyer.** Safer design: both must agree, or the coach never sees the other person's words. |
| D4 | **AI-written judgements about people are never shown to them.** Match ratings and "check" notes are stored, but "Download my data" leaves them out. | Medium | Add them to the export, or delete them after use. **Lawyer** on which. |
| D5 | **Special data goes abroad.** Religion, age, gender and profile text go to the AI provider; the coach interview holds values and dealbreakers. | Medium | **Lawyer:** consent wording and transfer. Check the provider's data-retention setting. |
| D6 | Reports and blocked-number hashes are kept with no stated period. | Low | Write a retention period into the notice. |
| D7 | Still needs you, not code: register with the Data Protection Commission, name the responsible person, fill in and print the breach plan, set `PHOTO_KEY` and back it up. | High | Open. |

## Role 1. Trust and safety lead

| # | Finding | Sev | Status |
|---|---|---|---|
| T1 | **A reported person could delete their account**, wiping the report and the evidence, and then sign up again. | High | **Fixed:** deleting while a report is pending (or while paused) blocks the number. Admin delete of a paused member keeps the block too. |
| T2 | **Pausing a member deleted the report text.** | Medium | **Fixed:** the reasons are written to the admin log first. |
| T3 | **Interest blasting.** Up to 60 interests per 10 minutes, no daily limit: the shape of harassment and of scraping. | High | **Fixed:** 25 new interests a day (`INTEREST_DAILY`). |
| T4 | **Phone numbers could be hidden in chat** as words ("zero two four ...") and "mo-mo" or "m0mo" got past the money filter. | Medium | **Fixed** and tested. Filters only catch the careless; the real defences are the Confirmed badge, fast reports and pausing. |
| T5 | **No appeal route** for a paused member anywhere in the code or documents. | Medium | Open: add a "Contact us about my account" form and a stated reply time. |
| T6 | Reports are free text, with one SMS to one phone. No categories, no queue age, no priority for "asked for money" or "threatened me". | Medium | Open: report buttons (asked for money / fake / rude or threatening / married / other) and an admin queue sorted by age. |
| T7 | Profile photo is not matched to the ID selfie, so the Confirmed badge proves a card exists, not that the profile photo is that person. | Medium | Open: admin check "does the profile photo match the selfie". |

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
