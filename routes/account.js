// Routes: account. Moved out of server.js unchanged; see REVIEW.md ("Round 5").
const {tagText,faith,kids,when,marital,polygamy}=require('../lib/filters');
const {conflictSql}=require('../lib/matching');
module.exports=function(ctx){
const {app,wrap,uid,pool,PLANS_ON,signedIn0,lim,matchSoon,person,okPw,sign,count}=ctx;
app.get('/api/me',wrap(async(q,s)=>{const id=uid(q);if(!id)return s.json({});
  await pool.query("update users set last_seen=now(),inactive_warned=null where id=$1 and (last_seen is null or last_seen<now()-interval '1 day' or inactive_warned is not null)",[id]);
  s.json({plans:PLANS_ON,...(await pool.query("select name,age,lang,bio,public,gender,matching,town,religion,work,want_children,marry_when,marital,marriage_kind,polygamy,marriage_legacy,setup,paused,exported_at,confirmed,(select status from id_checks where user_id=users.id) as id_status,(select note from id_checks where user_id=users.id and status='rejected') as id_note,(coalesce(privacy_ack,consent_at,created_at)<now()-interval '365 days') as remind,case when tier_until>now() then tier else 'free' end as tier,badge_paid from users where id=$1",[id])).rows[0]||{}})}));
app.post('/api/privacy/ack',signedIn0,wrap(async(q,s)=>{await pool.query('update users set privacy_ack=now() where id=$1',[q.me]);s.json({ok:true})}));
// Pause my profile: hidden and no new matches, with one tap to go back to how things were
app.post('/api/pause',lim(20),signedIn0,wrap(async(q,s)=>{
  if(q.body.on){
    await pool.query('update users set pause_pub=case when paused then pause_pub else public end,pause_match=case when paused then pause_match else matching end,paused=true,public=false,matching=false where id=$1 and not flagged',[q.me]);
    await pool.query("update matches set status='closed' where status in ('proposed','ready') and (a=$1 or b=$1)",[q.me]);
  }else{
    await pool.query('update users set public=coalesce(pause_pub,false) and not flagged,matching=coalesce(pause_match,false) and not flagged,paused=false where id=$1 and paused',[q.me]);
    matchSoon();
  }
  s.json({ok:true,...(await pool.query('select paused,public,matching from users where id=$1',[q.me])).rows[0]})}));
// Where should this member land? Answered once, then forgotten. A chat or match that has closed since the text falls back to the list.
app.get('/api/next',signedIn0,wrap(async(q,s)=>{
  const u=(await pool.query('select next_view as v,next_at as at from users where id=$1',[q.me])).rows[0];
  if(u&&u.v)await pool.query('update users set next_view=null,next_at=null where id=$1',[q.me]);
  let go=u&&u.v&&u.at&&Date.now()-new Date(u.at)<14*86400000?u.v:null;
  const c=go&&/^chat-(\d+)$/.exec(go);
  if(c){const m=(await pool.query('select 1 from matches where id=$1 and (a=$2 or b=$2) and connected_at is not null and ended_at is null and reported_at is null',[+c[1],q.me])).rowCount;if(!m)go='chats'}
  else if(!['match','chats','home'].includes(go))go=null;
  s.json({go})}));
app.post('/api/consent',wrap(async(q,s)=>{const id=uid(q);if(!id)return s.status(401).json({error:'Please sign in first.'});await pool.query('update users set public=$1 and not flagged and not paused where id=$2',[!!q.body.public,id]);s.json({ok:true})}));
app.post('/api/details',lim(30),wrap(async(q,s)=>{
  const id=uid(q);if(!id)return s.status(401).json({error:'Please sign in first.'});
  const b=q.body||{},hasK='want_children' in b,hasW='marry_when' in b,hasM='marital' in b,hasP='polygamy' in b; // an older open page that does not send these must not wipe them
  const g=(await pool.query('select gender,marital,polygamy from users where id=$1',[id])).rows[0],woman=g&&g.gender==='woman';
  if(woman&&b.marital==='married')return s.status(400).json({error:'N\'Daliri cannot accept a woman who is already married.'});
  const poly=woman&&b.polygamy==='yes'?'either':polygamy(b.polygamy);
  // A married man must say his marriage is customary or Islamic (the Terms), and cannot say "one wife only".
  const nowM=hasM?marital(b.marital):g&&g.marital,nowP=hasP?poly:g&&g.polygamy,kind=['customary','islamic'].includes(b.marriage_kind)?b.marriage_kind:null;
  if(nowM==='married'&&!woman){
    if(!kind)return s.status(400).json({error:'Please say whether your marriage is customary or Islamic.'});
    if(nowP==='no')return s.status(400).json({error:'A married man cannot choose "one wife only". Choose "Open to it" or "plan more than one wife".'});
  }
  await pool.query('update users set marriage_kind=case when $2 then (case when $3::text=\'married\' then $6::text else null end) else marriage_kind end,marital=case when $2 then $3 else marital end,polygamy=case when $4 then $5 else polygamy end where id=$1',[id,hasM,marital(b.marital),hasP,poly,kind]);
  await pool.query('update users set town=$1,religion=$2,work=$3,want_children=case when $5 then $4 else want_children end,marry_when=case when $7 then $6 else marry_when end where id=$8',[tagText(b.town),faith(b.religion),tagText(b.work),kids(b.want_children),hasK,when(b.marry_when),hasW,id]);
  // suggestions already made that now clash with the new answers are dropped, so nobody is proposed a pair the filter would have kept apart
  if(hasM||hasP)await pool.query(`update matches m set status='closed' from users me,users o where me.id=$1 and m.status='proposed' and ((m.a=me.id and o.id=m.b) or (m.b=me.id and o.id=m.a)) and ${conflictSql('me','o')}`,[id]);
  if(hasK||hasW||hasM||hasP)await pool.query(`delete from matches m using users me,users o where me.id=$1 and m.status in ('ready','weak') and ((m.a=me.id and o.id=m.b) or (m.b=me.id and o.id=m.a)) and ${conflictSql('me','o')}`,[id]);
  s.json({ok:true});
}));
app.post('/api/setup',lim(20),wrap(async(q,s)=>{
  const id=uid(q);if(!id)return s.status(401).json({error:'Please sign in first.'});
  const b=q.body;
  await pool.query('update users set setup=true where id=$1',[id]);
  matchSoon();s.json({ok:true});
}));
// Deletes the person and, with them, their chats, photo, interests and requests
app.post('/api/account/delete',lim(10),wrap(async(q,s)=>{
  const id=uid(q);if(!id)return s.status(401).json({error:'Please sign in first.'});
  const u=await person(id);
  if(u){
    if(u.pw&&!(await okPw(String(q.body.password||''),u.pw)))return s.status(400).json({error:'That password is not right.'});
    // a paused account stays paused: keep only a scrambled copy of the number so it cannot simply join again
    const pending=u.flagged||(await pool.query("select 1 from reports where to_id=$1 union all select 1 from matches where reported_at is not null and not report_done and reported_by is distinct from $1 and (a=$1 or b=$1)",[id])).rowCount>0;
    if(pending)await pool.query('insert into blocked(phone) values($1) on conflict do nothing',[sign('blocked'+u.phone)]);
    await pool.query('delete from otps where phone=$1',[u.phone]);
    await pool.query('delete from users where id=$1',[id]);
    count('deleted');
  }
  s.setHeader('Set-Cookie','nd=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0');s.json({ok:true});
}));
// A copy of what we hold about the member, as a file they can keep
app.get('/api/account/export',lim(10),signedIn0,wrap(async(q,s)=>{
  const u=(await pool.query('select id,phone,name,age,gender,bio,tagline,town,religion,work,want_children,marry_when,marital,marriage_kind,polygamy,public,matching,confirmed,created_at,profile_at,consent_at,consent_v,photo is not null as has_photo from users where id=$1',[q.me])).rows[0];
  if(!u)return s.status(404).json({error:'We could not find your account. Please sign in again.'});
  const liked=(await pool.query('select to_id,created_at from interests where from_id=$1',[q.me])).rows;
  const chats=(await pool.query('select m.id,m.created_at,m.connected_at,m.ended_at,m.status,(select u2.name from users u2 where u2.id=case when m.a=$1 then m.b else m.a end) as with_name from matches m where (m.a=$1 or m.b=$1) and m.connected_at is not null',[q.me])).rows;
  const sent=(await pool.query("select match_id,body,kind,at from messages where from_id=$1 and kind is distinct from 'photo' order by id",[q.me])).rows;
  const asked=(await pool.query('select kind,note,done,at from requests where user_id=$1',[q.me])).rows;
  const coach=(await pool.query('select summary,status,done_at from coach_interviews where user_id=$1',[q.me])).rows[0]||null;
  // what the AI wrote about the member: how it rated each pairing and the notes it wrote. The other person's name is given only if you were introduced.
  const ratings=(await pool.query("select m.id,m.created_at,m.rating,case when m.a=$1 then m.common_a else m.common_b end as what_you_share,m.concern as ai_check_note,case when m.a=$1 then m.a_answer_at else m.b_answer_at end as you_answered_at,case when m.a=$1 then m.a_spoke_at else m.b_spoke_at end as you_first_wrote_at,case when m.proposed_at is not null or m.connected_at is not null then (select u2.name from users u2 where u2.id=case when m.a=$1 then m.b else m.a end) end as person from matches m where m.a=$1 or m.b=$1 order by m.id",[q.me])).rows;
  const notes=(await pool.query('select kind,body,at from coach_digests where for_user=$1 order by id',[q.me])).rows;
  await pool.query('update users set exported_at=now() where id=$1',[q.me]);
  s.set({'Content-Type':'application/json','Content-Disposition':'attachment; filename="my-ndaliri-data.json"','Cache-Control':'no-store'});
  s.send(JSON.stringify({about:'Your N\'Daliri data. Messages from other people are not included because they belong to them.',exported_at:new Date().toISOString(),account:{...u,phone:'+'+u.phone},people_you_showed_interest_in:liked.length,chats,messages_you_sent:sent,help_requests:asked,ai_coach_summary:coach,ai_match_ratings_about_you:ratings,ai_coach_notes_written_for_you:notes},null,2));
}));
app.post('/api/gender',lim(10),wrap(async(q,s)=>{
  const id=uid(q),g=q.body.gender;if(!id)return s.status(401).json({error:'Please sign in first.'});
  if(!['man','woman'].includes(g))return s.status(400).json({error:'Please choose man or woman.'});
  await pool.query('update users set gender=coalesce(gender,$1) where id=$2',[g,id]);s.json({ok:true});
}));
};
