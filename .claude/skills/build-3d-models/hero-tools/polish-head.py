"""Làm nét đầu, mũ của một nhân vật từ chính tệp trong game (không cần tranh gốc). Chạy bằng venv, đứng trong thư mục làm việc.
 polish-head.py mo ID VAO.json [cạnh mm]      -> ID/luoi.npz, ID/mau.png: bo tròn đầu mũ, chia lại ảnh màu cho đầu nhiều chỗ hơn
 polish-head.py nhin ID GOC[,GOC]             -> ID/vao-GOC.png   (GOC: d0 d50 d-50 d180 là đầu nhìn từ góc đó; t0 t180 thân trên; c0 c180 chân)
 polish-head.py dan ID GOC=TRANH ...          -> ID/mau.png từ ID/nen.png, tranh đứng trước được ưu tiên
 polish-head.py sua ID                        -> chấm vệt nhỏ theo ID/sua.json: {GOC: [[đa giác trên ảnh nhin], sắc độ thấp nhất, 0, hoặc [x,y] lấy mẫu màu da]}: lấp bằng màu quanh đó hoặc màu mẫu
 polish-head.py goi ID VAO.json RA.json       -> đóng lại thành tệp nhân vật
ID/sang.txt: số mũ làm sáng tranh (0.85 sáng hơn, 1 giữ nguyên). ID/huong.txt: góc mặt đang nhìn trong dáng gốc (độ), mặc định 0."""
import sys,os,json,base64,io,numpy as np,cv2
from PIL import Image,ImageFilter
from scipy import ndimage as nd
N,S=3072,1024
ar=lambda t,s,n:np.frombuffer(base64.b64decode(s),t).reshape(-1,n);b64=lambda x:base64.b64encode(np.ascontiguousarray(x).tobytes()).decode()
lan=lambda C,m:C[tuple(nd.distance_transform_edt(~m,return_distances=False,return_indices=True))]
def han(P):_,r=np.unique(np.round(P,5),axis=0,return_inverse=True);return r.ravel()
def phap(P,G):
    fn=np.cross(P[G[:,1]]-P[G[:,0]],P[G[:,2]]-P[G[:,0]]);n=np.zeros((len(P),3))
    for i in range(3):np.add.at(n,G[:,i],fn)
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def quet(q,F,W,H,fs=None):
    I=np.full((H,W),-1,np.int32);D=np.full((H,W),-9.,np.float32);C=np.zeros((H,W,3),np.float32)
    for i in (range(len(F)) if fs is None else fs):
        a,b,c=q[F[i]];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)[:2]).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)[:2]).astype(int)+1;x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,W),min(y1,H)
        d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if x1<=x0 or y1<=y0 or abs(d)<1e-9:continue
        X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1));u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;z=a[2]*(1-u-v)+b[2]*u+c[2]*v
        o=(u>-.01)&(v>-.01)&(u+v<1.01)&(z>D[y0:y1,x0:x1]);D[y0:y1,x0:x1][o]=z[o];I[y0:y1,x0:x1][o]=i;C[y0:y1,x0:x1][o]=np.stack([1-u-v,u,v],-1)[o]
    return I,C,D
def lay(I,x,y,kieu=cv2.INTER_LINEAR):
    n=len(x);e=-n%1024;f=lambda a:np.r_[a,np.zeros(e)].reshape(-1,1024).astype(np.float32);r=cv2.remap(I,f(x),f(y),kieu,borderMode=cv2.BORDER_REPLICATE);return r.reshape(-1,I.shape[2] if I.ndim>2 else 1)[:n].astype(float)
