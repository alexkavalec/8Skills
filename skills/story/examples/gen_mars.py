#!/usr/bin/env python3
"""Generates mars.story.json: you wake up alone on Mars and follow barefoot prints until your air runs out.
   python3 skills/story/examples/gen_mars.py
Setting brief: Mars, a half-buried base on a red plain with craters and hills, one day from 9 AM to the next sunrise (butterscotch sky, blue sunset);
then a green valley with a lake and a white town. You alone until the girl; about a dozen townspeople at the end."""
from storykit import act, cam, write

FACE = dict(skin=0xd9a072, hair=0x2a1c14, hairStyle='short', scale=0.92)
cast = {
    'you': dict(FACE, top=0x8f9aa6, bottom=0x4a5260, style='hoodie'),
    'suit': dict(FACE, preset='mars_astronaut'),
    'bare': dict(FACE, preset='mars_astronaut', hat=None),
    'girl': dict(preset='mars_girl'),
}
P = [(0x8d5a3a, 0x1c1c1c, 'curly', 0xd9d0c0, 0x3f6f78, .92), (0xf0c9a8, 0x6a3b1e, 'long', 0xc8623a, 0x3a4252, .88), (0xe8b98f, 0xdddddd, 'white', 0x5a8a6a, 0x4a4038, .9), (0xc98d66, 0x2a1c14, 'bun', 0xe0b04a, 0x5a3a4a, .87),
     (0x5e3a26, 0x15100c, 'short', 0x4a78a8, 0x2f3a4a, .95), (0xf3d2b8, 0xcfae6a, 'short', 0xb84a4a, 0x3a3f4a, .93), (0xd9a066, 0x2a1d14, 'long', 0x7a5aa0, 0x3a3f4a, .88), (0x8d5a3a, 0x1c1c1c, 'short', 0xe8e0d0, 0x5a6a3a, .66), (0xe8b98f, 0x6a3b1e, 'bun', 0x58a0a8, 0x6a4a3a, .64)]
for i, (s, h, hs, t, b, sc) in enumerate(P): cast[f'p{i}'] = dict(skin=s, hair=h, hairStyle=hs, top=t, bottom=b, scale=sc)

shots = []
def shot(**k):
    k.setdefault('hud', bool(k.get('stat'))); k.setdefault('hudTop', True); shots.append(k); return k
def air(v, sub=''): return dict(label='Air left', value=v, sub=sub)
def mars(**k): k.setdefault('shadowR', 40); return shot(set='land', variant='mars', **k)
def green(**k): k.setdefault('shadowR', 40); return shot(set='land', variant='marsgreen', **k)
BASE = [dict(type='marsbase', at=[-8, -15], rot=22), dict(type='rover', at=[5.6, -8.5], rot=-28), dict(type='marsflag', at=[1.9, -9.5], rot=15)]
def hab(**k):
    p = [dict(type='hatch', **k.pop('hatch', {})), dict(type='screen', at=[3.07, -1.8, 1.5], lines=[['OXYGEN', '#ffb36a', 80], ['20 h', '#ffffff', 150]]), dict(type='screen', at=[3.07, -0.9, 1.55], lines=[['SIGNAL', '#ffb36a', 90], ['NONE', '#ff5a3a', 170]], blink=True), dict(type='screen', at=[3.07, 0.0, 1.5], lines=[['CREW', '#ffb36a', 90], ['1', '#ffffff', 170]]),
         dict(type='dustcover', at=[2.82, -0.9, 0.888], w=0.7, d=2.66), dict(type='deadplant', at=[2.72, 0.12, 0.885]), dict(type='dustcover', at=[-0.2, 1.2, 0.02], w=5.8, d=5.2)] + k.pop('props', [])
    return shot(set='habitat', props=p, **k)

