// Plans and AI coach screens. Uses $ and api from the main page script.
(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const date=d=>new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
const get=async u=>{const r=await fetch(u),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||"Something went wrong. Please try again.");return j};
const dlg=(id,label)=>{let d=document.getElementById(id);if(d)return d;d=el("dialog");d.id=id;d.setAttribute("aria-label",label);document.body.append(d);
  d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-close]"))d.close()});return d};
const head=(d,title)=>{d.textContent="";const b=el("button","ic","×");b.type="button";b.setAttribute("data-close","");b.setAttribute("aria-label","Close");d.append(b,el("h3",null,title));return b};
const closeMenu=()=>{const m=document.getElementById("menu");if(m&&m.open)m.close()};
const btn=(label,cls,f)=>{const b=el("button","btn"+(cls?" "+cls:""),label);b.type="button";b.onclick=f;return b};

// ---------- Plans ----------
async function plans(){
  const d=dlg("plans","Plans");head(d,"Plans");closeMenu();
  const body=el("div");d.append(body);if(!d.open)d.showModal();body.append(el("p","muted","Loading…"));
  let p;try{p=await get("/api/plans")}catch(x){body.textContent=x.message;return}
  body.textContent="";
  const cur=p.plans.find(x=>x.id===p.tier);
  body.append(el("p",null,"You are on "+cur.label+(p.until?" until "+date(p.until):"")+". AI-picked matches in the last 30 days: "+p.used+(p.cap==null?" (no limit).":" of "+p.cap+".")));
  const pay=(price,ref,box)=>{box.textContent="";box.className="paybox";
    box.append(el("p",null,"We have your request. Price: "+price+"."),el("p",null,p.pay?("To pay: "+p.pay):"We will call you to arrange payment."),el("p",null,"Use this reference: "+ref+". We switch it on as soon as we receive the payment, and text you."))};
  p.plans.forEach(x=>{
    const c=el("div","plan"+(x.id===p.tier?" now":"")),h=el("h4");h.append(el("span",null,x.label),el("span","price",x.price));c.append(h);
    const ul=el("ul");
    ul.append(el("li",null,x.matches==null?"No limit on AI-picked matches":x.matches+" AI-picked matches a month"));
    ul.append(el("li",null,x.badge?"Confirmed badge check included":"Confirmed badge: one-time fee ("+p.badgeFee+")"));
    if(x.id==="free")ul.append(el("li",null,"Browse, chat and be matched"));
    if(x.interview)ul.append(el("li",null,"Private AI interview and answer comparison"));
    if(x.chatCoach)ul.append(el("li",null,"AI coach that reads your chat and writes private notes for you"));
    if(x.id!=="free")ul.append(el("li",null,"Your matches are picked first when two compete"));
    c.append(ul);
    if(x.id!=="free"){
      const box=el("div");
      if(x.id===p.tier)c.append(el("p","muted","This is your plan. Ask again to add more time."));
      const kind="plan:"+x.id,asked=p.open.includes(kind);
      const b=btn(x.id===p.tier?"Renew "+x.label:"Ask for "+x.label,x.id===p.tier?"alt":"",async()=>{b.disabled=true;try{const r=await api("/api/plans/request",{plan:x.id});pay(r.price,r.ref,box)}catch(e){box.textContent=e.message}});
      c.append(b,box);if(asked)pay(x.price,p.ref,box)}
    body.append(c)});
  if(!p.plans.find(x=>x.id===p.tier).badge&&!p.confirmed){
    const c=el("div","plan"),h=el("h4");h.append(el("span",null,"Confirmed badge"),el("span","price",p.badgeFee));c.append(h);
    c.append(el("p",null,p.badgePaid?"Paid. Open the menu, then Get the Confirmed badge, to send your ID.":"Pay the one-time fee, then send your Ghana Card and a selfie. Plus and Premium include it."));
    if(!p.badgePaid){const box=el("div");const b=btn("Ask to pay for the badge","alt",async()=>{b.disabled=true;try{const r=await api("/api/plans/request",{plan:"badge"});pay(r.price,r.ref,box)}catch(e){box.textContent=e.message}});c.append(b,box);if(p.open.includes("badge"))pay(p.badgeFee,p.ref,box)}
    body.append(c)}
}
window.ndPlans=plans;

