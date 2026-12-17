// Shared code: chatcore. Moved out of server.js unchanged; see REVIEW.md ("Round 5").
const E=process.env;
module.exports=function(ctx){
const {pool,person,SSL,text}=ctx;
const mineMatch=async q=>(await pool.query('select * from matches where id=$1 and (a=$2 or b=$2)',[parseInt(q.body.id,10)||0,q.me])).rows[0];
async function starter(id){
  const m=(await pool.query('select * from matches where id=$1',[id])).rows[0];if(!m)return;
  const A=await person(m.a),B=await person(m.b);
  await pool.query('insert into messages(match_id,from_id,body) values($1,null,$2)',[id,`Welcome, ${A.name} and ${B.name}. You both said yes. Take your time, and share your number only when you are ready.`]);
}
const waiters=new Map();
function wakeLocal(id){for(const f of [...(waiters.get(id)||[])])f()}
// tell every server (through Postgres LISTEN/NOTIFY), so a person waiting on one server is woken by a message sent to another
function wake(id){wakeLocal(id);pool.query("select pg_notify('nd_chat',$1)",[String(id)]).catch(e=>console.error('notify',e.message))}
let listening=false,listener=null;
function listen(){
  if(listening)return;listening=true;
  const c=listener=new (require('pg').Client)({connectionString:E.DATABASE_URL,ssl:SSL});
  const again=e=>{if(!listening)return;listening=false;console.error('listener down, retrying:',e&&e.message);try{c.end()}catch(x){}setTimeout(listen,3000)};
  c.on('error',again);c.on('end',again);
  c.on('notification',n=>{if(n.channel==='nd_chat'&&/^\d+$/.test(n.payload||''))wakeLocal(+n.payload)});
  c.connect().then(()=>c.query('listen nd_chat')).catch(again);
}
// Text the other person about a new message, but only if they are away, and not on every message
async function ping(m,meId,msg){
  const mine=m.a===meId,other=mine?m.b:m.a,seen=mine?m.b_seen:m.a_seen,noted=mine?m.b_noted:m.a_noted,col=mine?'b_noted':'a_noted';
  const away=!seen||Date.now()-new Date(seen)>120000;
  const due=!noted||(seen&&new Date(noted)<new Date(seen))||Date.now()-new Date(noted)>3*3600000;
  if(away&&due){await pool.query(`update matches set ${col}=now() where id=$1`,[m.id]);await text(await person(other),msg||'You have a new message in your chat. Sign in to reply.','#chat-'+m.id)}
}
  async function stopListening(){listening=false;if(listener){try{await listener.end()}catch(e){}listener=null}} // used by stop() in server.js
  return {stopListening,listen,starter,wake,mineMatch,waiters,ping};
};
