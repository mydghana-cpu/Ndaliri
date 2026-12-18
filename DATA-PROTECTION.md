# N'Daliri data protection code

Plain-language rules for how N'Daliri treats members' information. Based on Ghana's Data Protection Act, 2012 (Act 843) and general good practice. This is a working draft, not legal advice: have a Ghanaian lawyer or the Data Protection Commission (DPC) check it before you publish it.

## Why this matters for N'Daliri
Phone numbers, ages, photos and who someone wants to marry are personal. Religion is "special personal data" under Act 843, which needs the person's consent. A leak here can hurt people badly (embarrassment, stalking, scams), so treat it as high risk.

## The code (14 rules)
1. **Only what we need.** We ask for first name, age, man/woman, phone and the profile. Town, religion, work and photo are optional.
2. **Say why.** Every piece of data has one purpose, written in the privacy notice (sign-in, matching, chats, safety, paid help).
3. **Ask first.** Members agree to the privacy notice when they join. Showing a profile to others, matching and sharing a photo are each separate choices, off until the member turns them on, and can be switched off at any time.
4. **Sensitive stays optional.** Religion is shown only if the member adds it, and can be removed any time.
5. **Nothing leaves without a yes.** Phone numbers are shared only when both people agree. Photos only inside a chat after both choose.
6. **Least access.** The team sees only what it needs. Chats are not readable on the admin page. Admin keys are long, private and changed when someone leaves.
7. **Everything the team does is logged.** The admin page keeps a record of who did what.
8. **Keep it only as long as needed.** Chats: 30 days. Sign-in codes: 10 minutes. Reports: 12 months (`REPORT_MONTHS`). Team activity log: 12 months (`AUDIT_MONTHS`). Scrambled numbers of paused members, so they cannot rejoin: 24 months (`BLOCK_MONTHS`). The AI's ratings and notes about a member: while the account exists. These periods are my suggestion; a lawyer should confirm them. Deleted account: profile, photo, interests, requests and chats removed. Accounts unused for 12 months: warn by text, then delete.
9. **Members can see, fix and delete their data.** Download from the menu, edit in Profile settings, delete from the menu, or email us.
10. **Protect it.** Passwords scrambled, HTTPS only, safe browser headers, rate limits, no secrets in the code, backups kept private.
11. **Tell people about helpers.** The privacy notice names the services we use: Render (hosting), Arkesel (texts), Anthropic (AI). Each is used only for our purpose.
12. **AI helps, people decide.** The AI suggests; nobody is introduced unless both say yes. The team can review and pause anyone.
13. **If something goes wrong.** Follow the breach plan below: contain it, tell the DPC without delay, tell affected members, fix it, write down what happened.
14. **Someone is responsible.** Name one person who owns this code, answers members and the DPC, and reviews it every year.

## Do these next (in this order)
1. **Set strong secrets in Render** (`SESSION_SECRET` at least 24 random characters, `ADMIN_KEY` at least 12). The example text in the code is public on GitHub, so anything left as the example can be guessed. The admin page now shows a red warning until this is fixed. Changing `SESSION_SECRET` signs everyone out once; that is expected.
2. **Register with the Data Protection Commission** as a data controller. Act 843 requires it; the certificate is valid for two years and must be renewed. Processing without registration is an offence. Start at dataprotection.org.gh.
3. **Appoint a data protection supervisor** (optional under the Act, but it makes you accountable and is good practice).
4. **Write a breach plan** (one page): who decides, how to switch off the site or rotate secrets, who is told. Act 843 expects prompt notice to the DPC after a breach.
5. **Check your helpers' terms**: Render, Arkesel and Anthropic. Note that members' data goes outside Ghana. Turn on the strictest data-retention setting each offers.
6. **Update the Terms page** to match the privacy notice (done for Privacy in this version).
7. **Keep a record** of each member's consent (date and version of the notice). This version stores it at sign-up.

