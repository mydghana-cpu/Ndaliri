// Shared code: compress (round 9, performance). Smaller replies and fewer repeat downloads for phones on slow networks.
//   jsonReplies    : compresses the JSON that routes send with s.json (gzip, only when the phone says it can read it and the reply is big enough)
//   staticFiles    : serves the site's text files (pages, scripts, styles) from memory, already compressed once at start-up (brotli and gzip),
//                    with an ETag so a repeat visit costs a tiny "not changed" answer instead of the whole page
//   assetHeaders   : long cache times for fonts and pictures, which hardly ever change
// Nothing here changes what is sent, only how many bytes it takes. No new package: it uses Node's own zlib.
const zlib=require('zlib'),fs=require('fs'),path=require('path'),crypto=require('crypto');

const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8'};
const MIN_BYTES=1024; // below this, compressing saves nothing worth the work

// Which encoding the browser accepts, from its Accept-Encoding header. Honours "q=0" (refused). Brotli is preferred when allowed, then gzip.
function accepts(header,allowBr=true){
  const ok={};
  for(const part of String(header||'').toLowerCase().split(',')){
    const [name,...ps]=part.trim().split(';');if(!name)continue;
    let q=1;for(const p of ps){const m=/^\s*q\s*=\s*([0-9.]+)\s*$/.exec(p);if(m)q=parseFloat(m[1])}
    ok[name.trim()]=q>0;
  }
  if(allowBr&&ok.br)return 'br';
  if(ok.gzip||(ok['*']&&ok.gzip!==false))return 'gzip';
  return null;
}

// JSON replies: s.json is wrapped. Small replies, and browsers that did not ask for compression, get the normal reply untouched.
function jsonReplies(q,s,next){
  const plain=s.json.bind(s);
  s.json=obj=>{
    const enc=accepts(q.headers['accept-encoding'],false);
    if(!enc||s.headersSent||s.getHeader('Content-Encoding'))return plain(obj);
    let body;try{body=Buffer.from(JSON.stringify(obj))}catch(e){return plain(obj)}
    if(body.length<MIN_BYTES)return plain(obj);
    zlib.gzip(body,{level:5},(err,gz)=>{ // done by Node's worker threads, so a big reply does not hold up other members
      if(s.headersSent)return;
      if(err){s.set('Content-Type','application/json; charset=utf-8');return s.end(body)}
      if(!s.getHeader('Content-Type'))s.set('Content-Type','application/json; charset=utf-8');
      s.vary('Accept-Encoding');s.set({'Content-Encoding':'gzip','Content-Length':gz.length});
      s.end(gz);
    });
    return s;
  };
  next();
}

// The site's text files, read and compressed once when the server starts. Keys are the web addresses they answer to.
function loadStatic(dir){
  const map=new Map();
  const walk=(d,rel)=>{
    for(const f of fs.readdirSync(d,{withFileTypes:true})){
      const full=path.join(d,f.name),r=rel+'/'+f.name;
      if(f.isDirectory()){walk(full,r);continue}
      const ext=path.extname(f.name).toLowerCase(),type=TYPES[ext];if(!type)continue;
      const raw=fs.readFileSync(full),tag=crypto.createHash('sha1').update(raw).digest('hex').slice(0,20);
      const e={type,raw,tag,
        gz:raw.length>=MIN_BYTES?zlib.gzipSync(raw,{level:9}):null,
        br:raw.length>=MIN_BYTES?zlib.brotliCompressSync(raw,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:11,[zlib.constants.BROTLI_PARAM_SIZE_HINT]:raw.length}}):null};
      map.set(r,e);
      if(ext==='.html'){map.set(r.slice(0,-5),e);if(r==='/index.html')map.set('/',e)} // /how-it-works answers like /how-it-works.html
    }};
  walk(dir,'');
  return map;
}

function staticFiles(dir){
  const files=loadStatic(dir);
  const mw=(q,s,next)=>{
    if(q.method!=='GET'&&q.method!=='HEAD')return next();
    let p;try{p=decodeURIComponent(q.path)}catch(e){return next()}
    const e=files.get(p);if(!e)return next(); // only files read at start-up are ever served from here, so no path from the browser touches the disk
    const enc=accepts(q.headers['accept-encoding'],true);
    const use=enc==='br'&&e.br?'br':enc&&e.gz?'gzip':null; // brotli or gzip when allowed and worth it
    const body=use==='br'?e.br:use==='gzip'?e.gz:e.raw;
    const etag='"'+e.tag+(use==='br'?'-br':use==='gzip'?'-gz':'')+'"';
    s.set({'Content-Type':e.type,'Cache-Control':'no-cache',ETag:etag}); // no-cache = ask every time, and the answer is a tiny 304 if nothing changed
    s.vary('Accept-Encoding');
    const inm=String(q.headers['if-none-match']||'');
    if(inm&&inm.split(',').some(x=>x.trim().replace(/^W\//,'')===etag))return s.status(304).end();
    if(use)s.set('Content-Encoding',use);
    s.set('Content-Length',body.length);
    s.end(q.method==='HEAD'?undefined:body);
  };
  mw.files=files;
  return mw;
}

// Fonts and pictures: kept by the phone for a long time. A font file never changes under the same name (a new font gets a new name).
// Pictures are kept for a week, so replacing one shows up within a week at most.
function assetHeaders(res,file){
  const ext=path.extname(file).toLowerCase();
  if(ext==='.woff2'||ext==='.woff')res.setHeader('Cache-Control','public, max-age=31536000, immutable');
  else if(['.png','.jpg','.jpeg','.webp','.ico','.gif','.avif'].includes(ext))res.setHeader('Cache-Control','public, max-age=604800');
}

module.exports={accepts,jsonReplies,staticFiles,assetHeaders,loadStatic,MIN_BYTES};
