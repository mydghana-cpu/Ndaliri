// Routes: matches. Moved out of server.js unchanged; see REVIEW.md ("Round 5").
const E=process.env;
const {phoneOf,URGENT_CATS,REPORT_CATS,catOf}=require('../lib/filters');
module.exports=function(ctx){
const {app,lim,signedIn,wrap,pool,matchSoon,person,MEET,mineMatch,text,starter,adminText}=ctx;
// UI step 3 (round 25): the Today screen and the chat rows show real numbers that already exist.
// PROPOSAL_DAYS must equal the interval in lib/matcher.js that closes unanswered proposals; the chat gate must equal routes/talk.js (journey). Unit tests check both.
const PROPOSAL_DAYS=7,DAY=86400000;
const gate=()=>({days:+(E.CHAT_GATE_DAYS??0),msgs:+(E.CHAT_GATE_MSGS??20)});
app.post('/api/matching',lim(20),signedIn,wrap(async(q,s)=>{
  await pool.query('update users set matching=$1 where id=$2 and not flagged and not paused',[!!q.body.on,q.me]);
  if(q.body.on)matchSoon();else await pool.query("update matches set status='closed' where status in ('proposed','ready') and (a=$1 or b=$1)",[q.me]);
  s.json({ok:true});
}));
// R31-d: the activity strip on Today (see lib/pulse.js): shared weekly counts, a few under 5, plus whether this member has a photo
app.get('/api/pulse',signedIn,wrap(async(q,s)=>{
  const c=await require('../lib/pulse').counts(pool),me=(await pool.query('select photo is not null as p from users where id=$1',[q.me])).rows[0];
  s.json({...c,hasPhoto:!!(me&&me.p)})}));
app.get('/api/match',signedIn,wrap(async(q,s)=>{
  const me=(await pool.query('select matching,flagged,bio from users where id=$1',[q.me])).rows[0];if(!me)return s.json({});
  // One query for the whole list (it used to run three more queries per chat, up to 50 chats): the other person, the unread count and the last message come back with each row.
  const rows=(await pool.query(`select m.*,o.name o_name,o.age o_age,o.gender o_gender,o.tagline o_tagline,o.town o_town,o.religion o_religion,o.marital o_marital,o.polygamy o_polygamy,o.work o_work,o.confirmed o_confirmed,o.bio o_bio,o.phone o_phone,o.flagged o_flagged,
      (select count(*)::int from messages x where x.match_id=m.id and x.from_id=o.id and x.at>coalesce(case when m.a=$1 then m.a_seen else m.b_seen end,'epoch')) unread,
      (select count(*)::int from messages x where x.match_id=m.id and x.from_id=$1 and x.kind is null) sent_mine,
      (select count(*)::int from messages x where x.match_id=m.id and x.from_id=o.id and x.kind is null) sent_theirs,
      lm.body lm_body,lm.at lm_at,lm.from_id lm_from,lm.kind lm_kind
    from matches m join users o on o.id=case when m.a=$1 then m.b else m.a end
    left join lateral (select body,at,from_id,kind from messages where match_id=m.id order by id desc limit 1) lm on true
    where (m.a=$1 or m.b=$1) and m.reported_at is null and (m.status='proposed' or m.connected_at is not null) order by m.id desc limit 50`,[q.me])).rows;
  const G=gate();let current=null,last=null;const chats=[];
  for(const m of rows){
    const mine=m.a===q.me,said=mine?m.a_feedback:m.b_feedback;
    if(m.o_flagged)continue;
    const seen=mine?m.b_seen:m.a_seen;
    const preview=m.lm_at?{body:m.lm_kind==='number'?'Phone number shared':m.lm_kind==='photo'?(m.lm_from===q.me?'You sent your photo':'Sent you their photo'):m.lm_body,at:m.lm_at,mine:m.lm_from===q.me,med:m.lm_from==null,read:!!seen&&new Date(seen)>=new Date(m.lm_at)}:null;
    const x={...(m.o_marital&&{marital:m.o_marital}),...(m.o_polygamy&&{polygamy:m.o_polygamy}),preview,id:m.id,status:m.status,name:m.o_name,age:m.o_age,gender:m.o_gender,tagline:m.o_tagline,town:m.o_town,religion:m.o_religion,work:m.o_work,confirmed:m.o_confirmed,bio:m.o_bio,common:mine?m.common_a:m.common_b,answered:!!(mine?m.a_yes:m.b_yes),theyAnswered:!!(mine?m.b_yes:m.a_yes),feedback:said,checkin:!!m.checkin_at,phone:m.meet_at?'+'+m.o_phone:null,place:m.meet_at?MEET:null,ended:!!m.ended_at,unread:m.unread,
      ...(m.status==='proposed'&&m.proposed_at&&{daysLeft:Math.max(0,Math.ceil((new Date(m.proposed_at).getTime()+PROPOSAL_DAYS*DAY-Date.now())/DAY))}),
      ...(m.connected_at&&(()=>{const days=Math.max(0,Math.floor((Date.now()-new Date(m.connected_at))/DAY));return{sent:m.sent_mine,got:m.sent_theirs,days,open:!!m.meet_at||(days>=G.days&&m.sent_mine>=G.msgs&&m.sent_theirs>=G.msgs)}})())};
    if(!current&&!m.ended_at&&['proposed','connected'].includes(m.status))current=x;
    if(!last&&m.connected_at)last=x;
    if(m.connected_at&&(!m.ended_at||m.meet_at))chats.push(x);
  }
  s.json({matching:me.matching,flagged:me.flagged,written:!!me.bio,gate:G,current,last,chats});
}));
// move on to someone new; the chat stays open
app.post('/api/match/next',lim(10),signedIn,wrap(async(q,s)=>{
  const r=await pool.query("update matches set status='closed' where id=$1 and status='connected' and (a=$2 or b=$2) returning id",[parseInt(q.body.id,10)||0,q.me]);
  if(!r.rowCount)return s.status(400).json({error:'This match is no longer open.'});
  await pool.query('update users set matching=true where id=$1 and not flagged and not paused',[q.me]);matchSoon();s.json({ok:true});
}));
app.post('/api/match/answer',lim(30),signedIn,wrap(async(q,s)=>{
  const m=await mineMatch(q);if(!m||m.status!=='proposed')return s.status(400).json({error:'This match is no longer open.'});
  const [col,otherId,otherYes]=m.a===q.me?['a_yes',m.b,m.b_yes]:['b_yes',m.a,m.a_yes],ansCol=m.a===q.me?'a_answer_at':'b_answer_at'; // ansCol = the column that records the time of this person's answer
  if(!q.body.yes){
    const r=await pool.query(`update matches set status='declined',declined_how='no',${ansCol}=coalesce(${ansCol},now()) where id=$1 and status='proposed' returning id`,[m.id]);
    await pool.query('delete from interests where from_id=$1 and to_id=$2',[q.me,otherId]);
    if(r.rowCount&&otherYes)await text(await person(otherId),'Your last match did not work out this time. We will keep looking for you.','#match');
    matchSoon();return s.json({ok:true});
  }
  const changed=await pool.query(`update matches set ${col}=true,${ansCol}=coalesce(${ansCol},now()) where id=$1 and status='proposed' and ${col} is not true returning id`,[m.id]);
  const both=await pool.query("update matches set status='connected',connected_at=now() where id=$1 and status='proposed' and a_yes and b_yes returning id",[m.id]);
  if(both.rowCount){
    const me=await person(q.me),o=await person(otherId);
    await text(me,"You both said yes! Open N'Daliri to say hello in the chat.",'#chat-'+m.id);
    await text(o,"You both said yes! Open N'Daliri to say hello in the chat.",'#chat-'+m.id);
    starter(m.id).catch(e=>console.error('starter failed',e.message));
  }else if(changed.rowCount)await text(await person(otherId),'Good news: your match said yes. Sign in to give your answer.','#match');
  s.json({ok:true});
}));
app.post('/api/match/feedback',lim(30),signedIn,wrap(async(q,s)=>{
  const m=await mineMatch(q),f=q.body.result;
  if(!m||(m.status!=='connected'&&!(f==='not_for_me'&&m.connected_at&&!m.ended_at))||!['going_well','not_for_me','not_met'].includes(f))return s.status(400).json({error:'This match is no longer open.'});
  const col=m.a===q.me?'a_feedback':'b_feedback';
  await pool.query(`update matches set ${col}=$1${f==='not_met'?'':",status='closed'"} where id=$2`,[f,m.id]);
  if(f==='not_for_me')await pool.query('update matches set ended_at=now() where id=$1',[m.id]);
  // it is going well for this person, so stop sending them new matches until they switch it back on
  if(f==='going_well')await pool.query('update users set matching=false where id=$1',[q.me]);
  if(f==='not_for_me')matchSoon();s.json({ok:true});
}));
// Report buttons. 'money' and 'rude' (threats) go to the top of the admin queue.
const reportSms=c=>adminText((URGENT_CATS.includes(c)?'URGENT report: ':'A report: ')+REPORT_CATS[c].toLowerCase()+'. Please read it on the admin page.');
app.post('/api/match/report',lim(10),signedIn,wrap(async(q,s)=>{
  const m=await mineMatch(q);if(!m||!m.proposed_at||m.reported_at||!['connected','proposed','closed','declined'].includes(m.status))return s.status(400).json({error:'This match is no longer open.'});
  const other=m.a===q.me?m.b:m.a;
  const cat=catOf(q.body.category);
  await pool.query("update matches set status='closed',reported_by=$1,reported_at=now(),report=$2,report_cat=$4 where id=$3",[q.me,String(q.body.reason||'').slice(0,500),m.id,cat]);
  // The chat ends and the two never meet again, but the reported person is NOT paused: the team reads the report and decides.
  await pool.query('insert into blocks(from_id,to_id) values($1,$2) on conflict do nothing',[q.me,other]);
  await pool.query('delete from interests where (from_id=$1 and to_id=$2) or (from_id=$2 and to_id=$1)',[q.me,other]);
  await reportSms(cat);
  s.json({ok:true});
}));
app.post('/api/report',lim(10),signedIn,wrap(async(q,s)=>{
  const to=parseInt(q.body.id,10)||0,me=await person(q.me);
  const t=me&&me.bio&&(await pool.query('select 1 from users where id=$1 and id<>$2 and public and bio is not null and gender<>$3',[to,q.me,me.gender])).rows[0];
  if(!t)return s.status(400).json({error:'This profile is not available. If your own profile is not finished yet, please finish it first.'});
  const cat=catOf(q.body.category);
  const r=await pool.query('insert into reports(from_id,to_id,reason,category) values($1,$2,$3,$4) on conflict do nothing',[q.me,to,String(q.body.reason||'').slice(0,500),cat]);
  if(r.rowCount)await reportSms(cat);
  s.json({ok:true});
}));
};
