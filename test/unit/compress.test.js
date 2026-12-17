// Round 9 (role 12, performance): compression and cache headers. No database needed.
const {test,describe,before,after}=require('node:test');
const assert=require('node:assert/strict');
const http=require('node:http'),zlib=require('node:zlib'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const express=require('express');
const C=require('../../lib/compress');

describe('accepts (which encoding the browser can read)',()=>{
  test('brotli is preferred, then gzip, else none',()=>{
    assert.equal(C.accepts('gzip, deflate, br'),'br');
    assert.equal(C.accepts('gzip, deflate'),'gzip');
    assert.equal(C.accepts('br'),'br');
    assert.equal(C.accepts('identity'),null);
    assert.equal(C.accepts(''),null);assert.equal(C.accepts(undefined),null)});
  test('"q=0" means refused',()=>{
    assert.equal(C.accepts('br;q=0, gzip'),'gzip');
    assert.equal(C.accepts('gzip;q=0'),null);
    assert.equal(C.accepts('br;q=0, gzip;q=0'),null)});
  test('upper case and spaces are fine; a wildcard allows gzip',()=>{
    assert.equal(C.accepts('GZIP , BR'),'br');
    assert.equal(C.accepts('*'),'gzip');
    assert.equal(C.accepts('*, gzip;q=0'),null)});
  test('with brotli switched off (JSON replies), only gzip is chosen',()=>{
    assert.equal(C.accepts('br, gzip',false),'gzip');
    assert.equal(C.accepts('br',false),null)});
});

// a small site in a temporary folder, with a big page, a tiny file, a page with no .html in its address, and a file outside the folder
let dir,outside,srv,base;
const big='<!doctype html><title>x</title>'+'<p>Hello N\'Daliri, a calm and hardworking person.</p>'.repeat(200);
const raw=(p,headers={},method='GET')=>new Promise((ok,bad)=>{
  const u=new URL(base);const r=http.request({host:u.hostname,port:u.port,path:p,method,headers},res=>{const b=[];res.on('data',d=>b.push(d));res.on('end',()=>ok({status:res.statusCode,headers:res.headers,body:Buffer.concat(b)}))});r.on('error',bad);r.end()});
before(async()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'nd-compress-'));dir=path.join(root,'public');outside=path.join(root,'secret.txt');
  fs.mkdirSync(path.join(dir,'sub'),{recursive:true});
  fs.writeFileSync(path.join(dir,'index.html'),big);fs.writeFileSync(path.join(dir,'about.html'),big+'<p>about</p>');
  fs.writeFileSync(path.join(dir,'tiny.js'),'let a=1');fs.writeFileSync(path.join(dir,'app.css'),'body{margin:0}\n'.repeat(200));
  fs.writeFileSync(path.join(dir,'sub','deep.js'),'console.log(1);\n'.repeat(200));
  fs.writeFileSync(path.join(dir,'photo.jpg'),Buffer.alloc(5000,7));fs.writeFileSync(outside,'TOP SECRET');
  const app=express();
  app.use(C.jsonReplies);
  app.use(C.staticFiles(dir));app.use(express.static(dir,{setHeaders:C.assetHeaders}));
  app.get('/json/big',(q,s)=>s.json({list:Array.from({length:300},(_,i)=>({id:i,name:'Member '+i,bio:'A kind person from the north.'}))}));
  app.get('/json/small',(q,s)=>s.json({ok:true}));
  app.get('/json/missing',(q,s)=>s.status(404).json({error:'No chat here.',pad:'x'.repeat(3000)}));
  srv=await new Promise(ok=>{const x=app.listen(0,'127.0.0.1',()=>ok(x))});base='http://127.0.0.1:'+srv.address().port;
});
after(()=>{srv.close();fs.rmSync(path.dirname(dir),{recursive:true,force:true})});

