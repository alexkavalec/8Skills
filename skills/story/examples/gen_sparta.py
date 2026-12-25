#!/usr/bin/env python3
"""Generates woke-up-in-sparta.story.json: what if you woke up in the Spartan era?"""
from storykit import *
def spartan(skin=0xc9926a, hair=0x2a1a10, face=None, hold='spear', scale=1.0, **k):
    d = dict(skin=skin, hair=hair, hairStyle='short', top=skin, bottom=0x9a1c1c, shoes=0x6a4a2a, hat='knight', hatColor=0xb98a3a, accent=0xa01818, body='cape', bodyColor=0xa01818, hold=hold, scale=scale)
    if face: d['faceGear'] = face
    d.update(k); return d
cast = {
    'you': dict(skin=0xe8b98f, hair=0x4a2c1a, hairStyle='short', top=0x3a4a6a, bottom=0x2a3550, shoes=0xf2f2f2, style='hoodie'),
    'cap': spartan(skin=0xb98058, face='beard', scale=1.12),
    **{f's{i}': spartan(skin=[0xc9926a, 0xb98058, 0xd9a072, 0x9a6a46, 0xc08050, 0xd9a072][i % 6], hair=[0x2a1a10, 0x1c1410, 0x4a2c1a][i % 3], hold=['spear', 'spear', 'shield'][i % 3]) for i in range(1, 9)},
}
shots = []
def shot(**k): k.setdefault('crowd', 0); k.setdefault('traffic', False); k.setdefault('era', 'sparta'); shots.append(k); return k
def hall(**k): k.setdefault('place', 'THE BARRACKS'); return shot(set='sparta', variant='hall', label='DAY ONE', **k)
def yard(**k): k.setdefault('place', 'THE TRAINING YARD'); return shot(set='sparta', variant='yard', label='DAY ONE', **k)
def town(**k): k.setdefault('place', 'SPARTA'); return shot(set='sparta', variant='', label='DAY ONE', **k)
def gate(**k): k.setdefault('place', 'THERMOPYLAE'); return shot(set='sparta', variant='pass', label='DAY EIGHT', **k)
YB = [-3.55, 0.8]   # your bench
hall(time='5:40 AM', dur=4.6, title=dict(text='What if you woke up in the Spartan era?', hl='Spartan era'), text='You wake up. The bed is straw. The ceiling is stone.',
     cam=cam([-2.4, 1.5, 4.3], [-2.6, 1.5, 3.9], [-2.9, 1.2, 1.1], fov=52), chars=[act('you', [(0, 'sit', 'sleepy', None, [0.0, 1.0, -3.0]), (2.6, 'sit', 'surprise')], at=YB, rot=90, seat=0.45)],
     sfx=[dict(t=3.0, name='pop', gain=-8)])
hall(time='5:42 AM', dur=4.0, text='You reach for your phone. There is no signal. Of course.', cam=dict(pov=dict(at=[-3.3, 0.8], eye=1.0, yaw=75, pitch=-8, walk=0.1)),
     fp=dict(phone='noservice', data=dict(title='No Service', sub='Searching for 2,500 years')), sfx=[dict(t=1.5, name='buzz', gain=-10)])
hall(time='5:45 AM', dur=4.6, text='A very large man stares at you.', cam=cam([-4.1, 1.5, 3.2], [-3.9, 1.5, 2.8], [-1.8, 1.3, 0.8], fov=52),
     chars=[act('you', [(0, 'sit', 'worry', None, [-2.0, 1.6, 0.8])], at=YB, rot=90, seat=0.45),
            act('cap', [(0, 'walk', 'serious'), (2.4, 'stand', 'serious', None, [-3.5, 1.5, 0.8])], path=[[0.0, -6.0], [0.0, -2.5], [-1.45, -2.0], [-1.45, 0.8], [-2.0, 0.8]], mv=(0, 3.2), ease='smooth')], sfx=[dict(t=0.3, name='steps', gain=-8), dict(t=2.6, name='impact', gain=-10)])
hall(time='5:46 AM', dur=4.4, text='"You. Are you here to train?" You nod. Quickly.', cam=cam([-4.1, 1.6, 3.0], [-3.9, 1.6, 2.6], [-2.6, 1.3, 0.8], fov=50),
     chars=[act('you', [(0, 'sit', 'worry', None, [-1.9, 1.6, 0.8]), (2.4, 'sit', 'surprise')], at=YB, rot=90, seat=0.45), act('cap', [(0, 'talk', 'serious', None, [-3.5, 1.4, 0.8]), (2.8, 'stand', 'smile')], at=[-2.0, 0.8], rot=-90)])
