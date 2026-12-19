// Round 29: owner decisions R29-a (chat heads), R29-b (compact welcome steps), R29-c (no minimum days, only 20 messages), R29-d (Today rows after yes / both yes).
// Static guards plus the two small pure functions run for real. Clicking, notification and axe are in test/a11y/check.py; the database numbers in test/e2e/e2e.test.js.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..','..',f),'utf8');
const html=read('public/index.html'),talk=read('routes/talk.js'),matches=read('routes/matches.js'),plan=read('UI-BUILD-PLAN.md');
const fn=name=>{const i=html.indexOf('function '+name+'(');assert.ok(i>=0,name);let d=0,j=html.indexOf('{',i);for(let k=j;k<html.length;k++){if(html[k]==='{')d++;if(html[k]==='}'&&--d===0)return html.slice(i,k+1)}};
const pure=new Function(html.match(/const JNAMES=[^\n]*\n/)[0]+html.match(/const jnames=[^\n]*\n/)[0]+fn('journeyFill')+';return{JNAMES,jnames,journeyFill}')();

test('R29-c: no minimum days; the default is 0 on both server routes and 20 messages stay',()=>{
  assert.match(talk,/E\.CHAT_GATE_DAYS\?\?0/);assert.match(matches,/E\.CHAT_GATE_DAYS\?\?0/);
  assert.ok(!/CHAT_GATE_DAYS\?\?7/.test(talk+matches));
  assert.match(talk,/E\.CHAT_GATE_MSGS\?\?20/);assert.match(matches,/E\.CHAT_GATE_MSGS\?\?20/);
  assert.match(matches,/PROPOSAL_DAYS=7/);// the 7 days a proposal stays open is a different rule and is unchanged
});
test('R29-c: with 0 days the journey has four steps and no "Taking time"; with days set it has five again',()=>{
  assert.deepEqual(pure.jnames(0),['You matched','Getting to know','Real conversation','Ready to meet']);
  assert.equal(pure.jnames(7).length,5);assert.ok(pure.jnames(7).includes('Taking time'));
  const j={mine:20,theirs:20,days:0,open:false,needDays:0,needMsgs:20};
  assert.deepEqual(pure.journeyFill(j),[1,1,1,0]);
  assert.equal(pure.journeyFill({...j,needDays:7}).length,5);
  assert.deepEqual(pure.journeyFill({...j,mine:10,theirs:9}),[1,0.9,0.45,0].map((x,i)=>i===2?0.45:x));// 9 each is 90% of "getting to know" (10) capped at 1, and 45% of the 20
});
test('R29-c: the page never promises days of chatting unless the setting is above 0',()=>{
  assert.match(html,/\.\.\.\(j\.needDays>0\?\[\[j\.needDays\+" days of chatting"\]\]:\[\]\)/);
  assert.ok(!/7 days of chatting|seven days of chatting/i.test(html));
  assert.match(html,/pct=j\.open\?100:j\.needDays>0\?/);
});
test('R29-b: the welcome steps are one compact row of three short labels and the privacy line stays',()=>{
  const ol=html.match(/<ol class="steps"[\s\S]*?<\/ol>/)[0],items=[...ol.matchAll(/<li><b>(\d)<\/b><span>([^<]+)<\/span><\/li>/g)];
  assert.equal(items.length,3);items.forEach(m=>assert.ok(m[2].split(' ').length<=5,m[2]));
  assert.match(html,/\.steps\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
  assert.doesNotMatch(html,/stepnote|We write your profile for you/); // round 31: the owner asked for these lines to go
});
test('R29-a: the dock is a labelled landmark with heads, panels and a live region for new messages',()=>{
  assert.match(html,/<aside id="dock" aria-label="Chat heads" hidden>.*id="dpanels".*id="dheads".*id="dpop"/s);
  assert.match(html,/<p id="dsay" class="sr" role="status">/);
  for(const f of ['dockSync','dockPaint','dockOpen','dockClose','dockPop','dockPoll','dockFit','dockTitle'])assert.match(html,new RegExp('function '+f+'\\('),f);
  assert.match(html,/dockMax=\(\)=>matchMedia\("\(min-width:760px\)"\)\.matches\?3:1/);// up to three panels on a wide screen, one on a phone
  assert.match(html,/@media \(max-width:759px\)\{\.dp:not\(:first-child\)\{display:none\}\}/);
});
test('R29-a: heads are big enough, stacked, and the notification has all four parts',()=>{
  assert.match(html,/\.dhead\{[^}]*width:48px;height:48px/);assert.match(html,/\.dmin\{width:44px;height:44px/);
  assert.match(html,/#dheads\{[^}]*flex-direction:column/);
  assert.match(html,/"Chat with "\+c\.name\+\(u\?", "\+u\+" unread":""\)/);// the count in words
  assert.match(html,/"New message from "\+c\.name\+": "\+t/);// announced
  assert.match(html,/DK\.order=\[c\.id,\.\.\.DK\.order\.filter/);// newest message on top
  assert.match(html,/document\.hidden&&DK\.total/);// the count in the title only for a background tab
  assert.match(html,/b\.tabIndex=-1;b\.setAttribute\("aria-hidden","true"\)/);// the pop is not a second tab stop
});
test('R29-a: it can be hidden to one bubble and the choice is remembered; it steps aside for the full-screen chat and the interview',()=>{
  assert.match(html,/nd_dock_min/);
  assert.match(html,/dockShown=\(\)=>document\.body\.classList\.contains\("in"\)&&!interviewing&&!\$\("#chats \.wa"\)/);
  assert.match(html,/if\(openId&&DK\.open\.includes\(openId\)\)dockClose\(openId\)/);
});
test('R29-a: the panel is the same chat code, and two open chats cannot save each other\'s photo',()=>{
  assert.match(html,/function chatView\(box,m,opt\)/);assert.match(html,/chatView\(p,c,\{dock:true,draft:draftOf\(id\),close:/);
  assert.match(html,/w\.addEventListener\("click",\(\)=>\{viewChat=m\.id\},true\)/);
  assert.ok(!/function photoBar\([^)]*\)\{\n viewChat=m\.id/.test(html),'photoBar must not claim the photo viewer on every refresh');
  assert.match(html,/if\(window\.visualViewport&&!opt\.dock\)/);// a panel does not size itself like the full screen
});
test('R29-a: the dock refreshes every 10 s and only reads the list the Chats tab already reads',()=>{
  assert.match(html,/setInterval\(dockPoll,10000\)/);
  assert.match(html,/fetch\("\/api\/match"\);if\(!r\.ok\)return/);
  assert.ok(!/api\/dock|api\/heads/.test(html+matches),'no new message data endpoint');
});
test('R29-d: Today shows a compact row after you said yes and after both said yes, and Open chat opens a panel',()=>{
  assert.match(html,/c\.classList\.add\("mini"\);make\(c,"p","Your match","kicker"\)/);
  assert.match(html,/c\.classList\.add\("mini"\);if\(yesMoment\(m\)\)c\.classList\.add\("cele"\);make\(c,"p","You both said yes","kicker"\)/);
  assert.match(html,/const openChat=to=>button\(to,"Open chat","btn",async\(\)=>\{dockOpen\(m\.id\)\}\)/);
  assert.match(html,/button\(c,"Reply to "\+replyTo\.name,"btn",async\(\)=>\{dockOpen\(replyTo\.id\)\}\)/);
  assert.match(html,/make\(b,"a","Browse profiles","btn alt"\)\.href="#home"/);
});
test('the owner decisions are written in the plan for later chats',()=>{
  for(const k of ['R29-a','R29-b','R29-c','R29-d'])assert.ok(plan.includes('**'+k+'.'),k);
  assert.match(plan,/Remove the 7-day rule\. Keep only the 20 messages/);
  assert.match(plan,/NOT a full-screen page/);
});
test('R29-d: "Browse people" on Today appears only once the member\'s profile is written',()=>{
  assert.match(html,/const browse=t=>\{if\(!d\.written\)return;/);
});
