// Shared code: core. Moved out of server.js unchanged; see REVIEW.md ("Round 5").
const {Pool}=require('pg');
const crypto=require('crypto');
const rateLimit=require('express-rate-limit');
const E=process.env;
const {phoneOf}=require('./filters');
module.exports=function(ctx){
const SSL=E.DATABASE_URL&&!/localhost|127\.0\.0\.1/.test(E.DATABASE_URL)?{rejectUnauthorized:E.DB_SSL_STRICT==='1'}:false; // set DB_SSL_STRICT=1 once your database host's certificate is trusted
// statement_timeout: one stuck query can no longer hold a connection (and so the whole site) forever. connectionTimeoutMillis: when every connection
// is busy, a request waits at most this long and then fails with a clear error instead of hanging.
const pool=new Pool({connectionString:E.DATABASE_URL,ssl:SSL,max:+E.PG_POOL||10,statement_timeout:+E.PG_STATEMENT_MS||30000,connectionTimeoutMillis:+E.PG_WAIT_MS||10000});
pool.on('error',e=>console.error('db pool',e.message)); // an idle connection dropping must not crash the site
process.on('unhandledRejection',e=>console.error('unhandled',e&&e.message||e));
const PK=E.PHOTO_KEY&&E.PHOTO_KEY.length>=24?require('crypto').createHash('sha256').update(E.PHOTO_KEY).digest():null;
const WEAK=!E.SESSION_SECRET||E.SESSION_SECRET.length<24||/change-me/i.test(E.SESSION_SECRET);
const WEAKADMIN=!E.ADMIN_KEY||E.ADMIN_KEY.length<12||/change-me/i.test(E.ADMIN_KEY);
const secWarnings=()=>{const w=[];
  if(WEAK)w.push('SESSION_SECRET is missing, short or still the example text. Anyone who knows it can sign in as any member. Set a long random one in Render (at least 24 characters).');
  if(WEAKADMIN)w.push('ADMIN_KEY is missing, short or still the example text. Set a long private one in Render (at least 12 characters).');
  if(!PK)w.push('PHOTO_KEY is not set, so photos are saved without protection. Add a long private PHOTO_KEY (at least 24 characters) in Render, and keep a copy somewhere safe: without it, saved photos cannot be opened.');
  return w};
secWarnings().forEach(x=>console.error('SECURITY WARNING:',x));
// On Render (or NODE_ENV=production) the app refuses to start with a weak or missing secret, instead of quietly running unsafe.
if(E.NODE_ENV==='production'||E.RENDER){
  const bad=[...secWarnings(),...(E.ARKESEL_API_KEY?[]:['ARKESEL_API_KEY is not set, so sign-in codes would only be printed in the server log.']),...(E.ANTHROPIC_API_KEY?[]:['ANTHROPIC_API_KEY is not set.']),...(E.DATABASE_URL?[]:['DATABASE_URL is not set.'])];
  if(bad.length){console.error('REFUSING TO START. Fix these in your Render environment settings:\n- '+bad.join('\n- '));process.exit(1)}
}
const CSP="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; media-src 'self' blob: data:; connect-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";
// safe browser headers on every reply, and refuse writes that come from another website
const secure=(q,s,next)=>{
  s.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'geolocation=()','Strict-Transport-Security':'max-age=15552000','Content-Security-Policy':CSP});
  if(q.method!=='GET'&&q.method!=='HEAD'&&q.headers.origin){let h;try{h=new URL(q.headers.origin).host}catch(e){}if(h!==q.headers.host)return s.status(403).json({error:'Request blocked.'})}
  next()};
// Sign-in cookie: id.sessionNumber.issuedAt.remember.signature. It expires (90 days if 'remember me', otherwise 1 day) and stops working
// the moment the member's session number changes (sign-out, new password, pause by the team).
const tokSig=(id,sv,iat,r)=>require('crypto').createHmac('sha256',E.SESSION_SECRET||'dev').update('sess|'+[id,sv,iat,r].join('.')).digest('hex');
const readTok=req=>{const m=(req.headers.cookie||'').match(/(?:^|;\s*)nd=(\d+)\.(\d+)\.(\d+)\.([01])\.([a-f0-9]{64})(?:;|$)/);if(!m)return null;
  const [,id,sv,iat,r,sig]=m,want=tokSig(id,sv,iat,r),age=Date.now()/1000-(+iat);
  if(sig.length!==want.length||!require('crypto').timingSafeEqual(Buffer.from(sig),Buffer.from(want)))return null;
  if(age<-60||age>(r==='1'?90*86400:86400))return null;return{id:+id,sv:+sv}};
const sessionCheck=async(q,s,next)=>{const t=readTok(q);
  if(t){try{const r=await pool.query('select sess from users where id=$1',[t.id]);if(r.rows[0]&&r.rows[0].sess===t.sv)q._uid=t.id}catch(e){console.error('session check',e.message);
    // the database did not answer: say so, instead of letting the member look signed out (R11)
    return s.status(503).json({error:'We are having a short problem. Please try again in a minute.'})}}
  next()};
