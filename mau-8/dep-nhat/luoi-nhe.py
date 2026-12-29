import bpy,sys,bmesh
a,b,n=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=a);o=[x for x in bpy.data.objects if x.type=='MESH'][0]
bpy.context.view_layer.objects.active=o;o.select_set(True);E=lambda m:bpy.ops.object.mode_set(mode=m)
E('EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-6);E('OBJECT')
m=o.modifiers.new('d','DECIMATE');m.ratio=int(n)/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier='d')
E('EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.2,island_margin=.002);E('OBJECT')
# khuôn mặt được nhiều chỗ hơn trong ảnh màu: phóng to toạ độ dán của phần đầu rồi xếp lại
me=o.data;uv=me.uv_layers.active.data;zs=[v.co.z for v in me.vertices];z1=max(zs);z0=min(zs);cao=z1-z0;dem=0
for p in me.polygons:
    c=p.center;h=(c.z-z0)/cao
    k=2.3 if h>.83 and p.normal.y<.25 else 1.0      # Blender: mặt nhìn -y
    dem+=k>1
    for l in p.loop_indices:uv[l].uv=uv[l].uv*k
# đảo bị cắt giữa vùng to và nhỏ: tách bằng đường nối
bm=bmesh.new();bm.from_mesh(me);L=bm.loops.layers.uv.active
for e in bm.edges:
    if len(e.link_faces)==2:
        q=[{l.vert.index:l[L].uv.copy() for l in f.loops} for f in e.link_faces];e.seam=any((q[0][v.index]-q[1][v.index]).length>1e-6 for v in e.verts)
bm.to_mesh(me);bm.free()
E('EDIT');bpy.context.tool_settings.mesh_select_mode=(False,False,True);bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,margin=.0025,scale=True,shape_method='AABB');E('OBJECT')
o.data.materials.clear();mt=bpy.data.materials.new('m');mt.use_nodes=True;o.data.materials.append(mt)
bpy.ops.export_scene.gltf(filepath=b,use_selection=True,export_materials='EXPORT',export_normals=False);U=[x.uv for x in o.data.uv_layers.active.data];print('XONG',len(o.data.polygons),'đầu',dem,'uv',min(u.x for u in U),max(u.x for u in U),max(u.y for u in U))
