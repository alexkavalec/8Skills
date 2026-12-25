#!/usr/bin/env python3
"""Generates key-opens-everything.story.json: a key that opens any door. Every door is a REAL door in a real place (a bank, a house, a gate).
   python3 skills/story/examples/gen_key_chaos.py"""
import json, math
from pathlib import Path

def door(x, z, deg):
    """lock point, where to stand (0.92 in front of it) and the facing of someone standing there"""
    t = math.radians(deg); lock = (x + 0.43 * math.cos(t), z - 0.43 * math.sin(t)); n = (math.sin(t), math.cos(t))
    return lock, (round(lock[0] + 0.92 * n[0], 2), round(lock[1] + 0.92 * n[1], 2)), ((deg + 360) % 360) - 180, n

def act(who, steps, path=None, mv=None, at=None, **kw):
    """one character's action. steps = [(t, pose, face, hold, look)] (poses crossfade 0.35 s); a path is walked from mv[0] for mv[1] s, eased in and out."""
    seq = []
    for st in steps:
        e = dict(t=st[0], pose=st[1], face=st[2])
        if len(st) > 3 and st[3] is not None: e['hold'] = st[3]
        if len(st) > 4 and st[4] is not None: e['look'] = st[4]
        seq.append(e)
    d = dict(who=who, seq=seq, **kw)
    if path: d.update(path=[list(p) for p in path], moveFrom=mv[0], moveDur=mv[1], ease='smooth')
    else: d['at'] = list(at)
    return d

BANK = (8.35, -2.5, -90); HOUSE = (8.35, -2.5, -90); GATE = (0.0, -3.0, 0); RD = (3.38, -1.2, -90)   # bank and house on the east side: no trees or cafe tables there
lockB, standB, rotB, nB = door(*BANK); lockG, standG, rotG, nG = door(*GATE); lockR, standR, rotR, nR = door(*RD)
STEEL, GREEN, HOMEC, IRON = 0x7a828e, 0x1f4a34, 0x5a3a52, 0x20242c
cast = {
    'you': dict(skin=0xd9a072, hair=0x2a1c14, hairStyle='short', top=0xd99a2b, bottom=0x343a4c, style='hoodie', scale=0.92),
    'crush': dict(skin=0xe8b98f, hair=0x3a2418, hairStyle='long', top=0xf08ab0, bottom=0x3a3a4a, scale=0.88),
    'guard': dict(preset='police'),
    'gran': dict(preset='grandma', hat='fez', hatColor=0xff5aa0), 'clown': dict(preset='clown'), 'boy': dict(preset='kid_boy', hat='fez', hatColor=0x3a8aff),
    'gramps': dict(preset='grandpa', hat='fez', hatColor=0xffd23a), 'dancer': dict(preset='dancer'), 'kid': dict(preset='kid_boy'),
}
shots = []; LABEL = ['FRIDAY']
def shot(**k):
    k.setdefault('crowd', 0); k.setdefault('traffic', False); shots.append(k); return k
def street(**k): return shot(set='street', era='past', place=k.pop('place', 'YOUR STREET'), label=k.pop('label', None) or LABEL[0], **k)
def cam(f, t, look, lookTo=None, fov=46): return {'from': f, 'to': t, 'look': look, 'lookTo': lookTo or look, 'fov': fov}
LK = lambda lock, y=1.0: [lock[0], y, lock[1]]

# ================================================================ the key
street(time='6:30 PM', dur=4.0, title=dict(text='What if you found a key that opens ANY door?', hl='opens ANY door'), text='An ordinary Friday evening.',
       cam=cam([-1.2, 1.5, 7.5], [-2.6, 1.5, 6.2], [-4.9, 1.3, 0.5]), chars=[act('you', [(0, 'walk', 'neutral')], path=[[-4.85, -3.2], [-4.85, 2.4]], mv=(0, 4.0))], crowd=1)
