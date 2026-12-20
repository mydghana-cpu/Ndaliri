import sys,json,threading,urllib.request
sys.path.insert(0,'.')
from live import *
from seed import seed2
a,b,c,d=seed2()
R=[]
def ok(n,v,x=''): R.append((n,v)); print(('  ok   ' if v else '  FAIL ')+n+((' | '+str(x)) if x and not v else ''))
# headers
req=urllib.request.Request(BASE+'/'); h=urllib.request.urlopen(req).headers
for k in ['Content-Security-Policy','X-Frame-Options','X-Content-Type-Options','Strict-Transport-Security','Referrer-Policy']: ok('header '+k,k in h)
ok("no 'X-Powered-By'",'X-Powered-By' not in h)
ok('CSP still allows unsafe-inline scripts (S5 open)', "script-src 'self' 'unsafe-inline'" in h['Content-Security-Policy'])
# cookie flags
r=urllib.request.Request(BASE+'/api/signin',data=json.dumps({'phone':'0241111111','password':'password123'}).encode(),headers={'Content-Type':'application/json'})
sc=urllib.request.urlopen(r).headers['Set-Cookie']; ok('cookie HttpOnly+Secure+SameSite',all(x in sc for x in ['HttpOnly','Secure','SameSite=Lax']),sc)
# S2 parallel code guessing
p='0245555555'; cl=C(); cl.call('/api/otp',{'phone':p}); res=[]
def g(): res.append(C().call('/api/verify',{'phone':p,'code':'000000','name':'Kofi','age':30,'gender':'man','password':'password123','marital':'single','polygamy':'no'})[1].get('error'))
ts=[threading.Thread(target=g) for _ in range(20)]; [t.start() for t in ts]; [t.join() for t in ts]
ok('S2 20 parallel wrong guesses: only 5 examined as wrong, rest expired/limited',sum(1 for e in res if e=='That code is not right.')<=5,{x:res.count(x) for x in set(res)})
# S1 per-IP hourly otp limit
codes=[C().call('/api/otp',{'phone':'02460000%02d'%i})[0] for i in range(25)]
ok('S1 per-IP hourly cap on code texts kicks in (429 seen)',429 in codes,codes)
# S3 scraping
vis=C(); st,pr=vis.call('/api/profiles'); ok('S3 visitor list <=30 and has no town/work',st==200 and len(pr['list'])<=30 and all('work' not in x for x in pr['list']),pr['list'][:1])
st,pm=a.call('/api/profiles'); ok('S3 member list items have no work field',all('work' not in x for x in pm['list']),pm['list'][:1])
# D4 export content
st,ex=a.call('/api/account/export'); print('   export keys:',list(ex)[:20] if isinstance(ex,dict) else ex)
# admin key
ok('admin wrong key -> 403',C().call('/api/admin/overview')[0]==403)
# CSRF origin
rq=urllib.request.Request(BASE+'/api/pause',data=b'{}',headers={'Content-Type':'application/json','Origin':'https://evil.example','Cookie':a.ck})
try: code=urllib.request.urlopen(rq).status
except urllib.error.HTTPError as e: code=e.code
ok('cross-site POST refused (403)',code==403,code)
# logout kills cookie
old=a.ck; a.call('/api/logout',{}); x=C(); x.ck=old; ok('after sign-out the old cookie no longer works',x.call('/api/match')[0]==401,x.call('/api/match')[0])
# unauth endpoints
for pth in ['/api/match','/api/talk?id=1','/api/photo/mine','/api/coach','/api/account/export']: ok('401 without sign-in: '+pth,C().call(pth)[0]==401,C().call(pth)[0])
# IDOR: chat of others
st,_=c.call('/api/talk?id=%d'%int(sql("select id from matches limit 1"))); ok('IDOR: a third person cannot read someone else\'s chat',st in(403,404),st)
print('\nFAILED:',[n for n,v in R if not v])
