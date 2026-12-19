// Round 31 (step 8, part 1): the menu in 3 groups and the Profile dropdowns as tap choices. Static guards; the look is checked by hand.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','..','public/index.html'),'utf8');
const menu=html.match(/<dialog id="menu"[\s\S]*?<\/dialog>/)[0];

test('the menu has exactly three groups',()=>{
  const heads=[...menu.matchAll(/<button type="button" class="msec[^"]*"[^>]*>([^<]*)<\/button>/g)].map(m=>m[1]);
  assert.deepEqual(heads,['Explore','Matching and help','Account and safety']);
});
test('every menu item is still there',()=>{
  for(const id of ['invite','auto','pub','coachbtn','plansbtn','idbtn','pausebtn','dl','so','inst'])assert.match(menu,new RegExp('id="'+id+'"'));
  for(const d of ['meet','counsel','contact'])assert.match(menu,new RegExp('data-help="'+d+'"'));
  for(const n of ['n0','n1','n2'])assert.match(menu,new RegExp('data-note="'+n+'"'));
  assert.match(menu,/data-delete/);assert.match(menu,/href="how-it-works\.html"/);
});
test('Delete my account is the last thing before Sign out, away from the safety links',()=>{
  assert.ok(menu.indexOf('data-delete')>menu.indexOf('data-note="n2"'));
  assert.ok(menu.indexOf('data-delete')<menu.indexOf('id="so"'));
});
test('the six Profile dropdowns get tap choices and the real select stays for loading and saving',()=>{
  assert.match(html,/\["dmarital","dkind","dpoly","dreligion","dkids","dwhen"\]\.forEach/);
  assert.match(html,/sel\.classList\.add\("sr","selhid"\)/);assert.match(html,/select\.selhid\{width:1px!important/);
  assert.match(html,/Object\.defineProperty\(sel,"value"/); // code that sets .value (loading, syncKind) redraws the choices
  assert.match(html,/b\.setAttribute\("aria-pressed",String\(sel\.value===o\.value\)\)/);
  assert.match(html,/sel\.dispatchEvent\(new Event\("change"/); // existing onchange (marriage kind) still runs
  for(const id of ['dmarital','dkind','dpoly','dreligion','dkids','dwhen'])assert.match(html,new RegExp('<select id="'+id+'"'));
});
test('the checklist button on Me still lands on the choices',()=>{
  assert.match(html,/g0\.classList\.contains\("choice"\)/);
});
test('Help and Contact us: no wrong fee line while the real one loads; a phone bottom sheet that scrolls; message box lifted above the keyboard',()=>{
  assert.match(html,/\$\("#hfee strong"\)\.textContent="";\$\("#hnote"\)\.value=""/);
  assert.match(html,/catch\(e\)\{\$\("#hfee strong"\)\.textContent="This is a paid service\./);
  assert.match(html,/#help,#rep,#ask\{width:100%;max-width:none;margin:auto 0 0;border-radius:20px 20px 0 0;max-height:calc\(100dvh - 24px\)/);
  assert.match(html,/\$\("#hnote"\)\.addEventListener\("focus"/);
});
test('the interview on a phone: the conversation fills the room and the answer box stays above the keyboard',()=>{
  assert.match(html,/body\.q #chat:not\(\[hidden\]\)\{display:flex;flex-direction:column;min-height:calc\(var\(--vvh,100dvh\)/);
  assert.match(html,/body\.q #chat \.send\{position:sticky;bottom:0/);
  assert.match(html,/html\.kbopen body\.q #chat \.send\{padding-bottom:8px\}/);
  assert.match(html,/\$\("#msg"\)\.addEventListener\("focus"/);
});
test('accessibility review fixes: head names are real text, journey rail named, photo step heading level, phone chat takes focus',()=>{
  assert.match(html,/dkb\(b,"span","sr","Chat with "\+c\.name/);
  assert.doesNotMatch(html,/b\.setAttribute\("aria-label","Chat with "\+c\.name/);
  assert.match(html,/rail\.hidden=true;jr\.append\(list,rail\)/);
  assert.match(html,/<div id="photostep" hidden>\n<h2>Add your photo<\/h2>/);
  assert.match(html,/<div class="shot" role="img" aria-label="Photo">/);
  assert.match(html,/if\(dockPhone\(\)\)\{const h=p\.querySelector\("\.wname"\)/);
});
test('each menu group is a button that opens and closes its items, closed to start with',()=>{
  const g=[...menu.matchAll(/<button type="button" class="msec[^"]*" id="(mh\d)" aria-expanded="false" aria-controls="(mg\d)">/g)];
  assert.equal(g.length,3);
  for(const [,h,c] of g)assert.match(menu,new RegExp('<div class="mgrp" id="'+c+'" role="group" aria-labelledby="'+h+'" hidden>'));
  assert.match(html,/function collapseMenu\(\)/);assert.match(html,/collapseMenu\(\);\$\("#menu"\)\.showModal\(\)/);
  assert.ok(menu.indexOf('id="so"')>menu.lastIndexOf('</div>')); // Sign out stays outside the groups
});
test('visitors still reach Privacy, Safety and Terms: the last group is not members-only',()=>{
  assert.match(menu,/<button type="button" class="msec" id="mh3"/);
  const g3=menu.slice(menu.indexOf('id="mg3"'));
  for(const n of ['n0','n1','n2'])assert.match(g3,new RegExp('<button type="button" class="mi" data-note="'+n+'"'));
});
test('Today: the in-page "are you sure?" replaces every browser pop-up, with Cancel focused first',()=>{
  assert.doesNotMatch(html,/[^a-zA-Z.]confirm\(/);
  assert.match(html,/function ask\(text,yes\)/);
  assert.match(html,/d\.showModal\(\);\$\("#askno"\)\.focus\(\)/);
  assert.match(html,/<dialog id="ask" aria-labelledby="askt">/);
  assert.match(html,/Change my mind/);
  assert.match(html,/body\.has-dock \.fcard2 \.actions\{padding-right:58px\}/);
});
test('welcome spacing: one even column, one shared gap, no leftover tab-bar space for visitors',()=>{
  assert.match(html,/--wg:clamp\(10px,2\.2dvh,26px\)/);
  assert.match(html,/\.wel\{flex:1;display:flex;flex-direction:column;gap:var\(--wg\)/);
  assert.match(html,/\.wel \.about\{margin:auto auto 0;padding:0\}/);
  assert.match(html,/body:not\(\.in\):not\(\.gp\) #home\{padding-bottom:6px\}/);
});
test('interview wording and the coach screen: no browser pop-ups, finish button says what it does, interviewer reacts then asks briefly',()=>{
  const coach=fs.readFileSync(path.join(__dirname,'..','..','public/coach.js'),'utf8');
  const prof=fs.readFileSync(path.join(__dirname,'..','..','routes/profiles.js'),'utf8');
  assert.doesNotMatch(coach,/confirm\(|alert\(/);
  assert.match(coach,/await ask\("Delete this summary and do the interview again\?"/);
  assert.match(html,/id="fin" type="button">Finish and write my profile<\/button>/);
  assert.match(prof,/in no more than about 20 words\. After the first message, begin each reply with a few kind words about what they just said/);
  assert.match(html,/<script src="\/coach\.js" defer><\/script>/); // the header-height script has its own tag
  assert.match(html,/<script>\{const h=document\.querySelector\("header\.top"\)/);
});
