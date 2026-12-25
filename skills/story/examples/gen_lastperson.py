#!/usr/bin/env python3
"""Generates last-person.story.json: you wake up alone on Earth, leave a lamp in your window every night, and one night a second window lights up.
   python3 skills/story/examples/gen_lastperson.py
Setting brief: today, a European city; day 1 (cars left with open doors), day 12 the power fails, day 200 grass in the road, then one clear night. You alone, until the end."""
from storykit import act, cam, write

FACE = dict(skin=0xd9a072, hair=0x2a1c14, hairStyle='short', scale=0.92)
cast = {
    'you': dict(FACE, top=0x2f7f8f, bottom=0x343a4c, style='hoodie'),
    'late': dict(FACE, top=0x2f7f8f, bottom=0x343a4c, style='hoodie', faceGear='beard', faceColor=0x2a1c14),
    'her': dict(skin=0x9a6544, hair=0x1c1410, hairStyle='bun', top=0xd9a02c, bottom=0x4a3a34, scale=0.88),
    'doll': dict(skin=0xf4f1ec, hair=0xf4f1ec, hairStyle='short', top=0xc8405a, bottom=0xf4f1ec, shoes=0xf4f1ec, hat='bowler', hatColor=0x22242c, scale=0.92),
}
shots = []
def shot(**k):
    k.setdefault('crowd', 0); k.setdefault('traffic', False); k.setdefault('hud', bool(k.get('stat'))); k.setdefault('hudTop', True); shots.append(k); return k
def day(n, sub=''): return dict(label='Last person on Earth', value=f'Day {n}', sub=sub)
def street(**k): return shot(set='street', era='past', variant=k.pop('variant', 'empty'), **k)

# ---- day 1
street(time='7:40 AM', dur=3.7, title=dict(text='What if you woke up as the last person on Earth?', hl='the last person on Earth'), text='No engines. No voices. Nobody.',
       cam=cam([0.6, 2.2, 13.5], [0.2, 5.6, 17.0], [0.2, 2.2, -8], [0, 3.0, -14], 54), noViewCheck=True, chars=[act('you', [(0, 'stand', 'worry'), (1.0, 'look_around', 'worry')], at=[0.1, 5.2], rot=180)])
def room(**k): return shot(set='room', era='past', **k)
room(time='7:00 AM', dur=3.3, text='Your alarm rings. Nothing else does.', cam=cam([1.7, 1.85, 3.0], [1.5, 1.75, 2.5], [-0.72, 0.85, -2.3], fov=54), items=[dict(type='alarm_clock', pos=[0.27, 0.655, -3.4])],
     chars=[act('you', [(0, 'sit_slump', 'sleepy'), (1.5, 'sit_attentive', 'worry', None, [0.4, 1.5, -0.4])], at=[-1.5, -1.66], rot=0)], sfx=[dict(t=0.1, name='buzz', gain=-6), dict(t=0.7, name='buzz', gain=-8)])
room(time='7:05 AM', dur=3.4, text='You write to everyone. Nobody answers.', capY=330, cam=dict(pov=dict(at=[-1.5, -1.2], yaw=180, pitch=-8, eye=1.3)),
     fp=dict(phone='text', data=dict(**{'from': 'Everyone'}, status='last seen yesterday', clock='7:05', msgs=[dict(text='Hello?', me=True), dict(text='Is anyone there?', me=True), dict(text='Anyone at all?', me=True)])), sfx=[dict(t=0.8, name='pop', gain=-8), dict(t=1.5, name='pop', gain=-10)])
street(time='8:10 AM', dur=3.6, text='The cars are still here. The people are not.', stat=day(1), cam=cam([-4.9, 1.7, -2.2], [-4.6, 1.75, -1.2], [-2.5, 0.85, 5.4], fov=58), noViewCheck=True,
       chars=[act('you', [(0, 'walk_slow', 'worry', None, [-1.7, 0.8, 4.5]), (2.4, 'stand', 'worry', None, [-1.6, 0.8, 4.4])], path=[[-4.7, 7.6], [-4.2, 4.9]], mv=(0, 2.4), rotEnd=100)], sfx=[dict(t=1.6, name='blip', gain=-18)])