street(time='6:31 PM', dur=3.0, text='Something small shines in the gutter.', cam=cam([-3.2, 0.55, 3.2], [-4.1, 0.4, 2.0], [-4.85, 0.1, 0.6], fov=38),
       items=[dict(type='key', pos=[-4.85, 0, 0.6])], sfx=[dict(t=0.4, name='sparkle', gain=-8)])
street(time='6:32 PM', dur=4.4, text='An old brass key. The tag says: opens any door.', cam=cam([-1.4, 1.3, 5.0], [-2.4, 1.25, 4.2], [-4.85, 0.8, 1.2], fov=42),
       chars=[act('you', [(0, 'stand', 'surprise', None, [-4.85, 0.1, 0.6]), (0.5, 'pickup', 'surprise'), (2.2, 'stand', 'surprise', 'key', [-4.85, 1.1, 1.4]), (3.4, 'stand', 'smile', 'key', [-5.6, 1.3, 0.0])], at=[-4.85, 1.6], rot=180)],
       items=[dict(type='key', pos=[-4.85, 0, 0.6], phases=[dict(t=1.75, dur=0.45, move=dict(to='hand:you:1'), hideAfter=True)])])

# ================================================================ door one: the city bank, at night
def bank(**k): return [dict(type='door', at=[BANK[0], BANK[1]], rot=BANK[2], color=GREEN, kind='bank', glow=0xffc060, glowK=0.9, **k)]
B = dict(time='11:40 PM', label='FRIDAY NIGHT', place='CITY BANK, HIGH STREET')
street(**B, dur=3.8, text='Door one: the city bank. Closed for the night.', noViewCheck=True, cam=cam([1.4, 1.6, 3.4], [2.0, 1.6, 1.6], [8.3, 1.7, -2.2], fov=52), props=bank(),
       chars=[act('you', [(0, 'walk', 'smile', 'key'), (3.0, 'stand', 'serious', 'key', LK(lockB, 1.2)), ], path=[[5.2, 5.0], [6.6, 0.4], list(standB)], mv=(0, 3.4))])
street(**B, dur=5.2, text='Click. A very big lock gives up.', cam=cam([2.6, 1.6, 0.6], [2.2, 1.6, 0.0], [8.3, 1.8, -2.2], fov=50), props=bank(keyAt=1.0, openAt=2.6, openDur=1.4),
       chars=[act('you', [(0, 'reach', 'worry', 'key', LK(lockB)), (1.0, 'reach', 'worry', ''), (2.8, 'stand', 'surprise', '', [9.6, 1.2, -2.2]), (4.2, 'stand', 'smile', '', [9.6, 1.2, -2.2])], at=list(standB), rot=rotB)],
       sfx=[dict(t=1.1, name='impact', gain=-6), dict(t=1.6, name='impact', gain=-8), dict(t=2.8, name='sparkle', gain=-6)])
street(**B, dur=2.6, cam=cam([2.6, 1.6, 0.6], [2.2, 1.6, 0.0], [8.3, 1.8, -2.2], fov=50), props=bank(open=1),
       chars=[act('you', [(0, 'stand', 'smile', ''), (0.2, 'walk', 'smile', ''), (2.0, 'stand', 'smile', '')], path=[list(standB), [8.35, -2.15], [9.5, -2.15]], mv=(0.2, 1.8), hideAt=2.1)])

# the vault, inside
def vault(**k):
    k.setdefault('props', [dict(type='door', at=[RD[0], RD[1]], rot=RD[2], color=STEEL, open=1, glow=0xffd070, glowK=0.9)])
    return shot(set='vault', era='past', place='THE CITY BANK, VAULT', label='FRIDAY NIGHT', time='11:48 PM', **k)
