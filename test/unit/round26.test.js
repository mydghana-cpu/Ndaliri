// Round 26, UI step 4: toast with Undo, held proposal answers, "sending..." on buttons, loaders.
// Static guards (no browser, no database). Clicking, timing and axe are in test/a11y/check.py (by hand).
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..','..',f),'utf8');
const html=read('public/index.html'),matches=read('routes/matches.js'),profiles=read('routes/profiles.js');

test('a yes or no to a proposal is held in the browser for a few seconds and only then sent',()=>{
  assert.match(html,/const UNDO_MS=6000/);
  assert.match(html,/function holdAnswer\(m,yes\)/);
  assert.match(html,/pend=\{id:m\.id,yes,send,t:setTimeout\(\(\)=>\{hideToast\(\);sendPend\(\)\},UNDO_MS\)\}/);
  // the answer buttons no longer call the server themselves
  assert.match(html,/const answer=\(to,label,cls,path,body\)=>button\(to,label,cls,async\(\)=>\{holdAnswer\(m,body\.yes\)\}\)/);
  assert.equal((html.match(/api\("\/api\/match\/answer"/g)||[]).length,1);// the one send lives in holdAnswer
});
test('a held answer is sent at once when the member leaves, hides the app or closes the page, and Undo sends nothing',()=>{
  assert.match(html,/addEventListener\("hashchange",\(\)=>\{sendPend\(\);hideToast\(\)\}\)/);
  assert.match(html,/addEventListener\("pagehide",\(\)=>\{sendPend\(true\)\}\)/);
  assert.match(html,/if\(document\.hidden\)sendPend\(true\)/);
  assert.match(html,/keepalive:!!ka/);
  assert.match(html,/function undoPend\(\)\{const p=pend;if\(!p\)return;pend=null;clearTimeout\(p\.t\)/);
  assert.ok(!/undoPend[^}]*api\(/.test(html));// Undo never calls the server
});
test('the held state shows words and an Undo button in the card, not the Yes and No buttons',()=>{
  assert.match(html,/const held=!!\(pend&&m&&pend\.id===m\.id\)/);
  assert.equal((html.match(/if\(held\)pending\(c\)/g)||[]).length,2);// both proposal cards
  assert.match(html,/Sending your yes\\u2026 You can undo it for a few seconds/);
});
test('the toast: one live region for screen readers, visible copy hidden from them, button at least 44 px, above the tab bar',()=>{
  assert.match(html,/<p id="say" class="sr" role="status"><\/p>/);
  assert.match(html,/<span id="toastt" aria-hidden="true">/);
  assert.match(html,/#toast button\{min-height:44px;min-width:44px/);
  assert.match(html,/nb=document\.querySelector\("\.tabbar"\)/);
  assert.match(html,/prefers-reduced-motion:reduce\)\{\.sk\{animation:none\}\}/);
});
test('Interested can be undone, except when both are interested (a chat opens and the other person is texted)',()=>{
  assert.match(html,/if\(r\.chat\)toast\("You are both interested\. Your chat with "\+p\.name\+" is open\.",\{label:"Open chat"/);
  assert.match(html,/else toast\("You are interested in "\+p\.name\+"\.",\{run:\(\)=>unlike\(p\)\}\)/);
  assert.match(html,/api\("\/api\/interest",\{id:p\.id,on:false\}\)/);
  assert.match(html,/!document\.querySelector\("dialog\[open\]"\)/);// no toast behind an open dialog
  // server facts the design relies on: taking an interest back only deletes the row; a mutual interest opens a chat and texts
  assert.match(profiles,/if\(!q\.body\.on\)\{await pool\.query\('delete from interests where from_id=\$1 and to_id=\$2'/);
  assert.match(profiles,/text\(o,"Someone you showed interest in is interested in you too/);
  assert.match(matches,/'Good news: your match said yes\./);// why the answer cannot be undone once sent
});
test('buttons that send say "Sending..." and put their words back on failure',()=>{
  assert.match(html,/function sending\(b,on,t\)/);
  assert.ok((html.match(/sending\(.{1,20}?,true\)/g)||[]).length>=5);// Interested x2, Let's meet, report, call request
  assert.match(html,/b\.setAttribute\("aria-busy","true"\)/);
});
test('loaders: the placeholders have a style, are hidden from screen readers and the busy flag is cleared',()=>{
  assert.match(html,/\.sk\{height:132px/);
  assert.match(html,/<div class="sk" aria-hidden="true"><\/div>/);
  assert.match(html,/make\(box,"div","","sk"\+\(cls\?" "\+cls:""\)\)\.setAttribute\("aria-hidden","true"\)/);
  assert.match(html,/finally\{b0\.removeAttribute\("aria-busy"\)/);
  assert.match(html,/finally\{b\.removeAttribute\("aria-busy"\)\}/);
});
test('the server was not changed for step 4 (answers still text at once, which is why they are held in the browser)',()=>{
  assert.match(matches,/await text\(await person\(otherId\),'Good news: your match said yes\. Sign in to give your answer\.'/);
  assert.ok(!/undo/i.test(matches));
});
