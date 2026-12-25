#!/usr/bin/env python3
"""Shared helpers for the animation skills. Standard library only (plus ffmpeg and npx on the PATH).

A builder fills a skill's template.html with its spec and renders it with HyperFrames:
    anim.build(template, defaults, duration=lambda spec: 4.0, three=False)

Add  "voice": ["Sentence one.", "Sentence two."]  to any spec for a narrated reel: the free voice reads it, captions
are burned in (black box, lower third) and the video runs as long as the voice. A template that wants its scenes
paced to the voice reads SPEC._voice.lines[i].start / .dur (seconds); the others simply hold their last frame.

Pacing: "stretch": true slows a scene's own timeline to fill a longer shot (up to 1.8x, the rest holds the last frame);
"warp": [[real s, scene s], ...] places the scene's moments exactly (piecewise linear), e.g. [[0, 0], [2.5, 1.2], [6, 4.4]]
lands the scene's moment at 1.2 s when the sentence about it is spoken at 2.5 s. Works in every skill (kit/anim.py injects it).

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
    unknown = sorted(set(spec) - set(defaults) - {'out', 'hold', 'template', 'duration', 'voice', 'voice_name', 'voice_speed', 'sfx', 'stretch', 'warp'})
    if unknown:
        print(f'note: ignoring unknown spec fields: {", ".join(unknown)}')
    return spec


WARP_JS = """<script>
window.__WARP = %s;
window.__W = function (t) { var p = window.__WARP; if (!p || !p.length) return t;
  if (t <= p[0][0]) return p[0][1]; for (var i = 0; i < p.length - 1; i++) if (t < p[i + 1][0]) return p[i][1] + (p[i + 1][1] - p[i][1]) * (t - p[i][0]) / (p[i + 1][0] - p[i][0]);
  return p[p.length - 1][1]; };
