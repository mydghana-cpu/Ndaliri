# UI build list (from the December 2026 UI review)
Status: ALL ITEMS BELOW ARE DONE (built December 2026). Next ideas are in the "Later" section.
Rules: no new dependencies, keep the compact code style, run `node --check` on every changed `.js` file (`server.js`, `lib/`, `routes/`), syntax-check the inline script of `public/index.html`, and re-run the end-to-end test only if server.js, `lib/` or `routes/` changed.

## 1. Sign-up in steps
- [x] 1a. Step 1 asks only for the phone number, button "Send my code" (full width)
- [x] 1b. Step 2 is the code; server checks it early (`/api/otp/peek`) so a wrong code is caught before the details
- [x] 1c. Step 3: first name, Man/Woman as two big buttons, age as a plain numeric field, password with Show/Hide
- [x] 1d. Sign-in screen gets Show/Hide on the password too

## 2. Bottom tab bar
- [x] 2a. Tabs: People, Matches, Chats (unread dot), Me; removed from the header
- [x] 2b. Menu regrouped into Account / Safety and help, with the AI coach and Invite

## 3. First visit sells the site
- [x] 3a. Three-step strip under the hero (guests only)
- [x] 3b. Second Join button after the first few cards (guests only)
- [x] 3c. Tapping the Confirmed badge explains what it means

## 4. Interview
- [x] 4a. Progress line ("Question 3 of about 8")
- [x] 4b. Microphone button for dictating answers (only where the browser supports it)
- [x] 4c. Quick-reply chips for faith and town questions

## 5. Slow networks
- [x] 5a. Fonts hosted on our own server, Google Fonts removed, CSP tightened
- [x] 5b. Hero image as WebP in two sizes
- [x] 5c. Grey placeholder shapes instead of "Loading" text on the People list

## 6. Coach screens
- [x] 6a. Interview and coach dialogs full screen on phones
- [x] 6b. A card inside the chat when a new coach note arrives
- [x] 6c. "Share" reworded to "Let a chat partner's coach use this"

## 7. Growth
- [x] 7a. "Invite a friend" through WhatsApp (menu and empty People list)
- [x] 7b. Friendlier empty People state

## 8. Accessibility
- [x] 8a. One consistent keyboard focus ring
- [x] 8b. Chat safety line shows fully once, then collapses to "Safety tips"
- [x] 8c. Coach banner and new-note card announced to screen readers

## Later (not part of this round)
- Dagbani / Hausa interface text or audio prompts

## Agreed ideas list (17 December 2026). Later chats: read this first.

Done (round 15)
- Marital status and polygamy: built, required before showing interest or being matched.

To do, in this order
1. UI design with less text: photo-first cards, short tags, one question per screen. Started: shorter People cards and profile settings. Left: match, chat, sign-up screens. Photos stay private (no photo cards).
2. (Built, round 17; changed in round 29: no minimum days, 20 messages each; CHAT_GATE_DAYS now defaults to 0, CHAT_GATE_MSGS to 20. Voice step waits for voice notes.) Chat milestone bar (days, messages, photos, voice) that unlocks number sharing and meeting. Do not score chat quality or label anyone "trusted".
3. Voice notes: built (round 18), open after half the message target. Profile settings layout tidied.
4. First 100 members: welcome call and early ID check.
5. (Built, round 19: admin 'Couples to call' card; SPONSOR_DATES, SPONSOR_GHS.) Sponsored first dates: GHS 200 per date, 10 dates (GHS 2,000 in all), only for couples who came through our process. Couple chooses the place and gets GHS 200, or we arrange a place costing GHS 200. No fixed minimum chat time, but chat length counts. Still to settle: how much it counts; paying the venue is safer than giving cash.

Dropped
- Background checks.
- Founding member badge.
