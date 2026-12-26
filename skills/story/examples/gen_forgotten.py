#!/usr/bin/env python3
"""Generates forgotten.story.json: you wake up and everyone has forgotten you, even your mother. Only the lost dog comes running.
   python3 skills/story/examples/gen_forgotten.py
Setting brief: today, autumn, one day in a European city: a bedroom at 7, a street in the morning, your house door at noon, your mother's flat in the afternoon, a rainy evening street, a park bench at night in the rain."""
from storykit import act, cam, write

cast = {
    'you': dict(skin=0xd9a072, hair=0x2a1c14, hairStyle='short', scale=0.92, top=0x3f8f6a, bottom=0x343a4c, style='hoodie'),
    'friend': dict(skin=0x8d5a3a, hair=0x1c1410, hairStyle='curly', scale=0.93, top=0xe0a23a, bottom=0x2f3a5a),
    'mom': dict(skin=0xdca780, hair=0x8a8078, hairStyle='bun', scale=0.88, top=0xb8506a, bottom=0x4a3f5a, glasses=True),
    'man': dict(skin=0xe8b98f, hair=0x6a3b1e, hairStyle='short', scale=0.96, top=0x8a94a8, bottom=0x3a3a46, faceGear='mustache', faceColor=0x6a3b1e),
    'p1': dict(skin=0xf0c9a8, hair=0x6a3b1e, hairStyle='long', scale=0.9, top=0x7a4a8a, bottom=0x2a2f3c),
    'p2': dict(skin=0xc98d66, hair=0x2a1c14, hairStyle='cap', scale=0.94, top=0xc0453a, bottom=0x2f3a5a),
    'p3': dict(skin=0xe8b98f, hair=0xcfae6a, hairStyle='short', scale=0.95, top=0x3a4a6a, bottom=0x2a2a30),
}
shots = []
def shot(**k):
    k.setdefault('crowd', 0); k.setdefault('traffic', False); k.setdefault('hud', bool(k.get('stat'))); k.setdefault('hudTop', True); shots.append(k); return k
def know(n, sub=''): return dict(label='People who know you', value=str(n), sub=sub)
def street(**k): return shot(set='street', era='past', **k)
def room(**k): return shot(set='room', era='past', **k)

# ---- the morning
street(time='8:10 AM', dur=3.6, title=dict(text='What if you woke up and everyone had forgotten you?', hl='everyone had forgotten you'), text='You say hello. Nobody looks up.', crowd=0, traffic=True,
       cam=cam([5.1, 1.35, 6.0], [5.25, 1.3, 4.9], [5.75, 1.2, -1.0], fov=52),
       chars=[act('you', [(0, 'wave_big', 'happy', '', [4.7, 1.5, 3.0]), (1.7, 'wave_small', 'worry', '', [6.4, 1.5, 2.0]), (2.8, 'stand', 'worry', '', [6.4, 1.5, 4.0])], at=[5.68, -0.8], rot=0),
              act('p2', [(0, 'walk', 'neutral', 'phone')], path=[[6.9, -5.6], [6.9, 0.2]], mv=(0, 3.6)), act('p1', [(0, 'walk', 'neutral')], path=[[4.7, -1.2], [4.7, 3.0]], mv=(0, 3.6))])
room(time='7:00 AM', dur=3.2, text='You wake up. Your phone is silent.', cam=cam([1.5, 1.5, 1.9], [1.0, 1.35, 1.2], [-1.35, 0.85, -1.7], fov=50),
     chars=[act('you', [(0, 'sit_slump', 'sleepy', 'phone', [-1.4, 0.7, -0.8]), (1.6, 'sit_attentive', 'worry', 'phone', [-1.4, 0.75, -0.7])], at=[-1.5, -1.66], rot=0)])
room(time='7:01 AM', dur=3.4, text='Every name in it is gone.', stat=know(0, 'yesterday: 214'), capY=560, cam=dict(pov=dict(at=[-1.5, -1.2], yaw=180, pitch=-8, eye=1.3)),
     fp=dict(phone='noservice', data=dict(title='No contacts', sub='0 messages  ·  0 photos of you', clock='7:01')), sfx=[dict(t=0.6, name='glitch', gain=-10)])
