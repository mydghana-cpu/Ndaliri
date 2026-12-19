// Step 7: profile completeness ring, and the one-time "both said yes" moment (compact, per R29-d). Static guards; the drawing, focus, toast and axe are in test/a11y/check.py (by hand).
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..','..',f),'utf8');
const html=read('public/index.html'),plan=read('UI-BUILD-PLAN.md'),account=read('routes/account.js');

test('the ring is one group named by its heading; the drawing is hidden and the words carry the meaning',()=>{
  assert.match(html,/<div id="ring" class="fcard2 ringcard" role="group" aria-labelledby="ringh" hidden>/);
  assert.match(html,/<div class="ringsvg" aria-hidden="true">/);
  assert.match(html,/"Your profile is "\+pct\+"% complete"/);
});
test('seven things, equal weight, the two required marital answers among them, and the list shows only what is missing',()=>{
  const body=html.slice(html.indexOf('function ringPaint()'),html.indexOf('$("#dsave").onclick'));
  for(const w of ['Write your bio','marital status and polygamy','Add your photo','Add your faith','Add your town','Add your work','children and when'])assert.ok(body.includes(w),w);
  assert.match(body,/items\.filter\(x=>!x\[1\]\)\.forEach/);
  assert.match(body,/Math\.round\(done\/items\.length\*100\)/);
});
test('the ring reads only what /api/me already returns, and no new data is sent for it',()=>{
  for(const f of ['bio','town','religion','work','want_children','marry_when','marital','polygamy'])assert.match(account,new RegExp('select name,[^"]*\\b'+f+'\\b'),f);
  assert.match(html,/MEU=u;ringPaint\(\);/);
  assert.match(html,/MEPHOTO=true;ringPaint\(\)/);assert.match(html,/MEPHOTO=false;ringPaint\(\)/);
});
test('checklist buttons are at least 44 px and take you to the right field',()=>{
  assert.match(html,/\.ringlist \.more\{[^}]*min-height:44px/);
  for(const id of ['dmarital','dreligion','dtown','dwork'])assert.match(html,new RegExp('openSet\\("'+id+'"\\)'));
  assert.match(html,/const openSet=id=>\{\$\("#settings"\)\.hidden=false;/);
});
test('the both-said-yes moment is once per match on this device, a toast with Open chat, and the row stays compact',()=>{
  assert.match(html,/localStorage\.getItem\("nd_yes_"\+p\.id\)==="1"/);
  assert.match(html,/let seen=true;try\{/);// if storage is blocked it must not repeat on every refresh
  assert.match(html,/toast\("You and "\+p\.name\+" both said yes\.",\{label:"Open chat",run:\(\)=>dockOpen\(p\.id\)\}\)/);
  assert.match(html,/if\(yesMoment\(m\)\)c\.classList\.add\("cele"\)/);
  assert.match(html,/@media \(prefers-reduced-motion:reduce\)\{\.cele \.av\{animation:none\}\}/);
  assert.ok(!/class="[^"]*yesscreen|id="yes(full|screen)"/.test(html),'no full-screen page for this moment');
});
test('the plan marks step 7 as built and still says it is not a full-screen page',()=>{
  assert.match(plan,/\| 7 \| \*\*"You both said yes" moment\*\*.*\*\*Built, round 30\*\*/);
});
