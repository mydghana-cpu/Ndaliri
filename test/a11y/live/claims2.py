import sys,json
sys.path.insert(0,'.')
from live import *
from seed import seed2
a,b,c,d=seed2()
R=[]
def ok(n,v,x=''): R.append((n,v)); print(('  ok   ' if v else '  FAIL ')+n+((' | '+str(x)) if x and not v else ''))
fid=int(sql("select id from users where name='Fati'")); mid=int(sql("select id from users where name='Musah'"))
a.call('/api/interest',{'id':fid,'on':True}); b.call('/api/interest',{'id':mid,'on':True})
m=int(sql("select id from matches limit 1"))
ok('IDOR: third member cannot read a chat',c.call('/api/talk?id=%d'%m)[0] in(403,404),c.call('/api/talk?id=%d'%m)[0])
print('   third-member post ->',c.call('/api/talk',{'id':m,'text':'hi there friend'}),'| real member post ->',a.call('/api/talk',{'id':m,'text':'hello Fati how are you'})[0]); ok('IDOR: third member cannot post to a chat',c.call('/api/talk',{'id':m,'text':'hi there friend'})[0]>=400)
ok('IDOR: third member cannot read photo in a chat',c.call('/api/talk/photo?id=%d'%m)[0] in(403,404),c.call('/api/talk/photo?id=%d'%m)[0])
# number sharing: no phone in a message or preview until shared
st,t=a.call('/api/talk?id=%d'%m); ok('phone number not in chat payload before sharing','0242222222' not in json.dumps(t) and '233242222222' not in json.dumps(t))
st,ml=a.call('/api/match'); ok('phone number not in match list before sharing','242222222' not in json.dumps(ml))
# block: blocked person disappears from lists and cannot message
st,r=a.call('/api/talk/block',{'id':m}); print('   block ->',st,r)
st,pl=b.call('/api/profiles'); ok('after Musah blocks Fati, Fati no longer sees Musah in People',all(x['id']!=mid for x in pl['list']))
st,r=b.call('/api/talk',{'id':m,'text':'Please talk to me'}); ok('blocked person cannot send to the blocker',st>=400,(st,r))
# T1 delete while reported blocks the number
d_id=int(sql("select id from users where name='Issah'"))
c.call('/api/report',{'id':d_id,'category':'money','reason':'asked me for money'})
st,r=d.call('/api/account/delete',{'password':'password123'}); print('   delete while reported ->',st,r)
print('   blocked rows:',sql("select count(*) from blocked").strip(),' reports kept:',sql("select count(*) from reports").strip())
st,_=C().call('/api/otp',{'phone':'0244444444'}); code=__import__('live').lastcode('0244444444')
st,r=C().call('/api/verify',{'phone':'0244444444','code':code,'name':'Issah','age':33,'gender':'man','password':'password123','marital':'single','polygamy':'no'}); ok('T1 reported person cannot sign up again with the same number',st==403,(st,r))
# photo consent: nothing to see until both sent
import base64
st,r=a.call('/api/talk/photo?id=%d'%m); ok('photo of the other person not shown before both swap',st!=200 or 'image' not in json.dumps(r)[:50],(st,str(r)[:80]))
print('\nFAILED:',[n for n,v in R if not v])