HS = [4.95, 0.84, 1.5]
def pals(a, b): return [act('you', a, at=[5.18, 2.03], rot=180), act('friend', b, at=[5.42, 0.97], rot=0)]
ly, lf = [4.6, 1.45, 1.0], [4.6, 1.45, 2.0]
s = street(time='9:00 AM', dur=3.4, text='Your best friend shakes your hand.', cam=cam([1.6, 1.55, 2.3], [2.2, 1.5, 2.0], [5.3, 1.0, 1.48], fov=54),
       chars=pals([(0, 'stand', 'happy', '', ly), (0.7, 'stand', 'happy', '', ly), (2.4, 'stand', 'worry', '', ly)], [(0, 'stand', 'smile', '', lf), (0.7, 'stand', 'smile', '', lf)]))
for c, z in zip(s['chars'], (1.52, 1.48)):
    for q in c['seq'][1:]: q['touch'] = dict(hand=0, at=[5.3, 0.86, z])
street(time='9:00 AM', dur=2.8, text='"Nice to meet you."', cam=cam([3.6, 1.55, 3.1], [3.75, 1.55, 2.8], [5.3, 1.25, 0.95], fov=44), noViewCheck=True,
       chars=pals([(0, 'stand', 'worry', '', ly)], [(0, 'talk', 'smile', '', lf), (1.6, 'shrug', 'smile', '', lf)]))

# ---- your own door (house 12, east side)
def house(**k): return [dict(type='door', at=[8.35, -2.5], rot=-90, color=0x2f5a6a, kind='house', number='12', glow=0xffc77a, glowK=0.8, **k)]
s = street(time='12:10 PM', dur=3.4, text='Your key does not fit your own door.', props=house(keyAt=0.3, stuck=True), cam=cam([4.0, 1.75, 1.6], [4.9, 1.6, 0.7], [7.9, 1.1, -2.2], fov=50),
       chars=[act('you', [(0, 'reach', 'neutral', '', [8.3, 1.0, -2.1]), (2.0, 'reach', 'worry', '', [8.3, 1.0, -2.1])], at=[7.45, -2.3], rot=90)], sfx=[dict(t=0.6, name='click', gain=-4), dict(t=1.3, name='click', gain=-3), dict(t=1.9, name='thud', gain=-8)])
street(time='12:11 PM', dur=3.2, text='A stranger lives there now.', props=house(open=1), cam=cam([3.6, 1.75, 1.7], [4.0, 1.65, 1.2], [6.75, 1.1, -2.3], fov=50),
       chars=[act('man', [(0, 'arms_crossed', 'serious', '', [6.0, 1.4, -1.8]), (1.8, 'stop_palm', 'serious', '', [6.0, 1.4, -1.8])], at=[7.5, -2.3], rot=-90), act('you', [(0, 'plead', 'worry', '', [7.4, 1.5, -1.9]), (2.0, 'recoil', 'surprise', '', [7.4, 1.5, -1.9])], at=[5.9, -2.3], rot=90)])

for q in s['chars'][0]['seq']: q['touch'] = dict(hand=0, at=[8.05, 0.95, -2.07])

# ---- your mother
MD = dict(color=0x7a3a2c, glow=0xffb868, glowK=1.1, inside='hall')
def hall(**k): return shot(set='hallway', variant='home', **k)
s = hall(time='3:00 PM', dur=3.2, text='But a mother never forgets.', props=[dict(type='door', at=[0, -5.86], rot=0, **MD)], cam=cam([0.75, 1.7, 0.4], [0.6, 1.6, -0.8], [0.1, 1.15, -4.8], fov=50),
     chars=[act('you', [(0, 'walk', 'smile'), (1.7, 'reach', 'smile')], path=[[0.05, -2.4], [0.1, -4.75]], mv=(0, 1.6), rotEnd=180)], sfx=[dict(t=1.9, name='thud', gain=-12), dict(t=2.15, name='thud', gain=-12), dict(t=2.4, name='thud', gain=-12)])
hall(time='3:01 PM', dur=3.4, text='"Can I help you, dear?"', props=[dict(type='door', at=[0, -5.86], rot=0, open=1, **MD)], cam=cam([-0.85, 1.6, -1.6], [-0.75, 1.55, -2.1], [0.15, 1.2, -5.1], fov=46),
     chars=[act('mom', [(0, 'stand', 'smile', '', [-0.2, 1.4, -3.4]), (1.0, 'talk', 'smile', '', [-0.2, 1.4, -3.4])], at=[0, -5.15], rot=0), act('you', [(0, 'stand', 'happy', '', [0, 1.35, -5.0]), (1.9, 'stand', 'sad', '', [0, 1.35, -5.0])], at=[0.35, -3.55], rot=190)], sfx=[dict(t=2.0, name='heartbeat', gain=-8)])
