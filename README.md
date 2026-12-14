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
Text messages link straight to the right page (a chat or the match card) when `SITE_URL` is set, for example `https://ndaliri.onrender.com`. After sign-in the member lands there.
Admin profile list is paged and searched on the server, so it stays quick with thousands of profiles.
