#!/usr/bin/env python3
"""Generates richest-man.story.json: you wake up as the richest man on Earth, and the one message that does not ask for money is from your best friend.
   python3 skills/story/examples/gen_richest.py
Setting brief: today, spring; a poor man's bedroom, a park bench at night, a town street in the morning, a country estate and its marble hall."""
from storykit import act, cam, write

FACE = dict(skin=0xd9a072, hair=0x2a1c14, hairStyle='short', scale=0.92)
SUIT = dict(FACE, top=0x1c2440, bottom=0x1c2440, shoes=0x101014, body='bowtie', bodyColor=0xd9a63a)
cast = {
    'you': dict(FACE, top=0x2f7f8f, bottom=0x343a4c, style='hoodie'), 'rich': SUIT,
    'sam': dict(skin=0x8d5a3a, hair=0x1c1410, hairStyle='curly', top=0xc8453a, bottom=0x2f3a5a, scale=0.92),
    'banker': dict(preset='banker'), 'lawyer': dict(preset='lawyer'), 'biz': dict(preset='businessman'), 'photo': dict(preset='photographer'),
    'butler': dict(preset='waiter'), 'guard1': dict(preset='security_guard'), 'guard2': dict(preset='security_guard', skin=0xe8b98f),
    'dj': dict(preset='dj'), 'rock': dict(preset='rockstar'), 'magic': dict(preset='magician'), 'tour': dict(preset='tourist'), 'foot': dict(preset='footballer'), 'king': dict(preset='king'), 'clown': dict(preset='clown'),
}
shots = []
def shot(**k):
    k.setdefault('crowd', 0); k.setdefault('traffic', False); k.setdefault('hud', bool(k.get('stat') or k.get('place'))); k.setdefault('hudTop', True); shots.append(k); return k

# ---- the bench in the park: 2.5 m long, on the left of the path, facing it. Two seats 0.76 m either side of the pizza
BX, BZ = -2.5, -3.5
BENCH = [dict(type='bench', at=[BX, BZ], rot=90, len=2.5), dict(type='lamp', at=[-2.9, -5.9], light=60)]
PIZZA = dict(type='pizza_box_open', pos=[BX + 0.02, 0.29, BZ], rot=90)
YOU, SAM = [BX, BZ + 0.76], [BX, BZ - 0.76]
face_sam, face_you = [BX + 0.9, 1.4, BZ - 0.1], [BX + 0.9, 1.4, BZ + 0.1]   # turned to each other, but still open to the camera
def park(**k): return shot(set='park', era='past', props=BENCH, **k)

park(time='9:30 PM', dur=4.6, title=dict(text='What if you woke up as the richest man on Earth?', hl='the richest man on Earth'), text='One bench. One pizza. One best friend.',
     cam=cam([2.3, 1.7, -2.3], [1.5, 1.5, -2.9], [-2.4, 0.95, -3.45], fov=48), items=[PIZZA],
     chars=[act('you', [(0, 'sit_eat', 'happy', 'pizza_slice', face_sam), (2.6, 'sit_laugh', 'happy', 'pizza_slice', face_sam)], at=YOU, rot=90),
            act('sam', [(0, 'sit_talk', 'happy', '', face_you), (2.8, 'sit_laugh', 'happy', '', face_you)], at=SAM, rot=90)], sfx=[dict(t=2.7, name='pop', gain=-12)])

# ---- the old room
def room(**k): return shot(set='room', era='past', **k)
room(time='11:52 PM', dur=3.4, text='You fall asleep with twelve dollars.', stat=dict(label='Bank balance', value='$12', sub='payday is in six days'),
     cam=cam([1.9, 2.3, 0.9], [1.3, 2.1, 0.2], [-1.75, 0.55, -2.55], fov=50), chars=[act('you', [(0, 'lie', 'sleepy')], at=[-1.98, -2.32], rot=0)])
room(time='7:00 AM', dur=3.4, text='Your phone will not stop buzzing.', cam=cam([1.0, 1.35, 1.9], [0.5, 1.25, 1.2], [-1.4, 0.95, -1.6], fov=46),
     chars=[act('you', [(0, 'sit_slump', 'sleepy', ''), (1.0, 'sit_hands_lap', 'sleepy', 'phone', [-1.4, 0.75, -0.9]), (2.2, 'sit_hands_lap', 'surprise', 'phone', [-1.4, 0.75, -0.9])], at=[-1.5, -1.66], rot=0)],
     sfx=[dict(t=0.2, name='buzz', gain=-8), dict(t=1.4, name='buzz', gain=-8), dict(t=2.1, name='notify', gain=-6)])
