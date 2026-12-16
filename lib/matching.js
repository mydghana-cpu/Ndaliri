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

// The text shown to members about a pair must never carry contact details or links (a member's profile text can leak into the AI's reply).
module.exports={shuffle,shortlist,parseRatings,proposalOrder,hasRoom,RATINGS};
