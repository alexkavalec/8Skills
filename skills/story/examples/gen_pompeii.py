#!/usr/bin/env python3
"""Generates pompeii.story.json: you wake up in Pompeii on its last day. Nobody believes you except Felix, a boy who scratches drawings into walls.
   python3 skills/story/examples/gen_pompeii.py
Setting brief: Pompeii, Bay of Naples, 79 AD, a clear warm morning; the street runs toward Mount Vesuvius, then a green hill with vineyards. Eruption about 1 PM, a cloud about 30 km high,
pumice all afternoon and night, the last surges the next morning. Facts: small earthquakes were common there and few worried; nobody knew the mountain was a volcano; people tied pillows to
their heads (Pliny); round loaves were found in the ovens; walls full of scratched drawings; some survivors came back to dig. Felix is invented."""
from storykit import act, cam, write

FACE = dict(skin=0xd9a072, hair=0x2a1c14, hairStyle='short', scale=0.92, top=0x2f8f9f, bottom=0x343a4c, style='hoodie')
R = lambda p, **k: dict(preset=p, scale=k.pop('scale', 0.92), **k)
PIL = dict(hat='pillow')
cast = {
    'you': FACE, 'youP': dict(FACE, hat='pillow', hatColor=0xe8dcc0), 'felix': dict(preset='roman_boy'), 'felixP': dict(preset='roman_boy', hat='pillow', hatColor=0xd8a860),
    'baker': R('roman_baker'), 'sen': R('roman_senator'), 'm1': R('roman_man'), 'm2': R('roman_man', skin=0xc08050, hair=0x1c1410, bodyColor=0x3f6a4a, faceGear='beard', faceColor=0x1c1410), 'm3': R('roman_man', skin=0xe8b98f, hair=0x9a9aa2, top=0xb88a5a, bottom=0xb88a5a, bodyColor=0x6a4226),
    'w1': R('roman_woman', scale=0.88), 'w2': R('roman_woman', scale=0.88, top=0xb8506a, bottom=0xb8506a, hair=0x6a3b1e, bodyColor=0xf2ece0), 'w3': R('roman_woman', scale=0.87, skin=0xc08050, hair=0x1c1410, top=0xd8a83a, bottom=0xd8a83a, bodyColor=0x7a2a20),
    'mP': R('roman_man', hat='pillow', hatColor=0xe8d8b0), 'wP': R('roman_woman', scale=0.88, hat='pillow', hatColor=0xc8705a), 'm2P': R('roman_man', skin=0xc08050, hair=0x1c1410, bodyColor=0x3f6a4a, faceGear='beard', faceColor=0x1c1410, hat='pillow', hatColor=0xb8b0a0),
    'w3P': R('roman_woman', scale=0.87, skin=0xc08050, hair=0x1c1410, top=0xd8a83a, bottom=0xd8a83a, bodyColor=0x7a2a20, hat='pillow', hatColor=0xe8dcc0), 't1': dict(preset='tourist', scale=0.9), 't2': dict(preset='tourist_guide', scale=0.92), 't3': dict(skin=0xf0c9a8, hair=0x8a5a2a, hairStyle='long', top=0xe8e2d4, bottom=0x4a6a9a, scale=0.88),
}
shots = []
def shot(**k):
    k.setdefault('crowd', 0); k.setdefault('hud', bool(k.get('stat') or k.get('place') or k.get('clock'))); k.setdefault('hudTop', True); shots.append(k); return k
def VS(**k): return dict(type='volcano', at=[-60, -1900, 0], h=560, r=1500, **k)
def VC(**k): return dict(type='volcano', at=[120, -2300, -45], h=620, r=1700, **k)
def street(props=(), vol=None, **k): return shot(set='pompeii', era='past', props=[VS(**(vol or {}))] + list(props), **k)
def hill(props=(), vol=None, **k): return shot(set='campania', era=k.pop('era', 'past'), shadowR=k.pop('shadowR', 400), props=[VC(**(vol or {}))] + list(props), noViewCheck=True, **k)
S = lambda t, n, g=-8: dict(t=t, name=n, gain=g)
DRAW = dict(type='graffiti', at=[-4.27, 0.6, 1.35], rot=90, w=1.5)
FRIEND = dict(type='graffiti', at=[-4.27, 0.6, 1.5], rot=90, w=2.0, kind='friend')
ERUPT = dict(erupt=1, look='green'); DARK = dict(erupt=1, look='ash')

