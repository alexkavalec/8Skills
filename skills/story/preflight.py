"""Pre-flight report for a /story spec: the requirements every story video must meet, checked before any render.
Run automatically by build.py (and alone:  python3 skills/story/preflight.py spec.json).  Prints one line per issue."""
import json
import math
import re
import sys

HOMOPHONES = {'pass': 'past', 'past': 'pass', 'their': 'there', 'there': 'their/they\'re', 'too': 'to', 'its': "it's", "it's": 'its', 'were': 'where', 'where': 'were', 'brake': 'break', 'break': 'brake', 'weight': 'wait', 'wait': 'weight',
              'lose': 'loose', 'loose': 'lose', 'than': 'then', 'then': 'than', 'affect': 'effect', 'effect': 'affect', 'whose': "who's", 'your': "you're", "you're": 'your', 'passed': 'past', 'peace': 'piece', 'piece': 'peace',
              'whole': 'hole', 'hole': 'whole', 'right': 'write', 'write': 'right', 'sight': 'site', 'site': 'sight', 'wear': 'where', 'knew': 'new', 'new': 'knew', 'no': 'know', 'know': 'no', 'one': 'won', 'won': 'one'}
BASE_POSES = {'stand', 'walk', 'run', 'wave', 'talk', 'shrug', 'cry', 'clap', 'cheer', 'sit', 'kneel', 'handsup', 'hold', 'phone', 'slump', 'point', 'lie', 'pickup', 'reach', 'recoil'}


def clip_names():
    import pathlib
    t = (pathlib.Path(__file__).with_name('template.html')).read_text()
    return set(re.findall(r"add\('(\w+)'", t))


NUM = {'hundred': 100, 'thousand': 1000, 'army': 300, 'horde': 1000, 'crowd': 100, 'thousands': 2000, 'hundreds': 300}


def dist(a, b):
    return math.dist(a, b)


def shot_size(s):
    """camera-to-look distance at the start and end of a shot: <3.5 close, <9 medium, else wide"""
    c = s.get('cam') or {}
    if 'pov' in c or not c:
        return None, None
    f, t = c.get('from'), c.get('to', c.get('from'))
    l, lt = c.get('look'), c.get('lookTo', c.get('look'))
    if not (f and l):
        return None, None
    return dist(f, l), dist(t, lt or l)


def kind(d):
    return None if d is None else ('close' if d < 3.5 else 'medium' if d < 9 else 'wide')


def run(spec):
    out, sh = [], spec['shots']
    n, tot = len(sh), sum(float(s['dur']) for s in sh)
    if not 55 <= tot <= 95:
        out.append(f'length {tot:.0f}s: stories run 60 to 85 s')
    if not 16 <= n <= 28:
        out.append(f'{n} shots: aim for 18 to 26 shots of 2.5 to 5 s')
    if not (sh[0].get('title') or sh[0].get('text')):
        out.append('shot 0 has no hook: give it a title or caption')
    last = [s.get('text', '') for s in sh if s.get('text')]
    if last and not last[-1].strip().endswith('?'):
        out.append('the last caption is not a closing question for the comments')
    sizes, same = [], 0
    for i, s in enumerate(sh):
        txt, d = s.get('text', ''), float(s['dur'])
        words = len(re.findall(r"[\w']+", txt))
        if words and words / d > 3.2:
            out.append(f'shot {i}: caption "{txt[:30]}..." is {words} words in {d:.1f}s: too fast to read (max about 3 words/s)')
        if words and d < 2.5:
            out.append(f'shot {i}: only {d:.1f}s on screen; captions need at least 2.5 s')
        c = s.get('cam') or {}
        if c and 'pov' not in c and c.get('from') == c.get('to', c.get('from')) and c.get('look') == c.get('lookTo', c.get('look')) and not s.get('fp'):
            out.append(f'shot {i}: static camera: add a push-in, crane or reveal')
        a, b = shot_size(s)
        k = kind(b if b is not None else a)
        sizes.append(k)
        if i and k and k == sizes[i - 1] and s.get('set') == sh[i - 1].get('set'):
            same += 1
            if i > 1 and sizes[i - 2] == k:
                out.append(f'shot {i}: third shot in a row at the same size ({k}): vary wide, medium and close')
        armies = s.get('armies') or []
        men = sum((x.get('n') or x.get('rows', 10) * x.get('cols', 20)) for x in armies)
        low = txt.lower()
        for w, need in NUM.items():
            if w in low and ('army' in low or 'men' in low or 'soldier' in low or 'spartan' in low or w in ('army', 'horde')) and s.get('set') in ('land', 'sparta') and men and men < need * 0.5 and w in ('hundred', 'thousand', 'horde', 'army'):
                out.append(f'shot {i}: caption says "{w}" but only {men} soldiers are on screen')
        if armies:
            if men < 200:
                out.append(f'shot {i}: an army of {men} does not read as an army: use 300+')
        if s.get('set') in ('street', 'room', 'park') and re.search(r'sparta|rome|egypt|viking|medieval|pharaoh|1[0-9]{3}', (spec.get('title', '') + ' ' + (s.get('place') or '')).lower()):
            out.append(f'shot {i}: a historical place on a modern set; use a land set or a period set')
    if any(s.get('armies') for s in sh):
        if not any(s.get('armies') and ((s.get('cam') or {}).get('to') or [0, 0, 0])[1] >= 25 for s in sh):
            out.append('armies but no crane or pan-out shot (camera rising to 25 m or more) that shows the whole mass')
    for i, s in enumerate(sh):
        if s.get('set') == 'land' and not s.get('variant'):
            out.append(f'shot {i}: land set without a biome variant')
    known = BASE_POSES | clip_names()
    for i, s in enumerate(sh):
        for c in s.get('chars', []):
            for p in [c.get('pose')] + [q.get('pose') for q in c.get('seq', [])]:
                if p and p not in known:
                    out.append(f'shot {i}: pose "{p}" does not exist (it would silently stand): use one of the {len(known)} poses in SKILL.md')
        txt = s.get('text', '') + ' ' + (s.get('title') or {}).get('text', '') if isinstance(s.get('title'), dict) else s.get('text', '')
        for w in re.findall(r"[\w']+", txt.lower()):
            if w in ('pass', 'past', 'passed'):
                out.append(f'shot {i}: caption uses "{w}" (easy to confuse with "{HOMOPHONES[w]}"): re-read "{s.get("text", "")[:50]}" for sense')
        stat = s.get('stat')
        if stat and not str(stat.get('value', '')).strip():
            out.append(f'shot {i}: stat without a value')
    cast = spec.get('cast', {})
    used = {c['who'] for s in sh for c in s.get('chars', [])}
    for u in sorted(set(cast) - used):
        out.append(f'cast member "{u}" is never used')
    return out


if __name__ == '__main__':
    r = run(json.load(open(sys.argv[1])))
    print('pre-flight: ' + (f'{len(r)} issue(s)' if r else 'all requirements met'))
    for x in r:
        print('  - ' + x)
