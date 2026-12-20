// Round 41: chat link blocking, number words next to digits, "GHC" money asks, no personal email in the paused message, first-chat opener placement.
const test=require('node:test'),assert=require('node:assert');
const fs=require('fs'),path=require('path');
const f=require('../../lib/filters');
const page=fs.readFileSync(path.join(__dirname,'../../public/index.html'),'utf8');
test('chat stops web links and short links',()=>{
  for(const t of ['https://bit.ly/abc123','see t.me/kofi','visit www.kofi.com','wa.me/233241234567','my page is kofi.com'])assert.ok(f.chatBlock(t),t);
  assert.equal(f.chatBlock('https://x.io').flag,false);
});
test('chat still allows ordinary talk, including app names',()=>{
  for(const t of ['I use WhatsApp a lot','Let us meet at Jubilee Park at 4pm Saturday','I pay my bills on time','Someone told me about this site','My brother is 25, my sister 22 and I am 30','one two three, see you at nine'])assert.equal(f.chatBlock(t),null,t);
});
test('a phone number written as digits mixed with number words is stopped',()=>{
  assert.ok(f.numberish('0two4 1two3 4five67'));
  assert.ok(!f.numberish('someone stone phone'));
});
test('GHC and "pay my bills" money asks are stopped',()=>{
  for(const t of ['help me with 200 ghc','send me ghc 50','can you pay my bills'])assert.ok(f.chatBlock(t)&&f.chatBlock(t).flag,t);
});
test('the paused-account message does not carry a personal email address',()=>{
  const line=page.split('\n').find(l=>l.includes('Your account is paused. '));assert.ok(line);assert.ok(!/@[a-z0-9.-]+\.[a-z]{2,}/i.test(line.split('Your account is paused.')[1].slice(0,160)));
});
test('the first-chat opener is placed outside the two-column grid (it was squeezed to 32px)',()=>{
  assert.ok(page.includes('op.append(k2,cs);jr.after(op)'));assert.ok(!page.includes('op.append(k2,cs);list.after(op)'));
});
