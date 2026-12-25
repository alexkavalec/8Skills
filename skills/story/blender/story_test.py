# test shot from the "text from yourself" story (shots 12 and 13: the walk and the dropped bag) in the Blender pipeline:
# baked street + rigged animated characters, exported as one glTF that view_shot.html plays in three.js.
# story (three.js) coords -> Blender: X = -x, Y = z, Z = y.   usage: blender -b -P story_test.py -- <outdir> [bake=k/n] [export]
import bpy, sys, os, math, json, time
from mathutils import Vector
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'street_poc.py')).read()
exec(compile(_src[:_src.index("bench = join(")], 'poc_head', 'exec'), globals())
B = lambda x, y, z: (-x, z, y)                 # story -> blender
# ---- the story's stop: bench, sign, cafe tables with umbrellas, bollards, hedges
static.append(join([box('seat', B(-5.2, 0.5, -1.0), (0.55, 1.8, 0.1), M['wood'], 0.02), box('back', B(-5.48, 0.85, -1.0), (0.08, 1.8, 0.5), M['wood'], 0.02)] + [box('leg', B(-5.2, 0.25, -1.0 + s * 0.8), (0.5, 0.08, 0.5), M['metal']) for s in (-1, 1)], 'bench'))
static.append(join([cyl('sp', B(-6.0, 1.4, -1.2), 0.04, 2.8, M['metal'], 10), box('plate', B(-6.0, 2.7, -1.2), (0.1, 1.3, 0.5), M['black'], 0.03)], 'sign'))
umb = mat('umb', (0.12, 0.3, 0.75), 0.8)
for tx, tz in ((-7.0, 0.0), (-7.1, -4.0)):
    parts = [cyl('top', B(tx, 0.98, tz), 0.7, 0.07, M['wood']), cyl('pole', B(tx, 1.25, tz), 0.03, 2.5, M['metal'], 8)]
    bpy.ops.mesh.primitive_cone_add(location=B(tx, 2.55, tz), radius1=1.5, radius2=0.05, depth=0.45, vertices=16); cn = bpy.context.object; cn.data.materials.append(umb); parts.append(cn)
    for a in (0.7, 3.8): parts.append(box('chair', B(tx + math.cos(a) * 1.05, 0.28, tz + math.sin(a) * 1.05), (0.45, 0.45, 0.55), M['wood'], 0.03))
    static.append(join(parts, 'table'))
for s in (-1, 1):
    for z in range(20, -80, -9): static.append(cyl('bollard', B(s * 3.98, 0.36, z), 0.08, 0.72, M['metal'], 10))
    for z in (14, 4, -8, -20):
        planter = [box('pl', B(s * 8.25, 0.28, z), (0.7, 0.55, 1.8), M['wood'], 0.04)] + [sph('h', B(s * 8.25, 0.75, z + k * 0.45), 0.36, M['leaf' if k % 2 else 'leaf2'], 2) for k in (-1.5, -0.5, 0.5, 1.5)]
        static.append(join(planter, 'planter'))
exec(compile(_src[_src.index("# ---------- world: morning sky"):_src.index("# ---------- rigged boxy character")], 'poc_world', 'exec'), globals())
tm('story street built')

