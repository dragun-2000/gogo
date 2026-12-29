import bpy,sys,math
a=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=a[0]);o=[x for x in bpy.data.objects if x.type=='MESH'][0]
for p in o.data.polygons:p.use_smooth=True
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=True;s.render.resolution_x=520;s.render.resolution_y=900
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.37,.4,1)
def L(p,e,z):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=z;q=bpy.data.objects.new('l',l);s.collection.objects.link(q);q.location=p;c=q.constraints.new('TRACK_TO');c.target=o
L((-2,-3,3),180,1.5);L((2.5,2,2.5),160,1)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=1.9;k=bpy.data.objects.new('c',c);s.collection.objects.link(k);s.camera=k
cl=bpy.data.materials.new('c');cl.use_nodes=True;cl.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.55,.5,.46,1);mt=o.data.materials[0]
for i,(g,kl) in enumerate([(0,1),(0,0),(35,1),(35,0),(180,1),(270,0)]):
    r=math.radians(g);k.location=(5*math.sin(r),-5*math.cos(r),.87);k.rotation_euler=(math.pi/2,0,r);o.data.materials[0]=cl if kl else mt;s.render.filepath=f'{a[1]}{i}.png';bpy.ops.render.render(write_still=True)
