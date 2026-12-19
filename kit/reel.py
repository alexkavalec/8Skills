#!/usr/bin/env python3
"""A minute-long reel from several shots of any skills, cut together with transitions under one voiceover.

    python3 kit/reel.py <reel.json> [--remux]

reel.json:
{
  "voice": ["Hook.", "A sentence with a *stressed* word.", ...],        # the whole script (see kit/narrate.py for markup)
  "voice_name": "am_michael", "voice_speed": 1.04,                       # optional
  "transition": 0.5,                                                     # seconds each cut takes, optional
  "min_shot": 3.9,                                                       # a scene needs this long to play through (optional)
  "shots": [
    {"skill": "minecraft", "lines": [0, 1], "spec": {...that skill's spec...}},
    {"skill": "graph", "lines": [2, 3], "spec": {...}, "transition": "wipeleft", "template": "my-graph.html"},
    ...
  ],
  "sfx": true,                                                           # a whoosh on every cut (default); false = none
  "out": "my-reel.mp4"
}
A shot may carry "sfx": [{"t": 1.5, "name": "impact"}] (t counts from the start of that shot; names: kit/sfx.py).
Every shot also gets the sound effects its skill puts on its own moments, a camera move ("move": "push", "pull", "left",
"right", "up" or "none"; they alternate by default, and none for /breakdown which moves its own camera), and its
animation is slowed (up to 1.8x) to fill the sentences it sits under. "stretch": false in a shot's spec turns that off;
"warp": [[real s, scene s], ...] in its spec places the scene's moments exactly (see kit/anim.py).
- "lines": the sentences each shot is on screen for: the first number is where the shot starts. Shots go in script order.
- "spec": exactly what you would put in that skill's spec file ("template": a customised copy, relative to reel.json).
- "transition": how this shot is entered, an ffmpeg xfade name (fade, wipeleft, wiperight, slideup, slidedown, circleopen,
  circleclose, radial, smoothleft, zoomin, pixelize, dissolve, fadewhite, fadeblack, distance ...). Left out, they rotate.
A shot's picture runs as long as its sentences are spoken; a skill's own animation is about 4 to 6 s, so give each shot
two or three sentences. Rendered shots are kept in .work/ and only redone when their spec changes.
"""
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

KIT = Path(__file__).resolve().parent
sys.path.insert(0, str(KIT))
import anim  # noqa: E402

ROOT = KIT.parent
ROTATE = ['fade', 'wipeleft', 'slideup', 'circleopen', 'smoothleft', 'zoomin', 'wiperight', 'radial', 'slidedown', 'dissolve']


def plan(reel, voice):
    """per shot: start (s), how long it is rendered for, how it is entered"""
    shots, T = reel['shots'], float(reel.get('transition', .5))
    total = voice['total'] + .9
    first = [s['lines'][0] for s in shots]
    if first != sorted(first) or first[0] != 0:
        sys.exit('reel: shots go in script order and the first one starts at sentence 0 ("lines": [0, ...])')
    B = []                                         # when the transition into shot k+1 starts
    for k in range(len(shots) - 1):
        nxt = voice['lines'][shots[k + 1]['lines'][0]]['start']
        B.append(max(nxt - T - .1, (B[-1] + T + .3) if B else .5))
    out, prev = [], 0.0
    for k in range(len(shots)):
        end = (B[k] + T) if k < len(B) else total
        out.append({'start': prev, 'dur': end - prev, 'off': B[k] if k < len(B) else None})
        prev = B[k] if k < len(B) else total
    return out, T


def render_shot(reel_dir, work, k, shot, dur):
    skill = shot['skill']
    builder = ROOT / 'skills' / skill / 'build.py'
    if not builder.exists():
        sys.exit(f'reel: shot {k} uses "{skill}", which has no build.py (the quick skills do; /stick-figure and /zach-d-films are separate reels)')
    spec = dict(shot.get('spec', {}))
    spec.setdefault('stretch', True)
    spec['duration'] = round(dur, 3)
    spec['out'] = f'shot_{k:02d}.mp4'
    tpl = shot.get('template') or spec.get('template')
    h = hashlib.sha1()
    if tpl:
        spec['template'] = str((reel_dir / tpl).resolve())
        h.update(Path(spec['template']).read_bytes())
    else:
        h.update((ROOT / 'skills' / skill / 'template.html').read_bytes())
    h.update(builder.read_bytes())
    h.update(json.dumps(spec, sort_keys=True).encode())
    spec_path, mp4, key = work / f'shot_{k:02d}.json', work / spec['out'], work / f'shot_{k:02d}.key'
    spec_path.write_text(json.dumps(spec), encoding='utf-8')
    if mp4.exists() and key.exists() and key.read_text() == h.hexdigest():
        print(f'shot {k} ({skill}): unchanged, kept', flush=True)
        return mp4
    print(f'shot {k} ({skill}): rendering {dur:.1f} s ...', flush=True)
    r = subprocess.run([sys.executable, str(builder), str(spec_path)], capture_output=True, text=True, env={**os.environ, 'NO_OUTRO': '1'})
    if not mp4.exists():
        sys.exit(f'shot {k} ({skill}) failed:\n{r.stdout[-2000:]}\n{r.stderr[-2000:]}')
    key.write_text(h.hexdigest())
    return mp4


MOVES = ['push', 'left', 'pull', 'right']


