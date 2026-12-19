// Round 28, UI step 6: the admin page. The one number with a 30-day line, funnel bars with the biggest drop marked,
// reports as Urgent / Waiting / Decided lately, tables stacked on a phone. Static guards (no browser, no database);
// the drawing, stacking and axe are in test/a11y/check.py (by hand), the numbers in test/e2e/e2e.test.js.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..','..',f),'utf8');
const admin=read('public/admin.html'),funnel=read('lib/funnel.js'),routes=read('routes/admin.js'),prod=read('PRODUCT.md');

test('the one number is the one in PRODUCT.md: chats that led to a meeting in the last 30 days, and it sits first on the page',()=>{
  assert.match(prod,/\*\*Chats that led to a meeting\*\*, in the last 30 days/);
  assert.match(funnel,/where connected_at>=now\(\)-interval '30 days' and meet_at is not null/);
  assert.ok(admin.indexOf('id="hero"')>0&&admin.indexOf('id="hero"')<admin.indexOf('<div id="stats">'));
  assert.match(admin,/chats led to a meeting in the last 30 days/);
});
test('the hero endpoint is for the admin only and returns counts and days, never a name or a phone number',()=>{
  assert.match(routes,/app\.get\('\/api\/admin\/hero',admin,wrap\(/);
  const hero=funnel.slice(funnel.indexOf('async function heroReport'),funnel.indexOf('return {funnelReport,heroReport}'));
  assert.ok(hero.length>200&&!/\b(name|phone|bio|photo|users)\b/.test(hero));
  assert.match(read('test/unit/wiring.test.js'),/GET \/api\/admin\/hero/);
});
test('the line has 30 days, is a named image for screen readers, and the page says how it differs from the figure',()=>{
  assert.match(funnel,/for\(let i=29;i>=0;i--\)/);
  assert.match(admin,/<svg id="herosvg"[^>]*role="img"/);
  assert.match(admin,/Meetings arranged each day over the last 30 days: /);
  assert.match(admin,/so the two can differ a little/);
});
test('funnel bars: one per step, the biggest drop is the lowest share of the step before, only among steps with 5 or more people before them, and never the optional photo',()=>{
  assert.match(admin,/steps\.filter\(\(\[l,k,of\]\)=>of&&k!=="photo"&&A\[of\]>=5&&A\[k\]<A\[of\]\)\.reduce\(\(m,x\)=>!m\|\|A\[x\[1\]\]\/A\[x\[2\]\]<A\[m\[1\]\]\/A\[m\[2\]\]\?x:m,null\)/);
  assert.match(admin,/el\("span","Biggest drop","tag"\)/);
  assert.match(admin,/Show the numbers for men and women/);// the table is kept
});
test('reports: Urgent (money, threats) first, then Waiting, then Decided lately from the activity log',()=>{
  assert.match(admin,/hot=c=>c==="money"\|\|c==="rude"/);
  assert.ok(admin.indexOf('"Urgent ("')>0&&admin.indexOf('"Urgent ("')<admin.indexOf('"Waiting ("')&&admin.indexOf('"Waiting ("')<admin.indexOf('"Decided lately ("'));
  assert.match(admin,/\^\(report\|user\):\(pause\|dismiss\)\$/);
  // the report decisions themselves still log these actions, which is what Decided lately reads
  assert.match(routes,/audit\('report:'\+q\.body\.action/);assert.match(routes,/audit\('user:'\+act/);
});
test('tables stack on a phone: every value carries its column name, the header row is hidden, and the colours work in dark mode',()=>{
  assert.match(admin,/else if\(head\[i\]\)d\.dataset\.l=head\[i\]/);
  assert.match(admin,/@media\(max-width:600px\)\{\.ft,\.ft tbody\{display:block\}/);
  assert.match(admin,/content:attr\(data-l\)/);
  assert.match(admin,/prefers-color-scheme:dark\)\{:root\{--urgc:#FF8DB8\}\}/);
});
