// Shared code: plans. Moved out of server.js unchanged; see REVIEW.md ("Round 5").
const E=process.env;
module.exports=function(ctx){
// ---- Paid help: arranging a meeting, and counselling. The team calls, agrees the fee and takes payment. ----
const fees=()=>({meet:E.MEET_FEE||null,counsel:E.COUNSEL_FEE||null});

// ================= Plans: Free, Plus, Premium =================
// Payment is taken by the team (MoMo) and recorded on the admin page, which switches the plan on. Nothing here talks to a payment company yet.
const TIER_DAYS=+E.TIER_DAYS||30;
const TIERS={
  free:{label:'Free',matches:+E.FREE_MATCHES||3,badge:false,interview:false,chatCoach:false,rank:0},
  plus:{label:'Plus',matches:+E.PLUS_MATCHES||8,badge:true,interview:true,chatCoach:false,rank:1},
  premium:{label:'Premium',matches:Infinity,badge:true,interview:true,chatCoach:true,rank:2}};
const PRICES={plus:E.PLUS_PRICE||'GHS 30 a month',premium:E.PREMIUM_PRICE||'GHS 80 a month',badge:E.BADGE_FEE||'GHS 20, once'};
// Plans are switched OFF: every member gets every feature for free. Set PLANS_ON=1 in Render to bring Free/Plus/Premium back.
const PLANS_ON=E.PLANS_ON==='1';
const tierOf=u=>!PLANS_ON?'premium':u&&u.tier&&u.tier!=='free'&&TIERS[u.tier]&&u.tier_until&&new Date(u.tier_until)>new Date()?u.tier:'free';
  return {PLANS_ON,fees,PRICES,TIER_DAYS,tierOf,TIERS};
};
