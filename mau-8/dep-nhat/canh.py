import bpy,sys,math,json,numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
a=sys.argv[sys.argv.index('--')+1:];OUT=a[0];SHOT=a[1].split(',');SM=int(a[2]);RS=float(a[3])
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='tt/model.glb')
o=[x for x in bpy.data.objects if x.type=='MESH'][0];o.name='TrungTrac';me=o.data;me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
V=np.array([o.matrix_world@v.co for v in me.vertices]);dg=bpy.context.evaluated_depsgraph_get();bv=BVHTree.FromObject(o,dg)
K=json.load(open('tt/khung.json'));rg=np.random.default_rng(4);sc=bpy.context.scene
def px(x,y,z=0.): # điểm ảnh mẫu -> toạ độ Blender, z = chiều sâu (mét, dương ra trước)
    zz=z/K['k'];g=1-K['pc']*zz;return Vector(((x-K['tx'])*g/K['s']*K['k'],-z,(-(y-K['ty'])*g/K['s']-K['y0'])*K['k']))
def mat(n,c=(1,1,1),me_=0,ro=.5,**kw):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=me_;b.inputs['Roughness'].default_value=ro
    for k,v in kw.items():b.inputs[k].default_value=v
    return m,m.node_tree,b
# ---- thân
m,t,b=mat('Than');N=t.nodes;Lk=t.links.new
i1=N.new('ShaderNodeTexImage');i1.image=bpy.data.images.load('//'+'x') if 0 else bpy.data.images.load(bpy.path.abspath('C:/gogo/art-source/mau-8/dep-nhat/tt/mau.png'))
i2=N.new('ShaderNodeTexImage');i2.image=bpy.data.images.load('C:/gogo/art-source/mau-8/dep-nhat/tt/chat.png');i2.image.colorspace_settings.name='Non-Color'
sp=N.new('ShaderNodeSeparateColor');Lk(i2.outputs[0],sp.inputs[0]);hs=N.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=1.08;hs.inputs['Value'].default_value=1.0;Lk(i1.outputs[0],hs.inputs['Color']);Lk(hs.outputs[0],b.inputs['Base Color'])
mm=N.new('ShaderNodeMath');mm.operation='MULTIPLY';mm.inputs[1].default_value=.75;Lk(sp.outputs[0],mm.inputs[0]);Lk(mm.outputs[0],b.inputs['Metallic']);Lk(sp.outputs[1],b.inputs['Roughness'])
bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.2;bp.inputs['Distance'].default_value=.004;Lk(sp.outputs[2],bp.inputs['Height']);Lk(bp.outputs[0],b.inputs['Normal'])
me.materials.clear();me.materials.append(m)
def luoi(n,P,F,mt,uv=None,sm=True):
    d=bpy.data.meshes.new(n);d.from_pydata([tuple(p) for p in P],[],F);d.update();q=bpy.data.objects.new(n,d);sc.collection.objects.link(q);d.materials.append(mt)
    if sm:d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    if uv is not None:
        u=d.uv_layers.new()
        for l in d.loops:u.data[l.index].uv=uv[l.vertex_index]
    return q
# ---- áo choàng: vải treo từ vai, luôn nằm ngoài lưng, xoè dần, lệch sang trái nhân vật như ảnh mẫu
hd=V[V[:,2]>1.5];hx,hy=np.median(hd[:,0]),np.median(hd[:,1]);vai=V[(V[:,2]>1.28)&(V[:,2]<1.36)];cx=(vai[:,0].min()+vai[:,0].max())/2;print('đầu',hx,hy,'vai',vai[:,0].min(),vai[:,0].max(),cx)
def lung(x,z):
    h=bv.ray_cast(Vector((x,2,z)),Vector((0,-1,0)));return h[0].y if h[0] else -9
nu,nv=161,141;U=np.linspace(-1,1,nu);W=np.linspace(0,1,nv);X=np.zeros((nv,nu));Y=X.copy();Z=X.copy()
for j,v in enumerate(W):
    r=.165+.40*v**1.2;le=.10*v**1.6
    X[j]=cx+le+U*r;Z[j]=1.375-.03*U**2-(1.0)*v+.05*v*np.cos(U*5+.6)-.07*v*U+.16*v**2*U**2
    Y[j]=[lung(x,z) for x,z in zip(X[j],Z[j])]
base=.02+.10*W**.8;Y=np.maximum(Y,-.02);Y=np.maximum.accumulate(Y,0);
from numpy import convolve
def mo(A,k,ax):
    w=np.exp(-np.linspace(-2,2,2*k+1)**2);w/=w.sum();return np.apply_along_axis(lambda q:np.convolve(np.pad(q,k,'edge'),w,'valid'),ax,A)
