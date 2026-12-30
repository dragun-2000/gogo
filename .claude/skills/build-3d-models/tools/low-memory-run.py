"""Chạy một tệp python với trọng số đọc thẳng từ ổ đĩa (chỉ đọc), không tốn bộ nhớ cam kết. low-memory-run.py TEP.py [tham số...]"""
import sys,json,struct,runpy,types,importlib.util,warnings,numpy as np
warnings.filterwarnings('ignore')
import torch,safetensors,safetensors.torch as st
KD={'F16':np.float16,'F32':np.float32,'I64':np.int64,'I32':np.int32,'U8':np.uint8,'BOOL':np.bool_}
def mo(f,device=None,**k):
    with open(f,'rb') as h:n=struct.unpack('<Q',h.read(8))[0];H=json.loads(h.read(n))
    M=np.memmap(f,np.uint8,'r');meta=H.pop('__metadata__',{});R={}
    for t,v in H.items():
        a,b=v['data_offsets'];R[t]=torch.from_numpy(np.frombuffer(M,KD[v['dtype']],(b-a)//KD[v['dtype']]().nbytes,8+n+a).reshape(v['shape']))
    R_=R;mo.meta=meta;return R_
st.load_file=mo
import diffusers.models.model_loading_utils as ml
goc=ml.load_state_dict
def lsd(f,*a,**k): return mo(str(f)) if str(f).endswith('.safetensors') else goc(f,*a,**k)
ml.load_state_dict=lsd
for m in ('diffusers.models.modeling_utils','diffusers.loaders.single_file_utils'):
    q=__import__(m,fromlist=['x'])
    if hasattr(q,'load_state_dict'):q.load_state_dict=lsd
# nới rộng từng lớp lúc tính rồi trả về đúng bản trên đĩa, không chép lại
from diffusers.models.modeling_utils import ModelMixin
def nho(self,storage_dtype=None,compute_dtype=None,**k):
    for m in self.modules():
        if list(m.children()) or not list(m.parameters(recurse=False)):continue
        def tr(m,a):
            m._g={n:p.data for n,p in m._parameters.items() if p is not None}
            for n,p in m._parameters.items():
                if p is not None:p.data=p.data.to(compute_dtype)
            return tuple(x.to(compute_dtype) if torch.is_tensor(x) and x.dtype==torch.float16 else x for x in a)
        def sau(m,a,o):
            for n,d in m._g.items():m._parameters[n].data=d
        m.register_forward_pre_hook(tr);m.register_forward_hook(sau);m._nho=1
ModelMixin.enable_layerwise_casting=nho
f=sys.argv[1];sys.argv=sys.argv[1:];runpy.run_path(f,run_name='__main__')
