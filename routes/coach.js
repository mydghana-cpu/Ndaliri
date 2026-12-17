// Routes: coach. Moved out of server.js unchanged; see REVIEW.md ("Round 5").
const {unsafeText,REMOVED}=require('../lib/filters');
module.exports=function(ctx){
const {app,signedIn,wrap,person,tierOf,pool,TIERS,lim,coachSummary,ai,coachRules,COACH_KEYS,openChat,coachItems,coachNotes,wake}=ctx;
app.get('/api/coach',signedIn,wrap(async(q,s)=>{
  const me=await person(q.me),t=tierOf(me);
  const r=(await pool.query('select transcript,summary,status from coach_interviews where user_id=$1',[q.me])).rows[0];
  s.json({tier:t,interview:TIERS[t].interview,chatCoach:TIERS[t].chatCoach,status:r?r.status:'none',transcript:r&&r.status!=='done'?r.transcript:[],summary:r&&r.summary?r.summary:null});
}));
app.post('/api/coach/interview',lim(60),signedIn,wrap(async(q,s)=>{
  const me=await person(q.me);if(!me||me.flagged)return s.status(403).json({error:'Your account is paused.'});
  if(!TIERS[tierOf(me)].interview)return s.status(402).json({error:'The private AI interview is part of Plus and Premium. Open Plans in the menu.'});
  const row=(await pool.query('select transcript,status from coach_interviews where user_id=$1',[q.me])).rows[0];
  if(row&&row.status==='done')return s.status(400).json({error:'Your interview is finished. Choose Start again to redo it.'});
  const tr=Array.isArray(row&&row.transcript)?row.transcript.slice():[],text=String(q.body.text||'').trim().slice(0,800);
  if(text)tr.push({role:'user',content:text});
  else if(tr.length&&tr[tr.length-1].role==='assistant'&&q.body.finish!==true)return s.json({text:tr[tr.length-1].content});
  const turns=tr.filter(x=>x.role==='user').length,fin=q.body.finish===true||turns>=12;
  if(fin&&turns<2)return s.status(400).json({error:'Please answer a couple of questions first.'});
  const safe=tr.map(x=>x.role==='user'&&unsafeText(x.content)?{role:'user',content:REMOVED}:x);
  const save=(t2,extra)=>pool.query(`insert into coach_interviews(user_id,transcript,updated_at) values($1,$2::jsonb,now()) on conflict(user_id) do update set transcript=$2::jsonb,updated_at=now()${extra||''}`,[q.me,JSON.stringify(t2)]);
  const finish=async()=>{const summary=await coachSummary(me,safe);await save(tr);await pool.query("update coach_interviews set summary=$2::jsonb,status='done',done_at=now() where user_id=$1",[q.me,JSON.stringify(summary)]);return s.json({done:true,summary})};
  if(fin)return finish();
  const a=await ai(coachRules(me),[{role:'user',content:'Begin with a short greeting and your first question.'},...safe],400,{purpose:'coach_interview'});
  if(/^DONE\b/.test(a)){if(turns<2)return s.status(502).json({error:'Please try again.'});return finish()}
  tr.push({role:'assistant',content:a.slice(0,600)});await save(tr);s.json({text:a});
}));
app.post('/api/coach/share',lim(60),signedIn,wrap(async(q,s)=>{
  const key=String(q.body.key||'');if(!COACH_KEYS.includes(key))return s.status(400).json({error:'Unknown item.'});
  const r=await pool.query("update coach_interviews set summary=jsonb_set(summary,array['items',$2::text,'share'],to_jsonb($3::boolean)) where user_id=$1 and summary->'items'->$2::text is not null",[q.me,key,q.body.share===true]);
  s.json({ok:!!r.rowCount});
}));
app.post('/api/coach/reset',lim(10),signedIn,wrap(async(q,s)=>{await pool.query('delete from coach_interviews where user_id=$1',[q.me]);s.json({ok:true})}));
// Plus and Premium: compare my summary with what the other person chose to share (summaries only, no chat), at most once a week per chat
app.post('/api/coach/compare',lim(10),signedIn,wrap(async(q,s)=>{
  const m=await openChat(q.body.id,q.me),me=await person(q.me);if(!m)return s.status(400).json({error:'This chat is closed.'});
  if(!TIERS[tierOf(me)].interview)return s.status(402).json({error:'This is part of Plus and Premium. Open Plans in the menu.'});
  const mine=await coachItems(q.me,false);if(!Object.keys(mine).length)return s.status(400).json({error:'Finish your private AI interview first (menu, AI coach).'});
  const last=(await pool.query("select at from coach_digests where match_id=$1 and for_user=$2 and kind='compare' order by id desc limit 1",[m.id,q.me])).rows[0];
  if(last&&Date.now()-new Date(last.at)<7*864e5)return s.json({ok:true,again:true});
  const o=await person(m.a===q.me?m.b:m.a),theirs=await coachItems(o.id,true);
  if(!Object.keys(theirs).length)return s.json({ok:true,empty:true,message:`${o.name} has not shared any AI coach answers yet.`});
  let body;try{body=await coachNotes(me,o,mine,theirs,[])}catch(e){console.error('coach compare',e.message);return s.status(502).json({error:'The coach is busy. Please try again in a minute.'})}
  await pool.query("insert into coach_digests(match_id,for_user,kind,body) values($1,$2,'compare',$3::jsonb)",[m.id,q.me,JSON.stringify(body)]);
  s.json({ok:true});
}));
// Turn the coach on or off for my side of one chat. Off stops reading straight away. Both people are told in the chat.
app.post('/api/coach/chat',lim(20),signedIn,wrap(async(q,s)=>{
  const m=await openChat(q.body.id,q.me);if(!m)return s.status(400).json({error:'This chat is closed.'});
  const me=await person(q.me),col=m.a===q.me?'coach_a':'coach_b',on=q.body.on===true;
  if(on&&!TIERS[tierOf(me)].chatCoach)return s.status(402).json({error:'The AI chat coach is part of the Premium plan. Open Plans in the menu.'});
  if(on===!!m[col])return s.json({ok:true});
  const ok=m.a===q.me?'coach_ok_a':'coach_ok_b';
  await pool.query(`update matches set ${col}=${on?'now()':'null'}${on?`,${ok}=coalesce(${ok},now())`:''} where id=$1`,[m.id]);
  await pool.query('insert into messages(match_id,from_id,body) values($1,null,$2)',[m.id,on?`${me.name} would like an AI coach for this chat. The coach reads nothing unless both of you agree. Open the chat menu, AI coach, to agree or say no.`:`${me.name} turned off their AI coach for this chat.`]);
  wake(m.id);s.json({ok:true});
}));
// Agree (or stop agreeing) that an AI coach may read this chat. Anyone can do this, whatever their plan.
app.post('/api/coach/agree',lim(20),signedIn,wrap(async(q,s)=>{
  const m=await openChat(q.body.id,q.me);if(!m)return s.status(400).json({error:'This chat is closed.'});
  const me=await person(q.me),ok=m.a===q.me?'coach_ok_a':'coach_ok_b',yes=q.body.agree===true;
  if(yes===!!m[ok])return s.json({ok:true});
  await pool.query(`update matches set ${ok}=${yes?'now()':'null'} where id=$1`,[m.id]);
  await pool.query('insert into messages(match_id,from_id,body) values($1,null,$2)',[m.id,yes?`${me.name} agreed that an AI coach may read new messages in this chat.`:`${me.name} does not agree to an AI coach in this chat. Reading has stopped.`]);
  wake(m.id);s.json({ok:true});
}));
app.get('/api/coach/notes',signedIn,wrap(async(q,s)=>{
  const m=(await pool.query('select id,a,coach_a,coach_b,coach_ok_a,coach_ok_b,connected_at from matches where id=$1 and (a=$2 or b=$2)',[parseInt(q.query.id,10)||0,q.me])).rows[0];
  if(!m||!m.connected_at)return s.status(404).json({error:'This chat is not available any more.'});
  const mine=m.a===q.me;
  s.json({coach:{mine:!!(mine?m.coach_a:m.coach_b),theirs:!!(mine?m.coach_b:m.coach_a),okMine:!!(mine?m.coach_ok_a:m.coach_ok_b),okTheirs:!!(mine?m.coach_ok_b:m.coach_ok_a)},notes:(await pool.query('select id,kind,body,at from coach_digests where match_id=$1 and for_user=$2 order by id desc limit 8',[m.id,q.me])).rows});
}));
};