# ---- the empty base
mars(time='1:00 PM', dur=3.7, title=dict(text='What if you woke up on Mars?', hl='on Mars'), text='No roads. No trees. No people.', props=BASE, cam=cam([1.6, 1.5, 6.2], [2.6, 4.6, 11.0], [-0.6, 1.5, -10], [-1.0, 2.0, -16], 56), noViewCheck=True,
     chars=[act('suit', [(0, 'stand', 'worry'), (1.0, 'look_around', 'worry')], at=[0.2, 0.6], rot=180)])
hab(time='9:00 AM', dur=3.2, text='You wake up in a strange room.', cam=cam([1.7, 1.95, 2.9], [1.4, 1.8, 2.3], [-1.05, 0.95, -2.2], fov=54), chars=[act('you', [(0, 'sit_slump', 'sleepy'), (1.4, 'sit_attentive', 'worry', None, [0.9, 1.5, -0.6])], at=[-1.5, -1.66], rot=0)], sfx=[dict(t=0.5, name='blip', gain=-14)])
hab(time='9:02 AM', dur=2.9, text='Dust covers everything.', cam=cam([1.55, 1.62, 1.35], [1.7, 1.5, 1.0], [2.85, 1.0, -0.35], fov=50), noViewCheck=True, items=[dict(type='mug', pos=[2.68, 0.885, -0.42], rot=40)], chars=[])
hab(time='9:05 AM', dur=3.3, text='Outside, there is only red.', cam=cam([1.25, 1.75, 1.2], [1.3, 1.7, -1.1], [0.85, 1.55, -4.2], [1.1, 1.6, -4.2], 50), noViewCheck=True, chars=[act('you', [(0, 'stand', 'surprise', None, [1.4, 1.5, -9]), (1.7, 'hand_on_heart', 'worry', None, [1.4, 1.5, -9])], at=[0.15, -2.7], rot=150)], sfx=[dict(t=0.6, name='heartbeat', gain=-8)])
hab(time='9:10 AM', dur=3.2, text='You call home. Nobody answers.', cam=cam([-0.6, 1.8, 1.9], [-0.3, 1.75, 1.5], [2.35, 1.3, -1.0], fov=52), chars=[act('you', [(0, 'talk', 'worry', None, [3.1, 1.5, -0.9]), (1.9, 'sad_head_down', 'sad')], at=[1.75, -0.95], rot=78)], sfx=[dict(t=0.5, name='glitch', gain=-10), dict(t=1.4, name='glitch', gain=-12)])

