#!/usr/bin/env python3
"""Generates titanic.story.json: you wake up on the Titanic, nobody believes you, and you cannot save the ship, only one person.
   python3 skills/story/examples/gen_titanic.py
Setting brief: RMS Titanic, North Atlantic, Sunday April 14 1912, a clear moonless night on a flat calm sea. Iceberg 11:40 PM, first boat about 12:40 AM, sunk 2:20 AM, rescue at dawn.
Facts: ice warnings all day; the lookouts had no binoculars; about 37 s from sighting to the ice; about 2,208 on board and 1,178 lifeboat seats; the first boat left less than half full; passengers kicked the ice about; the band played on."""
from storykit import act, cam, write

FACE = dict(skin=0xd9a072, hair=0x2a1c14, hairStyle='short', scale=0.92)
G = lambda **k: dict(preset='gent_1912', scale=0.92, **k)
L = lambda c, h, **k: dict(preset='lady_1912', scale=0.88, top=c, bottom=c, hatColor=h, **k)
cast = {
    'you': dict(FACE, top=0x2f8f9f, bottom=0x343a4c, style='hoodie'),
    'elsie': dict(skin=0xf0c9a8, hair=0xb5763a, hairStyle='long', top=0xf0dcae, bottom=0xf0dcae, shoes=0x3a2418, style='dress', scale=0.64, hat='beret', hatColor=0xc8453a),
    'mother': L(0x3f5a7a, 0x22344a), 'captain': dict(preset='captain', hold='', top=0x171d33, bottom=0x171d33, hair=0xb8b4ac, faceColor=0xb8b4ac, hatColor=0xb4b8c0, scale=0.95),
    'officer': dict(preset='ship_officer', scale=0.93), 'look1': dict(preset='lookout_1912', scale=0.92), 'look2': dict(preset='lookout_1912', skin=0xe8b98f, hatColor=0x5a4030, scarf=0x3a6a5a, scale=0.9), 'radio': dict(preset='wireless_operator', scale=0.92),
    'g1': G(), 'g2': G(skin=0xd9a066, hat='tophat', top=0x15161c, bodyColor=0xe8e2d4), 'g3': G(hat='bowler', hatColor=0x5a4030, top=0x5a4636, faceGear='beard', faceColor=0x6a3a1c), 'g4': G(hat='tophat', top=0x2f3a34, skin=0xf0c9a8, faceColor=0xd8d8d8, hair=0xd8d8d8),
    'l1': L(0x7a3048, 0x4a1c2c), 'l2': L(0x5a4a8a, 0x33285a, hair=0xc9a45a), 'l3': L(0x3f6a52, 0x24402f, skin=0x9a6644, hair=0x1c1410), 'l4': L(0xb08a4a, 0x6a4c22, hair=0x1c1c1c),
    'e1': dict(preset='emigrant_1912', scale=0.92), 'e2': dict(preset='emigrant_1912', scale=0.9, skin=0xe8b98f, top=0x4a5a6a, bodyColor=0x2a323c), 'boy': dict(preset='emigrant_1912', scale=0.66, top=0x8a6a4a, body=''),
    'v1': dict(skin=0xe8b98f, hair=0x2a1d14, hairStyle='short', top=0x15171d, bottom=0x15171d, body='bowtie', bodyColor=0xf2f0ea, hold='violin', scale=0.92), 'v2': dict(skin=0xf0c9a8, hair=0x8a5a2a, hairStyle='short', top=0x15171d, bottom=0x15171d, body='bowtie', bodyColor=0xf2f0ea, faceGear='mustache', faceColor=0x8a5a2a, hold='violin', scale=0.94), 'v3': dict(skin=0xd9a066, hair=0x1c1410, hairStyle='short', top=0x15171d, bottom=0x15171d, body='bowtie', bodyColor=0xf2f0ea, hold='violin', scale=0.9),
}
shots = []
def shot(**k):
    k.setdefault('crowd', 0); k.setdefault('hud', bool(k.get('stat') or k.get('place') or k.get('clock'))); k.setdefault('hudTop', True); shots.append(k); return k
