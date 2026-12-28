import bpy,sys
src,out,n=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
o=max((o for o in bpy.context.scene.objects if o.type=='MESH' and o.vertex_groups),key=lambda o:len(o.data.vertices))
bpy.context.view_layer.objects.active=o; o.select_set(True)
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.00005); bpy.ops.object.mode_set(mode='OBJECT')
print('GOP',len(o.data.vertices),len(o.data.polygons))
me=o.data
# giữ mặt và tay kỹ hơn thân
g=o.vertex_groups.new(name='GIU'); hd={o.vertex_groups[k].index for k in('Head','LeftHand','RightHand') if k in o.vertex_groups}
for v in me.vertices:
    w=sum(x.weight for x in v.groups if x.group in hd); s=sum(x.weight for x in v.groups if o.vertex_groups[x.group].name.startswith('Skirt')); g.add([v.index],max(.02,1-.45*w-.5*s),'REPLACE')
m=o.modifiers.new('d','DECIMATE'); m.ratio=float(n)/len(me.polygons); m.vertex_group='GIU'; m.vertex_group_factor=1.2; m.use_collapse_triangulate=True
while o.modifiers[0]!=m: bpy.ops.object.modifier_move_up(modifier='d')
bpy.ops.object.modifier_apply(modifier='d'); o.vertex_groups.remove(o.vertex_groups['GIU'])
bpy.ops.object.shade_smooth_by_angle(angle=1.2)
print('SAU',len(me.vertices),len(me.polygons))
bpy.ops.export_scene.gltf(filepath=out,export_animations=False,export_image_format='NONE',export_yup=True)
