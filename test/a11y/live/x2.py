import sys
sys.path.insert(0,'.')
from live import *
from playwright.sync_api import sync_playwright
a=C(); a.call('/api/signin',{'phone':'0241111111','password':'password123'}); m=int(sql("select id from matches limit 1"))
with sync_playwright() as p:
    br=p.chromium.launch(); ctx=br.new_context(viewport={'width':375,'height':812},has_touch=True,is_mobile=True); ctx.add_cookies(a.cookie()); pg=ctx.new_page()
    pg.goto('http://127.0.0.1:4300/#chat-%d'%m); pg.wait_for_timeout(2000)
    for i in range(16):
        pg.keyboard.press('Tab'); print(i,pg.evaluate("(e=>e.tagName+'#'+e.id+'.'+String(e.className).slice(0,20)+' '+(e.getAttribute('aria-label')||e.textContent||'').slice(0,25))(document.activeElement)"))
    br.close()
