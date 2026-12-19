// R31-d: the small "what is going on" numbers on Today. Real counts only, from data the site already has. A small count could point to one person,
// so anything under FEW shows as "a few" and a zero is left out. Counts are shared by everyone and kept for a minute.
const FEW=5,TTL=60000;
const soft=n=>{n=Math.max(0,+n||0);return n===0?null:n<FEW?{few:true}:{n}}; // null: leave the number out
let cache=null,at=0;
async function counts(pool,now=Date.now()){
  if(cache&&now-at<TTL)return cache;
  const q=async s=>(await pool.query(s)).rows[0].c;
  const [people,yes,looking,members,withPhoto]=await Promise.all([
    q("select count(*)::int c from users where public and not flagged and bio is not null and created_at>now()-interval '7 days'"),
    q("select count(*)::int c from matches where connected_at>now()-interval '7 days' and reported_at is null"),
    q("select count(*)::int c from users where matching and not flagged and not paused"),
    q("select count(*)::int c from users where not flagged and bio is not null"),
    q("select count(*)::int c from users where not flagged and bio is not null and photo is not null")]);
  // the photo share is only worth showing once there are enough members for it to mean something, and it is rounded to the nearest 5
  const photoPct=members>=20?Math.round(withPhoto/members*20)*5:null;
  cache={newPeople:soft(people),bothYes:soft(yes),looking:soft(looking),photoPct};at=now;return cache}
const reset=()=>{cache=null;at=0};
module.exports={FEW,soft,counts,reset};