def ocean(**k): return shot(set='ocean', era='past', **k)
def deck(**k): return shot(set='deck', era='past', **k)
def cabin(**k): return shot(set='cabin', era='past', **k)
S = lambda t, n, g=-8: dict(t=t, name=n, gain=g)

# ---- hook: the whole ship, lit, on a sea like glass
ocean(time='10:00 PM', dur=4.4, title=dict(text='What if you woke up on the Titanic?', hl='the Titanic'), text='April 14, 1912. The last day.', props=[dict(type='liner', at=[0, 0], speed=9, over=5)], shadowR=170, noViewCheck=True, cam=cam([146, 15, -268], [118, 24, -238], [0, 8, -42], [0, 8, -40], 50))
# ---- morning
cabin(time='7:30 AM', dur=3.2, text='You wake up in a bed that is not yours.', cam=cam([1.9, 2.2, 0.9], [1.3, 2.0, 0.2], [-1.65, 0.75, -2.7], fov=52), chars=[act('you', [(0, 'lie', 'sleepy'), (2.0, 'lie', 'surprise')], at=[-1.98, -2.32], rot=0)])
BENCH = dict(type='bench', at=[-2.65, -1.6], rot=90, len=1.9)
deck(time='11:00 AM', dur=3.6, text='Everyone is having the trip of their lives.', props=[BENCH], cam=cam([2.7, 2.1, 8.6], [2.3, 1.9, 6.8], [-0.1, 1.2, -1.5], fov=56), noViewCheck=True,
     chars=[act('you', [(0, 'look_around', 'surprise', None, [2.0, 1.5, 6.0])], at=[1.1, 2.4], rot=10), act('g1', [(0, 'walk_proud', 'smile')], path=[[-1.5, -7.0], [-1.5, -3.6]], mv=(0, 3.6)), act('l1', [(0, 'walk', 'happy')], path=[[-0.3, -7.0], [-0.3, -3.6]], mv=(0, 3.6)),
            act('l2', [(0, 'sit_talk', 'happy', '', [-1.6, 1.3, -1.6])], at=[-2.6, -2.1], rot=90), act('g2', [(0, 'sit_laugh', 'happy', '', [-1.6, 1.3, -1.6])], at=[-2.6, -1.1], rot=90), act('l4', [(0, 'wave_small', 'happy', '')], at=[3.35, -3.0], rot=90), act('g3', [(0, 'hands_behind', 'smile', '')], at=[3.35, -4.6], rot=90),
            act('elsie', [(0, 'walk', 'happy')], path=[[2.2, -6.5], [2.2, -2.6]], mv=(0, 3.6))])
deck(time='11:20 AM', dur=3.4, text='But you know the date. It sinks tonight.', stat=dict(label='Until she sinks', value='15 hours', sub='and only you know'), cam=cam([6.35, 1.75, 2.0], [5.95, 1.7, 1.6], [3.45, 1.35, 0], fov=48),
     chars=[act('you', [(0, 'stand', 'worry', '', [6.0, 1.0, 0.8])], at=[3.5, 0], rot=90)], sfx=[S(0.7, 'heartbeat', -4)])
shots[-1]['chars'][0]['seq'][0]['touch'] = dict(hand='both', at=[4.16, 1.12, 0], gap=0.26)
deck(time='11:40 AM', dur=3.4, text='You warn the captain. He only smiles.', cam=cam([1.3, 1.75, 6.0], [1.1, 1.7, 5.2], [0.75, 1.15, 0], fov=48),
     chars=[act('you', [(0, 'plead', 'worry', '', [0.5, 1.5, 0.9]), (2.0, 'facepalm', 'worry', '', [1.0, 1.3, 1.6])], at=[1.65, 0], rot=-70), act('captain', [(0, 'hands_behind', 'smile', '', [1.0, 1.5, 1.0]), (1.5, 'laugh', 'happy', '', [1.0, 1.5, 1.0])], at=[-0.1, 0], rot=70)])