## Already in the app
Scrambled passwords with lockout after 5 wrong tries; sign-in codes that expire and allow 5 tries; rate limits; phone-number and money-request blocking in chat; photos checked, stripped of camera location data and stamped with the viewer's name; photos and numbers shared only by mutual choice; report and pause; blocked list stored as scrambled numbers; chats deleted after 30 days; account deletion.

## Added in this version
Safe browser headers; writes from other websites refused; red admin warning for weak secrets or a missing photo key; admin activity log; consent date and notice version saved; "Download my data" (with a "last downloaded" note); texts with no links and, apart from the meeting text (name and number, both agreed), no names; sessions that expire and are cancelled on sign-out, new password and pause; a daily limit of 5 sign-in codes per number; visitors (not signed in) see only the first page of cards: first name, age, man or woman, headline, town, work and the Confirmed badge (never bio, religion, marital status or polygamy view); "Block" in chats; "Pause my profile"; 12-month unused-account warning and deletion; photos encrypted before saving; a yearly privacy reminder; safety tips and a no-screenshot reminder in chats and on the match page; extra scam words (airtime, MoMo, mobile money, gift card, MoneyGram, crypto, forex, customs fee, recharge card).

## Also added since
- **Reports no longer pause anyone automatically.** The chat ends, the two are blocked from each other, and the team reads the report on the admin page and chooses "Pause" or "Dismiss".
- **Photos in chats show clean.** Only the copy a member saves ("Save a copy", or long-press on the photo) is stamped with their name. Screenshots no longer carry a name.
- **ID check (Ghana Card + selfie).** Optional, gives the Confirmed badge. Photos are stored encrypted, only the admin can open them, they are deleted the moment the team decides (or after 30 days), and the card number is never read or kept.
- **Breach plan:** written as a separate document (N'Daliri Breach Response Plan). Fill in the names and phone numbers, print it, and review it once a year.

## Still to do (needs you, not code)
1. **Set `PHOTO_KEY` in Render** (24+ random characters) and save a copy in a safe place. Do not change it later, or saved photos cannot be opened.
2. **Check backups are private** in the Render dashboard: open your Postgres database, look at Backups, confirm they exist, and that only people you trust have access to your Render account (turn on two-step sign-in for it). Never download a backup to a personal phone or laptop. Use the "Internal" database address for the site.
3. Register with the Data Protection Commission, name a person responsible, write the one-page breach plan (see above).
4. Give each admin their own key, and add a lock-out after wrong keys (code change, next).
5. Fill in the names and numbers in the breach plan.
6. Read the texts members receive and the new Privacy, Safety and Terms pages once, and tell a lawyer about anything you want changed.

## Other ways to protect members
- Verify before trust: the "Confirmed" badge should mean a real call or ID check.
- Keep the safety tips visible (daytime, public place, tell someone, never send money). The money-request filter is there; add words like "airtime", "MoMo" and "gift card" if you see new scams.
- Act on reports quickly: pause first, ask questions after.
- Warn members that profiles and chats are never to be screenshotted or shared.
- Train anyone with admin access: never share numbers by WhatsApp or screenshot, and lock the admin page when done.
- Review this code once a year and after any incident.


## AI coach and plans (added December 2026)
- The AI coach interview and chat reading are processed by the same AI provider outside Ghana. Update the privacy notice and consent wording with your lawyer before launch.
- (Replaced in review round 1, see below: the coach now reads a chat only if **both** members agree. The lawyer should still confirm that is enough.)
- Religion is no longer collected at sign-up. It is an optional tag.
- Coach interview transcripts are deleted `COACH_RAW_DAYS` days after the interview is finished. Summaries stay until the member deletes them or their account.

## Added in review round 1 (fixes)
- **Texts carry no names**, except the text that gives a match's name and number after both tap "Let's meet". The admin phone gets no names or numbers by text, only "see the admin page".
- **AI coach reads a chat only if both people agree.** Either can withdraw at any time and reading stops at once; only messages sent after the later agreement are read. Agreeing is free for everyone; only asking for the coach needs Premium. Chats already using the coach stop being read until the other person agrees.
- **"Download my data" now includes** the AI's rating of each pairing, its "what you share" and "check" notes, and the coach notes written for the member. The other person's name appears only if the two were introduced. **Lawyer: confirm export is the right choice rather than deleting these after use.** The "check" note can describe the pair, so a lawyer should look at that too.
- **Retention periods enforced** (see rule 8).
- **Appeal route:** "Contact us about my account" in the menu works for paused members too, with a stated reply time (`REPLY_TIME`, default "2 working days"; the privacy notice says 2 working days, so change both together).
- **Report buttons** (asked for money / fake / rude or threatening / married / other); the admin queue shows urgent ones first, then oldest first.
- **Confirmed badge:** the reviewer must tick that the profile photo and the selfie show the same person. Changing the profile photo removes the badge until the ID is sent again.
- **Profile list:** 30 per page, and for signed-in members town and work are shown only on the open profile (visitors: see round 21).
- **Honest photo wording:** "we make it hard, we cannot make it impossible".

## Added in review round 4
- **Two optional answers**: whether the member wants children (yes / no / open) and when they hope to marry (this year / 1 to 2 years / later). Used only to avoid matching people who clearly clash. Not shown to other members. Included in "Download my data". Sent to the AI provider with the profile when matching (same transfer as D5, lawyer to confirm). **The privacy notice now says so** (round 21, A9: "What we keep" and "AI and other services"); the wording is mine, so the lawyer should confirm it. The AI also reads these two answers when it rates a pair, and its rating and notes are kept while the account exists. Deleted with the account.
- **Faith is not used in scoring** (`MATCH_FAITH=0`). The AI still sees religion, if the member added it, when it compares two profiles.

## Added in review round 6
- **Funnel and retention page for the team**: made only from counts. New records: when each member answered a proposal and wrote first in a chat, when numbers were swapped, and whether a proposal ended as a "no" or as "no answer" (all kept with the match, deleted with the account). A small table of daily counters (a day, the name of a counter, a number) holds no member id and no phone number and is deleted after 400 days.
- **Where members come from (growth, round 7)**: a link such as `/?s=church` is counted as a number (per day, per tag, and for sign-ups also per side, man or woman) in the same daily counters. No cookie, no IP address and no member id is stored for it; the tag is kept on the member's phone only until they sign up, then removed. Only tags on the owner's list are kept (everything else is counted as "other"). The same 400-day deletion applies. A member is never told, and the team cannot see, which tag a given person came from.
- **Download my data** now includes the member's own answer time and first-message time for each match, but not the other person's.
- No analytics company is used and no tracking code was added.

## Added in review round 14
- **Reminders to the team**: when a report, help request or ID check has waited longer than promised, the team's phone(s) get one text a day with counts only (no names, no numbers). `ADMIN_PHONE` may hold up to three numbers. The day it was sent is kept as one plain number in the daily counters (`admin_nudge`), and a count of failed texts (`sms_fail`) the same way: a day, a name and a number, no member id and no phone number, deleted after 400 days like the other counters. Nothing else is stored.

## Added in round 21

- **Marital status and polygamy view.** Required. A married man also says whether his marriage is customary or Islamic (`users.marriage_kind`). Shown on cards, used as a hard filter in matching, included in "Download my data", deleted with the account. A married man cannot choose "one wife only".
- **Voice notes (OFF at launch; set `VOICE_NOTES=on` to enable).** If switched on: saved scrambled (same key as photos), playable only by the two people in the chat, deleted with the chat (30 days) or the account. The team cannot listen to them and they are not checked for numbers or money asks; the report button is the protection. Voice notes do not count towards the 7 days and 20 messages.
- **Sponsored dates.** The admin records only which couple is sponsored, who picks the place, and when. Needs both people ID-Confirmed and the admin's call to be ticked first. No payment details are stored.
- **Visitors (round 21 audit).** Someone who is not signed in sees the first 30 cards only (first name, age, man or woman, headline, town, work, Confirmed badge) and cannot ask for more pages. Before this fix a visitor could page through every public profile. The privacy notice now says the same (reworded in round 21, D9).
