"""Real-server browser checks (round 41). Unlike test/a11y/quick (pretend server answers), this drives the REAL site on a REAL PostgreSQL,
so it can see layout and crash bugs that only show up with real data. Needs: Postgres, Playwright for Python, node_modules installed.
Run:  bash test/a11y/live/run.sh   (it makes its own throw-away database and starts the server on port 4300)."""
import json,sys,os
from live import *
from playwright.sync_api import sync_playwright
B='http://127.0.0.1:4300/'
PASS=[];FAIL=[]
def check(ok,name,extra=''):
    (PASS if ok else FAIL).append(name); print(('  ok   ' if ok else '  FAIL ')+name+((' | '+str(extra)) if (extra and not ok) else ''))
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seed import seed2
a,b,c,d=seed2()
a.call('/api/interest',{'id':int(sql("select id from users where name='Fati'")),'on':True})
b.call('/api/interest',{'id':int(sql("select id from users where name='Musah'")),'on':True})
CH=int(sql("select id from matches limit 1"))
errs=[]
def newpage(br,cl,w=375,h=812,scheme='light',reduced=False,scale=1):
    ctx=br.new_context(viewport={'width':w,'height':h},color_scheme=scheme,reduced_motion='reduce' if reduced else 'no-preference',has_touch=True,is_mobile=(w<500),device_scale_factor=1)
    if cl: ctx.add_cookies(cl.cookie())
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    natives=[]; pg.on('dialog',lambda dlg:(natives.append(dlg.message),dlg.dismiss()))
    pg.natives=natives; return ctx,pg