# ---- evening
STAIRF = [('g1', -1.75, -0.9, 'laugh'), ('l1', -1.0, -1.9, 'laugh'), ('g2', 1.75, -0.9, 'laugh'), ('l2', 1.05, -1.9, 'clap_slow'), ('g4', -2.75, -0.1, 'laugh'), ('l3', 2.75, -0.1, 'laugh'), ('l4', 0.1, -2.9, 'laugh')]
cabin(variant='stairs', time='8:10 PM', dur=3.4, text='At dinner, they laugh at you.', cam=cam([0.5, 1.7, 6.2], [0.3, 2.3, 7.6], [0, 1.5, 1.0], [0, 2.0, 0.2], 54),
      chars=[act('you', [(0, 'plead', 'worry', '', [0.4, 1.4, 4.0]), (1.7, 'sad_head_down', 'sad', '')], at=[0, 1.6], rot=0)] + [act(w, [(0.0, p, 'happy', '', [0, 1.4, 1.6])], at=[x, z], rot=round(-x * 12), phase=i * 0.8) for i, (w, x, z, p) in enumerate(STAIRF)], sfx=[S(0.5, 'pop', -10)])
cabin(variant='stairs', time='8:20 PM', dur=3.4, text='Only one little girl believes you.', cam=cam([0.4, 1.3, 5.7], [0.3, 1.2, 5.0], [0.12, 0.7, 1.6], fov=46),
      chars=[act('you', [(0, 'kneel', 'worry', '', [0.6, 1.0, 2.3]), (1.8, 'kneel', 'smile', '', [0.6, 0.9, 2.3])], at=[-0.55, 1.6], rot=60), act('elsie', [(0, 'stand', 'worry', 'teddy_bear', [-0.2, 1.1, 2.4]), (1.6, 'nod_slow', 'serious', 'teddy_bear', [-0.2, 1.1, 2.4])], at=[0.75, 1.6], rot=-50)], sfx=[S(1.7, 'chime', -10)])
cabin(variant='radio', time='9:40 PM', dur=3.6, text='Six ice warnings today. Nobody slows down.', stat=dict(label='Ice warnings today', value='6', sub='full speed ahead'), cam=cam([1.1, 1.75, 2.9], [1.0, 1.7, 2.2], [0.85, 1.25, -2.8], fov=56),
      chars=[act('radio', [(0, 'sit_write', 'serious', '')], at=[0, -2.6], rot=0), act('you', [(0, 'point_up', 'worry', '', [1.4, 1.8, -3.6]), (1.6, 'plead', 'worry', '', [0.5, 1.2, -1.4])], at=[1.95, -2.55], rot=-40)], sfx=[S(0.3, 'blip', -10), S(0.9, 'blip', -10), S(1.4, 'blip', -10), S(2.3, 'blip', -10)])
# ---- 11:39 PM
shot(set='nest', era='past', time='11:38 PM', dur=3.4, text='The lookouts have no binoculars.', clock=True, noViewCheck=True, cam=cam([3.4, 2.5, -4.6], [2.5, 2.1, -3.8], [-0.2, 1.05, 0.2], fov=52),
     chars=[act('look1', [(0, 'shiver', 'worry', '')], at=[-0.62, -0.3], rot=180), act('look2', [(0, 'salute', 'serious', '', [1.0, 1.0, -8])], at=[0.6, -0.3], rot=170)])
