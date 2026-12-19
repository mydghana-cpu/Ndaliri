import json
import os
HERE=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE,'scan_screens.py')).read().split("res=[]")[0])
def axe(pg,label):
    pg.evaluate(AXE); r=pg.evaluate("axe.run(document,{runOnly:{type:'tag',values:%s}})"%json.dumps(TAGS))
    print(label,'->',len(r['violations']))
    for v in r['violations']: print('   ',v['id'],v['impact'],[n['target'][-1] for n in v['nodes'][:4]],v['help'][:70])
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for scheme in ['light','dark']:
        ctx=b.new_context(viewport={'width':375,'height':812},color_scheme=scheme); pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/api/**',mk(True,None)); pg.add_init_script("localStorage.setItem('nd_in','1')"); pg.goto(B); pg.wait_for_timeout(1300)
        for d in ['rep','bye','safe','idd','badgeinfo','mqd','fsheet','viewer','notices']:
            try:
                ok=pg.evaluate("(()=>{const d=document.getElementById('%s');if(!d)return false;d.showModal();return true})()"%d)
                if not ok: print(scheme,d,'missing'); continue
                pg.wait_for_timeout(300); axe(pg,'[%s] dialog #%s'%(scheme,d)); pg.evaluate("document.getElementById('%s').close()"%d)
            except Exception as e: print('ERR',d,str(e)[:100])
        pg.evaluate("document.querySelector('#plist .pp, #plist article')&&document.querySelector('#plist .pp, #plist article').click()")
        pg.goto(B+'#me'); pg.wait_for_timeout(600)
        pg.evaluate("photoStep()"); pg.wait_for_timeout(500); axe(pg,'[%s] photo step'%scheme)
        ctx.close()
        ctx=b.new_context(viewport={'width':375,'height':812},color_scheme=scheme); pg=ctx.new_page(); pg.route('**/api/**',mk(False)); pg.goto(B+'#start'); pg.wait_for_timeout(1000); axe(pg,'[%s] visitor sign-up #start'%scheme)
        for f in ['how-it-works.html','profiles.html','offline.html','admin.html']:
            pg.goto(B+f); pg.wait_for_timeout(700); axe(pg,'[%s] %s'%(scheme,f))
        ctx.close()
    b.close()
print('ERRORS',errs[:3])