const sign=v=>crypto.createHmac('sha256',E.SESSION_SECRET||'dev').update(v).digest('hex');
const uid=req=>req._uid||null;
// Rate limits live in Postgres, so they are shared by every server instance and survive restarts.
// Signed-in calls are counted per account. Sign-up and sign-in calls are counted per phone number, with only a wide per-IP backstop,
// because many people on a mobile network share one IP address.
class PgStore{
  constructor(prefix){this.prefix=prefix}
  init(o){this.secs=o.windowMs/1000}
  async increment(key){
    const r=await pool.query(`insert into rate_hits(k,n,reset_at) values($1,1,now()+make_interval(secs=>$2)) on conflict(k) do update set n=case when rate_hits.reset_at<=now() then 1 else rate_hits.n+1 end,reset_at=case when rate_hits.reset_at<=now() then now()+make_interval(secs=>$2) else rate_hits.reset_at end returning n,reset_at`,[this.prefix+key,this.secs]);
    return{totalHits:r.rows[0].n,resetTime:new Date(r.rows[0].reset_at)}}
  async decrement(key){await pool.query('update rate_hits set n=greatest(0,n-1) where k=$1',[this.prefix+key])}
  async resetKey(key){await pool.query('delete from rate_hits where k=$1',[this.prefix+key])}
}
let limCount=0;
const mkLim=(n,keyGenerator,extra={})=>rateLimit({windowMs:600000,max:n,standardHeaders:true,legacyHeaders:false,passOnStoreError:true,store:new PgStore('l'+(++limCount)+':'),keyGenerator,message:{error:'Too many tries. Please wait a few minutes.'},...extra});
const byAccount=q=>q._uid?'u'+q._uid:'i'+q.ip;
const byPhone=q=>{const p=phoneOf(q.body&&q.body.phone);return p?'p'+p:'i'+q.ip};
const byIp=q=>'i'+q.ip;
const lim=n=>mkLim(n,byAccount);
const limPhone=n=>[mkLim(n,byPhone),mkLim(+E.IP_BACKSTOP||300,byIp)];
const signedIn0=(q,s,next)=>{q.me=uid(q);if(!q.me)return s.status(401).json({error:'Please sign in first.'});next()};
const wrap=f=>(q,s)=>f(q,s).catch(e=>{console.error(e);s.status(500).json({error:'Something went wrong. Please try again.'})});
const scrypt=require('util').promisify(crypto.scrypt);
const hashPw=async pw=>{const salt=crypto.randomBytes(16);return salt.toString('hex')+':'+(await scrypt(pw,salt,32)).toString('hex')};
const okPw=async(pw,h)=>{const [sa,k]=String(h||'').split(':');if(!sa||!k)return false;const d=await scrypt(String(pw),Buffer.from(sa,'hex'),32),b=Buffer.from(k,'hex');return d.length===b.length&&crypto.timingSafeEqual(d,b)};
const pwOk=p=>typeof p==='string'&&p.length>=8&&p.length<=100;
const setSess=(s,id,remember,sv)=>{const iat=Math.floor(Date.now()/1000),r=remember?1:0;s.setHeader('Set-Cookie',`nd=${id}.${sv||0}.${iat}.${r}.${tokSig(id,sv||0,iat,r)}; HttpOnly; Secure; SameSite=Lax; Path=/${remember?`; Max-Age=${90*86400}`:''}`)};
// Everything the admin does to a member is written down, so there is a record of who did what and when
const audit=(action,target,detail)=>pool.query('insert into audit(action,target,detail) values($1,$2,$3)',[action,target==null?null:String(target),detail==null?null:String(detail).slice(0,300)]).catch(e=>console.error('audit',e.message));
const LOCK_MIGRATE=7400,LOCK_MATCH=7401;
async function withLock(key,fn,wait){
  const c=await pool.connect();let got=false,ok=true;
  try{got=wait?(await c.query('select pg_advisory_lock($1)',[key]),true):(await c.query('select pg_try_advisory_lock($1) ok',[key])).rows[0].ok;if(!got)return false;await fn(c);return true}
  finally{if(got){try{await c.query('select pg_advisory_unlock($1)',[key])}catch(e){ok=false}}c.release(!ok)}
}
// Daily counters for the admin funnel page: numbers only, never a member id or a phone number. count() adds to today's number
// (a code was texted, an account was made); setCount() stores a reading taken by the hourly run (members, active members).
const count=(k,by=1)=>pool.query('insert into daily_counts(day,k,n) values(current_date,$1,$2) on conflict(day,k) do update set n=daily_counts.n+$2',[k,by]).catch(e=>console.error('count',e.message));
const setCount=(k,n)=>pool.query('insert into daily_counts(day,k,n) values(current_date,$1,$2) on conflict(day,k) do update set n=$2',[k,n]);
const signedIn=(q,s,next)=>{q.me=uid(q);if(!q.me)return s.status(401).json({error:'Please sign in first.'});next()};
  return {secure,sessionCheck,pool,lim,wrap,uid,signedIn0,mkLim,byIp,limPhone,sign,pwOk,hashPw,setSess,okPw,secWarnings,audit,count,setCount,withLock,LOCK_MATCH,signedIn,SSL,PK,LOCK_MIGRATE};
};