# ---- morning
hill(time='5:35 AM', timeTo='5:55 AM', dur=4.2, title=dict(text='What if you woke up in Pompeii?', hl='Pompeii'), text='The year 79. The last day.', cam=cam([7, 3, 20], [4, 10, 12], [0, 14, -200], [0, 6, -200], 50))
shot(set='villa', era='past', time='7:30 AM', dur=3.1, text='You wake up in a painted room.', cam=cam([2.0, 2.2, 1.0], [1.4, 2.0, 0.3], [-1.5, 0.95, -2.8], fov=54), chars=[act('you', [(0, 'lie', 'sleepy'), (1.6, 'lie', 'surprise')], at=[-1.98, -2.32], rot=0)])
street(time='8:30 AM', dur=3.6, text='Outside, the city is wide awake.', cam=cam([1.7, 2.9, 14.5], [1.3, 2.5, 12.2], [-0.5, 2.6, -6], fov=54), noViewCheck=True,
       chars=[act('you', [(0, 'look_around', 'surprise', None, [0.4, 1.6, 9.0])], at=[0.3, 5.6], rot=5), act('w1', [(0, 'walk', 'happy')], path=[[-1.6, -3.5], [-1.6, 0.2]], mv=(0, 3.6)), act('m1', [(0, 'walk_proud', 'smile')], path=[[1.7, 1.5], [1.7, -2.0]], mv=(0, 3.6)), act('sen', [(0, 'talk', 'serious', '', [-1.4, 1.4, 4.0])], at=[-2.0, 2.6], rot=40), act('m3', [(0, 'nod_slow', 'smile', '', [-1.0, 1.4, 4.0])], at=[-0.8, 2.9], rot=-30),
              act('w2', [(0, 'wave_small', 'happy', '')], at=[2.6, -1.2], rot=-20), act('w3', [(0, 'walk', 'smile')], path=[[0.3, -8.5], [0.3, -5.0]], mv=(0, 3.6)), act('felix', [(0, 'run_jog', 'happy')], path=[[-0.5, -2.8], [-0.5, 1.0]], mv=(0, 3.6))])
LO = [dict(type='roman_loaf', pos=[3.9, 0.92, z]) for z in (-2.95, -2.5, -2.05)] + [dict(type='roman_loaf', pos=[3.74, 0.92, z]) for z in (-2.72, -2.27, -1.82)]
street(time='8:40 AM', dur=3.0, text='The bread is still warm.', cam=cam([1.3, 1.75, 0.9], [1.6, 1.65, 0.3], [3.15, 1.1, -2.6], fov=52), items=LO, chars=[act('baker', [(0, 'wave_small', 'happy', '', [1.9, 1.4, 0.0]), (1.5, 'hands_on_hips', 'smile', '', [2.4, 1.2, 0.0])], at=[2.75, -3.2], rot=-20)])
street(time='9:00 AM', dur=3.4, text='But you know this mountain.', stat=dict(label='Until it erupts', value='4 hours', sub='and only you know'), cam=cam([0.3, 1.45, 4.3], [0.25, 1.5, 3.6], [0.0, 1.85, 0.6], fov=52),
       chars=[act('you', [(0, 'stand', 'worry', '', [1.2, 1.3, 3.0]), (1.7, 'shocked_freeze', 'worry', '', [0.6, 1.3, 3.0])], at=[-0.25, 0.8], rot=15)], sfx=[S(0.6, 'heartbeat', -4)])
