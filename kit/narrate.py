#!/usr/bin/env python3
"""Voiceover and captions for any skill's reel. Run with kit/.venv/bin/python (bash kit/setup.sh --voice makes it).

    narrate.py synth <lines.json> <outdir> [voice] [speed]
        lines.json is a list of sentences. Writes <outdir>/vo.wav and <outdir>/voice.json:
        {"total": s, "lines": [{"text", "start", "dur"}], "words": [{"w", "s", "e"}]}
    narrate.py mux <silent.mp4> <voice.json> <vo.wav> <out.mp4>
        burns black-box captions (a few words at a time, in the lower third, clear of Instagram's UI)
        and adds the voiceover.

Delivery. Each entry of "voice" is a sentence or an object {"text", "speed", "voice", "pause"}. In the text:
    *word*   stress it: said slower and a little louder, with a breath around it
    |        a short pause (0.35 s);   ...  a long one (0.6 s)
    : ; —    pause where they stand (0.3 s)
Without markup the pace still moves: questions are a touch slower and get a longer beat after, the hook is brisker,
the last line lands slower. Pauses follow the punctuation, and a pause is kept after a sentence so each one can land.

anim.build calls both for you when a spec has a "voice" list, so you rarely run this by hand.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

KIT = os.path.dirname(os.path.realpath(__file__))
LIFT_ST = 2.5      # semitones a stressed word is raised
GAP = 0.14          # seconds of air between sentences
LEAD = 0.45         # silence before the first word, so the picture starts first
TAIL = 0.9          # picture left running after the last word


PAUSE = {'|': .35, '…': .6, '—': .3, ':': .3, ';': .3}
SENT_GAP = {'.': .28, '?': .48, '!': .34}


def parse(text):
    """-> [(segment text, stressed, pause after)]; markup in the module docstring"""
    text = text.replace('...', '…')
    parts = [p for p in re.split(r'(\*[^*]+\*|\||…|—|:|;)', text) if p and p.strip()]
    segs = []
    for p in parts:
        p = p.strip()
        if p.startswith('*') and p.endswith('*') and len(p) > 2:
            segs.append([p[1:-1], True, .07])
        elif p in PAUSE:
            if segs:
                segs[-1][2] = max(segs[-1][2], PAUSE[p])
                if p in (':', ';') and not segs[-1][0].endswith((':', ';')):
                    segs[-1][0] += p
        else:
            segs.append([p, False, 0.0])
    for k in range(len(segs) - 1):                      # a breath before a stressed word
        if segs[k + 1][1]:
            segs[k][2] = max(segs[k][2], .09)
    return segs


def plain(text):
    t = text.replace('*', '').replace('|', ' ').replace('...', ' ').replace('…', ' ').replace('—', ' ')
    return re.sub(r'\s+', ' ', t).strip()


def synth(lines, outdir, voice='am_michael', speed=1.04):
    import numpy as np
    import soundfile as sf
    import espeakng_loader
    from kokoro_onnx import EspeakConfig, Kokoro

    data = espeakng_loader.get_data_path()
    if len(data) > 100:          # espeak-ng fails on a long data path: use a copy at a short one
        short = os.path.join(tempfile.gettempdir(), 'kokoro-espeak-ng-data')
        if not os.path.exists(os.path.join(short, 'phontab')):
            shutil.rmtree(short, ignore_errors=True)
            shutil.copytree(data, short)
        data = short
    models = os.path.join(KIT, 'models')
    if not os.path.exists(os.path.join(models, 'kokoro-v1.0.onnx')):
        sys.exit(f'the voice model is missing: run  bash "{KIT}/setup.sh" --voice')
    k = Kokoro(os.path.join(models, 'kokoro-v1.0.onnx'), os.path.join(models, 'voices-v1.0.bin'),
               espeak_config=EspeakConfig(lib_path=espeakng_loader.get_library_path(), data_path=data))
    os.makedirs(outdir, exist_ok=True)

    def trim(x):
        idx = np.where(np.abs(x) > 0.01)[0]
        return x[max(0, idx[0] - int(.02 * sr)): idx[-1] + int(.05 * sr)] if len(idx) else x

    sr = 24000
    out, meta, t = [], [], LEAD
    out.append(np.zeros(int(LEAD * sr), dtype=np.float32))
    n = len(lines)
    for li, item in enumerate(lines):
        o = item if isinstance(item, dict) else {'text': item}
        text = o['text']
        end = text.rstrip('*" )').rstrip()[-1:] or '.'
        sp = float(o.get('speed', 0)) or speed
        if 'speed' not in o:                                    # let the pace follow the sentence
            if end == '?':
                sp *= .95
            elif li == 0:
                sp *= 1.03
            elif li == n - 1:
                sp *= .93
        v = o.get('voice', voice)
        start = t
        segs = parse(text)
        for si, (seg, stressed, pause) in enumerate(segs):
            if stressed:                    # slower, louder and a few semitones up: resampled playback raises the pitch
                from math import gcd
                from scipy.signal import resample_poly
                r = 2 ** (LIFT_ST / 12)
                x, sr = k.create(seg, voice=v, speed=sp * .9 / r, lang='en-us')
                num = int(round(r * 100)); g = gcd(num, 100)
                x = resample_poly(trim(x), 100 // g, num // g).astype(np.float32)
                x = np.clip(x * 1.2, -1, 1)
            else:
                x, sr = k.create(seg, voice=v, speed=sp, lang='en-us')
                x = trim(x)
            last = si == len(segs) - 1
            gap = 0.0 if last else pause
            out += [x, np.zeros(int(gap * sr), dtype=x.dtype)]
            t += len(x) / sr + gap
        meta.append({'text': plain(text), 'start': round(start, 3), 'dur': round(t - start, 3)})
        if li < n - 1:                                          # the breath between sentences
            gap = float(o['pause']) if 'pause' in o else SENT_GAP.get(end, .28) + (.12 if li == 0 else 0)
            out.append(np.zeros(int(gap * sr), dtype=np.float32))
            t += gap
    vo = np.concatenate(out)
    wav = os.path.join(outdir, 'vo.wav')
    sf.write(wav, vo, sr)
    words = proportional_words(meta)
    try:                                       # true word timings from the audio, when Parakeet is installed
        sys.path.insert(0, KIT)
        import words as wt
        heard = wt.timings(wav, ' '.join(l['text'] for l in meta))
        if len(heard) == len(words):
            words = heard
    except (SystemExit, Exception) as e:       # noqa: B014 - the fallback is good enough for captions
        print(f'note: word timings by length ({type(e).__name__})')
    total = round(len(vo) / sr, 3)
    json.dump({'total': total, 'lines': meta, 'words': words}, open(os.path.join(outdir, 'voice.json'), 'w'), indent=1)
    print(f'voice {voice}: {total:.1f} s, {len(meta)} lines')


def proportional_words(meta):
    out = []
    for m in meta:
        ws = m['text'].split()
        w = [max(2, len(re.sub(r'\W', '', x))) + 2 for x in ws]
        t = m['start']
        for x, wi in zip(ws, w):
            d = m['dur'] * wi / sum(w)
            out.append({'w': x, 's': round(t, 3), 'e': round(t + d, 3)})
            t += d
    return out


# ------------------------------------------------------------------ captions
def chunks(words, max_words=3, max_chars=22):
    """short caption groups that break at punctuation and never run across a sentence"""
    groups, cur = [], []
    for w in words:
        cur.append(w)
        text = ' '.join(x['w'] for x in cur)
        if w['w'].endswith(('.', '?', '!', ',', ';', ':')) or len(cur) >= max_words or len(text) >= max_chars:
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    return groups


def ass_time(t):
    h, rem = divmod(max(0, t), 3600)
    m, s = divmod(rem, 60)
    return f'{int(h)}:{int(m):02d}:{s:05.2f}'


def write_ass(voice, path, w=1080, h=1920):
    """black box, white bold text, centred in the lower third (like the reference reels: low, clear of the labels)"""
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {w}
PlayResY: {h}
WrapStyle: 2

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Cap,Inter,64,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,3,16,0,2,90,90,330,1

[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""
    lines = [head]
    groups = chunks(voice['words'])
    for i, g in enumerate(groups):
        start = g[0]['s']
        end = groups[i + 1][0]['s'] if i + 1 < len(groups) else g[-1]['e'] + .3
        end = min(end, g[-1]['e'] + .6)
        lines.append(f"Dialogue: 0,{ass_time(start)},{ass_time(end)},Cap,,0,0,0,,{' '.join(x['w'] for x in g)}\n")
    open(path, 'w', encoding='utf-8').write(''.join(lines))


def find_fonts_dir():
    """libass reads ttf/otf, not the woff2 files in kit/fonts, so use an installed Inter, else a common bold sans"""
    for d in ('/usr/share/fonts', '/Library/Fonts', '/System/Library/Fonts', os.path.expanduser('~/Library/Fonts'),
              os.path.expanduser('~/.fonts'), os.path.expanduser('~/.local/share/fonts')):
        if os.path.isdir(d):
            return d
    return None


def mux(video, voice_json, wav, out):
    voice = json.load(open(voice_json))
    work = tempfile.mkdtemp(prefix='narrate-')
    ass = os.path.join(work, 'cap.ass')
    write_ass(voice, ass)
    style = ''
    fd = find_fonts_dir()
    if fd:
        style += f":fontsdir='{fd}'"
    esc = ass.replace('\\', '/').replace(':', '\\:')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', wav,
                    '-vf', f"subtitles='{esc}'{style}", '-map', '0:v', '-map', '1:a',
                    '-af', 'highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=90,equalizer=f=3200:t=q:w=1:g=2,loudnorm=I=-16:TP=-1.5:LRA=11,apad', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16',
                    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out],
                   check=True)
    shutil.rmtree(work, ignore_errors=True)
    print(f'wrote {out}')


def main():
    a = sys.argv[1:]
    if len(a) >= 3 and a[0] == 'synth':
        synth(json.load(open(a[1])), a[2], a[3] if len(a) > 3 else 'am_michael', float(a[4]) if len(a) > 4 else 1.04)
    elif len(a) == 5 and a[0] == 'mux':
        mux(a[1], a[2], a[3], a[4])
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