def chia(A,F,mu,dai):                                                    # chia cạnh dài hơn dai ở các mặt mu; đỉnh mới nằm trên mặt cong (PN)
    for _ in range(2):
        X=A['X'];r=han(X);E=np.stack([F,np.roll(F,-1,1)],-1);a=np.sort(r[E],-1);key=a[...,0]*(r.max()+1)+a[...,1];L=np.linalg.norm(X[E[...,0]]-X[E[...,1]],axis=-1);cs=np.isin(key,np.unique(key[mu][L[mu]>dai]))
        if not cs.any():break
        es=np.sort(E[cs],-1);eu,ix=np.unique(es,axis=0,return_inverse=True);M=np.full(E.shape[:2],-1);M[cs]=len(X)+ix.ravel();i,j=eu.T;d=X[j]-X[i];n=A['N'];h=lambda k:(d*n[k]).sum(1,keepdims=True)*n[k]
        lech=(h(j)-h(i))/8;l=np.linalg.norm(lech,axis=1,keepdims=True);lech*=np.minimum(1,.12*np.linalg.norm(d,axis=1,keepdims=True)/(l+1e-9))
        A={k:np.r_[v,v[eu].mean(1)] for k,v in A.items()};A['X'][len(X):]+=lech;A['N']/=np.linalg.norm(A['N'],axis=1,keepdims=True)+1e-9;Fm,mm=[],[]
        for f,m,t in zip(F,M,mu):
            s=(m>=0).sum()
            if s==0:q=[f]
            elif s==3:q=[(f[0],m[0],m[2]),(m[0],f[1],m[1]),(m[2],m[1],f[2]),tuple(m)]
            elif s==1:k=int(np.argmax(m>=0));a_,b_,c_=np.roll(f,-k);q=[(a_,m[k],c_),(m[k],b_,c_)]
            else:k=int(np.argmin(m>=0));a_,b_,c_=np.roll(f,-k);m1,m2=m[(k+1)%3],m[(k+2)%3];q=[(m2,m1,c_),(a_,b_,m1),(a_,m1,m2)]
            Fm+=q;mm+=[t]*len(q)
        F=np.array(Fm).astype(int);mu=np.array(mm)
    return A,F,mu
def may(ID,g):
    z=np.load(f'{ID}/luoi.npz');X=z['X'];T=dict(d=(.0,.50),t=(1.18,.95),c=(.45,1.0));k=g[0];o=float(open(f'{ID}/huong.txt').read()) if k=='d' and os.path.exists(f'{ID}/huong.txt') else 0
    a=np.radians(float(g[1:])+o);y,cao=T[k];c=np.array([0,y,0.])
    if k=='d':y0,y1=z['kh'];cao=max(y1-y0,.42)*1.12;c=np.array([z['co'][0],(y0+y1)/2,z['co'][2]])
    m=S/cao;r=np.array([np.cos(a),0,-np.sin(a)]);n=np.array([np.sin(a),0,np.cos(a)]);return (lambda O:np.c_[S/2+(O-c)@r*m,S/2-(O[:,1]-c[1])*m,(O-c)@n]),n
def nhin(ID,g,M):
    z=np.load(f'{ID}/luoi.npz');X,F,U=z['X'],z['F'],z['U'];cam,_=may(ID,g);I,C,D=quet(cam(X),F,S,S);k=I>=0;uv=np.einsum('nk,nkj->nj',C[k],U[F[I[k]]]);o=np.full((S,S,3),(150,146,143),np.uint8);o[k]=lay(M,uv[:,0]*N-.5,(1-uv[:,1])*N-.5).clip(0,255);return o,k
