"""Thêm món rời vào tệp anh hùng: loose-parts.py HERO.json KHUNG.json CAU_HINH.json
vu_khi: cắt từ ảnh mẫu theo trục [chuôi, mũi], thành lưỡi có gân giữa, gắn vào một xương.
ao_choang: tấm vải; game tự tính vải bay (hero-extras.js)."""
import sys,json,base64,io,numpy as np,cv2
from PIL import Image,ImageFilter
hj,kj,cj=sys.argv[1:4];D=json.load(open(hj));K=json.load(open(kj));C=json.load(open(cj,encoding='utf8'));pm=K['k']/K['s']
ar=lambda t,s,n:np.frombuffer(base64.b64decode(s),t).reshape(-1,n);b64=lambda x:base64.b64encode(x.tobytes()).decode()
P=ar(np.int16,D['p'],3)/16000;Jn=ar(np.uint8,D['j'],4);We=ar(np.uint8,D['w'],4)/255.;hd=np.array(D['heads'])
B=json.load(open(__import__('os').environ['GOC']+'/game/src/models/heroes/motions.json'))['bones'];print(B)
def anh(im,q=88):f=io.BytesIO();im.save(f,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
nz=lambda v:v/np.linalg.norm(v)
def hoc():                                                            # màu, nối đỉnh trùng, cạnh
    im0=np.array(Image.open(io.BytesIO(base64.b64decode(D['img'].split(',')[1]))).convert('RGB'));uv=ar(np.uint16,D['u'],2)/65535;H0,W0=im0.shape[:2]
    Fi=ar(np.uint16,D['i'],3).astype(int);_,r=np.unique(np.round(P,4),axis=0,return_inverse=True);r=r.ravel();f=r[Fi];E=np.r_[f[:,:2],f[:,1:],f[:,::2]];return im0[((1-uv[:,1])*(H0-1)).astype(int),(uv[:,0]*(W0-1)).astype(int)].astype(int),r,E
def lan_mem(m,r,E,k,ng=.5):                                             # làm mượt một vùng chọn theo láng giềng
    n=r.max()+1;x=np.zeros(n);np.maximum.at(x,r,m.astype(float));dg=np.bincount(E.ravel(),minlength=n).clip(1)
    for _ in range(k):y=np.bincount(E[:,0],x[E[:,1]],n)+np.bincount(E[:,1],x[E[:,0]],n);x=(x+y/dg)/2
    return x[r]>ng
mm=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1));ix=B.index
def dat(m,js,ws):                                                      # đặt lại 4 xương cho các đỉnh
    J=ar(np.uint8,D['j'],4).copy();W=ar(np.uint8,D['w'],4).copy();w=np.stack(ws,1);w/=w.sum(1,keepdims=True);q=np.round(w*255).astype(int);q[np.arange(len(q)),q.argmax(1)]+=255-q.sum(1);J[m]=np.stack(js,1)[m];W[m]=q[m].astype(np.uint8);D['j'],D['w']=b64(J),b64(W)
def tra_dang(m,c,hp,r):                                                # vải lấy lại dáng của khối gốc (lúc khép chân nó bị kéo theo bàn chân)
    global P
    import trimesh,os;from scipy.spatial import cKDTree
    g=trimesh.load(os.path.join(os.path.dirname(kj),'model.glb'),process=False);g=g.to_geometry() if hasattr(g,'to_geometry') else g;V=np.asarray(g.vertices);uv=np.asarray(g.visual.uv);u=ar(np.uint16,D['u'],2)/65535
    tot=min(((cKDTree(q).query(u)) for q in(uv,np.c_[uv[:,0],1-uv[:,1]])),key=lambda x:np.median(x[0]));O=V[tot[1]];print('khớp uv lệch',float(np.percentile(tot[0],99)))
    k=(np.isin(Jn[:,0],[ix('Hips'),ix('Spine')]))&(np.abs(P[:,1]-hp[1]-.12)<.16)&~m;best=None
    for S in(np.eye(3),np.array([[1,0,0],[0,0,1],[0,-1,0.]])):
        A=O[k]@S.T;Bq=P[k];a0,b0=A.mean(0),Bq.mean(0);U,sg,Vt=np.linalg.svd((A-a0).T@(Bq-b0));d=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]);R=Vt.T@d@U.T;sc=(sg*np.diag(d)).sum()/((A-a0)**2).sum();e=np.abs((A-a0)@R.T*sc+b0-Bq).mean()
        if best is None or e<best[0]:best=(e,(O@S.T-a0)@R.T*sc+b0,sc)
    print('khớp hông lệch',round(best[0],4),'tỉ lệ',round(best[2],3));Z=best[1];h=np.clip((hp[1]-P[:,1])/.25,0,1);w=mm(h)*m;Q=P+(Z-P)*w[:,None]
    t=np.clip((hp[1]-Q[:,1])/hp[1],0,1);co=c.get('bop',.8);Q[:,0]=np.where(m,hp[0]+(Q[:,0]-hp[0])*(1-(1-co)*t),Q[:,0]);Q[:,1]=np.where(m,np.maximum(Q[:,1],.02),Q[:,1])
    Fi=ar(np.uint16,D['i'],3).astype(int);dai=lambda A:np.stack([np.linalg.norm(A[Fi[:,i]]-A[Fi[:,(i+1)%3]],axis=1) for i in range(3)]).max(0);lech=m[Fi].any(1)&~m[Fi].all(1);bo=lech&(P[Fi][:,:,1].max(1)<hp[1]*.7)&(dai(Q)>.06)&(dai(Q)>1.6*dai(Z));Fi=Fi[~bo];D['i']=b64(Fi.astype(np.uint16));print('cắt',int(bo.sum()),'mặt dính giữa chân và váy')
    f=r[Fi];X=np.zeros((r.max()+1,3));X[r]=Q;fn=np.cross(X[f[:,1]]-X[f[:,0]],X[f[:,2]]-X[f[:,0]]);nn=np.zeros_like(X)
    for i in range(3):np.add.at(nn,f[:,i],fn)
    nn/=np.linalg.norm(nn,axis=1,keepdims=True).clip(1e-9);N0=ar(np.int8,D['n'],3).copy();N0[m]=np.round(nn[r][m]*127).astype(np.int8);D['n']=b64(N0);D['p']=b64(np.round(Q*16000).clip(-32767,32767).astype(np.int16));P=Q
