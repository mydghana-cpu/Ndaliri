"""Accessibility check in a real browser (Chromium) with axe-core. Not part of `npm test`: see README.md in this folder.
Run:  bash test/a11y/run.sh      (needs TEST_DATABASE_URL, Playwright for Python, and `npm i --no-save axe-core`)"""
import json,os,re,sys
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
AXE=open(os.path.join(HERE,'..','..','node_modules','axe-core','axe.min.js')).read()
B='http://127.0.0.1:4100'
ck=open(os.path.join(HERE,'cookie.txt')).read().strip().split('=',1)
TAGS=['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']
fails=[];passed=[0]
def ok(cond,msg):
    if cond: passed[0]+=1
    else: fails.append(msg); print('  FAIL:',msg)
def active(pg): return pg.evaluate("(()=>{const a=document.activeElement;return a?a.tagName+'#'+a.id+'.'+a.className+' '+(a.getAttribute('aria-label')||a.textContent||'').trim().slice(0,30):''})()")
def axe(pg,label):
    pg.evaluate(AXE); r=pg.evaluate("axe.run(document,{runOnly:{type:'tag',values:%s}})"%json.dumps(TAGS))
    ok(not r['violations'],'axe on %s: %s'%(label,[(v['id'],[n['target'][-1] for n in v['nodes'][:2]]) for v in r['violations']]))