Y=np.maximum(mo(mo(Y,14,0),12,1),Y)+.022;Y=mo(Y,5,1)
f=lambda u:.55*np.cos(u*13+.7)+.3*np.cos(u*21+2.1)+.22*np.cos(u*34+.4)
Y+=(.16*W**1.3)[:,None]+(.052*W**.9)[:,None]*f(U+.07*W[:,None]*np.sin(3*W[:,None]))-(.10*W)[:,None]*np.abs(U)**3
X+=(.020*W)[:,None]*np.sin(U*13+1.9)
P=np.stack([X,Y,Z],-1).reshape(-1,3);F=[(j*nu+i,j*nu+i+1,(j+1)*nu+i+1,(j+1)*nu+i) for j in range(nv-1) for i in range(nu-1)]
wr=np.r_[0,np.cumsum(np.full(nv-1,1.0/(nv-1)))]
uv=np.stack([np.tile(U*.5+.5,nv),np.repeat(1-W,nu)],1)
m,t,b=mat('AoChoang',(.33,.008,.014),0,.62,**{'Sheen Weight':.06,'Specular IOR Level':.3});N=t.nodes;Lk=t.links.new
import numpy as np
n=1024;im=bpy.data.images.new('vien',n,n);yy,xx=np.mgrid[0:n,0:n]/(n-1)
d=np.minimum(np.minimum(xx*.95,(1-xx)*.95),yy*1.0) # mét, gần đúng
vg=((d<.036)&(d>.0)).astype(float);ke=((d>.043)&(d<.047)).astype(float);s_=np.where(yy*1.0<=np.minimum(xx,1-xx)*.95,xx*.95,yy);ph=(s_/.06)%1-.5;q=(d-.018)/.012
hoa=np.exp(-((np.hypot(ph*2.2,q*.8)-.62)/.16)**2)+np.exp(-((np.abs(ph)*2.6-q*.0-1.1)/.12)**2)*(np.abs(q)<1)
A=np.zeros((n,n,4),np.float32);A[...,0]=np.clip(vg+ke,0,1);A[...,1]=np.clip(vg*(.35+.65*np.clip(hoa,0,1))*(np.clip(np.minimum(d,.036-d)/.004,.3,1)),0,1);A[...,3]=1;im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(A.ravel());im.pack()
i=N.new('ShaderNodeTexImage');i.image=im;sp=N.new('ShaderNodeSeparateColor');Lk(i.outputs[0],sp.inputs[0]);mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(.42,.006,.012,1);mx.inputs[7].default_value=(.72,.40,.10,1);Lk(sp.outputs[0],mx.inputs[0]);Lk(mx.outputs[2],b.inputs['Base Color']);mm=N.new('ShaderNodeMath');mm.operation='MULTIPLY';mm.inputs[1].default_value=.7;Lk(sp.outputs[0],mm.inputs[0]);Lk(mm.outputs[0],b.inputs['Metallic'])
bp=N.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.004;bp.inputs['Strength'].default_value=.8;Lk(sp.outputs[1],bp.inputs['Height']);Lk(bp.outputs[0],b.inputs['Normal'])
ac=luoi('AoChoang',P,F,m,uv);q=ac.modifiers.new('day','SOLIDIFY');q.thickness=.005;q=ac.modifiers.new('min','SUBSURF');q.levels=0;q.render_levels=1
bc=BVHTree.FromPolygons([tuple(p) for p in P],F)
def ngoai(x,z):
    r=-9
    for w in(bv,bc):
        h=w.ray_cast(Vector((x,2,z)),Vector((0,-1,0)));r=max(r,h[0].y if h[0] else -9)
    return r
# ---- tóc từng sợi
gx=np.linspace(-.3,.3,61);gz=np.linspace(.6,1.6,101);G=np.array([[ngoai(hx+x,z) for x in gx] for z in gz]);G=np.maximum(G,-.05);G=mo(mo(G,3,0),3,1)
def yo(x,z):
    i=np.clip((x-hx+.3)/.01,0,59.99);j=np.clip((z-.6)/.01,0,99.99);a,b_=i.astype(int),j.astype(int);u,w=i-a,j-b_;return (G[b_,a]*(1-u)+G[b_,a+1]*u)*(1-w)+(G[b_+1,a]*(1-u)+G[b_+1,a+1]*u)*w