hall(time='6:00 AM', dur=4.6, text='Breakfast is black broth. It tastes like regret.', cam=cam([2.6, 1.6, 3.4], [2.0, 1.6, 2.8], [-1.2, 0.9, 0.6], fov=52),
     chars=[act('you', [(0, 'hold', 'serious', 'soup_bowl', [-3.0, 0.9, 0.8]), (1.6, 'hold', 'worry', 'soup_bowl'), (2.8, 'hold', 'sad', 'soup_bowl')], at=YB, rot=90, seat=0.45),
            act('s1', [(0, 'sit', 'happy', 'soup_bowl'), (2.0, 'sit', 'happy', 'soup_bowl')], at=[3.55, 0.8], rot=-90, seat=0.45), act('s2', [(0, 'sit', 'happy', 'soup_bowl')], at=[3.55, -1.4], rot=-90, seat=0.45)], sfx=[dict(t=2.2, name='pop', gain=-10)])
yard(time='8:00 AM', dur=4.6, text='Training starts at sunrise. Every single day.', cam=cam([0.8, 2.4, 10.5], [0.8, 2.2, 9.5], [0.8, 1.2, 0.0], fov=64),
     chars=[act(f's{i}', [(0, 'stand', 'serious'), (0.8 + 0.15 * i, 'point', 'serious'), (2.2 + 0.15 * i, 'stand', 'serious'), (3.0 + 0.15 * i, 'point', 'serious')], at=[-4.7 + i * 1.7, 1.2], rot=180) for i in range(1, 6)] +
            [act('you', [(0, 'stand', 'worry'), (1.0, 'point', 'worry'), (2.0, 'stand', 'surprise'), (3.2, 'point', 'worry')], at=[6.2, 1.2], rot=180)], sfx=[dict(t=0.9, name='whoosh', gain=-10), dict(t=3.0, name='whoosh', gain=-10)])
yard(time='9:30 AM', dur=4.4, text='Your shield weighs more than you do.', cam=cam([2.6, 1.1, 4.4], [2.0, 1.1, 3.8], [0.0, 0.8, 0.8], fov=48),
     chars=[act('you', [(0, 'stand', 'serious', 'shield', [0.0, 0.2, 0.0]), (1.4, 'slump', 'sad', 'shield'), (3.0, 'slump', 'sleepy', 'shield')], at=[0.0, 0.8], rot=90)], sfx=[dict(t=1.4, name='thud', gain=-8)])
yard(time='10:10 AM', dur=4.2, text='"Spartans do not complain," says the captain.', cam=cam([-1.8, 1.6, 6.0], [-2.2, 1.6, 5.6], [1.2, 1.3, 0.8], fov=50),
     chars=[act('cap', [(0, 'talk', 'serious', None, [3.2, 1.4, 0.8]), (2.2, 'stand', 'serious')], at=[0.6, 0.8], rot=90), act('you', [(0, 'stand', 'worry', None, [0.6, 1.5, 0.8]), (2.0, 'shrug', 'worry')], at=[2.2, 0.8], rot=-90)])
FX = [-3.0, -1.5, 1.5, 3.0, -3.0, -1.5, 1.5, 3.0]; FZ = [-14, -14, -14, -14, -16.2, -16.2, -16.2, -16.2]
town(time='3:30 PM', dur=5.0, text='In the afternoon, the army marches. You march too.', cam=cam([1.6, 1.0, 11.0], [0.4, 1.2, 10.0], [0.0, 1.4, 0.0], fov=54),
     chars=[act(f's{i}', [(0, 'walk', 'serious')], path=[[FX[i-1], FZ[i-1]], [FX[i-1], FZ[i-1] + 20.4]], mv=(0, 4.8)) for i in range(1, 9)] +
            [act('you', [(0, 'walk', 'worry')], path=[[0.0, -15.1], [0.0, 5.3]], mv=(0.0, 4.8))], sfx=[dict(t=0.0, name='steps', gain=-6), dict(t=1.0, name='steps', gain=-6), dict(t=2.0, name='steps', gain=-6)])
