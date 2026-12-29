# truc.py TEN x z : đặt hướng tới của con vật (trong trục khối) và mặt đối xứng; q lấy từ dòng khớp
import sys,json,numpy as np
t,x,z=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]);n=np.hypot(x,z);x/=n;z/=n;C=json.load(open('cau-hinh.json',encoding='utf8'));c=C.setdefault(t,{});c['truc']=[[x,0,z],[0,1,0],[-z,0,x]];c['guong']=[-z,0,x]
for a in sys.argv[4:]:
    k,v=a.split('=');c[k]=json.loads(v)
json.dump(C,open('cau-hinh.json','w'),ensure_ascii=False,indent=0)