if 'toc_xuong' in C:                                                   # tóc dài theo đầu và lưng, không theo tay
    c=C['toc_xuong'];cl,r,E=hoc();m=(cl.max(1)<c.get('toi',75))&(P[:,1]>c['y0'])&(P[:,2]<np.where(P[:,1]>hd[ix('Head')][1],9,c['z']));m=lan_mem(m,r,E,3,.45)&(P[:,2]<c['z']+.05);t=mm((P[:,1]-hd[ix('Neck')][1]+.1)/.2);o=np.ones(len(P),int)
    dat(m,[ix('Spine')*o,ix('Neck')*o,ix('Head')*o,ix('Hips')*o],[(1-t)*.999+.001,.3*t*(1-t)*4,t,0*t]);print('tóc theo lưng',m.sum())
    J0=ar(np.uint8,D['j'],4)[:,0];tay=np.isin(J0,[ix(a+b) for a in('Left','Right') for b in('Arm','ForeArm','Hand')])&~m
    Fi=ar(np.uint16,D['i'],3).astype(int);Pg=P[Fi];giua=(m[Fi].any(1)&tay[Fi].any(1)&(Pg[:,:,2].max(1)<-.05)&(Pg[:,:,1].max(1)<hd[ix('LeftArm')][1]-.06));Fi=Fi[~giua];print('cắt',int(giua.sum()),'mặt dính tóc với tay')
    xa=np.full(len(P),9.)                                                # mảnh tóc bị gán nhầm cho tay: xa trục tay thì trả về lưng
    for sd in('Left','Right'):
        q=[hd[ix(sd+x)] for x in('Arm','ForeArm','Hand')];q.append(q[2]+(q[2]-q[1])*.8)
        for a0,b0 in zip(q,q[1:]):t_=np.clip(((P-a0)@(b0-a0))/((b0-a0)@(b0-a0)),0,1);xa=np.minimum(xa,np.linalg.norm(P-a0-t_[:,None]*(b0-a0),axis=1))
    k=tay&(xa>c.get('xa',.085))&(P[:,1]<hd[ix('LeftArm')][1]-.1)&(P[:,2]<-.07);print('mảnh tay xa trục',int(k.sum()));Fi=Fi[~k[Fi].any(1)];D['i']=b64(Fi.astype(np.uint16))
if 'vay' in C or 'ao_dai' in C:                                                         # váy dài: treo ở hông, đùi đẩy nhẹ, không dính bàn chân
    c=C.get('vay') or C['ao_dai'];cl,r,E=hoc();hp=hd[ix('Hips')];NN=ar(np.int8,D['n'],3)/127;d=np.full(len(P),9.)
    for sd in('Left','Right'):
        q=[hd[ix(sd+x)] for x in('UpLeg','Leg','Foot')];q.append(q[2]+[0,-q[2][1]+.03,.14])
        for a0,b0,rr in zip(q,q[1:],c.get('r',[.09,.056,.046])):t=np.clip(((P-a0)@(b0-a0))/((b0-a0)@(b0-a0)),0,1);v_=P-a0-t[:,None]*(b0-a0);l_=np.linalg.norm(v_,axis=1);ra=(v_*NN).sum(1)/l_.clip(1e-6);d=np.minimum(d,np.where((ra>.15)|(l_<.4*rr),l_/rr,9.))  # mặt quay vào chân là lớp lót
    tay_=np.isin(ar(np.uint8,D['j'],4)[:,0],[ix(a+b) for a in('Left','Right') for b in('Arm','ForeArm','Hand')]);m=(P[:,1]<hp[1]-.02)&(d>1)&~tay_;m=lan_mem(m,r,E,3)&(P[:,1]<hp[1]-.02)&~tay_&(P[:,1]>c.get('gau',-1))
    t=(hp[1]-P[:,1])/hp[1];ph=mm(P[:,0]/.36+.5);dui=c.get('dui',.68)*mm(t/.35)*(1-c.get('tre',.62)*mm((t-.45)/.5));cang=c.get('cang',.22)*mm((t-.45)/.5);sau=mm((hp[2]-.02-P[:,2])/.14);cang=np.clip(cang+c.get('sau',.45)*sau*mm((t-.35)/.4),0,.8);dui=np.clip(dui+.2*sau*mm((t-.3)/.4),0,.85);o=np.ones(len(P),int);tr=ph>.5
    dat(m,[ix('Hips')*o,ix('LeftUpLeg')*o,ix('RightUpLeg')*o,np.where(tr,ix('LeftLeg'),ix('RightLeg'))],[1-dui+.001,dui*ph*(1-cang),dui*(1-ph)*(1-cang),dui*cang*np.abs(ph-.5)*2]);print('váy',m.sum(),'đỉnh');tra_dang(m,c,hp,r)
