#!/usr/bin/env python3
"""Sound effects for reels, made in code (no sample files, nothing to license). Run with kit/.venv/bin/python.

    sfx.py render <events.json> <total seconds> <out.wav>     events: [{"t": 3.2, "name": "whoosh", "gain": -3}, ...]
    sfx.py list                                               the names
    sfx.py demo <out.wav>                                     every effect once, one second apart

Names (t is when the effect starts, except riser, impact and boom, which END ON t so they land on the beat):
  whoosh   a fast swoosh for a cut or a camera move       swipe    a shorter, higher whoosh
  pop      a soft bubble pop (something appears)           tick     a small click (a label, a number)
  click    a dry UI click                                  impact   a deep hit with a short rumble
  boom     a big low hit with a tail                       riser    a rising sweep that builds to t
  sparkle  a few high glints (something clever, a reveal)  chime    three rising soft notes (done, success)
  thud     a soft low knock                                 blip     two quick rising beeps (a game or UI sound)
"gain" is dB relative to the effect's own level (default 0). The mix keeps every effect well under the voice.
"""
import json
import sys

import numpy as np

SR = 48000
RNG = np.random.default_rng(7)


def t_axis(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=.01, d=None, curve=3.0):
    """fast attack, exponential-ish decay over the rest"""
    x = np.arange(n) / SR
    d = d or n / SR
    e = np.exp(-curve * x / d)
    k = max(1, int(a * SR))
    e[:k] *= np.linspace(0, 1, k)
    return e


def lowpass_sweep(x, f0, f1):
    """one-pole low-pass whose cutoff glides f0 -> f1 (a swoosh is noise whose brightness moves)"""
    n = len(x)
    fc = np.geomspace(f0, f1, n)
    a = 1 - np.exp(-2 * np.pi * fc / SR)
    y = np.empty(n)
    s = 0.0
    for i in range(n):
        s += a[i] * (x[i] - s)
        y[i] = s
    return y


def norm(x, peak):
    m = np.max(np.abs(x)) or 1
    return (x / m * peak).astype(np.float32)


def whoosh(d=.55, f0=250, f1=5200):
    n = int(d * SR)
    x = lowpass_sweep(RNG.standard_normal(n), f0, f1)
    x -= lowpass_sweep(x, 40, 40)                                   # take the rumble out
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2.2
    return norm(x * e, .55)


def swipe():
    return whoosh(.3, 700, 7500)


def pop():
    x = t_axis(.14)
    f = 700 * np.exp(-x * 14) + 180
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), .002, .06, 5)
    return norm(y, .6)


def tick():
    x = t_axis(.05)
    y = np.sin(2 * np.pi * 2200 * x) * env(len(x), .0008, .018, 6)
    y += .3 * np.sin(2 * np.pi * 4400 * x) * env(len(x), .0008, .008, 6)
    return norm(y, .4)


def click():
    n = int(.03 * SR)
    y = lowpass_sweep(RNG.standard_normal(n), 6000, 6000) * env(n, .0004, .01, 6)
    y -= lowpass_sweep(y, 900, 900)
    return norm(y, .4)


def impact(d=.9, f=70):
    x = t_axis(d)
    body = np.sin(2 * np.pi * np.cumsum(f * np.exp(-x * 5) + 38) / SR) * env(len(x), .002, d * .6, 4.5)
    n = int(.25 * SR)
    crack = lowpass_sweep(RNG.standard_normal(n), 3500, 300) * env(n, .0005, .08, 5)
    body[:n] += .5 * crack
    return norm(body, .9)


def boom():
    y = impact(1.8, 52)
    tail = lowpass_sweep(RNG.standard_normal(len(y)), 400, 90) * env(len(y), .05, 1.4, 3)
    return norm(y + .35 * tail, .9)


def thud():
    x = t_axis(.3)
    return norm(np.sin(2 * np.pi * np.cumsum(120 * np.exp(-x * 12) + 55) / SR) * env(len(x), .002, .12, 5), .6)


def riser(d=1.2):
    n = int(d * SR)
    x = t_axis(d)
    noise = lowpass_sweep(RNG.standard_normal(n), 300, 7000)
    tone = np.sin(2 * np.pi * np.cumsum(180 * np.exp(x / d * 2.2)) / SR)
    e = (x / d) ** 2.2
    return norm((noise * .7 + tone * .5) * e, .5)


def sparkle():
    out = np.zeros(int(1.0 * SR))
    for i, f in enumerate([2637, 3136, 3951, 4699, 3520]):
        st = int((i * .07 + RNG.uniform(0, .02)) * SR)
        x = t_axis(.35)
        p = np.sin(2 * np.pi * f * x) * env(len(x), .001, .22, 5) * (1 - i * .1)
        out[st:st + len(p)] += p[: len(out) - st]
    return norm(out, .35)


def pluck(f, d=.55):
    x = t_axis(d)
    y = (np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * 2 * f * x) + .15 * np.sin(2 * np.pi * 3 * f * x)) * env(len(x), .004, d * .8, 4.5)
    return y


def chime():
    out = np.zeros(int(1.4 * SR))
    for i, f in enumerate([523.25, 659.25, 783.99]):
        st = int(i * .11 * SR)
        p = pluck(f, .9)
        out[st:st + len(p)] += p
    return norm(out, .45)


def blip():
    out = np.zeros(int(.3 * SR))
    for i, f in enumerate([880, 1320]):
        x = t_axis(.09)
        p = np.sign(np.sin(2 * np.pi * f * x)) * .4 * env(len(x), .001, .06, 5)      # a square wave beep
        st = int(i * .1 * SR)
        out[st:st + len(p)] += p
    return norm(out, .35)


EFFECTS = {'whoosh': whoosh, 'swipe': swipe, 'pop': pop, 'tick': tick, 'click': click, 'impact': impact, 'boom': boom,
           'riser': riser, 'sparkle': sparkle, 'chime': chime, 'thud': thud, 'blip': blip}
ENDS_ON_T = {'riser', 'impact', 'boom'}          # these land on the beat: they are placed so they END (or hit) at t


def render(events, total, out):
    import soundfile as sf
    n = int(total * SR)
    mix = np.zeros(n, dtype=np.float32)
    cache = {}
    for ev in events:
        name = ev['name']
        if name not in EFFECTS:
            sys.exit(f'sfx: unknown effect "{name}" (try: {", ".join(EFFECTS)})')
        if name not in cache:
            cache[name] = EFFECTS[name]()
        x = cache[name] * 10 ** (float(ev.get('gain', 0)) / 20)
        t = float(ev['t'])
        if name == 'riser':
            st = int((t - len(x) / SR) * SR)          # builds up TO the beat
        else:
            st = int(t * SR)
        a, b = max(0, st), min(n, st + len(x))
        if b > a:
            mix[a:b] += x[a - st: b - st]
    peak = np.max(np.abs(mix))
    if peak > .95:
        mix *= .95 / peak
    sf.write(out, mix, SR)
    print(f'wrote {out} ({len(events)} effects)')


def main():
    a = sys.argv[1:]
    if a[:1] == ['list']:
        print(', '.join(EFFECTS))
    elif len(a) == 4 and a[0] == 'render':
        render(json.load(open(a[1])), float(a[2]), a[3])
    elif len(a) == 2 and a[0] == 'demo':
        render([{'t': 1 + i * 1.3 if n not in ENDS_ON_T else 1.6 + i * 1.3, 'name': n} for i, n in enumerate(EFFECTS)], 2 + 1.3 * len(EFFECTS), a[1])
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
