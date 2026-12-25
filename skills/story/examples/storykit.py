"""Small helpers shared by the story generators (act, cam, door geometry)."""
import json, math
from pathlib import Path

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

def cam(f, t, look, lookTo=None, fov=46): return {'from': f, 'to': t, 'look': look, 'lookTo': lookTo or look, 'fov': fov}

def door(x, z, deg):
    t = math.radians(deg); lock = (x + 0.43 * math.cos(t), z - 0.43 * math.sin(t)); n = (math.sin(t), math.cos(t))
    return lock, (round(lock[0] + 0.92 * n[0], 2), round(lock[1] + 0.92 * n[1], 2)), ((deg + 360) % 360) - 180, n

def reframe(shots, factors):
    """{shot index: factor}: scale the camera's distance from its look point (>1 wider, <1 closer) to vary shot sizes"""
    for i, k in factors.items():
        c = shots[i]['cam']
        for a, b in (('from', 'look'), ('to', 'lookTo')):
            p, l = c[a], c.get(b, c['look'])
            c[a] = [round(l[j] + (p[j] - l[j]) * k, 3) for j in range(3)]


def hud_once(shots):
    """show the place and clock only where the scene changes (the clock only when the time matters), never on every shot"""
    last = None
    for s in shots:
        key = (s.get('set'), s.get('place'), s.get('label'))
        if s.get('stat'):
            continue
        if key == last or not (s.get('place') or s.get('label')):
            s['hud'] = False
        elif s.get('time') and s.get('clock') is None:
            s['clock'] = True
        if s.get('place') or s.get('label'):
            last = key


def write(name, spec, shots):
    hud_once(shots)
    out = Path(__file__).with_name(name); out.write_text(json.dumps(spec, indent=1))
    t = 0; starts = []
    for s in shots: starts.append(round(t, 1)); t += s['dur']
    print(len(shots), 'shots,', round(t, 1), 's'); print('starts', starts)
