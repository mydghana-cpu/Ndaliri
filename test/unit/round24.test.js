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
