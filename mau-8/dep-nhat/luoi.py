import bpy,sys,time
a,b,n=sys.argv[sys.argv.index('--')+1:];t=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=a);o=[x for x in bpy.data.objects if x.type=='MESH'][0]
bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=1e-6);bpy.ops.object.mode_set(mode='OBJECT')
m=o.modifiers.new('d','DECIMATE');m.ratio=int(n)/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0008);bpy.ops.object.mode_set(mode='OBJECT')
o.data.materials.clear();mt=bpy.data.materials.new('m');mt.use_nodes=True;o.data.materials.append(mt)
bpy.ops.export_scene.gltf(filepath=b,use_selection=True,export_materials='EXPORT',export_normals=False);print('XONG',len(o.data.polygons),len(o.data.uv_layers),round(time.time()-t))
