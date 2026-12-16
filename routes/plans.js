// Routes: plans. Moved out of server.js unchanged; see REVIEW.md ("Round 5").
const E=process.env;
const {phoneOf}=require('../lib/filters');
module.exports=function(ctx){
const {app,signedIn,wrap,person,tierOf,pool,TIERS,PRICES,lim,text}=ctx;
const finite=n=>isFinite(n)?n:null;
app.get('/api/plans',signedIn,wrap(async(q,s)=>{
  const me=await person(q.me),t=tierOf(me);
  const used=(await pool.query("select count(*)::int n from matches where (a=$1 or b=$1) and proposed_at>now()-interval '30 days'",[q.me])).rows[0].n;
  const open=(await pool.query("select kind from requests where user_id=$1 and not done and (kind like 'plan:%' or kind='badge')",[q.me])).rows.map(r=>r.kind);
  s.json({tier:t,until:t==='free'?null:me.tier_until,used,cap:finite(TIERS[t].matches),badgePaid:!!me.badge_paid,confirmed:!!me.confirmed,open,pay:E.PAY_INFO||null,ref:'ND'+q.me,badgeFee:PRICES.badge,
    plans:['free','plus','premium'].map(id=>({id,label:TIERS[id].label,price:id==='free'?'Free':PRICES[id],matches:finite(TIERS[id].matches),badge:TIERS[id].badge,interview:TIERS[id].interview,chatCoach:TIERS[id].chatCoach}))});
}));
app.post('/api/plans/request',lim(10),signedIn,wrap(async(q,s)=>{
  const plan=q.body.plan;if(!['plus','premium','badge'].includes(plan))return s.status(400).json({error:'Please choose a plan.'});
  const me=await person(q.me);if(!me||me.flagged)return s.status(403).json({error:'Your account is paused.'});
  if(plan==='badge'&&(TIERS[tierOf(me)].badge||me.badge_paid||me.confirmed))return s.status(400).json({error:'You can already send your ID for the Confirmed badge.'});
  const kind=plan==='badge'?'badge':'plan:'+plan,note=String(q.body.note||'').trim().slice(0,300);
  const old=(await pool.query('select id from requests where user_id=$1 and kind=$2 and not done',[q.me,kind])).rows[0];
  if(old)await pool.query('update requests set note=$1 where id=$2',[note,old.id]);
  else{await pool.query('insert into requests(user_id,kind,note) values($1,$2,$3)',[q.me,kind,note]);
    if(E.ADMIN_PHONE)text({id:0,phone:phoneOf(E.ADMIN_PHONE)},`A member asked for ${plan==='badge'?'the Confirmed badge':'the '+TIERS[plan].label+' plan'}. See the admin page.`)}
  s.json({ok:true,again:!!old,ref:'ND'+q.me,pay:E.PAY_INFO||null,price:plan==='badge'?PRICES.badge:PRICES[plan]});
}));
};