room(time='7:01 AM', dur=3.4, text='Your bank says good morning.', capY=330, cam=dict(pov=dict(at=[-1.5, -1.2], yaw=180, pitch=-8, eye=1.3)),
     fp=dict(phone='lock', data=dict(time='7:01', date='Saturday', clock='7:01', line='', notif=dict(app='BANK', title='New balance', text='$400,000,000,000'))), sfx=[dict(t=0.7, name='notify', gain=-4)])
room(time='7:01 AM', dur=3.4, text='Eleven zeros. You count them twice.', stat=dict(label='Bank balance', value='$400,000,000,000', sub='the most on Earth'),
     cam=cam([-0.4, 1.5, 2.0], [-0.7, 1.5, 1.4], [-1.5, 1.5, -1.6], fov=45),
     chars=[act('you', [(0, 'sit_hands_lap', 'surprise', 'phone', [-1.45, 0.7, -0.9]), (1.7, 'sit_attentive', 'surprise', 'phone', [-0.6, 1.4, 1.0])], at=[-1.5, -1.66], rot=0)], sfx=[dict(t=0.6, name='sparkle', gain=-8), dict(t=1.8, name='heartbeat', gain=-6)])

# ---- the line outside the door (house number 12, east side of the street)
HOUSE = [dict(type='door', at=[8.35, -2.5], rot=-90, color=0x5a3a52, kind='house', number='12', glow=0xffc77a, glowK=0.8, open=1)]
def street(**k): return shot(set='street', era='past', **k)
Q = [('banker', 5.75, -2.15, 90), ('lawyer', 5.55, -3.45, 60), ('biz', 5.35, -4.7, 30), ('photo', 5.25, -5.8, 10), ('tour', 5.2, -6.85, 0), ('magic', 4.95, -7.95, 0)]
street(time='8:00 AM', dur=3.6, text='By eight, there is a line outside your door.', props=HOUSE, cam=cam([2.7, 2.4, 3.0], [3.1, 2.15, 2.3], [6.35, 1.05, -2.7], fov=54),
       chars=[act('you', [(0, 'stand', 'surprise', '', [5.6, 1.4, -4.0])], at=[7.45, -2.15], rot=-90)] +
             [act(w, [(0, 'stand', 'smile', None, [7.4, 1.5, -2.2]), (0.6 + 0.25 * i, ['bow_head', 'hail', 'present', 'hold', 'hail', 'wave_small'][i], 'happy', None, [7.4, 1.5, -2.2])], at=[x, z], rot=r) for i, (w, x, z, r) in enumerate(Q)],
       sfx=[dict(t=0.9, name='camera', gain=-8), dict(t=1.7, name='camera', gain=-10)])
street(time='8:01 AM', dur=3.8, text='Yesterday, this man refused to lend you ten dollars.', props=HOUSE, cam=cam([3.9, 1.6, 1.5], [4.3, 1.55, 1.0], [6.55, 1.15, -2.15], fov=52),
       chars=[act('banker', [(0, 'bow_deep', 'smile', ''), (1.7, 'offer', 'happy', '', [7.4, 1.5, -2.2])], at=[5.75, -2.15], rot=90), act('you', [(0, 'hands_on_hips', 'serious', '', [5.75, 1.0, -2.15]), (2.0, 'arms_crossed', 'serious', '', [5.75, 1.5, -2.15])], at=[7.45, -2.15], rot=-90)])

# ---- the estate at noon
DAYS = [0xc8202a, 0xe8b820, 0x2a62c8, 0x2f8a4a, 0xf0ece4, 0xe06a20, 0xd9a63a]
CARS = [dict(type='sportscar', at=[8.6, 14.6 - 2.9 * i], rot=-90, color=c) for i, c in enumerate(DAYS)]
def estate(**k): return shot(set='estate', era='past', props=CARS, **k)
estate(time='12:00 PM', dur=4.2, text='By noon, you own a house with its own fountain.', cam=cam([-1.0, 1.9, 15.5], [-2.6, 9.0, 21.0], [0, 2.6, -8.0], [0.6, 3.2, -10.0], 52), noViewCheck=True,
       chars=[act('rich', [(0, 'walk_proud', 'smile')], path=[[0.6, 10.5], [0.6, 5.6]], mv=(0, 4.2)), act('butler', [(0, 'walk', 'neutral')], path=[[-0.9, 12.0], [-0.9, 7.1]], mv=(0, 4.2))])
