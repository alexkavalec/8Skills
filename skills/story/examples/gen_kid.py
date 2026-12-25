#!/usr/bin/env python3
"""Generates kid-knows-everything.story.json: what if you woke up as a kid knowing EVERYTHING?"""
from storykit import *
RD = (3.38, -1.2, -90)
cast = {
    'you': dict(skin=0xd9a072, hair=0x4a2c1a, hairStyle='short', top=0x7ab0e8, bottom=0x7ab0e8, scale=0.62),
    'kid': dict(skin=0xd9a072, hair=0x4a2c1a, hairStyle='short', top=0xd83a3a, bottom=0x3a5aa0, body='backpack', bodyColor=0x2a9a6a, scale=0.62),
    'mum': dict(skin=0xe8b98f, hair=0x6a3b1e, hairStyle='long', top=0xd0708a, bottom=0x3a3f55, scale=0.92),
    'max': dict(skin=0xc08050, hair=0x1c1410, hairStyle='cap', cap=0x2a6ad8, top=0xf2c230, bottom=0x3a3a4a, body='backpack', bodyColor=0xd83a3a, scale=0.62),
    'teacher': dict(preset='teacher', scale=0.95),
    'c1': dict(preset='kid_girl', scale=0.6), 'c2': dict(preset='kid_boy', scale=0.6), 'c3': dict(skin=0xe8b98f, hair=0xc0501a, hairStyle='curly', top=0x6a2ad8, bottom=0x3a3a4a, scale=0.6),
    'c4': dict(skin=0x8d5a3a, hair=0x1c1410, hairStyle='short', top=0x2aa0a0, bottom=0x3a3a4a, scale=0.6),
    'agent1': dict(preset='spy'), 'agent2': dict(preset='spy', skin=0xd9a066),
    'sci1': dict(preset='scientist', top=0xc8ccd8), 'sci2': dict(preset='professor'), 'sci3': dict(preset='doctor'),
}
shots = []
def shot(**k): k.setdefault('crowd', 0); k.setdefault('traffic', False); shots.append(k); return k
EQ = lambda t, x, y, z, w=0.9, c='#9ff0e0': dict(text=t, at=[x, y, z], w=w * 1.7, size=60, color=c)
def room(**k):
    k.setdefault('props', [dict(type='door', at=[RD[0], RD[1]], rot=RD[2], color=0xe8e0d0, kind='house', inside='hall', open=1, glowK=1.0)])
    k.setdefault('place', 'YOUR ROOM'); return shot(set='room', era='past', **k)

# ---- the morning
room(time='6:58 AM', label='MONDAY', dur=4.4, title=dict(text='What if you woke up as a kid knowing EVERYTHING?', hl='knowing EVERYTHING'), text='You wake up. Something feels off.',
     cam=cam([0.8, 1.7, 0.4], [0.4, 1.6, -0.2], [-1.5, 0.6, -2.6], fov=50), chars=[act('you', [(0, 'lie', 'sleepy')], at=[-1.5, -2.9], rot=180)], sfx=[dict(t=1.5, name='tick', gain=-8)])
room(time='7:00 AM', label='MONDAY', dur=4.2, text='Your hands are tiny. You are eight years old.', cam=cam([0.9, 1.1, 0.3], [0.4, 1.0, -0.3], [-1.5, 0.75, -1.6], fov=46),
     chars=[act('you', [(0, 'sit', 'sleepy'), (1.0, 'sit', 'surprise', None, [-1.5, 0.5, -1.0]), (2.8, 'sit', 'worry')], at=[-1.5, -1.64], rot=0, seat=1.38)], sfx=[dict(t=1.2, name='pop', gain=-8)])
