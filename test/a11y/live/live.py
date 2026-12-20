import json,re,time,urllib.request,http.cookiejar,subprocess
BASE='http://127.0.0.1:4300'
def sql(q):
    return subprocess.run(['su','postgres','-c',"psql -At -d ndlive -c \"%s\""%q.replace('"','\\"')],capture_output=True,text=True).stdout
class C:
    def __init__(s):
        s.ck=None;s.op=urllib.request.build_opener()
    def call(s,path,body=None,method=None):
        d=json.dumps(body).encode() if body is not None else None
        r=urllib.request.Request(BASE+path,data=d,method=method or ('POST' if d is not None else 'GET'),headers={'Content-Type':'application/json',**({'Cookie':s.ck} if s.ck else {})})
        try:
            x=s.op.open(r);sc=x.headers.get('Set-Cookie')
            if sc: s.ck=sc.split(';')[0]
            return x.status,json.loads(x.read() or b'{}')
        except urllib.error.HTTPError as e:
            t=e.read();
            try:return e.code,json.loads(t)
            except:return e.code,{'raw':t[:200].decode('utf8','ignore')}
    def cookie(s):
        n,v=s.ck.split('=',1);return [{'name':n,'value':v,'domain':'127.0.0.1','path':'/','httpOnly':True,'secure':True}]
def lastcode(phone):
    time.sleep(.3);t=open('/tmp/srv.log').read()
    m=re.findall(r'\[dev\] SMS to 233%s : Your N.Daliri code is (\d+)'%phone[1:],t);return m[-1]
def signup(phone,name,age,gender,marital='single',poly='no'):
    c=C();print(c.call('/api/otp',{'phone':phone}))
    code=lastcode(phone)
    st,r=c.call('/api/verify',{'phone':phone,'code':code,'name':name,'age':age,'gender':gender,'password':'password123','marital':marital,'polygamy':poly})
    print(phone,st,r);return c