D = [0, -2.2]; Y, M = [-1.0, -2.2], [1.0, -2.2]; PH = dict(type='familyphoto', at=[-3.42, -0.7, 1.7], rot=90, w=1.3)
def tea(face, steps):            # both hold a mug over the table, their other hand on the table top
    you = act('you', [(-1, 'sit_attentive', 'sad', 'teacup', [0.6, 1.2, -1.6])], at=Y, rot=90, holdHand=0); mom = act('mom', [(-1, steps[0][1], face, 'teacup', [-0.6, 1.2, -1.6])] + [(t, p, f, 'teacup', [-0.6, 1.0, -1.6]) for t, p, f in steps[1:]], at=M, rot=-90, holdHand=1)
    for q in you['seq']: q['touch'] = dict(hand='both', at=[-0.5, 0.74, -2.2])
    for q in mom['seq']: q['touch'] = dict(hand='both', at=[0.52, 0.74, -2.2])
    return [you, mom]
def flat(**k): return shot(set='flat', variant='hers', props=[dict(type='dinner', at=D, color=0x6a4630, chair=0x3f5a4a), dict(PH, **k.pop('ph', {}))] + k.pop('props', []), **k)
flat(time='4:00 PM', dur=3.1, text='She gives you tea, like any guest.', cam=cam([-0.3, 1.8, 3.3], [-0.15, 1.7, 2.6], [0.0, 0.95, -2.2], fov=54),
     chars=tea('smile', [(0, 'sit_talk', 'smile'), (1.8, 'sit_attentive', 'smile')]))
flat(time='4:05 PM', dur=3.2, text='In the family photo, there is a gap.', cam=cam([0.2, 1.72, -0.45], [-0.55, 1.7, -0.6], [-3.4, 1.68, -0.7], fov=50), noViewCheck=True, chars=[], sfx=[dict(t=0.9, name='heartbeat', gain=-5), dict(t=1.9, name='heartbeat', gain=-5)])
flat(time='4:06 PM', dur=3.4, text='"Even our dog ran away this morning."', cam=cam([-1.75, 1.6, -0.9], [-1.5, 1.55, -1.1], [0.85, 1.1, -2.2], fov=42), noViewCheck=True,
     chars=tea('sad', [(0, 'sit_attentive', 'sad'), (1.9, 'sit_slump', 'sad')]))

# ---- the rain
street(time='6:55 PM', dur=3.2, wet=1, text='You walk until it rains.', props=[dict(type='rain', at=[5, -2], w=14, d=22, n=2200), dict(type='glowlight', at=[4.6, 1.6, 2.4], k=9)], cam=dict(cam([4.9, 1.5, 2.6], [4.9, 1.5, 4.6], [5.6, 1.05, -4], [5.6, 1.05, -1.6], 50), linear=True),
       chars=[act('you', [(0, 'walk_tired', 'sad', '')], path=[[5.3, -3.4], [5.3, -0.8]], mv=(0, 3.2)), act('p1', [(-1, 'walk', 'neutral', 'big_umbrella')], path=[[6.7, 0.0], [6.7, -4.4]], mv=(0, 3.2), holdHand=1), act('p3', [(-1, 'walk', 'neutral', 'big_umbrella')], path=[[5.15, -6.7], [5.15, -4.9]], mv=(0, 3.2))], sfx=[dict(t=0, name='rain', dur=3.8, gain=-8)])
street(time='7:40 PM', dur=3.6, wet=1, text='The city looks for a dog. Nobody looks for you.', props=[dict(type='rain', at=[6, -3], w=10, d=14, n=1300), dict(type='lostdog', at=[8.28, -5.0, 1.5], rot=-90, w=1.0), dict(type='glowlight', at=[6.4, -3.8, 2.6], k=5)], cam=cam([4.1, 1.7, -3.0], [4.7, 1.65, -3.4], [7.75, 1.25, -5.35], fov=56), noViewCheck=True,
       chars=[act('you', [(0, 'stand', 'sad', '', [8.2, 1.5, -5.0]), (1.8, 'sad_head_down', 'sad', '')], at=[7.3, -5.95], rot=45)], sfx=[dict(t=0, name='rain', dur=4.2, gain=-9)])
