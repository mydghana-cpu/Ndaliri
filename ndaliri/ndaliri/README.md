# N'Daliri

Phone-verified sign-up, AI interview in English, Hausa or Dagbani, and saved profiles.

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

Tables are created automatically. Conversations are never stored; only the finished profile is.
See all profiles: GET /api/admin/users with header `x-admin-key: <ADMIN_KEY>`.