if 'khien' in C:                                                       # khiên cắt riêng, dính cứng vào cẳng tay
    import trimesh,os;from scipy.spatial import cKDTree
    c=C['khien'];n_=os.path.dirname(kj);g=trimesh.load(n_+'/model.glb',process=False,force='mesh');V=np.asarray(g.vertices);uv=np.asarray(g.visual.uv);u=ar(np.uint16,D['u'],2)/65535;q=np.load(n_+'/khien.npz')
    e,o,lat=min(((*cKDTree(x).query(u),l) for l,x in((0,uv),(1,np.c_[uv[:,0],1-uv[:,1]]))),key=lambda x:np.median(x[0]));bi=ix(c.get('xuong','LeftForeArm'));k=(Jn[:,0]==bi)&(We[:,0]>c.get("tin",.7))&(e<2e-4);A=V[o[k]];Bq=P[k];a0,b0=A.mean(0),Bq.mean(0);U,sg,Vt=np.linalg.svd((A-a0).T@(Bq-b0));d=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]);R=Vt.T@d@U.T;sc=(sg*np.diag(d)).sum()/((A-a0)**2).sum();print('khiên: điểm khớp',int(k.sum()),'lệch',round(float(np.abs((A-a0)@R.T*sc+b0-Bq).mean()),4),'tỉ lệ',round(float(sc),3))
    X=(q['V']-a0)@R.T*sc+b0+np.array(c.get('lech',[0,0,0]));N=q['N']@R.T;t=q['uv'].copy();t[:,1]=1-t[:,1] if lat else t[:,1];m0=len(P);z=lambda *w:np.tile(np.uint8(w),(len(X),1))
    for key,x in(('p',np.round(X*16000).clip(-32767,32767).astype(np.int16)),('n',np.round(N*127).astype(np.int8)),('u',np.round(t.clip(0,1)*65535).astype(np.uint16)),('j',z(bi,0,0,0)),('w',z(255,0,0,0)),('i',(q['F']+m0).astype(np.uint16))):D[key]=base64.b64encode(base64.b64decode(D[key])+x.tobytes()).decode()
    D['nv']=m0+len(X);assert D['nv']<65536;P=ar(np.int16,D['p'],3)/16000;Jn=ar(np.uint8,D['j'],4);We=ar(np.uint8,D['w'],4)/255.