shot(set='nest', era='past', time='11:39 PM', dur=3.2, text='"Iceberg, right ahead!"', stat=dict(label='Time to turn', value='37 seconds', sub=''), noViewCheck=True, props=[dict(type='iceberg', at=[6, -240, -29.7], h=30, speed=24)], cam=cam([0.05, 2.75, 1.6], [0.05, 2.6, 1.45], [0.15, 1.95, -0.7], [0.2, 1.85, -0.7], 62), dof=0.002,
     chars=[act('look1', [(0, 'point_far', 'surprise', '')], at=[-0.66, -0.4], rot=175), act('look2', [(0, 'terrified', 'surprise', '')], at=[0.7, -0.35], rot=180)], sfx=[S(0.2, 'chime', -4), S(0.7, 'chime', -4), S(1.2, 'chime', -4)])
ICE = lambda x0, z0, x1, z1, t: dict(type='ice_block', pos=[x1, 0, z1], hidden=True, phases=[dict(t=t, dur=0.75, fall={'from': [x0, 7.5, z0], 'to': [x1, 0, z1]}, bounce=0, show=True)])
deck(time='11:40 PM', dur=3.8, text='It scrapes along the ship like a mountain.', noViewCheck=True, props=[dict(type='iceberg', at=[25.5, -30, -18.7], h=31, seed=2.4, speed=12)], cam=cam([-2.5, 1.7, 6.0], [-2.3, 1.75, 5.0], [5.0, 3.0, -4.0], [5.2, 3.4, -3.0], 60),
     chars=[act('you', [(0, 'recoil', 'surprise', '', [9, 4, -3]), (1.2, 'shocked_freeze', 'surprise', '', [9, 4, 0])], at=[0.9, 0.2], rot=100), act('g3', [(0, 'surprised', 'surprise', '', [9, 4, 0])], at=[2.6, -3.4], rot=90), act('l3', [(0, 'terrified', 'surprise', '', [9, 4, 0])], at=[1.4, -4.6], rot=90)],
     items=[ICE(5.2, -1.0, 2.9, -1.0, 0.7), ICE(5.5, 1.2, 3.2, 1.6, 1.1), ICE(5.0, -2.2, 2.3, -1.9, 1.5)], sfx=[S(0.1, 'boom', -4), S(1.45, 'thud', -6), S(1.85, 'thud', -7), S(2.25, 'thud', -7)])
deck(time='11:55 PM', dur=3.4, text='Some people play football with the ice.', cam=cam([0.5, 1.8, 7.6], [0.35, 1.5, 6.6], [0.2, 0.75, 0], fov=52),
     chars=[act('e1', [(0, 'stand', 'happy', '', [1.0, 0.3, 0.4]), (0.55, 'kick', 'happy', '', [1.0, 0.3, 0.4]), (1.5, 'stand', 'happy', '', [1.0, 0.8, 0.6])], at=[-1.3, 0], rot=90), act('e2', [(0, 'crouch_low', 'happy', '', [-0.6, 0.6, 0.6]), (2.3, 'fist_pump', 'happy', '', [0, 1.2, 1.5])], at=[1.55, 0], rot=-80), act('boy', [(0, 'cheer', 'happy', '')], at=[0.2, -1.5], rot=0)],
     items=[dict(type='ice_block', pos=[-0.65, 0, 0.1], phases=[dict(t=0.95, dur=1.1, move={'from': [-0.65, 0, 0.1], 'to': [0.75, 0, 0.1]}, easeOut=True)])], sfx=[S(0.95, 'thud', -8)])
# ---- after midnight
deck(time='12:25 AM', dur=3.2, text='Now the captain believes you.', clock=True, cam=cam([1.4, 1.7, 5.0], [1.2, 1.65, 4.2], [0.72, 1.2, 0], fov=46),
     chars=[act('captain', [(0, 'sad_head_down', 'sad', ''), (1.6, 'stand', 'worry', '', [1.2, 1.4, 1.2])], at=[0.0, 0], rot=55), act('you', [(0, 'stand', 'sad', '', [0.5, 1.4, 0.9])], at=[1.5, -0.35], rot=-55)])
