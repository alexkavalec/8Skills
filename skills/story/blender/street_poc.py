# proof of concept: the 8:15 bus-stop street built in Blender, path-traced hero frame (Cycles), baked lighting, glTF export for three.js.
# usage: blender -b -P street_poc.py -- <outdir> [hero] [bake=k/n] [export]   (bake in parts so each call stays short; export reads the baked PNGs)
import bpy, bmesh, sys, time, math, os, random
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
out = args[0] if args else '.'; steps = set(args[1:]) or {'hero', 'export'}
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
T0 = time.time()
def tm(label): print('TIMING', label, round(time.time() - T0, 1), 's', flush=True)

# ---------- materials
def mat(name, col, rough=0.6, metal=0.0, emit=None, emit_s=0.0, alpha=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = emit_s
    return m
M = {n: mat(n, c, r, mt) for n, c, r, mt in [
    ('road', (0.07, 0.07, 0.08), 0.45, 0), ('pave', (0.5, 0.48, 0.45), 0.8, 0), ('stone', (0.62, 0.58, 0.52), 0.85, 0), ('wallA', (0.82, 0.55, 0.42), 0.9, 0), ('wallB', (0.9, 0.78, 0.58), 0.9, 0), ('wallC', (0.72, 0.43, 0.36), 0.9, 0),
    ('glass', (0.03, 0.05, 0.08), 0.05, 0), ('frame', (0.92, 0.9, 0.85), 0.6, 0), ('metal', (0.08, 0.09, 0.11), 0.35, 0.8), ('wood', (0.35, 0.2, 0.1), 0.7, 0), ('leaf', (0.2, 0.45, 0.12), 0.75, 0), ('leaf2', (0.3, 0.55, 0.18), 0.75, 0),
    ('bus', (0.78, 0.16, 0.1), 0.35, 0.2), ('busw', (0.05, 0.07, 0.1), 0.1, 0), ('skin', (0.72, 0.46, 0.32), 0.55, 0), ('hoodie', (0.08, 0.22, 0.62), 0.8, 0), ('pants', (0.05, 0.06, 0.15), 0.8, 0), ('hair', (0.05, 0.04, 0.04), 0.7, 0),
    ('white', (0.95, 0.95, 0.95), 0.5, 0), ('black', (0.01, 0.01, 0.012), 0.5, 0), ('awn', (0.7, 0.2, 0.15), 0.85, 0)]}
M['lamp'] = mat('lamp', (1, 0.9, 0.7), 0.4, 0, emit=(1, 0.85, 0.6), emit_s=0.0)

def box(name, loc, size, m, bevel=0.0, parent=None, collection=None):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.name = name; o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); bpy.ops.object.transform_apply(scale=True)
    if bevel > 0: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    o.data.materials.append(m); return o
def cyl(name, loc, r, h, m, seg=24):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=r, depth=h, vertices=seg); o = bpy.context.object; o.name = name; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def sph(name, loc, r, m, sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(location=loc, radius=r, subdivisions=sub); o = bpy.context.object; o.name = name; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    for o in objs:
        bpy.context.view_layer.objects.active = o
        for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); j = bpy.context.object; j.name = name; return j

