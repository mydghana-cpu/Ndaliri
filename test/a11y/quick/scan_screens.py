"""Quick accessibility scan with NO database: serves public/ and pretends the server answers. Run: bash test/a11y/quick/run.sh (needs Playwright for Python and `npm i --no-save axe-core`).
This file holds the pretend answers and the axe scan of every main screen (light and dark, visitor and member)."""
import json,sys
from playwright.sync_api import sync_playwright
B='http://127.0.0.1:4200/'
import os
HERE=os.path.dirname(os.path.abspath(__file__))
AXE=open(os.path.join(HERE,'..','..','..','node_modules','axe-core','axe.min.js')).read()
TAGS=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']
ITEM={"id":1,"name":"Fati","age":27,"gender":"woman","tagline":"Kind and calm","town":"Tamale","religion":"Muslim","work":"Teacher","bio":"Hello there, I like cooking and walking.","confirmed":True}
CHAT={"id":5,"name":"Fati","gender":"woman","age":27,"unread":1,"preview":{"body":"Hello, how are you?","at":"2026-12-18T10:00:00Z","mine":False,"med":False},"status":"connected","connected":True,"bio":"Hello"}
ME={"id":9,"name":"Musah","age":30,"gender":"man","bio":"I am a farmer.","setup":True,"town":"Tamale","religion":"Muslim","work":"Farmer","marital":"single","polygamy":"no","public":True,"matching":True}
PROPOSED={"id":6,"name":"Amina","gender":"woman","age":25,"status":"proposed","answered":False,"theyAnswered":False,"common":"You both love farming","bio":"Hi","tagline":"Gentle","town":"Tamale"}
def mk(member,today=None):
    def api(route):
        u=route.request.url
        if '/api/profiles' in u: return route.fulfill(json={"list":[ITEM,{**ITEM,"id":2,"name":"Zainab","gender":"woman"}],"note":"","more":False,"page":1})
        if '/api/me' in u: return route.fulfill(json=ME if member else {"error":"no"},status=200 if member else 401)
        if '/api/match' in u: return route.fulfill(json={"chats":[CHAT],"matching":True,"written":True,"current":today})
        if '/api/talk' in u: return route.fulfill(json={"messages":[{"id":1,"from_id":1,"mine":False,"body":"Hello, how are you?","at":"2026-12-18T10:00:00Z"}],"read":None,"journey":None})
        if '/api/contact' in u: return route.fulfill(json={"phone":"+233200000000","email":"help@example.com","reply":"2 working days"})
        if '/api/fees' in u: return route.fulfill(json={"meet":"GHS 100","counsel":"GHS 80"})
        return route.fulfill(json={})
    return api
res=[]
def axe(pg,label):
    pg.evaluate(AXE); r=pg.evaluate("axe.run(document,{runOnly:{type:'tag',values:%s}})"%json.dumps(TAGS))
    for v in r['violations']:
        res.append((label,v['id'],v['impact'],v['help'],[n['target'][-1] for n in v['nodes'][:4]],len(v['nodes'])))
    print(label,'-> violations:',len(r['violations']))
def scenarios(pg,member,scheme):
    S=[]
    if not member:
        S+= [('welcome',None),('people',"location.hash='#people'"),('signin dialog',"document.querySelector('#si').click()"),('menu',"location.hash='';document.querySelector('#menubtn').click()")]
    else:
        S+= [('people',None),('today',"location.hash='#match'"),('chats',"location.hash='#chats'"),('me',"location.hash='#me'"),('me settings',"location.hash='#me';document.querySelector('#setbtn')&&document.querySelector('#setbtn').click()"),
             ('menu',"location.hash='#home';document.querySelector('#menubtn').click()"),('help dialog',"openHelp('contact')"),('chat full',"location.hash='#chat-5'"),('interview',"location.hash='#home';chat()")]
    return S
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for scheme in ['light','dark']:
        for member in [False,True]:
            for today in ([None,PROPOSED] if member else [None]):
                ctx=b.new_context(viewport={'width':375,'height':812},color_scheme=scheme); pg=ctx.new_page()
                pg.on('pageerror',lambda e:errs.append(str(e)))
                pg.route('**/api/**',mk(member,today))
                if member: pg.add_init_script("localStorage.setItem('nd_in','1')")
                pg.goto(B); pg.wait_for_timeout(1500)
                for name,js in scenarios(pg,member,scheme):
                    if today and name not in('today',): continue
                    try:
                        if js: pg.evaluate(js)
                        pg.wait_for_timeout(900)
                        axe(pg,'[%s %s%s] %s'%(scheme,'member' if member else 'visitor',' +proposal' if today else '',name))
                    except Exception as e: print('ERR',name,str(e)[:120])
                    try: pg.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
                    except: pass
                ctx.close()
    b.close()
print('PAGE ERRORS:',errs[:5])
seen={}
for l,i,imp,h,t,n in res:
    k=(i,tuple(t));seen.setdefault(k,[]).append(l)
for (i,t),ls in seen.items():
    print('\n',i,'|',[r for r in res if r[1]==i][0][3],'|',[r for r in res if r[1]==i][0][2]); print('   nodes:',list(t)); print('   in:',ls[:6],'(+%d)'%max(0,len(ls)-6))
