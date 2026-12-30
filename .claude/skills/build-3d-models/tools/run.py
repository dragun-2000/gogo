"""Một cửa cho mọi bước dựng hình, chạy được trên Windows và Ubuntu. Đứng trong thư mục làm việc (vd art-source/linh-sung) rồi gọi:
  python run.py cai-dat | kiem-tra
  python run.py ve TEN[,TEN] [--seed 7] [--size 1152x896]      prompts.json -> tranh/TEN_s7.png
  python run.py khoi TEN[,TEN] [--seed 7] [--steps 18]         tranh -> tách nền -> khoi/TEN.glb (tính dở thì chạy nốt bước cuối)
  python run.py truc TEN x z [k=v]   |  xuong  |  phu TEN  |  goi TEN  |  xem TEN  |  py TEP.py [...]
Bước ve và khoi tự chờ đủ bộ nhớ, tự dừng khi máy sắp hết, thử lại tối đa 4 lần."""
import os,sys,time,shutil,subprocess
sys.stdout.reconfigure(encoding='utf8',errors='replace')
from pathlib import Path
CC=Path(__file__).resolve().parent;NHA=Path(os.environ.get('V3D_HOME',Path.home()/'video-to-3d'));WIN=os.name=='nt'
def py(v): return NHA/v/('Scripts/python.exe' if WIN else 'bin/python')
E={**os.environ,'PYTHONUTF8':'1','U2NET_HOME':str(NHA/'models/u2net'),'V3D_HOME':str(NHA)}
def trong():
    """GB còn cấp phát được: Windows là bộ nhớ cam kết còn lại, Linux là MemAvailable + SwapFree"""
    if WIN:
        import ctypes as c
        class M(c.Structure):_fields_=[('n',c.c_ulong),('tai',c.c_ulong)]+[(k,c.c_ulonglong) for k in('ram','ramt','trang','trangt','ao','aot','aox')]
        m=M();m.n=c.sizeof(m);c.windll.kernel32.GlobalMemoryStatusEx(c.byref(m));return m.trangt/2**30
    d={l.split(':')[0]:int(l.split()[1]) for l in open('/proc/meminfo')};return (d['MemAvailable']+d['SwapFree'])/2**20
CAN,SAN=float(os.environ.get('CAN_GB',4.5)),float(os.environ.get('SAN_GB',.6))
def cho():
    bao=0
    while trong()<CAN:
        if not bao:print(f'chờ bộ nhớ: còn {trong():.1f} GB, cần {CAN} GB',flush=True);bao=1
        time.sleep(5)
def canh(lenh,log,ra):
    """chạy lệnh, canh bộ nhớ; đúng khi tệp kết quả có mặt"""
    for lan in range(1,5):
        l=lenh() if callable(lenh) else lenh;cho();t=time.time()
        with open(log,'w',encoding='utf8') as f:
            p=subprocess.Popen([str(x) for x in l],env=E,stdout=f,stderr=subprocess.STDOUT);dung=0
            while p.poll() is None:
                if trong()<SAN:
                    dung=1
                    if WIN:subprocess.run(['taskkill','/PID',str(p.pid),'/T','/F'],stdout=subprocess.DEVNULL) # python của venv trên Windows đẻ tiến trình con
                    else:p.kill()
                    p.wait();break
                time.sleep(2)
        if Path(ra).exists():print(f'xong {ra} sau {time.time()-t:.0f} giây',flush=True);return True
        print(f'lần {lan} chưa được'+(', máy hết bộ nhớ' if dung else f', xem {log}'),flush=True)
        if not dung:return False
    return False
def lay(a,k,d):
    if k in a:i=a.index(k);v=a[i+1];del a[i:i+2];return v
    return d
KIEU='plain light grey background, 3d game mount render, intricate'
TRANH_XA='cropped, rider, person, human, multiple animals, extra legs, missing legs, extra heads, text, watermark, scenery, ground shadow, blurry, lowres'
def main():
    a=sys.argv[1:]
    if not a or a[0] in('-h','--help'):sys.exit(__doc__)
    c=a.pop(0);dv=py('venv-draw');dn=py('venv')
    if c in('cai-dat','kiem-tra'):sys.exit(subprocess.run([sys.executable,CC/'install.py']+(['--kiem-tra'] if c=='kiem-tra' else a)).returncode)
    if not dn.exists():sys.exit('chưa cài công cụ: chạy  run.py cai-dat')
    if c in('ve','khoi'):
        s=lay(a,'--seed','7');ok=True
        for t in a[0].split(','):
            if c=='ve':
                cm=lay(a,'--size','1152x896') if '--size' in a else os.environ.get('CO','1152x896');os.environ['CO']=cm;os.makedirs('tranh',exist_ok=True)
                ra=f'tranh/{t}_s{s}.png';ok&=Path(ra).exists() or canh([dv,'-u',CC/'low-memory-run.py',CC/'draw.py','tranh',t,'--prompts','prompts.json','--seed',s,'--size',cm,'--style',KIEU,'--neg',TRANH_XA],f'tranh/{t}.log',ra)
            else:
                b=lay(a,'--steps',os.environ.get('BUOC','18'));os.environ['BUOC']=b;os.makedirs('khoi',exist_ok=True)
                if not Path(f'khoi/{t}.png').exists():subprocess.run([str(dn),str(CC/'cutout.py'),f'tranh/{t}_s{s}.png',f'khoi/{t}.png'],env=E,check=True)
                l=lambda t=t,b=b:[dv,'-u',CC/'low-memory-run.py',CC/'make-mesh.py',f'khoi/{t}.png',f'khoi/{t}','--steps',b,'--cfg','7','--seed','7','--depth','8']+(['--only-decode'] if Path(f'khoi/{t}.npy').exists() else [])
                ok&=Path(f'khoi/{t}.glb').exists() or canh(l,f'khoi/{t}.log',f'khoi/{t}.glb')
        sys.exit(0 if ok else 1)
    tep={'phu':CC/'build-model.py','goi':CC/'pack.py','ghep':CC/'merge-head.py','xem':CC/'view-mesh.py','truc':CC/'set-axes.py','xuong':'bones.py','py':a.pop(0) if c=='py' and a else ''}.get(c)
    if not tep:sys.exit(__doc__)
    sys.exit(subprocess.run([str(dn),str(tep),*a],env=E).returncode)
if __name__=='__main__':main()