CUPS = [dict(type='clay_cup', pos=[3.9, 0.92, 4.4]), dict(type='clay_cup', pos=[3.9, 0.92, 4.1]), dict(type='clay_cup', pos=[3.45, 0, 5.75], hidden=True), dict(type='clay_cup', pos=[2.95, 0, 4.75], phases=[dict(t=0.9, dur=0.5, fall={'from': [3.3, 0.92, 4.75], 'to': [2.95, 0, 4.75]}, bounce=0, show=True)])]
street(time='10:00 AM', dur=3.3, text='The ground shakes. Nobody cares.', cam=dict(cam([0.7, 1.75, 10.0], [0.8, 1.65, 9.2], [1.45, 1.05, 4.0], fov=54), sway=2.5), items=[CUPS[0], CUPS[1], CUPS[3]], chars=[act('m2', [(0, 'shrug', 'smile', '', [1.2, 1.3, 6.4])], at=[2.55, 3.1], rot=-15), act('w1', [(0, 'laugh', 'happy', '', [1.2, 1.2, 6.0])], at=[0.9, 3.0], rot=10), act('you', [(0, 'recoil', 'surprise', '', [2.4, 0.6, 5.2])], at=[-0.2, 4.4], rot=50)], sfx=[S(0.1, 'boom', -8), S(1.4, 'thud', -5)])
LF = [('m1', -1.9, 0.0, 'laugh'), ('w3', -0.8, -1.0, 'laugh'), ('sen', 0.4, -0.6, 'laugh'), ('m2', 1.6, 0.0, 'laugh'), ('w1', 2.5, -1.1, 'laugh'), ('m3', -2.4, -1.4, 'laugh'), ('baker', 1.4, -2.0, 'laugh')]
street(time='10:30 AM', dur=3.3, text='You tell them to run. They laugh.', cam=cam([0.8, 1.8, 8.6], [0.5, 2.3, 9.8], [0, 1.4, 1.0], [0, 1.8, 0.4], 50),
       chars=[act('you', [(0, 'plead', 'worry', '', [0.6, 1.4, 5.5]), (1.8, 'sad_head_down', 'sad', '')], at=[0, 2.6], rot=0)] + [act(w, [(0, p, 'happy', '', [0, 1.4, 2.6])], at=[x, z], rot=round(-x * 10), phase=i * 0.8) for i, (w, x, z, p) in enumerate(LF)], sfx=[S(0.6, 'pop', -10)])
street([DRAW], time='11:00 AM', dur=3.4, text='Only Felix stops drawing and listens.', cam=cam([-0.3, 1.5, 4.9], [-0.6, 1.4, 4.2], [-2.95, 0.95, 0.55], fov=52), noViewCheck=True,
       chars=[act('felix', [(0, 'write', 'neutral', ''), (1.2, 'stand', 'surprise', '', [-1.6, 1.0, 2.2])], at=[-3.45, 1.15], rot=-90, rotTo=-10), act('you', [(0, 'kneel', 'worry', '', [-2.4, 0.9, 1.8])], at=[-2.35, -0.05], rot=-10)], sfx=[S(1.4, 'chime', -10)])
shots[-1]['chars'][0].pop('rotTo'); shots[-1]['chars'][0]['rot'] = -35
# ---- one o'clock
street(time='1:00 PM', dur=3.8, text="At one o'clock, the mountain explodes.", clock=True, vol=dict(ERUPT, grow=[0.0, 0.62], t0=0.5, over=3.2, height=1500), cam=cam([1.0, 1.5, 13], [0.8, 1.7, 11.6], [-0.5, 4.2, -6], [-0.6, 7.4, -6], 58), noViewCheck=True,
       chars=[act('you', [(0, 'stand', 'worry', '', [-0.8, 3.0, -8]), (0.7, 'recoil', 'surprise', '', [-0.8, 4, -8])], at=[1.2, 6.0], rot=170), act('felix', [(0, 'stand', 'worry', '', [-0.8, 3.0, -8]), (0.7, 'terrified', 'surprise', '', [-0.8, 4.0, -8])], at=[0.0, 6.2], rot=180), act('w1', [(0, 'walk', 'happy'), (0.7, 'terrified', 'surprise')], at=[-2.0, 0.5], rot=175), act('m2', [(0, 'stand', 'neutral', '', [0, 3, -9]), (0.7, 'awe', 'surprise', '', [0, 5, -9])], at=[2.4, 0.0], rot=185)], sfx=[S(0.5, 'boom', 0), S(0.6, 'impact', -3), S(2.0, 'boom', -6)])