CR = [('g1', -1.9, 1.4), ('l1', -0.9, 0.7), ('e1', 0.3, 1.5), ('l2', 1.5, 0.5), ('g3', 2.9, 1.2), ('l3', -2.3, -1.4), ('g2', -0.9, -1.9), ('l4', 0.6, -1.3), ('e2', 2.2, -2.0), ('mother', 3.2, -4.0), ('boy', -0.2, -3.8), ('g4', 1.3, -4.2), ('officer', 0.9, 4.0)]
CP = ['terrified', 'look_around', 'plead', 'nervous', 'hail', 'scared_cower', 'look_around', 'shiver']
deck(time='12:35 AM', dur=4.0, text='There are not enough boats.', stat=dict(label='People on board', value='2,208', sub='lifeboat seats: 1,178'), noViewCheck=True, cam=cam([-1.6, 2.9, 8.6], [-1.2, 5.4, 11.8], [1.8, 1.0, -2], [2.0, 0.4, -6], 58),
     chars=[act(w, [(0, 'stop_palm' if w == 'officer' else CP[i % 8], 'serious' if w == 'officer' else ['worry', 'surprise', 'sad'][i % 3], '')], at=[x, z], rot=180 if w == 'officer' else [20, -15, 40, 90, 60][i % 5], phase=i * 0.7) for i, (w, x, z) in enumerate(CR)])
BR = lambda zc: round(zc, 3)
def seat(who, side, row, pose, face, look=None): return act(who, [(0, pose, face, '', look)], at=[side, 0], rot=0)
ROW = [-3.3 + 1.1 * i for i in range(7)]
ocean(time='12:45 AM', dur=3.4, text='The first boat leaves half empty.', noViewCheck=True, props=[dict(type='lifeboat', at=[0, 0], lamp=1), dict(type='liner', at=[-62, 20], pitch=2.5, sink=3)], cam=cam([3.6, 2.6, 7.6], [3.9, 3.0, 8.8], [-0.7, 0.9, -1.0], [-1.2, 1.4, -1.0], 54),
      chars=[act(w, [(0, p, f, '')], at=[x, ROW[r] + 0.03], rot=0) for w, x, r, p, f in [('officer', 0.0, 1, 'sit_attentive', 'serious'), ('l1', -0.5, 2, 'sit_slump', 'sad'), ('g4', 0.5, 2, 'sit_hands_lap', 'worry'), ('l2', -0.45, 3, 'sit_attentive', 'worry')]])
cabin(variant='flood', time='12:55 AM', dur=3.2, text='So you knock on every door.', cam=cam([0.75, 1.6, 2.4], [0.65, 1.55, 1.6], [-0.5, 1.15, -1.6], fov=54),
      chars=[act('you', [(0, 'stand', 'worry', '', [-1.0, 1.4, 0.2])] + [(0.35 + 0.28 * i, 'stand', 'worry', '', [-1.0, 1.4, 0.2]) for i in range(9)], at=[-0.72, -1.45], rot=-80)], sfx=[S(0.65 + 0.56 * i, 'thud', -5) for i in range(4)])