def move_filter(move, d):
    """a slow camera move on the finished shot (at most 6% in, so nothing near the edges is lost)"""
    d = max(d, .5)
    if move == 'push':
        return f"scale=w='2*trunc(1080*(1+.06*t/{d:.3f})/2)':h='2*trunc(1920*(1+.06*t/{d:.3f})/2)':eval=frame,crop=1080:1920"
    if move == 'pull':
        return f"scale=w='2*trunc(1080*(1.06-.06*t/{d:.3f})/2)':h='2*trunc(1920*(1.06-.06*t/{d:.3f})/2)':eval=frame,crop=1080:1920"
    if move in ('left', 'right', 'up'):
        base = 'scale=1146:2038,'                                                           # 6% bigger, then slide the window
        if move == 'left':
            return base + f"crop=1080:1920:x='(iw-1080)*(1-t/{d:.3f})':y='(ih-1920)/2'"
        if move == 'right':
            return base + f"crop=1080:1920:x='(iw-1080)*t/{d:.3f}':y='(ih-1920)/2'"
        return base + f"crop=1080:1920:x='(iw-1080)/2':y='(ih-1920)*(1-t/{d:.3f})'"
    return f'scale={anim.W}:{anim.H}'


def stitch(mp4s, steps, T, shots, out):
    cmd = ['ffmpeg', '-v', 'error', '-y']
    for m in mp4s:
        cmd += ['-i', m]
    f = []
    for i, sh in enumerate(shots):
        mv = sh.get('move') or ('none' if sh['skill'] == 'breakdown' else MOVES[i % len(MOVES)])
        f.append(f'[{i}:v]fps={anim.FPS},{move_filter(mv, steps[i]["dur"])},setsar=1,format=yuv420p[v{i}]')
    last = 'v0'
    for k in range(len(mp4s) - 1):
        name = shots[k + 1].get('transition') or ROTATE[k % len(ROTATE)]
        f.append(f'[{last}][v{k + 1}]xfade=transition={name}:duration={T}:offset={steps[k]["off"]:.3f}[x{k}]')
        last = f'x{k}'
    cmd += ['-filter_complex', ';'.join(f), '-map', f'[{last}]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16',
            '-pix_fmt', 'yuv420p', out]
    subprocess.run([str(c) for c in cmd], check=True)


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        sys.exit(__doc__)
    path = Path(a[0]).resolve()
    reel = json.loads(path.read_text(encoding='utf-8'))
    if not reel.get('voice') or not reel.get('shots'):
        sys.exit('reel: needs "voice" (the script) and "shots"')
    out = Path(reel.get('out') or path.with_suffix('.mp4'))
    if not out.is_absolute():
        out = path.parent / out
    work = path.parent / '.work' / path.stem
    work.mkdir(parents=True, exist_ok=True)
    anim.check_setup(True)
    vdir, voice = anim.make_voice(reel, path.parent / '.work' / (path.stem + '-voice'))
    steps, T = plan(reel, voice)
    # a scene needs about 4 s to play through; where its sentences are shorter, hold the voice a little after the last one
    need = float(reel.get('min_shot', 3.9))
    gaps = {}
    for k, (st, sh) in enumerate(zip(steps, reel['shots'])):
        if k < len(steps) - 1 and st['dur'] < need:
            gaps[(sh['lines'][-1] if len(sh['lines']) > 1 else sh['lines'][0])] = need - st['dur']
    if gaps:
        import narrate
        lines = []
        for i, item in enumerate(reel['voice']):
            o = dict(item) if isinstance(item, dict) else {'text': item}
            if i in gaps and 'pause' not in o:
                end = o['text'].rstrip('"\') ').rstrip()[-1:] or '.'
                o['pause'] = round(narrate.SENT_GAP.get(end, .30) + (.12 if i == 0 else 0) + gaps[i], 2)
            lines.append(o)
        reel = {**reel, 'voice': lines}
        vdir, voice = anim.make_voice(reel, path.parent / '.work' / (path.stem + '-voice'))
        steps, T = plan(reel, voice)
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(max_workers=int(reel.get('parallel', 4))) as ex:        # four scenes at a time: each render leaves cores idle
        mp4s = list(ex.map(lambda ks: render_shot(path.parent, work, ks[0], ks[1], steps[ks[0]]['dur']), enumerate(reel['shots'])))
    silent = work / 'silent.mp4'
    print('cutting the shots together ...', flush=True)
    stitch(mp4s, steps, T, reel['shots'], silent)
    events = []
    if reel.get('sfx', True):
        for k, st in enumerate(steps[:-1]):                       # a swoosh as each cut goes through
            events.append({'t': st['off'] + T * .15, 'name': 'swipe' if (reel['shots'][k + 1].get('transition') or ROTATE[k % len(ROTATE)]).startswith(('slide', 'wipe')) else 'whoosh', 'gain': -2})
    for k, sh in enumerate(reel['shots']):
        own = work / '.work' / f'shot_{k:02d}-sfx' / 'sfx.json'             # the effects the skill put on its own moments
        if own.exists() and reel.get('sfx', True) and sh.get('spec', {}).get('sfx') is not False:
            for ev in json.loads(own.read_text(encoding='utf-8')):
                if ev['t'] < steps[k]['dur'] - .2:
                    events.append({**ev, 't': steps[k]['start'] + float(ev['t'])})
        for ev in sh.get('sfx', []):
            events.append({**ev, 't': steps[k]['start'] + float(ev['t'])})
    sfx = anim.make_sfx(events, voice['total'] + .9, work / 'sfx' / 'sfx.wav') if events else None
    anim.run([anim.voice_python(), KIT / 'narrate.py', 'mux', silent, vdir / 'voice.json', vdir / 'vo.wav', out] + ([sfx] if sfx else []))
    anim.add_outro(out, reel)
    anim.deliver(out)
    anim.sheet(out, out.with_suffix('.sheet.jpg'), 8)
    print(f'done: {out}  ({voice["total"] + .9:.1f} s, {len(mp4s)} shots)')


if __name__ == '__main__':
    main()
