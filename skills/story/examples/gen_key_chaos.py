#!/usr/bin/env python3
"""Generates key-opens-everything.story.json (comedy: a key that opens any door: bank vault, her diary, a gate, and the one door you knock on).
   python3 skills/story/examples/gen_key_chaos.py"""
import json, math
from pathlib import Path

def door(x, z, deg):
    """lock position, stand position and the char's facing for a door at (x,z) turned deg"""
    t = math.radians(deg); lock = (x + 0.43 * math.cos(t), z - 0.43 * math.sin(t)); n = (math.sin(t), math.cos(t))
    return lock, (round(lock[0] + 0.92 * n[0], 2), round(lock[1] + 0.92 * n[1], 2)), (deg + 180 + 180) % 360 - 180, n

D1 = (-8.75, 3.0, 90)                          # the portal on the street wall
lockS, standS, rotS, nS = door(*D1)            # lock (-8.75,2.57), stand (-7.83,2.57), you face -90
RD = (3.38, -1.2, -90)                         # the way back, on the east wall of every interior
lockR, standR, rotR, nR = door(*RD)

STEEL, PINK, IRON = 0x7a828e, 0xd86a9a, 0x20242c
GLOW = {STEEL: 0xffd070, PINK: 0xffc0e0, IRON: 0xb8ffb8}
SK = lambda c, **k: dict(k, skin=c)
cast = {
    'you': dict(skin=0xd9a072, hair=0x2a1c14, hairStyle='short', top=0xd99a2b, bottom=0x343a4c, style='hoodie', scale=0.92),
    'crush': dict(skin=0xe8b98f, hair=0x3a2418, hairStyle='long', top=0xf08ab0, bottom=0x3a3a4a, scale=0.88),
    'guard': dict(preset='police'),
    'gran': dict(preset='grandma', hat='fez', hatColor=0xff5aa0),
    'clown': dict(preset='clown'), 'boy': dict(preset='kid_boy', hat='fez', hatColor=0x3a8aff),
    'gramps': dict(preset='grandpa', hat='fez', hatColor=0xffd23a), 'dancer': dict(preset='dancer'),
    'kid': dict(preset='kid_boy'),
}
shots = []
clock = [6, 30]
def T(adv=1):
    h, m = clock; clock[1] += adv
    if clock[1] >= 60: clock[0] += 1; clock[1] -= 60
    return f"{clock[0] if clock[0] <= 12 else clock[0]-12}:{clock[1]:02d} {'PM' if clock[0] < 12 else 'AM'}"
def shot(**k):
    k.setdefault('crowd', 0); k.setdefault('traffic', False); shots.append(k); return k
LABEL = ['FRIDAY']
def street(**k): return shot(set='street', era='past', place='YOUR STREET', label=k.pop('label', None) or LABEL[0], time=k.pop('time', None) or T(), **k)
def portal_props(color, **extra): return [dict(type='door', at=[D1[0], D1[1]], rot=D1[2], color=color, **extra)]

# ---------------------------------------------------------------- act 1: the key
street(dur=4.2, title=dict(text='What if you found a key that opens ANY door?', hl='opens ANY door'), text='An ordinary Friday evening.',
       cam=dict(**{'from': [-1.2, 1.5, 7.5], 'to': [-2.6, 1.5, 6.2], 'look': [-4.9, 1.3, 0.5], 'lookTo': [-4.9, 1.3, 0.5]}),
       chars=[dict(who='you', path=[[-4.85, -3.2], [-4.85, 2.4]], face='neutral')], crowd=1)
street(dur=3.0, text='Something small shines in the gutter.', cam={'from': [-3.2, 0.55, 3.2], 'to': [-4.1, 0.4, 2.0], 'look': [-4.85, 0.1, 0.6], 'lookTo': [-4.85, 0.1, 0.6], 'fov': 38},
       items=[dict(type='key', pos=[-4.85, 0, 0.6])], sfx=[dict(t=0.4, name='sparkle', gain=-8)])
