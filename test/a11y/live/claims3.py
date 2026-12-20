import sys,json,time,subprocess
sys.path.insert(0,'.')
from live import *
from seed import seed2
a,b,c,d=seed2()
R=[]
def ok(n,v,x=''): R.append((n,v)); print(('  ok   ' if v else '  FAIL ')+n+((' | '+str(x)) if x and not v else ''))
AK={'x-admin-key':'adminkey-for-testing'}
import urllib.request
def adm(path):
    r=urllib.request.Request(BASE+path,headers=AK)
    try: x=urllib.request.urlopen(r); return x.status,json.loads(x.read())
    except urllib.error.HTTPError as e: return e.code,{}
C().call('/api/hello',{'s':'church'}); C().call('/api/profiles')
st,f=adm('/api/admin/funnel?days=30'); ok('C1 funnel report answers',st==200,st); print('   funnel keys:',list(f)[:12])
print('   daily counters:',sql("select k,sum(n) from daily_counts group by k order by k").replace('\n',' ; '))
ok('C2 top-of-funnel counters recorded (code_sent, signup, guest_browse, src_visit)',all(k in sql("select string_agg(k,',') from daily_counts") for k in ['code_sent','signup','guest_browse','src_visit:church']))
st,o=adm('/api/admin/overview'); ok('admin overview answers with the AI panel',st==200 and 'ai' in o,st)
ok('R2 overview only lists people its lists mention (not every member)',len(o.get('users',[]))<=len(json.loads(json.dumps(o.get('matches',[]))))*2+len(o.get('requests',[]))*2+len(o.get('reports',[]))*2+2)
ok('A2 ai_usage table exists',sql("select to_regclass('ai_usage')").strip()=='ai_usage')
ok('A5 children / marriage-timing stored as fields',all(x in sql("select column_name from information_schema.columns where table_name='users'") for x in ['want_children','marry_when','marital','polygamy']))
# R11 database outage
subprocess.run(['service','postgresql','stop'],capture_output=True); time.sleep(3)
st1,r1=a.call('/api/match'); st2,_=C().call('/healthz'); st3,_=C().call('/api/profiles')
print('   during outage: signed-in /api/match ->',st1,r1,'| healthz ->',st2,'| visitor people ->',st3)
ok('R11 during a database outage a member is told "short problem" (503), not "sign in"',st1==503,st1)
ok('R13 healthz says 503 during an outage',st2==503,st2)
subprocess.run(['service','postgresql','start'],capture_output=True); time.sleep(6)
st4,_=a.call('/api/match'); st5,_=C().call('/healthz'); print('   after db is back: match',st4,'healthz',st5)
ok('site recovers by itself after the database returns',st4==200 and st5==200,(st4,st5))
print('\nFAILED:',[n for n,v in R if not v])