estate(time='12:20 PM', dur=3.4, text='Seven cars, one for each day. You cannot drive.', cam=cam([4.4, 2.6, 18.6], [4.9, 2.2, 17.6], [8.2, 0.6, 5.0], fov=50), noViewCheck=True,
       chars=[act('rich', [(0, 'present', 'happy', None, [8.6, 0.8, 8.0]), (1.9, 'shrug_big', 'worry', None, [4.6, 1.6, 18.0])], at=[5.2, 12.9], rot=20)], sfx=[dict(t=0.6, name='chime', gain=-10), dict(t=1.9, name='pop', gain=-8)])

# ---- the great hall
def hall(**k): return shot(set='mansion', era='past', **k)
hall(time='1:00 PM', dur=3.4, text='Someone is paid to hold your sandwich.', cam=cam([0.5, 1.6, 7.3], [0.4, 1.55, 6.6], [0.15, 1.1, 2.4], fov=48),
     chars=[act('rich', [(0, 'sit_relaxed', 'smile', None, [0.9, 1.3, 2.5]), (1.8, 'sit_laugh', 'happy', None, [1.3, 1.5, 5.8])], at=[-0.7, 2.4], rot=20), act('butler', [(0, 'attention', 'serious', 'sandwich'), (0.1, 'offer', 'serious', 'sandwich')], at=[0.75, 2.5], rot=-20, holdHand=0)],
     props=[dict(type='goldchair', at=[-0.7, 2.4], rot=20)])
PAL = [dict(type='cash_pallet', at=[x, z], rot=r, scale=1.25) for x, z, r in [(-1.75, 0.2, 0), (1.75, 0.2, 0), (-1.75, -1.4, 0), (1.75, -1.4, 0), (-1.75, -3.0, 0), (1.75, -3.0, 0), (-3.4, -1.4, 0), (3.4, -1.4, 0), (-3.4, 0.2, 0), (3.4, 0.2, 0)]]
hall(time='2:00 PM', dur=4.0, text='Spend a million dollars a day. It lasts a thousand years.', stat=dict(label='At $1,000,000 a day', value='1,095 years', sub='until it runs out'), props=PAL, cam=cam([0.4, 1.7, 5.2], [0.2, 2.6, 7.4], [0, 1.1, 0.2], fov=52),
     chars=[act('rich', [(0, 'awe', 'surprise', None, [1.7, 1.0, 0.2]), (1.8, 'look_around', 'worry')], at=[0, 1.3], rot=0)], sfx=[dict(t=0.6, name='sparkle', gain=-8)])
FR = [('dj', -1.75, 0.6), ('rock', 1.75, 0.6), ('magic', -2.7, -0.7), ('tour', 2.7, -0.7), ('foot', -1.35, -1.1), ('king', 1.35, -1.1), ('clown', -2.2, -2.5), ('biz', 2.2, -2.5), ('photo', -0.8, -2.8), ('banker', 0.8, -2.8)]
EMPTY = {w: '' for w, _, _ in FR}
def friends(steps, n=10):
    return [act(w, [(t + 0.07 * i * (t > 0), p[i % len(p)], f, h, l) for t, p, f, h, l in steps], at=[x, z], rot=round(-x * 9)) for i, (w, x, z) in enumerate(FR[:n])]
hall(time='7:00 PM', dur=3.8, text='By dinner, you have ten new best friends.', cam=cam([0.5, 2.0, 6.6], [0.2, 3.2, 8.2], [0, 1.2, -0.6], fov=52),
     chars=[act('rich', [(0, 'wave_small', 'happy')], at=[0, 1.9], rot=0)] + friends([(0, ['clap'], 'happy', '', [0, 1.4, 1.9]), (1.4, ['cheer', 'clap', 'fist_pump', 'clap_high'], 'happy', '', [0, 1.4, 1.9])]), sfx=[dict(t=0.3, name='chime', gain=-8), dict(t=1.4, name='sparkle', gain=-8)])
hall(time='7:20 PM', dur=3.8, text='They laugh at all your jokes. You have not told any.', cam=cam([0.5, 1.5, 4.9], [0.25, 1.5, 4.5], [0, 1.3, 1.9], fov=46),
     chars=[act('rich', [(0, 'shocked_freeze', 'neutral'), (1.8, 'shocked_freeze', 'worry', None, [-1.75, 1.4, 0.6])], at=[0, 1.9], rot=0)] + friends([(0, ['laugh', 'clap_slow', 'laugh'], 'happy', '', [0, 1.4, 1.9])]), sfx=[dict(t=0.3, name='pop', gain=-10)])
