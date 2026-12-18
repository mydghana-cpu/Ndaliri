// Routes: talk. Moved out of server.js unchanged; see REVIEW.md ("Round 5").
const E=process.env;
const {chatBlock,phoneOf}=require('../lib/filters');
module.exports=function(ctx){
const {app,signedIn,wrap,pool,waiters,PHOTO_SECS,sealPhoto,openPhoto,lim,mineMatch,ping,wake,person,text,MEET,matchSoon,adminText}=ctx;
// Milestones: number sharing and "Let's meet" open after enough days and messages from BOTH people. Only counts, never what was said.
const VOICE_ON=()=>E.VOICE_NOTES==='on'; // voice notes are OFF at launch (owner's decision, round 21); set VOICE_NOTES=on to bring them back
const journey=async(m,me)=>{const needDays=+(E.CHAT_GATE_DAYS??7),needMsgs=+(E.CHAT_GATE_MSGS??20),other=m.a===me?m.b:m.a;
  const c=(await pool.query('select count(*) filter (where from_id=$2)::int mine,count(*) filter (where from_id=$3)::int theirs from messages where match_id=$1 and kind is null',[m.id,me,other])).rows[0];
  const p=(await pool.query('select a_photo and b_photo as photos,meet_at is not null as met from matches where id=$1',[m.id])).rows[0]||{};
  const days=Math.max(0,Math.floor((Date.now()-new Date(m.connected_at))/86400000));
  return{voiceOn:VOICE_ON(),voice:VOICE_ON()&&Math.min(c.mine,c.theirs)>=Math.ceil(needMsgs/2),days,needDays,needMsgs,mine:c.mine,theirs:c.theirs,photos:!!p.photos,open:!!p.met||(days>=needDays&&c.mine>=needMsgs&&c.theirs>=needMsgs)}};
const LOCKED='Not open yet. Keep chatting: the bar beside your chat shows what is left.';
app.get('/api/talk',signedIn,wrap(async(q,s)=>{
  const m=(await pool.query('select * from matches where id=$1 and (a=$2 or b=$2)',[parseInt(q.query.id,10)||0,q.me])).rows[0];
  if(!m||!m.connected_at)return s.status(404).json({error:'This chat is not available any more.'});
  const mine=m.a===q.me;
  const sc=mine?'a_seen':'b_seen';
  await pool.query(`update matches set ${sc}=now() where id=$1 and (${sc} is null or ${sc}<now()-interval '15 seconds' or ${sc}<(select max(at) from messages where match_id=$1 and from_id<>$2))`,[m.id,q.me]);
  const since=parseInt(q.query.since,10)||0,load=async()=>(await pool.query('select id,from_id,body,kind,at from messages where match_id=$1 and id>$2 order by id limit 100',[m.id,since])).rows;
  let ms=await load();
  if(!ms.length&&q.query.wait==='1'){
    await new Promise(res=>{let done=false;const set=waiters.get(m.id)||new Set();waiters.set(m.id,set);
      const fin=()=>{if(done)return;done=true;clearTimeout(t);set.delete(fin);if(!set.size&&waiters.get(m.id)===set)waiters.delete(m.id);res()};const t=setTimeout(fin,20000);set.add(fin);q.on('close',fin)});
    ms=await load();
  }
  const f=(await pool.query('select a_photo,b_photo,a_view_at,b_view_at,a_meet,b_meet,a_seen,b_seen,meet_at,ended_at,reported_at,coach_a,coach_b,coach_ok_a,coach_ok_b from matches where id=$1',[m.id])).rows[0];if(!f)return s.status(404).json({error:'This chat is not available any more.'}); // deleted while we waited
  s.json({journey:await journey(m,q.me),messages:ms.map(x=>({id:x.id,body:x.body,kind:x.kind||'text',mine:x.from_id===q.me,med:x.from_id==null,at:x.at})),read:mine?f.b_seen:f.a_seen,photo:{have:(await pool.query('select 1 from users where id=$1 and photo is not null',[q.me])).rowCount>0,mine:mine?f.a_photo:f.b_photo,theirs:mine?f.b_photo:f.a_photo,...(w=>({expired:w.left<=0&&w.on,left:Math.max(0,w.left)}))((vv=>vv?{on:true,left:Math.ceil(PHOTO_SECS+5-(Date.now()-new Date(vv))/1000)}:{on:false,left:0})(mine?f.a_view_at:f.b_view_at))},coach:{mine:!!(mine?f.coach_a:f.coach_b),theirs:!!(mine?f.coach_b:f.coach_a),okMine:!!(mine?f.coach_ok_a:f.coach_ok_b),okTheirs:!!(mine?f.coach_ok_b:f.coach_ok_a),note:(await pool.query('select id,kind from coach_digests where match_id=$1 and for_user=$2 order by id desc limit 1',[m.id,q.me])).rows[0]||null},iMeet:mine?f.a_meet:f.b_meet,meet_at:f.meet_at,closed:!!(f.ended_at||f.reported_at)});
}));
app.post('/api/talk',lim(60),signedIn,wrap(async(q,s)=>{
  const m=await mineMatch(q),t=String(q.body.text||'').trim().slice(0,500);
  if(!m||!m.connected_at||m.ended_at||m.reported_at||!t)return s.status(400).json({error:'This chat is closed.'});
  if((await pool.query('select 1 from users where id in($1,$2) and flagged',[m.a,m.b])).rowCount)return s.status(400).json({error:'This chat is closed.'});
  const blocked=chatBlock(t);
  if(blocked){if(blocked.flag)await pool.query('update matches set chat_flag=true where id=$1',[m.id]);return s.status(400).json({error:blocked.error})}
  await pool.query('insert into messages(match_id,from_id,body) values($1,$2,$3)',[m.id,q.me,t]);
  await pool.query(`update matches set ${m.a===q.me?'a_spoke_at':'b_spoke_at'}=now() where id=$1 and ${m.a===q.me?'a_spoke_at':'b_spoke_at'} is null`,[m.id]); // kept after the messages themselves are deleted
  ping(m,q.me).catch(()=>{});wake(m.id);
  s.json({ok:true});
}));
// Voice notes: open once both have sent a few messages. Saved scrambled like photos, only the two in the chat can play them,
// and they are deleted with the other messages. Nothing can filter what is said, so the report button matters here.
const isAudio=b=>b.length>100&&(b.subarray(0,4).toString('hex')==='1a45dfa3'||b.subarray(4,8).toString()==='ftyp'||b.subarray(0,4).toString()==='OggS');
app.post('/api/talk/voice',lim(20),signedIn,wrap(async(q,s)=>{
  if(!VOICE_ON())return s.status(404).json({error:'Voice notes are not available.'});
  const m=await mineMatch(q);if(!m||!m.connected_at||m.ended_at||m.reported_at)return s.status(400).json({error:'This chat is closed.'});
  if((await pool.query('select 1 from users where id in($1,$2) and flagged',[m.a,m.b])).rowCount)return s.status(400).json({error:'This chat is closed.'});
  if(!(await journey(m,q.me)).voice)return s.status(403).json({error:LOCKED});
  const d=/^data:(audio\/(?:webm|mp4|ogg))[^,]*;base64,([A-Za-z0-9+\/=]+)$/.exec(String(q.body.audio||'')),buf=d&&Buffer.from(d[2],'base64');
  if(!buf||!isAudio(buf)||buf.length>1000000)return s.status(400).json({error:'That recording could not be sent. Try a shorter one.'});
  await pool.query("insert into messages(match_id,from_id,body,kind,audio,audio_type) values($1,$2,'Voice note','voice',$3,$4)",[m.id,q.me,sealPhoto(buf),d[1]]);
  ping(m,q.me).catch(()=>{});wake(m.id);s.json({ok:true});
}));
app.get('/api/talk/voice',lim(120),signedIn,wrap(async(q,s)=>{
  if(!VOICE_ON())return s.status(404).json({error:'Voice notes are not available.'});
  const r=(await pool.query("select x.audio,x.audio_type from messages x join matches m on m.id=x.match_id where x.id=$1 and x.kind='voice' and (m.a=$2 or m.b=$2) and m.ended_at is null and m.reported_at is null",[parseInt(q.query.id,10)||0,q.me])).rows[0];
  if(!r)return s.status(404).json({error:'This voice note is not available.'});
  s.set({'Content-Type':r.audio_type,'Cache-Control':'no-store'}).send(openPhoto(r.audio));
}));
app.post('/api/talk/number',lim(10),signedIn,wrap(async(q,s)=>{
  const m=await mineMatch(q);if(!m||!m.connected_at||m.ended_at||m.reported_at)return s.status(400).json({error:'This chat is closed.'});
  if(!(await journey(m,q.me)).open)return s.status(403).json({error:LOCKED});
  if((await pool.query('select 1 from users where id in($1,$2) and flagged',[m.a,m.b])).rowCount)return s.status(400).json({error:'This chat is closed.'});
  if((await pool.query("select 1 from messages where match_id=$1 and from_id=$2 and kind='number'",[m.id,q.me])).rowCount)return s.json({ok:true});
  const me=await person(q.me);
  await pool.query("insert into messages(match_id,from_id,body,kind) values($1,$2,$3,'number')",[m.id,q.me,'+'+me.phone]);
  // once both have shared, it counts as agreeing to meet: it shows up in your Couples to call list
  const both=(await pool.query("select count(distinct from_id)::int n from messages where match_id=$1 and kind='number'",[m.id])).rows[0].n===2;
  if(both){await pool.query('update matches set numbers_at=now() where id=$1 and numbers_at is null',[m.id]);
    const r=await pool.query('update matches set meet_at=now() where id=$1 and meet_at is null returning id',[m.id]);
    if(r.rowCount)adminText('A couple exchanged numbers. See the admin page.')}
  ping(m,q.me).catch(()=>{});wake(m.id);s.json({ok:true});
}));
app.post('/api/talk/meet',lim(20),signedIn,wrap(async(q,s)=>{
  const m=await mineMatch(q);if(!m||!m.connected_at||m.ended_at||m.reported_at)return s.status(400).json({error:'This chat is closed.'});
  if(!(await journey(m,q.me)).open)return s.status(403).json({error:LOCKED});
  const col=m.a===q.me?'a_meet':'b_meet',other=m.a===q.me?m.b:m.a;
  await pool.query(`update matches set ${col}=true where id=$1`,[m.id]);
  // both agreeing is also a swap of numbers (the two texts below carry them), so the funnel counts it as one (round 13)
  const both=await pool.query('update matches set meet_at=now(),numbers_at=coalesce(numbers_at,now()) where id=$1 and a_meet and b_meet and meet_at is null returning id',[m.id]);
  const me=await person(q.me),o=await person(other);
  if(both.rowCount){
    text(me,`You both want to meet! ${o.name}: +${o.phone}. Meet in daytime at ${MEET} and tell someone you trust.`,'#chat-'+m.id);
    text(o,`You both want to meet! ${me.name}: +${me.phone}. Meet in daytime at ${MEET} and tell someone you trust.`,'#chat-'+m.id);
    adminText('Couple agreed to meet, see the admin page.');
  }else text(o,'Someone you are chatting with would like to meet you. Sign in to answer.','#chat-'+m.id);
  s.json({ok:true});
}));
// Block: the chat ends, and the two never see each other again in Browse or matching. The other person is not told.
app.post('/api/talk/block',lim(10),signedIn,wrap(async(q,s)=>{
  const m=await mineMatch(q);if(!m)return s.status(400).json({error:'This chat is not available.'});
  const other=m.a===q.me?m.b:m.a;
  await pool.query('insert into blocks(from_id,to_id) values($1,$2) on conflict do nothing',[q.me,other]);
  await pool.query("update matches set status='closed',ended_at=coalesce(ended_at,now()),a_photo=false,b_photo=false where id=$1",[m.id]);
  await pool.query('delete from interests where (from_id=$1 and to_id=$2) or (from_id=$2 and to_id=$1)',[q.me,other]);
  wake(m.id);matchSoon();s.json({ok:true})}));
};
