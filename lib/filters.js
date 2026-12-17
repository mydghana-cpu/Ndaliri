// Pure rules: no database, no network. Everything here can be tested on its own (see test/filters.test.js).
// Moved out of server.js unchanged, except moneyAsk() and chatBlock(), which gather checks that used to be written inline in /api/talk.
const phoneOf=p=>{p=String(p||'').replace(/\D/g,'');if(p.startsWith('0'))p='233'+p.slice(1);return /^233\d{9}$/.test(p)?p:null};
const INJ=/ignore (all |any |the |your )?(previous|prior|above|earlier)|disregard (all |the |your )?(rules|instructions|above|previous)|system prompt|developer message|you are (now )?(an? )?(ai|assistant|chatbot|language model)|as an ai\b|\b(assistant|system)\s*:|\bnew instructions?\b|jailbreak|<\/?\s*(system|assistant|user|instructions?)\b|\bwrite (exactly|only) (this|the following)|\brating\s*[:=]|\brate (me|us|this profile) as\b|\brecommend (me|this profile)\b|\bpick me\b/i;
const LINKS=/https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|gh|info|biz)\b|@[a-z0-9_.]{3,}|\b(whatsapp|telegram|instagram|snapchat|tiktok|facebook|signal|wechat|imo)\b/i;
const PHONEISH=/\d(?:[\s().-]*\d){6,}/;
const unsafeText=t=>{t=String(t||'');return INJ.test(t)||LINKS.test(t)||PHONEISH.test(t)};
const orderish=t=>INJ.test(String(t||''));
const REMOVED='[removed]';
const goodName=n=>/^\p{L}[\p{L} '.-]{0,39}$/u.test(n)&&!orderish(n);
const clean=v=>String(v||'').replace(/\+?\d(?:[\s().-]*\d){6,}/g,'').slice(0,300);
const safeLine=v=>{const c=clean(v);return unsafeText(c)?'':c};
const tagText=x=>{const t=String(x||'').replace(/\+?\d(?:[\s().-]*\d){6,}/g,'').replace(/\s+/g,' ').trim().slice(0,30);return t&&!INJ.test(t)&&!LINKS.test(t)?t:null};
const faith=x=>['Muslim','Christian','Traditional','Other'].includes(x)?x:null;
// two optional answers used as hard filters in matching (see lib/matching.js): anything else is stored as "not answered"
const kids=x=>['yes','no','open'].includes(x)?x:null;
const when=x=>['this_year','soon','later'].includes(x)?x:null;
const MONEY=/\b(send|lend|give|transfer|borrow)\s+(me|us)\b[^.?!]{0,30}\b(money|cash|airtime|credit|momo|cedis|ghs|loan)\b|\b(send|lend|transfer)\s+(me\s+|us\s+)?(ghs\s*|gh₵\s*)?\d+\s*(cedis|ghs)?\b|\b(can|could|may)\s+i\s+borrow\b|\bmomo\s+me\b|\bi\s+need\b[^.?!]{0,20}\b(money|cash|loan|airtime)\b|\b(western\s*union|bitcoin|gift\s*card)\b|\b(airtime|mo\s?mo|mobile\s*money|gift\s*cards?|moneygram|crypto|forex|customs\s*fee|recharge\s*cards?)\b/i;
const WORDNUM={zero:0,oh:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9};
// a phone number written as digits, spaced digits or number words ("zero two four ...")
const numberish=t=>/\d(?:[\s().,_*-]*\d){6,}/.test(String(t||'').toLowerCase().replace(/\b(zero|oh|one|two|three|four|five|six|seven|eight|nine)\b/g,w=>WORDNUM[w]));
const REPORT_CATS={money:'Asked for money',fake:'Fake profile',rude:'Rude or threatening',married:'Married or not single',other:'Something else'};
const URGENT_CATS=['money','rude'];
// own(): a lookup that ignores inherited names like 'constructor' and '__proto__', which are truthy on every object
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)?o[k]:undefined;
const catOf=v=>own(REPORT_CATS,v)?v:'other';
// A message is money talk if it matches as written, or after the usual disguises (0 for o, dots and dashes between letters) are removed.
const moneyAsk=t=>MONEY.test(t)||MONEY.test(t.replace(/0/g,'o').replace(/[.\-_*]+/g,''));
// The rule for a chat message. null means fine; otherwise {error, flag}. flag=true means the chat is marked for the team to look at.
const chatBlock=t=>{
  if(numberish(t))return{error:'Please keep phone numbers out of the chat. You swap them when you both choose to meet.',flag:false};
  if(moneyAsk(t))return{error:'For your safety, please do not ask for or send money.',flag:true};
  return null};
// Growth (role 5): a link tag says where a visitor came from (for example /?s=church). Only tags on the owner's list are kept, so nobody can
// flood the counters with made-up names; anything else counts as "other". "m" is the link members share from the menu.
const SRC_DEFAULT='church,mosque,alumni,youth,whatsapp,facebook,radio,poster,friend';
const srcList=(env=process.env)=>['m',...String(env.SRC_TAGS||SRC_DEFAULT).toLowerCase().split(',').map(x=>x.trim()).filter(x=>/^[a-z0-9]{1,16}$/.test(x)&&x!=='m'&&x!=='other'&&x!=='direct')].filter((x,i,a)=>a.indexOf(x)===i).slice(0,30);
// null: no tag given. 'other': a tag that is not on the list.
const srcTag=(raw,env=process.env)=>{if(typeof raw!=='string'||!raw)return null;const t=raw.trim().toLowerCase();if(!/^[a-z0-9]{1,16}$/.test(t))return null;return srcList(env).includes(t)?t:'other'};

module.exports={srcTag,srcList,own,phoneOf,INJ,LINKS,PHONEISH,unsafeText,orderish,REMOVED,goodName,clean,safeLine,tagText,faith,kids,when,MONEY,WORDNUM,numberish,REPORT_CATS,URGENT_CATS,catOf,moneyAsk,chatBlock};
