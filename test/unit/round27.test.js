// Round 27, UI step 5: filter bar and sheet, fit chips on cards, profile as a fact list, photo note.
// Static guards (no browser, no database). Clicking, sticky position and axe are in test/a11y/check.py (by hand).
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..','..',f),'utf8');
const html=read('public/index.html'),profiles=read('routes/profiles.js'),all=['server.js',...fs.readdirSync(path.join(__dirname,'..','..','routes')).map(f=>'routes/'+f)].map(read).join('\n');

test('filters only change what the member sees: they never call the server',()=>{
  assert.match(html,/const matchF=p=>p\.age>=FF\.min&&p\.age<=FF\.max&&\(!FF\.faith\|\|p\.religion===FF\.faith\)&&\(!FF\.marital\|\|p\.marital===FF\.marital\)&&\(!FF\.fresh\|\|p\.fresh\)&&\(!FF\.same\|\|sameFaith\(p\)\)/);
  assert.match(html,/These only change what you see\. Nobody is told\./);
  const block=html.slice(html.indexOf('// UI step 5 (round 27)'),html.indexOf('const make=(box,tag,text,cls)=>'));
  assert.ok(block.length>500&&!/api\(|fetch\(/.test(block));
});
test('the age range is the sign-up range (22 to 45) and the two sliders cannot cross',()=>{
  assert.match(html,/const AGE0=22,AGE1=45/);
  assert.match(html,/if\(FF\.min>FF\.max\)FF\.max=FF\.min/);
  assert.match(html,/if\(FF\.max<FF\.min\)FF\.min=FF\.max/);
  assert.match(read('routes/auth.js'),/a>=22&&a<=45/);
});
test('the sheet counts live, says when the count covers only the loaded pages, and applies however it is closed',()=>{
  assert.match(html,/"Show "\+n\+\(n===1\?" person":" people"\):"No one matches"/);
  assert.match(html,/This counts the people loaded so far\./);
  assert.match(html,/\$\("#fsheet"\)\.addEventListener\("close",\(\)=>\{loadPeople\(\)/);
  assert.match(html,/<label for="fmin">Youngest/);
  assert.match(html,/<label for="fmax">Oldest/);
});
test('an empty result says so and offers Clear filters',()=>{
  assert.match(html,/No one matches your filters\./);
  assert.match(html,/"Clear filters"/);
});
test('town and work stay off the list cards for members (round 21 data protection rule), and are not newly sent',()=>{
  assert.match(read('DATA-PROTECTION.md'),/town and work are shown only on the open profile/);
  // the fit chips use only what a card already has: faith and age
  assert.match(html,/const f=\[sameFaith\(p\)&&"Same faith as you",near\(p\)&&"Age within 3 years of yours"\]/);
  assert.ok(!/town[^;]{0,40}FF\.|FF\.[a-z]*town|FF\.work/.test(html));
  // step 5 changed no server file: the card list still comes from /api/profiles as before
  assert.match(profiles,/api\/profiles/);
});
test('fit chips are positive facts only (a tick), never a negative or a score',()=>{
  assert.match(html,/el\(r,"span","","\\u2713 "\+x\)/);
  assert.ok(!/Different faith|Too (old|young)|Not a match/i.test(html));
});
test('the open profile is a labelled fact list and never shows children or marriage timing',()=>{
  assert.match(html,/\["Marital status",MARITAL\[p\.marital\]\],\["Marriage view",POLY\[p\.polygamy\]\],\["Town",p\.town\],\["Faith",p\.religion\],\["Work",p\.work\]/);
  assert.match(html,/el\(box,"dl","facts"\)/);
  const facts=html.slice(html.indexOf('if(full){const rows='),html.indexOf('const tags=[MARITAL'));
  assert.ok(!/want_children|marry_when|children/.test(facts));
  assert.match(html,/Photos stay private\. You can swap photos in the chat, once you are both interested\./);
});
test('the sticky bar sits under the header and chips are 44 px',()=>{
  assert.match(html,/\.fchip\{flex:none;min-height:44px/);
  assert.match(html,/\$\("#fbar"\)\.style\.top=\(document\.querySelector\("header\.top"\)\.offsetHeight\|\|60\)\+"px"/);
  assert.ok(!/class="[^"]*member[^"]*"[^>]*id="fbar"/.test(html));// the .member class would override [hidden]
});
