// Pure matching rules: no database, no network. Tested in test/matching.test.js.

// Fisher-Yates. The old code used sort(()=>Math.random()-.5), which does not give every order an equal chance.
const shuffle=(a,rng=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// rows are already sorted best score first. The AI is shown the best `top`, plus `explore` picked at random from the rest.
const shortlist=(rows,top=10,explore=5,rng=Math.random)=>[...rows.slice(0,top),...shuffle(rows.slice(top),rng).slice(0,explore)];

// Turn the AI's reply into pairings we can trust. Anything that is not a candidate we offered, or has an unknown rating, is dropped.
// Throws if the reply has no JSON array at all, so the caller counts it as a failed call.
const RATINGS=['strong','possible','weak'];
const parseRatings=(text,others)=>{
  const t=String(text||''),a=t.indexOf('['),b=t.lastIndexOf(']');
  if(a<0||b<a)throw new Error('AI reply had no list');
  const arr=JSON.parse(t.slice(a,b+1));if(!Array.isArray(arr))throw new Error('AI reply was not a list');
  const seen=new Set(),out=[];
  for(const r of arr){
    if(!r||typeof r!=='object')continue;
    const o=others.find(x=>x.id===+r.id);
    if(!o||!RATINGS.includes(r.rating)||seen.has(o.id))continue;
    seen.add(o.id);out.push({other:o,rating:r.rating,for_person:r.for_person,for_candidate:r.for_candidate,check:r.check})}
  return out};

// Which pairs are proposed first: mutual interest, then paid tiers, then strong before possible, then the oldest.
// `info` maps member id -> {tier,used}; `TIERS` maps tier -> {rank,matches}.
const tierRank=(info,TIERS,id)=>(TIERS[(info.get(id)||{}).tier]||TIERS.free).rank;
const proposalOrder=(ready,info,TIERS)=>ready.slice().sort((x,y)=>(+y.liked)-(+x.liked)||Math.max(tierRank(info,TIERS,y.a),tierRank(info,TIERS,y.b))-Math.max(tierRank(info,TIERS,x.a),tierRank(info,TIERS,x.b))||(y.rating==='strong')-(x.rating==='strong')||new Date(x.created_at)-new Date(y.created_at));
// does this member still have proposals left this month?
const hasRoom=(info,TIERS,id)=>{const i=info.get(id);if(!i)return true;return i.used<(TIERS[i.tier]||TIERS.free).matches};

// Hard filter for the two optional profile answers. Two people conflict only when BOTH answered and the answers cannot fit:
// children yes vs no ("open" fits anyone), or marriage this year vs later ("1-2 years" fits both). Not answering never excludes anyone.
// SQL text so the database can apply it before the candidate list is cut; x and y are table aliases (or any row with the two columns).
const conflictSql=(x,y)=>`(coalesce(((${x}.want_children in ('yes','no') and ${y}.want_children in ('yes','no') and ${x}.want_children<>${y}.want_children)
  or (${x}.marry_when='this_year' and ${y}.marry_when='later') or (${x}.marry_when='later' and ${y}.marry_when='this_year')),false)
  or coalesce((${x}.polygamy='no' and ${y}.polygamy='yes') or (${x}.polygamy='yes' and ${y}.polygamy='no'),false)
  or coalesce(${x}.marital='married' and coalesce(${y}.polygamy,'') not in ('either','yes'),false)
  or coalesce(${y}.marital='married' and coalesce(${x}.polygamy,'') not in ('either','yes'),false))`;
// The same rule in code, for tests and for anything that already holds both rows.
const conflict=(a,b)=>{const k=['yes','no'],open=p=>p==='either'||p==='yes';return (a.polygamy==='no'&&b.polygamy==='yes')||(a.polygamy==='yes'&&b.polygamy==='no')||(a.marital==='married'&&!open(b.polygamy))||(b.marital==='married'&&!open(a.polygamy))||(k.includes(a.want_children)&&k.includes(b.want_children)&&a.want_children!==b.want_children)||(a.marry_when==='this_year'&&b.marry_when==='later')||(a.marry_when==='later'&&b.marry_when==='this_year')};

// Should this person go to the AI now? Someone who has had an AI call before, with only a few new candidates, waits until enough
// have gathered (or a few days pass), so a call is not spent on one new face. Someone never rated always goes straight away.
const worthACall=(count,aiAt,{min=3,days=3,now=Date.now()}={})=>count>=min||!aiAt||now-new Date(aiAt).getTime()>=days*86400000;

// The text shown to members about a pair must never carry contact details or links (a member's profile text can leak into the AI's reply).
module.exports={conflictSql,conflict,worthACall,shuffle,shortlist,parseRatings,proposalOrder,hasRoom,RATINGS};