vault(dur=4.0, text='The vault. Gold. A frankly rude amount of gold.', cam=cam([-1.6, 1.7, 4.4], [-1.0, 1.65, 3.8], [1.5, 0.9, -1.0], [1.4, 0.9, -1.2], 58),
      chars=[act('you', [(0, 'stand', 'surprise', None, [1.0, 0.7, -2.7]), (0.3, 'walk', 'surprise'), (2.4, 'stand', 'surprise')], path=[[3.1, -1.2], [1.8, -0.7]], mv=(0.3, 2.1))], sfx=[dict(t=1.6, name='sparkle', gain=-6)])
vault(dur=4.2, text='You take a little. Just a little.', cam=cam([-1.8, 1.5, 2.4], [-1.3, 1.5, 2.0], [1.0, 0.8, -2.2], fov=50),
      chars=[act('you', [(0, 'walk', 'smile', None, [1.0, 0.5, -2.7]), (1.3, 'pickup', 'happy'), (2.6, 'stand', 'happy', 'gold_coins', [1.0, 1.0, -2.7]), (3.5, 'stand', 'smile', 'gold_coins', [0.0, 1.2, 1.0])], path=[[1.8, -0.7], [1.0, -1.9]], mv=(0, 1.2))],
      sfx=[dict(t=2.2, name='tick', gain=-6)])
vault(dur=6.0, text='ALARM!', cam=cam([-2.2, 1.7, 4.0], [-1.8, 1.7, 3.6], [0.9, 1.0, -0.8], fov=60),
      props=[dict(type='door', at=[RD[0], RD[1]], rot=RD[2], color=STEEL, open=1, glow=0xffd070, glowK=0.9, closeAt=3.4, closeDur=0.4)],
      chars=[act('you', [(0, 'stand', 'smile', 'gold_coins', [0.0, 1.2, 1.0]), (0.9, 'stand', 'surprise', 'gold_coins', [-2.0, 1.4, 1.5]), (1.3, 'run', 'worry', 'gold_coins'), (2.9, 'run', 'worry', ''), (3.0, 'stand', 'surprise', '')],
                  path=[[1.0, -1.9], [2.9, -1.2], [3.8, -1.2]], mv=(1.3, 1.7), hideAt=3.1),
             act('guard', [(0, 'stand', 'serious'), (0.7, 'run', 'serious'), (3.5, 'stand', 'worry'), (4.4, 'shrug', 'worry', None, [3.4, 1.4, -1.2])], path=[[-3.0, 1.6], [1.5, -0.9]], mv=(0.7, 2.8))],
      sfx=[dict(t=0.3, name='buzz', gain=-4), dict(t=1.8, name='buzz', gain=-4), dict(t=2.6, name='sparkle', gain=-4), dict(t=3.4, name='thud', gain=-6)])

# ================================================================ door two: her front door, her diary
LABEL[0] = 'SATURDAY'
def house(**k): return [dict(type='door', at=[HOUSE[0], HOUSE[1]], rot=HOUSE[2], color=HOMEC, kind='house', number='12', glow=0xffc77a, glowK=0.8, **k)]
H = dict(time='8:50 AM', place='YOUR STREET, NUMBER 12')
street(**H, dur=5.4, text='Her. You have never said a word to her.', cam=cam([2.4, 1.6, 3.8], [3.0, 1.6, 3.0], [7.2, 1.4, -3.4], fov=54),
       props=house(openAt=0.6, openDur=1.0, closeAt=2.8, closeDur=0.8),
       chars=[act('crush', [(0, 'stand', 'smile', 'coffee_mug'), (0.9, 'walk', 'smile', 'coffee_mug'), (4.6, 'walk', 'happy', 'coffee_mug')], path=[[9.0, -2.15], [7.4, -2.15], [5.9, 0.0], [5.7, 8.0]], mv=(0.9, 4.5), hideAt=5.3),
              act('you', [(0, 'stand', 'worry', 'key', [7.6, 1.5, -2.5]), (2.6, 'stand', 'happy', 'key', [6.0, 1.5, 0.0]), (3.9, 'stand', 'sad', 'key', [5.7, 1.5, 4.0])], at=[5.4, -7.2], rot=0)],
       sfx=[dict(t=0.5, name='click', gain=-6), dict(t=2.8, name='thud', gain=-8)])
