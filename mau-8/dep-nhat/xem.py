import bpy
for o in bpy.data.objects:
    print('##',o.name,o.type,len(o.data.vertices) if o.type=='MESH' else '',len(o.data.polygons) if o.type=='MESH' else '',[m.type for m in o.modifiers],o.matrix_world.to_translation(),[g.name for g in o.vertex_groups][:30],list(o.data.shape_keys.key_blocks.keys()) if o.type=='MESH' and o.data.shape_keys else '',o.data.uv_layers.keys() if o.type=='MESH' else '')
