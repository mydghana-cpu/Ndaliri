const {test,describe}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../../lib/matching');

// a repeatable "random" source so the tests do not depend on luck
const seeded=seed=>()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};

describe('shuffle',()=>{
  test('keeps every item and does not change the input',()=>{const a=[1,2,3,4,5,6,7,8],b=M.shuffle(a,seeded(1));assert.deepEqual([...b].sort(),a);assert.deepEqual(a,[1,2,3,4,5,6,7,8])});
  test('gives every order a fair chance (3 items, 6000 runs)',()=>{
    const rng=seeded(42),n={};for(let i=0;i<6000;i++){const k=M.shuffle([1,2,3],rng).join('');n[k]=(n[k]||0)+1}
    assert.equal(Object.keys(n).length,6);for(const k in n)assert.ok(n[k]>800&&n[k]<1200,k+' '+n[k])})});

describe('shortlist',()=>{
  const rows=Array.from({length:60},(_,i)=>({id:i+1}));
  test('best TOP first, in order, then EXPLORE from the rest',()=>{
    const l=M.shortlist(rows,10,5,seeded(7));assert.equal(l.length,15);
    assert.deepEqual(l.slice(0,10).map(x=>x.id),[1,2,3,4,5,6,7,8,9,10]);
    for(const x of l.slice(10))assert.ok(x.id>10);assert.equal(new Set(l.map(x=>x.id)).size,15)});
  test('fewer rows than TOP: everyone is shown',()=>{assert.equal(M.shortlist(rows.slice(0,4),10,5).length,4);assert.deepEqual(M.shortlist([],10,5),[])});
  test('the explore picks vary between runs, so a lower scorer is sometimes seen',()=>{
    const seen=new Set();for(let s=1;s<=40;s++)M.shortlist(rows,10,5,seeded(s)).slice(10).forEach(x=>seen.add(x.id));
    assert.ok(seen.size>35,'only '+seen.size+' different people were ever explored')});
  test('explore 0 means only the top',()=>assert.equal(M.shortlist(rows,10,0).length,10))});

describe('parseRatings',()=>{
  const others=[{id:5},{id:6},{id:7}];
  const reply=a=>'Here you go:\n'+JSON.stringify(a)+'\nThanks';
  test('reads a clean reply, even with words around it',()=>{
    const r=M.parseRatings(reply([{id:5,rating:'strong',for_person:'a',for_candidate:'b',check:'c'},{id:6,rating:'weak'}]),others);
    assert.equal(r.length,2);assert.equal(r[0].other,others[0]);assert.equal(r[0].rating,'strong');assert.equal(r[0].for_candidate,'b')});
  test('drops people we never offered, and unknown ratings',()=>{
    const r=M.parseRatings(reply([{id:99,rating:'strong'},{id:6,rating:'amazing'},{id:7,rating:'possible'}]),others);
    assert.deepEqual(r.map(x=>x.other.id),[7])});
  test('ids may arrive as strings',()=>assert.equal(M.parseRatings(reply([{id:'5',rating:'weak'}]),others).length,1));
  test('a person listed twice is kept once',()=>assert.equal(M.parseRatings(reply([{id:5,rating:'strong'},{id:5,rating:'weak'}]),others).length,1));
  test('junk items are skipped, not fatal',()=>assert.equal(M.parseRatings(reply([null,'x',3,{id:5,rating:'weak'}]),others).length,1));
  test('a reply with no list, broken JSON or an empty reply throws, so the call counts as failed',()=>{
    for(const bad of ['I cannot help with that','[{"id":5,','','][',null,'{"id":5}'])assert.throws(()=>M.parseRatings(bad,others),undefined,String(bad))})});

describe('proposalOrder / hasRoom',()=>{
  const TIERS={free:{rank:0,matches:3},plus:{rank:1,matches:8},premium:{rank:2,matches:Infinity}};
  const info=new Map([[1,{tier:'free',used:0}],[2,{tier:'free',used:0}],[3,{tier:'premium',used:0}],[4,{tier:'plus',used:0}]]);
  const m=(id,a,b,rating,liked,created)=>({id,a,b,rating,liked,created_at:created});
  test('mutual interest first, then higher tier, then strong, then oldest',()=>{
    const ready=[m(1,1,2,'possible',0,'2026-01-01'),m(2,1,2,'strong',0,'2026-01-03'),m(3,3,2,'possible',0,'2026-01-02'),m(4,4,2,'possible',0,'2026-01-02'),m(5,1,2,'possible',1,'2026-01-05'),m(6,1,2,'strong',0,'2026-01-02')];
    assert.deepEqual(M.proposalOrder(ready,info,TIERS).map(x=>x.id),[5,3,4,6,2,1])});
  test('does not change the list it was given',()=>{const r=[m(1,1,2,'possible',0,'2026-01-02'),m(2,1,2,'strong',0,'2026-01-01')];M.proposalOrder(r,info,TIERS);assert.equal(r[0].id,1)});
  test('unknown members count as free',()=>{assert.deepEqual(M.proposalOrder([m(1,8,9,'possible',0,'2026-01-01'),m(2,3,9,'possible',0,'2026-01-02')],info,TIERS).map(x=>x.id),[2,1])});
  test('room: free members stop at their monthly number, premium never does',()=>{
    const i=new Map([[1,{tier:'free',used:2}],[2,{tier:'free',used:3}],[3,{tier:'premium',used:500}]]);
    assert.equal(M.hasRoom(i,TIERS,1),true);assert.equal(M.hasRoom(i,TIERS,2),false);assert.equal(M.hasRoom(i,TIERS,3),true);assert.equal(M.hasRoom(i,TIERS,99),true)})});

describe('worthACall',()=>{
  const day=86400000,now=Date.UTC(2026,11,16);
  test('enough new candidates always go',()=>assert.equal(M.worthACall(3,new Date(now-day),{now}),true));
  test('someone never rated goes even with one candidate',()=>assert.equal(M.worthACall(1,null,{now}),true));
  test('a recent call plus only a few candidates waits',()=>{assert.equal(M.worthACall(2,new Date(now-day),{now}),false);assert.equal(M.worthACall(1,new Date(now-2*day),{now}),false)});
  test('the wait ends after the set number of days',()=>{assert.equal(M.worthACall(1,new Date(now-3*day),{now}),true);assert.equal(M.worthACall(1,new Date(now-3*day+1),{now}),false);assert.equal(M.worthACall(2,new Date(now-10*day),{now,days:14}),false)});
  test('the limits can be changed',()=>{assert.equal(M.worthACall(5,new Date(now-day),{now,min:6}),false);assert.equal(M.worthACall(1,new Date(now-day),{now,min:1}),true)})});
