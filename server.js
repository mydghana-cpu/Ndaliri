const express=require('express'),{Pool}=require('pg'),crypto=require('crypto'),rateLimit=require('express-rate-limit');
const E=process.env;
const pool=new Pool({connectionString:E.DATABASE_URL,ssl:E.DATABASE_URL&&!/localhost|127\.0\.0\.1/.test(E.DATABASE_URL)?{rejectUnauthorized:false}:false});
const app=express();app.set('trust proxy',1);app.use(express.json({limit:'50kb'}));app.use(express.static('public'));
const sign=v=>crypto.createHmac('sha256',E.SESSION_SECRET||'dev').update(v).digest('hex');
const phoneOf=p=>{p=String(p||'').replace(/\D/g,'');if(p.startsWith('0'))p='233'+p.slice(1);return /^233\d{9}$/.test(p)?p:null};
const uid=req=>{const m=(req.headers.cookie||'').match(/nd=(\d+)\.([a-f0-9]+)/);return m&&sign(m[1])===m[2]?+m[1]:null};
const lim=n=>rateLimit({windowMs:600000,max:n,standardHeaders:true,message:{error:'Too many tries. Please wait a few minutes.'}});
const wrap=f=>(q,s)=>f(q,s).catch(e=>{console.error(e);s.status(500).json({error:'Something went wrong. Please try again.'})});

async function sms(to,msg){
  if(!E.ARKESEL_API_KEY){console.log('[dev] SMS to',to,':',msg);return}
  const r=await fetch('https://sms.arkesel.com/api/v2/sms/send',{method:'POST',headers:{'api-key':E.ARKESEL_API_KEY,'content-type':'application/json'},body:JSON.stringify({sender:E.ARKESEL_SENDER||'NDaliri',recipients:[to],message:msg})});
  const j=await r.json().catch(()=>({}));console.log('Arkesel',r.status,JSON.stringify(j));if(!r.ok||(j.status&&String(j.status).toLowerCase()!=='success'))throw new Error('sms rejected');
}
async function ai(system,messages){
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':E.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},body:JSON.stringify({model:E.MODEL||'claude-sonnet-5-5',max_tokens:700,system,messages})});
  if(!r.ok)throw new Error('ai failed '+r.status);
  return (await r.json()).content.map(c=>c.text||'').join('').trim();
}
const rules=u=>`You are a warm, respectful matchmaker for marriage-minded singles in Tamale and the Northern Region of Ghana. You are interviewing ${u.name}, aged ${u.age}, to write their profile. Speak only in ${u.lang}, in simple, friendly words. Ask exactly one short question at a time. Cover: where they are from and live, work, family and faith values (ask gently), what they enjoy, their personality, and what they want in a partner and in marriage. Never ask for photos, phone numbers, addresses or surnames. After about 8 answers, or when told to finish, reply with nothing except the word PROFILE: followed by a first-person bio of about 110 words in ${u.lang}, warm and honest, without their surname or contact details.`;

