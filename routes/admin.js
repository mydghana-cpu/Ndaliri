// Routes: admin. Moved out of server.js unchanged; see REVIEW.md ("Round 5").
const crypto=require('crypto');
const E=process.env;
const {own}=require('../lib/filters');
module.exports=function(ctx){
const {mkLim,byIp,app,wrap,pool,funnelReport,heroReport,fees,PRICES,secWarnings,audit,sign,overdue,adminPhones,openPhoto,text,runMatching,TIER_DAYS,person,tierOf,TIERS}=ctx;
const admin=[mkLim(20,byIp,{skipSuccessfulRequests:true}),(q,s,next)=>{
  const h=v=>crypto.createHash('sha256').update(String(v||'')).digest();
  if(!E.ADMIN_KEY||!crypto.timingSafeEqual(h(q.headers['x-admin-key']),h(E.ADMIN_KEY)))return s.status(403).json({error:'That key is not right.'});
  s.set('Cache-Control','no-store');next();
}];
app.get('/api/admin/overview',admin,wrap(async(q,s)=>{
  const requests=(await pool.query('select r.*,case when m.a=r.user_id then m.b else m.a end as with_id from requests r left join matches m on m.id=r.match_id order by r.done,r.at desc limit 100')).rows;
  const matches=(await pool.query("select m.*,(select count(*)::int from messages x where x.match_id=m.id and x.kind is null) as msgs,(select array_agg(distinct x.from_id) from messages x where x.match_id=m.id and x.kind='number') as shared from matches m where m.status not in ('weak','ready') order by coalesce(m.reported_at,m.connected_at,m.proposed_at) desc nulls last limit 200")).rows;
  const waiting=(await pool.query("select count(*)::int n from matches where status='ready'")).rows[0].n;
  const reports=(await pool.query("select r.from_id,r.to_id,r.reason,r.category,r.at,u.bio from reports r join users u on u.id=r.to_id order by (r.category in ('money','rude')) desc,r.at asc limit 200")).rows;
  // round 21 (T8): how many different members have an undecided report on each person, profile reports and chat reports together, so a card can say "also reported by N others"
  const repcount={};for(const r of (await pool.query("select to_id,count(distinct from_id)::int n from (select to_id,from_id from reports union all select case when reported_by=a then b else a end,reported_by from matches where reported_at is not null and not report_done) x group by to_id")).rows)repcount[r.to_id]=r.n;
  const counts=(await pool.query(`select count(*)::int total,count(*) filter (where gender='man')::int men,count(*) filter (where gender='woman')::int women,count(*) filter (where bio is not null)::int profiles,
    count(*) filter (where photo is not null)::int photos,count(*) filter (where confirmed)::int confirmed,count(*) filter (where public and not flagged and bio is not null)::int visible,count(*) filter (where flagged)::int paused,
    count(*) filter (where matching)::int matching_on,count(*) filter (where created_at>now()-interval '7 days')::int new_week from users`)).rows[0];
  const pipe=(await pool.query(`select count(*) filter (where status='proposed')::int awaiting,count(*) filter (where connected_at is not null)::int connected,count(*) filter (where status='ready' and rating in ('strong','possible'))::int suggested,
    count(*) filter (where meet_at is not null and reported_at is null)::int couples,count(*) filter (where meet_at is not null and reported_at is null and not called)::int to_call,count(*) filter (where reported_at is not null and not report_done)::int reported_matches from matches`)).rows[0];
  const mutual=(await pool.query('select count(*)::int n from interests a join interests b on a.from_id=b.to_id and a.to_id=b.from_id where a.from_id<a.to_id')).rows[0].n;
  const open=(await pool.query('select (select count(*)::int from requests where not done) requests,(select count(*)::int from id_checks where status=\'pending\' and id_img is not null) id_pending,(select count(distinct to_id)::int from reports) profile_reports')).rows[0];
  const trail=(await pool.query('select at,action,target,detail from audit order by id desc limit 40')).rows;
  const aiUse=(await pool.query("select purpose,count(*)::int calls,coalesce(sum(input_tokens),0)::bigint inp,coalesce(sum(output_tokens),0)::bigint outp from ai_usage where at>now()-interval '7 days' group by purpose order by 3 desc")).rows;
  const aiFunnel=(await pool.query("select rating,count(*)::int rated,count(*) filter (where proposed_at is not null)::int proposed,count(*) filter (where connected_at is not null)::int chats,count(*) filter (where meet_at is not null)::int meetings,count(*) filter (where a_feedback='going_well' or b_feedback='going_well')::int going_well from matches where rating in ('strong','possible','weak','mutual') group by rating order by rating")).rows;
  // only the people the lists above mention (the full list is /api/admin/people, one page at a time), so this reply stays small however many members there are
  const need=[...new Set([...matches.flatMap(m=>[m.a,m.b,m.reported_by]),...requests.flatMap(r=>[r.user_id,r.with_id]),...reports.flatMap(r=>[r.from_id,r.to_id])].filter(Number.isInteger))];
  const users=need.length?(await pool.query('select id,name,age,gender,lang,phone,public,matching,flagged,created_at,town,photo is not null as has_photo,confirmed,bio is not null as has_bio,tier,tier_until,badge_paid from users where id=any($1::int[]) order by created_at desc',[need])).rows:[];
  // round 14: what has waited too long, how many of our own texts failed this week, and whether anyone would be texted at all
  const late=await overdue(),smsFailed=(await pool.query("select coalesce(sum(n),0)::int n from daily_counts where k='sms_fail' and day>current_date-7")).rows[0].n;
  const ops=[...(adminPhones().length?[]:['ADMIN_PHONE is not set, so nobody is texted when a member reports someone or asks for help. Add your number (and, if you can, a second person\'s, separated by a comma) in Render.'])];
  const SP={max:+(E.SPONSOR_DATES??10),ghs:+(E.SPONSOR_GHS??200),used:(await pool.query('select count(*)::int n from matches where sponsor_at is not null')).rows[0].n};
  s.json({sponsor:SP,users,matches,waiting,reports,repcount,requests,fees:fees(),prices:PRICES,counts:{...counts,...pipe,mutual,...open,sms_failed7:smsFailed},overdue:late,security:[...secWarnings(),...ops],audit:trail,ai:{usage:aiUse,funnel:aiFunnel,members:counts.total}});
}));
// Funnel and retention: counts only (no names, no phone numbers). days = 7, 30, 90 or 0 (everything)
app.get('/api/admin/funnel',admin,wrap(async(q,s)=>{s.json(await funnelReport(q.query.days))}));
// The one number and its 30-day line (round 28, UI step 6): small, so the top of the admin page does not wait for the whole funnel
app.get('/api/admin/hero',admin,wrap(async(q,s)=>{s.json(await heroReport())}));
// One page of profiles at a time, so the list stays quick with thousands of people
app.get('/api/admin/people',admin,wrap(async(q,s)=>{
  const size=Math.min(100,Math.max(5,parseInt(q.query.size,10)||25)),w=[],a=[];
  const term=String(q.query.q||'').trim().slice(0,60);
  if(term){
    a.push('%'+term.replace(/[\\%_]/g,'\\$&')+'%');let c=`(u.name ilike $${a.length} or u.town ilike $${a.length}`;
    const digits=term.replace(/\D/g,'').replace(/^0/,'');
    if(digits.length>=3){a.push('%'+digits+'%');c+=` or u.phone like $${a.length}`}
    w.push(c+')');
  }
  const g=String(q.query.gender||'');
  if(g==='man'||g==='woman'){a.push(g);w.push(`u.gender=$${a.length}`)}else if(g==='none')w.push('u.gender is null');
  const st=own({flagged:'u.flagged',public:'(u.public and not u.flagged)',hidden:'not u.public',confirmed:'u.confirmed',unconfirmed:'not u.confirmed',nophoto:'u.photo is null',noprofile:'u.bio is null',matching:'u.matching'},q.query.status);
  if(st)w.push(st);
  const where=w.length?'where '+w.join(' and '):'';
  const total=(await pool.query(`select count(*)::int n from users u ${where}`,a)).rows[0].n,pages=Math.max(1,Math.ceil(total/size)),page=Math.min(pages,Math.max(1,parseInt(q.query.page,10)||1));
  const order=own({new:'u.created_at desc',old:'u.created_at asc',name:'lower(u.name) asc',age:'u.age asc'},q.query.sort)||'u.created_at desc';
  const rows=(await pool.query(`select u.id,u.name,u.age,u.gender,u.phone,u.bio,u.public,u.matching,u.flagged,u.confirmed,u.town,u.religion,u.work,u.created_at,u.tier,u.tier_until,u.badge_paid,u.photo is not null as has_photo from users u ${where} order by ${order},u.id desc limit ${size} offset ${(page-1)*size}`,a)).rows;
  s.json({rows,total,page,pages,size});
}));
// The team's decision on a reported match: pause the reported person, or dismiss the report
app.post('/api/admin/report',admin,wrap(async(q,s)=>{
  const id=+q.body.id,m=(await pool.query('select * from matches where id=$1 and reported_at is not null',[id])).rows[0];
  if(!m)return s.status(400).json({error:'No such report.'});
  const other=m.a===m.reported_by?m.b:m.a;
  if(q.body.action==='pause'){
    await pool.query('update users set flagged=true,matching=false,public=false,sess=sess+1 where id=$1',[other]);
    await pool.query("update matches set status='closed' where status in ('proposed','ready','connected') and (a=$1 or b=$1)",[other]);
  }else if(q.body.action!=='dismiss')return s.status(400).json({error:'Unknown action.'});
  await pool.query('update matches set report_done=true where id=$1',[id]);
  await audit('report:'+q.body.action,other,'match '+id);s.json({ok:true})}));
app.post('/api/admin/user',admin,wrap(async(q,s)=>{
  const id=+q.body.id,act=q.body.action;if(!Number.isInteger(id))return s.status(400).json({error:'No such person.'});
  if(act==='hide')await pool.query('update users set public=false where id=$1',[id]);
  else if(act==='pause'){await pool.query('update users set flagged=true,matching=false,public=false,sess=sess+1 where id=$1',[id]);await pool.query("update matches set status='closed' where status in ('proposed','ready','connected') and (a=$1 or b=$1)",[id]);q._why=(await pool.query('select category,reason from reports where to_id=$1',[id])).rows.map(r=>r.category+': '+r.reason).join(' | ');await pool.query('delete from reports where to_id=$1',[id])}
  else if(act==='dismiss')await pool.query('delete from reports where to_id=$1',[id]);
  else if(act==='confirm'||act==='unconfirm')await pool.query('update users set confirmed=$1 where id=$2',[act==='confirm',id]);
  else if(act==='unpause')await pool.query('update users set flagged=false where id=$1',[id]);
  else if(act==='gender'&&['man','woman'].includes(q.body.gender))await pool.query('update users set gender=$1 where id=$2',[q.body.gender,id]);
  else if(act==='delete'){const f=(await pool.query('select phone from users where id=$1 and flagged',[id])).rows[0];if(f)await pool.query('insert into blocked(phone) values($1) on conflict do nothing',[sign('blocked'+f.phone)]);await pool.query('delete from otps where phone=(select phone from users where id=$1)',[id]);await pool.query('delete from users where id=$1',[id])}
  else return s.status(400).json({error:'Unknown action.'});
  await audit('user:'+act,id,act==='gender'?q.body.gender:(q._why||null));s.json({ok:true});
}));
app.get('/api/admin/idchecks',admin,wrap(async(q,s)=>{s.json({list:(await pool.query("select c.user_id,u.name,u.age,u.gender,c.submitted_at,u.photo is not null as has_photo from id_checks c join users u on u.id=c.user_id where c.status='pending' and c.id_img is not null order by c.submitted_at")).rows})}));
app.get('/api/admin/idimage',admin,wrap(async(q,s)=>{
  const r=(await pool.query('select c.id_img,c.selfie,u.photo from id_checks c join users u on u.id=c.user_id where c.user_id=$1 and c.status=\'pending\'',[parseInt(q.query.user,10)||0])).rows[0];
  const b=r&&(q.query.which==='selfie'?r.selfie:q.query.which==='profile'?r.photo:r.id_img);if(!b)return s.status(404).end();
  await audit('idcheck:viewed',q.query.user,q.query.which);s.set({'Cache-Control':'no-store','Content-Type':'image/jpeg'});s.send(openPhoto(b))}));
app.post('/api/admin/idcheck',admin,wrap(async(q,s)=>{
  const id=+q.body.user,ok=q.body.decision==='approve';if(!Number.isInteger(id)||(!ok&&q.body.decision!=='reject'))return s.status(400).json({error:'Unknown action.'});
  // The badge must mean the profile photo is the person on the card. If there is a profile photo, the reviewer has to say it matches the selfie.
  const hp=(await pool.query('select photo is not null as has from users where id=$1',[id])).rows[0];
  if(ok&&hp&&hp.has&&q.body.photo_match!==true)return s.status(400).json({error:'Please check that the profile photo shows the same person as the selfie, then tick the box. If it does not, reject with the photo reason.'});
  const note=ok?null:String(q.body.note||'The photos were not clear enough, or the name on the card did not match your profile.').slice(0,200);
  const r=await pool.query("update id_checks set status=$2,decided_at=now(),note=$3,id_img=null,selfie=null,photo_match=$4 where user_id=$1 and status='pending'",[id,ok?'approved':'rejected',note,ok&&hp&&hp.has?true:(q.body.photo_match===false?false:null)]);
  if(!r.rowCount)return s.status(400).json({error:'Nothing to decide.'});
  if(ok)await pool.query('update users set confirmed=true where id=$1',[id]);
  const u=(await pool.query('select id,phone from users where id=$1',[id])).rows[0];
  if(u)await text(u,ok?'Your ID check is done. Your profile now shows the Confirmed badge.':'We could not confirm your ID this time. Open the menu to see why and try again.');
  await audit('idcheck:'+(ok?'approved':'rejected'),id);s.json({ok:true})}));
app.post('/api/admin/request',admin,wrap(async(q,s)=>{await pool.query('update requests set done=$1 where id=$2',[!!q.body.done,parseInt(q.body.id,10)||0]);await audit(q.body.done?'request:done':'request:reopen',parseInt(q.body.id,10)||0);s.json({ok:true})}));
// Sponsored first dates: only the first SPONSOR_DATES couples you approve, each once, and only couples who both agreed to meet, are both ID-Confirmed, and whom you have called.
app.post('/api/admin/sponsor',admin,wrap(async(q,s)=>{
  const id=parseInt(q.body.id,10)||0,kind=q.body.kind,max=+(E.SPONSOR_DATES??10);
  if(kind==='undo'){await pool.query('update matches set sponsor_kind=null,sponsor_at=null where id=$1',[id]);await audit('sponsor:undo',id,null);return s.json({ok:true})}
  if(!['own','ours'].includes(kind))return s.status(400).json({error:'Choose who picks the place.'});
  // One at a time (the lock stops two clicks together from passing the limit). Both people must be ID-Confirmed and you must have called them.
  const cl=await pool.connect();let why=null;
  try{await cl.query('begin');await cl.query('select pg_advisory_xact_lock(7001)');
    const m=(await cl.query('select m.meet_at,m.reported_at,m.sponsor_at,m.called,(select confirmed from users where id=m.a) ca,(select confirmed from users where id=m.b) cb from matches m where m.id=$1',[id])).rows[0];
    const used=(await cl.query('select count(*)::int n from matches where sponsor_at is not null')).rows[0].n;
    if(!m)why='This couple was not found.';
    else if(m.sponsor_at)why='This couple is already sponsored.';
    else if(m.reported_at)why='This couple has a report on it.';
    else if(!m.meet_at)why='This couple has not both agreed to meet.';
    else if(!m.ca||!m.cb)why='Both people must be ID-Confirmed first.';
    else if(!m.called)why='Call the couple and tick "called" first.';
    else if(used>=max)why='All '+max+' sponsored dates are used.';
    else await cl.query('update matches set sponsor_kind=$2,sponsor_at=now() where id=$1',[id,kind]);
    await cl.query('commit')}catch(e){await cl.query('rollback').catch(()=>{});throw e}finally{cl.release()}
  if(why)return s.status(400).json({error:why});
  await audit('sponsor:'+kind,id,null);s.json({ok:true})}));
app.post('/api/admin/note',admin,wrap(async(q,s)=>{
  await pool.query('update matches set admin_note=$1,called=$2 where id=$3',[String(q.body.note||'').slice(0,1000),!!q.body.called,parseInt(q.body.id,10)||0]);await audit('couple:note',parseInt(q.body.id,10)||0,q.body.called?'called':'not called');s.json({ok:true});
}));
app.post('/api/admin/run',admin,wrap(async(q,s)=>{const r=await runMatching(true);await audit('run_matching',null,r.busy?'busy':`rated ${r.made}, proposed ${r.proposed}, told ${r.told}`);s.json({ok:true,...r})}));
// The admin has received the payment: switch the plan (or the badge fee) on
app.post('/api/admin/grant',admin,wrap(async(q,s)=>{
  const id=+q.body.id,what=q.body.what,days=Math.min(366,Math.max(1,parseInt(q.body.days,10)||TIER_DAYS)),u=Number.isInteger(id)?await person(id):null;
  if(!u)return s.status(400).json({error:'No such person.'});
  let msg=null;
  if(what==='badge'){await pool.query('update users set badge_paid=true where id=$1',[id]);msg="We received your payment. You can now send your ID for the Confirmed badge from the menu."}
  else if(what==='free'){await pool.query("update users set tier='free',tier_until=null where id=$1",[id])}
  else if(what==='plus'||what==='premium'){
    const base=tierOf(u)===what?new Date(Math.max(Date.now(),+new Date(u.tier_until))):new Date(),until=new Date(+base+days*864e5);
    await pool.query('update users set tier=$1,tier_until=$2 where id=$3',[what,until,id]);
    msg=`Thank you. Your ${TIERS[what].label} plan is on until ${until.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}.`}
  else return s.status(400).json({error:'Unknown plan.'});
  if(what!=='free')await pool.query('update requests set done=true where user_id=$1 and not done and kind=$2',[id,what==='badge'?'badge':'plan:'+what]);
  if(msg)await text(u,msg,'home');
  await audit('grant:'+what,id,what==='badge'||what==='free'?null:days+' days');s.json({ok:true});
}));
};