room(time='7:00 AM', label='MONDAY', dur=4.4, text='And your head is full of everything.', flash=True, cam=cam([1.4, 1.1, 4.2], [1.0, 1.1, 3.8], [-0.7, 0.95, -0.4], fov=50),
     chars=[act('you', [(0, 'stand', 'surprise', None, [-0.6, 1.2, 1.5]), (1.8, 'handsup', 'happy')], at=[-0.6, -0.6], rot=0)],
     tags=[EQ('E = mc²', -1.9, 1.5, -0.5, 1.0), EQ('a² + b² = c²', 0.1, 1.8, -0.9, 1.4), EQ('F = ma', -1.6, 0.95, 0.1, 0.9, '#ffd070'), EQ('π', 0.45, 1.1, -0.3, 0.5), EQ('DNA', 0.4, 1.5, -0.2, 0.8, '#ff9ad0')], sfx=[dict(t=0.2, name='riser', gain=-8), dict(t=1.0, name='sparkle', gain=-6)])
room(time='7:03 AM', label='MONDAY', dur=3.6, text='Physics. History. Every language on Earth.', cam=cam([1.4, 1.2, 4.0], [0.8, 1.2, 3.4], [-0.7, 0.95, -0.5], fov=50),
     chars=[act('you', [(0, 'hold', 'surprise', None, [0.0, 1.2, 1.5]), (1.6, 'talk', 'smile')], at=[-0.6, -0.6], rot=20)],
     tags=[EQ('Hola', -1.8, 1.45, -0.4, 0.8, '#ffd070'), EQ('你好', 0.2, 1.8, -0.8, 0.8, '#ff9ad0'), EQ('1066', -1.7, 0.95, 0.1, 0.8), EQ('H₂O', 0.5, 1.3, -0.3, 0.7, '#9ff0e0')])
room(time='7:05 AM', label='MONDAY', dur=4.4, text='Mum calls: "Breakfast!"', cam=cam([-0.8, 1.5, 1.8], [-0.2, 1.5, 1.4], [1.8, 1.0, -0.6], fov=52),
     chars=[act('you', [(0, 'stand', 'smile', None, [3.0, 1.2, -1.2])], at=[0.4, -0.2], rot=70),
            act('mum', [(0, 'walk', 'smile'), (2.6, 'wave', 'smile'), ], path=[[3.15, -1.2], [1.7, -0.7]], mv=(0, 2.2))], sfx=[dict(t=2.4, name='chime', gain=-8)])

# ---- breakfast and the walk
room(time='7:20 AM', label='MONDAY', dur=4.2, place='THE KITCHEN', text='You know the chemistry of every cereal.', cam=cam([-1.4, 1.6, 2.6], [-0.9, 1.6, 2.2], [0.3, 0.9, -0.5], fov=52),
     chars=[act('you', [(0, 'hold', 'serious', 'soup_bowl', [-0.2, 0.8, 0.2]), (2.0, 'hold', 'smile', 'soup_bowl')], at=[-0.3, -0.6], rot=40),
            act('mum', [(0, 'stand', 'smile', 'coffee_mug', [-0.3, 0.8, -0.6]), (2.0, 'stand', 'happy', 'coffee_mug')], at=[0.9, -0.3], rot=-110)])
shot(set='street', era='past', time='8:05 AM', label='MONDAY', place='THE WALK TO SCHOOL', dur=4.6, text='You could rebuild the bus engine. You are late.', cam=cam([-1.2, 1.2, 6.6], [-2.4, 1.2, 5.4], [-4.9, 0.9, 0.6], fov=46),
     chars=[act('kid', [(0, 'walk', 'smile'), (3.6, 'walk', 'worry')], path=[[-4.7, -3.0], [-4.7, 3.0]], mv=(0, 4.4)), act('max', [(0, 'walk', 'happy', None, [-4.7, 1.0, 0.0])], path=[[-5.5, -2.6], [-5.5, 3.4]], mv=(0, 4.4))], crowd=2)

# ---- school
def seat(x, row): return [x, round(-2.0 + row * 1.9 + 0.57, 2)]
CH = 0.78   # seat height for a 0.62-scale kid on a school chair (surface 0.48 / scale)
SX = [-3.0, -1.1, 0.8, 2.7]
def school(boardlines=None, **k):
    props = [dict(type='board', at=[0, -4.78], rot=0, lines=boardlines or ['LESSON ONE', '2 + 2 = ?'], y=1.95, w=4.6, h=1.5)]
    k.setdefault('props', props)
    return shot(set='school', variant='bare', era='past', place='SCHOOL, ROOM 4', **k)