if 'vu_khi' in C:
    c=C['vu_khi'];A=np.array(Image.open(c['anh']).convert('RGBA'));a,b=np.array(c['truc'],float);L=np.linalg.norm(b-a);d=(b-a)/L;n=np.array([-d[1],d[0]]);h=c['nua'];S=3;w,ht=int(L*S),int(2*h*S)
    if 'hinh' in c:I=np.zeros(A.shape[:2],np.uint8);cv2.fillPoly(I,[np.array(c['hinh'],np.int32)],255);A[...,3]=I      # tự khoanh khi ảnh mẫu không có đường cắt
    X,Y=np.meshgrid(np.arange(w)/S,np.arange(ht)/S-h);m=lambda I:cv2.remap(I,(a[0]+X*d[0]+Y*n[0]).astype(np.float32),(a[1]+X*d[1]+Y*n[1]).astype(np.float32),cv2.INTER_CUBIC)
    R=m(A[...,:3]).astype(float);M=m(A[...,3])>128;t1=c['het_chuoi'];r=c['ban_kinh_chuoi'];xs=X[0]
    n0=M.copy();M[:]=n0;M[:,xs<t1]=False;M[(np.abs(Y)<r)&(X<t1+c.get('noi',3))]=True                  # chuôi bị tay che: vẽ lại
    g=X<t1;sh=1.15-.75*(Y/r)**2;co=np.array(c['mau_chuoi'],float);va=np.array(c['mau_vang'],float);vong=(X<c['vong'])|((X>t1-c.get('vong2',t1*.12))&(X<t1));gg=np.where(vong[...,None],va,co*(1+.25*np.sin(X*1.6+Y*.8))[...,None])*np.clip(sh,.35,1.2)[...,None];R=np.where(g[...,None],gg,R)
    l,k=cv2.connectedComponents(M.astype(np.uint8))[::-1][0],0;st=cv2.connectedComponentsWithStats(M.astype(np.uint8));k=1+st[2][1:,4].argmax();M=st[1]==k
    kk=c.get('mep',7);i=__import__('scipy.ndimage',fromlist=['x']).distance_transform_edt(~cv2.erode(M.astype(np.uint8),np.ones((kk,kk))).astype(bool),return_distances=False,return_indices=True);T=R[i[0],i[1]].clip(0,255).astype(np.uint8)
    im=Image.fromarray(T).resize((1024,max(32,int(1024*ht/w))),Image.LANCZOS)
    doan=c.get('doan') or [[t1,c['day_chan'],'thoi'],[t1+c['chan_kiem'],c['day_luoi'],'thoi']]      # [từ đâu, nửa bề dày, thoi|hop]
    ts=np.unique(np.r_[0,c['vong'],t1-c.get('vong2',t1*.12),t1,np.linspace(t1,doan[1][0] if len(doan)>1 else L-4,9),np.linspace(doan[1][0] if len(doan)>1 else t1,L-4,c.get('lat',14)),[x[0]-1 for x in doan[1:]],L-1]);V,U,F=[],[],[]
    for t in ts:
        q=np.flatnonzero(M[:,min(int(t*S),w-1)]);lo,hi=(q[0]/S-h,q[-1]/S-h) if len(q) else (0,0);kd,dy='tron',r*.95
        for t0,dd,kk in doan:
            if t>=t0:kd,dy=kk,dd
        if kd=='hop' and t>L-30:lo,hi=[x/S-h for x in np.flatnonzero(M[:,int((L-30)*S)])[[0,-1]]]      # đầu búa vuông, không thon
        if kd=='thoi':
            if t>=L-1:lo=hi=(lo+hi)/2
            if t>=L-20:dy*=.4
            mi=(lo+hi)/2;vg=[(lo,0),((lo+mi)/2,dy*.55),(mi,dy),((hi+mi)/2,dy*.55),(hi,0),((hi+mi)/2,-dy*.55),(mi,-dy),((lo+mi)/2,-dy*.55)]
        elif kd=='tron':mi=(lo+hi)/2;rr=(hi-lo)/2;vg=[(mi-rr*np.cos(x),dy*np.sin(x)) for x in np.arange(8)*np.pi/4]
        else:
            co_=.72 if t>=L-1 else 1;mi=(lo+hi)/2;lo,hi=mi+(lo-mi)*co_,mi+(hi-mi)*co_;dy*=co_;e=(hi-lo)*.12;vg=[(lo,-dy*.7),(lo,dy*.7),(lo+e,dy),(hi-e,dy),(hi,dy*.7),(hi,-dy*.7),(hi-e,-dy),(lo+e,-dy)]
        for y,z in vg:
            yu=y
            if kd=='hop' and abs(z)<dy*.8:yu=y+(1 if y<mi else -1)*(hi-lo)*.0
            V.append([t-c['cam'],y,z]);U.append([t/L,1-(yu+h)/(2*h)])
    m8=len(vg)
    for s in range(len(ts)-1):
        for e in range(m8):a0,a1=s*m8+e,s*m8+(e+1)%m8;F+=[[a0,a0+m8,a1],[a1,a0+m8,a1+m8]]
    for g0 in (0,(len(ts)-1)*m8):F+=[[g0,g0+e,g0+e+1] for e in range(1,m8-1)]
    # đầu búa: mỗi mặt bên và hai đầu lấy một mảng đá riêng để không bị kéo vệt
    for q,(t0,dd,kk) in enumerate(doan):
        if kk!='hop':continue
        F=[f for f in F if not all(V[x][0]+c['cam']>=t0-1.01 for x in f)];tt=[t for t in ts if t>=t0];t2=tt[-1];tm=(t0+t2)/2;ho=[i for i,t in enumerate(ts) if t>=t0]
        ym=np.mean([V[i*m8+e][1] for i in ho for e in range(8)]);uv=lambda t,y,k=.84:[(tm+(t-tm)*k)/L,1-(ym+(y-ym)*k+h)/(2*h)]
        if 'da' in c:cx,cy,cr=c['da'];pc=np.array([cx,cy],float)-a;ct,cy_=pc@d,pc@n;sk=cr/max((t2-t0)/2,max(abs(v[1]-ym) for v in V[ho[0]*m8:]));da=lambda t,y:[(ct+t*sk)/L,1-(cy_+y*sk+h)/(2*h)]   # mảng đá sạch ở mặt trước búa
        da_dung={}
        for e in range(8):
            e1=(e+1)%8;canh=e in(0,4);b0=len(V)
            for i in ho:
                for x in(e,e1):
                    v=V[i*m8+x];V.append(list(v));y=v[1]
                    if e in(0,1,7):y=v[1]+(dd-v[2] if e!=7 else dd+v[2])*.5 if canh or e in(1,7) else y
                    if e in(3,4,5):y=v[1]-(dd-v[2] if e!=5 else dd+v[2])*.5
                    da_dung[len(V)-1]=not(e in(2,6) or 'da' not in c);U.append(uv(ts[i] if i!=ho[-1] or 'da' not in c else ts[i]-34,y) if e in(2,6) or 'da' not in c else da(ts[i]-tm,((v[2] if canh else (1 if x==e else -1)*np.hypot(*(np.array(V[i*m8+e1][1:3])-V[i*m8+e][1:3]))/2))))
            for i in range(len(ho)-1):a0=b0+i*2;F+=[[a0,a0+2,a0+1],[a0+1,a0+2,a0+3]]
        for i,dau in((ho[0],1),(ho[-1],-1)):
            b0=len(V)
            for e in range(8):v=V[i*m8+e];V.append(list(v));da_dung[len(V)-1]=True;U.append(da(v[2],v[1]-ym) if 'da' in c else uv(ts[i]+dau*(v[2]+dd)*.8,v[1],.55))
            F+=[[b0,b0+e,b0+e+1] for e in range(1,7)]
    U0=[list(x) for x in U[:len(ts)*m8]]
    if 'da_anh' in c and __import__('os').path.exists(c['da_anh']):   # các mặt búa dùng tranh đá riêng, đặt dưới ảnh vũ khí
        S_=Image.open(c['da_anh']).convert('RGB');wS,hS=S_.size;e_=min(wS,hS)*.8;S_=S_.crop((int((wS-e_)/2),int((hS-e_)/2),int((wS+e_)/2),int((hS+e_)/2))).resize((512,512),Image.LANCZOS)
        tb=np.array(im.crop((560,0,1000,im.height)).resize((64,64)),float).reshape(-1,3).mean(0) if 'mau_da' not in c else np.array(c['mau_da'],float);q=np.array(S_,float);q=q/q.reshape(-1,3).mean(0)*tb;S_=Image.fromarray(q.clip(0,255).astype(np.uint8))
        h0=im.height;A2=Image.new('RGB',(1024,h0+512));A2.paste(im,(0,0));A2.paste(S_,(0,h0));A2.paste(S_,(512,h0));tl=h0+512;pt,pn=(np.array(c['da'][:2],float)-a)@d,(np.array(c['da'][:2],float)-a)@n
        for i in range(len(U)):
            t_,v_=U[i]
            if i>=len(ts)*m8 and da_dung[i]:x_,y_=(t_*L-pt)/c['da'][2],((1-v_)*2*h-h-pn)/c['da'][2];U[i]=[.25+.24*float(np.clip(x_,-1,1)),(256-250*float(np.clip(y_,-1,1)))/tl]
            else:U[i]=[t_,(v_*h0+512)/tl]
        im=A2
    if len(sys.argv)>4:Image.fromarray(np.where(M[...,None],T,np.uint8([255,0,255]))).resize((1200,max(20,int(1200*ht/w)))).save(sys.argv[4]);sys.exit()
    V=np.array(V)*pm;ib=B.index(c['xuong']);fb=B.index(c['xuong'].replace('Hand','ForeArm'));f=nz(hd[ib]-hd[fb]);tay=P[(Jn[:,0]==ib)&(We[:,0]>.6)].mean(0);go=np.radians(c['goc'])
    fw=nz(np.array([0,0,1.])-f*f[2]);dr=nz(f*np.cos(go)+fw*np.sin(go));ben=nz(np.cross(dr,[1,0,0]));ph=np.cross(dr,ben);x=np.radians(c.get('nghieng',40));wd=ben*np.cos(x)+ph*np.sin(x);nn=np.cross(dr,wd)
    O=tay-hd[ib]+np.array(c.get('lech',[0,0,0]))+V[:,:1]*dr+V[:,1:2]*wd+V[:,2:]*nn
    D['prop']=dict(bone=ib,uv0=np.round(np.array(U0),5).tolist(),**({'rough':c['nham']} if 'nham' in c else {}),p=np.round(O,4).ravel().tolist(),u=np.round(np.array(U),4).ravel().tolist(),i=np.array(F).ravel().tolist(),img=anh(im));print('vũ khí dài',round(float(L*pm),2),'m, mặt',len(F))