for i, q in enumerate(shots[-1]['chars'][0]['seq']): q['touch'] = dict(hand=1, at=[-1.31 if i % 2 else -1.12, 1.3, -1.2])
deck(time='1:40 AM', dur=3.4, text='The band keeps playing.', cam=cam([2.0, 2.6, 9.4], [1.3, 1.9, 7.2], [0.1, 1.1, -0.2], [0.1, 1.15, -0.2], 46), chars=[act(w, [(0, 'play_violin', f, 'violin')], at=[x, z], rot=r, phase=i * 0.6) for i, (w, x, z, r, f) in enumerate([('v1', -1.2, 0.0, 25, 'serious'), ('v2', 0.1, -0.5, 10, 'sad'), ('v3', 1.4, 0.0, -10, 'serious')])])
BX = 5.6
SEATED = [('officer', 0.0, 0), ('l1', -0.5, 1), ('l4', 0.5, 1), ('mother', -0.5, 2), ('l3', 0.5, 2), ('g4', 0.5, 3), ('l2', -0.5, 5), ('boy', 0.5, 5)]
inboat = lambda sk=(): [act(w, [(0, ['sit_attentive', 'sit_slump', 'sit_hands_lap'][i % 3], ['worry', 'sad'][i % 2], '')], at=[BX + x, ROW[r] + 0.03], rot=0) for i, (w, x, r) in enumerate(SEATED) if w not in sk]
deck(variant='board', time='2:00 AM', dur=3.4, text='The last boat has one seat left.', cam=cam([1.7, 2.3, 6.4], [2.0, 2.15, 5.6], [4.0, 0.85, 0.2], fov=56), noViewCheck=True,
     chars=inboat() + [act('you', [(0, 'stand', 'worry', '', [5.0, 1.0, 0.6]), (1.6, 'stand', 'sad', '', [3.0, 0.9, 1.4])], at=[2.6, 0.2], rot=70), act('elsie', [(0, 'stand', 'sad', 'teddy_bear', [3.2, 1.2, 1.4])], at=[3.3, 0.9], rot=-30)])
deck(variant='board', time='2:04 AM', dur=3.6, text='You give it to her.', cam=cam([7.0, 2.2, 4.3], [6.6, 2.05, 3.7], [5.4, 1.45, 1.75], fov=50), dof=0.003, noViewCheck=True,
     chars=inboat(('l2', 'boy')) + [act('elsie', [(0, 'sit_attentive', 'sad', 'teddy_bear', [6.2, 1.1, 2.0]), (1.7, 'sit_attentive', 'sad', 'teddy_bear', [4.6, 1.3, 1.4])], at=[BX - 0.5, 0.03], rot=0), act('you', [(0, 'stand', 'smile', '', [4.9, 0.9, 0.9]), (1.3, 'wave_small', 'smile', '', [5.0, 0.9, 0.9])], at=[3.4, 0.1], rot=70)], sfx=[S(0.4, 'heartbeat', -6), S(2.0, 'chime', -12)])
BOATS = [dict(type='lifeboat', at=[70, 88, -0.05], rot=200, people=13, drift=0.4), dict(type='lifeboat', at=[96, 60, -0.05], rot=150, people=12, drift=0.4), dict(type='lifeboat', at=[104, 96, -0.05], rot=170, people=14, drift=0.4)]
ocean(time='2:17 AM', dur=4.2, text='Then the lights go out.', textAt=2.2, noViewCheck=True, shadowR=170, props=[dict(type='liner', at=[0, 0], pitch=13, pitchTo=24, sink=12, sinkTo=26, over=4, outAt=2.3, smoke=False, boats=False)] + BOATS, cam=cam([150, 9, 150], [162, 12, 160], [0, 20, 48], [0, 22, 48], 50), sfx=[S(2.3, 'boom', -3), S(3.1, 'impact', -8)])
ocean(time='5:20 AM', timeTo='5:40 AM', dur=3.6, text='At dawn, a rescue ship finds them.', noViewCheck=True, props=[dict(type='lifeboat', at=[0, 0]), dict(type='lifeboat', at=[-13, -20, -0.05], rot=60, people=12), dict(type='iceberg', at=[34, -210], h=20, seed=2), dict(type='iceberg', at=[-190, -330], h=34, seed=4), dict(type='liner', at=[-46, -150], rot=62, scale=0.62, funnels=1, funnelColor=0xb03a28)], cam=cam([3.4, 1.9, 6.6], [2.7, 1.7, 5.4], [-0.9, 1.15, -1.4], fov=54),
      chars=[act('elsie', [(0, 'sit_attentive', 'sad', 'teddy_bear', [2.0, 1.0, 5.0]), (1.7, 'sit_attentive', 'smile', 'teddy_bear', [-1.8, 1.4, 4.0])], at=[0.5, ROW[4] + 0.03], rot=0), act('mother', [(0, 'sit_hands_lap', 'worry', '', [0.6, 1.0, 3.0])], at=[-0.5, ROW[4] + 0.03], rot=0)] + [act(w, [(0, p, f, '')], at=[x, ROW[r] + 0.03], rot=0) for w, x, r, p, f in [('l1', -0.52, 2, 'sit_slump', 'sad'), ('l4', 0.52, 2, 'sit_attentive', 'worry'), ('officer', 0, 1, 'sit_attentive', 'serious')]], sfx=[S(1.7, 'chime', -8)])
