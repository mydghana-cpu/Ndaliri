# Browser accessibility check (run by hand)

Boots the real site with pretend text and AI services and a few seeded members, opens it in Chromium on a phone-sized screen and checks focus, keyboard use, the accessibility tree, colours and axe-core on every screen, in light and dark.

Needs, once (none of it is added to package.json):
- a PostgreSQL database that can be wiped: `export TEST_DATABASE_URL=postgres://user@localhost/ndaliri_test` (every table in it is deleted)
- `pip install playwright && playwright install chromium`
- `npm i --no-save axe-core`

Run: `bash test/a11y/run.sh` (about 30 seconds). It prints each failed check and a final count, and exits 1 if any failed.
`cookie.txt`, `sms.json` and `forced-colors.png` are written here while it runs and are ignored by git.
