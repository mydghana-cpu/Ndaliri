import sys,json,urllib.request
sys.path.insert(0,'.')
from live import *
from seed import seed2
a,b,c,d=seed2()
fid=int(sql("select id from users where name='Fati'"))
req=urllib.request.Request(BASE+'/api/admin/user',data=json.dumps({'id':fid,'action':'pause'}).encode(),headers={'Content-Type':'application/json','x-admin-key':'adminkey-for-testing'})
try: print('admin pause ->',urllib.request.urlopen(req).status)
except urllib.error.HTTPError as e: print('admin pause ->',e.code,e.read()[:120])
print('O12 paused member signed out at once:',b.call('/api/match')[0]==401,b.call('/api/match')[0])
st,r=b.call('/api/signin',{'phone':'0242222222','password':'password123'}); print('paused member can sign in again:',st); 
st,m=b.call('/api/match'); print('  match payload flagged:',m.get('flagged'))
st,r=b.call('/api/request',{'kind':'contact','note':'Why was I paused? Please look again.'}); print('appeal via Contact us ->',st,r)
st,r=b.call('/api/request',{'kind':'meet','note':'x'}); print('paused cannot ask for meeting help ->',st)
st,pl=c.call('/api/profiles'); print('paused member hidden from People:',all(x['id']!=fid for x in pl['list']))