street(dur=4.8, text='An old brass key. The tag says: opens any door.', cam={'from': [-1.4, 1.3, 5.0], 'to': [-2.4, 1.25, 4.2], 'look': [-4.85, 0.8, 1.2], 'lookTo': [-4.85, 0.8, 1.2], 'fov': 42},
       chars=[dict(who='you', at=[-4.85, 1.6], rot=180, look=[-4.85, 0.1, 0.6], seq=[
           dict(t=0, pose='stand', face='surprise'), dict(t=0.5, pose='pickup', face='surprise'),
           dict(t=2.2, pose='stand', hold='key', face='surprise', look=[-4.85, 1.1, 1.4]), dict(t=3.5, pose='stand', hold='key', face='smile', look=[-5.6, 1.3, 0.0])])],
       items=[dict(type='key', pos=[-4.85, 0, 0.6], phases=[dict(t=1.75, dur=0.45, move=dict(to='hand:you:1'), hideAfter=True)])])

def appear(color, text):
    street(dur=3.4, text=text, flash=True, cam={'from': [-1.0, 1.6, 8.5], 'to': [-2.0, 1.55, 7.6], 'look': [-8.0, 1.2, 3.2], 'lookTo': [-8.0, 1.2, 3.2], 'fov': 44},
           props=portal_props(color), chars=[dict(who='you', at=[-5.9, 3.6], rot=-30, rotTo=-100, look=[-8.75, 1.2, 3.0], seq=[
               dict(t=0, pose='stand', hold='key', face='worry', look=[-4.85, 0.9, 1.5]), dict(t=1.0, pose='stand', hold='key', face='surprise', look=[-8.75, 1.4, 3.0])])],
           sfx=[dict(t=0.2, name='impact', gain=-10)])
def unlock(color, text, dur=5.6, extra_props=(), face='worry', end='smile'):
    street(dur=dur, text=text, cam={'from': [-3.6, 1.5, 6.4], 'to': [-4.6, 1.45, 5.6], 'look': [-8.3, 1.2, 2.9], 'lookTo': [-8.3, 1.2, 2.9], 'fov': 44},
           props=portal_props(color, keyAt=1.6, openAt=3.2, openDur=1.4, glow=GLOW[color]) + list(extra_props),
           chars=[dict(who='you', at=list(standS), rot=rotS, look=[lockS[0] - 0.1, 1.0, lockS[1]], seq=[
               dict(t=0, pose='reach', hold='key', face=face), dict(t=1.6, pose='reach', hold='', face=face),
               dict(t=3.3, pose='stand', hold='', face='surprise', look=[-9.6, 1.2, 2.9]), dict(t=4.6, pose='stand', hold='', face=end, look=[-9.6, 1.2, 2.9])])],
           sfx=[dict(t=1.7, name='impact', gain=-6), dict(t=2.2, name='impact', gain=-8), dict(t=3.3, name='sparkle', gain=-6)])
def step_in(color, extra_props=()):
    street(dur=2.6, flash=True, cam={'from': [-5.0, 1.4, 6.0], 'to': [-5.6, 1.4, 5.0], 'look': [-8.7, 1.15, 3.0], 'lookTo': [-8.7, 1.15, 3.0], 'fov': 46},
           props=portal_props(color, open=1, glow=GLOW[color]) + list(extra_props),
           chars=[dict(who='you', at=list(standS), to=[-9.2, 2.95], moveDur=1.6, moveFrom=0.2, hideAt=2.0, rot=rotS, face='smile')])

# ---------------------------------------------------------------- door one: the bank vault
appear(STEEL, 'Door one. Think big: the city bank vault.')
unlock(STEEL, 'Click. Somewhere, a very large lock gives up.')
step_in(STEEL)
def vault(**k):
    k.setdefault('props', [dict(type='door', at=[RD[0], RD[1]], rot=RD[2], color=STEEL, open=1, glow=GLOW[STEEL])])
    return shot(set='vault', era='past', place='THE CITY BANK', label='DOOR ONE', time='11:48 PM', **k)