street(**H, dur=5.0, text='Door two: her front door. She is out. The key does not care.', cam=cam([2.6, 1.6, 0.6], [2.2, 1.6, 0.0], [8.3, 1.6, -2.2], fov=52), props=house(keyAt=1.0, openAt=2.6, openDur=1.2),
       chars=[act('you', [(0, 'reach', 'worry', 'key', LK(lockB)), (1.0, 'reach', 'worry', ''), (2.8, 'stand', 'worry', '', [9.6, 1.2, -2.2]), (4.0, 'stand', 'serious', '', [9.6, 1.2, -2.2])], at=list(standB), rot=rotB)],
       sfx=[dict(t=1.1, name='impact', gain=-6), dict(t=1.6, name='impact', gain=-8), dict(t=2.8, name='sparkle', gain=-6)])
street(**H, dur=2.6, cam=cam([2.6, 1.6, 0.6], [2.2, 1.6, 0.0], [8.3, 1.6, -2.2], fov=52), props=house(open=1),
       chars=[act('you', [(0, 'stand', 'worry', ''), (0.2, 'walk', 'worry', ''), (2.0, 'stand', 'worry', '')], path=[list(standB), [8.35, -2.15], [9.5, -2.15]], mv=(0.2, 1.8), hideAt=2.1)])
DIARY = [0.1, 0.56, -3.55]
def room(**k):
    k.setdefault('props', [dict(type='door', at=[RD[0], RD[1]], rot=RD[2], color=HOMEC, open=1, glow=0xffc77a, glowK=0.8), dict(type='poster', at=[-2.9, -3.88, 1.8], rot=0, lines=['LOVE', dict(text='MAYBE', color='#ff7ab8')])])
    return shot(set='room', era='past', place='HER ROOM', label='SATURDAY', time='8:52 AM', **k)
room(dur=4.6, text='Her room. Her diary. A tiny lock is no match for the key.', cam=cam([3.0, 1.7, 3.0], [2.4, 1.7, 2.2], [0.3, 0.9, -2.0], [0.3, 0.9, -2.4], 52),
     chars=[act('you', [(0, 'walk', 'worry', None, [0.1, 0.6, -3.55]), (3.3, 'stand', 'worry'), (3.6, 'reach', 'worry')], path=[[3.1, -1.2], [1.3, -0.9], [0.1, -2.75]], mv=(0, 3.3))],
     items=[dict(type='book', pos=DIARY, phases=[dict(t=4.1, dur=0.4, move=dict(to='hand:you:1'))])], sfx=[dict(t=0.6, name='steps', gain=-8), dict(t=4.1, name='click', gain=-4)])
room(dur=5.0, text='Page 212: "The guy in the yellow hoodie waved AGAIN."', cam=cam([2.8, 1.6, -0.9], [2.4, 1.6, -1.4], [0.1, 1.2, -2.8], fov=46),
     chars=[act('you', [(0, 'hold', 'serious', None, [0.1, 1.2, -2.6]), (2.6, 'hold', 'surprise'), (3.9, 'hold', 'happy')], at=[0.1, -2.75], rot=180)],
     items=[dict(type='book', pos=[0.1, 1.2, -2.6], phases=[dict(t=0, dur=0.01, move=dict(to='hand:you:1'))])], sfx=[dict(t=2.6, name='pop', gain=-6)])
