// Boots the real site with pretend services and a few members, writes a sign-in cookie, stays running.
const path=require('path').join(__dirname,'..','..')+'/';
const H=require(path+'test/e2e/helpers');
const fs=require('fs');
(async()=>{
  await H.resetDb();
  const smsSrv=await H.mockServer(H.smsHandler),aiSrv=await H.mockServer(H.aiHandler);
  Object.assign(process.env,{DATABASE_URL:H.URL_,SESSION_SECRET:'test-secret-test-secret-12345',ADMIN_KEY:'test-admin-key-123',ANTHROPIC_API_KEY:'x',ARKESEL_API_KEY:'x',MODEL:'test-model',
    ANTHROPIC_URL:`http://127.0.0.1:${aiSrv.address().port}/v1/messages`,SMS_URL:`http://127.0.0.1:${smsSrv.address().port}/sms`,INTEREST_DAILY:'30',MEET_PLACE:'Test Park',ADMIN_PHONE:'0249990000',OTP_IP_HOURLY:'1000'});
  delete process.env.NODE_ENV;delete process.env.RENDER;
  const app=require(path+'server');
  const srv=await app.start({port:4100,jobs:false});H.setBase('http://127.0.0.1:4100');
  const q=(t,p)=>app.pool.query(t,p);
  const seed=async o=>(await q(`insert into users(phone,name,age,lang,gender,bio,town,religion,public,matching,flagged,setup,consent_at,consent_v,marital,polygamy) values($1,$2,$3,'English',$4,$5,$6,$7,true,true,false,true,now(),'2026-12','single','either') returning id`,[H.newPhone().replace(/^0/,'233'),o.name,o.age,o.gender,o.bio,o.town,o.religion])).rows[0].id;
  const bio='I love my family and my church. I enjoy cooking, football on Sundays and long talks. I work as a teacher in Tamale and I want a calm, kind partner who is ready to marry within two years.';
  const names=['Ama','Abena','Fati','Adwoa','Zainab','Hawa'];
  const women=[];for(const [i,n] of names.entries())women.push(await seed({name:n,age:24+i,gender:'woman',bio,town:'Tamale',religion:i%2?'Muslim':'Christian'}));
  const u=await H.signUp({name:'Kofi',gender:'man',age:31});
  await q(`update users set bio=$1,setup=true,public=true,consent_at=now(),consent_v='2026-12',town='Tamale' where name='Kofi'`,[bio]);
  const kid=(await q(`select id from users where name='Kofi'`)).rows[0].id;
  const mk=async(w,msgs)=>{const [x,y]=kid<w?[kid,w]:[w,kid];const m=(await q(`insert into matches(a,b,rating,status,a_yes,b_yes,proposed_at,connected_at,common_a,common_b) values($1,$2,'strong','connected',true,true,now(),now(),'You share faith.','You share faith.') returning id`,[x,y])).rows[0].id;for(const [f,b] of msgs)await q('insert into messages(match_id,from_id,body) values($1,$2,$3)',[m,f,b]);return m};
  await mk(women[2],[[null,'Welcome, Kofi and Fati. You both said yes. Take your time, and share your number only when you are ready.']]); // an empty chat (seeded first, so it sits lower in the list): only the welcome line
  { // round 25: a chat that has reached "Ready to meet" (8 days, 20 messages each, Kofi wrote last), seeded before Ama's so it sits below her in the list
    const id=await mk(women[3],[]);await q("update matches set connected_at=now()-interval '8 days' where id=$1",[id]);
    for(let i=0;i<20;i++){await q('insert into messages(match_id,from_id,body) values($1,$2,$3)',[id,women[3],'Msg '+i]);await q('insert into messages(match_id,from_id,body) values($1,$2,$3)',[id,kid,'Reply '+i])}}
  await mk(women[0],[[women[0],'Hello Kofi, nice to meet you.'],[kid,'Hello Ama! How is your week?'],[women[0],'Busy but good. And yours?']]);
  // a proposed match for the Matches tab
  const [x,y]=kid<women[1]?[kid,women[1]]:[women[1],kid];
  await q(`insert into matches(a,b,rating,status,proposed_at,common_a,common_b) values($1,$2,'strong','proposed',now(),'You both value family.','You both value family.')`,[x,y]);
  fs.writeFileSync(require('path').join(__dirname,'cookie.txt'),u.cookie);
  setInterval(()=>fs.writeFileSync(require('path').join(__dirname,'sms.json'),JSON.stringify(H.sms.slice(-5))),200);
  console.log('READY');
})().catch(e=>{console.error(e);process.exit(1)});
