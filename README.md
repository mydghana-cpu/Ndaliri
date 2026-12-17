# N'Daliri

Phone-verified sign-up, AI interview in English, saved profiles, AI matching, chat and an admin page.

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env`, fill it in, then `export $(cat .env | xargs)` (or use your own loader)
3. `npm start` and open http://localhost:3000
Without an Arkesel key, the SMS code prints in the terminal.

## Deploy on Render
1. Push this folder to GitHub.
2. Create a Render PostgreSQL database and copy its Internal Database URL.
3. Create a Web Service from the repo: build `npm install`, start `npm start`.
4. Add the variables from `.env.example`. Register your sender ID with Arkesel first.

Tables are created automatically. Interview conversations are not stored on the server; only the finished profile is. Chats between matches are deleted after 30 days.
Admin page: `/admin` (needs `ADMIN_KEY`). How to run it day to day: `OPERATIONS.md`.
Text messages carry no links. The server remembers what each text was about (a chat, the match card, or the picked-for-you list) and the app takes the member straight there the next time they open it. A more important page (a match or a chat message) is never replaced by a lesser one.
Profiles the AI picks for each other are ranked first on Browse with a short reason. Members get one text (at most every `SUGGEST_DAYS` days, daytime only, no names) when new picks arrive.
Matching skips anyone who is already connected or waiting for an answer, never rates the same pair twice, and gives everyone a fair turn. Rated pairs stay saved and are used for picks and proposals.
Admin: the matching report is a list of one-line rows that fold away after a run; every admin action is written to a log (last 40 shown at the bottom of the page).
Members can download their data from the menu. See `DATA-PROTECTION.md` for the data protection code and the safety to-do list.
Admin profile list is paged and searched on the server, so it stays quick with thousands of profiles.

## Member safety and privacy (added in the latest version)
- Sign-in cookies expire (90 days with "remember me", otherwise 1 day) and are cancelled on sign-out, new password and when the team pauses someone.
- Each phone number can ask for at most `OTP_DAILY` (5) sign-in codes a day.
- Visitors who are not signed in see only first name, age and headline.
- Members can block someone from a chat, pause their profile, download their data and delete their account.
- Accounts unused for 12 months get a warning text and are deleted 30 days later.
- Photos are encrypted before saving when `PHOTO_KEY` is set (old photos are encrypted the next time matching runs).
- A yearly privacy reminder shows in the app. Safety tips and a no-screenshot reminder show in chats and on the match page.
- The chat filter also blocks airtime, MoMo, mobile money, gift card, MoneyGram, crypto, forex, customs fee and recharge card words. Add new scam words to the `MONEY` pattern in `lib/filters.js`.
- Reports do not pause anyone by themselves: the admin reads each one and picks Pause or Dismiss.
- Photos show clean in chats; the copy a member saves is stamped with their name.
- Members can send a Ghana Card photo and a selfie for the Confirmed badge. The admin page has an "ID checks" list; images are encrypted, opened only by the admin, and deleted when the admin decides (or after 30 days).

## Latest changes: safety, scaling, plans and AI coach
- **Rate limits** are counted per phone number (sign-up and sign-in) and per account (everything else), stored in Postgres so every server shares them. A wide per-IP backstop (`IP_BACKSTOP`, 300 per 10 minutes) stays for abuse.
- **More than one server** is safe: rate limits, chat wake-ups (Postgres LISTEN/NOTIFY), the hourly matcher and the table setup all coordinate through Postgres.
- **Start-up check:** on Render the app will not start if a secret is missing or weak (see `.env.example`).
- **Steering the AI:** names must be letters; messages that read like orders to an AI are removed before the AI sees them; every profile (interview, edit, AI match lines, tags) is checked for instructions, links and contact details, and written profiles get a second AI safety check before going live.
- **Religion** is no longer asked at sign-up. It stays an optional tag under Profile settings.
- **Plans (menu > Plans):** Free (3 AI matches a month), Plus (8, badge check included, private AI interview and answer comparison), Premium (unlimited, plus the AI chat coach). Paid members' matches are picked first. The Confirmed badge needs Plus/Premium or a one-time fee.
  Payment is manual: the member asks, sees your `PAY_INFO` and a reference (ND + their id), you receive the MoMo, then open the admin page and press "Payment received: switch on" (or use the Plan menu on a person). Plans last `TIER_DAYS` days and do not renew by themselves.
- **AI coach:** (1) private interview (Plus/Premium): the AI talks to one person; the words are deleted `COACH_RAW_DAYS` days after finishing, a summary stays, each line is private unless the owner ticks Share. (2) Chat reading (Premium): switched on by one person for their own side; the other person is told in the chat and sees a banner, and cannot stop it (they can end the chat or block). The coach only reads messages sent after it is switched on, gives themes and questions (never scores), writes private notes for the person who switched it on soon after chatting starts (8 messages, or a day with 3), then after about 20 more messages (at most one note a day). It checks every 15 minutes (`COACH_EVERY_MIN`). It is never given the other person's private lines. It stops the moment it is switched off or the plan ends.
- Photo viewing now shows a thin draining bar instead of a seconds counter.

## Plans are switched off
All features are free for everyone: no match cap, badge check free, AI coach and chat reading open. The plan code is still there. To bring Free/Plus/Premium back later, set `PLANS_ON=1` in Render.

## Review round 1 (security, data protection, trust and safety, reliability)
See `REVIEW.md` for the findings. Code changes in this round:
- Sign-in code tries are counted atomically (parallel guesses can no longer slip past the 5-try limit).
- Text-bill protection: `OTP_IP_HOURLY` (20 codes per IP per hour) and `SMS_DAILY_CAP` (1500 codes a day for the whole site).
- `/api/profiles` is rate limited; visitors who are not signed in see at most `GUEST_CARDS` (30) cards. The list is paged: `PROFILE_PAGE` (30) per page, and town and work are shown only when a member opens one profile (`/api/profile`).
- `INTEREST_DAILY` (25) new interests per member per day.
- Someone with a pending report who deletes their account is blocked from re-joining; admin delete of a paused member keeps the block; report reasons are written to the admin log when someone is paused.
- Chat filter catches phone numbers written as words ("zero two four ...") and spaced or leetspeak "MoMo".
- Reliability: database pool error handler, `/healthz` for Render's health check, safe JSON error replies, clean shutdown on restart, start-up failure is logged, extra database indexes, no recipient numbers in the SMS log.
- Review round 1 fixes: report categories and an age-sorted admin queue; "Contact us about my account" (`REPLY_TIME`); AI coach reads a chat only when both agree; no names in texts except the meeting text; admin texts carry no names or numbers; AI ratings and notes in the data export; retention `REPORT_MONTHS` (12), `BLOCK_MONTHS` (24), `AUDIT_MONTHS` (12); ID check compares the profile photo with the selfie and a changed photo removes the badge.
- New database columns are added automatically when the site starts (`coach_ok_a/b`, `report_cat`, `category`, `photo_match`, `blocked.at`). Nothing to run by hand.
- Render health check: Settings, Health & Alerts, Health Check Path = `/healthz`.

## Tests
- `npm run test:unit` runs the quick tests (no database needed).
- `npm test` also runs the end-to-end tests if `TEST_DATABASE_URL` points to a Postgres database that can be wiped, for example
  `TEST_DATABASE_URL=postgres://user@localhost/ndaliri_test npm test`. **Every table in that database is deleted at the start of a run**, so never point it at the real one.
  They use a pretend text service and a pretend AI, so they cost nothing and send nothing.