BX, BZ = -2.5, -3.5
BENCH = [dict(type='bench', at=[BX, BZ], rot=90, len=2.5), dict(type='lamp', at=[-2.9, -5.9], light=70), dict(type='lamp', at=[1.9, -13], light=22), dict(type='lamp', at=[-1.9, -21], light=22)]
YOU, MOM = [BX, -2.74], [BX, -4.26]
SITD = dict(type='dog', at=[-1.52, -2.74], rot=-90, steps=[[0, 'sit']], look=[0, 18], wag=1)
def park(rain=None, props=(), **k):
    r = dict(type='rain', at=[-1, -5], w=16, d=22, n=2200, **(rain or {})); k.setdefault('sfx', []).append(dict(t=0, name='rain', dur=k['dur'] + 0.4, gain=-10))
    return shot(set='park', era='past', wet=0.8, props=BENCH + [r, dict(type='glowlight', at=[-0.4, -1.9, 2.3], k=4, color=0xffe2b8)] + list(props), **k)
park(time='9:10 PM', dur=3.3, text='Not one person knows your name.', stat=know(0), cam=cam([2.0, 1.8, 0.4], [1.3, 1.6, -0.5], [-2.3, 0.9, -3.1], fov=50), chars=[act('you', [(0, 'sit_slump', 'sad', '')], at=YOU, rot=90)])
park(time='9:12 PM', dur=3.2, text='Then you hear a bark.', cam=cam([-0.4, 1.3, -4.5], [-0.65, 1.3, -4.2], [-2.3, 1.0, -2.8], fov=46), chars=[act('you', [(0, 'sit_slump', 'sad', ''), (1.5, 'sit_attentive', 'surprise', '', [-0.8, 1.1, -5.5])], at=YOU, rot=90)], sfx=[dict(t=1.0, name='bark', gain=-12), dict(t=1.35, name='bark', gain=-11)])
park(time='9:12 PM', dur=3.2, text='Someone is running through the rain.', props=[dict(type='dog', path=[[0.3, -26], [0.0, -7.5]], over=3.8, wag=0.4)], cam=cam([-0.75, 0.75, -3.6], [-0.7, 0.7, -4.6], [0.1, 0.7, -16], [0, 0.5, -11], 38), noViewCheck=True, chars=[], sfx=[dict(t=0.4, name='bark', gain=-9), dict(t=2.0, name='bark', gain=-5), dict(t=2.3, name='bark', gain=-5)])
park(time='9:12 PM', dur=3.2, text='He runs straight to you.', props=[dict(type='dog', path=[[0.4, -14.5], [0.0, -6.5], [-0.6, -3.4], [-1.28, -2.74]], over=2.6, rotEnd=-90, wag=1)], cam=cam([0.9, 1.1, 1.0], [0.7, 1.15, 0.4], [-0.4, 0.75, -7], [-1.85, 0.8, -3.0], 52), noViewCheck=True,
     chars=[act('you', [(0, 'sit_attentive', 'surprise', '', [-0.4, 0.8, -6]), (2.0, 'sit_attentive', 'happy', '', [-1.4, 0.8, -3.0])], at=YOU, rot=90)], sfx=[dict(t=0.4, name='bark', gain=-6)])
park(time='9:13 PM', dur=3.6, text='He knows exactly who you are.', stat=know(1, 'he has four legs'), props=[dict(type='dog', at=[-1.68, -2.74], rot=-90, steps=[[0, 'sit'], [0.4, 'paws']], wag=1.4, look=[0, 0], soft=True)], cam=cam([0.9, 1.4, -0.5], [0.4, 1.35, -0.9], [-2.0, 1.05, -2.8], fov=46),
     chars=[act('you', [(0, 'sit_attentive', 'surprise', '', [-1.7, 0.9, -2.74]), (1.2, 'sit_laugh', 'happy', '', [-1.7, 0.95, -2.6])], at=YOU, rot=90)], sfx=[dict(t=0.5, name='sparkle', gain=-8), dict(t=1.6, name='bark', gain=-10)])