static = []     # objects that get baked
# ---------- ground: pavements at z=0 (top), road sunk 0.22
static.append(box('road', (0, 0, -0.22 - 0.1), (7.4, 80, 0.2), M['road']))
for s in (-1, 1): static.append(box('pave%d' % s, (s * 6.4, 0, -0.11), (5.4, 80, 0.22), M['pave'], 0.01))
# ---------- procedural buildings
def building(side, y0, w, h, dep, wall):
    parts = []; x0 = side * 9.0; xc = x0 + side * dep / 2
    parts.append(box('body', (xc, y0 - w / 2, h / 2), (dep, w, h), wall, 0.12))
    parts.append(box('plinth', (x0 + side * (dep / 2 - 0.125), y0 - w / 2, 0.55), (dep + 0.25, w + 0.3, 1.1), M['stone'], 0.03) if False else box('plinth', (x0 - side * 0.125, y0 - w / 2, 0.55), (0.25, w + 0.3, 1.1), M['stone'], 0.03))
    parts.append(box('cornice', (x0 - side * 0.3, y0 - w / 2, h + 0.02), (0.6, w + 0.4, 0.45), M['stone'], 0.06))
    parts.append(box('string', (x0 - side * 0.15, y0 - w / 2, 3.9), (0.3, w + 0.05, 0.28), M['stone'], 0.04))
    for e in (-1, 1): parts.append(box('pil', (x0 - side * 0.14, y0 - w / 2 + e * (w / 2 - 0.2), h / 2 + 0.2), (0.45, 0.4, h - 1.2), M['stone'], 0.04))
    cols = max(2, round(w / 2.2)); rows = max(3, round(h / 2.6)); cw = (w - 0.5) / cols; ch = (h - 1.2) / rows
    glass = []
    for k in range(1, rows):
        for i in range(cols):
            yc = y0 - 0.25 - (i + 0.5) * cw; zc = 0.95 + k * ch + 0.5 * ch
            parts.append(box('sill', (x0 - side * 0.1, yc, zc - 0.33 * ch), (0.3, cw * 0.72, 0.1), M['stone'], 0.015))
            fr = box('frame', (x0 - side * 0.02, yc, zc), (0.08, cw * 0.66, ch * 0.62), M['frame'], 0.01); parts.append(fr)
            g = box('glass', (x0 - side * 0.07, yc, zc), (0.04, cw * 0.58, ch * 0.54), M['glass']); glass.append(g)
            if k % 2 == 1 and (i + k) % 2 == 0 and side < 0:   # balcony
                parts.append(box('balc', (x0 - side * 0.45, yc, zc - 0.33 * ch - 0.05), (0.8, cw * 0.82, 0.12), M['stone'], 0.015))
                parts.append(box('rail', (x0 - side * 0.82, yc, zc - 0.33 * ch + 0.45), (0.05, cw * 0.82, 0.9), M['metal']))
    parts.append(box('shop', (x0 - side * 0.03, y0 - w / 2, 1.6), (0.06, w - 1.4, 2.8), M['black']))
    b = join(parts, 'bld'); gl = join(glass, 'bldglass') if glass else None
    return b, gl
walls = [M['wallA'], M['wallB'], M['wallC'], M['wallB']]; bldgs = []; y = 14
for side in (-1, 1):
    y = 14
    for i in range(5):
        w = 7 + random.random() * 3.5; h = 10 + random.random() * 5
        b, g = building(side, y, w, h, 9, random.choice(walls)); static.append(b)
        if g: static.append(g)
        y -= w + 0.2
# ---------- street dressing
def lamp(x, y):
    p = [cyl('pole', (x, y, 2.1), 0.06, 4.2, M['metal'], 12), box('head', (x, y, 4.25), (0.5, 0.5, 0.18), M['lamp'], 0.06)]
    return join(p, 'lamp')
for yy in (8, -3, -14, -25): static.append(lamp(-4.3, yy)); static.append(lamp(4.3, yy - 4))
def tree(x, y, s=1.0):
    p = [cyl('trunk', (x, y, 1.1 * s), 0.14 * s, 2.2 * s, M['wood'], 10)]
    for dx, dy, dz, r, m in [(0, 0, 2.9, 1.15, 'leaf'), (0.55, 0.25, 2.5, 0.8, 'leaf2'), (-0.5, -0.2, 2.55, 0.85, 'leaf')]: p.append(sph('crown', (x + dx * s, y + dy * s, dz * s), r * s, M[m], 3))
    return join(p, 'tree')
for yy in (11, 0, -11, -22): static.append(tree(-6.4, yy)); static.append(tree(6.4, yy - 3))
bench = join([box('seat', (-5.2, -1.0, 0.5), (0.55, 1.8, 0.1), M['wood'], 0.02), box('back', (-5.48, -1.0, 0.85), (0.08, 1.8, 0.5), M['wood'], 0.02)] + [box('leg', (-5.2, -1.0 + s * 0.8, 0.25), (0.5, 0.08, 0.5), M['metal']) for s in (-1, 1)], 'bench'); static.append(bench)
sign = join([cyl('sp', (-6.0, -1.2, 1.4), 0.04, 2.8, M['metal'], 10), box('plate', (-6.0, -1.2, 2.7), (0.1, 1.3, 0.5), M['black'], 0.03)], 'sign'); static.append(sign)
bus = join([box('bb', (-2.45, 6, 1.75), (2.5, 9.2, 2.7), M['bus'], 0.35), box('bw', (-2.45, 6, 2.2), (2.54, 8.0, 0.85), M['busw'], 0.2), box('bs', (-2.45, 6, 1.2), (2.52, 9.22, 0.4), M['white'], 0.1)], 'bus'); bus.location.z = -0.22; static.append(bus)
tm('scene built')

