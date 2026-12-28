"""Đóng gói một anh hùng đã gắn xương thành JSON cho game. Chạy trong Blender:
   blender -b -P pack-hero.py -- character.blend RA.json [--faces 9000] [--tex 1024]
   thêm --clips RA.json để xuất ba động tác chung (run, idle, jump) thay cho hình
Mọi xương trong game đều đặt thẳng theo trục thế giới, nên động tác chỉ là góc xoay so với dáng chữ A
và dùng chung cho mọi anh hùng."""
import bpy, sys, json, base64, os, tempfile
import numpy as np
from mathutils import Matrix, Quaternion
a = sys.argv[sys.argv.index('--') + 1:]
def opt(n, d):
    if n in a: i = a.index(n); v = a[i + 1]; del a[i:i + 2]; return v
    return d
faces, tex, clips = int(opt('--faces', 9000)), int(opt('--tex', 1024)), opt('--clips', None)
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(a[0]))
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); mesh = next(o for o in bpy.data.objects if o.type == 'MESH')
BONES = [b.name for b in arm.data.bones]
Y = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0)))          # Blender (z lên) -> three.js (y lên, mặt nhìn +z)
b64 = lambda x: base64.b64encode(x.tobytes()).decode()

if clips:
    out = {}
    rest = {n: arm.data.bones[n].matrix_local.to_3x3() for n in BONES}; h0 = arm.data.bones['Hips'].head_local.z
    def sample(name):
        act = next(x for x in bpy.data.actions if x.name.split('.')[0] == name)
        for t in arm.animation_data.nla_tracks: t.mute = True
        arm.animation_data.action = act
        if hasattr(act, 'slots') and len(act.slots): arm.animation_data.action_slot = act.slots[0]
        f0, f1 = map(int, act.frame_range); Q, H = [], []
        for f in range(f0, f1 + 1):
            bpy.context.scene.frame_set(f); q = []
            for n in BONES:
                m = arm.pose.bones[n].matrix.to_3x3() @ rest[n].inverted(); u = (Y @ m @ Y.transposed()).to_quaternion(); q.append([u.x, u.y, u.z, u.w])
            Q.append(q); H.append(arm.pose.bones['Hips'].head.z - h0)
        Q = np.array(Q)
        for i in range(1, len(Q)): Q[i][(Q[i] * Q[i - 1]).sum(-1) < 0] *= -1
        return Q, np.array(H)
    def put(name, Q, H, dt):
        Q = Q / np.linalg.norm(Q, axis=-1, keepdims=True)
        out[name] = dict(n=len(Q), dt=round(dt, 5), q=b64(np.round(Q * 32767).astype(np.int16)), y=np.round(H, 4).tolist())
    fps = 30
    Q, H = sample('run')                                 # cắt đúng một vòng hai bước rồi nối đầu với cuối
    d = lambda i, j: np.minimum(((Q[i] - Q[j]) ** 2).sum(-1), ((Q[i] + Q[j]) ** 2).sum(-1)).sum()
    i, j = min(((i, j) for i in range(len(Q)) for j in range(i + 17, min(i + 27, len(Q)))), key=lambda p: d(*p))
    n = j - i; k = np.arange(n)[:, None, None] / n; e = Q[j].copy(); e[(e * Q[i]).sum(-1) < 0] *= -1
    put('run', Q[i:j] + (Q[i] - e) * k, H[i:j] + (H[i] - H[j]) * k[:, 0, 0], 1 / fps); print('RUN vòng', i, j, 'lệch', round(float(d(i, j)), 4))
    Q, H = sample('idle'); s = slice(0, len(Q) - 20, 5); w = np.linspace(0, 1, len(Q[s]))[:, None, None]; e = Q[s][-1].copy(); e[(e * Q[0]).sum(-1) < 0] *= -1
    put('idle', Q[s] + (Q[0] - e) * w, H[s] * 0 + H.mean(), 5 / fps)
    Q, H = sample('jump'); p = int(H.argmax()); lo = p
    while lo > 1 and H[lo - 1] < H[lo]: lo -= 1
    up = [x for x in range(lo, p) if H[x] > H[lo] + .35 * (H[p] - H[lo])][0]; m = p - up; s = slice(max(0, p - m - 1), p + m + 2); print('JUMP', s)
    put('jump', Q[s], H[s] * 0, 1 / fps)
    json.dump(dict(bones=BONES, clip=out), open(clips, 'w'), separators=(',', ':')); print('CLIPS', {k: v['n'] for k, v in out.items()}, os.path.getsize(clips)); sys.exit()

arm.data.pose_position = 'REST'; bpy.context.view_layer.update()
bpy.context.view_layer.objects.active = mesh
nf = sum(len(p.vertices) - 2 for p in mesh.data.polygons)
if nf > faces:
    m = mesh.modifiers.new('g', 'DECIMATE'); m.ratio = faces / nf; m.use_collapse_triangulate = True
    while mesh.modifiers[0].name != 'g': bpy.ops.object.modifier_move_up(modifier='g')
    bpy.ops.object.modifier_apply(modifier='g')
me = mesh.data; me.calc_loop_triangles(); M = mesh.matrix_world
P = np.array([Y @ (M @ v.co) for v in me.vertices]); N = np.array([Y @ v.normal for v in me.vertices])
gi = {g.index: BONES.index(g.name) for g in mesh.vertex_groups if g.name in BONES}; W = np.zeros((len(P), len(BONES)))
for v in me.vertices:
    for g in v.groups:
        if g.group in gi: W[v.index, gi[g.group]] = g.weight
J = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, J, 1); w[w.sum(1) < 1e-6, 0] = 1; w /= w.sum(1, keepdims=True)
w8 = np.floor(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
uv = me.uv_layers.active.data; key, vs, tri = {}, [], []
for t in me.loop_triangles:
    for v, l in zip(t.vertices, t.loops):
        u = uv[l].uv; k = (v, round(u[0] * 4096), round(u[1] * 4096))
        if k not in key: key[k] = len(vs); vs.append((v, u[0], u[1]))
        tri.append(key[k])
v = np.array([x[0] for x in vs]); U = np.clip(np.array([x[1:] for x in vs]), 0, 1)
assert len(vs) < 65536
heads = np.array([Y @ arm.data.bones[n].head_local for n in BONES])
im = next(n.image for m in me.materials for n in m.node_tree.nodes if n.type == 'TEX_IMAGE'); im.scale(tex, tex)
f = os.path.join(tempfile.mkdtemp(), 't.webp'); sc = bpy.context.scene; sc.render.image_settings.file_format = 'WEBP'; sc.render.image_settings.quality = 82; sc.render.image_settings.color_mode = 'RGB'
sc.view_settings.view_transform = 'Standard'; im.save_render(f, scene=sc)
json.dump(dict(nv=len(v), heads=np.round(heads, 4).tolist(), parent=[BONES.index(b.parent.name) if b.parent else -1 for b in arm.data.bones],
    p=b64(np.round(P[v] * 16000).astype(np.int16)), n=b64(np.round(N[v] * 127).astype(np.int8)), u=b64(np.round(U * 65535).astype(np.uint16)),
    j=b64(J[v].astype(np.uint8)), w=b64(w8[v].astype(np.uint8)), i=b64(np.array(tri, np.uint16)),
    img='data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode()), open(a[1], 'w'), separators=(',', ':'))
print('PACK', a[1], 'đỉnh', len(v), 'mặt', len(tri) // 3, 'cao', round(float(np.ptp(P[:, 1])), 2), 'KB', os.path.getsize(a[1]) // 1024, 'ảnh KB', os.path.getsize(f) // 1024)