hall(time='7:40 PM', dur=3.4, text='Then each of them needs a small favor.', cam=cam([3.4, 2.2, 5.2], [2.9, 2.1, 4.9], [-0.3, 1.1, 0.9], fov=54),
     chars=[act('rich', [(0, 'stop_palm', 'worry', None, [0.6, 1.4, 0]), (1.6, 'nervous', 'worry', None, [-1.2, 1.4, 0.5])], at=[0, 2.6], rot=180)] + friends([(0, ['stand'], 'smile', 'letter', [0, 1.4, 2.6]), (0.5, ['offer', 'offer'] + ['plead'] * 8, 'smile', 'letter', [0, 1.4, 2.6])]), sfx=[dict(t=0.6, name='tick', gain=-8), dict(t=0.9, name='tick', gain=-8), dict(t=1.2, name='tick', gain=-8)])

hall(time='8:30 PM', dur=4.0, text='Only one message does not ask for money.', capY=1500, cam=dict(pov=dict(at=[0, 2.0], yaw=0, pitch=-3, eye=1.6)),
     fp=dict(phone='text', data=dict(**{'from': 'Sam'}, status='online', clock='8:30', msgs=[dict(text='Pizza tonight?'), dict(text='Same bench. My treat.'), dict(text='Bring napkins.')])), sfx=[dict(t=0.8, name='notify', gain=-4)])
hall(time='8:32 PM', dur=3.4, text='Your guards say no. Too dangerous.', cam=cam([3.5, 1.9, 0.2], [3.2, 1.8, 0.6], [0, 1.15, 3.7], fov=50),
     chars=[act('rich', [(0, 'walk', 'smile'), (1.4, 'stand', 'surprise', None, [0.5, 1.5, 4.6]), (2.0, 'sad_head_down', 'sad')], path=[[0, 0.6], [0, 2.7]], mv=(0, 1.2)),
            act('guard1', [(0, 'at_ease', 'serious', ''), (0.8, 'stop_palm', 'serious', '', [0, 1.4, 2.7])], at=[-0.55, 4.4], rot=180), act('guard2', [(0, 'at_ease', 'serious', ''), (0.9, 'shake_head', 'serious', '', None)], at=[0.6, 4.4], rot=180)], sfx=[dict(t=1.1, name='thud', gain=-8)])
hall(variant='dining', time='9:00 PM', dur=4.0, text='So you eat alone. Twenty chairs, one person.', cam=cam([0.5, 1.9, 4.6], [0.9, 2.9, 7.4], [0, 0.8, -5.5], fov=50), noViewCheck=True,
     chars=[act('rich', [(0, 'sit_slump', 'sad')], at=[0, -9.05], rot=0)])
hall(variant='dining', time='9:10 PM', dur=3.8, text='The steak costs nine thousand dollars. It tastes of nothing.', cam=cam([1.75, 1.55, -6.6], [1.5, 1.5, -6.85], [0, 0.88, -8.75], fov=46), items=[dict(type='steak_plate', pos=[0, 0.605, -8.27])],
     chars=[act('rich', [(0, 'sit_eat', 'neutral', 'gold_fork', [0, 0.7, -8.27]), (2.0, 'sit_hands_lap', 'sad', '', [0, 0.7, -8.27])], at=[0, -9.05], rot=0)])

# ---- across town
park(time='9:30 PM', dur=3.6, text='Across town, someone is saving you a seat.', cam=cam([1.5, 1.4, -5.6], [1.2, 1.35, -5.2], [-2.4, 0.85, -3.7], fov=46), items=[dict(PIZZA, type='pizza_box')],
     chars=[act('sam', [(0, 'sit_elbows_knees', 'neutral', ''), (1.6, 'sit_attentive', 'sad', '', [-0.5, 1.4, 3.0])], at=SAM, rot=90)])
estate(time='9:40 PM', dur=3.6, text='So the richest man on Earth sneaks out.', cam=cam([-1.9, 1.65, 13.2], [-2.0, 1.6, 13.8], [-1.5, 1.05, 5.6], fov=50),
       chars=[act('you', [(0, 'walk_sneak', 'worry')], path=[[-3.0, 4.6], [-3.0, 8.4]], mv=(0, 3.6)), act('guard1', [(0, 'guard_duty', 'serious', 'flashlight')], at=[0.0, 3.2], rot=165)], sfx=[dict(t=1.6, name='tick', gain=-10)])