street(time='8:20 AM', dur=3.0, text='This coffee is still warm.', cam=cam([-5.35, 1.72, 1.35], [-5.75, 1.6, 1.0], [-7.15, 1.2, 0.1], fov=40), noViewCheck=True, props=[dict(type='steam', at=[-7.25, 0.1, 1.2]), dict(type='steam', at=[-6.72, -0.15, 1.2])], chars=[])
street(time='8:30 AM', dur=3.4, text='You shout. Only the pigeons answer.', props=[dict(type='pigeons', at=[0, 7.0, -0.22], n=60, w=5.5, d=6, flyAt=1.0)], cam=cam([-0.6, 1.0, 12.2], [-0.5, 1.3, 11.6], [0.2, 1.6, 5.0], [0.2, 2.6, 4.0], 54), noViewCheck=True,
       chars=[act('you', [(0, 'stand', 'worry'), (0.6, 'hail', 'surprise'), (2.0, 'stand', 'surprise', None, [0.6, 4.0, 8.5])], at=[0.1, 2.4], rot=0)], sfx=[dict(t=1.0, name='swipe', gain=-6), dict(t=1.25, name='swipe', gain=-8), dict(t=1.5, name='swipe', gain=-10)])

# ---- the good days: everything is yours
shot(set='market', time='11:00 AM', dur=3.2, text='So every shop is free.', stat=day(2), props=[dict(type='cart', at=[0.62, 0.5], rot=0)], cam=cam([-0.35, 1.6, 4.7], [-0.25, 1.5, 3.8], [0.0, 1.1, -1.0], fov=54),
     chars=[act('you', [(0, 'look_around', 'smile', 'cake_slice'), (1.3, 'joy_jump', 'happy', 'cake_slice')], at=[-0.5, -0.2], rot=10)], sfx=[dict(t=1.4, name='sparkle', gain=-10)])
street(time='5:30 PM', dur=2.9, text='Every road is yours.', variant='open', props=[dict(type='drivecar', at=[1.3, -42], to=[1.3, 20], over=3.2, color=0xd8242e)], cam=cam([-2.6, 0.75, 7.5], [-2.9, 0.8, 7.9], [1.1, 0.7, -16], [1.3, 0.6, 2.0], 52), noViewCheck=True, chars=[], sfx=[dict(t=0.1, name='riser', gain=-10), dict(t=2.0, name='whoosh', gain=-2)])
shot(set='mansion', time='8:00 PM', dur=3.0, text='Every palace is yours, too.', cam=cam([1.6, 1.4, 6.4], [-0.6, 1.7, 7.0], [0, 1.5, 0.5], fov=54), chars=[act('you', [(0, 'dance_arms_up', 'happy'), (1.5, 'dance_bounce', 'happy')], at=[0, 1.4], rot=10)], sfx=[dict(t=0.3, name='chime', gain=-10)])

# ---- the power fails
def roof(**k): return shot(set='roof', shadowR=26, **k)
roof(time='9:30 PM', dur=3.7, text='Then the city goes dark.', stat=day(12, 'the power fails'), power=[1, 0], cam=cam([0.3, 2.5, 5.0], [0.1, 2.2, 3.8], [0.4, 0.2, -30], [0.4, 0.2, -30], 56), noViewCheck=True, dof=0.001,
     chars=[act('you', [(0, 'stand', 'neutral'), (1.8, 'surprised', 'surprise')], at=[-0.7, -1.7], rot=180)], sfx=[dict(t=0.8, name='thud', gain=-8), dict(t=1.5, name='thud', gain=-6), dict(t=2.3, name='thud', gain=-4), dict(t=3.0, name='boom', gain=-4)])