app.post('/api/otp',lim(8),wrap(async(q,s)=>{
  const p=phoneOf(q.body.phone);if(!p)return s.status(400).json({error:'Enter a Ghana phone number, like 024 123 4567.'});
  const o=(await pool.query('select sent from otps where phone=$1',[p])).rows[0];
  if(o&&Date.now()-new Date(o.sent)<60000)return s.status(429).json({error:'Please wait a minute before asking for another code.'});
  const code=String(crypto.randomInt(100000,1000000));
  await pool.query(`insert into otps(phone,hash,expires,tries,sent) values($1,$2,now()+interval '10 minutes',0,now()) on conflict(phone) do update set hash=$2,expires=now()+interval '10 minutes',tries=0,sent=now()`,[p,sign(p+code)]);
  try{await sms(p,`Your N'Daliri code is ${code}. It expires in 10 minutes.`)}catch(e){console.error(e);return s.status(502).json({error:'We could not send the code. Please try again later.'})}
  s.json({ok:true});
}));
app.post('/api/verify',lim(20),wrap(async(q,s)=>{
  const {code,name,age,lang}=q.body,p=phoneOf(q.body.phone);
  const n=String(name||'').trim().slice(0,40),a=+age;
  if(!p||!n||!(a>=22&&a<=45)||!['English','Hausa','Dagbani'].includes(lang))return s.status(400).json({error:'Please check your details.'});
  const o=(await pool.query('select * from otps where phone=$1',[p])).rows[0];
  if(!o||new Date(o.expires)<new Date()||o.tries>=5)return s.status(400).json({error:'That code has expired. Ask for a new one.'});
  await pool.query('update otps set tries=tries+1 where phone=$1',[p]);
  if(o.hash!==sign(p+String(code).trim()))return s.status(400).json({error:'That code is not right.'});
  await pool.query('delete from otps where phone=$1',[p]);
  const u=(await pool.query(`insert into users(phone,name,age,lang,public) values($1,$2,$3,$4,$5) on conflict(phone) do update set name=$2,age=$3,lang=$4,public=$5 returning id,bio`,[p,n,a,lang,!!q.body.consent])).rows[0];
  const id=String(u.id);
  s.setHeader('Set-Cookie',`nd=${id}.${sign(id)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${60*60*24*90}`);
  s.json({ok:true,bio:u.bio});
}));
app.post('/api/chat',lim(120),wrap(async(q,s)=>{
  const id=uid(q);if(!id)return s.status(401).json({error:'Please verify your phone first.'});
  const u=(await pool.query('select * from users where id=$1',[id])).rows[0];if(!u)return s.status(401).json({error:'Please verify your phone first.'});
  const m=(Array.isArray(q.body.messages)?q.body.messages:[]).slice(-30).filter(x=>x&&(x.role==='user'||x.role==='assistant')&&typeof x.content==='string').map(x=>({role:x.role,content:x.content.slice(0,1000)}));
  const t=await ai(rules(u),[{role:'user',content:'Begin with a short greeting and your first question.'},...m]);
  if(t.startsWith('PROFILE:')){const bio=t.slice(8).trim();await pool.query('update users set bio=$1,profile_at=now() where id=$2',[bio,id]);return s.json({done:true,bio,name:u.name,age:u.age})}
  s.json({text:t});
}));
async function checkOtp(p,code){
  const o=(await pool.query('select * from otps where phone=$1',[p])).rows[0];
  if(!o||new Date(o.expires)<new Date()||o.tries>=5)return 'That code has expired. Ask for a new one.';
  await pool.query('update otps set tries=tries+1 where phone=$1',[p]);
  if(o.hash!==sign(p+String(code).trim()))return 'That code is not right.';
  await pool.query('delete from otps where phone=$1',[p]);return null;
}
app.post('/api/login',lim(20),wrap(async(q,s)=>{
  const p=phoneOf(q.body.phone);if(!p)return s.status(400).json({error:'Enter a Ghana phone number, like 024 123 4567.'});
  const u=(await pool.query('select id,name,age,lang,bio,public from users where phone=$1',[p])).rows[0];
  const bad=await checkOtp(p,q.body.code);if(bad)return s.status(400).json({error:bad});
  if(!u)return s.status(404).json({error:'No profile for this number yet. Please sign up.'});
  const id=String(u.id);
  s.setHeader('Set-Cookie',`nd=${id}.${sign(id)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${60*60*24*90}`);
  s.json({ok:true,name:u.name,age:u.age,lang:u.lang,bio:u.bio,public:u.public});
}));
app.get('/api/me',wrap(async(q,s)=>{const id=uid(q);if(!id)return s.json({});s.json((await pool.query('select name,age,lang,bio,public from users where id=$1',[id])).rows[0]||{})}));
app.post('/api/consent',wrap(async(q,s)=>{const id=uid(q);if(!id)return s.status(401).json({error:'Please sign in first.'});await pool.query('update users set public=$1 where id=$2',[!!q.body.public,id]);s.json({ok:true})}));
app.post('/api/logout',(q,s)=>{s.setHeader('Set-Cookie','nd=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');s.json({ok:true})});
app.get('/api/profiles',wrap(async(q,s)=>{const me=uid(q)||0;s.json((await pool.query(`select u.id,u.name,u.age,u.bio,a.from_id is not null as liked,(a.from_id is not null and b.from_id is not null) as mutual
  from users u left join interests a on a.from_id=$1 and a.to_id=u.id left join interests b on b.from_id=u.id and b.to_id=$1
  where u.public and u.bio is not null and u.id<>$1 order by u.profile_at desc limit 60`,[me])).rows)}));
