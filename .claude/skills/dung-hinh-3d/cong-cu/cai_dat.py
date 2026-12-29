"""Cài bộ công cụ vẽ tranh và dựng khối vào ~/video-to-3d (đổi chỗ: biến V3D_HOME). Windows hoặc Ubuntu, Python 3.12.
  python cai_dat.py               cài những gì còn thiếu (tải khoảng 15 GB, cần 25 GB trống)
  python cai_dat.py --kiem-tra    chỉ báo có gì, thiếu gì
Mọi tệp lấy từ trang phát hành gốc, đúng phiên bản đã dùng, tệp lớn đối chiếu SHA-256."""
import hashlib,os,shutil,subprocess,sys,tarfile
sys.stdout.reconfigure(encoding='utf8',errors='replace')
from pathlib import Path
WIN=os.name=='nt';NHA=Path(os.environ.get('V3D_HOME',Path.home()/'video-to-3d'));M=NHA/'models'
py=lambda v:NHA/v/('Scripts/python.exe' if WIN else 'bin/python')
CURL=r'C:\Windows\System32\curl.exe' if WIN else 'curl' # curl của Windows tin kho chứng chỉ của máy
HF='https://huggingface.co/%s/resolve/%s/'
SDXL=HF%('Lykon/dreamshaper-xl-v2-turbo','f70ad5bce436c640d23fc02cd0a6ccc787280b6e') # openrail++
TSG=HF%('VAST-AI/TripoSG','2c1c516d22d58db486a058d98d31bb6177344e06')                # MIT
MA='a2fce33522cebc080247ad35ab811aeeedc19581'                                        # mã nguồn TripoSG, MIT
PIP=['mediapipe==1.5.0','rembg==2.0.98','onnxruntime==1.32.0','opencv-python-headless==5.1.0.95','numpy==2.5.5','scipy==1.18.1','pillow==13.0.0','trimesh==5.2.6','scikit-image==0.26.0','transformers==4.57.6','huggingface-hub==0.36.2','safetensors==0.8.0','einops==0.8.2','xatlas==0.0.11','fast-simplification==0.2.0','rtree','networkx','omegaconf==2.3.0','truststore']
def sha(p):
    h=hashlib.sha256()
    with open(p,'rb') as f:
        for b in iter(lambda:f.read(1<<22),b''):h.update(b)
    return h.hexdigest()
def tai(u,d,s=None):
    d=Path(d)
    if d.exists():return
    d.parent.mkdir(parents=True,exist_ok=True);t=d.with_name(d.name+'.part');print('tải',u,flush=True)
    subprocess.run([CURL,'-fL','--retry','5','-C','-','-o',str(t),u],check=True)
    if s and sha(t)!=s:t.unlink();sys.exit('sai mã SHA-256, không dùng tệp này: '+u)
    t.replace(d)
D=M/'dreamshaper-xl-turbo-sfw';G=M/'triposg'
LON=[(SDXL+'DreamShaperXL_Turbo_V2-SFW.safetensors',D/'model.safetensors','6e718af03dcb651250ec8911554c4df8472a6d7027bcb3678a206c1170cc94fc'),
 (TSG+'transformer/diffusion_pytorch_model.safetensors',G/'transformer/diffusion_pytorch_model.safetensors','9192b5923f7b605b394192809aa2ceb73bf0f4009674d8e3b999b45bb97d4bf2'),
 (TSG+'vae/diffusion_pytorch_model.safetensors',G/'vae/diffusion_pytorch_model.safetensors','a2e667c24927a5a35e5f19fcb4c75890e9399aa966b6db8131d7df733a750c8b'),
 (TSG+'image_encoder_dinov2/model.safetensors',G/'image_encoder_dinov2/model.safetensors','399fba97a95f22c36834418bc69373364a99af3a1153da1c0fb31db567c92e23')]