D = [0, -2.2]; YOU, OTHER = [-1.0, -2.2], [1.0, -2.2]
def flat(n, **k):
    p = [dict(type='dinner', at=D), dict(type='tally', at=[-3.44, -0.6, 1.75], rot=90, n=n, w=2.6, h=1.5)] + k.pop('props', [])
    k.setdefault('power', 0); return shot(set='flat', props=p, **k)
flat(60, time='5:30 PM', dur=3.2, text='You count the days on the wall.', stat=day(60), cam=cam([-0.6, 1.7, 1.7], [-1.0, 1.65, 1.2], [-3.3, 1.45, -0.6], fov=52),
     chars=[act('late', [(0, 'write', 'neutral', 'pencil', [-3.4, 1.4, -0.7]), (2.2, 'sad_head_down', 'sad', 'pencil')], at=[-2.78, -0.75], rot=-90, holdHand=0)], sfx=[dict(t=0.8, name='tick', gain=-8), dict(t=1.2, name='tick', gain=-8), dict(t=1.6, name='tick', gain=-8)])
street(time='6:20 PM', dur=3.6, text='You tell jokes to a mannequin. It never laughs.', power=0, props=[dict(type='bench', at=[-5.2, -5.6], rot=90, len=2.6)], cam=cam([-0.7, 1.55, -5.1], [-1.2, 1.5, -5.25], [-5.1, 0.95, -5.6], fov=52),
       chars=[act('late', [(0, 'sit_talk', 'happy', '', [-4.4, 1.3, -5.9]), (1.5, 'sit_laugh', 'happy', '', [-4.4, 1.3, -5.9]), (2.8, 'sit_slump', 'sad')], at=[-5.2, -4.95], rot=90), dict(who='doll', at=[-5.2, -6.25], rot=90, seq=[dict(t=0, pose='sit_hands_lap', face='neutral')], still=True)])

# ---- the table for two and the lamp
SILL = [0.75, -3.95, 0.84]; LAMP = dict(type='oillamp', at=SILL, k=7); TL = dict(type='oillamp', at=[0, -2.2, 0.605], k=5)
flat(90, time='9:00 PM', dur=3.2, text='Every night, you set the table for two.', props=[TL], cam=cam([0.3, 1.85, 3.7], [0.1, 1.75, 2.9], [0, 0.95, -2.2], fov=54),
     chars=[act('late', [(0, 'sit_relaxed', 'neutral', None, [0.9, 1.2, -2.0]), (1.8, 'sit_hands_lap', 'sad', None, [0.9, 0.9, -2.1])], at=YOU, rot=90)])
flat(90, time='9:20 PM', dur=3.0, text='The other chair stays empty.', props=[TL], cam=cam([-2.3, 1.55, -0.9], [-2.0, 1.5, -1.05], [0.9, 0.7, -2.25], fov=50), noViewCheck=True,
     chars=[act('late', [(0, 'sit_slump', 'sad', None, [1.0, 0.9, -2.2])], at=YOU, rot=90)], sfx=[dict(t=0.8, name='heartbeat', gain=-12)])
flat(90, time='9:40 PM', dur=3.5, text='You leave a lamp in the window. Just in case.', props=[dict(LAMP, onAt=0.9)], cam=cam([-1.9, 1.7, -0.7], [-1.35, 1.6, -1.35], [0.5, 1.2, -3.6], fov=52),
     chars=[act('late', [(0, 'reach', 'neutral', None, [0.75, 1.1, -3.95]), (1.6, 'stand', 'smile', None, [0.75, 1.15, -3.95])], at=[0.7, -3.2], rot=180)], sfx=[dict(t=0.9, name='chime', gain=-10)])