# ---------- world: morning sky
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING'; sky.sun_elevation = math.radians(17); sky.sun_rotation = math.radians(100); sky.air_density = 1.0
bg = nt.nodes.new('ShaderNodeBackground'); wo = nt.nodes.new('ShaderNodeOutputWorld'); nt.links.new(sky.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], wo.inputs[0])
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (-5.0, 10.5, 1.5); cam.data.lens = 24; cam.data.sensor_width = 36
direction = Vector((-4.6, -3.0, 1.35)) - cam.location; cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.render.image_settings.file_format = 'PNG'; sc.view_settings.view_transform = 'AgX'; 

# ---------- rigged boxy character (armature + rigid box parts on bones) with a walk cycle
def character(x, y, rotz):
    arm = bpy.data.armatures.new('rig'); ao = bpy.data.objects.new('rig', arm); sc.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao; ao.location = (x, y, 0); ao.rotation_euler[2] = rotz
    bpy.ops.object.mode_set(mode='EDIT'); eb = arm.edit_bones
    def bone(n, head, tail, par=None):
        b = eb.new(n); b.head = head; b.tail = tail
        if par: b.parent = eb[par]
        return b
    bone('hips', (0, 0, 0.8), (0, 0, 0.95)); bone('spine', (0, 0, 0.95), (0, 0, 1.4), 'hips'); bone('head', (0, 0, 1.5), (0, 0, 1.9), 'spine')
    for s, n in ((1, 'L'), (-1, 'R')):
        bone('thigh' + n, (s * 0.15, 0, 0.8), (s * 0.15, 0, 0.4), 'hips'); bone('shin' + n, (s * 0.15, 0, 0.4), (s * 0.15, 0, 0.05), 'thigh' + n)
        bone('uarm' + n, (s * 0.38, 0, 1.35), (s * 0.38, 0, 1.05), 'spine'); bone('farm' + n, (s * 0.38, 0, 1.05), (s * 0.38, 0, 0.8), 'uarm' + n)
    bpy.ops.object.mode_set(mode='OBJECT')
    def part(n, loc, size, m, bone_n, bevel=0.03):
        o = box(n, (loc[0] + x, loc[1] + y, loc[2]), size, m, bevel); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
        o.parent = ao; o.parent_type = 'BONE'; o.parent_bone = bone_n; o.matrix_world = o.matrix_world  # keep world pos
        return o
    parts = [part('hip', (0, 0, 0.88), (0.46, 0.3, 0.18), M['pants'], 'hips'), part('torso', (0, 0, 1.2), (0.6, 0.33, 0.62), M['hoodie'], 'spine', 0.05), part('neck', (0, 0, 1.55), (0.16, 0.16, 0.12), M['skin'], 'head', 0.02),
             part('head', (0, 0, 1.82), (0.56, 0.5, 0.54), M['skin'], 'head', 0.07), part('hair', (0, -0.03, 2.05), (0.6, 0.54, 0.16), M['hair'], 'head', 0.05)]
    for s, n in ((1, 'L'), (-1, 'R')):
        parts += [part('th' + n, (s * 0.15, 0, 0.6), (0.2, 0.22, 0.42), M['pants'], 'thigh' + n), part('sh' + n, (s * 0.15, 0, 0.22), (0.18, 0.2, 0.36), M['pants'], 'shin' + n), part('ft' + n, (s * 0.15, 0.05, 0.05), (0.2, 0.3, 0.1), M['black'], 'shin' + n),
                  part('ua' + n, (s * 0.38, 0, 1.2), (0.16, 0.18, 0.34), M['hoodie'], 'uarm' + n), part('fa' + n, (s * 0.38, 0, 0.92), (0.15, 0.16, 0.3), M['hoodie'], 'farm' + n), part('hd' + n, (s * 0.38, 0, 0.72), (0.12, 0.12, 0.12), M['skin'], 'farm' + n, 0.02)]
    for s in (-1, 1): [parts.append(part('eye', (s * 0.12, 0.255, 1.86), (0.1, 0.02, 0.12), M['white'], 'head', 0.01)), parts.append(part('pup', (s * 0.12, 0.27, 1.86), (0.05, 0.02, 0.06), M['black'], 'head', 0.005))]
    # walk cycle: 24 frames loop
    bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='POSE'); pb = ao.pose.bones
    for b in pb: b.rotation_mode = 'XYZ'
    sc.frame_start, sc.frame_end = 1, 24
    for f in range(1, 25):
        ph = (f - 1) / 24 * 2 * math.pi
        for s, n in ((1, 'L'), (-1, 'R')):
            sw = math.sin(ph + (0 if s > 0 else math.pi)); pb['thigh' + n].rotation_euler[0] = sw * 0.6; pb['shin' + n].rotation_euler[0] = max(0, -math.cos(ph + (0 if s > 0 else math.pi))) * 0.9
            pb['uarm' + n].rotation_euler[0] = -sw * 0.5; pb['farm' + n].rotation_euler[0] = -0.25 - max(0, sw) * 0.2
        pb['hips'].location[2] = abs(math.cos(ph)) * 0.035 - 0.02; pb['spine'].rotation_euler[2] = math.sin(ph) * 0.08; pb['spine'].rotation_euler[0] = 0.05
        for b in pb: b.keyframe_insert('rotation_euler', frame=f); 
        pb['hips'].keyframe_insert('location', frame=f)
    bpy.ops.object.mode_set(mode='OBJECT')
    return ao, parts