kids = lambda t=0.0: [act('c1', [(0, 'sit', 'smile')], at=seat(SX[0], 0), rot=180, seat=CH), act('c2', [(0, 'sit', 'neutral')], at=seat(SX[2], 0), rot=180, seat=CH),
                      act('c3', [(0, 'sit', 'happy')], at=seat(SX[0], 1), rot=180, seat=CH), act('c4', [(0, 'sit', 'neutral')], at=seat(SX[3], 1), rot=180, seat=CH), act('max', [(0, 'sit', 'smile')], at=seat(SX[2], 1), rot=180, seat=CH)]
school(time='9:00 AM', label='MONDAY', dur=4.2, text='Class starts. The teacher asks an easy question.', cam=cam([4.8, 2.3, 5.2], [4.0, 2.3, 4.6], [-0.5, 1.0, -1.5], fov=56),
       chars=kids() + [act('you', [(0, 'sit', 'smile')], at=seat(SX[1], 0), rot=180, seat=CH), act('teacher', [(0, 'stand', 'smile', None, [-1.1, 1.0, -1.4]), (2.0, 'talk', 'smile')], at=[0.0, -3.9], rot=0)])
school(time='9:02 AM', label='MONDAY', dur=4.6, text='"Four," you say. "Also, the universe is expanding faster than we thought."', cam=cam([1.6, 1.5, -3.0], [1.2, 1.5, -3.2], [-1.2, 0.9, -0.8], fov=48),
       chars=[act('you', [(0, 'sit', 'smile', None, [0.0, 1.2, -3.9]), (0.6, 'talk', 'happy', None, [0.0, 1.2, -3.9]), (3.0, 'sit', 'happy')], at=seat(SX[1], 0), rot=180, seat=CH)], 
       tags=[EQ('2 + 2 = 4', -1.9, 1.6, -1.4, 1.0)])
school(time='9:03 AM', label='MONDAY', dur=4.4, text='The teacher drops her chalk.', cam=cam([2.4, 1.7, 1.2], [1.8, 1.7, 0.6], [-0.2, 1.4, -3.9], fov=50),
       chars=[act('teacher', [(0, 'talk', 'smile', None, [-1.1, 1.0, -1.4]), (0.9, 'recoil', 'surprise'), (2.4, 'stand', 'worry', None, [-1.1, 1.0, -1.4])], at=[0.0, -3.9], rot=0)],
       items=[dict(type='pencil', pos=[0.1, 1.2, -3.7], phases=[dict(t=1.0, dur=0.5, fall=dict(to=[0.05, 0.0, -3.5]))])], sfx=[dict(t=1.0, name='pop', gain=-6), dict(t=1.4, name='thud', gain=-10)])
school(time='9:30 AM', label='MONDAY', dur=4.4, text='You finish the exam in three seconds.', cam=cam([-0.3, 1.4, -3.6], [-0.7, 1.4, -3.4], [-1.1, 0.85, -1.4], fov=50),
       chars=[act('you', [(0, 'sit', 'serious', None, [-1.1, 0.7, -1.4]), (1.3, 'sit', 'smile'), (2.0, 'sit', 'happy')], at=seat(SX[1], 0), rot=180, seat=CH)] + kids(),
       items=[dict(type='notebook', pos=[-1.1, 0.76, -1.55])], sfx=[dict(t=0.2, name='tick', gain=-6), dict(t=0.9, name='tick', gain=-6), dict(t=1.6, name='tick', gain=-6)])
