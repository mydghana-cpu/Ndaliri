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
const marital=x=>['single','divorced','separated','widowed','married'].includes(x)?x:null;
const polygamy=x=>['no','either','yes'].includes(x)?x:null;
// The two required sign-up answers, checked in one place so the server can insist on them in the sign-up request itself (round 21, role 5).
// Same rules as /api/details: a woman cannot be married and "plans polygamy" becomes "open to it" for her; a married man must say customary or Islamic and cannot say "one wife only".
const marriageAnswers=(gender,b)=>{b=b||{};const woman=gender==='woman',m=marital(b.marital);
  if(!m||!polygamy(b.polygamy))return{error:'Please answer the two questions about marriage.'};
  if(woman&&m==='married')return{error:'N\'Daliri cannot accept a woman who is already married.'};
  const poly=woman&&b.polygamy==='yes'?'either':polygamy(b.polygamy);
  if(m==='married'){const kind=['customary','islamic'].includes(b.marriage_kind)?b.marriage_kind:null;
    if(!kind)return{error:'Please say whether your marriage is customary or Islamic.'};
    if(poly==='no')return{error:'A married man cannot choose "one wife only". Choose "Open to it" or "plan more than one wife".'};
    return{marital:m,polygamy:poly,marriage_kind:kind}}
  return{marital:m,polygamy:poly,marriage_kind:null}};
const when=x=>['this_year','soon','later'].includes(x)?x:null;
const MONEY=/\b(send|lend|give|transfer|borrow)\s+(me|us)\b[^.?!]{0,30}\b(money|cash|airtime|credit|momo|cedis|ghs|loan)\b|\b(send|lend|transfer)\s+(me\s+|us\s+)?(ghs\s*|ghc\s*|gh₵\s*|gh¢\s*)?\d+\s*(cedis|ghs|ghc)?\b|\bhelp\s+me\s+with\s+(ghs\s*|ghc\s*|gh₵\s*)?\d+\s*(cedis|ghs|ghc)\b|\b(can|could|will|please|pls)\s+(you\s+)?(pay|settle|cover)\s+(for\s+)?(my|our)\b[^.?!]{0,20}\b(bills?|rent|fees|school|hospital|debt|loan)\b|\b(can|could|may)\s+i\s+borrow\b|\bmomo\s+me\b|\bi\s+need\b[^.?!]{0,20}\b(money|cash|loan|airtime)\b|\b(western\s*union|bitcoin|gift\s*card)\b|\b(buy|load|top\s*up|recharge|credit)\s+(me|us|my\s+(phone|line|sim|number))\b[^.?!]{0,30}\b(credit|data|airtime|bundles?|money|cash|cedis|ghs)\b|\b(dash|borrow)\s+me\s+(\d+|(small|some)\s+(thing|something|money|cash|cedis|ghs|credit|data))|\b(send|give|buy|load)\s+(me|us)\s+(small|some)\s+(thing|something)\b|\b(send|give|buy|load)\s+(me|us)\b[^.?!]{0,12}\b(data\s+bundles?|bundles?|internet|\d+\s*(mb|gb))\b|\btop\s*up\b[^.?!]{0,15}\b(phone|line|sim|credit|data|airtime)\b|\bhelp\s+me\s+with\s+(some\s+|small\s+)?(money|cash|cedis|ghs)\b|\bi\s+need\s+(some\s+|small\s+)?help\b[^.?!]{0,30}\b(money|cash|bill|bills|fees|rent|hospital)\b|\bi\s+need\b[^.?!]{0,12}\b(data\s+bundles?|bundles?|credit)\b|\b(airtime|mo\s?mo|mobile\s*money|gift\s*cards?|moneygram|crypto|forex|customs\s*fee|recharge\s*cards?)\b/i;
const WORDNUM={zero:0,oh:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9};
// a phone number written as digits, spaced digits or number words ("zero two four ...")
// Ghanaian and British English say "double five" for 55 and "triple five" for 555, and "oh" or "nought" for zero.
const numberish=t=>/\d(?:[\s().,_*-]*\d){6,}/.test(String(t||'').toLowerCase().replace(/\bnought\b/g,'zero').replace(/\b(double|triple|treble)[\s-]+(zero|oh|one|two|three|four|five|six|seven|eight|nine)\b/g,(m,k,w)=>String(WORDNUM[w]).repeat(k==='double'?2:3)).replace(/(?<![a-z])(zero|oh|one|two|three|four|five|six|seven|eight|nine)(?![a-z])/g,w=>WORDNUM[w]));
// One definition of "ready to be matched", used by the matcher and by the admin funnel, so the two can never disagree (role 6, C9).
// Round 22: a member who joined before the two marriage questions were required (marriage_legacy, stamped once by the migration) counts as answered.
// New sign-ups always answer them (see marriageAnswers), so the requirement now only bites on new profiles.
const answeredSql=(a='')=>{const p=a?a+'.':'';return `(${p}marriage_legacy or (${p}marital is not null and ${p}polygamy is not null))`};
const READY=`matching and not flagged and bio is not null and gender is not null and ${answeredSql()}`;
const REPORT_CATS={money:'Asked for money',fake:'Fake profile',rude:'Rude or threatening',married:'Hid or lied about marriage',other:'Something else'};
const URGENT_CATS=['money','rude'];
// own(): a lookup that ignores inherited names like 'constructor' and '__proto__', which are truthy on every object
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)?o[k]:undefined;
const catOf=v=>own(REPORT_CATS,v)?v:'other';
// A message is money talk if it matches as written, or after the usual disguises (0 for o, dots and dashes between letters) are removed.
const moneyAsk=t=>MONEY.test(t)||MONEY.test(t.replace(/0/g,'o').replace(/[.\-_*]+/g,''));
// The rule for a chat message. null means fine; otherwise {error, flag}. flag=true means the chat is marked for the team to look at.
const WEBLINK=/https?:\/\/|\bwww\.|\b[a-z0-9-]+\.(com|net|org|gh|info|biz|me|io|ly|co|link|app|xyz)\b|\bt\.me\/|\bwa\.me\//i;
const chatBlock=t=>{
  if(numberish(t))return{error:'Please keep phone numbers out of the chat. You swap them when you both choose to meet.',flag:false};
  if(WEBLINK.test(String(t||'')))return{error:'Please keep web links out of the chat. For your safety, do not open links people send you.',flag:false};
  if(moneyAsk(t))return{error:'For your safety, please do not ask for or send money.',flag:true};
  return null};