vault(dur=4.4, text='Gold. A frankly rude amount of gold.', cam={'from': [-1.6, 1.7, 4.4], 'to': [-1.0, 1.65, 3.8], 'look': [1.5, 0.9, -1.0], 'lookTo': [1.4, 0.9, -1.2], 'fov': 58},
      chars=[dict(who='you', path=[[3.05, -1.2], [1.9, -0.7]], face='surprise', look=[1.0, 0.7, -2.7])], sfx=[dict(t=1.8, name='sparkle', gain=-6)])
vault(dur=4.4, text='You take a little. Just a little.', cam={'from': [-1.8, 1.5, 2.4], 'to': [-1.3, 1.5, 2.0], 'look': [1.0, 0.8, -2.2], 'lookTo': [1.0, 0.8, -2.2], 'fov': 50},
      chars=[dict(who='you', at=[1.0, -1.9], rot=180, seq=[dict(t=0, pose='stand', face='smile', look=[1.0, 0.4, -2.7]), dict(t=0.6, pose='pickup', face='happy'),
             dict(t=2.0, pose='stand', hold='gold_coins', face='happy', look=[1.0, 1.0, -2.7]), dict(t=3.2, pose='stand', hold='gold_coins', face='smile', look=[0.0, 1.2, 1.0])])],
      sfx=[dict(t=1.2, name='tick', gain=-6)])
vault(dur=3.8, text='ALARM!', cam={'from': [-2.4, 1.7, 3.2], 'to': [-2.0, 1.7, 2.8], 'look': [0.5, 1.0, -0.8], 'lookTo': [0.5, 1.0, -0.8], 'fov': 58},
      chars=[dict(who='you', at=[1.0, -1.9], rot=180, seq=[dict(t=0, pose='stand', hold='gold_coins', face='smile'), dict(t=0.4, pose='recoil', hold='gold_coins', face='surprise', look=[-1.5, 1.5, 1.5])]),
             dict(who='guard', path=[[-3.0, 1.0], [-0.3, -0.5]], moveDur=2.6, seq=[dict(t=0, pose='run', face='serious')])],
      sfx=[dict(t=0.1, name='buzz', gain=-4), dict(t=1.4, name='buzz', gain=-4), dict(t=2.4, name='steps', gain=-8)])
vault(dur=4.8, text='The key only opens. The gold vanishes at the door.', cam={'from': [-0.8, 1.7, 3.8], 'to': [-0.3, 1.7, 3.4], 'look': [2.0, 1.0, -0.8], 'lookTo': [2.2, 1.0, -1.0], 'fov': 58},
      props=[dict(type='door', at=[RD[0], RD[1]], rot=RD[2], color=STEEL, open=1, glow=GLOW[STEEL], closeAt=2.4, closeDur=0.5)],
      chars=[dict(who='you', path=[[1.0, -1.9], [3.0, -1.2], [3.7, -1.2]], moveDur=1.8, hideAt=2.0, seq=[dict(t=0, pose='run', hold='gold_coins', face='worry'), dict(t=1.5, pose='run', hold='', face='surprise')]),
             dict(who='guard', path=[[-0.3, -0.5], [1.7, -0.9]], moveFrom=0.4, moveDur=2.2, seq=[dict(t=0, pose='run', face='serious'), dict(t=2.7, pose='shrug', face='worry', look=[3.4, 1.4, -1.2])])],
      sfx=[dict(t=1.6, name='sparkle', gain=-4), dict(t=2.4, name='thud', gain=-6)])