school(time='11:50 AM', label='MONDAY', dur=4.6, text='By lunch, strangers in black suits arrive.', cam=cam([-4.6, 2.2, 5.6], [-3.8, 2.2, 4.8], [1.8, 1.1, -0.8], fov=56),
       props=[dict(type='board', at=[0, -4.78], rot=0, lines=['2 + 2 = 4'], y=1.95, w=4.6, h=1.5)],
       chars=kids() + [act('you', [(0, 'sit', 'worry', None, [5.0, 1.2, 3.0])], at=seat(SX[1], 0), rot=180, seat=CH), act('teacher', [(0, 'stand', 'worry', None, [5.0, 1.2, 3.0])], at=[0.0, -3.9], rot=0),
              act('agent1', [(0, 'walk', 'serious'), (2.6, 'stand', 'serious')], path=[[6.6, 2.95], [5.3, 2.95], [3.9, 2.3]], mv=(0, 2.8)), act('agent2', [(0, 'walk', 'serious'), (2.6, 'stand', 'serious')], path=[[7.8, 2.95], [5.3, 2.95], [4.3, 3.9]], mv=(0.2, 3.1))],
       sfx=[dict(t=0.2, name='steps', gain=-8), dict(t=1.8, name='impact', gain=-8)])

# ---- the lab
def lab(**k):
    k.setdefault('props', [dict(type='board', at=[0, -3.86], rot=0, lines=['ENERGY', 'E = mc²', '∴ clean, free, forever'], y=1.8, w=3.2, h=1.5, bg='#10223a', ink='#9ff0e0', size=70)])
    return shot(set='room', variant='empty', era='future', place='THE LAB', **k)
lab(time='12:30 PM', label='MONDAY', dur=5.0, text='You solve clean energy before lunch.', cam=cam([3.2, 1.5, 3.4], [2.4, 1.5, 2.6], [-0.2, 1.1, -2.4], fov=56),
    chars=[act('you', [(0, 'point', 'smile', None, [0.0, 1.8, -3.8]), (2.6, 'talk', 'happy')], at=[0.0, -2.9], rot=180), act('sci1', [(0, 'stand', 'surprise', None, [0.0, 1.0, -3.0]), (2.0, 'clap', 'happy')], at=[-1.6, -2.0], rot=140),
           act('sci2', [(0, 'stand', 'surprise'), (2.4, 'cheer', 'happy')], at=[1.6, -2.1], rot=-140), act('sci3', [(0, 'hold', 'surprise', 'clipboard'), (2.2, 'handsup', 'happy')], at=[0.2, -1.2], rot=180)],
    sfx=[dict(t=2.0, name='sparkle', gain=-6), dict(t=2.6, name='chime', gain=-8)])
lab(time='1:15 PM', label='MONDAY', dur=4.4, text='They offer a lab, a fortune and a Nobel Prize.', cam=cam([2.6, 1.5, 2.4], [1.8, 1.5, 1.8], [0.0, 1.0, -1.0], fov=54),
    props=[], chars=[act('sci1', [(0, 'stand', 'smile', 'gold_coins', [0.0, 1.0, -0.2]), (1.2, 'reach', 'happy', 'gold_coins')], at=[0.0, -1.5], rot=0), act('you', [(0, 'stand', 'worry', None, [0.0, 1.0, -1.4]), (1.8, 'stand', 'serious')], at=[0.0, -0.4], rot=180)],
    items=[dict(type='trophy', pos=[0.6, 0.0, -1.0])])
lab(time='2:00 PM', label='MONDAY', dur=4.2, text='But you can hear laughing outside.', cam=cam([2.8, 1.2, 0.6], [2.4, 1.2, 0.2], [0.6, 0.9, -2.6], fov=48), props=[],
    chars=[act('you', [(0, 'stand', 'sad', None, [3.5, 1.3, 0.0]), (1.6, 'stand', 'sad', None, [3.5, 1.3, 1.5]), (3.0, 'stand', 'smile')], at=[0.6, -2.6], rot=100)], sfx=[dict(t=1.0, name='pop', gain=-12)])