- **Where the code is** (since round 5): `server.js` only starts the site and wires the parts together. Shared code is in `lib/` (`core` database, limits and sign-in cookie; `compress` smaller replies and cache headers; `services` texts and AI; `plans`; `photos`; `chatcore` live chat; `coachlib`; `matcher` the hourly matching run and the daily reading; `migrate` the database tables; `funnel` the admin funnel report; `filters` and `matching` the pure rules). The routes are in `routes/`, one file per area: `auth`, `account`, `profiles`, `matches`, `talk`, `photos`, `requests`, `plans`, `coach`, `admin`. Every part is a function that takes `ctx` (the shared toolbox); `test/unit/wiring.test.js` checks that every name a part asks for exists and that every route is registered.
- `.github/workflows/test.yml` runs everything on each push to GitHub.

## Review round 3 (reliability and tests)
See `REVIEW.md`. In short: `/api/match` is one database query; the admin overview is bounded; database calls have time limits (`PG_STATEMENT_MS`, `PG_WAIT_MS`);
`ROLE=web|worker|all` lets the hourly matcher run as its own Render Background Worker (default `all`, the old behaviour); admin log lines are written before the reply.

## Review round 4 (matching cost, two new answers, faith nudge)
- Matching: candidates are chosen and scored in the database for many people per run; the AI is called only for people with enough new candidates (`MATCH_MIN_NEW`, `MATCH_WAIT_DAYS`), capped by `MATCH_CALLS`. Faith adds nothing to the score unless you set `MATCH_FAITH`.
- Two optional answers in Profile settings (want children; ready to marry) are a hard filter in matching and are never shown to other members.
- `npm test` now runs 166 tests.

## Review round 5 (routes moved out of `server.js`)
- `server.js` went from about 1,160 lines to about 55. Nothing about how the site behaves was changed on purpose. `npm test` now runs **168 tests** (the two new ones are the wiring checks). Start command on Render is still `node server.js`.

## Review round 6 (funnel and retention, role 6)
- Admin page, new panel **Funnel and retention**: where members drop off (men and women apart), who is waiting for a first proposal, what happens to proposals, whether chats get going, whether members come back, and a week-by-week table. Counts only; there is no tracking code.
- New database records: six timestamp columns on `matches` and a tiny `daily_counts` table (day, name of the counter, number). `npm test` now runs **189 tests**.