rig, rig_parts = character(-4.85, 1.0, math.radians(180))   # faces +Y... rotated to face camera (camera is at +Y)
sc.frame_set(7)
tm('character built')


for n_, o_ in enumerate(static): o_.name = 'S%02d_%s' % (n_, o_.name.split('.')[0])
def render(name, engine, samples=96):
    t = time.time()
    if engine == 'CYCLES':
        sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'GPU'; c.samples = samples; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.use_adaptive_sampling = True; c.max_bounces = 6
        p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'ONEAPI'; p.get_devices()
        for d in p.devices: d.use = d.type == 'ONEAPI'
    else: sc.render.engine = 'BLENDER_EEVEE'
    sc.render.filepath = os.path.join(out, name + '.png'); bpy.ops.render.render(write_still=True); print('TIMING', name, round(time.time() - t, 1), 's', flush=True)
def gpu():
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'GPU'; c.use_denoising = False
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'ONEAPI'; p.get_devices()
    for d in p.devices: d.use = d.type == 'ONEAPI'
    return c
if 'hero' in steps:
    render('hero_cycles', 'CYCLES', 96); render('hero_eevee', 'EEVEE')

import numpy as np
lmdir = os.path.join(out, 'lm'); os.makedirs(lmdir, exist_ok=True)
def prep_uv(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    if 'lm' not in o.data.uv_layers: o.data.uv_layers.new(name='lm')
    o.data.uv_layers.active = o.data.uv_layers['lm']
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.006); bpy.ops.object.mode_set(mode='OBJECT')
def lm_size(o):
    n = o.name
    if '_road' in n or '_pave' in n: return 4096, 128
    if '_bld' in n and 'glass' not in n: return 2048, 96
    return 1024, 128
def blur(img, passes=2):
    w, h = img.size; a = np.empty(w * h * 4, dtype=np.float32); img.pixels.foreach_get(a); a = a.reshape(h, w, 4)
    for _ in range(passes):
        b = a.copy(); b[1:-1, 1:-1, :3] = (a[:-2, 1:-1, :3] + a[2:, 1:-1, :3] + a[1:-1, :-2, :3] + a[1:-1, 2:, :3] + 4 * a[1:-1, 1:-1, :3]) / 8.0; a = b
    img.pixels.foreach_set(a.reshape(-1)); img.update()