# ---- the park (the park bench is at (2.4,-4) facing -x; cameras stay on its front side so nothing hides the sitters)
BZ = -4.0
def park(**k): return shot(set='park', era='past', place='THE PARK', label='MONDAY', **k)
park(time='4:40 PM', dur=4.4, text='Kids are playing. You watch from a bench.', cam=cam([-0.9, 1.0, -1.4], [-0.6, 1.0, -1.7], [2.4, 0.7, BZ], fov=50),
     chars=[act('you', [(0, 'sit', 'sad', None, [-3.0, 0.8, -7.0]), (2.0, 'sit', 'worry')], at=[2.4, BZ], rot=-90, seat=0.92), act('c2', [(0, 'run', 'happy')], path=[[-3.4, -9.0], [-1.0, -6.0], [-2.6, -2.0]], mv=(0, 4.2)), act('max', [(0, 'run', 'happy')], path=[[-4.5, -3.0], [-3.0, -7.0], [-4.0, -10.0]], mv=(0, 4.2))])
park(time='4:50 PM', dur=4.6, text='"Want to play?" asks Max.', cam=cam([-1.9, 1.3, -1.0], [-1.6, 1.3, -1.3], [1.1, 0.9, -3.7], fov=52),
     chars=[act('you', [(0, 'sit', 'surprise', None, [0.4, 1.0, -3.4]), (2.0, 'sit', 'happy')], at=[2.4, BZ], rot=-90, seat=0.92), act('max', [(0, 'walk', 'smile', 'soccer_ball', [2.4, 0.9, BZ]), (2.0, 'stand', 'happy', 'soccer_ball')], path=[[-2.4, -2.0], [0.3, -3.4]], mv=(0, 2.2), ease='smooth')])
park(time='5:10 PM', dur=4.6, text='You know the physics of a perfect kick. You still miss.', cam=cam([3.0, 1.2, 1.0], [2.4, 1.2, 0.4], [0.0, 0.5, -3.0], fov=52),
     chars=[act('you', [(0, 'stand', 'serious', None, [0.0, 0.2, -3.0]), (1.2, 'run', 'serious'), (2.4, 'stand', 'surprise')], path=[[-1.6, -1.0], [0.0, -2.6]], mv=(1.0, 1.4)), act('max', [(0, 'stand', 'smile'), (2.8, 'cheer', 'happy')], at=[2.0, -4.6], rot=-140)],
     items=[dict(type='soccer_ball', pos=[0.0, 0.0, -3.0], phases=[dict(t=2.2, dur=1.4, roll=dict(to=[-2.0, 0.0, -6.0]))])], sfx=[dict(t=2.2, name='thud', gain=-8)])
park(time='5:40 PM', dur=4.4, text='Max laughs. So do you.', cam=cam([2.2, 1.2, -1.6], [1.6, 1.2, -2.0], [-0.5, 0.9, -5.0], fov=52),
     chars=[act('you', [(0, 'run', 'happy')], path=[[-3.0, -9.0], [-0.5, -4.5]], mv=(0, 4.0)), act('max', [(0, 'run', 'happy')], path=[[0.5, -9.0], [-1.6, -4.0]], mv=(0, 4.0)), act('c2', [(0, 'cheer', 'happy')], at=[1.6, -6.0], rot=-60)])
park(time='7:15 PM', dur=5.4, text='Some things are not in any book. What would you do with everything?', cam=cam([-2.4, 1.1, -4.0], [-2.0, 1.1, -4.0], [2.4, 0.95, BZ], fov=40),
     chars=[act('you', [(0, 'sit', 'happy', None, [2.4, 1.4, -3.5])], at=[2.4, BZ - 0.45], rot=-90, seat=0.92), act('max', [(0, 'sit', 'happy', None, [2.4, 1.4, -4.5])], at=[2.4, BZ + 0.45], rot=-90, seat=0.92)])

spec = dict(title='What if you woke up as a kid knowing everything?', mood='hopeful', res=1, out='kidknows.mp4', cast=cast, shots=shots, godrays=0.7, clouds=0.5)
reframe(shots, {17: 0.55, 19: 2.2})
write('kid-knows-everything.story.json', spec, shots)