// Growth (role 5): a link tag says where a visitor came from (for example /?s=church). Only tags on the owner's list are kept, so nobody can
// flood the counters with made-up names; anything else counts as "other". "m" is the link members share from the menu.
const SRC_DEFAULT='church,mosque,alumni,youth,whatsapp,facebook,radio,poster,friend';
const srcList=(env=process.env)=>['m',...String(env.SRC_TAGS||SRC_DEFAULT).toLowerCase().split(',').map(x=>x.trim()).filter(x=>/^[a-z0-9]{1,16}$/.test(x)&&x!=='m'&&x!=='other'&&x!=='direct')].filter((x,i,a)=>a.indexOf(x)===i).slice(0,30);
// null: no tag given. 'other': a tag that is not on the list.
const srcTag=(raw,env=process.env)=>{if(typeof raw!=='string'||!raw)return null;const t=raw.trim().toLowerCase();if(!/^[a-z0-9]{1,16}$/.test(t))return null;return srcList(env).includes(t)?t:'other'};

// Text messages in plain GSM characters cost one part for up to 160 characters; a single letter outside that set (a curly quote, the Twi letters
// open o and open e) turns the whole message into Unicode, 70 characters a part. This swaps such characters for plain ones before sending.
const GSM7=new Set("@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà^{}\\[~]|€");
const GSM_MAP={'\u2018':"'",'\u2019':"'",'\u201C':'"','\u201D':'"','\u2013':'-','\u2014':'-','\u2026':'...','\u00A0':' ','\u0254':'o','\u0186':'O','\u025B':'e','\u0190':'E','\u014B':'ng','\u014A':'Ng'};
const gsmSafe=t=>Array.from(String(t||'')).map(c=>GSM7.has(c)?c:GSM_MAP[c]!==undefined?GSM_MAP[c]:c.normalize('NFD').replace(/\p{M}/gu,'')).join('');

module.exports={WEBLINK,READY,answeredSql,gsmSafe,srcTag,srcList,own,phoneOf,INJ,LINKS,PHONEISH,unsafeText,orderish,REMOVED,goodName,clean,safeLine,tagText,faith,kids,when,marital,polygamy,marriageAnswers,MONEY,WORDNUM,numberish,REPORT_CATS,URGENT_CATS,catOf,moneyAsk,chatBlock};