room(dur=4.4, text='You close it. Some pages are not yours to read.', cam=cam([3.0, 1.8, 2.2], [2.6, 1.8, 1.6], [1.0, 0.9, -2.0], fov=56),
     chars=[act('you', [(0, 'hold', 'happy', None, [0.1, 0.8, -3.2]), (1.3, 'pickup', 'smile'), (2.4, 'stand', 'smile'), (2.7, 'walk', 'smile', None, [3.5, 1.4, -1.2])], at=[0.1, -2.75], rot=180) if False else
          act('you', [(0, 'hold', 'happy', None, [0.1, 0.8, -3.2]), (1.3, 'reach', 'smile'), (2.5, 'walk', 'smile', None, [3.5, 1.4, -1.2]), (4.2, 'stand', 'smile')], path=[[0.1, -2.75], [0.1, -2.75], [1.6, -1.0], [3.6, -1.2]], mv=(2.5, 1.9), hideAt=4.3)],
     items=[dict(type='book', pos=[0.1, 1.2, -2.6], phases=[dict(t=0, dur=0.01, move=dict(to='hand:you:1')), dict(t=1.8, dur=0.5, move=dict(to=DIARY))])])

# ================================================================ door three: the iron gate of the big house
def gate(**k): return [dict(type='door', at=[GATE[0], GATE[1]], rot=GATE[2], color=IRON, kind='gate', **k)]
G = dict(set='park', era='past', place='THE BIG HOUSE', label='SATURDAY', time='6:40 PM')
shot(**G, dur=3.6, text='Door three: the gate nobody dares to open.', cam=cam([3.0, 1.6, 6.6], [2.2, 1.6, 5.0], [0.0, 1.4, -3.0], fov=50), props=gate(),
     chars=[act('you', [(0, 'walk', 'worry', 'key'), (3.0, 'stand', 'serious', 'key', LK(lockG, 1.2))], path=[[3.6, 7.5], [1.8, 2.4], list(standG)], mv=(0, 3.3))])
shot(**G, dur=5.0, text='The gate swings open. Whatever is in there, you will meet it.', cam=cam([2.2, 1.6, 2.8], [1.6, 1.6, 2.0], [0.0, 1.3, -3.0], fov=50), props=gate(keyAt=1.0, openAt=2.6, openDur=1.4),
     chars=[act('you', [(0, 'reach', 'worry', 'key', LK(lockG)), (1.0, 'reach', 'worry', ''), (2.8, 'stand', 'surprise', '', [0.0, 1.4, -6.0]), (4.0, 'stand', 'serious', '', [0.0, 1.4, -6.0])], at=list(standG), rot=rotG)],
     sfx=[dict(t=1.1, name='impact', gain=-6), dict(t=1.6, name='impact', gain=-8), dict(t=2.8, name='whoosh', gain=-8)])
crowd = [('gran', -1.5, -6.2), ('boy', 1.6, -6.2), ('clown', -0.6, -7.3), ('gramps', 1.0, -7.5), ('dancer', 0.2, -8.4)]
shot(**G, dur=4.4, text='SURPRISE!', cam=cam([0.1, 1.6, 0.8], [0.1, 1.6, 0.3], [0.0, 1.3, -6.0], fov=56), props=gate(open=1),
     chars=[act('you', [(0, 'walk', 'smile'), (1.9, 'stand', 'surprise', None, [0.0, 1.4, -7.0])], path=[list(standG), [0.1, -3.0], [0.1, -4.3]], mv=(0, 2.2))] +
           [act(w, [(0, 'stand', 'smile', None, [0.0, 1.4, -3.0]), (1.7, 'cheer', 'happy', 'balloon')], at=[x, z], rot=0) for w, x, z in crowd],
     sfx=[dict(t=1.8, name='pop', gain=-4), dict(t=1.9, name='sparkle', gain=-6), dict(t=2.0, name='chime', gain=-8)])