</script>
"""
GSAP_PROXY = """(function () {
  var proxy = gsap.timeline({ paused: true }); proxy.set({}, {}, __DURATION__);
  var sync = function () { tl.time(window.__W(proxy.time()), false); };
  ['time', 'seek', 'totalTime', 'progress'].forEach(function (m) { var o = proxy[m].bind(proxy);
    proxy[m] = function () { var r = o.apply(null, arguments); if (arguments.length) sync(); return r; }; });
  proxy.eventCallback('onUpdate', sync); window.__timelines["main"] = proxy; })();"""


def apply_warp(html, warp):
    """scenes are driven by renderAt(t) (3D and canvas skills) or by one GSAP timeline: route both through window.__W"""
    n = 0
    for a, b in [("renderAt(e.detail.time)", "renderAt(window.__W(e.detail.time))"),
                 ("renderAt(window.__hfThreeTime || 0)", "renderAt(window.__W(window.__hfThreeTime || 0))"),
                 ('window.__timelines["main"] = tl;', GSAP_PROXY)]:
        if a in html:
            html = html.replace(a, b)
            n += 1
    if not n:
        print('note: this template has no seek hook the warp knows; "stretch"/"warp" ignored')
        return html
    return html.replace('</head>', WARP_JS % json.dumps(warp) + '</head>', 1)


def prepare(template, spec, dur, work, three=False):
    """writes the render folder: index.html with the spec filled in, fonts, GSAP and (if needed) three.js"""
    if work.exists():
        shutil.rmtree(work)
    work.mkdir(parents=True)
    html = Path(template).read_text(encoding='utf-8')
    if spec.get('_warp'):
        html = apply_warp(html, spec['_warp'])
    if '__timelines' not in html and 'data-no-timeline' not in html:      # seek-driven scene: tell HyperFrames not to wait 45 s for a timeline
        html = html.replace('data-composition-id="main"', 'data-composition-id="main" data-no-timeline', 1)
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
        if 'postprocessing/' in html:                          # bloom and friends, with the files they import
            for rel in ['postprocessing/EffectComposer.js', 'postprocessing/Pass.js', 'postprocessing/RenderPass.js', 'postprocessing/ShaderPass.js',
                        'postprocessing/MaskPass.js', 'postprocessing/UnrealBloomPass.js', 'postprocessing/OutputPass.js', 'shaders/CopyShader.js',
                        'shaders/LuminosityHighPassShader.js', 'shaders/OutputShader.js', 'postprocessing/GTAOPass.js', 'shaders/GTAOShader.js',
                        'shaders/PoissonDenoiseShader.js', 'math/SimplexNoise.js', 'objects/Reflector.js']:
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
    gpu = os.environ.get('HF_BROWSER_GPU')                 # 1 = use the graphics card, 0 = software; default: on for Windows and Mac
    use_gpu = (gpu != '0') if gpu is not None else sys.platform in ('win32', 'darwin')
    r = hyperframes('render', work, '-o', out, '--fps', FPS, '-q', 'high', *(['--browser-gpu'] if use_gpu else []))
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


def unwarp(warp, t):
    """scene time -> shot time, through the pacing warp"""
    if not warp:
        return t
    for (r0, s0), (r1, s1) in zip(warp, warp[1:]):
        if s0 <= t <= s1 and s1 > s0:
            return r0 + (r1 - r0) * (t - s0) / (s1 - s0)
    return warp[-1][0] + (t - warp[-1][1]) if t > warp[-1][1] else warp[0][0]


def make_sfx(events, total, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    (path.parent / 'sfx.json').write_text(json.dumps(events), encoding='utf-8')
    run([voice_python(), KIT / 'sfx.py', 'render', path.parent / 'sfx.json', f'{total:.3f}', path], stdout=subprocess.DEVNULL)
    return path


def deliver(video):
    """copy the finished video into the user's delivery folder (env VIDEO_DEST, or the path in kit/.deliver), one file per video:
    anything already there with the same name is removed first, so a second attempt replaces the first."""
    if os.environ.get('NO_OUTRO'):                        # a reel's inner shot, not a finished video
        return
    dest = os.environ.get('VIDEO_DEST')
    f = KIT / '.deliver'
    if not dest and f.exists():
        dest = f.read_text(encoding='utf-8').strip()
    if not dest:
        return
    video, dest = Path(video), Path(dest)
    dest.mkdir(parents=True, exist_ok=True)
    for old in dest.iterdir():
        if old.is_file() and old.stem.lower() == video.stem.lower() and old.suffix.lower() in ('.mp4', '.mov', '.webm'):
            old.unlink()
    shutil.copy2(video, dest / video.name)
    print(f'delivered: {dest / video.name}')


def add_outro(video, spec=None):
    """lay the channel name, as plain words (kit/brand/channel.png), over the last 2.8 s of a finished video; audio is copied untouched.
    Off with "outro": false in the spec, or NO_OUTRO=1 (the reel builder sets it for its shots and adds the tag once at the end)."""
    if os.environ.get('NO_OUTRO') or (spec or {}).get('outro') is False:
        return
    png = KIT / 'brand' / 'channel.png'
    if not png.exists():
        return
    video = Path(video)
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(video)]))
    t0 = max(0.0, d - 2.8)
    tmp = video.with_name(video.stem + '.outro.mp4')
    fc = (f'[1:v]format=rgba,fade=t=in:st={t0:.2f}:d=0.5:alpha=1[tag];'
          f'[0:v][tag]overlay=x=(W-w)/2:y=1340:enable=gte(t\\,{t0:.2f}),format=yuv420p[v]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(video), '-loop', '1', '-i', str(png), '-filter_complex', fc,
                    '-map', '[v]', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-c:a', 'copy',
                    '-shortest', '-movflags', '+faststart', str(tmp)], check=True)
    tmp.replace(video)


def build(template, defaults, duration=lambda spec: 4.0, three=False, check=None, auto_sfx=None, beats=None):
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
    natural = duration(spec) + float(spec.get('hold', 0))
    if isinstance(spec.get('warp'), list) and spec['warp']:
        spec['_warp'] = spec['warp']
    elif spec.get('stretch') and dur > natural + .6:
        k = min(1.8, (dur - .3) / natural)
        spec['_warp'] = [[0, 0], [round(natural * k, 3), round(natural, 3)]]
    vdir = voice = None
    if spec.get('voice'):
        vdir, voice = make_voice(spec, spec_path.parent / '.work' / (out.stem + '-voice'))
        spec['_voice'] = voice
        dur = max(dur, voice['total'] + 0.9)
    prepare(template, spec, dur, work, three)
    if snap:
        snapshots(work, snap, out.with_suffix('.snaps'))
        return
    if '--frames' in args:                        # frames of a 3D story at given times (or "mid": the middle of every shot), several at once: --frames 1.5,4
        v = args[args.index('--frames') + 1]
        ts = v
        if v == 'mid':
            t, ts = 0.0, []
            for x in spec['shots']:
                ts.append(f"{t + float(x['dur']) * .55:.2f}")
                t += float(x['dur'])
            ts = ','.join(ts)
        fd = out.with_suffix('.frames')
        if fd.exists():
            shutil.rmtree(fd)
        sys.exit(subprocess.run(['node', str(KIT / 'snap_story.js'), str(work), str(fd), ts]).returncode)
    if '--check' in args:                         # solidity check: camera, bodies and furniture must not pass through each other
        r = subprocess.run(['node', str(KIT / 'check_story.js'), str(work)], text=True)
        sys.exit(r.returncode)
    events = list(spec['sfx']) if isinstance(spec.get('sfx'), list) else []
    if auto_sfx and spec.get('sfx') is not False:
        events = auto_sfx(spec, voice) + events
    if beats and spec.get('sfx') is not False:                 # effects on the scene's own beats, wherever the pacing puts them
        events = [{**e, 't': unwarp(spec.get('_warp'), e['t'])} for e in beats(spec)] + events
    if voice or events:
        silent = work.parent / (out.stem + '.silent.mp4')      # kept: `--remux` redoes captions and sound without a render
        if '--remux' not in args or not silent.exists():
            render(work, silent)
        sfx = make_sfx(events, dur, work.parent / (out.stem + '-sfx') / 'sfx.wav') if events else None
        run([voice_python(), KIT / 'narrate.py', 'mux', silent, vdir / 'voice.json' if voice else '-',
             vdir / 'vo.wav' if voice else '-', out] + ([sfx] if sfx else []))
    else:
        render(work, out)
    add_outro(out, spec)
    deliver(out)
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