nh,ns=9000,26;chum=rg.random((70,4));cu=bpy.data.curves.new('Toc','CURVE');cu.dimensions='3D';cu.bevel_depth=.00055;cu.bevel_resolution=0
s=np.linspace(0,1,ns)
for k in range(nh):
    g=chum[rg.integers(70)];ang=(g[0]*2-1)*1.55+rg.normal(0,.05);lop=rg.random();r=.088+.012*lop
    x0=hx+math.sin(ang)*r;y0=hy+math.cos(ang)*r*1.05+.004;z0=1.572-.012*abs(ang)
    dai=.60+.10*g[1]-.13*abs(ang)/1.55+rg.normal(0,.018);z=z0-dai*s
    xe=hx+math.sin(ang)*(.105+.02*g[2])+rg.normal(0,.004);x=x0+(xe-x0)*np.clip(s*1.6,0,1)**1.5+.012*np.sin(s*5+g[3]*6.3)*s-(xe-hx)*.45*np.clip(s-.6,0,1)**1.2*2
    y=np.maximum(y0-.02*s,yo(x,z)+.006)+.018*lop*(1-.3*s)+.010*np.cos((x-hx)*75+g[3]*2)*np.clip(s*2,0,1)*.6
    y=np.convolve(np.pad(y,2,'edge'),np.ones(5)/5,'valid');tr=np.clip(s/.16,0,1);tr=tr*tr*(3-2*tr);y=np.minimum(y,(y0-.018)*(1-tr)+tr*9) if 0 else (y0-.022+.06*s)*(1-tr)+y*tr;x=x*tr+(hx+(x-hx)*.86)*(1-tr)
    q=cu.splines.new('POLY');q.points.add(ns-1);c=np.ones((ns,4));c[:,0],c[:,1],c[:,2]=x,y,z;q.points.foreach_set('co',c.ravel().astype(np.float32));q.points.foreach_set('radius',np.clip((1-s)*5,.15,1).astype(np.float32))
toc=bpy.data.objects.new('Toc',cu);sc.collection.objects.link(toc);m,t,b=mat('Toc',(.010,.007,.007),0,.3,**{'Specular IOR Level':.6,'Anisotropic':.6});cu.materials.append(m)
# ---- gươm: lưỡi có sống, chắn tay, chuôi quấn, đốc
tay=V[(V[:,0]<np.percentile(V[:,0],1.2))];zt=-np.median(tay[:,1]);p0,p1=px(455,569,zt),px(115,859,zt+.10);D=(p1-p0).normalized();L=(p1-p0).length;R=D.cross(Vector((0,-1,0))).normalized();T=D.cross(R).normalized();print('gươm',p0,p1,L,'tay',tay.mean(0))
def ong(n,mt,muc,ng=28,mu=2.):
    P,F=[],[]
    for s_,a_,b_ in muc:
        for i in range(ng):
            t_=2*math.pi*i/ng;c,s2=math.cos(t_),math.sin(t_);e=2/mu;P.append(p0+D*s_+R*(a_*math.copysign(abs(c)**e,c))+T*(b_*math.copysign(abs(s2)**e,s2)))
    for j in range(len(muc)-1):
        for i in range(ng):F.append((j*ng+i,j*ng+(i+1)%ng,(j+1)*ng+(i+1)%ng,(j+1)*ng+i))
    F+= [tuple(range(ng))[::-1],tuple((len(muc)-1)*ng+i for i in range(ng))];return luoi(n,P,F,mt)
mv=mat('Vang',(.75,.42,.11),1,.28)[0];mg=mat('Da',(.05,.02,.012),0,.55)[0];mt_=mat('Thep',(.36,.37,.40),1,.27)[0]
u=L/447. # mét mỗi điểm ảnh dọc gươm
ong('Doc',mv,[(14*u,.002,.002),(16*u,.012,.012),(24*u,.018,.018),(31*u,.014,.014),(35*u,.011,.011)])
ong('Chuoi',mg,[(q*u,.0125+.0014*math.cos(q*.9),.0105+.0014*math.cos(q*.9)) for q in range(34,99)])
ong('Chan',mv,[(95*u,.014,.013),(98*u,.040,.015),(101*u,.062,.013),(105*u,.066,.012),(109*u,.052,.014),(113*u,.030,.012),(118*u,.026,.009)])
bl=[];ng=8;le=L;P,F=[],[]
for j,s_ in enumerate(np.r_[np.linspace(114*u,le*.86,24),np.linspace(le*.86,le,10)[1:]]):
    w=.034-.005*(s_/le);w*=1 if s_<le*.86 else max(.0,1-((s_-le*.86)/(le*.14))**1.25);h_=.0055*min(1,w/.02);pr=[(w,0),(w*.72,h_*.55),(w*.16,h_),(0,h_*.55),(-w*.16,h_),(-w*.72,h_*.55),(-w,0),(-w*.72,-h_*.55),(-w*.16,-h_),(0,-h_*.55),(w*.16,-h_),(w*.72,-h_*.55)]
    P+=[p0+D*s_+R*a_+T*b_ for a_,b_ in pr]