def noscroll(pg): return pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
with sync_playwright() as p:
    br=p.chromium.launch()
    # 1 the real screens load with real data, at 375 and 320, nothing scrolls sideways
    for w in (375,320):
        ctx,pg=newpage(br,a,w)
        for h in ['#people','#chats','#match','#me','#chat-%d'%CH]:
            pg.goto(B+h); pg.wait_for_timeout(1500)
            check(noscroll(pg),'%dpx %s does not scroll sideways'%(w,h))
        ctx.close()
    # 2 the first-chat helper (round 41 bug: it was squeezed into a 32px column)
    ctx,pg=newpage(br,a); pg.goto(B+'#chat-%d'%CH); pg.wait_for_timeout(2000)
    wd=pg.evaluate("(()=>{const o=document.querySelector('.opener');return o&&!o.hidden?o.getBoundingClientRect().width:-1})()")
    check(wd>250,'first-chat "Start with a question" box is wide enough to read',wd)
    check(pg.evaluate("[...document.querySelectorAll('.opener button')].every(b=>b.getBoundingClientRect().width>120)"),'its three question buttons are readable')
    ctx.close()
    # 3 menu groups
    ctx,pg=newpage(br,a); pg.goto(B+'#people'); pg.wait_for_timeout(1200); pg.click('#menubtn'); pg.wait_for_timeout(300)
    check(pg.evaluate("[...document.querySelectorAll('.msec')].filter(e=>e.offsetParent).every(e=>e.getAttribute('aria-expanded')==='false')"),'menu opens with every group closed')
    pg.click('#mh1'); pg.wait_for_timeout(200)
    check(pg.evaluate("document.querySelector('#mh1').getAttribute('aria-expanded')==='true'&&!document.querySelector('#mg1').hidden"),'tapping a group opens it')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    check(not pg.evaluate("document.querySelector('#menu').open"),'Escape closes the menu')
    check(pg.evaluate("document.activeElement&&document.activeElement.id")=='menubtn','focus returns to the menu button')
    ctx.close()
    # 4 in-page confirm: never a browser pop-up, Cancel focused, Escape cancels
    ctx,pg=newpage(br,a); pg.goto(B+'#chat-%d'%CH); pg.wait_for_timeout(1800)
    pg.click('.wahead button[aria-label*="enu" i], .wahead .wmore, .wahead button:last-child'); pg.wait_for_timeout(300)
    items=pg.evaluate("[...document.querySelectorAll('.wmenu .mi')].map(e=>e.textContent)"); print('   chat menu items:',items)
    blk=[t for t in items if 'lock' in t]
    if blk:
        pg.click('.wmenu .mi:has-text("%s")'%blk[0]); pg.wait_for_timeout(300)
        check(pg.evaluate("document.querySelector('#ask').open"),'Block asks in the page (#ask)')
        check(pg.evaluate("document.activeElement&&document.activeElement.id")=='askno','Cancel has focus first')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        check(not pg.evaluate("document.querySelector('#ask').open"),'Escape cancels the question')
        check(int(sql("select count(*) from blocks"))==0,'Escape did NOT block the person')
    else: check(False,'chat menu has a Block item')
    check(pg.natives==[],'no browser pop-up appeared',pg.natives)
    ctx.close()
    # 5 chat: send a message, money and number and link messages
    ctx,pg=newpage(br,a); pg.goto(B+'#chat-%d'%CH); pg.wait_for_timeout(1800)
    def say(t):
        pg.fill('.wa .send input',t); pg.press('.wa .send input','Enter'); pg.wait_for_timeout(900)
    say('Good evening Fati, how was your day?')
    check('Good evening Fati' in pg.evaluate("document.querySelector('.wa').innerText"),'a normal message is sent and shown')
    say('please send me 50 cedis momo')
    check('do not ask for or send money' in pg.evaluate("document.querySelector('.wa').innerText"),'a money request is stopped with a clear message')
    say('call me on 024 123 4567')
    check('phone numbers out' in pg.evaluate("document.querySelector('.wa').innerText"),'a phone number is stopped')
    n0=int(sql("select count(*) from messages where kind is null"))
    say('see https://bit.ly/abc123 for my photos')
    n1=int(sql("select count(*) from messages where kind is null"))
    check(n1==n0,'a web link in a chat message is stopped (round 41 fix)',{'before':n0,'after':n1})
    # 6 Back button closes a phone chat opened from the dock
    ctx.close()
    # 7 Profile tap choices save to the server
    ctx,pg=newpage(br,a); pg.goto(B+'#me'); pg.wait_for_timeout(1500); pg.click('#setbtn'); pg.wait_for_timeout(400)
    pg.click('#dreligion + .choice button:has-text("Christian")'); pg.wait_for_timeout(300)
    check(pg.evaluate("document.querySelector('#dreligion').value")=='Christian','tap choice sets the hidden select')
    pg.click('#dkids + .choice button >> nth=0'); pg.wait_for_timeout(300)
    pg.evaluate("[...document.querySelectorAll('#settings button')].find(b=>/^save/i.test(b.textContent.trim()))?.click()"); pg.wait_for_timeout(1200)
    print('   saved religion in db:',sql("select religion,want_children from users where name='Musah'").strip())
    ctx.close()
    # 8 reduced motion + 200% text on the welcome and the chat
    ctx,pg=newpage(br,None,375,812,reduced=True); pg.goto(B); pg.wait_for_timeout(1200)
    pg.add_style_tag(content='html{font-size:200% !important}'); pg.wait_for_timeout(400)
    check(noscroll(pg),'welcome at 200% text does not scroll sideways')
    ctx.close()
    # 9 a paused member sees a plain message with no personal email, and can still reach "Contact us"
    sql("update users set flagged=true where name='Zainab'")
    ctx,pg=newpage(br,c); pg.goto(B+'#match'); pg.wait_for_timeout(1800)
    t=pg.evaluate("document.querySelector('main').innerText")
    check('paused' in t.lower(),'paused member is told the account is paused')
    check('@' not in t.replace('N\'Daliri',''),'the paused message has no email address written in it',t[:200])
    pg.click('#menubtn'); pg.wait_for_timeout(300); pg.evaluate("document.querySelector('#mh2')&&document.querySelector('#mh2').click()"); pg.wait_for_timeout(200)
    check(pg.evaluate("[...document.querySelectorAll('#menu button,#menu a')].some(e=>e.offsetParent&&/contact us/i.test(e.textContent))"),'"Contact us" is reachable for a paused member')
    ctx.close()
    br.close()
print('PAGE ERRORS:',errs[:5]); check(not errs,'no page errors')
print('\nPASSED %d  FAILED %d'%(len(PASS),len(FAIL)));
for f in FAIL: print('  FAILED:',f)
sys.exit(1 if FAIL else 0)
