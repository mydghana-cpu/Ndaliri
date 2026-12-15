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