NHO=[(SDXL+f,D/'config'/f) for f in ['model_index.json','scheduler/scheduler_config.json','text_encoder/config.json','text_encoder_2/config.json','unet/config.json','vae/config.json']+[f'tokenizer{k}/{x}' for k in('','_2') for x in('merges.txt','special_tokens_map.json','tokenizer_config.json','vocab.json')]]
NHO+=[(TSG+f,G/f) for f in ['README.md','model_index.json','feature_extractor_dinov2/preprocessor_config.json','image_encoder_dinov2/config.json','scheduler/scheduler_config.json','transformer/config.json','vae/config.json']]
NHO+=[('https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx',M/'u2net/isnet-general-use.onnx')]
def kiem():
    ok=True
    for ten,p in [('python chính',py('venv')),('python vẽ',py('venv-draw')),('mã TripoSG',NHA/'tools/triposg-py/triposg/__init__.py')]+[(str(p.relative_to(NHA)),p) for _,p,*_ in LON+NHO]:
        co=p.exists() or ten=='mã TripoSG' and p.parent.is_dir();ok&=co
        if not co or 'config' not in ten and 'token' not in ten:print('CÓ   ' if co else 'THIẾU',ten)
    for v,m in(('venv','torch,trimesh,scipy,skimage,rembg,cv2,xatlas,fast_simplification'),('venv-draw','torch,diffusers,accelerate,psutil,transformers')):
        if py(v).exists():
            r=subprocess.run([str(py(v)),'-c',f"import {m};print('CÓ    thư viện {v}, torch',torch.__version__,'NVIDIA' if torch.cuda.is_available() else 'chỉ CPU')"],capture_output=True,text=True,env={**os.environ,'PYTHONUTF8':'1'},encoding='utf8');print(r.stdout.strip() or f'THIẾU thư viện {v}\n'+r.stderr[-400:]);ok&=r.returncode==0
    print('đủ' if ok else 'chưa đủ: chạy lại cai_dat.py');return ok
def cai():
    if shutil.disk_usage(Path.home() if not NHA.exists() else NHA).free<25*2**30 and not all(p.exists() for _,p,_ in LON):sys.exit('cần khoảng 25 GB trống; đặt V3D_HOME sang ổ khác nếu cần')
    NHA.mkdir(parents=True,exist_ok=True)
    pip=lambda v,*a:subprocess.run([str(py(v)),'-m','pip','install','--disable-pip-version-check','-q',*a],check=True)
    if not py('venv').exists():subprocess.run([sys.executable,'-m','venv',str(NHA/'venv')],check=True);pip('venv','-U','pip')
    pip('venv','torch==2.16.0',*([] if WIN else ['--index-url','https://download.pytorch.org/whl/cpu']));pip('venv',*PIP) # Linux: bản CPU, khỏi kéo theo CUDA
    if not py('venv-draw').exists():
        subprocess.run([str(py('venv')),'-m','venv',str(NHA/'venv-draw')],check=True)
    q=lambda v:subprocess.run([str(py(v)),'-c','import sysconfig;print(sysconfig.get_path("purelib"))'],capture_output=True,text=True,check=True).stdout.strip()
    (Path(q('venv-draw'))/'base3d.pth').write_text(q('venv')+'\n');pip('venv-draw','diffusers==0.36.0','accelerate==1.16.0','psutil==7.2.2') # dùng chung thư viện với venv chính
    d=NHA/'tools/triposg-py'
    if not (d/'triposg').is_dir():
        z=NHA/'tools/triposg.tar.gz';tai(f'https://codeload.github.com/VAST-AI-Research/TripoSG/tar.gz/{MA}',z);x=NHA/'tools/_tsg';tarfile.open(z).extractall(x,filter='data');s=next(x.iterdir());d.mkdir(parents=True,exist_ok=True)
        for f in('triposg','scripts','LICENSE','NOTICE'):
            if (s/f).exists():shutil.move(str(s/f),str(d/f))
        shutil.rmtree(x);z.unlink()
    for x in NHO+LON:tai(*x)
if __name__=='__main__':
    if '--kiem-tra' not in sys.argv:cai()
    sys.exit(0 if kiem() else 1)
