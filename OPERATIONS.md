# N'Daliri: running it day to day

Written in round 14 (operations and community manager). It is for you, or for whoever covers for you. **The times and the wording to members are my suggestions: change them to what you can keep.** What the site does is read from the code; what works with real members I have not seen.

## 1. What members have been told

| We said | Where | What the site does about it |
|---|---|---|
| "Our team reads the report, urgent ones first, and decides what to do. Nobody is paused automatically." | Privacy notice | The admin page lists reports with money or threats first, then the longest waiting. |
| "We reply within 2 working days" (`REPLY_TIME`) | Help window, privacy notice | A help request open for more than 2 days is shown as overdue. |
| Nothing is promised for ID checks | | I use 3 days. A check waiting longer is shown as overdue. |

**My targets** (change them): a report about money or threats is read within **1 day**; any other report within **2 days**; a help request answered within **2 days**; an ID check decided within **3 days**. When any of these is missed, the admin page shows a red box "Waiting longer than we promised members", and the site texts your phone once a day (daytime only) until the queue is clear. The text has numbers only, for example "Waiting longer than promised: 1 urgent report, 2 requests." It never has a name.

## 2. Set up once (15 minutes)

1. **Two phones, not one.** In Render, set `ADMIN_PHONE` to your number and a second person's, with a comma between: `0241234567,0209876543` (up to three). Every alert goes to each of them. The admin page shows a red warning while it is empty.
2. **Texts can run out.** Set a low-balance alert in Arkesel. The admin page card **Texts that failed** counts failures in the last 7 days; if it is not 0, check the Arkesel balance first. Without texts nobody can get a sign-in code. (There is also a ceiling of 1,500 codes a day for the whole site, `SMS_DAILY_CAP`.)
3. **A contact address that is not a personal Gmail** (B15 in `REVIEW.md`).
4. **Test the chain once.** Make two test members, report one from the other as "asked for money", and check that your phone gets "URGENT report" and that the admin page shows it at the top. Then dismiss it.
5. **Cover plan.** Write down who answers when you are away more than a day, and give that person the admin key and this page. There is one shared admin key (S4 is still open), so the admin log cannot say which of two people did something. When someone stops helping, change `ADMIN_KEY` in Render.

## 3. Every day (10 minutes)

Open the admin page. Work down in this order and stop when each is empty:

1. The red boxes at the top (overdue, security, ADMIN_PHONE).
2. **Reports.** Urgent first.
3. **Requests and messages from members.** An appeal from a paused member shows "Account paused".
4. **ID checks.**
5. **Couples to call.**
6. **Texts that failed.**

## 4. What to do when

**A report says money or threats.** Press **Pause account** first, then read and decide. Pausing signs the person out, hides them and closes their open matches. If you were wrong, **Unpause** in the Profiles list puts them back. When you pause from a profile report, the report words are copied into the admin log (first 300 letters) and the report is removed; when you pause from a chat report, the words stay on that chat for 12 months. Report categories "fake", "married" and "other": read, and if you cannot tell, **call the member** (their number is on the card) and ask. Dismiss only when you are sure.

**A paused member contacts us.** It arrives under "Requests", marked "Account paused", and works even though they are paused. Read what they wrote, look at the report (the log has the words), and decide within 2 days. Then **call them**. Keep the call short and kind: say what you decided and what they can do. Do not argue about who is right. If you unpause, press Unpause. If not, leave it and say so plainly.

**A couple agreed to meet (Couples to call).** Call each of them a few days later, not before they have met (the site itself texts "Have you met yet?" at day 3). Three questions are enough: did you meet, did you feel safe, do you want us to keep looking? Write one line in the note, tick "I have called them". Do not write what they said about each other.

**ID check.** Compare the Ghana Card with the name and age, then the selfie, the card and the profile photo (tick that they are one person). Reject with a short reason if you are not sure; a wrong "Confirmed" hurts more than a slow one. The photos are deleted when you decide.

**Many members say they got no code.** Look at **Texts that failed**. If it is above 0, the cause is almost always the Arkesel balance or the sender name. Members who already have a password can still sign in with it.

**Two reports in one week about the same kind of money request.** It is a scam pattern. Add the new words to the `MONEY` pattern in `lib/filters.js` (ask whoever looks after the code), and tell members once in a short text.

**A member wants their data gone.** They can delete their account from the menu. If they ask you, delete from the Profiles list (and not before you have checked that it is them, by calling the number on the account).

**Something went wrong with members' data** (a lost phone with the admin page open, a leaked key, a wrong text sent to many people). Do not wait. Change `ADMIN_KEY` and `SESSION_SECRET` in Render, then follow the breach plan in `DATA-PROTECTION.md`, rule 13.

## 5. Your members

For a 20 to 30 person trial, the best community work is also the cheapest: **a short welcome call to each new member** (5 minutes, in the first week). Ask how they heard about us and what they hope for. It tells you more than any number on the page, it puts a real voice behind the site, and it filters out people who are not serious. Keep a list: the name and date of each call, and one thing you learned. Look at the list every four weeks and change one thing because of it.

Use the phone, not WhatsApp: your members' numbers should not be passed around or kept in group chats (see `DATA-PROTECTION.md`, "Other ways to protect members").

## 6. Every month

- **Arkesel:** balance, and how much was spent against the number of codes and texts.
- **Anthropic:** spending, against **AI quality and cost** on the admin page.
- **Render:** the database backups exist, and only people you trust have access to the account.
- **Admin log:** read the last 40 lines once. Anything you do not remember doing?
- **This page:** is it still true? Change what you do not keep.

## 7. Not built, and why

- **The reporter is never told what happened.** After the chat or profile report they see "Our team will read it" and nothing else. See O6 in `REVIEW.md`.
- **No middle step between Pause and Dismiss.** A first, small offence can only be a phone call. See O7.
- **No way to write to a member from the admin page.** On purpose: you call. See O8.
- **No separate keys per person** (S4).
