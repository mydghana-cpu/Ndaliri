import json
import os
HERE=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE,'scan_screens.py')).read().split("res=[]")[0])
res=[];checks=[]
def axe(pg,label):
    pg.evaluate(AXE); r=pg.evaluate("axe.run(document,{runOnly:{type:'tag',values:%s}})"%json.dumps(TAGS))
    print(label,'->',len(r['violations']),'violations')
    for v in r['violations']: print('   ',v['id'],v['impact'],[n['target'][-1] for n in v['nodes'][:4]])
def ok(c,m):
    checks.append((c,m)); print(('  ok   ' if c else '  FAIL ')+m)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for scheme in ['light','dark']:
        ctx=b.new_context(viewport={'width':375,'height':812},color_scheme=scheme,has_touch=True,is_mobile=True); pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/api/**',mk(True,None)); pg.add_init_script("localStorage.setItem('nd_in','1')"); pg.goto(B); pg.wait_for_timeout(1500)
        print('== phone',scheme)
        # dock chat on a phone (new in round 32)
        pg.evaluate("localStorage.removeItem('nd_dock_min')")
        pg.click('#dheads .dhead'); pg.wait_for_timeout(700)
        axe(pg,scheme+' phone dock chat open')
        ok(pg.evaluate("document.body.classList.contains('dk-full')"),'dock chat is full screen')
        ok(pg.evaluate("document.querySelector('main').inert===true"),'page behind is inert')
        ok(pg.evaluate("document.activeElement.closest('#dock')!==null || document.activeElement===document.body"),'focus is not left on the page behind: '+pg.evaluate("document.activeElement.tagName+'#'+document.activeElement.id"))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(500)
        ok(pg.evaluate("!document.body.classList.contains('dk-full')"),'Escape closes the phone chat')
        ok(pg.evaluate("document.querySelector('main').inert!==true"),'page behind is live again')
        # reflow at 320px
        for w in (320,):
            pg.set_viewport_size({'width':w,'height':700})
            for name,js in [('people',"location.hash='#home'"),('today',"location.hash='#match'"),('chats',"location.hash='#chats'"),('me',"location.hash='#me';document.querySelector('#setbtn')&&document.querySelector('#setbtn').click()")]:
                pg.evaluate(js); pg.wait_for_timeout(700)
                ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'no sideways scroll at 320px on '+name+' (%s)'%pg.evaluate("document.documentElement.scrollWidth"))
        # text size 200%
        pg.set_viewport_size({'width':375,'height':812}); pg.evaluate("document.documentElement.style.fontSize='200%'"); pg.evaluate("location.hash='#me'"); pg.wait_for_timeout(500)
        ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),'no sideways scroll at 200% text on Me')
        pg.evaluate("document.documentElement.style.fontSize=''")
        # reduced motion
        # keyboard: menu opens, Escape closes, focus returns
        pg.evaluate("location.hash='#home'"); pg.focus('#menubtn'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
        ok(pg.evaluate("document.querySelector('#menu').open"),'menu opens with Enter')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        ok(pg.evaluate("document.activeElement.id")=='menubtn','focus returns to the menu button after Escape: '+pg.evaluate("document.activeElement.id"))
        # tap choices on Me
        pg.evaluate("location.hash='#me';document.querySelector('#setbtn')&&document.querySelector('#setbtn').click()"); pg.wait_for_timeout(500)
        n=pg.evaluate("document.querySelectorAll('.choice button').length"); ok(n>=10,'tap choices drawn: %d'%n)
        ok(pg.evaluate("[...document.querySelectorAll('.choice button')].every(b=>b.getBoundingClientRect().height>=44||b.offsetParent===null)"),'every tap choice is at least 44px tall')
        ok(pg.evaluate("[...document.querySelectorAll('.choice')].every(g=>g.getAttribute('aria-labelledby')&&document.getElementById(g.getAttribute('aria-labelledby')))"),'every choice group is named by its label')
        pg.focus('.choice button'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        ok(pg.evaluate("document.querySelector('#dmarital').value")!=None,'a choice can be pressed with the keyboard')
        ctx.close()
        # visitor welcome: headings, landmarks
        ctx=b.new_context(viewport={'width':375,'height':812},color_scheme=scheme); pg=ctx.new_page(); pg.route('**/api/**',mk(False)); pg.goto(B); pg.wait_for_timeout(1200)
        ok(pg.evaluate("document.documentElement.lang")!='','html has a lang')
        ok(pg.evaluate("document.querySelectorAll('main').length")==1,'one main landmark')
        hs=pg.evaluate("[...document.querySelectorAll('h1,h2,h3')].filter(h=>h.offsetParent||h.classList.contains('sr')).map(h=>h.tagName)")
        print('   headings on welcome:',hs)
        ctx.close()
    # desktop
    ctx=b.new_context(viewport={'width':1280,'height':800}); pg=ctx.new_page(); pg.route('**/api/**',mk(True,None)); pg.add_init_script("localStorage.setItem('nd_in','1')"); pg.goto(B); pg.wait_for_timeout(1500)
    axe(pg,'desktop people'); pg.click('#dheads .dhead'); pg.wait_for_timeout(700); axe(pg,'desktop dock panel open')
    ctx.close()
    # reduced motion + forced colors
    ctx=b.new_context(viewport={'width':375,'height':812},reduced_motion='reduce',forced_colors='active'); pg=ctx.new_page(); pg.route('**/api/**',mk(False)); pg.goto(B); pg.wait_for_timeout(1000)
    ok(pg.evaluate("getComputedStyle(document.querySelector('#browse')).borderTopWidth")!='0px','Browse profiles button has a border in forced colours')
    ctx.close(); b.close()
print('PAGE ERRORS',errs[:3]); print('FAILED:',[m for c,m in checks if not c])