with sync_playwright() as p:
    b=p.chromium.launch()
    for scheme in ['light','dark']:
        ctx=b.new_context(viewport={'width':375,'height':812},color_scheme=scheme); ctx.add_cookies([{'name':ck[0],'value':ck[1],'url':B}])
        pg=ctx.new_page(); pg.goto(B+'/'); pg.wait_for_timeout(1500)
        print('[%s] member'%scheme)
        axe(pg,scheme+' home')
        pg.evaluate("(()=>{const d=document.createElement('div');d.id='inv-test';document.querySelector('#plist').before(d);invitePrompt(d)})()")  # the empty-list invitation (round 22: it used a level-4 heading under the level-1 title)
        axe(pg,scheme+' home with the invite prompt'); ok(pg.evaluate("document.querySelector('#inv-test h2')!==null"),'the invite prompt heading is level 2')
        pg.evaluate("document.getElementById('inv-test').remove()")
        ok(pg.evaluate("document.querySelectorAll('h1').length")==1 and pg.inner_text('#vt')=='People','one h1, "People" on the home screen')
        ok(pg.evaluate("document.querySelector('.tabbar a[data-v=home]').getAttribute('aria-current')")=='page','current tab is aria-current=page')
        names=pg.evaluate("[...document.querySelectorAll('#plist .pp')][0].querySelectorAll('.acts button')").__class__ and pg.evaluate("[...document.querySelectorAll('#plist .pp')][0].getAttribute('aria-label')")
        ok(bool(names) and ',' in names,'each card is named after its person')
        labs=pg.evaluate("[...document.querySelectorAll('#plist .pp')][0].querySelectorAll('.acts button')").__class__ and pg.evaluate("[...[...document.querySelectorAll('#plist .pp')][0].querySelectorAll('.acts button')].map(b=>b.getAttribute('aria-label'))")
        ok(all(labs) and all(re.search(r'(Read more about|Message|Interested in) \w+',l) for l in labs),'card buttons say who they are about: %s'%labs)
        ok(pg.get_attribute('#plive','role')=='status' and 'people shown' in pg.inner_text('#plive'),'the list reports how many people are shown')
        # Interested keeps focus
        pg.locator('#plist .pp').nth(1).locator('.acts button').nth(2).focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(1200)
        ok('Interested in' in active(pg),'focus stays on "Interested" after pressing it (was: lost to the page top): '+active(pg))
        # tab change moves focus + title
        pg.click('.tabbar a[data-v=chats]'); pg.wait_for_timeout(900)
        ok(active(pg).startswith('H1#vt') and pg.title().startswith('Chats'),'Chats tab: focus on the heading and the page title changes: '+active(pg)+' | '+pg.title())
        ok(scheme!='light' or 'unread' in pg.evaluate("document.querySelector('.tabbar a[data-v=chats]').textContent"),'unread badge says "unread" (first run only: opening the chat marks it read)')
        # open a chat
        pg.click('.chatrow'); pg.wait_for_timeout(1500)
        ok('wname' in active(pg),'opening a chat puts focus in the chat: '+active(pg))
        ok(pg.title().startswith('Chat with'),'page title names the chat: '+pg.title())
        seen=set()
        for i in range(30):
            pg.keyboard.press('Tab'); seen.add(pg.evaluate("document.activeElement===document.body||!!document.activeElement.closest('.wa')"))
        ok(seen=={True},'Tab never leaves the open chat (inert background)')
        txt=pg.evaluate("[...document.querySelectorAll('.wa .cm')].map(e=>e.textContent)")
        ok(txt and txt[0].startswith('Ama: ') and txt[1].startswith('You: '),'each message starts with who sent it for screen readers: %s'%txt[:2])
        ok('sent' in pg.evaluate("document.querySelector('.wa .tick').textContent") and pg.evaluate("document.querySelector('.wa .tick .sr')!==null"),'the tick has real text, not just an aria-label')
        ok(pg.get_attribute('.wa .chat','role')=='log','messages area is a live log once loaded')
        axe(pg,scheme+' open chat')
        pg.click('.wa .dots'); pg.wait_for_timeout(300)
        ok('wmenu' in pg.evaluate("document.activeElement.closest('.wmenu')?'wmenu':''") or pg.evaluate("!!document.activeElement.closest('.wmenu')"),'opening the chat menu moves focus into it')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        ok(pg.evaluate("document.querySelector('.wmenu').hidden") and 'dots' in active(pg),'Esc closes the chat menu and returns focus to the button: '+active(pg))
        pg.click('.wa .back'); pg.wait_for_timeout(1200)
        ok('chatrow' in active(pg),'Back returns focus to the chat you left: '+active(pg))
        ok(pg.evaluate("document.querySelector('.tabbar').inert===false"),'background is switched on again after leaving the chat')
        # person dialog
        pg.click('.tabbar a[data-v=home]'); pg.wait_for_timeout(900)
        pg.locator('#plist .pp .acts button').first.click(); pg.wait_for_timeout(600)
        ok("profile" in (pg.get_attribute('#person','aria-label') or ''),'profile dialog is named after the person: '+str(pg.get_attribute('#person','aria-label')))
        axe(pg,scheme+' profile dialog'); pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
        ctx.close()
    # a chat nobody has written in yet shows the first-message help (round 13); nothing is sent, so both colour schemes see the same chat
    for scheme in ['light','dark']:
        ctx=b.new_context(viewport={'width':375,'height':812},color_scheme=scheme); ctx.add_cookies([{'name':ck[0],'value':ck[1],'url':B}])
        pg=ctx.new_page(); pg.goto(B+'/'); pg.wait_for_timeout(1200)
        cid=pg.evaluate("fetch('/api/match').then(r=>r.json()).then(j=>(j.chats.find(c=>c.name==='Fati')||{}).id)")
        pg.evaluate("location.hash='#chat-%s'"%cid); pg.wait_for_timeout(1500)
        print('[%s] empty chat'%scheme)
        ok(pg.locator('.opener').is_visible(),'an empty chat shows the first-message help')
        ok(pg.locator('.opener .chips button').count()==3 and 'You share faith.' in pg.inner_text('.opener'),'three questions and the common-ground line')
        axe(pg,scheme+' empty chat with opener')
        ok(all(h>=40 for h in pg.locator('.opener .chips button').evaluate_all("a=>a.map(x=>x.getBoundingClientRect().height)")),'each question is a big enough tap target')
        pg.locator('.opener .chips button').first.click(); pg.wait_for_timeout(300)
        ok(pg.input_value('.wa .send input')=='What is a weekend like for you?' and 'INPUT' in active(pg),'tapping a question fills the box and moves focus to it: '+active(pg))
        ok(not pg.locator('.opener').is_visible(),'the help steps aside while the member types')
        ctx.close()
    # round 25, UI step 3: Today screen, countdown chip, five-step bar and turn chip on each chat row
    for scheme in ['light','dark']:
        ctx=b.new_context(viewport={'width':360,'height':780},color_scheme=scheme); ctx.add_cookies([{'name':ck[0],'value':ck[1],'url':B}]); pg=ctx.new_page()
        st={'mod':lambda d:None}
        def h(route):
            r=route.fetch(); d=r.json(); st['mod'](d); route.fulfill(response=r,json=d)
        pg.route('**/api/match',h)
        pg.goto(B+'/#match'); pg.wait_for_timeout(1800)
        print('[%s] today screen'%scheme)
        ok(pg.title().startswith('Today') and pg.inner_text('#vt')=='Today','Today: page title and heading say Today: '+pg.title())
        ok(pg.inner_text('.tabbar a[data-v=match] span')=='Today' and pg.evaluate("document.querySelector('.tabbar a[data-v=match]').getAttribute('aria-current')")=='page','Today: the tab says Today and is the current page')
        ok(pg.locator('#match .bar li').count()==5,'Today: the progress bar is still there')
        ok(pg.inner_text('#match .fcard2 .tchip')=='7 days left to answer','Today: a new proposal shows "7 days left to answer": '+pg.inner_text('#match .fcard2 .tchip'))
        ok(pg.locator('#match .fcard2.today').count()==0,'Today: with a proposal waiting there is no second "next action" card')
        ok('7 days to answer' not in pg.inner_text('#match') and 'up to 7 days' not in pg.inner_text('#match'),'Today: no fixed "7 days" text beside the live count')
        ok(pg.evaluate("document.documentElement.scrollWidth<=360"),'Today: no sideways scroll at 360 px')
        ok(all(h>=44 for h in pg.locator('#match button, #match a.btn').evaluate_all("a=>a.filter(x=>x.offsetParent!==null).map(x=>x.getBoundingClientRect().height)")),'Today: buttons are at least 44 px tall')
        axe(pg,scheme+' Today with a proposal')
        # the chat list
        pg.click('.tabbar a[data-v=chats]'); pg.wait_for_timeout(1200)
        rows={pg.evaluate("r=>r.querySelector('strong').textContent",r.element_handle()).split(',')[0]:r for r in pg.locator('#chats .chatrow').all()}
        ok(set(rows)=={'Ama','Adwoa','Fati'},'Chats: three rows: %s'%list(rows))
        if set(rows)=={'Ama','Adwoa','Fati'}:
            t=lambda n:rows[n].inner_text().replace('\n',' | ')
            ok(rows['Ama'].locator('.tchip.warn').inner_text()=='Your turn','Chats: Ama wrote last, so the chip says "Your turn": '+t('Ama'))
            ok('1 of 5 steps done. Next: Getting to know' in t('Ama'),'Chats: a new chat has one step done and says what is next: '+t('Ama'))
            ok(rows['Adwoa'].locator('.tchip').inner_text()=='Waiting for Adwoa' and 'warn' not in (rows['Adwoa'].locator('.tchip').get_attribute('class') or ''),'Chats: Kofi wrote last, so "Waiting for Adwoa" (not highlighted)')
            ok('All 5 steps done' in t('Adwoa') and rows['Adwoa'].locator('.rsteps i.on').count()==5,'Chats: 8 days and 20 messages each fills all five steps: '+t('Adwoa'))
            ok(rows['Fati'].locator('.tchip').inner_text()=='Say hello' and rows['Fati'].locator('.rsteps i.on').count()==1,'Chats: nobody has written yet: "Say hello", one step')
            ok(rows['Ama'].locator('.rsteps').get_attribute('aria-hidden')=='true','Chats: the bar is decoration (the words say the same thing)')
            ok('Your turn' in rows['Ama'].inner_text() and rows['Ama'].evaluate("r=>r.tagName")=='BUTTON','Chats: the row is one button whose name includes the turn and the steps')
            ok(all(x>=52 for x in pg.locator('#chats .chatrow').evaluate_all("a=>a.map(x=>x.getBoundingClientRect().height)")),'Chats: rows are at least 52 px tall')
        ok(pg.evaluate("document.documentElement.scrollWidth<=360"),'Chats: no sideways scroll at 360 px with the new lines')
        axe(pg,scheme+' Chats list with turn chips and step bars')
        # crafted server answers for the cases the seed does not have
        pg.click('.tabbar a[data-v=match]'); pg.wait_for_timeout(900)
        def reload(mod):
            st['mod']=mod; pg.evaluate("loadMatch()"); pg.wait_for_timeout(700)
        def waiting(d,n):
            c=d['current']; c['answered']=True; c['theyAnswered']=False; c['daysLeft']=n
        reload(lambda d:waiting(d,1))
        chip=pg.locator('#match .fcard2 .tchip').first
        ok(chip.inner_text()=='1 day left for them to answer' and 'warn' in chip.get_attribute('class'),'Today: after you said yes, 1 day left is highlighted: '+chip.inner_text())
        ok('We are waiting for their answer. We will text you.' in pg.inner_text('#match'),'Today: waiting text has no fixed number of days')
        axe(pg,scheme+' Today, waiting for their answer')
        reload(lambda d:waiting(d,0)); ok(pg.locator('#match .fcard2 .tchip').first.inner_text()=='Closing soon','Today: 0 days left reads "Closing soon"')
        reload(lambda d:waiting(d,5)); chip=pg.locator('#match .fcard2 .tchip').first
        ok(chip.inner_text()=='5 days left for them to answer' and 'warn' not in chip.get_attribute('class'),'Today: 5 days left is not highlighted')
        def noproposal(d): d['current']=None
        reload(noproposal)
        ok(pg.locator('#match .fcard2.today').count()==1 and pg.inner_text('#match .fcard2.today h3')=='Ama wrote to you','Today: with no proposal, the chat waiting for a reply becomes the one next action: '+pg.inner_text('#match'))
        ok(pg.locator('#match .fcard2.today button').inner_text()=='Reply to Ama','Today: the button says who it is for')
        axe(pg,scheme+' Today, reply card')
        pg.click('#match .fcard2.today button'); pg.wait_for_timeout(1200)
        ok(pg.evaluate("location.hash").startswith('#chat-') and pg.title().startswith('Chat with Ama'),'Today: "Reply to Ama" opens that chat: '+pg.title())
        pg.click('.wa .back'); pg.wait_for_timeout(900)
        def currentIsChat(d):
            c=[x for x in d['chats'] if x['name']=='Ama'][0]; d['current']=dict(c,status='connected',phone=None)
        pg.click('.tabbar a[data-v=match]'); pg.wait_for_timeout(500); reload(currentIsChat)
        ok(pg.locator('#match .fcard2.today').count()==0,'Today: when the open chat is the one waiting, there is no duplicate card')
        ok(pg.locator('#match .fcard2 .tchip.warn').first.inner_text()=='Your turn','Today: the chat card carries the "Your turn" chip instead')
        axe(pg,scheme+' Today, chat card with Your turn')
        def olderServer(d):
            d.pop('gate',None)
            for c in d['chats']:
                for k in ('sent','got','days','open'): c.pop(k,None)
        pg.click('.tabbar a[data-v=chats]'); pg.wait_for_timeout(500); reload(olderServer)
        ok(pg.locator('#chats .chatrow').count()==3 and pg.locator('#chats .rsteps').count()==0,'Chats: if the numbers are missing the rows still work, just without the bar')
        ctx.close()
    # colours that axe cannot see
    ctx=b.new_context(viewport={'width':375,'height':812},color_scheme='dark'); ctx.add_cookies([{'name':ck[0],'value':ck[1],'url':B}]); pg=ctx.new_page(); pg.goto(B+'/'); pg.wait_for_timeout(1200)
    ok(pg.evaluate("getComputedStyle(document.querySelector('#ph')).borderTopColor")=='rgb(138, 121, 184)','dark: field border uses the 3:1 edge colour')
    pg.evaluate("document.body.insertAdjacentHTML('beforeend','<div class=wa><div class=wahead><button class=ic id=tb>x</button></div><button class=\"ph locked\" id=lk>Hidden</button></div>')")
    pg.keyboard.press('Tab'); pg.evaluate("document.getElementById('tb').focus()")
    pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Tab')
    ok(pg.evaluate("getComputedStyle(document.getElementById('tb')).outlineColor")=='rgb(255, 255, 255)','focus ring on the chat header is white (was invisible)')
    ok('107, 43, 224' in pg.evaluate("getComputedStyle(document.getElementById('lk')).backgroundImage"),'dark: locked photo tile uses the dark gradient (white text 5.9:1 or better, was 2.4:1)')
    ctx.close()
    # guest
    # the two marriage questions (rounds 15 to 22): the "answer now" box and the bar that opens it, in both themes
    for scheme in ['light','dark']:
        ctx=b.new_context(viewport={'width':375,'height':812},color_scheme=scheme); ctx.add_cookies([{'name':ck[0],'value':ck[1],'url':B}]); pg=ctx.new_page(); pg.goto(B+'/'); pg.wait_for_timeout(1500)
        print('[%s] marriage questions'%scheme)
        pg.evaluate("document.getElementById('needbar').hidden=false"); axe(pg,scheme+' with the "Two quick answers" bar')
        pg.evaluate("(()=>{window.mqNow=mqBuild(document.getElementById('mqbox'),'man',{});document.getElementById('mqd').showModal()})()"); axe(pg,scheme+' marriage dialog')
        groups=pg.evaluate("[...document.querySelectorAll('#mqbox [role=group]')].map(g=>{const l=g.getAttribute('aria-labelledby');return (g.getAttribute('aria-label')||(l&&document.getElementById(l)&&document.getElementById(l).textContent)||'').trim()})")
        ok(len(groups)==2 and all(groups),'each tap-choice group is named by its question: %s'%groups)
        pg.click('#mqbox [data-k=marital] [data-v=married]')
        ok(active(pg).startswith('BUTTON') and 'Married' in active(pg),'focus stays on the choice just pressed')
        ok(pg.evaluate("document.querySelectorAll('#mqbox [role=group]').length")==3,'a married man is also asked customary or Islamic')
        dis=pg.evaluate("(()=>{const b=document.querySelector('#mqbox [data-k=polygamy] [data-v=no]');return {off:b.disabled,txt:b.textContent}})()")
        ok(dis['off'] and re.search(r'married',dis['txt'],re.I),'the greyed-out "One wife only" says why, in words a screen reader reads: %s'%dis['txt'])
        axe(pg,scheme+' marriage dialog, married man')
        ctx.close()
    # the admin page, signed in with the test key, funnel and growth panels included (round 22)
    for scheme in ['light','dark']:
        ctx=b.new_context(viewport={'width':375,'height':812},color_scheme=scheme); ctx.add_init_script("try{sessionStorage.setItem('ndk','test-admin-key-123')}catch(e){}"); pg=ctx.new_page(); pg.goto(B+'/admin.html'); pg.wait_for_timeout(2500)
        print('[%s] admin'%scheme)
        ok(pg.evaluate("!document.getElementById('app').hidden"),'the admin page signs in with the key')
        ok(pg.evaluate("[...document.querySelectorAll('h1')].filter(h=>h.offsetParent!==null).length")==1,'the admin page shows one h1')
        ok(pg.evaluate("document.querySelectorAll('#fun table').length")>=3,'the funnel panel drew its tables')
        axe(pg,scheme+' admin')
        ctx.close()
    ctx=b.new_context(viewport={'width':375,'height':812}); pg=ctx.new_page(); pg.goto(B+'/'); pg.wait_for_timeout(1200)
    ok(pg.title().startswith("N'Daliri: meet someone"),'guest home keeps its full page title for search and sharing')
    pg.evaluate("location.hash='#start'"); pg.wait_for_timeout(600)
    ok(pg.inner_text('#vt')=='Join or sign in' and active(pg).startswith('H1#vt'),'join screen: heading and focus')
    pg.fill('#ph','12'); pg.click('#sub'); pg.wait_for_timeout(900)
    pg.fill('#ph',''); pg.click('#sub'); pg.wait_for_timeout(600)
    ok(pg.get_attribute('#ph','aria-invalid')=='true' and pg.get_attribute('#ph','aria-describedby')=='e1' and active(pg).startswith('INPUT#ph'),'empty phone: field marked invalid, tied to its message, and focused')
    axe(pg,'guest join')
    # round 24, UI step 1: six-box code entry (the code step is shown by revealing it, not by sending a real text)
    pg.evaluate("for(let e=document.querySelector('#codestep');e;e=e.parentElement)e.hidden=false")
    bx=pg.locator('#codestep .codeboxes input'); ok(bx.count()==6 and pg.evaluate("document.querySelector('#code').hidden"),'code step: six boxes, the real field is hidden')
    ok(pg.evaluate("document.getElementById(document.querySelector('#codestep .codeboxes').getAttribute('aria-labelledby')).textContent")=='Code we texted you','code boxes: the group is named by the visible label')
    pg.evaluate("document.querySelector('#code').focus()"); pg.keyboard.type('123')
    ok(pg.evaluate("document.querySelector('#code').value")=='123' and 'Digit 4 of 6' in active(pg),'code boxes: typing moves on to the next box: '+active(pg))
    pg.keyboard.press('Backspace'); pg.keyboard.press('Backspace'); pg.keyboard.type('23456')
    ok(pg.evaluate("document.querySelector('#code').value")=='123456' and active(pg).startswith('BUTTON#vf'),'code boxes: Backspace deletes the digit before; six digits move focus to Continue without sending: '+active(pg))
    bx.nth(0).fill('654321'); ok(pg.evaluate("document.querySelector('#code').value")=='654321','code boxes: phone autofill or paste of six digits fills all boxes')
    bx.nth(0).fill('a'); ok(bx.nth(0).input_value()=='','code boxes: letters are refused')
    bb=bx.nth(0).bounding_box(); ok(bb['height']>=44 and bb['width']>=40 and pg.evaluate("document.documentElement.scrollWidth<=375"),'code boxes: big enough to tap and no sideways scroll at 375 px')
    axe(pg,'guest code step with six boxes')
    # round 24, UI step 2: the "Before you meet" sheet (opened through the same function the Let's meet button calls)
    pg.evaluate("window.__go=0;askSafe(()=>{window.__go++});0")
    ok(pg.evaluate("document.querySelector('#safe').open")and pg.evaluate("document.getElementById(document.querySelector('#safe').getAttribute('aria-labelledby')).textContent")=='Before you meet','meet sheet: opens as a dialog named "Before you meet"')
    ok(pg.is_disabled('#safego'),'meet sheet: Ask to meet is off until all three lines are ticked')
    sb=pg.locator('#safe input[type=checkbox]'); [sb.nth(i).check() for i in range(3)]
    ok(not pg.is_disabled('#safego'),'meet sheet: on after three ticks'); pg.wait_for_timeout(400); axe(pg,'meet sheet')  # wait for the 0.2 s fade, or axe measures a half-faded button
    pg.keyboard.press('Escape'); ok(not pg.evaluate("document.querySelector('#safe').open") and pg.evaluate("window.__go")==0,'meet sheet: Esc closes it and sends nothing')
    ctx.close()
    # forced colours: the pressed/current states must still show
    ctx=b.new_context(viewport={'width':375,'height':812},forced_colors='active'); ctx.add_cookies([{'name':ck[0],'value':ck[1],'url':B}]); pg=ctx.new_page(); pg.goto(B+'/'); pg.wait_for_timeout(1500)
    ok(pg.evaluate("getComputedStyle(document.querySelector('.tabbar a[aria-current]')).outlineStyle")=='solid','forced colours: current tab still marked')
    pg.screenshot(path=os.path.join(HERE,'forced-colors.png')); ctx.close()
    b.close()
print('\nchecks passed: %d, failed: %d'%(passed[0],len(fails)))
sys.exit(1 if fails else 0)
