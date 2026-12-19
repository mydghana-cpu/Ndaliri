// Round 31 (step 3, R31-c): chat dock rework, phone first. Static guards; the real keyboard and phone must be checked by hand.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','..','public/index.html'),'utf8');

test('on a phone an open chat is a full screen with a solid background, sized to the visible area',()=>{
  assert.match(html,/\.dp\{position:fixed;left:0;right:0;top:var\(--vvt,0px\);bottom:auto;height:var\(--vvh,100dvh\)/);
  assert.match(html,/z-index:60;background:var\(--surface\)/);
});
test('the page behind is frozen and switched off while a phone chat is open, and released after',()=>{
  assert.match(html,/body\.dk-full\{overflow:hidden/);
  assert.match(html,/els\.forEach\(e=>\{if\(e\)e\.inert=true\}\)/);
  assert.match(html,/else if\(DK\.inert\)\{els\.forEach\(e=>\{if\(e\)e\.inert=false\}\)/);
  assert.match(html,/body\.dk-full #dheads\{display:none\}/);
});
test('the other chats are a row of heads under the title bar, with unread counts',()=>{
  assert.match(html,/\.dstrip\{display:flex/);
  assert.match(html,/aria-label","Your other chats"/);
  assert.match(html,/b\.onclick=\(\)=>\{if\(o!==id\)dockOpen\(o\)\}/);
});
test('the keyboard: the chat follows the visible area, the latest message stays in view, no auto-focus on a phone',()=>{
  assert.match(html,/st\.setProperty\("--vvh",Math\.round\(vh\)\+"px"\)/);
  assert.match(html,/document\.documentElement\.classList\.toggle\("kbopen",kb\)/);
  assert.match(html,/c\.scrollTop=c\.scrollHeight/);
  assert.match(html,/html\.kbopen \.dp \.wa \.send\{padding-bottom:10px\}/);
  assert.match(html,/\.dp \.wa \.send\{padding-bottom:calc\(10px \+ env\(safe-area-inset-bottom,0px\)\)\}/);
  assert.match(html,/if\(!matchMedia\("\(max-width:759px\)"\)\.matches\)inp\.focus/);
});
test('the phone Back button closes the chat and stays on the same page',()=>{
  assert.match(html,/history\.pushState\(\{dk:1\},""\)/);
  assert.match(html,/addEventListener\("popstate",\(\)=>\{if\(DK\.skip\)/);
  assert.match(html,/DK\.pushed=false;DK\.skip=true;history\.back\(\)/);
});
test('desktop keeps the side dock, narrower and shorter',()=>{
  assert.match(html,/flex:0 1 320px;min-width:0;padding:0;height:min\(460px/);
});
