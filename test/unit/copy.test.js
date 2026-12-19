// Guards the wording fixed in round 9 (brand and copy). Quick: reads the page files and the code, no database.
// The rules behind these tests are in BRAND.md.
const {test,describe}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..','..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const index=read('public/index.html'),how=read('public/how-it-works.html');
const code=['routes','lib'].flatMap(d=>fs.readdirSync(path.join(root,d)).map(f=>[d+'/'+f,read(d+'/'+f)]));

describe('claims we can keep (BRAND.md)',()=>{
  test('Confirmed is described as an ID check, everywhere, and never as "spoken with"',()=>{
    for(const [n,t] of [['index',index],['how-it-works',how]]){
      assert.doesNotMatch(t,/spoken with/i,n+' says the team has spoken with the person');
      assert.doesNotMatch(t,/\bverified\b/i,n+' uses "verified" for Confirmed')}
    assert.match(how,/checked that person's Ghana Card/);
    assert.match(index,/Confirmed: our team checked this person's Ghana Card/)});
  test('no promise that nobody sees your number, and no "safe place" promise',()=>{
    assert.doesNotMatch(index,/Nobody sees your number/i);
    assert.match(index,/Your phone number is never shown to visitors\. A match gets it only if you both tap/); // round 31: the welcome line was removed at the owner's request; the Privacy notice still says it
    assert.doesNotMatch(index,/a safe place to meet/i)});
  test('the invite message is careful about what it promises and still carries the tag',()=>{
    assert.match(index,/a careful and private way to meet someone serious about marriage/);
    assert.match(index,/\/\?s=m/)});
  test('the Safety and Terms notices have no loose text outside a paragraph',()=>{
    const d=s=>index.slice(index.indexOf('<details id="'+s+'"'),index.indexOf('</details>',index.indexOf('<details id="'+s+'"')));
    for(const id of ['n1','n2']){const t=d(id);assert.doesNotMatch(t,/<\/p>\s*[A-Za-z]/,id+' has text after a closing </p>')}})});

describe('first screen and search',()=>{
  test('the home page has a search description that says who it is for and what it is',()=>{
    const m=/<meta name="description" content="([^"]+)"/.exec(index);assert.ok(m,'no meta description');
    assert.ok(m[1].length>=60&&m[1].length<=200,'length '+m[1].length);assert.match(m[1],/Marriage-minded/);assert.match(m[1],/Tamale/)});
  test('a visitor is told in plain words, on the page, that this is for people who want to marry',()=>{
    const m=/<p id="enonly">([^<]+)<\/p>/.exec(index);assert.ok(m);
    assert.match(m[1],/ready to marry/);assert.match(m[1],/Northern Region/)});
  test('the same way in is named everywhere: Join',()=>{
    assert.match(how,/Join N'Daliri\. It is free\./);assert.doesNotMatch(how,/Build my profile/);
    assert.match(index,/Join N'Daliri\. It is free\./)});
  test('the menu does not put the AI coach under "our team"',()=>{
    assert.doesNotMatch(index,/Help from our team/);assert.match(index,/<button type="button" class="msec member" id="mh2" aria-expanded="false" aria-controls="mg2">Matching and help<\/button>/)})});

describe('error messages a member can reach read like a person wrote them',()=>{
  const banned=['No account.','No chat here.'];
  test('the cold one-liners are gone from the server code',()=>{
    for(const [f,t] of code)for(const b of banned)assert.ok(!t.includes("error:'"+b+"'"),f+' still says "'+b+'"')});
  test('every error the server sends a member ends with a full stop and starts with a capital',()=>{
    for(const [f,t] of code){if(f==='routes/admin.js')continue;
      for(const m of t.matchAll(/error:\s*'((?:[^'\\]|\\.)*)'/g)){const e=m[1].replace(/\\'/g,"'");
        assert.match(e,/^[A-Z0-9]/,f+': '+e);assert.match(e,/[.?!]$/,f+': '+e)}}})});

describe('texts and the first chat line',()=>{
  test('the "match will not go ahead" text now says something kinder and still promises to keep looking',()=>{
    const t=read('routes/matches.js');assert.doesNotMatch(t,/will not go ahead/);assert.match(t,/did not work out this time\. We will keep looking for you\./)});
  test('every fixed text in the code fits one plain text message (160 characters with its prefix)',()=>{
    const F=require('../../lib/filters');
    for(const [f,t] of code)for(const m of t.matchAll(/text\([^,]+,\s*(['"])((?:(?!\1)[^\\]|\\.)*)\1/g)){
      const msg="N'Daliri: "+m[2].replace(/\\'/g,"'");if(/\$\{/.test(msg))continue;
      assert.equal(F.gsmSafe(msg),msg,f+': '+msg);assert.ok(msg.length<=160,f+' '+msg.length+': '+msg)}})});

describe('brand guide',()=>{
  test('BRAND.md exists and says what we may not promise',()=>{
    const b=read('BRAND.md');assert.match(b,/What we may promise/);assert.match(b,/"Verified"/);assert.match(b,/Dagbani speaker/)})});
