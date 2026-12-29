# check_cloth.py : blender -b character.blend -P check_cloth.py -- clip[:f0:f1] ... : for every frame, how many leg/shoe points have crossed the skirt cloth, and by how much
import bpy,sys,numpy as np
from mathutils import Vector; from mathutils.bvhtree import BVHTree
a=sys.argv[sys.argv.index("--")+1:]; sc=bpy.context.scene; me=bpy.data.objects["Character"]; arm=bpy.data.objects["Armature"]; gn={g.index:g.name for g in me.vertex_groups}
sk=np.zeros(len(me.data.vertices),bool); lg=sk.copy(); ft=sk.copy(); hd=np.zeros(len(sk),bool)
for v in me.data.vertices:
    d={gn[g.group]:g.weight for g in v.groups}; s=sum(w for n,w in d.items() if n.startswith("Skirt")); l=sum(w for n,w in d.items() if n.endswith(("Leg","Foot"))); sk[v.index]=s>.3; lg[v.index]=l>.6 and s==0; ft[v.index]=d.get("LeftFoot",0)+d.get("RightFoot",0)>.5
mx_=float(np.median([q.co.x for q in me.data.vertices])); lf=np.array([v.co.x>mx_ for v in me.data.vertices]); F=[tuple(p.vertices) for p in me.data.polygons]; Fs=[f for f in F if all(sk[i] for i in f)]; li=np.flatnonzero(lg)[::3]; fps=30
for t in arm.animation_data.nla_tracks: t.mute=True
for it in a:
    c,*r=it.split(":"); act=bpy.data.actions[c]; arm.animation_data.action=act; arm.animation_data.action_slot=act.slots[0]; f0,f1=(int(r[0]),int(r[1])) if r else (int(act.frame_range[0]),int(act.frame_range[1])); out=[]; ax=0
    for f in range(f0,f1):
        sc.frame_set(f); ev=me.evaluated_get(bpy.context.evaluated_depsgraph_get()); m=ev.to_mesh(); co=np.empty(len(m.vertices)*3); m.vertices.foreach_get("co",co); co=co.reshape(-1,3); ev.to_mesh_clear()
        bv=BVHTree.FromPolygons([tuple(x) for x in co],Fs); AN={q:np.array(arm.pose.bones[n+'Foot'].head) for q,n in (('L','Left'),('R','Right'))}; K={q:np.array(arm.pose.bones[n+'Leg'].head) for q,n in (('L','Left'),('R','Right'))}; bad=0; wf=0; dep=0
        for i in li:
            p=co[i]; q='L' if lf[i] else 'R'; kn,an=K[q],AN[q]
            if ft[i]: c0=an
            else: ab=an-kn; c0=kn+np.clip((p-kn)@ab/(ab@ab),0,1)*ab
            d=p-c0; L=np.linalg.norm(d)                    # from the bone out to the skin: cloth in between = the skin has come through
            if L<.02: continue
            h=bv.ray_cast(Vector(c0),Vector(d/L),L-.002)
            if h[0] is not None: bad+=1; wf+=ft[i]; dep=max(dep,L-h[3])
        for q in 'LR':                                    # and the bone itself, knee to ankle
            d=AN[q]-K[q]; L=np.linalg.norm(d); h=bv.ray_cast(Vector(K[q]),Vector(d/L),L)
            if h[0] is not None: ax+=1
        out.append((bad,wf,dep))
    o=np.array(out); print(f"POKE {c}: frames with any {int((o[:,0]>0).sum())}/{len(o)}, worst {int(o[:,0].max())} of {len(li)} points (feet {int(o[:,1].max())}) at frame {f0+int(o[:,0].argmax())}, mean {o[:,0].mean():.1f}, shin bone through cloth in {ax} leg-frames")