## Review round 7 (growth)
- Links can carry a tag, like `https://yoursite/?s=church`. Each first visit and each sign-up from a tag is counted as a number (sign-ups also by man or woman); the admin page shows them under "Growth" with a list of ready-made links. The list of tags is `SRC_TAGS` (a comma list of short words; anything not on it counts as "other"). `m` is the link members share with "Invite a friend". New route: `POST /api/hello`. The same panel says which side (men or women) is short.

## Review round 8 (language)
- **N'Daliri is English only, by decision.** The site, the AI interview, texts and notices are all in English. The chat filters (phone numbers, money, links) understand Ghanaian English ("double five", "dash me", "load my phone") but work in English only. Texts are sent in plain characters (a Twi letter in a name becomes a plain one in the text), so a message stays one part. The microphone listens for Ghanaian English first. `npm test` runs 216 tests.

## Review round 9 (performance, role 12)
- **Smaller downloads.** Pages, scripts and styles are compressed once when the site starts (brotli and gzip) and sent from memory; big JSON replies are gzipped. The home page goes from 118 KB to about 29 KB, a repeat visit costs a small "not changed" answer (ETag), fonts are kept by the phone for a year and pictures for a week. Code: `lib/compress.js`, wired in `server.js`. No new package. **Because the files are read at start-up, restart the site after changing anything in `public/`** (a Render deploy does this by itself). The site now finds `public/` from the folder `server.js` is in, not from the folder it was started in.
- **Less data read from the database.** Reading a member (`person()`), the interview, the Matches tab and the hourly matcher no longer pull the encrypted photo (up to 400 KB) when they only need a name or a bio. `person()` now returns every column except `photo` and `voice`, so use a direct query when you really need the photo.
- No new setting, no database change, nothing new stored. `npm test` now runs **244 tests**.

## Accessibility (round 10)
- `npm test` now runs **255 tests**. It includes `test/unit/a11y.test.js` (colour contrast of the real palette in light and dark, and the markup rules screen readers depend on). No browser needed.
- `test/a11y/` is a real-browser check (axe-core, keyboard focus, chat overlay, forced colours). It is run by hand, not by `npm test`: see `test/a11y/README.md`.

## Words and brand (round 11)
- `BRAND.md` is the one-page guide to how N'Daliri writes: voice, what we may and may not promise, the words we use, how to write a button, an error message and a text. Read it before changing any words a member sees.
- `npm test` now runs **271 tests** (152 quick). `test/unit/copy.test.js` guards the promises (Confirmed means an ID check, no "nobody sees your number", no "safe place"), the home page description, error wording and the length of every fixed text message.
- No new setting, no database change, nothing new stored.

## First use and user testing (round 12)
- The first page has a words-only "Already a member? Sign in" link; a new member sees a "Your profile is ready" card that says what happens next; waiting screens say how long (matching can take a few days; a proposal has 7 days).
- `UX-TEST.md` is a one-hour script for watching five real people use the site. The code review cannot replace it.
- `npm test` now runs **278 tests** (159 quick). `test/unit/ux.test.js` guards the above. No new setting, no database change, nothing new stored.

## Operations (round 14)
- `OPERATIONS.md` is the guide for running the site day to day: what members have been told, a 15-minute set-up, a 10-minute daily list, what to do for each kind of report or request, and a monthly check.
- The admin page shows a red box "Waiting longer than we promised members" when a report about money or threats is over 1 day old, another report, a help request or an ID check is over 2 days old (3 for ID checks), and the site texts the team once a day (daytime only) until the queue is clear. The text has counts only.
- `ADMIN_PHONE` can hold up to three numbers separated by commas (no spaces if you load `.env` with `xargs`); every alert goes to each. The admin page warns when it is empty.
- The admin page has a new card **Texts that failed** (last 7 days). It is a plain daily number (`sms_fail`, with no member and no number in it): if it is not 0, check the Arkesel balance. `npm test` now runs **301 tests** (170 quick). No new package, no new database column.

## Product (round 13)
- `PRODUCT.md` is the one-page product guide: the one number that matters (chats that led to a meeting), the worry measures, when the 20 to 30 person trial is "done", a 15-minute weekly routine, the decisions already made, and what is parked. The targets in it are suggestions; the owner sets them.
- A new chat with no messages yet shows a "What you have in common" line (when we have one) and three optional starter questions; it goes away as soon as anyone writes. Page only: nothing new on the server.
- Fix: when both people press "Let's meet", the two texts carry their numbers, so the funnel now counts it as a number swap (it did not before).
- `test/a11y/` now also checks an empty chat (64 checks). `npm test` now runs **290 tests** (170 quick). No new setting, no database change, nothing new stored.