// ---------- Private interview and summary ----------
const LABEL={goals:"Goals",values:"Values and faith",dealbreakers:"Deal-breakers",children:"Children",where_to_live:"Where to live",family:"Family",work_money:"Work and money",conflict_style:"Disagreements"};
async function coach(){
  const d=dlg("coach","AI coach");head(d,"AI coach");closeMenu();
  const body=el("div");d.append(body);if(!d.open)d.showModal();body.append(el("p","muted","Loading…"));
  let c;try{c=await get("/api/coach")}catch(x){body.textContent=x.message;return}
  body.textContent="";
  if(!c.interview){
    body.append(el("p",null,"The private AI interview is part of Plus and Premium. You talk to the AI alone about your goals, values and deal-breakers. Only you see your answers."),btn("See plans","",plans));return}
  if(c.status==="done"){summary(body,c.summary);return}
  interview(body,c.transcript||[]);
}
function summary(body,sm){
  body.textContent="";
  body.append(el("p",null,"Here is what your coach understood. Only you see this. Tick a line only if you are happy for the AI coach of someone you are chatting with to use it. Nobody reads your words."));
  const items=(sm&&sm.items)||{};
  Object.keys(items).forEach(k=>{
    const r=el("label","cs"),i=el("input");i.type="checkbox";i.checked=!!items[k].share;
    i.onchange=async()=>{try{await api("/api/coach/share",{key:k,share:i.checked})}catch(x){i.checked=!i.checked;toast(x.message)}};
    const t=el("span");t.append(el("b",null,LABEL[k]||k),el("span",null,items[k].text),el("small",null,"Let a chat partner's coach use this"));r.append(i,t);body.append(r)});
  body.append(el("p","muted","In any chat, open the menu and choose AI coach to compare answers. Premium members can also let the coach read their chat."));
  const b=btn("Start again","alt",async()=>{if(!await ask("Delete this summary and do the interview again?","Delete and start again"))return;try{await api("/api/coach/reset",{});coach()}catch(x){toast(x.message)}});body.append(b);
}
function interview(body,tr){
  body.classList.add("cbody");const log=el("div","coachlog"),row=el("div","coachrow"),inp=el("input"),go=btn("Send","",()=>send()),fin=btn("Finish now","alt",()=>send(true)),err=el("p","err");
  inp.maxLength=800;inp.setAttribute("aria-label","Your answer");inp.autocomplete="off";err.setAttribute("role","alert");
  row.append(inp,go);body.append(el("p","muted","Private. The AI is the only one who reads this, and the exact words are deleted a few days after you finish."),log,row,fin,err);
  const say=(t,me)=>{const b=el("div","b "+(me?"me":"ai"),t);log.append(b);b.scrollIntoView({block:"nearest"})};
  tr.forEach(m=>say(m.content,m.role==="user"));log.setAttribute("aria-live","polite");
  let busy=false;
  async function send(finish){
    if(busy)return;const t=finish?"":inp.value.trim();if(!finish&&!t&&tr.length)return;
    busy=true;go.disabled=fin.disabled=true;err.textContent="";if(t){say(t,true);inp.value=""}
    const w=el("div","b ai","Thinking…");log.append(w);w.scrollIntoView({block:"nearest"});
    try{const r=await api("/api/coach/interview",{text:t,finish:finish===true},90000);w.remove();
      if(r.done){summary(body,r.summary)}else{say(r.text,false);tr.push({role:"assistant",content:r.text})}}
    catch(x){w.remove();err.textContent=x.message;if(t)inp.value=t}
    busy=false;go.disabled=fin.disabled=false}
  if(!tr.length||tr[tr.length-1].role==="user")send();
  inp.addEventListener("keydown",e=>{if(e.key==="Enter")send()});
}

// ---------- Inside a chat ----------
function bar(box,c,name){
  if(!box)return;let t="";
  if(c.okMine&&c.okTheirs&&(c.mine||c.theirs))t=c.mine&&c.theirs?"AI coaches are on for both of you in this chat. You both agreed.":c.mine?"Your AI coach is on in this chat. "+name+" agreed.":name+"'s AI coach is on in this chat, and you agreed. It reads new messages here to give them private notes.";
  else if(!c.okMine)t=c.theirs?name+" would like an AI coach on this chat. It reads nothing unless you agree (chat menu, AI coach).":c.mine?"No AI coach is reading this chat, because you stopped agreeing.":"";
  else if(c.mine)t="Your AI coach starts only when "+name+" agrees. It reads nothing until then.";
  box.hidden=!t;box.textContent=t}