shots[-1]['chars'][2]['seq'][0]['pose'] = 'stand'
hill(time='1:20 PM', dur=3.5, text='The cloud climbs thirty kilometers.', stat=dict(label='Height of the cloud', value='30 km', sub='three times higher than a jet'), vol=dict(ERUPT, grow=[0.6, 1.0], over=3.6), cam=cam([5, 3, 17], [6, 5, 22], [20, 80, -300], [20, 104, -300], 62), sfx=[S(0.2, 'boom', -5)])
UP = [('m1', -1.9, 1.0), ('w2', 0.9, 0.6), ('sen', 2.3, 1.4), ('w3', -0.6, -0.6), ('baker', 1.9, -1.6), ('m3', -2.3, -1.9)]
street(time='1:40 PM', dur=3.4, text='Day turns into night.', gloom=[0.1, 0.95], vol=dict(ERUPT, grow=[1, 1]), cam=cam([0.4, 1.3, 6.4], [0.2, 1.2, 5.4], [0, 2.1, 0.6], fov=56), chars=[act(w, [(0, ['awe', 'terrified', 'stand'][i % 3], ['surprise', 'worry'][i % 2], '', [0.3 * x, 3.2, 7.0])], at=[x, z], rot=round(-x * 8), phase=i) for i, (w, x, z) in enumerate(UP)], sfx=[S(0.3, 'boom', -7), S(2.2, 'riser', -12)])
street([dict(type='pumice', at=[0, 3], n=620, w=9, d=18)], variant='ash', time='2:00 PM', dur=3.4, text='Then stones fall from the sky.', gloom=[0.9, 0.9], vol=dict(DARK), cam=cam([-1.4, 1.5, 10.5], [-1.1, 1.6, 9.2], [0.2, 1.9, 0], fov=56), noViewCheck=True,
       chars=[act('w1', [(0, 'run_flee', 'surprise')], path=[[-1.0, -3.0], [-1.7, 4.0]], mv=(0, 3.4)), act('m1', [(0, 'run_flee', 'worry')], path=[[1.6, -1.5], [2.0, 5.6]], mv=(0, 3.4)), act('m3', [(0, 'scared_cower', 'surprise', '')], at=[0.4, 1.6], rot=10), act('w2', [(0, 'run_flee', 'worry')], path=[[0.6, -9.0], [0.5, -2.2]], mv=(0, 3.4))], sfx=[S(t, 'tick', -8) for t in (0.3, 0.55, 0.7, 1.05, 1.3, 1.45, 1.8, 2.1, 2.3, 2.6)] + [S(0.2, 'boom', -9)])
street([dict(type='pumice', at=[0, 1], n=520, w=7, d=12)], variant='ash', time='3:00 PM', dur=3.2, text='People tie pillows to their heads.', gloom=[0.85, 0.85], vol=dict(DARK), cam=cam([0.2, 1.6, 4.3], [0.15, 1.55, 3.7], [0, 1.3, 0], fov=54),
       chars=[act('mP', [(0, 'nervous', 'worry', '', [-0.3, 1.5, 3.0])], at=[-0.62, 0.1], rot=10), act('wP', [(0, 'shiver', 'surprise', '', [0.4, 1.3, 3.0])], at=[0.62, 0.0], rot=-10)], sfx=[S(t, 'tick', -8) for t in (0.4, 0.9, 1.2, 1.7, 2.2, 2.5)])
