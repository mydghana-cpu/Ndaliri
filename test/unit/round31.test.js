// Round 31 (steps 1 and 2): the welcome page is about the site; profiles live on their own People page for visitors. Static guards; the drawing and axe are in test/a11y/check.py (by hand).
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..','..',f),'utf8');
const html=read('public/index.html'),prof=read('public/profiles.html');

test('the two lines the owner asked to remove are gone from the welcome',()=>{
  assert.doesNotMatch(html,/We write your profile for you/);
  assert.doesNotMatch(html,/Your number stays private until you choose to share it\./);
  assert.doesNotMatch(html,/class="muted guest" id="enonly"/);
});
test('the welcome has an About block that says who the site is for, and one Browse profiles button to #people',()=>{
  const w=html.match(/<div class="wel guest">[\s\S]*?<\/div>\n/)[0];
  assert.match(w,/<section class="about" aria-labelledby="abt"><h2 id="abt">About N'Daliri<\/h2>/);
  assert.match(w,/Tamale and the Northern Region[^<]*ready to marry/);
  assert.equal((w.match(/<a class="btn block" id="browse" href="#people">Browse profiles<\/a>/g)||[]).length,1);
  assert.match(w,/id="siguest"/);
});
test('visitors see the welcome or the list, never both: the list is hidden until #people and the welcome hides on it',()=>{
  assert.match(html,/body:not\(\.in\):not\(\.gp\) #plist/);
  assert.match(html,/body\.gp #welcome,body\.gp \.wel\{display:none\}/);
  assert.match(html,/classList\.toggle\("gp",!inn&&x==="people"\)/);
  assert.match(html,/if\(tab==="home"\)\{if\(inn\|\|x==="people"\)loadPeople\(\)\}/); // a visitor on the welcome page loads no profiles
});
test('the menu, the old /profiles.html link and the titles follow the new route',()=>{
  assert.match(html,/<a class="mi guest" href="#people">People<\/a>/);
  assert.match(prof,/url=\/#people/);assert.match(prof,/location\.replace\("\/#people"\)/);
  assert.match(html,/document\.body\.classList\.contains\("gp"\)\?"People":"Welcome"/);
});
test('the welcome no longer slides away after three seconds',()=>{
  assert.doesNotMatch(html,/nd_welcomed/);assert.doesNotMatch(html,/#welcome\.gone/);
});
