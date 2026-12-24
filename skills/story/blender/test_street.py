# timing test: a small street scene rendered in Cycles (Arc GPU) and Eevee. usage: blender -b -P test_street.py -- <outdir>
import bpy, sys, time, math, os
out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '.'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
def mat(name, col, rough=0.6):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; return m
def box(name, loc, size, m, bevel=0.03):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.name = name; o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); o.data.materials.append(m)
    bpy.ops.object.transform_apply(scale=True); b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; return o
road = mat('road', (0.08, 0.08, 0.09), 0.35); pave = mat('pave', (0.55, 0.53, 0.5), 0.8); wall = mat('wall', (0.8, 0.55, 0.42), 0.9); skin = mat('skin', (0.75, 0.5, 0.36), 0.5); blue = mat('blue', (0.1, 0.25, 0.7), 0.7)
box('road', (0, 0, -0.11), (7.4, 60, 0.22), road, 0.0)
for s in (-1, 1):
    box('pave', (s * 6.4, 0, -0.11), (5.4, 60, 0.22), pave, 0.02)
    for i in range(4): box('bld', (s * 13.5, -i * 10 + 12, 6), (9, 9, 12), wall, 0.1)
box('torso', (-4.85, 3, 1.15), (0.6, 0.33, 0.66), blue, 0.05); box('head', (-4.85, 3, 1.75), (0.56, 0.5, 0.54), skin, 0.05)
box('legs', (-4.85, 3, 0.4), (0.5, 0.3, 0.8), mat('pants', (0.05, 0.06, 0.15)), 0.04)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING'; sky.sun_elevation = math.radians(14); sky.sun_rotation = math.radians(200); bg = nt.nodes.new('ShaderNodeBackground'); o_ = nt.nodes.new('ShaderNodeOutputWorld')
nt.links.new(sky.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], o_.inputs[0])
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (-1.0, 9.5, 1.6); cam.rotation_euler = (math.radians(88), 0, math.radians(180 + 6)); cam.data.lens = 28
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.render.image_settings.file_format = 'PNG'
sc.view_settings.view_transform = 'AgX'
def run(engine, name):
    t = time.time()
    if engine == 'CYCLES':
        sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'GPU'; c.samples = 64; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.use_adaptive_sampling = True
        p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'ONEAPI'; p.get_devices()
        for d in p.devices: d.use = d.type == 'ONEAPI'
    else:
        sc.render.engine = 'BLENDER_EEVEE'
    sc.render.filepath = os.path.join(out, name + '.png'); bpy.ops.render.render(write_still=True); print('TIMING', name, round(time.time() - t, 1), 's')
run('EEVEE', 'eevee'); run('CYCLES', 'cycles64')
