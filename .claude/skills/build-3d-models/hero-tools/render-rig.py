"""Chụp nhân vật đã gắn xương: dáng nghỉ và vài khung chạy, nhìn trước/chéo/bên/sau. blender -b -P render-rig.py -- character.blend RA.png"""
import bpy,sys,math,os
a=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.open_mainfile(filepath=os.path.abspath(a[0]));s=bpy.context.scene;arm=next(o for o in bpy.data.objects if o.type=='ARMATURE')
s.render.engine='BLENDER_WORKBENCH';d=s.display.shading;d.light='FLAT';d.color_type='TEXTURE';s.view_settings.view_transform='Standard'
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=2.05;k=bpy.data.objects.new('c',cam);s.collection.objects.link(k);s.camera=k;s.render.resolution_x,s.render.resolution_y=400,680;s.render.resolution_percentage=100;s.render.film_transparent=False
for t in arm.animation_data.nla_tracks:t.mute=True
def act(n):
    x=next(x for x in bpy.data.actions if x.name.split('.')[0]==n);arm.animation_data.action=x
    if hasattr(x,'slots') and len(x.slots):arm.animation_data.action_slot=x.slots[0]
i=0
for che,fr,goc in [('REST',0,[0,45,90,180]),('POSE',4,[0,45,90,180]),('POSE',10,[0,45,90,180])]:
    arm.data.pose_position=che;act('run');s.frame_set(fr);bpy.context.view_layer.update();h=arm.pose.bones['Hips'].head
    for t in goc:
        t=math.radians(t);k.location=(h.x+math.sin(t)*5,h.y-math.cos(t)*5,.93);k.rotation_euler=(math.pi/2,0,t);s.render.filepath=os.path.abspath(f'_c{i}.png');bpy.ops.render.render(write_still=True);i+=1
