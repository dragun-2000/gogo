"""Chụp khối trần (chưa màu) để soi hình: blender -b -P clay.py -- KHOI.glb RA.png. 5 góc toàn thân + 3 góc mặt."""
import bpy,sys,math,os
from mathutils import Vector
import numpy as np
a=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=os.path.abspath(a[0]))
o=next(x for x in bpy.data.objects if x.type=='MESH')
for p in o.data.polygons:p.use_smooth=True
bpy.context.view_layer.update();P=np.array([o.matrix_world@v.co for v in o.data.vertices]);lo,hi=P.min(0),P.max(0);c=(lo+hi)/2;h=hi[2]-lo[2];print('KHUNG',lo,hi)
s=bpy.context.scene;s.render.engine='BLENDER_WORKBENCH';d=s.display.shading;d.light='STUDIO';d.show_cavity=True;d.cavity_type='BOTH';d.color_type='SINGLE';d.single_color=(.75,.72,.68)
s.world=bpy.data.worlds.new('w');s.render.film_transparent=False;s.view_settings.view_transform='Standard'
cam=bpy.data.cameras.new('c');cam.type='ORTHO';k=bpy.data.objects.new('c',cam);s.collection.objects.link(k);s.camera=k
def chup(t,z,x,sc,W,H,f):
    s.render.resolution_x,s.render.resolution_y=W,H;cam.ortho_scale=sc;t=math.radians(t);k.location=(x+math.sin(t)*5,c[1]-math.cos(t)*5,z);k.rotation_euler=(math.pi/2,0,t);s.render.filepath=os.path.abspath(f);bpy.ops.render.render(write_still=True)
for i,t in enumerate([0,45,90,180,-90]):chup(t,c[2],c[0],h*1.06,480,880,f'_a{i}.png')
top=P[P[:,2]>hi[2]-h*.2];
for i,t in enumerate([0,40,90]):chup(t,hi[2]-h*.13,top[:,0].mean(),h*.3,600,600,f'_b{i}.png')
import subprocess
