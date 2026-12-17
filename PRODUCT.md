# N'Daliri: what we are building, and how we know it works

One page for the owner. Written in round 13 (product manager). **The targets are my suggestions: change them to what you believe.** Every number below is read from the admin page, under **Funnel and retention** (set it to "Last 30 days"). Percentages from fewer than about 20 people are a rough guide, not a result.

## 1. What it is
A careful matchmaker for single people in Tamale and the Northern Region who want to marry. We help two people meet properly; we do not promise a marriage. The promises we may make are in `BRAND.md`.

## 2. The one loop
Everything the site does serves this path. If a feature is not on it, it needs a good reason.

| Step | Where you see it on the admin page |
|---|---|
| Joins, writes a profile | **Where do members get stuck?** ("Joined", "Wrote a profile") |
| Is shown to the right people (Interested, or a match the AI picks) | "Was proposed a match", **Waiting for a first proposal** |
| Both say yes (or both press Interested) | "Said yes to a proposal", **What happens to proposals** |
| A chat starts and both people write | **Do chats get going?** ("both people wrote in") |
| They agree to meet or swap numbers | "N chats led to a meeting" |
| They tell us how it went | "Said it is going well" |

## 3. The one number that matters
**Chats that led to a meeting**, in the last 30 days (**Do chats get going?**, "N chats led to a meeting"). It is the first moment the site has done its job, it needs two people to agree, and it cannot be gained by sending more texts or getting more sign-ups. Sign-ups, messages and "going well" matter, but only as steps towards it.

Watch these too, so that chasing the main number does not hurt something else. "Worry if" applies once there are about 20 people or proposals to judge:

| Measure | Where | Worry if |
|---|---|---|
| People answer proposals | **What happens to proposals**, "Nobody answered in 7 days" | more than 1 in 3 |
| Chats get going | **Do chats get going?**, "both people wrote in" | fewer than half of chats |
| Supply is balanced | **Growth**, "Ready to be matched now", and **Waiting for a first proposal** | one side's median wait is over 7 days |
| Members come back | **Do members come back?**, "Came back after a week" | fewer than 1 in 4 |
| Sign-up is not a struggle | **Week by week**, "Codes per new member" | more than 2 |
| People are safe | the reports list on the admin page; since round 14 a red box "Waiting longer than we promised members" and one text a day tell you | any report about money or threats left unread past the next day |

## 4. When is the 20 to 30 person trial "done"?
Suggested: review after **8 weeks**, or sooner if 20 members are ready to be matched.

- **Go wider** if all of these hold: at least **5 chats led to a meeting**; both people wrote in at least half of chats; no urgent report was left unread; fewer than 1 in 3 proposals went unanswered; and you have watched five people with `UX-TEST.md` and fewer than three of the five got stuck in the same place.
- **Fix first** if fewer than 2 chats led to a meeting although 20 or more members are ready: find the biggest drop in **Where do members get stuck?** and fix only that, then wait two more weeks.
- **Rethink** if the short side (men or women) is still under 10 ready members after 12 weeks of following the growth plan in `REVIEW.md`, Round 7. That is a recruiting problem, not a code problem.

## 5. Your 15 minutes each week
Do these in order, then pick **one** thing to change. More than one change at a time and you will not know what worked.

1. Read the reports and the ID checks. Urgent ones first. (What to do about each, and the daily 10 minutes, are in `OPERATIONS.md`.)
2. Read the one number (section 3), then the worry table.
3. Read which side is short, and who is waiting.
4. Look at the biggest drop in **Where do members get stuck?**

| If you see | Then |
|---|---|
| Many members waiting over 7 days on one side | Recruit the other side, with its own tagged link. Do not push the bigger side. |
| Many proposals nobody answers | Ask three members what they did when the text arrived. Then consider the day-3 reminder (M6 in `REVIEW.md`). |
| Chats start but one person never writes | Ask three members what they did first. Do not read their chats. |
| Many "open chats have had no message for a week and no meeting agreed" | The chat started and then nobody carried on. Ask three of those members what stopped them. (Couples who agreed to meet are not counted here.) |
| Few come back after a week | Ask why in a short call to three people who left. |
| One tag brings many sign-ups and chats | Spend your recruiting time there. |

## 6. Decisions made, and what would change them
So they stay decided. Change one only when its trigger happens.

| Decision | Why | Look again when |
|---|---|---|
| **Free for everyone** (plans are off) | The trial must learn whether people meet. Charging before both sides are balanced loses the short side first. | The main number has been steady for 4 weeks and supply is balanced. Then role 15, using M8. |
| **No waiting list or cap for the bigger side** (G5) | Turning people away early costs more than a longer wait. | The bigger side's median wait for a first proposal is over 14 days for 4 weeks in a row. |
| **One open proposal per person at a time**, while "Interested" can go to many | One real candidate gets a person's attention; Interested keeps them in control. | People answer within a day and then sit idle for days (see **Waiting for a first proposal**). |
| **The AI suggests, people choose** | Both must say yes; nobody is matched by the AI alone. | Never, without a lawyer and the owner. |
| **First chats get a nudge, not a script** (U5) | Three optional starter questions, and the line "what you have in common" when we have one. Gone as soon as anyone writes. | Fewer than half of chats have both people writing, after 20 chats. |
| **English only** (round 8) | Owner's decision. | The owner decides. |
| **Counts only, no tracking code** (round 6) | Privacy, and the counts already answer the questions. | Never for third-party trackers. |
| **No rewards for invites** (G3) | They attract fake accounts and pressure. | Never. |

## 7. Not now
Until the first review (section 4), build nothing new unless it moves the main number or a worry measure, and you can say which one. Parked on purpose: other languages, voice or video calls, payments and plans, ratings of members, new AI coach features, a phone app, events for groups, more invite prompts (G6), an "online now" light. Each of these is a good idea for a site that already works. First show that this one does.

## 8. Yours to decide
- Build the **day-3 reminder text** for unanswered proposals now, or wait for the numbers? (M6.) My advice: wait until about 20 proposals have ended.
- Couples who swapped numbers and then go quiet in the app are put back in the matching pool after 21 days, unless they said "going well" (M7). Keep, or protect them longer?
- Are the targets in sections 3 and 4 the right ones for you?
