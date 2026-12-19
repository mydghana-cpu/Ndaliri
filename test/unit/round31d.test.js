// Round 31 (step 4, R31-d): activity numbers on Today. The counting rule is tested here; the drawing is checked by hand (no database here).
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const pulse=require('../../lib/pulse');
const html=fs.readFileSync(path.join(__dirname,'..','..','public/index.html'),'utf8');

test('a count under 5 is "a few", zero is left out, 5 and more is shown as it is',()=>{
  assert.equal(pulse.soft(0),null);assert.equal(pulse.soft(-3),null);assert.equal(pulse.soft(undefined),null);
  for(const n of [1,2,3,4])assert.deepEqual(pulse.soft(n),{few:true});
  assert.deepEqual(pulse.soft(5),{n:5});assert.deepEqual(pulse.soft(212),{n:212});
});
test('counts come from the database once a minute and never expose a small number',async()=>{
  pulse.reset();let calls=0;const vals=[3,12,40,100,30];
  const pool={query:async()=>({rows:[{c:vals[calls++%5]}]})};
  const a=await pulse.counts(pool,1000);
  assert.deepEqual(a.newPeople,{few:true});assert.deepEqual(a.bothYes,{n:12});assert.deepEqual(a.looking,{n:40});assert.equal(a.photoPct,30);
  const n=calls;await pulse.counts(pool,1000+30000);assert.equal(calls,n); // inside a minute: no new queries
  await pulse.counts(pool,1000+61000);assert.ok(calls>n);
  pulse.reset();
});
test('the photo share is left out while there are fewer than 20 members',async()=>{
  pulse.reset();const vals=[9,9,9,10,5];let i=0;
  const r=await pulse.counts({query:async()=>({rows:[{c:vals[i++]}]})},5);assert.equal(r.photoPct,null);pulse.reset();
});
test('the Today strip is drawn from /api/pulse, shows only real numbers and says "a few" for small ones',()=>{
  assert.match(html,/fetch\("\/api\/pulse"\)/);
  assert.match(html,/const few=v=>v\.few\?"a few":String\(v\.n\)/);
  assert.match(html,/waiting for your reply/);
  assert.match(html,/pulsePaint\(box,waiting\)/);
  assert.match(html,/d\.hasPhoto===false&&d\.photoPct!=null/); // the photo note only for people without a photo
  assert.doesNotMatch(html,/profile views|viewed your profile/i); // views are not recorded, so none are claimed
});
test('the endpoint is for signed-in members only and uses the shared helper',()=>{
  const r=fs.readFileSync(path.join(__dirname,'..','..','routes/matches.js'),'utf8');
  assert.match(r,/app\.get\('\/api\/pulse',signedIn,wrap/);
});