# ---------------------------------------------------------------- door two: her diary
LABEL[0] = 'SATURDAY'; clock[:] = [6, 13]
street(dur=4.8, time='6:12 PM', text='Her. You have never said a word to her.', cam={'from': [-2.2, 1.5, 3.6], 'to': [-2.8, 1.5, 3.2], 'look': [-5.2, 1.3, -1.6], 'lookTo': [-5.2, 1.3, -0.6], 'fov': 50},
       chars=[dict(who='you', at=[-4.55, 1.0], rot=180, seq=[dict(t=0, pose='stand', hold='key', face='smile', look=[-5.7, 1.5, -3.0]), dict(t=1.4, pose='stand', hold='key', face='worry', look=[-5.7, 1.5, -1.0]),
              dict(t=2.9, pose='wave', hold='key', face='happy', look=[-5.7, 1.5, 0.6]), dict(t=4.0, pose='stand', hold='key', face='sad', look=[-5.7, 1.5, 3.0])]),
              dict(who='crush', path=[[-5.75, -6.0], [-5.75, 5.0]], moveDur=4.8, seq=[dict(t=0, pose='walk', face='neutral', hold='coffee_mug'), dict(t=2.2, pose='wave', face='happy', hold='coffee_mug', look=[-4.55, 1.5, 1.0]),
              dict(t=3.2, pose='walk', face='smile', hold='coffee_mug')])], crowd=0)
appear(PINK, 'Door two: something smaller, and much worse.')
unlock(PINK, 'The key does not care whose it is.', dur=5.0, face='worry', end='worry')
step_in(PINK)
DIARY = [0.1, 0.56, -3.55]
def room(**k):
    k.setdefault('props', [dict(type='door', at=[RD[0], RD[1]], rot=RD[2], color=PINK, open=1, glow=GLOW[PINK]), dict(type='poster', at=[-2.9, -3.88, 1.8], rot=0, lines=['LOVE', dict(text='MAYBE', color='#ff7ab8')])])
    k.pop('flash', None)
    return shot(set='room', era='past', place='HER ROOM', label='DOOR TWO', time='9:41 PM', **k)
room(dur=4.4, text='Her room. Her diary. A tiny lock is no match for the key.', cam={'from': [3.0, 1.7, 3.0], 'to': [2.4, 1.7, 2.2], 'look': [0.3, 0.9, -2.0], 'lookTo': [0.3, 0.9, -2.4], 'fov': 52},
     chars=[dict(who='you', path=[[3.0, -1.2], [1.3, -0.8], [0.1, -2.75]], moveDur=3.4, face='worry', seq=[dict(t=0, pose='walk', face='worry'), dict(t=3.4, pose='pickup', face='worry', look=[0.1, 0.6, -3.55])])],
     items=[dict(type='book', pos=DIARY, phases=[dict(t=4.1, dur=0.5, move=dict(to='hand:you:1'))])], sfx=[dict(t=0.6, name='steps', gain=-8), dict(t=4.2, name='click', gain=-4)])
room(dur=5.6, text='Page 212: "The guy in the yellow hoodie waved AGAIN."', cam={'from': [2.8, 1.6, -0.9], 'to': [2.4, 1.6, -1.4], 'look': [0.1, 1.2, -2.8], 'lookTo': [0.1, 1.2, -2.8], 'fov': 46},
     chars=[dict(who='you', at=[0.1, -2.75], rot=180, seq=[dict(t=0, pose='hold', face='serious', look=[0.1, 1.2, -2.6]), dict(t=2.6, pose='hold', face='surprise', look=[0.1, 1.2, -2.6]),
            dict(t=4.2, pose='hold', face='happy', look=[0.1, 1.2, -2.6])])], items=[dict(type='book', pos=[0.1, 1.2, -2.6], phases=[dict(t=0, dur=0.01, move=dict(to='hand:you:1'))])], sfx=[dict(t=2.6, name='pop', gain=-6)])