describe('staticFiles',()=>{
  test('brotli, gzip and plain all unpack to the same file; the compressed ones are much smaller',async()=>{
    const br=await raw('/',{'accept-encoding':'br, gzip'}),gz=await raw('/',{'accept-encoding':'gzip'}),id=await raw('/',{'accept-encoding':'identity'});
    assert.equal(br.headers['content-encoding'],'br');assert.equal(gz.headers['content-encoding'],'gzip');assert.equal(id.headers['content-encoding'],undefined);
    assert.equal(zlib.brotliDecompressSync(br.body).toString(),big);assert.equal(zlib.gunzipSync(gz.body).toString(),big);assert.equal(id.body.toString(),big);
    assert.ok(br.body.length<big.length*0.2&&gz.body.length<big.length*0.2,'compressed: '+br.body.length+' / '+gz.body.length+' of '+big.length);
    assert.equal(Number(br.headers['content-length']),br.body.length);
    assert.match(br.headers['content-type'],/^text\/html/);assert.match(br.headers.vary,/Accept-Encoding/i)});
  test('pages answer to their name without .html, and files in folders are found',async()=>{
    assert.equal((await raw('/about',{'accept-encoding':'identity'})).body.toString(),big+'<p>about</p>');
    assert.equal((await raw('/about.html',{'accept-encoding':'identity'})).status,200);
    assert.equal((await raw('/index.html',{'accept-encoding':'identity'})).status,200);
    assert.equal((await raw('/sub/deep.js',{'accept-encoding':'gzip'})).headers['content-encoding'],'gzip')});
  test('a tiny file is sent as it is (compressing it would save nothing)',async()=>{
    const r=await raw('/tiny.js',{'accept-encoding':'br, gzip'});assert.equal(r.headers['content-encoding'],undefined);assert.equal(r.body.toString(),'let a=1');assert.match(r.headers['content-type'],/javascript/)});
  test('a browser that refuses compression gets the plain file',async()=>{
    const r=await raw('/',{'accept-encoding':'br;q=0, gzip;q=0'});assert.equal(r.headers['content-encoding'],undefined);assert.equal(r.body.toString(),big)});
  test('a repeat visit gets "not changed" with no body; each encoding has its own tag',async()=>{
    const first=await raw('/',{'accept-encoding':'br'}),tag=first.headers.etag;assert.ok(tag);
    assert.equal(first.headers['cache-control'],'no-cache');
    const again=await raw('/',{'accept-encoding':'br','if-none-match':tag});assert.equal(again.status,304);assert.equal(again.body.length,0);
    const other=await raw('/',{'accept-encoding':'gzip','if-none-match':tag});assert.equal(other.status,200); // the brotli tag must not stand in for the gzip copy
    assert.notEqual(other.headers.etag,tag);
    assert.equal((await raw('/',{'accept-encoding':'br','if-none-match':'W/'+tag+', "other"'})).status,304);
    assert.equal((await raw('/',{'accept-encoding':'br','if-none-match':'"nope"'})).status,200)});
  test('HEAD sends the headers and no body',async()=>{
    const r=await raw('/',{'accept-encoding':'gzip'},'HEAD');assert.equal(r.status,200);assert.equal(r.body.length,0);assert.equal(r.headers['content-encoding'],'gzip')});
  test('only files found at start-up are served: no path can reach outside the folder',async()=>{
    for(const p of ['/../secret.txt','/%2e%2e/secret.txt','/..%2fsecret.txt','/sub/../../secret.txt','/%00','/index.html%00.js','/nope']){
      const r=await raw(p,{'accept-encoding':'identity'});assert.ok(r.status===404||r.status===400||r.status===403,p+' gave '+r.status);assert.ok(!r.body.toString().includes('TOP SECRET'),p)}});
  test('POST is not answered by the file server',async()=>{
    const r=await raw('/',{},'POST');assert.equal(r.status,404)});
});

describe('assetHeaders (long cache for fonts and pictures)',()=>{
  const h=f=>{const o={};C.assetHeaders({setHeader:(k,v)=>o[k]=v},f);return o['Cache-Control']};
  test('fonts: a year, never revalidated',()=>{assert.equal(h('/x/figtree-400.woff2'),'public, max-age=31536000, immutable')});
  test('pictures: a week',()=>{for(const f of ['a.jpg','a.JPG','a.png','a.webp','a.ico'])assert.equal(h(f),'public, max-age=604800',f)});
  test('anything else is left alone',()=>{assert.equal(h('a.zip'),undefined);assert.equal(h('a.js'),undefined)});
  test('served through express.static, a picture carries the header',async()=>{
    const r=await raw('/photo.jpg');assert.equal(r.status,200);assert.equal(r.headers['cache-control'],'public, max-age=604800')});
});

describe('jsonReplies',()=>{
  const decode=b=>JSON.parse(zlib.gunzipSync(b).toString());
  test('a big reply is gzipped, and unpacks to exactly the same data',async()=>{
    const g=await raw('/json/big',{'accept-encoding':'gzip'}),p=await raw('/json/big',{'accept-encoding':'identity'});
    assert.equal(g.status,200);assert.equal(g.headers['content-encoding'],'gzip');assert.match(g.headers['content-type'],/application\/json/);assert.match(g.headers.vary,/Accept-Encoding/i);
    assert.deepEqual(decode(g.body),JSON.parse(p.body.toString()));assert.equal(Number(g.headers['content-length']),g.body.length);
    assert.ok(g.body.length<p.body.length*0.2,g.body.length+' of '+p.body.length)});
  test('a small reply, or a browser that did not ask, gets the normal reply',async()=>{
    const s=await raw('/json/small',{'accept-encoding':'gzip'});assert.equal(s.headers['content-encoding'],undefined);assert.deepEqual(JSON.parse(s.body.toString()),{ok:true});
    const n=await raw('/json/big',{});assert.equal(n.headers['content-encoding'],undefined);assert.equal(JSON.parse(n.body.toString()).list.length,300);
    const q=await raw('/json/big',{'accept-encoding':'gzip;q=0'});assert.equal(q.headers['content-encoding'],undefined)});
  test('brotli is not used for JSON (gzip only), and the status code is kept',async()=>{
    const b=await raw('/json/big',{'accept-encoding':'br'});assert.equal(b.headers['content-encoding'],undefined);
    const e=await raw('/json/missing',{'accept-encoding':'gzip'});assert.equal(e.status,404);assert.equal(e.headers['content-encoding'],'gzip');assert.equal(decode(e.body).error,'No chat here.')});
});