n_=len(P)//12;F=[(j*12+i,j*12+(i+1)%12,(j+1)*12+(i+1)%12,(j+1)*12+i) for j in range(n_-1) for i in range(12)];luoi('Luoi',P,F,mt_,sm=False)
# ---- bục đá và ánh sáng
m,t,b=mat('Da2',(.10,.085,.08),0,.7);N=t.nodes;nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=9;nz.inputs['Detail'].default_value=8;bp=N.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.03;bp.inputs['Strength'].default_value=.5;t.links.new(nz.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal'])
bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=.62,depth=.09,location=(0,0,-.047));q=bpy.context.object;q.name='Buc';q.data.materials.append(m);z=q.modifiers.new('v','BEVEL');z.width=.012;z.segments=3
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.30,.27,.27,1);w.node_tree.nodes['Background'].inputs[1].default_value=.9
piv=bpy.data.objects.new('Den',None);sc.collection.objects.link(piv);tg=bpy.data.objects.new('Nham',None);tg.location=(0,0,1);sc.collection.objects.link(tg)
def den(p,e,z,c):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=z;l.color=c;q=bpy.data.objects.new('l',l);sc.collection.objects.link(q);q.location=p;q.parent=piv;r=q.constraints.new('TRACK_TO');r.target=tg
den((-1.7,-2.6,2.7),105,1.2,(1,.93,.85));den((2.4,-1.8,1.4),32,2,(.8,.88,1));den((1.6,2.2,2.6),85,.9,(1,.80,.6));den((-2.0,1.9,2.0),80,.9,(.7,.82,1))
sc.render.engine='CYCLES';sc.cycles.samples=SM;sc.cycles.use_denoising=True;sc.cycles.adaptive_threshold=.03;sc.view_settings.view_transform='Standard';sc.view_settings.exposure=0;sc.render.film_transparent=True;sc.render.threads_mode='FIXED';sc.render.threads=8
c=bpy.data.cameras.new('c');k=bpy.data.objects.new('c',c);sc.collection.objects.link(k);sc.camera=k
G_={'truoc':(0,.86,2.12,.80),'cheo':(38,.86,2.12,.80),'ben':(90,.86,2.12,.80),'sau':(180,.86,2.12,.80),'cheosau':(215,.86,2.12,.80),'mat':(8,1.50,.50,1.0),'nua':(18,1.25,1.0,.8)}
bpy.ops.wm.save_as_mainfile(filepath='C:/gogo/art-source/mau-8/dep-nhat/trung-trac.blend',compress=True)
for n in SHOT:
    g,z,cao,ti=G_[n];r=math.radians(g);kc=5.2;c.sensor_fit='VERTICAL';c.angle_y=2*math.atan(cao/2/kc);k.location=(kc*math.sin(r)+(hx if n=='mat' else 0),-kc*math.cos(r),z+.12);k.rotation_euler=(math.pi/2-math.atan(.12/kc),0,r);piv.rotation_euler=(0,0,r)
    sc.render.resolution_y=int(1800*RS);sc.render.resolution_x=int(1800*RS*ti);sc.render.filepath=f'{OUT}/{n}.png';bpy.ops.render.render(write_still=True)
if len(a)>4:                                   # quay vòng
    nv_=int(a[4]);g,z,cao,ti=G_['truoc'];c.angle_y=2*math.atan(cao/2/5.2);sc.cycles.samples=16;sc.render.resolution_y=800;sc.render.resolution_x=720;sc.render.film_transparent=False;w.node_tree.nodes['Background'].inputs[0].default_value=(.13,.11,.11,1)
    for i in range(nv_):
        r=2*math.pi*i/nv_;k.location=(5.2*math.sin(r),-5.2*math.cos(r),z+.12);k.rotation_euler=(math.pi/2-math.atan(.12/5.2),0,r);piv.rotation_euler=(0,0,r);sc.render.filepath=f'{OUT}/v{i:03d}.png';bpy.ops.render.render(write_still=True)