street(time='9:50 PM', dur=3.2, text='No car. No guards. Just you.', cam=dict(cam([-4.55, 1.5, -0.9], [-4.65, 1.5, 7.9], [-4.95, 1.15, -5.6], [-4.95, 1.15, 3.8], 50), linear=True), chars=[act('you', [(0, 'run_jog', 'happy')], path=[[-4.95, -5.6], [-4.95, 3.8]], mv=(0, 3.2))])
FRONT = [YOU[0] + 0.53, YOU[1]]
park(time='10:00 PM', dur=5.0, text='"You still owe me five dollars."', textAt=2.6, cam=cam([2.0, 1.6, -2.6], [1.5, 1.5, -3.0], [-2.3, 0.95, -3.4], fov=50), items=[PIZZA],
     chars=[act('you', [(0, 'walk', 'smile', '', face_sam), (1.7, 'stand', 'smile', '', face_sam), (2.1, 'sit_relaxed', 'happy', '', face_sam)], path=[[-0.9, 0.4], [-1.3, -1.6], FRONT], mv=(0, 1.7), rotEnd=90),
            act('sam', [(0, 'sit_attentive', 'surprise', '', [-1.2, 1.4, -0.6]), (1.4, 'sit_relaxed', 'happy', '', face_you), (2.6, 'sit_talk', 'happy', '', face_you)], at=SAM, rot=90)], sfx=[dict(t=0.1, name='steps', gain=-8)])
park(time='10:01 PM', dur=3.8, text='The best five dollars you ever spent.', cam=cam([1.1, 1.55, -2.9], [0.75, 1.5, -3.1], [-2.35, 1.0, -3.5], fov=48), items=[PIZZA],
     chars=[act('you', [(0, 'sit_relaxed', 'happy', 'banknote', face_sam), (0.4, 'sit_relaxed', 'happy', 'banknote', face_sam), (2.4, 'sit_laugh', 'happy', '', face_sam)], at=YOU, rot=90),
            act('sam', [(0, 'sit_relaxed', 'smile', '', [BX + 0.4, 1.0, BZ]), (1.0, 'sit_relaxed', 'happy', '', [BX + 0.4, 1.0, BZ]), (2.4, 'sit_laugh', 'happy', 'banknote', face_you)], at=SAM, rot=90, holdHand=0)], sfx=[dict(t=2.3, name='sparkle', gain=-6)])
# your left hand holds the bill out; the friend's right hand comes up to it and takes it
shots[-1]['chars'][0]['seq'][1]['touch'] = dict(hand=1, at=[BX + 0.48, 0.93, BZ + 0.12]); shots[-1]['chars'][1]['seq'][1]['touch'] = dict(hand=0, at=[BX + 0.48, 0.93, BZ - 0.09])
P0, P1, P2 = [1.6, 1.6, -2.9], [3.0, 2.3, -1.6], [4.2, 2.9, -0.3]
pair = lambda: [act('you', [(0, 'sit_eat', 'happy', 'pizza_slice', face_sam)], at=YOU, rot=90), act('sam', [(0, 'sit_talk', 'happy', '', face_you)], at=SAM, rot=90)]
park(time='10:05 PM', dur=3.4, text='Who would you call first?', cam=dict(cam(P0, P1, [-2.4, 1.0, -3.4], [-2.3, 1.2, -3.5], 48), linear=True), items=[PIZZA], chars=pair())
park(time='10:05 PM', dur=3.2, cam=dict(cam(P1, P2, [-2.3, 1.2, -3.5], [-2.2, 1.5, -3.6], 48), linear=True), items=[PIZZA], chars=pair(), sfx=[dict(t=0.4, name='chime', gain=-12)])

import re
for s in shots:                                 # keep it moving: a little shorter, but never faster than three words a second
    s['dur'] = max(round(s['dur'] * 0.93, 1), round(len(re.findall(r"[\w']+", s.get('text', ''))) / 3.0, 1), 2.8)
spec = dict(title='What if you woke up as the richest man on Earth?', mood='warm', res=1, out='richestman.mp4', cast=cast, shots=shots)
if __name__ == '__main__':
    import storykit
    storykit.hud_once = lambda s: None          # the HUD is set by hand here
    write('richest-man.story.json', spec, shots)
