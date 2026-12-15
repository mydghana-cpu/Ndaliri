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
8. **Keep it only as long as needed.** Chats: 30 days. Sign-in codes: 10 minutes. Deleted account: profile, photo, interests, requests and chats removed. Accounts unused for 12 months: warn by text, then delete.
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
Safe browser headers (no framing, no sniffing, restricted content sources); writes from other websites refused; red warning on the admin page for weak secrets; admin activity log; consent date and notice version saved at sign-up; "Download my data" in the menu; admin page no longer downloads who-likes-whom; texts contain no links and no names of other members.

## Suggested next code changes (not yet done)
| Priority | Change | Why |
|---|---|---|
| High | Sessions that expire and can be cancelled (store a session number per member; change it on sign-out, password change and delete) | Today a stolen sign-in cookie works until it is deleted from the device |
| High | Different admin keys per person, and a lock-out after repeated wrong keys | One shared key means no way to tell who did what or to remove one person |
| High | Daily limit on sign-in codes per phone number | Stops someone running up your text bill or spamming a number |
| Medium | Show visitors only first name, age and headline (hide town, religion and work until signed in) | Less public exposure of sensitive details |
| Medium | "Block" button in chats, and "Pause my profile" | Lets members protect themselves without deleting |
| Medium | Delete or warn accounts unused for 12 months | Keeps less data, matches rule 8 |
| Medium | Encrypt photos before saving, and check backups are private | A database leak would not expose faces |
| Medium | Ask for a second check before the team confirms someone (ID or video call) | Fewer fake profiles |
| Low | Show members a "last data download / delete" note and a yearly privacy reminder | Transparency |

## Other ways to protect members
- Verify before trust: the "Confirmed" badge should mean a real call or ID check.
- Keep the safety tips visible (daytime, public place, tell someone, never send money). The money-request filter is there; add words like "airtime", "MoMo" and "gift card" if you see new scams.
- Act on reports quickly: pause first, ask questions after.
- Warn members that profiles and chats are never to be screenshotted or shared.
- Train anyone with admin access: never share numbers by WhatsApp or screenshot, and lock the admin page when done.
- Review this code once a year and after any incident.