hall(time='9:30 PM', dur=4.6, text='At night they tell you about the pass.', cam=cam([0.8, 1.6, 4.2], [0.3, 1.6, 3.6], [0.0, 1.4, -0.6], fov=56),
     chars=[act('cap', [(0, 'talk', 'serious', None, [-3.0, 1.2, 0.8]), (2.4, 'point', 'serious')], at=[0.0, -3.4], rot=0), act('s1', [(0, 'sit', 'serious')], at=[3.55, 0.8], rot=-90, seat=0.45), act('s2', [(0, 'sit', 'serious')], at=[3.55, -1.4], rot=-90, seat=0.45),
            act('you', [(0, 'sit', 'worry', None, [0.0, 1.4, -3.4]), (2.6, 'sit', 'sad')], at=YB, rot=90, seat=0.45)])
hall(time='10:00 PM', dur=4.8, text='You know how this story ends.', cam=cam([0.2, 1.4, 2.8], [-0.2, 1.4, 2.6], [-3.5, 1.2, 0.8], fov=46),
     chars=[act('you', [(0, 'sit', 'sad', None, [0.0, 0.8, 1.6]), (2.4, 'sit', 'sad', None, [-3.0, 1.2, -4.0])], at=YB, rot=90, seat=0.45)], sfx=[dict(t=0.0, name='heartbeat', gain=-8)])
LX = [-2.7, -1.8, -0.9, 0.9, 1.8, 2.7, 3.6]
gate(time='5:40 AM', dur=5.0, text='Eight days later. Three hundred Spartans. A whole army ahead.', cam=cam([0.0, 2.2, 5.5], [0.0, 2.0, 3.5], [0.0, 1.8, -16.0], fov=58), noViewCheck=True,
     chars=[act(f's{i}', [(0, 'stand', 'serious')], at=[LX[i-1], -6.0], rot=180) for i in range(1, 8)] + [act('cap', [(0, 'stand', 'serious')], at=[0.0, -4.6], rot=180)], sfx=[dict(t=0.0, name='wind', gain=-8)])
gate(time='5:50 AM', dur=4.6, text='The captain turns to you. "You can still leave."', cam=cam([-1.4, 1.7, 1.2], [-1.0, 1.7, 0.8], [0.0, 1.5, -4.0], fov=50),
     chars=[act('cap', [(0, 'stand', 'serious', None, [-3.0, 1.5, -2.6]), (2.0, 'talk', 'serious'), (3.4, 'stand', 'smile')], at=[0.8, -4.6], rot=-110), act('you', [(0, 'stand', 'worry', None, [0.8, 1.7, -4.6])], at=[-0.6, -3.6], rot=65)])
gate(time='5:55 AM', dur=4.6, text='Beyond the rocks, a thousand fires burn.', cam=cam([0.2, 2.8, -2.0], [0.2, 3.0, -3.0], [0.0, 0.8, -40.0], fov=60), noViewCheck=True,
     chars=[act('you', [(0, 'stand', 'worry', None, [0.0, 1.2, -20.0])], at=[0.0, -3.4], rot=180)])
gate(time='6:00 AM', dur=4.8, text='You pick up a spear. Your hands are shaking. You stay.', cam=cam([2.8, 1.5, 0.2], [2.4, 1.5, -0.2], [-0.4, 1.4, -4.6], fov=50),
     chars=[act('you', [(0, 'stand', 'serious', None, [-1.0, 0.8, -4.0]), (1.4, 'reach', 'serious'), (2.4, 'stand', 'serious', 'spear'), (3.6, 'stand', 'serious', 'spear')], at=[-0.4, -3.6], rot=180),
            act('s1', [(0, 'stand', 'serious', 'spear')], at=[-1.6, -4.2], rot=180), act('s2', [(0, 'stand', 'serious', 'spear')], at=[0.8, -4.2], rot=180)], sfx=[dict(t=1.6, name='impact', gain=-8)])
gate(time='6:10 AM', dur=5.6, text='Would you have stayed?', cam=cam([0.0, 1.2, 4.0], [0.0, 1.9, 6.5], [0.0, 1.6, -8.0], fov=56),
     chars=[act(f's{i}', [(0, 'stand', 'serious')], at=[LX[i-1], -6.0], rot=180) for i in range(1, 8)] + [act('you', [(0, 'stand', 'serious', 'spear')], at=[0.0, -6.0], rot=180), act('cap', [(0, 'stand', 'serious')], at=[0.0, -4.6], rot=180)])
spec = dict(title='What if you woke up in the Spartan era?', mood='tense', res=1, out='sparta.mp4', cast=cast, shots=shots, godrays=0.8, clouds=0.4)
write('woke-up-in-sparta.story.json', spec, shots)