app.post('/api/interest',lim(60),wrap(async(q,s)=>{
  const id=uid(q),to=+q.body.id;if(!id)return s.status(401).json({error:'Please sign in first.'});
  if(!Number.isInteger(to)||to<1||to>2147483647||to===id)return s.status(400).json({error:'That profile is not available.'});
  if(!q.body.on){await pool.query('delete from interests where from_id=$1 and to_id=$2',[id,to]);return s.json({ok:true})}
  const me=(await pool.query('select bio from users where id=$1',[id])).rows[0];if(!me||!me.bio)return s.status(400).json({error:'Finish your own profile first.'});
  const them=(await pool.query('select 1 from users where id=$1 and public and bio is not null',[to])).rows[0];if(!them)return s.status(404).json({error:'That profile is not available.'});
  await pool.query('insert into interests(from_id,to_id) values($1,$2) on conflict do nothing',[id,to]);s.json({ok:true});
}));
app.post('/api/bio',lim(30),wrap(async(q,s)=>{
  const id=uid(q);if(!id)return s.status(401).json({error:'Please sign in first.'});
  const bio=String(q.body.bio||'').trim();
  if(bio.length<20||bio.length>1200)return s.status(400).json({error:'Write between 20 and 1200 characters.'});
  if(/\d(?:[\s().-]*\d){6,}/.test(bio))return s.status(400).json({error:'Please leave phone numbers out of your profile.'});
  await pool.query('update users set bio=$1,profile_at=coalesce(profile_at,now()) where id=$2',[bio,id]);s.json({ok:true,bio});
}));
app.get('/api/admin/matches',wrap(async(q,s)=>{
  if(!E.ADMIN_KEY||q.headers['x-admin-key']!==E.ADMIN_KEY)return s.status(403).json({error:'No access.'});
  s.json((await pool.query('select x.name name1,x.phone phone1,y.name name2,y.phone phone2 from interests a join interests b on b.from_id=a.to_id and b.to_id=a.from_id join users x on x.id=a.from_id join users y on y.id=a.to_id where a.from_id<a.to_id')).rows);
}));
app.get('/api/admin/users',wrap(async(q,s)=>{
  if(!E.ADMIN_KEY||q.headers['x-admin-key']!==E.ADMIN_KEY)return s.status(403).json({error:'No access.'});
  s.json((await pool.query('select id,name,age,lang,phone,bio,created_at from users order by created_at desc')).rows);
}));
(async()=>{
  await pool.query(`create table if not exists users(id serial primary key,phone text unique not null,name text not null,age int not null,lang text not null,bio text,profile_at timestamptz,created_at timestamptz default now());
  create table if not exists otps(phone text primary key,hash text not null,expires timestamptz not null,tries int not null default 0,sent timestamptz not null);
  alter table users add column if not exists public boolean not null default false;
  create table if not exists interests(from_id int not null references users(id) on delete cascade,to_id int not null references users(id) on delete cascade,created_at timestamptz default now(),primary key(from_id,to_id))`);
  app.listen(E.PORT||3000,()=>console.log('N\'Daliri running'));
})();
