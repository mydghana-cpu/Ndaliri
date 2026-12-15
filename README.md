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
Admin page: `/admin` (needs `ADMIN_KEY`).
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
- The chat filter also blocks airtime, MoMo, mobile money, gift card, MoneyGram, crypto, forex, customs fee and recharge card words. Add new scam words to the `MONEY` pattern in `server.js`.
- Reports do not pause anyone by themselves: the admin reads each one and picks Pause or Dismiss.
- Photos show clean in chats; the copy a member saves is stamped with their name.
- Members can send a Ghana Card photo and a selfie for the Confirmed badge. The admin page has an "ID checks" list; images are encrypted, opened only by the admin, and deleted when the admin decides (or after 30 days).
