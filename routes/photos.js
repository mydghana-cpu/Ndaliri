// Routes: photos. Moved out of server.js unchanged; see REVIEW.md ("Round 5").
const E=process.env;
const {phoneOf}=require('../lib/filters');
module.exports=function(ctx){
const {app,lim,signedIn,wrap,jpegSize,checkPhoto,pool,sealPhoto,forgetShares,person,TIERS,tierOf,PRICES,idJpeg,text,sendPhoto,openPhoto,openChat,PHOTO_SECS,wake,ping}=ctx;
app.post('/api/photo',lim(12),signedIn,wrap(async(q,s)=>{
  const data=String(q.body.data||'').replace(/^data:image\/jpeg;base64,/,'');
  const buf=/^[A-Za-z0-9+/]+=*$/.test(data)?Buffer.from(data,'base64'):null;
  if(!buf||buf.length<1000||buf.length>400000||buf[0]!==0xFF||buf[1]!==0xD8||!(z=>z&&z.w<=1600&&z.h<=1600)(jpegSize(buf)))return s.status(400).json({error:'Please choose a clear photo.'});
  let r;try{r=await checkPhoto(data)}catch(e){console.error('photo check failed',e.message);return s.status(502).json({error:'We could not check your photo just now. Please try again.'})}
  if(r.ok!==true)return s.status(400).json({error:String(r.reason||'Please choose a different photo.').slice(0,200)});
  await pool.query('update users set photo=$1 where id=$2',[sealPhoto(buf),q.me]);await forgetShares(q.me);
  // a new photo has not been compared with the ID selfie, so a Confirmed badge has to be earned again
  const lost=(await pool.query('update users set confirmed=false where id=$1 and confirmed returning id',[q.me])).rowCount>0;
  if(lost)await pool.query("update id_checks set status='photo_changed' where user_id=$1 and status='approved'",[q.me]);
  s.json({ok:true,badgeRemoved:lost});
}));
app.post('/api/idcheck',lim(5),signedIn,wrap(async(q,s)=>{
  const me=await person(q.me);if(!me||!me.bio)return s.status(400).json({error:'Finish your profile first.'});
  if(!TIERS[tierOf(me)].badge&&!me.badge_paid)return s.status(402).json({error:`The Confirmed badge is included in Plus and Premium, or you can pay the one-time fee${PRICES.badge?' ('+PRICES.badge+')':''}. Open Plans in the menu to get started.`});
  const cur=(await pool.query('select status from id_checks where user_id=$1',[q.me])).rows[0];
  if(cur&&cur.status==='approved')return s.status(400).json({error:'You already have the Confirmed badge.'});
  const a=idJpeg(q.body.id),b=idJpeg(q.body.selfie);
  if(!a||!b)return s.status(400).json({error:'Please add a clear photo of your Ghana Card and a clear selfie.'});
  await pool.query("insert into id_checks(user_id,id_img,selfie,status,submitted_at,decided_at,note) values($1,$2,$3,'pending',now(),null,null) on conflict(user_id) do update set id_img=$2,selfie=$3,status='pending',submitted_at=now(),decided_at=null,note=null",[q.me,sealPhoto(a),sealPhoto(b)]);
  if(E.ADMIN_PHONE)await text({id:0,phone:phoneOf(E.ADMIN_PHONE)},'A member sent an ID check. Please review it on the admin page.');
  s.json({ok:true})}));
app.post('/api/photo/remove',lim(10),signedIn,wrap(async(q,s)=>{await pool.query('update users set photo=null where id=$1',[q.me]);await forgetShares(q.me);s.json({ok:true})}));
app.get('/api/photo/mine',signedIn,wrap(async(q,s)=>{const u=(await pool.query('select photo from users where id=$1',[q.me])).rows[0];if(!u||!u.photo)return s.status(404).end();sendPhoto(s,openPhoto(u.photo))}));
app.get('/api/talk/photo',signedIn,wrap(async(q,s)=>{
  if(q.get('x-nd-view')!=='1')return s.status(404).end(); // only the app can load it, not a link in the address bar
  const m=await openChat(q.query.id,q.me);if(!m||!m.a_photo||!m.b_photo)return s.status(404).end();
  const u=(await pool.query('select photo from users where id=$1',[m.a===q.me?m.b:m.a])).rows[0];if(!u||!u.photo)return s.status(404).end();
  // View once, like WhatsApp: the minute starts when the viewer first opens it. After that it is not served again until the sender sends it again.
  if(q.query.save==='1')return s.status(404).end();
  const vc=m.a===q.me?'a_view_at':'b_view_at';
  const v=(await pool.query(`update matches set ${vc}=coalesce(${vc},now()) where id=$1 returning extract(epoch from now()-${vc}) as used`,[m.id])).rows[0];
  const left=PHOTO_SECS-Number(v.used);
  if(left<=-5)return s.status(410).end();
  s.set('X-Nd-Left',String(Math.max(1,Math.min(PHOTO_SECS,Math.ceil(left)))));
  sendPhoto(s,openPhoto(u.photo));
}));
app.post('/api/talk/photo',lim(20),signedIn,wrap(async(q,s)=>{
  const m=await openChat(q.body.id,q.me);if(!m)return s.status(400).json({error:'This chat is closed.'});
  const col=m.a===q.me?'a_photo':'b_photo';
  if(q.body.show===false){await pool.query(`update matches set ${col}=false where id=$1`,[m.id]);wake(m.id);return s.json({ok:true})}
  if(!(await pool.query('select 1 from users where id=$1 and photo is not null',[q.me])).rowCount)return s.status(400).json({error:'Add your photo first.'});
  const r=await pool.query(`update matches set ${col}=true where id=$1 and not ${col} returning a_photo and b_photo as both`,[m.id]);
  if(r.rowCount){
    // one photo message per person: sharing again replaces the old one
    await pool.query(`update matches set ${m.a===q.me?'b_view_at':'a_view_at'}=null where id=$1`,[m.id]);
    await pool.query("delete from messages where match_id=$1 and from_id=$2 and kind='photo'",[m.id,q.me]);
    await pool.query("insert into messages(match_id,from_id,body,kind) values($1,$2,'Photo','photo')",[m.id,q.me]);
    ping(m,q.me,r.rows[0].both?"Your chat partner sent their photo too. Sign in to see each other's photos.":'Your chat partner sent you their photo. Sign in to send yours and see it.').catch(()=>{});wake(m.id);
  }
  s.json({ok:true});
}));
};