# ---- home again
def room(**k): return shot(set='room', era='past', **k)
room(time='7:00 AM', dur=3.0, text='Then you wake up in your own bed.', cam=cam([1.9, 2.2, 0.9], [1.3, 2.0, 0.2], [-1.75, 0.6, -2.55], fov=50), chars=[act('you', [(0, 'lie', 'sleepy'), (1.5, 'lie', 'surprise')], at=[-1.98, -2.32], rot=0)])
room(time='7:02 AM', dur=3.6, text='There is an old letter in your hand.', cam=cam([0.3, 1.6, 1.9], [-0.1, 1.5, 1.2], [-1.45, 0.95, -1.6], fov=46), chars=[act('you', [(0, 'sit_hands_lap', 'surprise', 'letter', [-1.4, 0.75, -0.9])], at=[-1.5, -1.66], rot=0)], sfx=[S(0.5, 'sparkle', -12)])
room(time='7:03 AM', dur=3.8, text='"Thank you for the seat. Elsie, age 97."', cam=cam([-0.9, 1.4, 1.3], [-1.05, 1.35, 0.8], [-1.45, 1.05, -1.6], fov=44), chars=[act('you', [(0, 'sit_hands_lap', 'sad', 'letter', [-1.4, 0.75, -0.9]), (2.0, 'sit_hands_lap', 'smile', 'letter', [-1.4, 0.8, -0.7])], at=[-1.5, -1.66], rot=0)], sfx=[S(0.8, 'heartbeat', -6), S(2.1, 'chime', -8)])
END = [dict(type='lifeboat', at=[0, 0]), dict(type='iceberg', at=[-95, -330], h=30, seed=2), dict(type='iceberg', at=[-330, -420], h=44, seed=4), dict(type='liner', at=[-190, -250], rot=75, scale=0.62, funnels=1, funnelColor=0xb03a28), dict(type='lifeboat', at=[-22, -34, -0.05], rot=70, people=13)]
P0, P1, P2 = [2.4, 1.6, 4.6], [4.4, 3.0, 8.0], [6.4, 5.0, 12.0]
def last(a, b, dur, **k): ocean(time='6:20 AM', dur=dur, noViewCheck=True, props=END, cam=dict(cam(a, b, [-0.2, 1.0, 0.0], fov=50), linear=True), chars=[act('elsie', [(0, 'sit_attentive', 'smile', 'teddy_bear', [2.4, 1.2, 4.6])], at=[0.5, ROW[3] + 0.03], rot=0), act('mother', [(0, 'sit_relaxed', 'smile', '', [0.6, 1.0, 3.0])], at=[-0.5, ROW[3] + 0.03], rot=0)], **k)
last(P0, P1, 3.4, text='Would anyone have believed you?'); last(P1, P2, 3.0)

import re
for s in shots: s['dur'] = max(round(s['dur'] * 0.94, 1), round(len(re.findall(r"[\w']+", s.get('text', ''))) / 3.0, 1), 2.8)
spec = dict(title='What if you woke up on the Titanic?', mood='cold', res=1, clouds=0.1, dof=0.005, out='titanic.mp4', cast=cast, shots=shots)
if __name__ == '__main__':
    import storykit
    storykit.hud_once = lambda s: None
    write('titanic.story.json', spec, shots)