street(time='7:30 AM', dur=3.3, variant='wild', text='Grass grows through the road.', stat=day(200), power=0, props=[dict(type='deer', at=[-4.4, -0.3], to=[1.2, 0.2], over=4.4, antlers=True), dict(type='deer', at=[-5.2, -7.2], to=[0.2, -7.4], over=4.4, scale=0.86), dict(type='deer', at=[3.2, -9.5], rot=-60, scale=0.8)],
       cam=cam([1.3, 1.35, 7.2], [1.0, 1.5, 6.2], [-0.4, 1.0, -1.0], fov=56), noViewCheck=True, chars=[])

# ---- the other window
FAR = [8, -88, 3]
roof(time='11:30 PM', dur=3.6, text='Then, one night, you see a light.', stat=day(214), power=0, props=[dict(type='lonelight', at=FAR, onAt=1.0, size=1.25)], cam=cam([0.5, 2.1, 3.9], [0.5, 2.0, 3.0], [0.9, 1.2, -30], [1.6, 1.4, -30], 54), noViewCheck=True, dof=0.001,
     chars=[act('late', [(0, 'stand', 'neutral'), (1.5, 'surprised', 'surprise'), (2.7, 'point_far', 'surprise')], at=[-0.35, -1.7], rot=172)], sfx=[dict(t=1.0, name='chime', gain=-4), dict(t=1.8, name='heartbeat', gain=-6)])
street(time='11:40 PM', dur=3.2, variant='wild', text='You run across the whole city.', power=0, cam=dict(cam([-3.3, 1.5, -1.0], [-3.3, 1.5, 9.0], [-4.95, 1.2, -5.8], [-4.95, 1.2, 4.2], 54), linear=True), noViewCheck=True,
       chars=[act('late', [(0, 'run_sprint', 'happy', 'lantern')], path=[[-4.95, -5.8], [-4.95, 5.2]], mv=(0, 3.2))], props=[dict(type='glowlight', at=[-4.2, -5.2, 1.3], to=[-4.2, 5.8], over=3.2, k=16)], sfx=[dict(t=0.2, name='heartbeat', gain=-6), dict(t=1.6, name='heartbeat', gain=-4)])
shot(set='hallway', time='12:10 AM', dur=3.0, power=0, text='The door is open.', props=[dict(type='door', at=[0, -5.86], rot=0, color=0x4a3226, glow=0xffb868, glowK=1.1, openAt=0.1, openDur=1.6)], cam=cam([-0.55, 1.65, 0.6], [-0.45, 1.6, -0.6], [0.05, 1.15, -5.6], fov=50),
     chars=[act('late', [(0, 'walk_slow', 'surprise'), (1.15, 'stand', 'surprise')], path=[[0.1, -2.6], [0.25, -3.9]], mv=(0, 1.0), rotEnd=180)], sfx=[dict(t=1.0, name='riser', gain=-16)])
MINE = [-11, -92, 2]
def hers(**k):
    p = [dict(type='dinner', at=D, color=0x6a4630, chair=0x3f5a4a), dict(type='oillamp', at=SILL, k=7), dict(type='tally', at=[-3.44, -0.6, 1.75], rot=90, n=214, w=2.9, h=2.0, per=9, lw=6, ink='#24382a'), dict(type='papernote', at=[0.0, -1.97, 0.609], rot=0, lines=['I saw your lamp.', 'I went to find you.'], w=0.5, h=0.3, size=104)] + k.pop('props', [])
    return shot(set='flat', variant='hers', power=0, props=p, **k)