room(dur=4.0, text='You close it. Some pages are not yours to read.', flash=False, cam={'from': [3.0, 1.8, 2.2], 'to': [2.6, 1.8, 1.6], 'look': [1.0, 0.9, -2.0], 'lookTo': [1.0, 0.9, -2.0], 'fov': 56},
     chars=[dict(who='you', at=[0.1, -2.75], to=[3.5, -1.2], moveFrom=2.6, moveDur=1.8, hideAt=4.6, rot=180, seq=[dict(t=0, pose='hold', face='happy'), dict(t=1.4, pose='pickup', face='smile', look=[0.1, 0.5, -3.55]),
            dict(t=2.6, pose='walk', face='smile')])], items=[dict(type='book', pos=[0.1, 1.2, -2.6], phases=[dict(t=0, dur=0.01, move=dict(to='hand:you:1')), dict(t=1.8, dur=0.5, move=dict(to=DIARY))])])

# ---------------------------------------------------------------- door three: the gate nobody dares open
gate_extra = [dict(type='fence', at=[-8.8, 5.6], rot=90, len=3.8), dict(type='fence', at=[-8.8, 0.9], rot=90, len=2.8)]
street(dur=3.6, time='6:40 PM', label='SATURDAY', text='Door three: the gate nobody dares to open.', flash=True, cam={'from': [-1.0, 1.6, 8.5], 'to': [-2.0, 1.55, 7.6], 'look': [-8.0, 1.2, 3.2], 'lookTo': [-8.0, 1.2, 3.2], 'fov': 44},
       props=portal_props(IRON) + gate_extra, chars=[dict(who='you', at=[-5.9, 3.6], rot=-30, rotTo=-100, look=[-8.75, 1.2, 3.0], seq=[dict(t=0, pose='stand', hold='key', face='worry', look=[-4.85, 0.9, 1.5]), dict(t=1.0, pose='stand', hold='key', face='serious', look=[-8.75, 1.4, 3.0])])],
       sfx=[dict(t=0.2, name='impact', gain=-10)])
unlock(IRON, 'The gate creaks open. Whatever is in there, you are about to meet it.', dur=5.2, extra_props=gate_extra, face='serious', end='worry')
step_in(IRON, gate_extra)
PD = (-1.0, -1.0, 0)
def party(**k): return shot(set='park', era='past', place='THAT HOUSE', label='DOOR THREE', time='7:15 PM', props=[dict(type='door', at=[PD[0], PD[1]], rot=PD[2], color=IRON, open=1, glow=GLOW[IRON])], **k)
crowd = [('gran', 1.3, 0.4, -80), ('clown', 1.7, 1.6, -100), ('boy', 2.7, 0.5, -80), ('gramps', 2.8, 1.8, -100), ('dancer', 2.2, -0.7, -70)]
party(dur=4.6, text='SURPRISE!', cam={'from': [-0.6, 1.7, 6.0], 'to': [-0.2, 1.7, 5.6], 'look': [1.5, 1.1, 0.6], 'lookTo': [1.5, 1.1, 0.6], 'fov': 58},
      chars=[dict(who='you', path=[[-1.0, -0.6], [-0.3, 0.9]], moveDur=1.4, seq=[dict(t=0, pose='walk', face='smile'), dict(t=1.5, pose='stand', face='surprise', look=[1.6, 1.4, 0.9])], rotTo=90)] +
            [dict(who=w, at=[x, z], rot=r, seq=[dict(t=0, pose='stand', face='smile', look=[-0.7, 1.4, -0.6]), dict(t=1.4, pose='cheer', face='happy', hold='balloon')]) for w, x, z, r in crowd],
      sfx=[dict(t=1.4, name='pop', gain=-4), dict(t=1.5, name='sparkle', gain=-6), dict(t=1.6, name='chime', gain=-8)])
