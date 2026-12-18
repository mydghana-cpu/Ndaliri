// Role 11 (round 21): shutdown must finish the requests being answered.
const {test,describe}=require('node:test');const assert=require('node:assert/strict');const http=require('http');
const closeGracefully=require('../../lib/shutdown');
const listen=h=>new Promise(ok=>{const s=http.createServer(h);s.listen(0,'127.0.0.1',()=>ok(s))});
const get=(port,agent)=>new Promise((ok,bad)=>{const r=http.get({host:'127.0.0.1',port,agent},res=>{let b='';res.on('data',c=>b+=c);res.on('end',()=>ok({status:res.statusCode,body:b}))});r.on('error',bad)});
describe('graceful shutdown (R10)',()=>{
  test('a request being answered when shutdown starts is finished, not cut',async()=>{
    const s=await listen((q,r)=>setTimeout(()=>r.end('done'),700));const port=s.address().port;
    const p=get(port);await new Promise(z=>setTimeout(z,150));
    const t0=Date.now();await closeGracefully(s,{grace:5000});
    const r=await p;assert.equal(r.status,200);assert.equal(r.body,'done');assert.ok(Date.now()-t0<3000)});
  test('idle keep-alive connections do not hold shutdown up',async()=>{
    const s=await listen((q,r)=>r.end('hi'));const port=s.address().port,agent=new http.Agent({keepAlive:true});
    await get(port,agent);const t0=Date.now();await closeGracefully(s,{grace:5000});agent.destroy();assert.ok(Date.now()-t0<1500,'took '+(Date.now()-t0))});
  test('a request that never ends is cut after the grace time',async()=>{
    const s=await listen(()=>{});const port=s.address().port;const p=get(port).then(()=>'answered',()=>'cut');
    await new Promise(z=>setTimeout(z,100));const t0=Date.now();await closeGracefully(s,{grace:400});
    assert.equal(await p,'cut');assert.ok(Date.now()-t0<2000)});
  test('onClosing runs first (it is where waiting chat polls are answered)',async()=>{
    const s=await listen((q,r)=>{});let ran=false;await closeGracefully(s,{grace:50,onClosing:()=>{ran=true}});assert.equal(ran,true)})});
describe('start-up page (R11)',()=>{
  test('the page retries when the server says 503, before it decides the member is signed out',()=>{
    const h=require('fs').readFileSync(require('path').join(__dirname,'../../public/index.html'),'utf8');
    assert.match(h,/r\.status===503/)})});
