// Round 24, UI step 1: six-box code entry. Static guards (no browser needed); the typing, paste and Backspace
// behaviour is exercised in test/a11y/check.py (run by hand).
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','..','public','index.html'),'utf8');
test('both code fields (sign-up and forgot password) get six boxes',()=>{
  assert.match(html,/codeBoxes\("#code","#vf"\)/);
  assert.match(html,/codeBoxes\("#scode","#snp"\)/);
});
test('the real code fields stay in the page, so the sign-up and sign-in code still reads them',()=>{
  assert.match(html,/<input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6"/);
  assert.match(html,/<input id="scode" inputmode="numeric" autocomplete="one-time-code" maxlength="6"/);
  assert.match(html,/code:\$\("#code"\)\.value/);
  assert.match(html,/code:\$\("#scode"\)\.value/);
});
test('each box is named, the group takes the visible label, and the first box accepts phone autofill',()=>{
  assert.match(html,/"Digit "\+\(i\+1\)\+" of 6"/);
  assert.match(html,/setAttribute\("aria-labelledby",lab\.id\)/);
  assert.match(html,/b\.autocomplete=i\?"off":"one-time-code"/);
});
test('six full digits do not send by themselves (a wrong try counts); focus moves to the next control',()=>{
  const fn=html.slice(html.indexOf('function codeBoxes'),html.indexOf('codeBoxes("#code"'));
  assert.ok(fn.includes('$(next).focus()'));
  assert.ok(!/\.click\(\)/.test(fn),'the boxes must not click Continue');
});
test('boxes are big enough to tap (56 px)',()=>{
  assert.match(html,/\.codeboxes input\{[^}]*height:56px/);
});
// UI step 2: "Let's meet" asks for three ticks in a sheet instead of the browser's confirm box.
test('Let\'s meet opens the sheet and no longer uses the browser confirm box',()=>{
  assert.match(html,/meet\.onclick=\(\)=>askSafe\(/);
  assert.ok(!/confirm\("Ask to meet/.test(html));
  assert.match(html,/<dialog id="safe" aria-labelledby="safet">/);
});
test('the sheet has exactly three ticks, starts switched off, and cannot be sent with one missing',()=>{
  const d=html.slice(html.indexOf('<dialog id="safe"'),html.indexOf('</dialog>',html.indexOf('<dialog id="safe"')));
  assert.equal((d.match(/type="checkbox"/g)||[]).length,3);
  assert.match(d,/id="safego" type="button" disabled>Ask to meet</);
  assert.match(html,/b\.disabled=!cs\.every\(x=>x\.checked\)/);
});
test('the safety lines match the Safety note (public place in daytime, tell someone, own transport) and avoid banned words',()=>{
  const d=html.slice(html.indexOf('<dialog id="safe"'),html.indexOf('</dialog>',html.indexOf('<dialog id="safe"')));
  assert.match(d,/busy public place, in daytime/);assert.match(d,/told a family member or friend/);assert.match(d,/own way there and back/);
  assert.ok(!/\bsafe(ly)?\b/i.test(d.replace('id="safe"','').replace('id="safego"','').replace('id="safet"','').replace('aria-labelledby="safet"','')),'BRAND.md: never "safe"');
});
test('the sheet closes on Esc, Not yet, the cross and a tap on the backdrop',()=>{
  assert.match(html,/#bye,#safe,#viewer/);
  assert.match(html,/<dialog id="safe"[^>]*><button type="button" class="ic" data-close aria-label="Close">/);
});
