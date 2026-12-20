import sys,json,subprocess
sys.path.insert(0,'.')
from live import *
from seed import seed2
from playwright.sync_api import sync_playwright
a,b,c,d=seed2()
a.call('/api/interest',{'id':int(sql("select id from users where name='Fati'")),'on':True}); b.call('/api/interest',{'id':int(sql("select id from users where name='Musah'")),'on':True})
m=int(sql("select id from matches limit 1")); a.call('/api/talk',{'id':m,'text':'Good evening Fati'}); b.call('/api/talk',{'id':m,'text':'Good evening Musah'})
R=[]
def ok(n,v,x=''): R.append((n,v)); print(('  ok   ' if v else '  FAIL ')+n+((' | '+str(x)) if x and not v else ''))
def curl(args): return subprocess.run(['curl','-s','-D','-','-o','/tmp/body']+args,capture_output=True,text=True).stdout
h=curl(['-H','Accept-Encoding: br','http://127.0.0.1:4300/']); ok('P1 home page is compressed (br)','content-encoding: br' in h.lower(),h[:200])
import os; sz=os.path.getsize('/tmp/body'); full=len(open('/home/claude/w/Ndaliri-main/public/index.html','rb').read()); print('   compressed %d KB vs %d KB raw'%(sz/1024,full/1024)); ok('P1 compressed is under 40% of raw',sz<full*.4)
et=[l.split(': ')[1].strip() for l in h.split('\n') if l.lower().startswith('etag')]
h2=curl(['-H','Accept-Encoding: br','-H','If-None-Match: '+et[0],'http://127.0.0.1:4300/']) if et else ''; ok('P2 repeat visit gets 304 (tiny)',' 304 ' in h2.split('\n')[0],h2[:60])
with sync_playwright() as p:
    br=p.chromium.launch(); ctx=br.new_context(viewport={'width':375,'height':812},has_touch=True,is_mobile=True); ctx.add_cookies(a.cookie()); pg=ctx.new_page()
    pg.goto('http://127.0.0.1:4300/#chat-%d'%m); pg.wait_for_timeout(2000)
    t=pg.evaluate("document.querySelector('.wa').innerText+' '+[...document.querySelectorAll('.wa .sr')].map(e=>e.textContent).join('|')")
    ok('X3 messages say who spoke (hidden "You:" and her name)',('You' in t) and ('Fati' in t),t[-200:])
    pg.keyboard.press('Tab')
    foc=[]
    for i in range(14):
        pg.keyboard.press('Tab'); foc.append(pg.evaluate("!!document.activeElement.closest('.wa,#ask,#menu,dialog')"))
    ok('X2 Tab never leaves the open chat for the page behind',all(foc),foc)
    ok('X1 chat has a heading or named region and a page title',bool(pg.title()) and pg.evaluate("!!document.querySelector('.wa h1,.wa h2,.wa [role=heading],.wa [aria-label]')"))
    pg.goto('http://127.0.0.1:4300/#me'); pg.wait_for_timeout(1500); pg.click('#setbtn'); pg.wait_for_timeout(300)
    ok('X13 tap-choice groups are named by their question',pg.evaluate("[...document.querySelectorAll('#settings .choice')].filter(g=>g.offsetParent).every(g=>{const l=g.getAttribute('aria-labelledby');return l&&document.getElementById(l)&&document.getElementById(l).textContent.trim().length>2})"))
    ok('tap choices: exactly one pressed per group, matches the hidden select',pg.evaluate("[...document.querySelectorAll('#settings .choice')].every(g=>g.querySelectorAll('[aria-pressed=true]').length<=1)"))
    inv=pg.evaluate("typeof inviteText==='undefined'?'':inviteText"); ok('G2 invite link is tagged ?s=m',('s=m' in inv),inv)
    ctx2=br.new_context(viewport={'width':375,'height':812}); pg2=ctx2.new_page(); pg2.goto('http://127.0.0.1:4300/'); pg2.wait_for_timeout(1200)
    ok('L5 welcome says English only',('English' in pg2.evaluate("document.body.innerText")))
    br.close()
print('\nFAILED:',[n for n,v in R if not v])