window.ndCoachBar=bar;
// a card inside the chat when a new coach note has arrived
window.ndCoachNote=(box,note,m)=>{if(!box)return;let seen=0;try{seen=+localStorage.getItem("nd_note_"+m.id)||0}catch(e){}
  if(!note||note.id<=seen){box.hidden=true;box.textContent="";return}
  if(!box.hidden)return;box.hidden=false;box.textContent="";
  const t=el("span",null,"Your AI coach has new notes for you."),o=btn("Read","",()=>{try{localStorage.setItem("nd_note_"+m.id,String(note.id))}catch(e){}box.hidden=true;chatCoach(m)}),x=el("button","more","Later");x.type="button";x.onclick=()=>{try{localStorage.setItem("nd_note_"+m.id,String(note.id))}catch(e){}box.hidden=true};
  box.append(t,o,x)};
async function chatCoach(m){
  const d=dlg("cc","AI coach for this chat");head(d,"AI coach for this chat");
  const body=el("div");d.append(body);if(!d.open)d.showModal();body.append(el("p","muted","Loading…"));
  const draw=async()=>{
    let c,n;try{[c,n]=await Promise.all([get("/api/coach"),get("/api/coach/notes?id="+m.id)])}catch(x){body.textContent=x.message;return}
    body.textContent="";
    if(c.chatCoach){
      body.append(el("p",null,n.coach.mine?(n.coach.okTheirs?"Your AI coach is on. It reads new messages in this chat, sent after you both agreed, and writes private notes for you (about 8 messages, or a day with a few), then again as the chat grows. "+m.name+" agreed.":"Your AI coach is waiting for "+m.name+" to agree. It reads nothing until they do."):"Ask for an AI coach to get private notes about this chat: what you share, and good questions to ask. It reads the chat only if both of you agree, so "+m.name+" is asked in the chat. The coach never gives scores."));
      body.append(btn(n.coach.mine?"Turn off my AI coach":"Ask for an AI coach",n.coach.mine?"alt":"",async()=>{try{await api("/api/coach/chat",{id:m.id,on:!n.coach.mine});draw()}catch(x){toast(x.message)}}))}
    else body.append(el("p",null,"The AI coach that reads a chat is part of Premium."),btn("See plans","alt",()=>{d.close();plans()}));
    // agreement: anyone can give or withdraw it, whatever their plan. Reading needs both people to agree.
    if(n.coach.theirs||n.coach.mine||n.coach.okMine){
      body.append(el("hr"),el("p",null,n.coach.okMine?"You agree that an AI coach may read new messages in this chat. You can stop agreeing at any time, and reading stops straight away.":n.coach.theirs?m.name+" would like an AI coach on this chat. It reads nothing unless you agree, and only messages sent after you agree.":"You have not agreed to an AI coach reading this chat."));
      if(n.coach.okMine||n.coach.theirs)body.append(btn(n.coach.okMine?"Stop agreeing":"I agree","alt",async()=>{try{await api("/api/coach/agree",{id:m.id,agree:!n.coach.okMine});draw()}catch(x){toast(x.message)}}))}
    if(c.interview){
      body.append(el("hr"));body.append(el("p",null,c.status==="done"?"Compare your answers with what "+m.name+" chose to share. Only the answers, not your chat.":"Finish your private AI interview (menu, AI coach) to compare answers."));
      if(c.status==="done")body.append(btn("Compare our answers","alt",async()=>{try{const r=await api("/api/coach/compare",{id:m.id});if(r.empty)toast(r.message);draw()}catch(x){toast(x.message)}}))}
    const box=el("div","notes");
    if(n.notes.length){body.append(el("hr"),el("h4",null,"Your notes"));
      n.notes.forEach(x=>{const b=x.body,w=el("div","note");w.append(el("small","muted",(x.kind==="compare"?"Comparing answers, ":"From your chat, ")+date(x.at)));
        if(b.themes&&b.themes.length){w.append(el("h5",null,"What stands out"));const ul=el("ul");b.themes.forEach(t=>{const li=el("li");li.append(el("b",null,t.title+": "),t.note);ul.append(li)});w.append(ul)}
        if(b.questions&&b.questions.length){w.append(el("h5",null,"Questions to try"));const ul=el("ul");b.questions.forEach(t=>ul.append(el("li",null,t)));w.append(ul)}
        if(b.care&&b.care.length){w.append(el("h5",null,"Keep in mind"));const ul=el("ul");b.care.forEach(t=>ul.append(el("li",null,t)));w.append(ul)}
        box.append(w)});body.append(box)}
  };
  draw();
}
window.ndChatCoach=chatCoach;

const wire=()=>{const a=document.getElementById("plansbtn"),b=document.getElementById("coachbtn");if(a)a.onclick=plans;if(b)b.onclick=coach};
wire();
})();