# ---- rigged characters
FPS = 30; sc.render.fps = FPS
def make_char(name, top, bottom, skin_c, hair_c, long_hair=False, scarf=None, scale=1.0):
    mt = mat('top_' + name, top, 0.8); mb = mat('bot_' + name, bottom, 0.8); ms = mat('skin_' + name, skin_c, 0.55); mh = mat('hair_' + name, hair_c, 0.7)
    arm = bpy.data.armatures.new(name); ao = bpy.data.objects.new('rig_' + name, arm); sc.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao
    bpy.ops.object.mode_set(mode='EDIT'); eb = arm.edit_bones
    def bone(n, head, tail, par=None):
        b = eb.new(n); b.head = head; b.tail = tail
        if par: b.parent = eb[par]
    bone('hips', (0, 0, 0.8), (0, 0, 0.95)); bone('spine', (0, 0, 0.95), (0, 0, 1.4), 'hips'); bone('head', (0, 0, 1.5), (0, 0, 1.9), 'spine')
    for s, n in ((1, 'L'), (-1, 'R')):
        bone('thigh' + n, (s * 0.15, 0, 0.8), (s * 0.15, 0, 0.4), 'hips'); bone('shin' + n, (s * 0.15, 0, 0.4), (s * 0.15, 0, 0.05), 'thigh' + n)
        bone('uarm' + n, (s * 0.38, 0, 1.35), (s * 0.38, 0, 1.05), 'spine'); bone('farm' + n, (s * 0.38, 0, 1.05), (s * 0.38, 0, 0.8), 'uarm' + n)
    bpy.ops.object.mode_set(mode='OBJECT')
    def part(n, loc, size, m, bn, bevel=0.03):
        o = box(n, loc, size, m, bevel); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
        o.parent = ao; o.parent_type = 'BONE'; o.parent_bone = bn; o.matrix_world = o.matrix_world; return o
    part('hip', (0, 0, 0.88), (0.46, 0.3, 0.18), mb, 'hips'); part('torso', (0, 0, 1.2), (0.6, 0.33, 0.62), mt, 'spine', 0.05); part('neck', (0, 0, 1.55), (0.16, 0.16, 0.12), ms, 'head', 0.02)
    part('head', (0, 0, 1.82), (0.56, 0.5, 0.54), ms, 'head', 0.07); part('hairtop', (0, -0.03, 2.05), (0.6, 0.54, 0.16), mh, 'head', 0.05)
    if long_hair: part('hairback', (0, -0.26, 1.78), (0.62, 0.1, 0.6), mh, 'head', 0.04); [part('hairside', (s * 0.3, -0.08, 1.7), (0.1, 0.36, 0.7), mh, 'head', 0.04) for s in (-1, 1)]
    if scarf: part('scarf', (0, 0, 1.52), (0.5, 0.36, 0.14), mat('scarf_' + name, scarf, 0.8), 'spine', 0.05)
    for s, n in ((1, 'L'), (-1, 'R')):
        part('th' + n, (s * 0.15, 0, 0.6), (0.2, 0.22, 0.42), mb, 'thigh' + n); part('sh' + n, (s * 0.15, 0, 0.22), (0.18, 0.2, 0.36), mb, 'shin' + n); part('ft' + n, (s * 0.15, 0.05, 0.05), (0.2, 0.3, 0.1), M['black'], 'shin' + n)
        part('ua' + n, (s * 0.38, 0, 1.2), (0.16, 0.18, 0.34), mt, 'uarm' + n); part('fa' + n, (s * 0.38, 0, 0.92), (0.15, 0.16, 0.3), mt, 'farm' + n); part('hd' + n, (s * 0.38, 0, 0.72), (0.12, 0.12, 0.12), ms, 'farm' + n, 0.02)
    for s in (-1, 1): part('eye', (s * 0.12, 0.255, 1.86), (0.1, 0.02, 0.12), M['white'], 'head', 0.01); part('pup', (s * 0.12, 0.27, 1.86), (0.05, 0.02, 0.06), M['black'], 'head', 0.005)
    ao.scale = (scale, scale, scale)
    bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='POSE')
    for b in ao.pose.bones: b.rotation_mode = 'XYZ'
    bpy.ops.object.mode_set(mode='OBJECT'); return ao
you = make_char('you', (0.08, 0.22, 0.62), (0.05, 0.06, 0.15), (0.72, 0.46, 0.32), (0.05, 0.04, 0.04))
her = make_char('her', (0.85, 0.62, 0.12), (0.06, 0.06, 0.14), (0.93, 0.72, 0.58), (0.35, 0.18, 0.1), long_hair=True, scarf=(0.7, 0.12, 0.2), scale=0.92)
bagm = mat('bag', (0.62, 0.4, 0.24), 0.75); bag = join([box('bb', (0, 0, -0.2), (0.32, 0.16, 0.36), bagm, 0.05), box('bt', (0, 0, -0.03), (0.3, 0.15, 0.06), M['white'], 0.02)], 'bag')
bus = join([box('bb', (0, 0, 1.75), (2.5, 9.2, 2.7), M['bus'], 0.35), box('bw', (0, 0, 2.2), (2.54, 8.0, 0.85), M['busw'], 0.2), box('bs', (0, 0, 1.2), (2.52, 9.22, 0.4), M['white'], 0.1)] + [cyl('w', (sx * 1.15, sy, 0.5), 0.5, 0.3, M['black'], 18) for sx in (-1, 1) for sy in (-3, 3)], 'bus')
for o in bus.data.polygons: pass
T = 8.8; NF = int(T * FPS); sc.frame_start, sc.frame_end = 1, NF + 1
def lerp(a, b, k): return a + (b - a) * k
def smooth(k): k = max(0, min(1, k)); return k * k * (3 - 2 * k)
def seg(t, t0, t1, a, b):                          # position along a straight path between times
    k = max(0, min(1, (t - t0) / (t1 - t0))); return (lerp(a[0], b[0], k), lerp(a[1], b[1], k))
def you_state(t):                                  # -> (x_s, z_s, yaw_deg_story, walking, recoil, bag)
    if t < 4.4: x, z = seg(t, 0, 4.4, (-4.55, 4.6), (-4.55, -1.6)); return x, z, 'dir', (0, -1), 1, 0, 0
    x, z = seg(t, 4.4, 6.4, (-4.2, 3.9), (-4.2, 1.2)); return x, z, 'dir', (0, -1), 1 if t < 6.4 else 0, 0, 0
def her_state(t):
    if t < 4.4: return -5.1, -50, 'dir', (0, 1), 0, 0, 1
    x, z = seg(t, 4.4, 6.45, (-5.1, -2.4), (-5.1, 0.3)); rec = smooth((t - 6.45) / 0.25) if t >= 6.45 else 0
    return x, z, 'dir', (0, 1), 1 if t < 6.45 else 0, rec, 1 if t < 6.45 else 0
