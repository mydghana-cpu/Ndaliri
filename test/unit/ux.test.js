// Guards the first-use fixes of round 12 (UX). Quick: reads the page files, no database, no browser.
const {test,describe}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..','..',f),'utf8');
const index=read('public/index.html'),css=read('public/coach.css');

describe('first use (UX, round 12)',()=>{
  test('a returning visitor has a words-only way to sign in, on the first page, with a big enough tap area',()=>{
    assert.match(index,/<p class="muted guest" id="siguest">Already a member\? <a href="#signin">Sign in<\/a><\/p>/);
    assert.match(css,/#siguest a\{display:inline-block;padding:12px 6px/)});
  test('the link target is one the page already routes to',()=>{
    assert.match(index,/x==="signin"&&!inn/)});
  test('a new member is told what happens next, and that it can take a few days',()=>{
    const m=/<div id="nextstep" class="fcard2" hidden>([\s\S]*?)<\/div>\s*<\/div>/.exec(index)||/<div id="nextstep" class="fcard2" hidden>([\s\S]*?)<div class="actions">/.exec(index);assert.ok(m,'no next-step card');
    assert.match(m[1],/Your profile is ready/);assert.match(m[1],/Interested/);assert.match(m[1],/This can take a few days/);
    assert.match(index,/<a class="btn" href="#home">See people<\/a><a class="btn alt" href="#match">My matches<\/a>/)});
  test('the card shows only right after the interview, and goes away once used',()=>{
    assert.match(index,/\$\("#nextstep"\)\.hidden=!fresh;/);
    assert.match(index,/\$\("#nextstep"\)\.addEventListener\("click",e=>\{if\(e\.target\.closest\("a"\)\)\$\("#nextstep"\)\.hidden=true\}\)/)});
  test('waiting screens say how long: matching can take days, the answer window is counted down from the real start (round 25)',()=>{
    assert.match(index,/We are looking for your match\. This can take a few days\. We will text you\./);
    assert.match(index,/We are waiting for their answer\. We will text you\./);
    assert.match(index,/chip\(c,leftTxt\(m\.daysLeft,true\)/);assert.match(index,/chip\(c,leftTxt\(m\.daysLeft\)/);
    assert.ok(!/You have 7 days to answer|for up to 7 days/.test(index),'a fixed 7 would be wrong on day 3')});
  test('the 7 days in the page match the 7 days in the matcher',()=>{
    assert.match(read('lib/matcher.js'),/proposed_at<now\(\)-interval '7 days'/)});
  test('the research script for real members exists and has the tasks',()=>{
    const t=read('UX-TEST.md');assert.match(t,/Three of five/i);assert.match(t,/think aloud/i);assert.match(t,/WhatsApp's own browser/)})});

// Round 13 (product manager): first-chat help (U5) and the product page. Quick: reads the files only.
describe('first chat help (round 13, U5)',()=>{
  const {chatBlock}=require('../../lib/filters');
  const openers=(()=>{const m=/const OPENERS=(\[[^\]]*\]);/.exec(index);assert.ok(m,'no OPENERS list in the page');return JSON.parse(m[1])})();
  test('there are three short, easy opening questions',()=>{
    assert.equal(openers.length,3);
    for(const t of openers){assert.match(t,/\?$/);assert.ok(t.length<=36,'too long for one line on a small phone: '+t)}
    assert.equal(new Set(openers).size,3)});
  test('every opening question passes the chat filter, so a member can send it as it is',()=>{
    for(const t of openers)assert.equal(chatBlock(t),null,t)});
  test('no opening question asks for contact details, money or a photo (the filter only catches digits, so this is the rule)',()=>{
    for(const t of openers)assert.doesNotMatch(t,/phone|number|whatsapp|call|contact|address|email|momo|money|send|pay|photo|picture|church|mosque|religion|salary|earn/i,t)});
  test('a question fills the message box and does not send by itself',()=>{
    assert.match(index,/OPENERS\.forEach\(t=>\{const b=document\.createElement\("button"\);b\.type="button";b\.textContent=t;b\.onclick=\(\)=>\{inp\.value=t;inp\.focus\(\)\}/)});
  test('the common-ground line is the same one the proposal shows, and is put in as text, never as markup',()=>{
    assert.match(index,/k\.textContent="What you have in common";const c=document\.createElement\("p"\);c\.textContent=m\.common/);
    assert.doesNotMatch(index,/\.innerHTML\s*=[^;]*m\.common/)});
  test('it shows only while nobody has written, and steps aside while the member types',()=>{
    assert.match(index,/if\(!x\.med\)talked=true;/);
    assert.match(index,/const sync=\(\)=>\{op\.hidden=talked\|\|typing\};/);
    assert.match(index,/inp\.addEventListener\("focus",\(\)=>\{typing=true;sync\(\)\}\);inp\.addEventListener\("blur",\(\)=>\{typing=false;sync\(\)\}\)/);
    assert.match(index,/sync\(\);if\(added&&\(first\|\|near\|\|mine\)\)list\.scrollTop=list\.scrollHeight;/);
    assert.match(css,/\.opener\[hidden\]\{display:none\}/)});
  test('the welcome line from the server is still the only thing the server writes at the start',()=>{
    assert.match(read('lib/chatcore.js'),/You both said yes\. Take your time, and share your number only when you are ready\./)})});

describe('the product page (round 13)',()=>{
  const prod=read('PRODUCT.md'),admin=read('public/admin.html');
  test('it names the one number and where to read it on the admin page',()=>{
    assert.match(prod,/\*\*Chats that led to a meeting\*\*/);assert.match(prod,/chats led to a meeting/)});
  test('every admin heading and line it points at really exists on the admin page',()=>{
    for(const s of ['Where do members get stuck?','Waiting for a first proposal','What happens to proposals','Do chats get going?','Do members come back?','Week by week','Nobody answered in 7 days','chats led to a meeting','Codes per new member','Ready to be matched now','Came back after a week','both people wrote in','have had no message for a week and no meeting agreed','Said it is going well']){
      assert.ok(admin.toLowerCase().includes(s.toLowerCase()),'the admin page has no "'+s+'"')}});
  test('it has the trial exit rules, the weekly routine, the decisions and the not-now list',()=>{
    for(const h of ['## 3. The one number that matters','## 4. When is the 20 to 30 person trial "done"?','## 5. Your 15 minutes each week','## 6. Decisions made','## 7. Not now'])assert.ok(prod.includes(h),h)});
  test('the meet-button swap is stamped in the code the number depends on',()=>{
    assert.match(read('routes/talk.js'),/update matches set meet_at=now\(\),numbers_at=coalesce\(numbers_at,now\(\)\) where id=\$1 and a_meet and b_meet and meet_at is null/)})});