# ---- out on the red plain
hab(time='9:30 AM', dur=3.2, text='So you put on the suit.', stat=air('20 hours'), hatch=dict(openAt=0.9, over=1.7), cam=cam([0.8, 1.8, -3.7], [0.65, 1.75, -3.0], [0, 1.2, 4.2], fov=52), chars=[act('suit', [(0, 'stand', 'serious')], at=[-0.1, 1.8], rot=0)], sfx=[dict(t=0.9, name='whoosh', gain=-6)])
mars(time='10:30 AM', dur=3.2, text='The rover is buried in sand.', props=BASE, cam=cam([0.9, 1.7, -2.4], [-0.6, 2.3, 0.6], [4.3, 0.95, -8.4], [3.6, 1.0, -8.4], 54), noViewCheck=True, chars=[act('suit', [(0, 'walk_slow', 'worry', None, [5.6, 1.0, -8.5]), (1.9, 'stand', 'worry', None, [5.6, 1.0, -8.5])], path=[[1.5, -6.4], [2.9, -7.2]], mv=(0, 1.8), rotEnd=115)])
TRAIL = dict(type='footprints', path=[[-2.6, -5.0], [-0.7, -1.6], [0.15, 1.6], [0.5, 12]], kind='bare', scale=0.8, step=0.34)
mars(time='11:00 AM', dur=3.1, text='Then you see footprints.', props=BASE + [TRAIL], cam=cam([0.75, 1.15, 3.7], [0.55, 1.45, 3.4], [0.1, 0.1, 1.3], [-0.6, 0.5, -2.2], 52), noViewCheck=True, chars=[act('suit', [(0, 'stand', 'surprise', None, [-0.6, 0.0, -1.2])], at=[0.6, -1.5], rot=-60)], sfx=[dict(t=0.7, name='chime', gain=-8)])
mars(time='11:01 AM', dur=3.1, text='Small ones. With bare feet.', props=[dict(TRAIL, path=[[0.1, -1.6], [0.1, 2.4]]), dict(type='footprints', path=[[0.62, 0.9], [0.62, 1.6]], kind='boot', scale=1.35, step=0.5)], cam=cam([0.4, 1.05, 1.75], [0.32, 0.72, 1.35], [0.28, 0, 0.62], fov=46), noViewCheck=True, chars=[act('suit', [(0, 'squat_inspect', 'surprise')], at=[0.62, -0.5], rot=-10)])
mars(time='11:02 AM', dur=3.2, text='Nobody can walk barefoot on Mars.', props=BASE, cam=cam([0.5, 1.35, 2.7], [0.4, 1.4, 2.1], [0.0, 1.4, 0], fov=42), chars=[act('suit', [(0, 'sad_head_down', 'surprise'), (1.3, 'look_around', 'worry')], at=[0, 0], rot=8)], sfx=[dict(t=0.8, name='heartbeat', gain=-6)])
WAY = [[0.4, 24], [1.2, 8], [-0.8, -8], [0.9, -26], [-1.2, -50], [2, -90], [-3, -140]]
mars(time='4:30 PM', dur=3.5, text='You follow them for hours.', stat=air('13 hours'), shadowR=70, props=[dict(type='footprints', path=WAY, kind='bare', scale=1.05, step=0.42)], cam=cam([0.4, 1.7, 12.5], [2.2, 6.4, 14.5], [0, 1.0, 0], [-0.4, 0.2, -5], 52), noViewCheck=True, chars=[act('suit', [(0, 'walk', 'serious')], path=[[-0.2, 7.5], [-1.6, -1.0]], mv=(0, 3.7))])
mars(time='6:36 PM', dur=3.4, text='On Mars, the sunset is blue.', stat=air('10 hours'), shadowR=60, cam=cam([1.9, 1.25, 2.9], [2.5, 1.45, 3.5], [-6, 2.0, -4.6], fov=54), noViewCheck=True, chars=[act('suit', [(0, 'stand', 'neutral'), (1.6, 'awe', 'smile')], at=[-0.9, -0.55], rot=-133)], sfx=[dict(t=0.8, name='sparkle', gain=-10)])
mars(time='10:30 PM', dur=3.3, text='One of these stars is home.', props=[dict(type='boulder', at=[0, 0], w=0.8, h=0.62, d=0.7), dict(type='earthstar', at=[62, -300, 118], size=20), dict(type='glowlight', at=[1.5, 1.8, 1.4], k=3, color=0x9fc0ff)], cam=cam([0.5, 1.0, 5.3], [0.6, 0.85, 5.7], [0.55, 1.9, 0], [0.7, 2.2, 0], 54), noViewCheck=True, chars=[act('suit', [(0, 'kneel_look_up', 'sad', None, [40, 50, -100])], at=[-0.2, 1.4], rot=165)])
mars(time='11:50 PM', dur=3.2, text='Then a storm comes.', stat=air('5 hours'), gloom=[0.6, 0.85], props=[dict(type='duststorm', at=[0, 0]), dict(type='glowlight', at=[0.4, 2.4, 1.6], k=9, color=0xffb890)], cam=cam([1.0, 1.45, 4.2], [0.8, 1.4, 3.3], [0, 1.1, 0], [0.25, 1.15, 0.2], 46), chars=[act('suit', [(0, 'walk_tired', 'worry')], path=[[-0.9, -1.0], [0.5, 0.5]], mv=(0, 3.2))], sfx=[dict(t=0, name='riser', gain=-6), dict(t=1.4, name='whoosh', gain=-4)])
mars(time='5:20 AM', dur=3.2, text='Your air is almost gone.', stat=air('1 minute'), cam=cam([2.0, 1.3, 5.2], [1.6, 1.15, 4.4], [0, 0.95, 0], fov=48), props=[dict(type='glowlight', at=[1.2, 1.8, 1.5], k=4, color=0xbfd4ff)], chars=[act('suit', [(0, 'exhausted', 'sleepy'), (1.2, 'kneel_plead', 'sad')], at=[0, 0], rot=25)], sfx=[dict(t=0.4, name='heartbeat', gain=-3), dict(t=1.3, name='heartbeat', gain=-3), dict(t=2.2, name='heartbeat', gain=-3)])
SPR = dict(type='sprout', at=[0.35, 1.15], n=7)
mars(time='5:40 AM', dur=3.2, text='But something is growing here.', props=[SPR, dict(type='glowlight', at=[0.9, 1.8, 0.9], k=3, color=0xffe6c8)], cam=cam([0.95, 0.62, 2.9], [0.8, 0.45, 2.45], [0.28, 0.36, 1.0], fov=44), noViewCheck=True, chars=[act('suit', [(0, 'kneel_plead', 'surprise', None, [0.35, 0.1, 1.15])], at=[0, 0], rot=15)], sfx=[dict(t=0.6, name='sparkle', gain=-6)])
mars(time='6:00 AM', dur=3.1, text='You open your helmet.', stat=air('0'), cam=cam([0.7, 1.5, 2.9], [0.5, 1.5, 2.4], [0, 1.42, 0], fov=42), chars=[dict(who='suit', at=[0, 0], rot=10, seq=[dict(t=0, pose='stand', face='sad'), dict(t=0.7, pose='stand', face='sleepy')], visorAt=1.5)], sfx=[dict(t=0.2, name='buzz', gain=-8), dict(t=1.8, name='heartbeat', gain=-2), dict(t=1.5, name='whoosh', gain=-4)])
mars(time='6:30 AM', dur=3.4, text='And you can breathe.', cam=cam([0.5, 1.5, 2.1], [0.9, 1.6, 4.7], [0, 1.35, 0], [0.2, 1.0, 0], 46), chars=[act('bare', [(0, 'stand', 'surprise'), (1.1, 'proud_chest', 'happy')], at=[0, 0], rot=10)], items=[dict(type='mars_helmet', pos=[0.85, 0, 0.35], rot=30)], sfx=[dict(t=0.6, name='chime', gain=-4)])