party(dur=4.2, text='Wrong house. Free cake. Best door yet.', cam={'from': [-0.2, 1.7, 5.0], 'to': [0.1, 1.7, 4.6], 'look': [0.9, 1.2, 0.7], 'lookTo': [0.9, 1.2, 0.7], 'fov': 54},
      chars=[dict(who='you', at=[-0.3, 0.9], rot=90, seq=[dict(t=0, pose='stand', face='worry', look=[0.9, 1.4, 1.4]), dict(t=2.0, pose='stand', face='happy', look=[0.9, 1.0, 1.4]), dict(t=3.4, pose='stand', face='smile', look=[0.9, 1.4, 1.4])]),
             dict(who='gran', at=[1.0, 0.9], rot=-90, seq=[dict(t=0, pose='stand', face='smile', look=[-0.3, 1.4, 0.9]), dict(t=1.0, pose='reach', face='happy', hold='cake_slice'), dict(t=2.4, pose='stand', face='happy', hold='')]),
             dict(who='clown', at=[1.9, 1.9], rot=-110, pose='cheer', face='happy'), dict(who='boy', at=[1.8, -0.2], rot=-80, pose='cheer', face='happy')],
      items=[dict(type='cake_slice', pos=[0.7, 1.0, 0.9], phases=[dict(t=1.6, dur=0.5, move=dict(to='hand:you:1'))])], sfx=[dict(t=1.8, name='pop', gain=-6)])

# ---------------------------------------------------------------- the last door has no lock
street(dur=6.0, time='7:30 PM', label='SATURDAY', text='The best door has no lock. You just knock. "Hi."', cam={'from': [-1.6, 1.5, 4.8], 'to': [-2.4, 1.5, 4.2], 'look': [-5.2, 1.2, -0.2], 'lookTo': [-5.2, 1.2, -0.4], 'fov': 50},
       chars=[dict(who='crush', at=[-5.65, -1.0], rot=90, seq=[dict(t=0, pose='stand', face='neutral', hold='coffee_mug'), dict(t=3.2, pose='wave', face='surprise', hold=''), dict(t=4.4, pose='stand', face='happy', hold='coffee_mug')]),
              dict(who='you', path=[[-4.75, 3.4], [-4.75, -0.2]], moveDur=3.0, rot=180, seq=[dict(t=0, pose='walk', face='worry', hold='key'), dict(t=3.0, pose='stand', face='smile', hold='', look=[-5.65, 1.4, -1.0])])],
       sfx=[dict(t=3.3, name='chime', gain=-8)])
street(dur=4.6, time='7:34 PM', label='SATURDAY', text='Which door would you open first?', cam={'from': [-1.4, 1.5, 5.2], 'to': [-2.2, 1.4, 4.6], 'look': [-5.0, 0.7, -0.5], 'lookTo': [-5.0, 0.7, -1.0], 'fov': 52},
       chars=[dict(who='you', path=[[-4.75, -0.2], [-4.75, -9.0]], moveDur=5.0, seq=[dict(t=0, pose='walk', face='happy')]), dict(who='crush', path=[[-5.65, -1.0], [-5.65, -9.0]], moveDur=5.0, seq=[dict(t=0, pose='walk', face='happy', hold='coffee_mug')]),
              dict(who='kid', path=[[-4.9, 4.0], [-4.9, 0.3]], moveDur=3.2, seq=[dict(t=0, pose='walk', face='neutral'), dict(t=3.2, pose='pickup', face='surprise')])],
       items=[dict(type='key', pos=[-5.15, 0, -0.2])], sfx=[dict(t=3.4, name='sparkle', gain=-6)])

spec = dict(title='What if you found a key that opens any door?', mood='warm', res=1, out='keyopens.mp4', cast=cast, shots=shots)
out = Path(__file__).with_name('key-opens-everything.story.json'); out.write_text(json.dumps(spec, indent=1)); 
t = 0; starts = []
for s in shots: starts.append(round(t, 1)); t += s['dur']
print(len(shots), 'shots,', round(t, 1), 's'); print('starts', starts)
