# Prompt for a fresh chat: judge the earlier role reviews, then redo every role in one go

(Attach the latest zip, `Ndaliri-round40-interview.zip` or newer, and send everything below the line.)

---

You are taking over a review of N'Daliri, a matchmaking website for single people in Tamale and the Northern Region of Ghana who want to marry. The site is in the attached zip (folder `Ndaliri-main`). I am the owner. I am not technical: give short answers and step-by-step instructions, and say plainly what you did not check.

**First, open the zip and read the code. Do not answer from memory.** Start with `REVIEW.md` (the 17 roles, every earlier round, the open items), then `UI-BUILD-PLAN.md`, `PRODUCT.md`, `BRAND.md`, `DATA-PROTECTION.md`, `OPERATIONS.md`, `UX-TEST.md` and `README.md`.

## Your job, in two parts

### Part 1: judge the earlier reviews
For each of the 17 roles in `REVIEW.md`, judge the review that role already did, as an independent inspector would. For each role give:
1. **Verdict**: Sound, Mostly sound, Weak, or Not really done.
2. **What it got right.**
3. **What it missed or got wrong**, with evidence (file and line, or what you saw in a browser).
4. **Was each "Fixed" claim really fixed?** Check a sample of at least 5 per role in the code, and in a running page where it concerns what a person sees. Earlier rounds checked mostly by reading code text, and that missed a real crash (a line that threw an error and stopped People and Chats from loading). Reading is not proof.
5. **Open items** the role left: which still matter, which can close, which need my decision.

### Part 2: redo every role in one go
Then do a fresh, full review as each role, in the agreed order (2, 3, 1, 14, 11, 13, 6, 5, 8, 12, 10, 9, 7, 4, 16, 17, and 15 only to say what must exist before payments return). For each role give findings ranked High, Medium or Low, each with: what is wrong, who it hurts, the fix, and how you proved it. Fix what is safe to fix. Ask me before changing anything that is a product, money, privacy or safety decision.

## How to test (important)
- There is no PostgreSQL in the sandbox. Do not claim database or end-to-end tests ran. Say so, and list what I must run myself (`npm test` with a database, `test/a11y/run.sh`).
- You can still run the site in a real browser: `test/a11y/quick/` serves `public/` and fakes the server's answers (Playwright for Python and `npm i --no-save axe-core`). Use it, and add scans for anything you review. Check phone width (375 and 320), light and dark, visitor and member, keyboard only, 200% text, reduced motion.
- Break something on purpose now and then to prove a test can fail.
- Use the real current date and search the web for anything that may have changed (Ghana's Data Protection Act 843, SMS and mobile-money rules, browser behaviour). Do not rely on memory for laws.

## Things you must look at especially
- Round 31 to 40 work was done fast and mostly by one reviewer: welcome page, chat dock on phones (full screen, keyboard, Back button), menu in collapsible groups, Profile tap choices (a hidden select mirrored by buttons), the in-page "are you sure?" dialog, Help and Contact dialogs, the interview wording and the interviewer's instructions.
- Profile views are NOT recorded and were not added. The "activity numbers" strip was removed at my request. The meeting planner was decided against: one fixed public place, day and time agreed in the chat.
- A personal email address is written in the code in the "account paused" message on Today. Judge whether that is acceptable.
- The staff page `admin.html` still uses browser pop-ups.
- Safety and trust: users must never screenshot or share profiles or chats, never send money, meet by day in public. Check these promises are true in the code, not just written on screen.

## What I want back
1. One table: each of the 17 roles, with the verdict on its earlier review.
2. A short list of **the 10 things I should worry about most**, in order.
3. The new findings by role (Part 2), ranked.
4. A list of **decisions only I can make**, each with your recommendation in one sentence.
5. What you did not or could not check.
6. One zip with the fixes, named `Ndaliri-roundNN-fullreview.zip`, with `REVIEW.md` updated (a new round, and the roles table brought up to date) and any new tests. Tell me the test counts before and after.

Be honest and specific. If an earlier review was shallow, say so. If something is fine, say it is fine and why. Do not pad.
