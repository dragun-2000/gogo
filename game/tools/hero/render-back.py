"""Chụp mặt lưng thô của khối 3D để vẽ lại. Chạy trong thư mục làm việc: blender -b -P render-back.py -- TÊN...
Đọc m-TÊN/model.glb, ghi lung/TÊN-khoi.png. Góc máy ở đây phải khớp với bake-texture.py."""
import os
import bpy,sys,math
a=sys.argv[sys.argv.index('--')+1:]
for k in a:
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=f'm-{k}/model.glb')
    o=[x for x in s.objects if x.type=='MESH'][0];zs=[(o.matrix_world@v.co).z for v in o.data.vertices];h=max(zs)-min(zs);q=h/1.1755
    s.render.engine='BLENDER_WORKBENCH';s.display.shading.light='STUDIO';s.display.shading.color_type='TEXTURE';s.view_settings.view_transform='Standard';s.view_settings.exposure=.9
    s.render.resolution_x=832;s.render.resolution_y=1216;s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA'
    c=bpy.data.cameras.new('c');c.sensor_fit='VERTICAL';c.angle=2*math.atan(math.tan(math.radians(20))*.9);C=bpy.data.objects.new('c',c);s.collection.objects.link(C);s.camera=C
    C.location=(0,1.9*q,(max(zs)+min(zs))/2);C.rotation_euler=(math.pi/2,0,math.pi);s.render.filepath=os.path.abspath(f'lung/{k}-khoi.png');bpy.ops.render.render(write_still=True)
