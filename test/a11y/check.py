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
    ctx=b.new_context(viewport={'width':375,'height':812}); pg=ctx.new_page(); pg.goto(B+'/'); pg.wait_for_timeout(1200)
    ok(pg.title().startswith("N'Daliri: meet someone"),'guest home keeps its full page title for search and sharing')
    pg.evaluate("location.hash='#start'"); pg.wait_for_timeout(600)
    ok(pg.inner_text('#vt')=='Join or sign in' and active(pg).startswith('H1#vt'),'join screen: heading and focus')
    pg.fill('#ph','12'); pg.click('#sub'); pg.wait_for_timeout(900)
    pg.fill('#ph',''); pg.click('#sub'); pg.wait_for_timeout(600)
    ok(pg.get_attribute('#ph','aria-invalid')=='true' and pg.get_attribute('#ph','aria-describedby')=='e1' and active(pg).startswith('INPUT#ph'),'empty phone: field marked invalid, tied to its message, and focused')
    axe(pg,'guest join'); ctx.close()
    # forced colours: the pressed/current states must still show
    ctx=b.new_context(viewport={'width':375,'height':812},forced_colors='active'); ctx.add_cookies([{'name':ck[0],'value':ck[1],'url':B}]); pg=ctx.new_page(); pg.goto(B+'/'); pg.wait_for_timeout(1500)
    ok(pg.evaluate("getComputedStyle(document.querySelector('.tabbar a[aria-current]')).outlineStyle")=='solid','forced colours: current tab still marked')
    pg.screenshot(path=os.path.join(HERE,'forced-colors.png')); ctx.close()
    b.close()
print('\nchecks passed: %d, failed: %d'%(passed[0],len(fails)))
sys.exit(1 if fails else 0)