def bakery(**k): return shot(set='villa', variant='bakery', era='past', time='7:40 PM', **k)
bakery(dur=3.0, text='Felix hides in the bakery.', cam=cam([1.0, 1.75, 3.6], [0.8, 1.6, 2.8], [-0.2, 0.85, -1.8], fov=56), chars=[act('felix', [(0, 'scared_cower', 'worry', '', [0.5, 0.9, 1.4])], at=[-0.35, -2.4], rot=10)], sfx=[S(0.5, 'boom', -9), S(1.9, 'thud', -8)])
bakery(dur=3.4, text='You tell him the truth. Staying means dying.', cam=cam([0.5, 1.2, 1.9], [0.35, 1.15, 1.35], [-0.12, 0.85, -1.7], fov=52), chars=[act('felix', [(0, 'stand', 'worry', '', [0.2, 1.0, -0.2]), (2.0, 'nod_slow', 'serious', '', [0.2, 1.0, -0.2])], at=[-0.75, -1.8], rot=35), act('you', [(0, 'kneel', 'serious', '', [0.0, 0.9, -0.2])], at=[0.5, -1.75], rot=-40)], sfx=[S(0.8, 'heartbeat', -4)])
street([dict(type='pumice', at=[0, 34], n=620, w=9, d=16)], variant='ash', time='5:00 PM', dur=3.4, text='So you run for the sea gate.', gloom=[0.85, 0.85], vol=dict(DARK), cam=dict(cam([0.9, 1.7, 39.5], [0.7, 1.6, 43.0], [0, 2.3, 28], [0, 1.9, 32], 56), linear=True), noViewCheck=True,
       chars=[act('youP', [(0, 'run_jog', 'serious')], path=[[0.5, 29.0], [0.5, 36.6]], mv=(0, 3.4)), act('felixP', [(0, 'run_sprint', 'worry')], path=[[-0.55, 29.0], [-0.55, 36.6]], mv=(0, 3.4)), act('w3P', [(0, 'run_flee', 'surprise')], path=[[1.5, 25.6], [1.5, 32.6]], mv=(0, 3.4)), act('m2P', [(0, 'run_flee', 'worry')], path=[[-1.6, 24.8], [-1.6, 32.0]], mv=(0, 3.4))], sfx=[S(0.4, 'boom', -5), S(1.8, 'impact', -8)])
