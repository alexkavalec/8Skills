#!/usr/bin/env python3
"""/story: spec.json -> a soft, rounded, blocky 3D story with on-screen text and sound effects, no voiceover (1080x1920, as long as its shots).

    python3 build.py <spec.json> [--snap 2.0,9.5]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'kit'))
import anim  # noqa: E402

DEFAULTS = {'title': 'Story', 'mood': 'cold', 'place': '', 'cast': {}, 'shots': [], 'res': 1, 'bloom': 0.5, 'ambience': True, 'dof': None, 'clouds': None, 'godrays': None, 'grain': None, 'vignette': None, 'fog': None, 'ao': None, 'wet': None, 'exposure': None, 'gi': None, 'sunBack': None, 'seed': None}
SETS = {'street', 'room', 'wall', 'park', 'void', 'vault', 'school', 'sparta', 'land', 'estate', 'mansion', 'ocean', 'deck', 'nest', 'cabin', 'pompeii', 'campania', 'villa', 'roof', 'flat', 'market', 'hallway', 'habitat'}


def check(spec):
    sh = spec['shots']
    if not isinstance(sh, list) or not sh:
        sys.exit('spec: "shots" is a list of shots (see SKILL.md)')
    for i, s in enumerate(sh):
        if not float(s.get('dur', 0)) > 0:
            sys.exit(f'spec: shot {i} needs "dur" in seconds')
        s['dur'] = float(s['dur'])
        if s.get('set', 'street') not in SETS:
            sys.exit(f'spec: shot {i} set "{s.get("set")}" is not one of {sorted(SETS)}')
        for c in s.get('chars', []):
            if c.get('who') not in spec['cast']:
                sys.exit(f'spec: shot {i} uses "{c.get("who")}", which is not in "cast"')
        if len(s.get('text', '')) > 70:
            print(f'note: shot {i} caption is long ({len(s["text"])} chars); one short sentence reads best')
    try:
        sys.path.insert(0, str(HERE))
        import preflight
        r = preflight.run(spec)
        print('pre-flight: ' + (f'{len(r)} issue(s) to fix before rendering' if r else 'all requirements met'))
        for x in r:
            print('  - ' + x)
    except ImportError:
        pass
    if spec['res'] not in (1, 0.5, 0.75, 1.0):
        print('note: "res" is a draft setting (0.5 = fast preview); leave it at 1 for the real thing')


def E(t, name, gain=0, **kw):
    return {'t': round(t, 3), 'name': name, 'gain': gain, **kw}


def total(spec):
    return sum(float(s['dur']) for s in spec['shots'])


def beats(spec):
    """quiet sound design from the shots: a soft whoosh on each cut, a tick as a caption lands, room tone or wind under each set,
    footsteps for walkers, and a slow chord bed under the whole story. A shot can add its own with "sfx": [{"t": 1.2, "name": "buzz"}]
    (t from the start of that shot)."""
    ev, t0 = [], 0.0
    T = total(spec)
    if spec.get('ambience', True):
        t = 0.0
        while t < T:
            ev.append(E(t, 'pad', -4, dur=min(16, T - t + 2), mood=spec.get('mood', 'cold')))
            t += 13
    for i, s in enumerate(spec['shots']):
        d = float(s['dur'])
        if i and s.get('cut') != 'hard':
            ev.append(E(t0 - 0.12, 'whoosh', -17))
        elif i:
            ev.append(E(t0, 'thud', -12))
        if s.get('title'):
            ev.append(E(t0 + 0.35, 'sparkle', -14))
        if s.get('text'):
            ev.append(E(t0 + float(s.get('textAt', 0.5)) + 0.05, 'tick', -13))
        if spec.get('ambience', True):
            if s.get('set') in ('room', 'mansion', 'cabin', 'villa', 'market', 'flat', 'hallway', 'habitat'):
                ev.append(E(t0, 'hum', -9, dur=d + 0.6))
            elif s.get('set', 'street') in ('street', 'wall', 'park', 'estate', 'ocean', 'deck', 'nest', 'pompeii', 'campania', 'roof', 'land'):
                ev.append(E(t0, 'wind', -12, dur=d + 0.6))
        if any(str(c.get('pose', '')).startswith(('walk', 'run', 'march')) or c.get('to') or c.get('path') for c in s.get('chars', [])):
            ev.append(E(t0 + 0.2, 'steps', -9, dur=min(d - 0.2, 2.4)))
        if s.get('flash'):
            ev.append(E(t0, 'impact', -8))
        for e in s.get('sfx', []):
            ev.append(E(t0 + float(e['t']), e['name'], e.get('gain', 0), **{k: v for k, v in e.items() if k in ('dur', 'mood')}))
        t0 += d
    return ev


if __name__ == '__main__':
    import assemble
    assemble.assemble()
    anim.build(HERE / 'template.html', DEFAULTS, duration=lambda s: total(s) + 0.4, three=True, check=check, beats=beats)