hers(time='12:11 AM', dur=3.0, text='The table is set for two.', cam=cam([0.5, 1.95, 3.8], [0.3, 1.85, 3.2], [-0.1, 0.95, -2.0], fov=54), chars=[act('late', [(0, 'walk_slow', 'happy'), (1.3, 'look_around', 'worry')], path=[[-0.9, 0.6], [-0.6, -0.55]], mv=(0, 1.3), rotEnd=175)])
hers(time='12:12 AM', dur=3.2, text='Someone else was counting the days.', cam=cam([0.1, 1.7, 1.4], [-0.25, 1.65, 1.1], [-2.85, 1.45, -0.85], fov=60), noViewCheck=True, props=[dict(type='glowlight', at=[-1.7, 0.1, 1.5], k=7)], chars=[act('late', [(0, 'awe', 'surprise', None, [-3.4, 1.7, -0.9]), (1.6, 'hand_on_heart', 'surprise', None, [-3.4, 1.7, -0.9])], at=[-2.35, -1.05], rot=-90)])
hers(time='12:13 AM', dur=3.4, text='And there is a note.', cam=cam([0.03, 1.85, -1.2], [0.02, 1.66, -1.45], [0, 0.6, -1.99], fov=48), noViewCheck=True, props=[dict(type='glowlight', at=[0.5, -1.4, 1.3], k=3.5, color=0xffe6c0)], chars=[], sfx=[dict(t=0.9, name='sparkle', gain=-8)])
hers(time='12:14 AM', dur=3.4, text='Across the city, your own lamp is burning.', props=[dict(type='lonelight', at=MINE, size=1.25)], cam=cam([0.5, 1.75, 1.4], [0.35, 1.75, 0.5], [-2.2, 1.35, -20], [-2.4, 1.3, -20], 50), noViewCheck=True, dof=0.001,
     chars=[act('late', [(0, 'stand', 'surprise', None, [-2.6, 1.3, -20]), (1.8, 'hand_on_heart', 'surprise', None, [-2.6, 1.3, -20])], at=[0.78, -3.15], rot=190)], sfx=[dict(t=0.6, name='heartbeat', gain=-5), dict(t=1.9, name='heartbeat', gain=-5)])
T2 = [TL, LAMP]
flat(214, time='12:50 AM', dur=3.8, text='The other chair is not empty.', props=T2, cam=cam([-1.9, 1.7, 1.5], [-1.45, 1.6, 0.8], [0.75, 0.95, -2.2], fov=50),
     chars=[act('her', [(0, 'sit_hands_lap', 'worry', None, [-0.4, 1.1, -2.2]), (1.2, 'sit_attentive', 'surprise', None, [-1.4, 1.5, 0.3]), (2.3, 'sit_attentive', 'happy', None, [-1.4, 1.5, 0.3])], at=OTHER, rot=-90)], sfx=[dict(t=1.3, name='sparkle', gain=-6)])
pair = lambda: [act('late', [(0, 'sit_talk', 'happy', None, [0.5, 1.2, -1.9]), (2.0, 'sit_laugh', 'happy', None, [0.5, 1.2, -1.9])], at=YOU, rot=90), act('her', [(0, 'sit_laugh', 'happy', None, [-0.5, 1.2, -1.9]), (1.8, 'sit_talk', 'happy', None, [-0.5, 1.2, -1.9])], at=OTHER, rot=-90)]
flat(214, time='12:55 AM', dur=3.4, text='Who would you hope to find?', props=T2, cam=cam([0.2, 1.75, 3.6], [0.1, 1.65, 2.6], [0, 0.95, -2.2], fov=54), chars=pair())
flat(214, time='12:55 AM', dur=3.4, props=T2 + [dict(type='glowlight', at=[5, -17, 8], k=130, r=60, color=0x6f86d0)], cam=dict(cam([0, 1.75, -7.0], [0, 2.6, -21], [0, 1.4, -2.2], [0, 1.2, -3], 50), linear=False), noViewCheck=True, dof=0.001, chars=pair(), sfx=[dict(t=0.4, name='chime', gain=-10)])

spec = dict(title='What if you woke up as the last person on Earth?', mood='cold', clouds=0.25, dof=0.005, res=1, out='lastperson.mp4', cast=cast, shots=shots)
if __name__ == '__main__':
    import storykit
    storykit.hud_once = lambda s: None          # the HUD is set by hand here
    write('last-person.story.json', spec, shots)