bake = [x for x in steps if x.startswith('bake')]
if bake:
    k, n = (bake[0].split('=')[1].split('/') if '=' in bake[0] else ('0', '1')); k, n = int(k), int(n)
    c = gpu(); tb = time.time()
    for idx, o in enumerate(static):
        if idx % n != k or o.name.split('_', 1)[1].startswith('bldglass'): continue
        size, spp = lm_size(o); c.samples = spp; prep_uv(o)
        img = bpy.data.images.new('lm_' + o.name, size, size, float_buffer=False)
        for slot in o.material_slots:
            m = slot.material; m.use_nodes = True; nd = m.node_tree.nodes.new('ShaderNodeTexImage'); nd.image = img; m.node_tree.nodes.active = nd
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT', 'COLOR'}, margin=12, use_clear=True)
        blur(img); img.filepath_raw = os.path.join(lmdir, o.name + '.png'); img.file_format = 'PNG'; img.save()
        print('baked', o.name, size, spp, round(time.time() - tb, 1), flush=True)
    tm('bake part %d/%d' % (k, n))
if 'export' in steps:
    # sky panorama (also gives the sun direction and the environment light for three.js)
    for o in list(bpy.data.objects):
        if o.type == 'MESH': o.hide_render = True
    sc.camera = bpy.data.objects.new('pano', bpy.data.cameras.new('pano')); sc.collection.objects.link(sc.camera); pc = sc.camera; pc.data.type = 'PANO'
    try: pc.data.panorama_type = 'EQUIRECTANGULAR'
    except Exception: pc.data.cycles.panorama_type = 'EQUIRECTANGULAR'
    pc.location = (0, 0, 2); pc.rotation_euler = Vector((1, 0, 0)).to_track_quat('-Z', 'Y').to_euler()
    c = gpu(); c.samples = 48; sc.render.resolution_x, sc.render.resolution_y = 2048, 1024; sc.render.image_settings.file_format = 'HDR'; sc.render.filepath = os.path.join(out, 'sky.hdr'); bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(os.path.join(out, 'sky.hdr')); a = np.empty(im.size[0] * im.size[1] * 4, dtype=np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], 4)
    lum = a[..., :3].sum(axis=2); yy, xx = np.unravel_index(np.argmax(lum), lum.shape); W_, H_ = im.size
    u = (xx + 0.5) / W_; v = (yy + 0.5) / H_      # pixel rows start at the bottom in Blender
    phi = (u - 0.5) * 2 * math.pi; el = (v - 0.5) * math.pi; sun_dir = [math.cos(el) * math.cos(phi), math.sin(el), math.cos(el) * math.sin(phi)]
    import json; json.dump({'sun': sun_dir, 'peak': float(lum.max())}, open(os.path.join(out, 'sky.json'), 'w')); print('SUN', sun_dir, float(lum.max()))
    for o in list(bpy.data.objects):
        if o.type == 'MESH': o.hide_render = False
    sc.camera = cam; sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    glassm = bpy.data.materials.new('glassx'); glassm.use_nodes = True; gb = glassm.node_tree.nodes['Principled BSDF']; gb.inputs['Base Color'].default_value = (0.02, 0.03, 0.05, 1); gb.inputs['Roughness'].default_value = 0.1; gb.inputs['Emission Color'].default_value = (0.07, 0.12, 0.2, 1); gb.inputs['Emission Strength'].default_value = 1.0
    for o in static:
        if o.type != 'MESH': continue
        prep_uv(o)
        if o.name.split('_', 1)[1].startswith('bldglass'): o.data.materials.clear(); o.data.materials.append(glassm); continue
        pth = os.path.join(lmdir, o.name + '.png')
        if not os.path.exists(pth): print('MISSING', o.name); continue
        img = bpy.data.images.load(pth)
        if '_road' in o.name or '_pave' in o.name: blur(img, 6)
        nm = bpy.data.materials.new('baked_' + o.name); nm.use_nodes = True; b = nm.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Roughness'].default_value = 1
        tx = nm.node_tree.nodes.new('ShaderNodeTexImage'); tx.image = img; uv = nm.node_tree.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'lm'; nm.node_tree.links.new(uv.outputs[0], tx.inputs[0]); nm.node_tree.links.new(tx.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.0
        o.data.materials.clear(); o.data.materials.append(nm)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, 'street.glb'), export_format='GLB', export_animations=True, export_cameras=True, export_apply=True, export_image_format='JPEG', export_jpeg_quality=92, export_yup=True)
    tm('exported'); print('GLB bytes', os.path.getsize(os.path.join(out, 'street.glb')))
