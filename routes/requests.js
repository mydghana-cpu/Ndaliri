// Routes: requests. Moved out of server.js unchanged; see REVIEW.md ("Round 5").
const E=process.env;
const {phoneOf}=require('../lib/filters');
module.exports=function(ctx){
const {app,signedIn,fees,lim,wrap,person,pool,text,openChat}=ctx;
// Members can also reach the team directly, outside the site
const REPLY_TIME=E.REPLY_TIME||'2 working days';
app.get('/api/contact',signedIn,(q,s)=>{const p=E.CONTACT_PHONE&&phoneOf(E.CONTACT_PHONE);s.json({phone:p?'+'+p:null,email:E.CONTACT_EMAIL||null,reply:REPLY_TIME})});
app.get('/api/fees',(q,s)=>s.json(fees()));
app.post('/api/request',lim(10),signedIn,wrap(async(q,s)=>{
  const kind=q.body.kind;if(!['meet','counsel','contact'].includes(kind))return s.status(400).json({error:'Please choose a service.'});
  const me=await person(q.me);if(!me||(me.flagged&&kind!=='contact'))return s.status(403).json({error:'Your account is paused.'});
  // 'Contact us about my account' also works for a paused member, so there is always a way to ask or appeal
  if(kind==='contact'){
    const msg=String(q.body.note||'').trim().slice(0,1000);
    if(msg.length<10)return s.status(400).json({error:'Please tell us a little more, at least a short sentence.'});
    const o=(await pool.query("select id,note from requests where user_id=$1 and kind='contact' and not done",[q.me])).rows[0];
    if(o)await pool.query('update requests set note=$1 where id=$2',[(o.note+'\n---\n'+msg).slice(0,2000),o.id]);
    else await pool.query("insert into requests(user_id,kind,note) values($1,'contact',$2)",[q.me,msg]);
    if(E.ADMIN_PHONE)text({id:0,phone:phoneOf(E.ADMIN_PHONE)},'A member sent a message about their account. See the admin page.');
    return s.json({ok:true,again:!!o,reply:REPLY_TIME});
  }
  const m=kind==='meet'&&q.body.id?await openChat(q.body.id,q.me):null;
  const note=String(q.body.note||'').trim().slice(0,500);
  const old=(await pool.query('select id from requests where user_id=$1 and kind=$2 and not done and match_id is not distinct from $3',[q.me,kind,m?m.id:null])).rows[0];
  if(old){await pool.query('update requests set note=$1 where id=$2',[note,old.id]);return s.json({ok:true,again:true})}
  await pool.query('insert into requests(user_id,match_id,kind,note) values($1,$2,$3,$4)',[q.me,m?m.id:null,kind,note]);
  if(E.ADMIN_PHONE)text({id:0,phone:phoneOf(E.ADMIN_PHONE)},`A member asked for ${kind==='meet'?'help arranging a meeting':'counselling'}. See the admin page.`);
  s.json({ok:true});
}));
};