def apply(ao, st, f, t, ph0):
    x, z, _, d, walk, rec, holdb = st; pb = ao.pose.bones; sw_ph = ph0 + t * 5.2
    ao.location = (-x, z, 0); ao.rotation_euler = (0, 0, math.atan2(-(-d[0]), d[1]) if False else math.atan2(d[0] * -1 * -1, d[1]) if False else math.atan2(-(-d[0]), d[1]))
    ao.keyframe_insert('location', frame=f); ao.keyframe_insert('rotation_euler', frame=f)
    sn = math.sin(sw_ph); cs = math.cos(sw_ph)
    for b in pb: b.rotation_euler = (0, 0, 0)
    pb['hips'].location = (0, 0, (abs(cs) * 0.035 - 0.02) * walk + math.sin(t * 2.2) * 0.004)
    for s, n in ((1, 'L'), (-1, 'R')):
        sw = math.sin(sw_ph + (0 if s > 0 else math.pi)); co = math.cos(sw_ph + (0 if s > 0 else math.pi))
        pb['thigh' + n].rotation_euler[0] = sw * 0.6 * walk; pb['shin' + n].rotation_euler[0] = max(0, -co) * 0.9 * walk
        pb['uarm' + n].rotation_euler[0] = -sw * 0.5 * walk; pb['farm' + n].rotation_euler[0] = (-0.25 - max(0, sw) * 0.2) * walk
        pb['uarm' + n].rotation_euler[2] = (0.06 * s + math.sin(t * 0.9 + s) * 0.02) * (1 - 0.0)
    if holdb: pb['uarmR'].rotation_euler[0] = -0.3; pb['farmR'].rotation_euler[0] = -0.75; pb['uarmR'].rotation_euler[2] = -0.05
    for s, n in ((1, 'L'), (-1, 'R')): pb['uarm' + n].rotation_euler[2] += s * 0.55 * rec; pb['uarm' + n].rotation_euler[0] -= 0.25 * rec; pb['farm' + n].rotation_euler[0] -= 0.6 * rec
    pb['spine'].rotation_euler = (0.05 * walk - 0.14 * rec + math.sin(t * 1.9) * 0.012, 0, math.sin(sw_ph) * 0.08 * walk)
    pb['head'].rotation_euler = (0.1 * rec, math.sin(t * 0.6 + ph0) * 0.1 * (1 - walk), 0)
    for b in pb: b.keyframe_insert('rotation_euler', frame=f)
    pb['hips'].keyframe_insert('location', frame=f)
for f in range(1, NF + 2):
    t = (f - 1) / FPS; apply(you, you_state(t), f, t, 0.0); apply(her, her_state(t), f, t, 1.3)
# bag: hangs from her right hand, then falls and bounces; the bus pulls away in the first shot
drop_t = 6.45; drop_f = int(drop_t * FPS) + 1; ground = Vector((4.8, 0.55, 0.37)); p0 = None
for f in range(1, NF + 2):
    t = (f - 1) / FPS; sc.frame_set(f); bpy.context.view_layer.update()
    if t < 4.4: bag.location = (0, -80, 0)
    elif t < drop_t:
        hp = her.matrix_world @ her.pose.bones['farmR'].tail; bag.location = (hp.x, hp.y, hp.z); p0 = Vector(bag.location)
    else:
        k = (t - drop_t) / 0.42
        if k < 1: bag.location = (lerp(p0.x, ground.x, k), lerp(p0.y, ground.y, k), lerp(p0.z, ground.z, k * k))
        else: bag.location = (ground.x, ground.y, ground.z + max(0, math.sin(min(1, (k - 1) / 0.8) * math.pi)) * 0.07 * max(0, 1 - (k - 1) / 0.8))
    bag.rotation_euler = (0, 0, 0.4) if t >= drop_t else (0, 0, 0); bag.keyframe_insert('location', frame=f); bag.keyframe_insert('rotation_euler', frame=f)
    q = min(1, t / 4.4); bus.location = (2.45, 0.4 + (-45 - 0.4) * q * q if t < 4.4 else -300, -0.22); bus.rotation_euler = (0, 0, math.pi); bus.keyframe_insert('location', frame=f); bus.keyframe_insert('rotation_euler', frame=f)
for o in (you, her, bag, bus):
    for fc in (o.animation_data.action.fcurves if hasattr(o.animation_data.action, 'fcurves') else []): pass
sc.frame_set(1)
cam.location = (5.2, 11.5, 1.55); cam.rotation_euler = (Vector((4.5, -1.0, 1.3)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
tm('animated')
exec(compile(_src[_src.index("for n_, o_ in enumerate(static)"):].replace("export_animations=True,", "export_animations=True, export_animation_mode='SCENE',"), 'poc_tail', 'exec'), globals())
