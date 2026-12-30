"""Chạy TripoSG (MIT) trên CPU. Dùng: make-mesh.py ẢNH.png RA [--steps 25 --cfg 7 --seed 42 --depth 9 --only-decode]
Ảnh phải là PNG đã tách nền. Không dùng RMBG, FlashVDM, diso (giấy phép hạn chế). Ghi RA.npy (hình ẩn) và RA.glb."""
import sys,types,time,argparse,os,numpy as np
from pathlib import Path
H=Path(os.environ.get('V3D_HOME',Path.home()/'video-to-3d'))
class _A:
    def __class_getitem__(c,k): return c
j=types.ModuleType('jaxtyping')
for n in 'Bool Complex Float Inexact Int Integer Num Shaped UInt'.split(): setattr(j,n,_A)
g=types.ModuleType('typeguard');g.typechecked=lambda f:f
sys.modules['jaxtyping'],sys.modules['typeguard']=j,g          # chỉ dùng để ghi kiểu dữ liệu
sys.path.insert(0,str(H/'tools/triposg-py'))
import torch,trimesh
from PIL import Image
from skimage import measure
a=argparse.ArgumentParser();a.add_argument('anh');a.add_argument('ra');a.add_argument('--steps',type=int,default=25);a.add_argument('--cfg',type=float,default=7.)
a.add_argument('--seed',type=int,default=42);a.add_argument('--depth',type=int,default=9);a.add_argument('--tokens',type=int,default=2048);a.add_argument('--only-decode',action='store_true');o=a.parse_args()
torch.set_num_threads(int(os.environ.get('LUONG',min(8,os.cpu_count() or 4))));torch.set_grad_enabled(False);W=H/'models/triposg';t0=time.time();log=lambda *x:print(f'[{time.time()-t0:.0f}s]',*x,flush=True)
from triposg.models.autoencoders import TripoSGVAEModel
if not o.only_decode:
    from triposg.models.transformers import TripoSGDiTModel
    from triposg.schedulers import RectifiedFlowScheduler
    from transformers import BitImageProcessor,Dinov2Model
    im=Image.open(o.anh).convert('RGBA');al=np.array(im)[...,3];y,x=np.where(al>8);im=im.crop((x.min(),y.min(),x.max()+1,y.max()+1))
    s=int(max(im.size)*1.2);b=Image.new('RGB',(s,s),(255,255,255));b.paste(im,((s-im.width)//2,(s-im.height)//2),im);b.save(o.ra+'-vao.png')
    fe=BitImageProcessor.from_pretrained(W/'feature_extractor_dinov2');en=Dinov2Model.from_pretrained(W/'image_encoder_dinov2',torch_dtype=torch.float32).eval()
    e=en(fe(b,return_tensors='pt').pixel_values).last_hidden_state;del en;log('ảnh đã đọc',tuple(e.shape))
    tr=TripoSGDiTModel.from_pretrained(W/'transformer',torch_dtype=torch.float32).eval();sc=RectifiedFlowScheduler.from_pretrained(W/'scheduler');sc.set_timesteps(o.steps)
    E=torch.cat([torch.zeros_like(e),e]);z=torch.randn((1,o.tokens,64),generator=torch.Generator().manual_seed(o.seed));log('đã nạp bộ dựng')
    for i,t in enumerate(sc.timesteps):
        n=tr(torch.cat([z,z]),t.expand(2),encoder_hidden_states=E,return_dict=False)[0];u,c=n.chunk(2);z=sc.step(u+o.cfg*(c-u),t,z,return_dict=False)[0];log(f'bước {i+1}/{o.steps}')
    np.save(o.ra+'.npy',z.numpy());del tr
z=torch.from_numpy(np.load(o.ra+'.npy'));v=TripoSGVAEModel.from_pretrained(W/'vae',torch_dtype=torch.float32).eval()
h=v.post_quant(z)
for k in v.decoder.blocks[:-1]:h=k(h)
log('giải mã khối');B=1.005
def hoi(p):
    r=np.empty(len(p),np.float32)
    for i in range(0,len(p),12000):
        q=torch.from_numpy(p[i:i+12000]).float()[None];r[i:i+12000]=v.decoder(z,v.embedder(q),h)[0][0,:,0].numpy()
    return r
# lưới thô rồi chỉ chia nhỏ ô sát mặt; điểm ở góc lưới, n ô có n+1 điểm
from scipy import ndimage as nd
n=128;l=np.linspace(-B,B,n+1,dtype=np.float32);G=hoi(np.stack(np.meshgrid(l,l,l,indexing='ij'),-1).reshape(-1,3)).reshape(n+1,n+1,n+1);log('lưới',n,'min max',G.min(),G.max())
while n<2**o.depth:
    m=nd.binary_dilation((nd.maximum_filter(G,3)>0)&(nd.minimum_filter(G,3)<0)|(np.abs(np.tanh(G/2))<.95),iterations=1)
    n*=2;N=np.empty((n+1,)*3,np.float32);N[::2,::2,::2]=G
    N[1::2,::2,::2]=(G[1:]+G[:-1])/2;N[:,1::2,::2]=(N[:,2::2,::2]+N[:,:-2:2,::2])/2;N[:,:,1::2]=(N[:,:,2::2]+N[:,:,:-2:2])/2
    M=np.zeros(N.shape,bool);M[::2,::2,::2]=m;M=nd.binary_dilation(M,np.ones((3,3,3)));M[::2,::2,::2]=False;I=np.argwhere(M);l=np.linspace(-B,B,n+1,dtype=np.float32);N[tuple(I.T)]=hoi(l[I]);G=N;log('lưới',n,'hỏi thêm',len(I))
V,F,_,_=measure.marching_cubes(G,0);V=V/n*2*B-B;m=trimesh.Trimesh(V,F[:,::-1],process=False)
if m.volume<0:m.invert()
m.export(o.ra+'.glb');log('XONG đỉnh',len(V),'mặt',len(F),'khung',m.bounds.round(3).tolist())
