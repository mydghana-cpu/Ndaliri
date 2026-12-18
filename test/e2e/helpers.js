// Shared set-up for the end-to-end tests: a throwaway database, a pretend text-message service, a pretend AI, and a small web client.
// Needs TEST_DATABASE_URL (a Postgres database that can be wiped: every table in it is dropped at the start of a run).
const http=require('http');
const {Client}=require('pg');

const URL_=process.env.TEST_DATABASE_URL;
const enabled=!!URL_;

// ---- pretend services ----
function mockServer(handler){
  return new Promise(ok=>{
    const srv=http.createServer((q,s)=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{let j={};try{j=JSON.parse(b)}catch(e){}handler(q,s,j)})});
    srv.listen(0,'127.0.0.1',()=>ok(srv))})}

const sms=[];        // every text "sent": {to,message}
const aiCalls=[];    // every AI request: {kind,body}
let aiMode={};       // tests can change how the pretend AI behaves
const smsHandler=(q,s,j)=>{for(const to of j.recipients||[])sms.push({to,message:j.message});s.setHeader('content-type','application/json');s.end(JSON.stringify({status:'success'}))};
const reply=(s,text)=>{s.setHeader('content-type','application/json');s.end(JSON.stringify({content:[{type:'text',text}],usage:{input_tokens:100,output_tokens:20}}))};
const aiHandler=(q,s,j)=>{
  const sys=String(j.system||''),last=j.messages&&j.messages[j.messages.length-1],lastText=last?(typeof last.content==='string'?last.content:JSON.stringify(last.content)):'';
  if(aiMode.fail){s.statusCode=500;return s.end('{}')}
  if(sys.includes('safety checker')){aiCalls.push({kind:'profile_check',body:j});const bad=/BADPROFILE/.test(lastText);return reply(s,bad?'{"ok":false,"reason":"Please rewrite this."}':'{"ok":true}')}
  if(sys.includes('You compare marriage-minded')){
    const c=JSON.parse(last.content);aiCalls.push({kind:'matching',body:j,person:c.PERSON,candidates:c.candidates});
    return reply(s,JSON.stringify(c.candidates.map(x=>({id:x.id,rating:(aiMode.rating&&aiMode.rating(x))||'strong',for_person:'You both value family.',for_candidate:'You both value faith.',check:'None.'}))))}
  if(sys.includes('warm, respectful matchmaker')){
    aiCalls.push({kind:'interview',body:j});
    if(/write my profile now/i.test(lastText)||sys.includes('wants to stop the interview'))return reply(s,'PROFILE:A kind person who loves family\n\nI love my family and my church. I enjoy cooking, football and long walks, and I hope to build a peaceful home with a kind partner.');
    return reply(s,'Where are you from?')}
  if(sys.includes('You check a photo')){aiCalls.push({kind:'photo_check',body:j});return reply(s,'{"ok":true}')}
  if(sys.includes('gentle relationship coach writing private notes')){aiCalls.push({kind:'coach_notes',body:j});return reply(s,'{"themes":[{"title":"Family","note":"You both talk about family."}],"questions":["Where would you like to live?"],"care":[]}')}
  reply(s,'ok')};

// ---- database ----
async function resetDb(){const c=new Client({connectionString:URL_});await c.connect();await c.query('drop schema public cascade; create schema public;');await c.end()}

// ---- web client ----
let base='';
const setBase=b=>base=b;
async function api(method,path,{body,cookie,headers,raw}={}){
  const r=await fetch(base+path,{method,headers:{...(body!==undefined?{'content-type':'application/json'}:{}),...(cookie?{cookie}:{}),...headers},body:raw!==undefined?raw:(body!==undefined?JSON.stringify(body):undefined)});
  const t=await r.text();let json=null;try{json=JSON.parse(t)}catch(e){}
  const sc=r.headers.get('set-cookie');
  return{status:r.status,json,text:t,cookie:sc?sc.split(';')[0]:null,headers:r.headers}}

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(fn,ms=3000){const t=Date.now();while(Date.now()-t<ms){const v=await fn();if(v)return v;await sleep(25)}throw new Error('timed out waiting')}

let phoneN=0;
const newPhone=()=>'024'+String(1230000+(++phoneN)).padStart(7,'0');
// Full sign-up through the real routes: ask for a code, read it from the pretend text service, then verify.
async function signUp({name,age=30,gender,password='correct-horse-1',phone=newPhone(),s}){
  const before=sms.length;
  const o=await api('POST','/api/otp',{body:{phone}});if(o.status!==200)throw new Error('otp '+o.status+' '+o.text);
  const m=await waitFor(()=>sms.slice(before).find(x=>/code is (\d{6})/.test(x.message)));
  const code=m.message.match(/code is (\d{6})/)[1];
  const v=await api('POST','/api/verify',{body:{phone,code,name,age,gender,password,s}});if(v.status!==200)throw new Error('verify '+v.status+' '+v.text);
  await api('POST','/api/details',{cookie:v.cookie,body:{marital:'single',polygamy:'either'}});
  return{phone,name,cookie:v.cookie,pw:password,e164:'233'+phone.slice(1)}}

module.exports={enabled,URL_,mockServer,smsHandler,aiHandler,sms,aiCalls,setAi:m=>aiMode=m,resetDb,api,setBase,sleep,waitFor,signUp,newPhone};