# ---- the other side of the hill
TOWN = dict(type='colony', at=[-40, -230], r=100, n=120)
green(time='8:30 AM', dur=4.2, text='Behind the hill, Mars is green.', shadowR=170, props=[TOWN], cam=cam([0.6, 1.7, 5.0], [2.0, 15, 9], [-3, 0, -30], [-14, -22, -120], 58), noViewCheck=True, chars=[act('bare', [(0, 'stand', 'surprise'), (1.2, 'awe', 'surprise')], at=[0, 0.4], rot=184)], sfx=[dict(t=0.6, name='riser', gain=-12), dict(t=1.4, name='chime', gain=-2)])
green(time='9:00 AM', dur=3.3, text='The footprints were hers.', props=[TOWN], cam=cam([0.9, 1.0, 3.2], [0.6, 0.95, 2.6], [0, 0.72, 0], fov=46), chars=[act('girl', [(0, 'stand', 'surprise'), (1.2, 'wave_small', 'happy')], at=[0, 0], rot=14)], sfx=[dict(t=1.2, name='sparkle', gain=-8)])
hab(time='3:00 PM', dur=3.6, text='She came every day to see if you were awake.', cam=cam([0.1, 2.15, 3.5], [0.0, 2.05, 2.8], [-0.3, 1.05, -4.0], fov=66), noViewCheck=True, chars=[dict(who='you', at=[-1.98, -2.32], rot=0, pose='lie', face='sleepy'), act('girl', [(0, 'wave_small', 'smile'), (1.9, 'stand', 'sad')], at=[1.3, -4.75], rot=0)])
ST = dict(type='statue', at=[0, -3.2], rot=0, lines=[['THE FIRST ONE HERE', 84], ['Asleep for 300 years', 74], ['Let them rest', 60]])
green(time='11:00 AM', dur=3.3, text='In her town, they know you.', props=[TOWN, ST], cam=cam([0.5, 1.2, 4.2], [0.2, 1.1, 4.8], [0, 1.95, -3.0], fov=54), noViewCheck=True, chars=[act('bare', [(0, 'stand', 'surprise', None, [0, 3.2, -3.0])], at=[-1.35, -0.6], rot=155), act('girl', [(0, 'point_up', 'happy')], at=[1.35, -0.9], rot=205)])
green(time='11:01 AM', dur=3.4, text='You slept for 300 years.', props=[ST], cam=cam([0.3, 1.0, 1.15], [0.1, 0.85, 0.75], [0, 0.72, -2.44], fov=42), noViewCheck=True, chars=[], sfx=[dict(t=0.6, name='boom', gain=-8)])
crowd = [(-2.5, -1.7), (-1.5, -2.5), (-0.4, -1.9), (0.7, -2.6), (1.7, -1.8), (2.6, -2.6), (-3.2, -3.1), (-0.85, -0.75), (1.15, -0.8)]
poses = ['clap', 'wave_big', 'cheer', 'clap', 'wave_big', 'clap', 'cheer', 'wave_small', 'clap']
green(time='11:10 AM', dur=3.4, text='They all waited for you to wake up.', props=[TOWN], cam=cam([0.3, 1.8, 5.6], [0.1, 1.9, 6.4], [0, 1.05, -1.6], fov=54), noViewCheck=True, chars=[act('bare', [(0, 'stand', 'surprise'), (1.4, 'hand_on_heart', 'happy')], at=[-0.75, 1.9], rot=172)] + [act(f'p{i}', [(0, poses[i], 'happy')], at=list(c), rot=round(-c[0] * 9)) for i, c in enumerate(crowd)], sfx=[dict(t=0.4, name='sparkle', gain=-6)])
END = [TOWN, dict(type='bench', at=[0, 0], rot=180, len=2.4), dict(type='earthstar', at=[60, -520, 190], size=30)]
two = lambda: [act('bare', [(0, 'sit_relaxed', 'smile'), (1.8, 'sit_relaxed', 'happy', None, [-60, 22, -80])], at=[-0.55, 0], rot=180), act('girl', [(0, 'sit_relaxed', 'happy', None, [-60, 22, -80])], at=[0.5, -0.1], rot=180)]
green(time='6:50 PM', dur=3.6, text='Would you have opened the helmet?', shadowR=60, props=END, cam=cam([0.3, 1.5, 4.0], [0.4, 1.75, 4.9], [-1.0, 1.5, -4], fov=52), noViewCheck=True, chars=two())
green(time='7:00 PM', dur=3.3, shadowR=170, props=END, cam=cam([0.4, 1.75, 4.9], [1.0, 5.2, 11], [-1.0, 1.5, -4], [-2.9, 2.4, -14], 52), noViewCheck=True, chars=two(), sfx=[dict(t=0.4, name='chime', gain=-10)])

spec = dict(title='What if you woke up on Mars?', mood='cold', clouds=0.35, dof=0.006, res=1, out='mars.mp4', cast=cast, shots=shots)
if __name__ == '__main__':
    import storykit
    storykit.hud_once = lambda s: None          # the HUD is set by hand here
    write('mars.story.json', spec, shots)