s = park(time='9:15 PM', dur=3.8, text='He was never lost. He was looking for you.', props=[SITD], cam=cam([0.3, 1.4, -0.7], [0.8, 1.5, -0.6], [-2.0, 0.95, -2.8], fov=46),
     chars=[act('you', [(0, 'sit_attentive', 'happy', '', [-1.6, 0.8, -2.7]), (0.5, 'sit_attentive', 'happy', '', [-1.6, 0.8, -2.7])], at=YOU, rot=90)])
s['chars'][0]['seq'][1]['touch'] = dict(hand=1, at=[-1.86, 0.97, -2.72])

# ---- she came after him
UM = lambda x, z: dict(dry=[[x, z, 0.72, 1.95]])
park(rain=UM(-0.75, -4.6), time='9:20 PM', dur=3.6, text='"He never does that with strangers."', props=[SITD], cam=cam([1.9, 1.6, 0.6], [1.6, 1.5, 0.1], [-1.35, 1.05, -3.9], fov=54),
     chars=[act('you', [(0, 'sit_attentive', 'surprise', '', [-0.9, 1.3, -4.2])], at=YOU, rot=90), act('mom', [(-1, 'walk', 'worry', 'big_umbrella'), (1.5, 'stand', 'surprise', 'big_umbrella', [-1.7, 1.0, -3.0])], path=[[0.2, -8.0], [-0.75, -4.7]], mv=(0, 1.5), rotEnd=-35, holdHand=1)])
park(rain=UM(-0.75, -4.6), time='9:21 PM', dur=3.6, text='She looks at you for a long time.', props=[SITD], cam=cam([-1.9, 1.3, -2.0], [-1.65, 1.3, -2.6], [-0.75, 1.25, -4.7], fov=42), noViewCheck=True,
     chars=[act('mom', [(-1, 'stand', 'worry', 'big_umbrella', [-1.9, 1.15, -2.9]), (1.8, 'stand', 'sad', 'big_umbrella', [-1.9, 1.15, -2.9])], at=[-0.75, -4.7], rot=-35, holdHand=1)], sfx=[dict(t=0.7, name='heartbeat', gain=-7), dict(t=1.7, name='heartbeat', gain=-6), dict(t=2.6, name='heartbeat', gain=-5)])
park(rain=UM(-2.2, -4.0), time='9:22 PM', dur=3.6, text='Then she sits down, too.', stat=know(2), props=[SITD], cam=cam([2.3, 1.5, -3.6], [1.7, 1.4, -3.55], [-2.3, 1.05, -3.5], fov=52),
     chars=[act('you', [(0, 'sit_attentive', 'surprise', '', [-1.4, 1.3, -4.0]), (2.2, 'sit_attentive', 'happy', '', [-1.4, 1.3, -4.0])], at=YOU, rot=90),
            act('mom', [(-1, 'stand', 'smile', 'big_umbrella'), (0.6, 'sit_attentive', 'smile', 'big_umbrella', [-1.4, 1.3, -3.0])], at=MOM, rot=90, holdHand=0)], sfx=[dict(t=1.5, name='sparkle', gain=-10)])
flat(time='9:23 PM', dur=3.5, text='At home, the gap begins to fill.', ph=dict(youAt=0.7), props=[dict(type='glowlight', at=[-1.6, 0.6, 2.4], k=4)], cam=cam([0.0, 1.72, -0.6], [-0.3, 1.7, -0.64], [-3.4, 1.68, -0.7], fov=50), noViewCheck=True, chars=[], sfx=[dict(t=0.8, name='chime', gain=-6)])
park(rain=dict(stopAt=0.2), time='9:40 PM', dur=4.2, text='Who would still know you?', props=[SITD], cam=cam([0.9, 1.35, -3.4], [3.6, 2.7, -3.0], [-2.3, 0.95, -3.45], [-2.3, 1.2, -3.6], 50),
     chars=[act('you', [(0, 'sit_talk', 'happy', '', [-1.4, 1.3, -4.0])], at=YOU, rot=90), act('mom', [(0, 'sit_laugh', 'happy', '', [-1.4, 1.3, -3.0]), (2.0, 'sit_listen', 'happy', '', [-1.4, 1.3, -3.0])], at=MOM, rot=90)])

spec = dict(title='What if you woke up and everyone had forgotten you?', mood='warm', clouds=0.55, dof=0.005, res=1, out='forgotten.mp4', cast=cast, shots=shots)
if __name__ == '__main__':
    import storykit
    storykit.hud_once = lambda s: None          # the HUD is set by hand here
    write('forgotten.story.json', spec, shots)
