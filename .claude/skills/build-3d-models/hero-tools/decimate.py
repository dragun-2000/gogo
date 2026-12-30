"""Rút lưới, trải UV: blender -b -P decimate.py -- VAO.glb RA.glb SO_MAT. Mặt người giữ dày hơn; phần mặt chiếm nhiều chỗ trên ảnh màu hơn."""
import bpy,sys,os,numpy as np
a=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=os.path.abspath(a[0]));o=next(x for x in bpy.data.objects if x.type=='MESH');bpy.context.view_layer.objects.active=o;o.select_set(True)
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-5);bpy.ops.object.mode_set(mode='OBJECT')
z=np.load(a[0][:-4]+'.npz');s,tx,ty,k=z['k'];P=z['P'];c=P[:,:2].mean(0);R=np.ptp(P[:,1])/2
g=o.vertex_groups.new(name='nhe');V=np.array([v.co for v in o.data.vertices]);w=1/(1-k*-V[:,1]);x=tx+s*V[:,0]*w;y=ty-s*V[:,2]*w;d=np.hypot(x-c[0],y-c[1])/R
mat=(d<1.15)&(-V[:,1]>P[:,2].min()+z['x'][0]-.12)
for i in range(len(V)):g.add([i],.55 if mat[i] else 1.,'REPLACE')
m=o.modifiers.new('d','DECIMATE');m.ratio=int(a[2])/len(o.data.polygons);m.vertex_group='nhe';m.vertex_group_factor=1.;bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.003);bpy.ops.object.mode_set(mode='OBJECT')
for p in o.data.polygons:p.use_smooth=True
mt=bpy.data.materials.new('m');mt.use_nodes=True;mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.8,.7,.6,1);o.data.materials.clear();o.data.materials.append(mt);print('MAT',len(o.data.polygons));bpy.ops.export_scene.gltf(filepath=os.path.abspath(a[1]))