WALK = [('youP', 0.45, 0.0, ''), ('felixP', -0.4, -0.1, ''), ('wP', 0.75, -2.0, ''), ('mP', -0.75, -2.3, 'torch'), ('w3P', 0.6, -4.2, ''), ('m2P', -0.6, -4.5, 'torch'), ('m3', 0.7, -6.4, ''), ('w2', -0.65, -6.8, ''), ('baker', 0.5, -8.6, 'torch')]
hill([dict(type='pumice', at=[0, 0], n=420, w=12, d=20)], variant='ash', time='11:30 PM', shadowR=26, dur=3.6, text='You walk all night without stopping.', gloom=[0.88, 0.88], vol=dict(DARK), cam=dict(cam([2.6, 2.5, 6.8], [2.8, 2.9, 10.0], [0.35, 1.35, 0.2], [0.35, 1.45, 2.2], 54), linear=True), chars=[act(w, [(0, 'walk_tired', ['serious', 'sleepy', 'sad', 'worry'][i % 4], h)], path=[[x, z - 0.6], [x, z + 2.4]], mv=(0, 3.6)) for i, (w, x, z, h) in enumerate(WALK)])
# ---- sunrise
hill([dict(type='surge', at=[100, -1500, -45], to=[0, -290], t0=0.0, over=4.4, w=300, h=50, y0=60)], variant='ash', time='6:50 AM', dur=3.8, text='At sunrise, the last cloud comes down.', gloom=[0.45, 0.4], vol=dict(DARK), cam=cam([1.0, 2.5, 8.5], [0.8, 2.8, 9.6], [0, -1.6, -30], fov=52), chars=[act('youP', [(0, 'stand', 'sad', '', [0, 0, -40])], at=[0.6, 2.0], rot=180), act('felixP', [(0, 'stand', 'sad', '', [0, 0, -40])], at=[-0.5, 2.1], rot=180)], sfx=[S(0.2, 'boom', -2), S(1.6, 'riser', -8), S(2.8, 'impact', -4)])
hill(variant='ash', era='gone', shadowR=26, time='7:30 AM', dur=3.4, text='The city is gone. Felix is not.', gloom=[0.3, 0.22], vol=dict(look='ash'), cam=cam([0.4, 1.45, 5.7], [0.3, 1.4, 4.95], [0.05, 1.05, 1.6], fov=52), chars=[act('you', [(0, 'stand', 'sad', '', [0.0, 0.8, 3.0]), (1.7, 'stand', 'smile', '', [0.0, 0.8, 3.0])], at=[0.6, 1.6], rot=-15), act('felix', [(0, 'sad_head_down', 'sad', ''), (1.7, 'stand', 'smile', '', [0.5, 1.4, 3.4])], at=[-0.5, 1.7], rot=15)], sfx=[S(1.7, 'chime', -8)])
# ---- home, and Pompeii today
def room(**k): return shot(set='room', era='past', **k)
room(time='7:00 AM', dur=2.8, text='Then you wake up at home.', cam=cam([1.9, 2.2, 0.9], [1.3, 2.0, 0.2], [-1.75, 0.6, -2.55], fov=50), chars=[act('you', [(0, 'lie', 'sleepy'), (1.3, 'lie', 'surprise')], at=[-1.98, -2.32], rot=0)])
room(time='7:02 AM', dur=3.2, text='There is a gray stone in your hand.', cam=cam([-0.7, 1.4, 1.5], [-0.9, 1.35, 1.0], [-1.45, 0.95, -1.6], fov=46), chars=[act('you', [(0, 'sit_hands_lap', 'surprise', 'pumice_stone', [-1.25, 0.85, -0.7])], at=[-1.5, -1.66], rot=0)], sfx=[S(0.5, 'sparkle', -12)])
shots[-1]['chars'][0]['seq'][0]['touch'] = [dict(hand=1, at=[-1.3, 0.8, -1.02])]
RU = dict(vol=dict(look='today'), variant='ruins')
street(time='10:30 AM', dur=3.4, text='So you go back to Pompeii.', cam=cam([2.0, 3.4, 15.0], [1.6, 2.7, 12.4], [-0.5, 2.5, -6], fov=54), noViewCheck=True, chars=[act('you', [(0, 'walk', 'serious')], path=[[0.6, 8.6], [0.4, 5.4]], mv=(0, 3.4)), act('t2', [(0, 'point_left', 'happy', '')], at=[2.0, -1.0], rot=-30), act('t1', [(0, 'look_around', 'smile', '')], at=[0.8, -2.4], rot=30), act('t3', [(0, 'stand', 'happy', '', [2.0, 1.5, 0])], at=[-0.7, -0.8], rot=40)], **RU)
street([FRIEND], time='10:40 AM', dur=3.2, text='On one wall, someone drew you.', cam=cam([0.9, 1.7, 3.9], [0.55, 1.65, 3.6], [-4.0, 1.4, -0.35], fov=62), noViewCheck=True, chars=[act('you', [(0, 'shocked_freeze', 'surprise', '', [-4.2, 1.5, 0.5])], at=[-3.0, -1.1], rot=-25)], sfx=[S(0.8, 'heartbeat', -4)], **RU)
street([FRIEND], time='10:41 AM', dur=3.4, text='Below, he wrote: "Felix lives."', cam=cam([-0.9, 1.5, 1.1], [-1.35, 1.42, 0.95], [-4.25, 1.4, 0.6], fov=56), noViewCheck=True, sfx=[S(1.0, 'chime', -6), S(1.6, 'sparkle', -12)], **RU)
END = dict(time='6:15 PM', noViewCheck=True)
def last(a, b, la, lb, dur, **k): street([FRIEND], dur=dur, cam=dict(cam(a, b, la, lb, 52), linear=True), chars=[act('you', [(0, 'hand_on_heart', 'smile', '', [-1.9, 1.3, 2.6])], at=[-2.4, -0.5], rot=20)], **END, **RU, **k)
last([-0.7, 1.55, 3.4], [-0.1, 2.0, 5.6], [-2.7, 1.3, -0.4], [-2.2, 1.6, -0.9], 3.2, text='Who would you have saved?')
last([-0.1, 2.0, 5.6], [0.9, 3.8, 10.4], [-2.2, 1.6, -0.9], [-1.2, 3.0, -3.0], 3.0)

import re
for s in shots: s['dur'] = max(round(s['dur'] * 0.97, 1), round(len(re.findall(r"[\w']+", s.get('text', ''))) / 3.0 + 0.05, 1), 2.8)
spec = dict(title='What if you woke up in Pompeii?', mood='tense', res=1, clouds=0.25, dof=0.005, out='pompeii.mp4', cast=cast, shots=shots)
if __name__ == '__main__':
    import storykit
    storykit.hud_once = lambda s: None
    write('pompeii.story.json', spec, shots)
