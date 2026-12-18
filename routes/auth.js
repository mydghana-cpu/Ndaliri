// Routes: auth. Moved out of server.js unchanged; see REVIEW.md ("Round 5").
const crypto=require('crypto');
const E=process.env;
const {phoneOf,goodName,srcTag,marriageAnswers}=require('../lib/filters');
module.exports=function(ctx){
const {app,mkLim,byIp,limPhone,wrap,pool,sign,sms,count,pwOk,hashPw,setSess,okPw,uid}=ctx;
app.post('/api/otp',mkLim(+E.OTP_IP_HOURLY||20,byIp,{windowMs:3600000}),limPhone(8),wrap(async(q,s)=>{
  const p=phoneOf(q.body.phone);if(!p)return s.status(400).json({error:'Enter a Ghana phone number, like 024 123 4567.'});
  const o=(await pool.query('select sent from otps where phone=$1',[p])).rows[0];
  if(o&&Date.now()-new Date(o.sent)<60000)return s.status(429).json({error:'Please wait a minute before asking for another code.'});
  // at most a few codes per number per day, so nobody can run up our text bill or flood a stranger's phone
  const oh=sign('otp|'+p);
  if((await pool.query("select count(*)::int n from otp_log where h=$1 and at>now()-interval '24 hours'",[oh])).rows[0].n>=(+E.OTP_DAILY||5))return s.status(429).json({error:'Too many codes were asked for this number today. Please try again tomorrow.'});
  // a hard ceiling on texts per day across the whole site, so a bot using many numbers cannot run up the SMS bill
  if((await pool.query("select count(*)::int n from otp_log where at>now()-interval '24 hours'")).rows[0].n>=(+E.SMS_DAILY_CAP||1500))return s.status(503).json({error:'We cannot send codes right now. Please try again later.'});
  await pool.query('insert into otp_log(h) values($1)',[oh]);
  const code=String(crypto.randomInt(100000,1000000));
  await pool.query(`insert into otps(phone,hash,expires,tries,sent) values($1,$2,now()+interval '10 minutes',0,now()) on conflict(phone) do update set hash=$2,expires=now()+interval '10 minutes',tries=0,sent=now()`,[p,sign(p+code)]);
  try{await sms(p,`Your N'Daliri code is ${code}. It expires in 10 minutes.`)}catch(e){console.error(e);count('sms_fail');return s.status(502).json({error:'We could not send the code. Please try again later.'})}
  count('code_sent');
  s.json({ok:true});
}));
// A visitor arrived by a tagged link (/?s=church). Counted once per phone, as a number only: no cookie, no address, no member.
app.post('/api/hello',mkLim(60,byIp,{windowMs:3600000}),wrap(async(q,s)=>{const t=srcTag(q.body&&q.body.s);if(t)count('src_visit:'+t);s.json({ok:true})}));
// Step 2 of sign-up: check the code early, so a wrong code is caught before the member types their details. The code stays valid for the final step.
app.post('/api/otp/peek',limPhone(15),wrap(async(q,s)=>{
  const p=phoneOf(q.body.phone);if(!p)return s.status(400).json({error:'Enter a Ghana phone number, like 024 123 4567.'});
  const bad=await otpTry(p,q.body.code,4,false);if(bad)return s.status(400).json({error:bad});
  s.json({ok:true});
}));
app.post('/api/verify',limPhone(12),wrap(async(q,s)=>{
  const {code,name,age,gender}=q.body,lang='English',p=phoneOf(q.body.phone);
  const n=String(name||'').trim().slice(0,40),a=+age;
  if(!pwOk(q.body.password))return s.status(400).json({error:'Choose a password of at least 8 characters.'});
  if(!p||!n||!(a>=22&&a<=45)||!['man','woman'].includes(gender))return s.status(400).json({error:'Please check your details.'});
  if(!goodName(n))return s.status(400).json({error:'Please use letters only for your first name.'});
  const ans=marriageAnswers(gender,q.body);if(ans.error)return s.status(400).json({error:ans.error}); // checked before the code is used up, so a member can fix it and try again
  const badCode=await otpTry(p,code,5,true);if(badCode)return s.status(400).json({error:badCode});
  if((await pool.query('select 1 from blocked where phone=$1',[sign('blocked'+p)])).rowCount)return s.status(403).json({error:'This number cannot be used to join. Please contact us.'});
  const u=(await pool.query(`insert into users(phone,name,age,lang,gender,pw,setup,public,matching,consent_at,consent_v,marital,polygamy,marriage_kind) values($1,$2,$3,$4,$5,$6,true,true,true,now(),'2026-12b',$7,$8,$9) on conflict(phone) do update set confirmed=users.confirmed and users.name=$2 and users.age=$3,name=$2,age=$3,lang=$4,gender=coalesce(users.gender,$5),pw=$6,marital=case when users.marital is null or users.polygamy is null or (users.marital='married' and users.marriage_kind is null) then $7 else users.marital end,polygamy=case when users.marital is null or users.polygamy is null or (users.marital='married' and users.marriage_kind is null) then $8 else users.polygamy end,marriage_kind=case when users.marital is null or users.polygamy is null or (users.marital='married' and users.marriage_kind is null) then $9 else users.marriage_kind end,pw_fails=0,pw_lock=null,consent_at=now(),consent_v='2026-12',sess=users.sess+1,last_seen=now(),inactive_warned=null returning id,bio,sess,(xmax=0) as fresh`,[p,n,a,lang,gender,await hashPw(q.body.password),ans.marital,ans.polygamy,ans.marriage_kind])).rows[0];
  if(u.fresh){count('signup'); // a new account, not a returning member setting a new password
    count('src_signup:'+(srcTag(q.body.s)||'direct')+':'+gender)} // where they came from and which side they are: counted together, no member id
  setSess(s,u.id,q.body.remember!==false,u.sess);
  s.json({ok:true,bio:u.bio});
}));
// One atomic step takes a try and reads the code together, so parallel requests cannot all be counted as "try 1".
async function otpTry(p,code,max,consume){
  const o=(await pool.query('update otps set tries=tries+1 where phone=$1 and expires>now() and tries<$2 returning hash',[p,max])).rows[0];
  if(!o)return 'That code has expired. Ask for a new one.';
  const want=Buffer.from(o.hash),got=Buffer.from(sign(p+String(code||'').trim()));
  if(want.length!==got.length||!crypto.timingSafeEqual(want,got))return 'That code is not right.';
  if(consume)await pool.query('delete from otps where phone=$1',[p]);return null;
}
const checkOtp=(p,code)=>otpTry(p,code,5,true);
const DUMMY='00'.repeat(16)+':'+'00'.repeat(32);
app.post('/api/signin',limPhone(20),wrap(async(q,s)=>{
  const p=phoneOf(q.body.phone),bad={error:'That did not work. Check your number and password. No password yet, or too many tries? Use the code option below.'};
  if(!p||typeof q.body.password!=='string')return s.status(400).json(bad);
  const u=(await pool.query('select id,name,age,lang,bio,public,gender,matching,pw,pw_lock,sess from users where phone=$1',[p])).rows[0];
  const locked=u&&u.pw_lock&&new Date(u.pw_lock)>new Date(),right=await okPw(q.body.password,(u&&u.pw)||DUMMY);
  if(!u||!u.pw||locked||!right){
    if(u&&u.pw&&!locked)await pool.query(`update users set pw_lock=case when pw_fails+1>=5 then now()+interval '15 minutes' else pw_lock end,pw_fails=case when pw_fails+1>=5 then 0 else pw_fails+1 end where id=$1`,[u.id]);
    return s.status(400).json(bad);
  }
  await pool.query('update users set pw_fails=0,pw_lock=null,last_seen=now(),inactive_warned=null where id=$1',[u.id]);
  setSess(s,u.id,q.body.remember!==false,u.sess);
  s.json({ok:true,name:u.name,age:u.age,lang:u.lang,bio:u.bio,public:u.public,gender:u.gender,matching:u.matching});
}));
app.post('/api/login',limPhone(10),wrap(async(q,s)=>{
  const p=phoneOf(q.body.phone);if(!p)return s.status(400).json({error:'Enter a Ghana phone number, like 024 123 4567.'});
  const u=(await pool.query('select id,name,age,lang,bio,public,gender,matching from users where phone=$1',[p])).rows[0];
  if(!pwOk(q.body.password))return s.status(400).json({error:'Choose a new password of at least 8 characters.'});
  const bad=await checkOtp(p,q.body.code);if(bad)return s.status(400).json({error:bad});
  if(!u)return s.status(404).json({error:'No profile for this number yet. Please sign up.'});
  const nu=(await pool.query('update users set pw=$1,pw_fails=0,pw_lock=null,sess=sess+1,last_seen=now(),inactive_warned=null where id=$2 returning sess',[await hashPw(q.body.password),u.id])).rows[0];
  setSess(s,u.id,q.body.remember!==false,nu.sess);
  s.json({ok:true,name:u.name,age:u.age,lang:u.lang,bio:u.bio,public:u.public,gender:u.gender,matching:u.matching});
}));
app.post('/api/logout',wrap(async(q,s)=>{const me=uid(q);if(me)await pool.query('update users set sess=sess+1 where id=$1',[me]);s.setHeader('Set-Cookie','nd=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');s.json({ok:true})}));
};
