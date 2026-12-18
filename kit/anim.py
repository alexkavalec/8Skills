#!/usr/bin/env python3
"""Shared helpers for the animation skills. Standard library only (plus ffmpeg and npx on the PATH).

A builder fills a skill's template.html with its spec and renders it with HyperFrames:
    anim.build(template, defaults, duration=lambda spec: 4.0, three=False)

Add  "voice": ["Sentence one.", "Sentence two."]  to any spec for a narrated reel: the free voice reads it, captions
are burned in (black box, lower third) and the video runs as long as the voice. A template that wants its scenes
paced to the voice reads SPEC._voice.lines[i].start / .dur (seconds); the others simply hold their last frame.

Sound effects: "sfx": [{"t": 1.2, "name": "whoosh"}, {"t": 3.0, "name": "impact", "gain": -2}, ...] adds effects made in code by
kit/sfx.py (names there); "sfx": false turns off the ones a skill adds by itself. They work with or without a voice.

From the command line:
    python3 kit/anim.py sheet <video.mp4> <out.jpg> [n]     # contact sheet; the red frame is Instagram's safe area
    python3 kit/anim.py still <video.mp4> <t> <out.jpg>     # one frame
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

KIT = Path(__file__).resolve().parent
HYPERFRAMES = 'hyperframes@0.8.34'
W, H, FPS = 1080, 1920, 30
for _var in ('PUPPETEER_EXECUTABLE_PATH', 'PRODUCER_HEADLESS_SHELL_PATH'):      # use the Chromium a cloud session already has
    if not os.environ.get(_var) and os.access('/opt/pw-browsers/chromium', os.X_OK):
        os.environ[_var] = '/opt/pw-browsers/chromium'
SAFE_TOP, SAFE_BOTTOM, SAFE_SIDE = 220, 1500, 100      # Instagram covers the top ~220 px and the bottom ~420 px


def run(cmd, **kw):
    return subprocess.run([str(c) for c in cmd], check=True, **kw)


def duration(video):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(video)],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def link(src, dst):
    dst.parent.mkdir(parents=True, exist_ok=True)
    try:
        os.link(src, dst)
    except OSError:
        shutil.copy(src, dst)


def check_setup(three):
    missing = []
    if not (KIT / 'vendor' / 'gsap.min.js').exists():
        missing.append('GSAP')
    if three and not (KIT / 'node_modules' / 'three' / 'build' / 'three.module.js').exists():
        missing.append('three.js')
    if missing:
        sys.exit(f'{" and ".join(missing)} not found: run  bash "{KIT}/setup.sh"  once, then build again')


def load_spec(path, defaults):
    spec = json.loads(Path(path).read_text(encoding='utf-8'))
    for k, v in defaults.items():
        spec.setdefault(k, v)
    unknown = sorted(set(spec) - set(defaults) - {'out', 'hold', 'template', 'duration', 'voice', 'voice_name', 'voice_speed', 'sfx'})
    if unknown:
        print(f'note: ignoring unknown spec fields: {", ".join(unknown)}')
    return spec


def prepare(template, spec, dur, work, three=False):
    """writes the render folder: index.html with the spec filled in, fonts, GSAP and (if needed) three.js"""
    if work.exists():
        shutil.rmtree(work)
    work.mkdir(parents=True)
    html = Path(template).read_text(encoding='utf-8')
    data = json.dumps(spec, ensure_ascii=False).replace('</', '<\\/')
    (work / 'index.html').write_text(html.replace('__SPEC__', data).replace('__DURATION__', f'{dur:.3f}'), encoding='utf-8')
    for f in (KIT / 'fonts').glob('*.woff2'):
        link(f, work / 'fonts' / f.name)
    link(KIT / 'vendor' / 'gsap.min.js', work / 'vendor' / 'gsap.min.js')
    if three:
        t = KIT / 'node_modules' / 'three'
        link(t / 'build' / 'three.module.js', work / 'vendor' / 'three' / 'three.module.js')
        for rel in ['environments/RoomEnvironment.js', 'geometries/RoundedBoxGeometry.js', 'utils/BufferGeometryUtils.js']:
            link(t / 'examples' / 'jsm' / rel, work / 'vendor' / 'three' / 'addons' / rel)


def hyperframes(*args):
    npx = shutil.which('npx') or 'npx'      # Windows: npx is npx.cmd, CreateProcess can't find a bare 'npx'
    return subprocess.run([npx, '--yes', HYPERFRAMES, *map(str, args)],
                          capture_output=True, text=True, errors='replace')


def render(work, out):
    out = Path(out)
    if out.exists():
        out.unlink()
    print(f'rendering {out.name} ...', flush=True)
    r = hyperframes('render', work, '-o', out, '--fps', FPS, '-q', 'high')
    if not out.exists():
        sys.exit(f'render failed:\n{r.stdout[-3000:]}\n{r.stderr[-3000:]}')
    print('\n'.join(l.strip() for l in r.stdout.splitlines() if 'rendered in' in l))


def snapshots(work, times, out_dir):
    """quick PNG frames at the given times, without a full render"""
    r = hyperframes('snapshot', work, '--at', ','.join(f'{t:g}' for t in times))
    shots = sorted((work / 'snapshots').glob('frame-*.png'))
    if not shots:
        sys.exit(f'snapshot failed:\n{r.stdout[-3000:]}\n{r.stderr[-3000:]}')
    out_dir.mkdir(parents=True, exist_ok=True)
    for f in shots:
        shutil.copy(f, out_dir / f.name)
    print(f'wrote {len(shots)} snapshots to {out_dir}')


def sheet(video, out, n=6):
    """contact sheet of a finished video; the red frame is the part Instagram leaves uncovered"""
    tw, th = 270, 480
    k = tw / W
    draw = (f'drawbox=x={SAFE_SIDE * k:.0f}:y={SAFE_TOP * k:.0f}:w={(W - 2 * SAFE_SIDE) * k:.0f}:'
            f'h={(SAFE_BOTTOM - SAFE_TOP) * k:.0f}:color=red@0.8:t=2')
    rate = n / duration(video)
    run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-vf', f'fps={rate:.5f},scale={tw}:{th},{draw},tile={n}x1',
         '-frames:v', '1', out])


def still(video, t, out):
    run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', video, '-frames:v', '1', out])


def voice_python():
    for rel in ('.venv/bin/python', '.venv/Scripts/python.exe'):
        if (KIT / rel).exists():
            return KIT / rel
    sys.exit(f'the voice is not set up: run  bash "{KIT}/setup.sh" --voice  once (about 1 GB), then build again')


def make_voice(spec, work_root):
    """spec["voice"] -> voice/vo.wav + voice/voice.json (cached while the lines stay the same); returns (dir, voice dict)"""
    lines = spec['voice']
    if not isinstance(lines, list) or not lines or not all(
            (isinstance(x, str) and x.strip()) or (isinstance(x, dict) and str(x.get('text', '')).strip()) for x in lines):
        sys.exit('spec: "voice" must be a list of sentences (or {"text", "speed", "pause"} objects), '
                 'e.g. ["Your touch changes a field.", "The chip finds it."]')
    name, speed = spec.get('voice_name', 'am_michael'), float(spec.get('voice_speed', 1.0))
    d = work_root / 'voice'
    key = hashlib.sha1(json.dumps([lines, name, speed, (KIT / 'narrate.py').read_text()]).encode()).hexdigest()
    if not ((d / 'voice.json').exists() and (d / 'key').exists() and (d / 'key').read_text() == key):
        d.mkdir(parents=True, exist_ok=True)
        (d / 'lines.json').write_text(json.dumps(lines), encoding='utf-8')
        print('recording the voiceover ...', flush=True)
        run([voice_python(), KIT / 'narrate.py', 'synth', d / 'lines.json', d, name, speed])
        (d / 'key').write_text(key)
    return d, json.loads((d / 'voice.json').read_text(encoding='utf-8'))


def make_sfx(events, total, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    (path.parent / 'sfx.json').write_text(json.dumps(events), encoding='utf-8')
    run([voice_python(), KIT / 'sfx.py', 'render', path.parent / 'sfx.json', f'{total:.3f}', path], stdout=subprocess.DEVNULL)
    return path


def build(template, defaults, duration=lambda spec: 4.0, three=False, check=None, auto_sfx=None):
    """the whole builder CLI:  build.py <spec.json> [--snap 1.5,3.2]  ->  <spec>.mp4 + <spec>.sheet.jpg"""
    args = sys.argv[1:]
    if not args or args[0] in ('-h', '--help'):
        sys.exit(f'usage: {Path(sys.argv[0]).name} <spec.json> [--snap 1.5,3.2] [--remux]')
    spec_path = Path(args[0]).resolve()
    snap = None
    if '--snap' in args:
        snap = [float(x) for x in args[args.index('--snap') + 1].split(',')]
    check_setup(three)
    spec = load_spec(spec_path, defaults)
    if check:
        check(spec)
    dur = float(spec['duration']) if spec.get('duration') else duration(spec) + float(spec.get('hold', 0))
    out = Path(spec['out']) if spec.get('out') else spec_path.with_suffix('.mp4')
    if not out.is_absolute():
        out = spec_path.parent / out
    if spec.get('template'):                      # a customised copy of the skill's template, next to the spec
        template = (spec_path.parent / spec['template']).resolve()
    work = spec_path.parent / '.work' / out.stem
    vdir = voice = None
    if spec.get('voice'):
        vdir, voice = make_voice(spec, spec_path.parent / '.work' / (out.stem + '-voice'))
        spec['_voice'] = voice
        dur = max(dur, voice['total'] + 0.9)
    prepare(template, spec, dur, work, three)
    if snap:
        snapshots(work, snap, out.with_suffix('.snaps'))
        return
    events = list(spec['sfx']) if isinstance(spec.get('sfx'), list) else []
    if auto_sfx and spec.get('sfx') is not False:
        events = auto_sfx(spec, voice) + events
    if voice or events:
        silent = work.parent / (out.stem + '.silent.mp4')      # kept: `--remux` redoes captions and sound without a render
        if '--remux' not in args or not silent.exists():
            render(work, silent)
        sfx = make_sfx(events, dur, work.parent / (out.stem + '-sfx') / 'sfx.wav') if events else None
        run([voice_python(), KIT / 'narrate.py', 'mux', silent, vdir / 'voice.json' if voice else '-',
             vdir / 'vo.wav' if voice else '-', out] + ([sfx] if sfx else []))
    else:
        render(work, out)
    sh = out.with_suffix('.sheet.jpg')
    sheet(out, sh)
    print(f'done: {out}\nsheet: {sh}')


def main():
    a = sys.argv[1:]
    if len(a) >= 3 and a[0] == 'sheet':
        sheet(a[1], a[2], int(a[3]) if len(a) > 3 else 6)
        print('wrote', a[2])
    elif len(a) == 4 and a[0] == 'still':
        still(a[1], float(a[2]), a[3])
        print('wrote', a[3])
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