if 'ao_choang' in C:
    c=C['ao_choang'];nc,nr=c.get('cot',13),c.get('hang',14);y1=hd[B.index('LeftArm')][1]+c['cao'];y0=c['gau'];G=np.zeros((nr,nc,3));zp=[]
    for r in range(nr):
        t=r/(nr-1);y=y1+(y0-y1)*t;hw=c['rong_tren']+(c['rong_duoi']-c['rong_tren'])*t**.8;q=P[(np.abs(P[:,1]-y)<.04)&(np.abs(P[:,0])>c.get('toc',.1))&(np.abs(P[:,0])<.2)&(np.isin(Jn[:,0],[B.index(x) for x in ('Hips','Spine','LeftShoulder','RightShoulder')]))]
        zp.append(np.percentile(q[:,2],8)-.012 if len(q)>4 else zp[-1])
        for j in range(nc):u=j/(nc-1)*2-1;G[r,j]=[u*hw,y,0]
    zp=np.array(zp);zp=np.convolve(np.pad(zp,2,'edge'),np.ones(5)/5,'valid');eo=np.arange(nr)/(nr-1);u=np.linspace(-1,1,nc);yt=c.get('toc_duoi',0);pin=np.zeros((nr,nc))
    for r in range(nr):
        nep=np.cos(np.arange(nc)*np.pi/2)*(.004+.026*eo[r]);G[r,:,2]=min(zp[r],zp[0])-.10*max(0,eo[r]-.3)+c.get('om',.05)*u**2*(1-eo[r])+nep*np.clip((eo[r]-.05)*4,0,1);G[r,:,2]-=c.get('lui',0)*np.clip(eo[r]*4,0,1);G[r,:,1]-=.035*eo[r]*np.cos(u*np.pi*.5);G[r,:,1]+=c.get('vai',.045)*np.cos(u*np.pi*.5)*(1-eo[r])**3
        gi=1. if r==0 else np.clip((G[r,nc//2,1]-yt)/.12,0,1)*.95 if yt else max(0,1-r/4);pin[r]=gi*(1 if r==0 else np.maximum(np.clip((.185-np.abs(G[r,:,0]))/.05,0,1),.55 if r==1 else 0))
    than=np.isin(Jn[:,0],[B.index(x) for x in ('Hips','Spine','Neck','Head','LeftShoulder','RightShoulder')+(('LeftUpLeg','RightUpLeg','LeftArm','RightArm','LeftLeg','RightLeg') if 'ep' in c else ())])   # ép tóc và lưng áo của khối vào dưới áo choàng
    cz=np.interp(P[:,1],G[::-1,nc//2,1],G[::-1,nc//2,2])+c.get('ep',.03);w=np.clip((y1+.03-P[:,1])/.05,0,1)*(P[:,1]>y0)*than;hw_=np.interp(P[:,1],G[::-1,nc//2,1],np.abs(G[::-1,0,0]));th_=np.clip((.92*hw_-np.abs(P[:,0]))/(.3*hw_),0,1);xu_=np.clip((y1-.25-P[:,1])/.15,0,1);w=w*(1-xu_+xu_*th_);td=np.zeros(len(P),bool)
    if c.get('toc_tren'):cl,r_n,E_=hoc();td=lan_mem((cl.max(1)<52)&(P[:,1]>y1-.13)&(P[:,2]<-.05)&np.isin(Jn[:,0],[B.index(x) for x in('Hips','Spine','Neck','Head','LeftShoulder','RightShoulder')]),r_n,E_,1);w=np.where(td,0,w)   # tóc của khối nằm trên áo choàng
    Q=P.copy();thua=np.maximum(0,cz-P[:,2])*w;Q[:,2]+=thua*.92;Q[:,2]=np.where(td&(P[:,1]<y1+.08),np.minimum(Q[:,2],cz-c.get('ep',.03)-.035*np.clip((y1+.08-P[:,1])/.08,0,1)),Q[:,2]);D['p']=b64(np.round(Q*16000).astype(np.int16));print('ép',int((thua>.002).sum()),'điểm, nhiều nhất',round(float(thua.max()),3))
    W,H=512,768;yy,xx=np.mgrid[0:H,0:W];u=xx/W;v=yy/H;gap=u*c.get('nep',5)*2*np.pi+1.3*np.sin(v*2.2+u*3)+2.1*np.sin(u*6.5+v*1.4);s_=np.sin(gap);nep_=.86+(.10+.07*v)*s_+.05*np.sin(gap*2.3+1+v*3)*(.3+.7*v)-.16*np.clip(-s_-.5,0,1)*(.2+.8*v)   # nếp gấp sâu dần xuống gấu
    T=np.array(c['mau'],float)*1.16*(nep_*(1.04-.16*v))[...,None];T+=np.array([26,14,10.])*(np.clip(s_-.7,0,1)*2*(.3+.7*v))[...,None];T*=(1+.012*np.random.default_rng(1).standard_normal((H,W)))[...,None]
    va=np.array(c['mau_vang'],float);g1=H-1-yy+7*np.sin(gap);g2=np.minimum(xx,W-1-xx);gau=g1<30;bien=(g2<5)|(yy<9);ho=(np.abs(((xx+9*np.sin(yy*.2))%46)-23)<2.2)&(g1>7)&(g1<24)
    T=np.where(((g1>=30)&(g1<35)|(g2>=5)&(g2<8))[...,None],T*.5,T);T=np.where((gau|bien)[...,None],va*(.72+.3*nep_+.12*np.sin(np.clip(g1,0,30)/30*np.pi))[...,None],T);T=np.where((gau&(ho|(np.abs(g1-26)<1.6)|(np.abs(g1-4)<1.6)))[...,None],T*.62,T)
    im=Image.fromarray(T.clip(0,255).astype(np.uint8));D['cape']=dict(nc=nc,nr=nr,**({'arm':c['tay']} if 'tay' in c else {}),**({'wind':c['gio']} if 'gio' in c else {}),p=np.round(G,4).ravel().tolist(),pin=np.round(pin,3).ravel().tolist(),img=anh(im,85));print('áo choàng',nr,'x',nc,'lưng z',zp.round(3).tolist())
if 'toc' in C:                                                         # mái tóc sau lưng: lớp mềm riêng, hình cắt từ tranh lưng
    c=C['toc'];x0,y0,x1,y1=c['khung'];T=Image.open(c['anh']).convert('RGB').resize((848,1240),Image.LANCZOS);I=np.array(T)[y0:y1,x0:x1];m=(I.max(2)<c.get('toi',88)).astype(np.uint8);m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15))),cv2.MORPH_OPEN,np.ones((21,21)));st=cv2.connectedComponentsWithStats(m);m=(st[1]==1+st[2][1:,4].argmax()).astype(np.uint8)
    from scipy import ndimage as nd
    i=nd.distance_transform_edt(~((cv2.erode(m,np.ones((9,9)))>0)&(np.ptp(I.astype(int),axis=2)<32)),return_distances=False,return_indices=True);R=I[i[0],i[1]];hh,ww=m.shape;yy,xx=np.mgrid[0:hh,0:ww];cot=xx[m>0].mean();ban=np.array([np.ptp(np.flatnonzero(m[r]))/2 if m[r].any() else 0 for r in range(hh)]);ban=np.minimum(nd.gaussian_filter1d(np.maximum(ban,ww*.2),12),ww*.46)
    v=yy/hh;rong=ban[:,None]*np.where(v<.55,1,np.sqrt(np.clip(1-((v-.55)/.47)**2,0,1))*.75+.25*np.clip(1-(v-.55)/.45,0,1));duoi=.04*np.sin(xx*.42)+.03*np.sin(xx*1.13+1)       # đuôi tóc thon, so le từng lọn
    m=((np.abs(xx-cot)<rong)&(v<.96+duoi)).astype(np.uint8);R=(R*np.array([.8,.8,.82])).astype(np.uint8);al=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)*255
    im=Image.fromarray(np.dstack([R,al.clip(0,255)]).astype(np.uint8)).resize(((x1-x0)*2,(y1-y0)*2),Image.LANCZOS)
    nr,nc=11,7;X=(K['tx']-(977-np.array([x0,x1])))/K['s']*K['k']*-1;Yt,Yb=[((K['ty']-y)/K['s']-K['y0'])*K['k'] for y in(y0,y1)];xc=float(np.mean(X));hw=abs(X[1]-X[0])/2*c.get('rong',1);G=np.zeros((nr,nc,3));cz=np.array(D['cape']['p']).reshape(D['cape']['nr'],D['cape']['nc'],3) if 'cape' in D else None;hx=hd[B.index('Head')][0];pr=0
    for r in range(nr):
        y=Yt+(Yb-Yt)*r/(nr-1);q=P[(np.abs(P[:,1]-y)<.035)&(np.abs(P[:,0]-hx)<.07)];z=np.percentile(q[:,2],3)-.012 if len(q)>4 else pr
        if cz is not None and y<cz[0,0,1]+.03:z=min(z,np.interp(y,cz[::-1,cz.shape[1]//2,1],cz[::-1,cz.shape[1]//2,2])-.025)
        pr=z;u=np.linspace(-1,1,nc);G[r]=np.c_[hx-u*hw*min(1,.42+.2*r),np.full(nc,y),z+c.get('om',.045)*u**2*(1-.5*r/(nr-1))+max(0,.03-.012*r)]
    G[:,:,2]=nd.gaussian_filter1d(G[:,:,2],1.,axis=0,mode='nearest');pin=np.repeat([1,.95,.8,.5,.2]+[.04]*(nr-5),nc)
    D['hair']=dict(nc=nc,nr=nr,p=np.round(G,4).ravel().tolist(),pin=np.round(pin,3).tolist(),bone=B.index('Neck'),img=anh(im,88));print('tóc rời cao',round(float(Yt),2),'xuống',round(float(Yb),2),'rộng',round(float(hw*2),2),'z',G[:,nc//2,2].round(3).tolist())
def ep_toc(c,zs,ys):                                                   # khối tóc vụn sau gáy: thu vào trong lớp tóc vẽ, theo lưng chứ không theo tay
    global P
    P=ar(np.int16,D['p'],3)/16000;cl,r,E=hoc();hx=hd[ix('Head')][0];cz=np.interp(P[:,1],ys[::-1],zs[::-1]);yb=hd[ix('Neck')][1]
    m=(cl.max(1)<c.get('toi_khoi',80))&(P[:,1]<hd[ix('Head')][1]+.03)&(P[:,1]>ys[-1]-.12)&(P[:,2]<c.get('z_khoi',.0));m=lan_mem(m,r,E,2,.45)&(P[:,2]<.03)
    w=mm((hd[ix('Head')][1]-P[:,1])/.12)*m;Q=P.copy();b_=c.get('hep',.11);Q[:,0]+=(hx+b_*np.tanh((P[:,0]-hx)/b_)-P[:,0])*w;Q[:,2]+=np.maximum(0,cz+.03-P[:,2])*w
    Fi=ar(np.uint16,D['i'],3).astype(int);dai=lambda A:np.stack([np.linalg.norm(A[Fi[:,i]]-A[Fi[:,(i+1)%3]],axis=1) for i in range(3)]).max(0);bo=(dai(Q)>.05)&(dai(Q)>2*dai(P))
    if c.get('xoa'):m2=lan_mem(m,r,E,2,.2);bo|=(m2[Fi].sum(1)>=2)&(P[Fi][:,:,1].min(1)<yb-c.get('xoa_duoi',.03))&(P[Fi][:,:,2].mean(1)<-.02);tr_=(cl.min(1)>135)&(np.ptp(cl,axis=1)<45);ta_=(cl.max(1)<95)&np.isin(ar(np.uint8,D['j'],4)[:,0],[ix(x) for x in('LeftArm','RightArm','LeftForeArm','RightForeArm')]);bo|=(ta_[Fi].sum(1)>=2);bo|=tr_[Fi].any(1)&(P[Fi][:,:,1].min(1)>yb-.2)&(P[Fi][:,:,1].max(1)<yb+.1)&(P[Fi][:,:,2].mean(1)<.02)     # đã có lớp tóc vẽ che, bỏ hẳn khối vụn
    if c.get('xoa'):                                                     # mảnh rời nhỏ còn sót
        from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
        G_=r[Fi[~bo]];e_=np.r_[G_[:,:2],G_[:,1:]];lb=connected_components(coo_matrix((np.ones(len(e_)),(e_[:,0],e_[:,1])),shape=(r.max()+1,)*2),False)[1];so=np.bincount(lb[G_[:,0]],minlength=lb.max()+1);bo|=(so[lb[r[Fi[:,0]]]]<150)&(P[Fi][:,:,1].max(1)<yb+.1)
    Fi=Fi[~bo];D['i']=b64(Fi.astype(np.uint16));print('bỏ',int(bo.sum()),'mặt tóc vụn')
    t=mm((Q[:,1]-yb+.1)/.2);o=np.ones(len(P),int);dat(m&(P[:,1]<yb+.12),[ix('Spine')*o,ix('Neck')*o,ix('Head')*o,ix('Hips')*o],[(1-t)*.999+.001,1.2*t*(1-t),t,0*t]);P=Q;D['p']=b64(np.round(Q*16000).astype(np.int16));print('thu tóc',int(m.sum()))
if 'toc' in C and C['toc'].get('ep_khoi'):
    q=np.array(D['hair']['p']).reshape(D['hair']['nr'],D['hair']['nc'],3)[:,D['hair']['nc']//2];ep_toc(C['toc'],q[:,2],q[:,1])
for ten in('skirt','hair'):                                            # tấm vẽ: cắt đúng nét từ tranh lưng, treo mềm sau người
    c=C.get('tam_'+ten)
    if not c:continue
    from scipy import ndimage as nd
    x0,y0,x1,y1=c['khung'];I=np.array(Image.open(c['anh']).convert('RGB').resize((848,1240),Image.LANCZOS));bg=np.median(I[:40].reshape(-1,3),0);f_=np.abs(I.astype(int)-bg).max(2);ho=np.zeros(I.shape[:2],np.uint8);cv2.fillPoly(ho,[np.array(c['hinh'],np.int32)],1)
    toi=I.max(2)<c.get('toi',62)
    if ten=='hair':
        m=cv2.morphologyEx((toi&(ho>0)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3)));st=cv2.connectedComponentsWithStats(m);m=np.isin(st[1],[k for k in range(1,st[0]) if st[2][k,4]>60]).astype(np.uint8);lay=(m>0)&(I.max(2)<60)
    else:m=((ho>0)&(f_>=14)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)));st=cv2.connectedComponentsWithStats(m);m=(st[1]==1+st[2][1:,4].argmax()).astype(np.uint8);lay=(cv2.erode(m,np.ones((5,5)))>0)&~(cv2.dilate((toi&(np.ptp(I.astype(int),axis=2)<22)).astype(np.uint8),np.ones((9,9)))>0)
    i=nd.distance_transform_edt(~lay,return_distances=False,return_indices=True);R=I[i[0],i[1]];al=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8);xx_=slice(y0,y1),slice(x0,x1);kx=c.get('to',1.7);kt=(int((x1-x0)*kx),int((y1-y0)*kx))
    if 'vien' in c:yv,dv=c['vien'];g_=(np.mgrid[0:1240,0:848][0]>yv-dv);R=np.where(g_[...,None],np.array([190,142,70])*(.75+.35*R.max(2)/max(1,np.percentile(R[lay].max(1),90)))[...,None],R).clip(0,255).astype(np.uint8)
    im=np.dstack([np.array(Image.fromarray(R[xx_]).resize(kt,Image.LANCZOS)),cv2.resize(al[xx_],kt,interpolation=cv2.INTER_CUBIC).clip(0,1)*255]).astype(np.uint8);im=Image.fromarray(im)
    doi=lambda x:(K['tx']-(977-x))/K['s']*K['k']*-1;cao=lambda y:((K['ty']-y)/K['s']-K['y0'])*K['k'];h_=hd[ix('Head' if ten=='hair' else 'Hips')];tam=h_[0]-doi(c['truc'])
    nr,nc=(11,9) if ten=='hair' else (12,13);G=np.zeros((nr,nc,3));Xs=(np.linspace(doi(x0),doi(x1),nc)+tam-h_[0])*c.get('gian',1)+h_[0];Ys=np.linspace(cao(y0),cao(y1),nr)+c.get('nang',0);P=ar(np.int16,D['p'],3)/16000;cl=hoc()[0];zs=[]
    for y in Ys:
        if ten=='hair':q=P[(np.abs(P[:,1]-y)<.035)&(np.abs(P[:,0]-h_[0])<.08)&((cl.max(1)>85)|(P[:,1]>hd[ix('Neck')][1]+.08))]
        else:q=P[(np.abs(P[:,1]-y)<.05)&(np.abs(P[:,0])<.12)&(cl.max(1)>60)]
        zs.append(np.percentile(q[:,2],8) if len(q)>4 else (zs[-1] if zs else -.1))
    zs=nd.gaussian_filter1d(np.clip(zs,c.get('sau',-.2),np.where(Ys>hd[ix('Neck')][1]+.06,.08,-.06) if ten=='hair' else -.06),1.2,mode='nearest')-.02;zs=np.maximum(np.minimum.accumulate(zs),c.get('that',-.12)-(-c.get('that',-.12)-c.get('sau',-.2))*np.linspace(0,1,nr)**.8) if ten=='skirt' else zs
    sk=np.array(D['skirt']['p']).reshape(D['skirt']['nr'],D['skirt']['nc'],3) if ten=='hair' and 'skirt' in D else None;cz=np.array(D['cape']['p']).reshape(D['cape']['nr'],D['cape']['nc'],3) if 'cape' in D else None
    for low in(sk,cz):
        if low is not None:mid=low[:,low.shape[1]//2];zs=np.where(Ys<mid[0,1]+.04,np.minimum(zs,np.interp(Ys,mid[::-1,1],mid[::-1,2])-.03),zs)
    for r_ in range(nr):dx=(Xs-h_[0])/max(abs(Xs-h_[0]).max(),.01);G[r_]=np.c_[Xs,np.full(nc,Ys[r_]),zs[r_]+c.get('om',.05)*dx**2]
    pin=np.repeat(([1,.95,.8,.5,.2]+[.04]*(nr-5)) if ten=='hair' else ([1,1,.8,.5,.3]+[c.get('cung',.12)]*(nr-5)),nc)
    D[ten]=dict(nc=nc,nr=nr,p=np.round(G,4).ravel().tolist(),pin=np.round(pin,3).tolist(),bone=ix('Neck' if ten=='hair' else 'Hips'),img=anh(im,88));print('tấm',ten,kt,'cao',np.round(Ys[[0,-1]],2),'ngang',np.round(Xs[[0,-1]],2),'z',zs.round(3).tolist())
    if ten=='hair':ep_toc(c,zs,Ys)
    else:                                                                # lưng váy của khối nằm gọn bên trong lớp váy vẽ
        ch=np.isin(ar(np.uint8,D['j'],4)[:,0],[ix(x) for x in('Hips','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','Spine')]);b=np.abs(P[:,0]-h_[0])/max(Xs.max()-h_[0],h_[0]-Xs.min());dy=np.interp(P[:,1],Ys[::-1],zs[::-1])+c.get('om',.05)*b**2+.035+c.get('sau_vao',.1)*np.clip(1-b**4,0,1)
        t=np.maximum(0,dy-P[:,2])*ch*mm((Ys[0]+.02-P[:,1])/.06);P[:,2]+=t;Fi=ar(np.uint16,D['i'],3).astype(int);bo=((t[Fi]>.004)&(b[Fi]<.72)).all(1)&(P[Fi][:,:,1].min(1)>c.get('day',.1));Fi=Fi[~bo];D['i']=b64(Fi.astype(np.uint16));print('bỏ',int(bo.sum()),'mặt váy khuất');D['p']=b64(np.round(P*16000).astype(np.int16));print('ép váy',int((t>.002).sum()),round(float(t.max()),3))
if 'mu_sau' in C:                                                      # làm mượt phía sau mũ rồi tính lại hướng mặt
    c=C['mu_sau'];P=ar(np.int16,D['p'],3)/16000;Fi=np.frombuffer(base64.b64decode(D['i']),np.uint16).reshape(-1,3).astype(int)
    _,r=np.unique(np.round(P,4),axis=0,return_inverse=True);r=r.ravel();n=r.max()+1;X=np.zeros((n,3));X[r]=P;f=r[Fi];E=np.unique(np.sort(np.r_[f[:,:2],f[:,1:],f[:,::2]],1),axis=0);E=E[E[:,0]!=E[:,1]]
    h=hd[B.index('Head')];dau=np.zeros(n);dau[r]=Jn[:,0]==B.index('Head');w=dau*np.clip((X[:,1]-h[1]-c['tren'])/.03,0,1)*np.clip((h[2]+.03-X[:,2])/.04,0,1)
    dg=np.bincount(E.ravel(),minlength=n).clip(1)
    for it in range(c['lap']*2):
        S=np.zeros((n,3));np.add.at(S,E[:,0],X[E[:,1]]);np.add.at(S,E[:,1],X[E[:,0]]);X+=(S/dg[:,None]-X)*w[:,None]*(.55 if it%2==0 else -.5)
    fn=np.cross(X[f[:,1]]-X[f[:,0]],X[f[:,2]]-X[f[:,0]]);N=np.zeros((n,3))
    for q in range(3):np.add.at(N,f[:,q],fn)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12;D['p']=b64(np.round(X[r]*16000).astype(np.int16));N0=ar(np.int8,D['n'],3)/127.;print('hướng mặt khớp cũ',round(float((N0*N[r]).sum(1).mean()),3),'mượt',int((w>.1).sum()));doi=(w[r]>.02)[:,None];D['n']=b64(np.round(np.where(doi,N[r],N0)*127).astype(np.int8))
json.dump(D,open(hj,'w'),separators=(',',':'))