def main():
    v,ID=sys.argv[1:3];os.makedirs(ID,exist_ok=True)
    if v=='mo':
        import xatlas
        D=json.load(open(sys.argv[3]));dai=float(sys.argv[4] if len(sys.argv)>4 else 14)/1000;X=ar(np.int16,D['p'],3)/16000;F=ar(np.uint16,D['i'],3).astype(int);J=ar(np.uint8,D['j'],4);w=ar(np.uint8,D['w'],4)/255;W=np.zeros((len(X),len(D['heads'])))
        for k in range(4):np.add.at(W,(np.arange(len(X)),J[:,k]),w[:,k])
        A=dict(X=X,N=ar(np.int8,D['n'],3)/127.,U=ar(np.uint16,D['u'],2)/65535,W=W);co=np.array(D['heads'][3]);dau=(X[F][:,:,1].mean(1)>co[1]-.14)&(np.abs(X[F][:,:,0].mean(1)-co[0])<.32)&(W[F][:,:,[2,3]].sum(2).mean(1)>.5)
        n0=len(F);A,F,dau=chia(A,F,dau,dai);y_=A['X'][F[dau&(A['X'][F][:,:,1].mean(1)>co[1]-.045)]][:,:,1];kh=np.array([y_.min(),y_.max()]);print(ID,'mặt',n0,'->',len(F),'đầu',dau.sum())
        at=xatlas.Atlas();phan=[]
        for m,k in((dau,2.0),(~dau,1.)):
            f=F[m];u,i=np.unique(f,return_inverse=True);P,G,n=A['X'][u],i.reshape(-1,3),A['N'][u];R=han(P)          # hàn đường nối cũ để mảnh mới to hơn
            q,ix=np.unique(R,return_index=True);G2=R[G];G2=np.searchsorted(q,G2);at.add_mesh((P[ix]*k).astype(np.float32),G2.astype(np.uint32),n[ix].astype(np.float32));phan.append((f,G2))
        c=xatlas.ChartOptions();c.max_iterations=2;c.normal_seam_weight=1.;p=xatlas.PackOptions();p.resolution=1536;p.padding=3;p.bilinear=True;at.generate(c,p);print('ảnh màu',at.width,at.height,'số ảnh',at.atlas_count,'kín',at.utilization)
        # mỗi góc tam giác: đỉnh cũ (màu cũ, xương) + chỗ mới trên ảnh
        goc,Uv=[],[]
        for t,(f,G2) in enumerate(phan):
            vm,ind,uvs=at[t];assert (vm[ind]==G2).all();goc.append(f);Uv.append(np.asarray(uvs)[ind])
        f=np.concatenate(goc);uv=np.concatenate(Uv);uv[...,1]=1-uv[...,1];da=np.r_[np.ones(len(goc[0]),bool),np.zeros(len(goc[1]),bool)]
        Mc=np.array(Image.open(io.BytesIO(base64.b64decode(D['img'].split(',')[1]))).convert('RGB'))[...,::-1].copy();H0=Mc.shape[0];Uc=A['U'][f]
        q=np.c_[uv[...,0].ravel()*N-.5,(1-uv[...,1].ravel())*N-.5,np.zeros(uv.size//2)];G=np.arange(len(f)*3).reshape(-1,3);I,C,_=quet(q,G,N,N);k=I>=0
        # chiều đứng của ảnh cũ: flipY
        x=np.einsum('nk,nkj->nj',C[k],Uc[I[k]]);y,xx=np.nonzero(k);B=np.zeros((N,N,3),np.uint8);B[k]=lay(Mc,x[:,0]*H0-.5,(1-x[:,1])*H0-.5,cv2.INTER_CUBIC).clip(0,255);B=lan(B,k);cv2.imwrite(f'{ID}/nen.png',B);cv2.imwrite(f'{ID}/mau.png',B)
        a=np.c_[f.reshape(-1),np.round(uv.reshape(-1,2)*65535).astype(int)];u,i0,i=np.unique(a,axis=0,return_index=True,return_inverse=True);i=i.ravel();o=u[:,0];F2=i.reshape(-1,3);X2=A['X'][o];N2=phap_han(X2,F2,A['N'][o],da)
        np.savez(f'{ID}/luoi.npz',X=X2,F=F2,U=u[:,1:]/65535,N=N2,W=A['W'][o],dau=da,co=co,kh=kh);print('đỉnh',len(X2));assert len(X2)<65536
    if v=='nhin':
        M=cv2.imread(sys.argv[4] if len(sys.argv)>4 else f'{ID}/mau.png')
        for g in sys.argv[3].split(','):cv2.imwrite(f'{ID}/vao-{g}.png',nhin(ID,g,M)[0])
    if v=='dan':
        z=np.load(f'{ID}/luoi.npz');X,F,U,Nd=z['X'],z['F'],z['U'],z['N'];M=cv2.imread(f'{ID}/nen.png').astype(float);I,C,_=quet(np.c_[U[:,0]*N-.5,(1-U[:,1])*N-.5,np.zeros(len(U))],F,N,N);kk=I>=0;chi=np.zeros(len(F),bool)
        chi[:]=1;dau_=all(a[0]=='d' for a in sys.argv[3:]);co=z['co']
        dc=kk.copy();dc[kk]=chi[I[kk]];i=I[dc];c=C[dc];P=np.einsum('nk,nkj->nj',c,X[F[i]]);n=np.einsum('nk,nkj->nj',c,Nd[F[i]]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;tong=np.zeros(len(P));mau=np.zeros((len(P),3));cu=M[dc]
        for a in sys.argv[3:]:
            g,f=a.split('=');A=cv2.resize(cv2.imread(f),(S,S),interpolation=cv2.INTER_CUBIC);cam,h=may(ID,g);gm=float(open(f'{ID}/sang.txt').read()) if os.path.exists(f'{ID}/sang.txt') else 1.;D=quet(cam(X),F,S,S)[2];k=D>-8;hv=cv2.cvtColor(A,cv2.COLOR_BGR2HSV);nen=(hv[...,1]<45)&(np.abs(A.astype(int)-np.median(A[:30].reshape(-1,3),0)).max(2)<24);l,_=nd.label(nen);nen=np.isin(l,np.setdiff1d(np.unique(np.r_[l[0],l[:600,0],l[:600,-1]]),[0]))
            t=cv2.erode((k&~nen).astype(np.uint8),np.ones((9,9)))>0;R=lan(A,t);xa=nd.distance_transform_edt(t);gan=nd.distance_transform_edt(~((nd.maximum_filter(D,7)-D)>.02));R=(255*(R/255.)**gm).astype(np.float32);q=cam(P)
            ix=np.clip(np.round(q[:,:2]).astype(int),0,S-1);ix=(ix[:,1],ix[:,0]);w=np.clip((n@h-.18)/.45,0,1)**2*(q[:,2]>nd.maximum_filter(D,3)[ix]-.012)*np.clip(xa[ix]/8+.05,0,1)*np.clip(gan[ix]/5,.03,1)*(q[:,1]>1)*(q[:,1]<S-2)*np.clip((S-q[:,1])/60,0,1)
            
            if g[0]=='d':w=w*np.clip((P[:,1]-co[1]+.17)/.05,0,1)          # mờ dần ở cổ
            w=np.minimum(w,1-tong);mau+=lay(R,q[:,0],q[:,1],cv2.INTER_CUBIC)*w[:,None];tong+=w;print(ID,g,'phủ',round(tong.mean(),2))
        a=np.clip(tong/.25,0,1)[:,None];M[dc]=mau/np.maximum(tong,1e-6)[:,None]*a+cu*(1-a);cv2.imwrite(f'{ID}/mau.png',lan(M,kk).clip(0,255).astype(np.uint8))
    if v=='sua':
        z=np.load(f'{ID}/luoi.npz');X,F,U,Nd=z['X'],z['F'],z['U'],z['N'];M=cv2.imread(f'{ID}/mau.png');I,C,_=quet(np.c_[U[:,0]*N-.5,(1-U[:,1])*N-.5,np.zeros(len(U))],F,N,N);kk=I>=0;P=np.einsum('nk,nkj->nj',C[kk],X[F[I[kk]]]);n=np.einsum('nk,nkj->nj',C[kk],Nd[F[I[kk]]])
        for g,ds in json.load(open(f'{ID}/sua.json')).items():
            o,k=nhin(ID,g,M);h=cv2.cvtColor(o,cv2.COLOR_BGR2HSV);m=np.zeros((S,S),np.uint8)
            mau_=[]
            for p,sac in ds:
                if isinstance(sac,list):x_,y_=sac;c=np.median(o[y_-25:y_+25,x_-25:x_+25].reshape(-1,3),0);t=np.zeros((S,S),np.float32);cv2.fillPoly(t,[np.array(p,np.int32)],1.);mau_.append((cv2.GaussianBlur(t,(0,0),9)[...,None],c));continue
                t=np.zeros((S,S),np.uint8);cv2.fillPoly(t,[np.array(p,np.int32)],1);m|=t&((h[...,0]>=sac)&(h[...,0]<90)&(h[...,1]>70)).astype(np.uint8) if sac else t
            m=cv2.dilate(m,np.ones((11,11)))&k.astype(np.uint8);r=cv2.GaussianBlur(cv2.inpaint(lan(o,k),m,15,cv2.INPAINT_TELEA),(0,0),4);a=cv2.GaussianBlur(m.astype(np.float32),(0,0),4)
            for b,c in mau_:r=(r*a[...,None]+lan(o,k)*(1-a[...,None]))*(1-b)+c*.96*b;a=np.maximum(a,cv2.dilate(b[...,0],np.ones((25,25))).clip(0,1))
            r=r.astype(np.float32);cam,hg=may(ID,g);q=cam(P);D=nd.maximum_filter(quet(cam(X),F,S,S)[2],3);ix=np.clip(np.round(q[:,:2]).astype(int),0,S-1)
            w=(lay(a,q[:,0],q[:,1])[:,0]*(q[:,2]>D[ix[:,1],ix[:,0]]-.012)*np.clip((n@hg-.05)/.15,0,1))[:,None];M[kk]=(M[kk]*(1-w)+lay(r,q[:,0],q[:,1])*w).clip(0,255);print(ID,g,'chấm',int((w>.5).sum()))
        cv2.imwrite(f'{ID}/mau.png',lan(M,kk))
    if v=='goi':
        D=json.load(open(sys.argv[3]));z=np.load(f'{ID}/luoi.npz');W=z['W'];J=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,J,1);w/=w.sum(1,keepdims=True);w8=np.floor(w*255+1e-6).astype(int);w8[:,0]+=255-w8.sum(1);f=io.BytesIO()
        Image.open(f'{ID}/mau.png').convert('RGB').resize((1536,1536),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,40,2)).save(f,'WEBP',quality=84,method=6)
        D.update(nv=len(W),p=b64(np.round(z['X']*16000).astype(np.int16)),n=b64(np.round(z['N']*127).astype(np.int8)),u=b64(np.round(z['U']*65535).astype(np.uint16)),j=b64(J.astype(np.uint8)),w=b64(w8.astype(np.uint8)),i=b64(z['F'].astype(np.uint16)),img='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode())
        json.dump(D,open(sys.argv[4],'w'),separators=(',',':'));print(ID,'ảnh',len(f.getvalue())//1024,'KB, tệp',os.path.getsize(sys.argv[4])//1024,'KB, cũ',os.path.getsize(sys.argv[3])//1024)
def phap_han(X,F,cu,dau):                                                # pháp tuyến mượt cho đầu, phần khác giữ như cũ
    r=han(X);P=np.zeros((r.max()+1,3));P[r]=X;n=phap(P,r[F])[r];t=np.zeros(r.max()+1,bool);t[r[F[dau]]]=1;b=np.zeros(r.max()+1,bool);b[r[F[~dau]]]=1;t=(t&~b)[r];return np.where(t[:,None],n,cu)
if __name__=='__main__':main()
