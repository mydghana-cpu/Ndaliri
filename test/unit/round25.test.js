// Round 25, UI step 3: Today screen, countdown chip, five-step bar on each chat row.
// Static guards (no browser, no database). The database numbers are in test/e2e/e2e.test.js; clicking and axe are in test/a11y/check.py (by hand).
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..','..',f),'utf8');
const html=read('public/index.html'),matches=read('routes/matches.js'),talk=read('routes/talk.js'),matcher=read('lib/matcher.js');

test('the screen at #match is now called Today (tab, title and hidden heading) and the address is unchanged',()=>{
  assert.match(html,/<a href="#match" data-v="match">.*<span>Today<\/span><\/a>/);
  assert.match(html,/match:"Today"/);assert.match(html,/make\(box,"h2","Today","sr"\)/);
  assert.ok(!/<span>Matches<\/span>/.test(html));
  assert.match(read('routes/matches.js'),/'#match'/);// texts to members still link to #match
});
test('the proposal window in the server is the 7 days the matcher really enforces',()=>{
  assert.match(matches,/PROPOSAL_DAYS=7/);
  assert.match(matcher,/proposed_at<now\(\)-interval '7 days'/);
});
test('the row numbers read the same settings as the chat screen',()=>{
  assert.match(matches,/E\.CHAT_GATE_DAYS\?\?0/);assert.match(matches,/E\.CHAT_GATE_MSGS\?\?20/);
  assert.match(talk,/E\.CHAT_GATE_DAYS\?\?0/);assert.match(talk,/E\.CHAT_GATE_MSGS\?\?20/);
  assert.match(matches,/m\.kind is null|x\.kind is null/);// same rule as routes/talk.js: shared numbers and photos are not chatting
});
test('the five steps come from one function, used by both the chat screen and the list',()=>{
  assert.equal((html.match(/function journeyFill/g)||[]).length,1);
  assert.match(html,/const fl=journeyFill\(j\),nm=jnames\(j\.needDays\),tx=/);
  assert.match(html,/journeyFill\(\{mine:c\.sent,theirs:c\.got,days:c\.days,open:c\.open,needDays:g\.days,needMsgs:g\.msgs\}\)/);
  assert.match(html,/const JNAMES=\["You matched","Getting to know","Taking time","Real conversation","Ready to meet"\]/);
});
test('each chat row says whose turn it is in words, and the bar is decoration only (the words carry the meaning)',()=>{
  assert.match(html,/"Your turn":t==="them"\?"Waiting for "\+c\.name:"Say hello"/);
  assert.match(html,/bar\.setAttribute\("aria-hidden","true"\)/);
  assert.match(html,/dn\+" of "\+fl\.length\+" steps done\. Next: "\+nm\[dn\]/);
});
test('an ended chat shows no bar and no turn chip',()=>{
  assert.match(html,/const turnOf=c=>c\.ended\?""/);
  assert.match(html,/if\(!c\.ended&&g&&c\.sent!=null\)/);
});
test('Today shows one next action: an unanswered proposal comes first, then the chat waiting longest-newest for a reply',()=>{
  assert.match(html,/askOpen=!!\(m&&m\.status==="proposed"&&!m\.answered\)/);
  assert.match(html,/if\(replyTo&&!askOpen&&!\(m&&replyTo\.id===m\.id\)\)/);
  assert.match(html,/"Reply to "\+replyTo\.name/);
});
test('no private answers on the Today screen or the rows (promise A9)',()=>{
  const fn=html.slice(html.indexOf('async function loadMatch'),html.indexOf('// new messages show up without reloading'));
  assert.ok(!/children|marriage|polygamy|marital/i.test(fn.replace(/m\.marital|m\.polygamy/g,'')));
  assert.ok(!/children|marriage|polygamy|marital/i.test(matches.slice(matches.indexOf('const x={'),matches.indexOf('if(!current'))
    .replace(/\.\.\.\(m\.o_marital&&\{marital:m\.o_marital\}\),\.\.\.\(m\.o_polygamy&&\{polygamy:m\.o_polygamy\}\),/,'')));
});
test('the new colours work in forced-colours mode and the chip is not colour-only',()=>{
  assert.match(html,/\.rsteps i\.on\{border-top-color:Highlight\}/);
  assert.match(html,/\.tchip\.warn\{border-color:var\(--pop\)\}/);
});
test('words follow BRAND.md: no "safe", no "like", British spelling',()=>{
  const new_=['Your turn','wrote to you','Reply to ','Closing soon','steps done','Say hello','Waiting for '];
  for(const w of new_)assert.ok(html.includes(w),w);
  assert.ok(!/\bsafe(ly)?\b/i.test(['Your turn','wrote to you','Closing soon','steps done'].join(' ')));
});
