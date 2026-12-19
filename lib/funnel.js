// Shared code: funnel and retention report for the admin page (role 6). Read-only: it only counts, and it never returns a name or a phone number.
// "since" limits the report to members who signed up in that period (or proposals made in it); 0 means everything.
const {srcList,READY}=require('./filters');
module.exports=function(ctx){
const {pool}=ctx;
const WINDOWS=[7,30,90,0];
const median=(col)=>`percentile_cont(0.5) within group (order by ${col})`;
const hrs=(a,b)=>`extract(epoch from (${a}-${b}))/3600`;

async function funnelReport(days){
  const d=WINDOWS.includes(+days)?+days:30;
  const since=d?`now()-interval '${d} days'`:`'epoch'::timestamptz`; // d is one of the whole numbers above, never text from the browser
  // the day the new measurements began: figures that depend on them only cover what happened after it
  const track=(await pool.query("select min(day)::text d from daily_counts where k='tracking_started'")).rows[0].d;
  const tracked=`'${track||'2100-01-01'}'::date`;

  // 1. Members: how far each person who signed up in the period got, men and women apart
  // Round 22 (role 12, P10): this used to ask the matches table ten separate questions for every member, one by one (0.85 s at 3,000 members, and
  // growing with members times matches). Now matches are read once, folded to one row per member, and joined. The counts are the same.
  const steps=(await pool.query(`with w as (select id,gender,bio,photo is not null has_photo,(${READY}) is_ready from users where created_at>=${since}),
    side as (select a id,proposed_at,connected_at,meet_at,a_yes yes,a_spoke_at spoke,(a_feedback='going_well' or b_feedback='going_well') gw from matches where a in (select id from w)
      union all select b,proposed_at,connected_at,meet_at,b_yes,b_spoke_at,(a_feedback='going_well' or b_feedback='going_well') from matches where b in (select id from w)),
    f as (select id,bool_or(proposed_at is not null) proposed,bool_or(proposed_at is not null and coalesce(yes,false)) said_yes,bool_or(connected_at is not null) chat,
      bool_or(connected_at>=${tracked}) chat_tracked,bool_or(connected_at>=${tracked} and spoke is not null) spoke,bool_or(meet_at is not null) meet,bool_or(coalesce(gw,false)) going_well
      from side group by id)
    select coalesce(w.gender,'unset') g,count(*)::int signed_up,
      count(*) filter (where w.bio is not null)::int profile,
      count(*) filter (where w.has_photo)::int photo,
      count(*) filter (where w.is_ready)::int ready,
      count(*) filter (where f.proposed)::int proposed,
      count(*) filter (where f.said_yes)::int said_yes,
      count(*) filter (where f.chat)::int chat,
      count(*) filter (where f.chat_tracked)::int chat_tracked,
      count(*) filter (where f.spoke)::int spoke,
      count(*) filter (where f.meet)::int meet,
      count(*) filter (where f.going_well)::int going_well
    from w left join f on f.id=w.id group by 1`)).rows;
  const zero={signed_up:0,profile:0,photo:0,ready:0,proposed:0,said_yes:0,chat:0,chat_tracked:0,spoke:0,meet:0,going_well:0};
  const members={all:{...zero},man:{...zero},woman:{...zero}};
  for(const r of steps){const g=r.g==='man'||r.g==='woman'?r.g:null;for(const k of Object.keys(zero)){members.all[k]+=r[k];if(g)members[g][k]+=r[k]}}

  // 2. Waiting: members who are ready to be matched but have never been proposed to
  const wait=(await pool.query(`select u.gender g,count(*)::int n,
      count(*) filter (where age<3)::int under3,count(*) filter (where age>=3 and age<7)::int d3to7,count(*) filter (where age>=7)::int over7,
      ${median('age')} med from (select u.gender,extract(epoch from now()-greatest(u.created_at,coalesce(u.profile_at,u.created_at)))/86400 age from users u
      where ${READY.replace(/\b(matching|flagged|bio|gender|marital|polygamy|marriage_legacy)\b/g,'u.$1')}
      and not exists(select 1 from matches m where (m.a=u.id or m.b=u.id) and m.proposed_at is not null)) u group by 1`)).rows;
  const waiting={};for(const r of wait)waiting[r.g]={n:r.n,under3:r.under3,d3to7:r.d3to7,over7:r.over7,medianDays:r.med==null?null:Math.round(r.med*10)/10};
  // how long people wait for a first proposal, among those who got one (in the period)
  const first=(await pool.query(`with fp as (select id,min(proposed_at) first from (select a id,proposed_at from matches where proposed_at is not null union all select b,proposed_at from matches where proposed_at is not null) x group by id)
    select count(*)::int n,${median(hrs('f.first','f.ready'))} med from (
      select greatest(u.created_at,coalesce(u.profile_at,u.created_at)) ready,fp.first
      from users u join fp on fp.id=u.id where u.created_at>=${since} and u.bio is not null) f where f.first>=f.ready`)).rows[0];

  // 3. Proposals made in the period: what became of them, and how fast people answer
  const prop=(await pool.query(`select count(*)::int proposed,
      count(*) filter (where connected_at is not null)::int connected,
      count(*) filter (where status='declined' and declined_how='no')::int said_no,
      count(*) filter (where status='declined' and declined_how='no_answer')::int no_answer,
      count(*) filter (where status='declined' and declined_how is null)::int declined_unknown,
      count(*) filter (where status='proposed')::int open,
      ${median(hrs('connected_at','proposed_at'))} filter (where connected_at is not null) med_to_chat
    from matches where proposed_at>=${since}`)).rows[0];
  const ans=(await pool.query(`select count(*)::int n,${median(hrs('v.t','m.proposed_at'))} med from matches m cross join lateral (values (m.a_answer_at),(m.b_answer_at)) v(t) where v.t is not null and m.proposed_at>=${since}`)).rows[0];

  // 4. Chats that started in the period (and after the new measurements began)
  const chats=(await pool.query(`select count(*)::int chats,
      count(*) filter (where a_spoke_at is not null and b_spoke_at is not null)::int both_spoke,
      count(*) filter (where (a_spoke_at is null)<>(b_spoke_at is null))::int one_spoke,
      count(*) filter (where a_spoke_at is null and b_spoke_at is null)::int none_spoke,
      count(*) filter (where numbers_at is not null)::int swapped,
      ${median(hrs('least(a_spoke_at,b_spoke_at)','connected_at'))} med_first_msg,
      ${median(hrs('numbers_at','connected_at'))} med_to_numbers
    from matches where connected_at>=${since} and connected_at>=${tracked}`)).rows[0];
  const quiet=(await pool.query(`select count(*)::int n from matches m where m.status='connected' and m.ended_at is null and m.reported_at is null and m.meet_at is null and m.connected_at<now()-interval '7 days'
      and not exists(select 1 from messages x where x.match_id=m.id and x.from_id is not null and x.at>now()-interval '7 days')`)).rows[0].n;
  const toMeet=(await pool.query(`select count(*)::int n,${median(hrs('meet_at','connected_at'))} med from matches where connected_at>=${since} and meet_at is not null`)).rows[0];

  // 5. Coming back: members grouped by the week they joined (last 8 weeks)
  const cohorts=(await pool.query(`select date_trunc('week',created_at)::date::text week,count(*)::int size,
      count(*) filter (where created_at<=now()-interval '1 day')::int eligible1,count(*) filter (where last_seen>=created_at+interval '1 day')::int back1,
      count(*) filter (where created_at<=now()-interval '7 days')::int eligible7,count(*) filter (where last_seen>=created_at+interval '7 days')::int back7,
      count(*) filter (where last_seen>now()-interval '7 days')::int active7
    from users where created_at>now()-interval '56 days' group by 1 order by 1 desc`)).rows;

  // 6. Week by week from the daily counters (last 12 weeks)
  const weeks=(await pool.query(`select date_trunc('week',day)::date::text week,
      coalesce(sum(n) filter (where k='guest_browse'),0)::int guests,coalesce(sum(n) filter (where k='code_sent'),0)::int codes,
      coalesce(sum(n) filter (where k='signup'),0)::int signups,coalesce(sum(n) filter (where k='deleted'),0)::int deleted,
      (array_agg(n order by day desc) filter (where k='members'))[1] members,(array_agg(n order by day desc) filter (where k='active7'))[1] active7,
      (array_agg(n order by day desc) filter (where k='ready_men'))[1] ready_men,(array_agg(n order by day desc) filter (where k='ready_women'))[1] ready_women
    from daily_counts where day>=current_date-84 and k<>'tracking_started' group by 1 order by 1 desc`)).rows;

  // 7. Growth (role 5): where visitors and new members come from (link tags), new members by week and side, and which side is short.
  const sinceDay=d?`current_date-${d}`:`'epoch'::date`;
  const src=(await pool.query(`select split_part(k,':',2) tag,
      coalesce(sum(n) filter (where starts_with(k,'src_visit:')),0)::int visits,
      coalesce(sum(n) filter (where starts_with(k,'src_signup:') and k like '%:man'),0)::int men,
      coalesce(sum(n) filter (where starts_with(k,'src_signup:') and k like '%:woman'),0)::int women
    from daily_counts where (starts_with(k,'src_visit:') or starts_with(k,'src_signup:')) and day>=${sinceDay} group by 1`)).rows.sort((a,b)=>(b.men+b.women)-(a.men+a.women)||b.visits-a.visits||(a.tag<b.tag?-1:1));
  const joins=(await pool.query(`select date_trunc('week',created_at)::date::text week,count(*) filter (where gender='man')::int men,count(*) filter (where gender='woman')::int women
    from users where created_at>now()-interval '84 days' group by 1 order by 1 desc`)).rows;
  const rdy=(await pool.query(`select gender g,count(*)::int n from users where ${READY} and gender in ('man','woman') group by 1`)).rows;
  const ready={man:0,woman:0};for(const r of rdy)ready[r.g]=r.n;
  const big=Math.max(ready.man,ready.woman),small=Math.min(ready.man,ready.woman);
  // one side is "short" when there are at least 10 ready members and the bigger side is 1.5 times the smaller (or the smaller side is empty)
  const short=big+small>=10&&(small===0||big/small>=1.5)?(ready.man>ready.woman?'woman':'man'):null;
  const supply={ready,short,ratio:small?Math.round(10*big/small)/10:null};

  const r1=x=>x==null?null:Math.round(x*10)/10;
  return{days:d,trackingSince:track,members,waiting,firstProposal:{n:first.n,medianHours:r1(first.med)},
    proposals:{...prop,med_to_chat:r1(prop.med_to_chat),answered:ans.n,medianAnswerHours:r1(ans.med)},
    chats:{...chats,med_first_msg:r1(chats.med_first_msg),med_to_numbers:r1(chats.med_to_numbers),quiet},
    toMeet:{n:toMeet.n,medianHours:r1(toMeet.med)},cohorts,weeks,growth:{sources:src,joins,supply,tags:srcList()}}}

// The one number (PRODUCT.md section 3): chats that led to a meeting, in the last 30 days, plus meetings arranged on each of those days for the line on the admin page.
// Counts only: no names, no phone numbers. The figure counts chats that STARTED in the last 30 days (the same as "chats led to a meeting" in the funnel for 30 days); the line counts the day each meeting was ARRANGED, so the two can differ a little.
async function heroReport(){
  const n=(await pool.query("select count(*)::int n from matches where connected_at>=now()-interval '30 days' and meet_at is not null")).rows[0].n;
  const rows=(await pool.query("select (meet_at at time zone 'UTC')::date::text d,count(*)::int n from matches where (meet_at at time zone 'UTC')::date>=(now() at time zone 'UTC')::date-29 group by 1")).rows;
  const by=Object.fromEntries(rows.map(r=>[r.d,r.n])),daily=[],t=new Date();t.setUTCHours(0,0,0,0);
  for(let i=29;i>=0;i--){const d=new Date(t.getTime()-i*864e5).toISOString().slice(0,10);daily.push({day:d,n:by[d]||0})}
  return {n,daily,arranged:daily.reduce((a,x)=>a+x.n,0)}}

return {funnelReport,heroReport};
};