shot(**G, dur=4.2, text='Wrong house. Free cake. Best door yet.', cam=cam([0.9, 1.7, 0.6], [0.5, 1.7, 0.2], [0.0, 1.2, -5.2], fov=52), props=gate(open=1),
     chars=[act('you', [(0, 'stand', 'worry', None, [0.0, 1.4, -6.2]), (2.0, 'stand', 'happy', None, [0.0, 1.0, -5.6]), (3.4, 'stand', 'smile')], at=[0.0, -4.4], rot=0),
            act('gran', [(0, 'stand', 'smile', None, [0.0, 1.4, -4.4]), (0.8, 'walk', 'happy', 'cake_slice'), (2.0, 'reach', 'happy', 'cake_slice'), (2.6, 'stand', 'happy', '')], path=[[-1.4, -7.0], [-0.3, -5.5]], mv=(0.8, 1.2), ) if False else
            act('gran', [(0, 'stand', 'smile', 'cake_slice', [0.0, 1.4, -4.4]), (1.6, 'reach', 'happy', 'cake_slice'), (2.6, 'stand', 'happy', '')], at=[-0.2, -5.4], rot=0),
            act('clown', [(0, 'cheer', 'happy')], at=[1.2, -6.4], rot=-20), act('boy', [(0, 'cheer', 'happy')], at=[-1.5, -6.6], rot=20)],
     items=[dict(type='cake_slice', pos=[0.1, 1.0, -5.2], phases=[dict(t=1.9, dur=0.5, move=dict(to='hand:you:1'))])], sfx=[dict(t=2.0, name='pop', gain=-6)])

# ================================================================ the last door has no lock
street(time='7:30 PM', label='SATURDAY', dur=5.4, text='The best door has no lock. You just knock. "Hi."', cam=cam([-1.6, 1.5, 4.8], [-2.4, 1.5, 4.2], [-5.2, 1.2, -0.2], [-5.2, 1.2, -0.4], 50),
       chars=[act('crush', [(0, 'stand', 'neutral', 'coffee_mug'), (3.0, 'wave', 'surprise', ''), (4.2, 'stand', 'happy', 'coffee_mug')], at=[-5.65, -1.0], rot=90),
              act('you', [(0, 'walk', 'worry', 'key'), (3.0, 'stand', 'smile', '', [-5.65, 1.4, -1.0])], path=[[-4.75, 3.4], [-4.75, -0.2]], mv=(0, 3.0))], sfx=[dict(t=3.2, name='chime', gain=-8)])
street(time='7:34 PM', label='SATURDAY', dur=4.4, text='Which door would you open first?', cam=cam([-1.4, 1.5, 5.2], [-2.2, 1.4, 4.6], [-5.0, 0.7, -0.5], [-5.0, 0.7, -1.0], 52),
       chars=[act('you', [(0, 'stand', 'happy'), (0.6, 'walk', 'happy')], path=[[-4.75, -0.2], [-4.75, -9.0]], mv=(0.6, 4.6)), act('crush', [(0, 'stand', 'happy', 'coffee_mug'), (0.6, 'walk', 'happy', 'coffee_mug')], path=[[-5.65, -1.0], [-5.65, -9.0]], mv=(0.6, 4.6)),
              act('kid', [(0, 'walk', 'neutral'), (2.8, 'pickup', 'surprise')], path=[[-4.9, 4.0], [-4.9, 0.3]], mv=(0, 2.8))],
       items=[dict(type='key', pos=[-5.15, 0, -0.2])], sfx=[dict(t=3.2, name='sparkle', gain=-6)])

import storykit
storykit.hud_once(shots)
storykit.reframe(shots, {4: 2.0, 5: 0.6, 7: 0.55, 8: 2.0, 10: 0.6, 11: 2.0, 16: 0.55, 17: 2.0, 18: 0.6, 20: 2.0})
spec = dict(title='What if you found a key that opens any door?', mood='warm', res=1, out='keyopens.mp4', cast=cast, shots=shots)
out = Path(__file__).with_name('key-opens-everything.story.json'); out.write_text(json.dumps(spec, indent=1))
t = 0; starts = []
for s in shots: starts.append(round(t, 1)); t += s['dur']
print(len(shots), 'shots,', round(t, 1), 's'); print('starts', starts)
