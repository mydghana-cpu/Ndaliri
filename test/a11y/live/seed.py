from live import *
import sys
def seed():
    sql("truncate users cascade; truncate rate_hits; truncate otp_log; truncate otps")
    a=signup('0241111111','Musah',30,'man'); b=signup('0242222222','Fati',27,'woman')
    c=signup('0243333333','Zainab',29,'woman'); d=signup('0244444444','Issah',33,'man')
    for cl,t in ((a,'I am a farmer from Tamale who likes football and quiet evenings.'),(b,'I teach in Tamale. I like cooking, walking and long talks after church.'),(c,'I run a small shop in Tamale and I love reading and music with family.'),(d,'I work as a driver in Tamale and I want a calm home and children.')):
        print(cl.call('/api/bio',{'bio':t}))
    return a,b,c,d
if __name__=='__main__':
    a,b,c,d=seed()
    print(sql("select id,name,gender,bio is not null from users"))
    print(a.call('/api/interest',{'id':2,'on':True})); print(b.call('/api/interest',{'id':1,'on':True}))
    print(sql("select id,a,b,status from matches"))
    print(a.call('/api/match'))

def seed2():
    a,b,c,d=seed()
    sql("update users set bio='I am a farmer from Tamale who likes football and quiet evenings.',town='Tamale',religion='Muslim',work='Farmer',tagline='Calm and hardworking',profile_at=now() where name='Musah'")
    sql("update users set bio='I teach in Tamale. I like cooking, walking and long talks.',town='Tamale',religion='Muslim',work='Teacher',tagline='Kind and calm',profile_at=now() where name='Fati'")
    sql("update users set bio='I run a small shop in Tamale and love reading and music.',town='Tamale',religion='Christian',work='Trader',tagline='Cheerful and focused',profile_at=now() where name='Zainab'")
    sql("update users set bio='I work as a driver in Tamale and want a calm home and children.',town='Tamale',religion='Muslim',work='Driver',tagline='Steady',profile_at=now() where name='Issah'")
    return a,b,c,d
