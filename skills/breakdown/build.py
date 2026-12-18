#!/usr/bin/env python3
"""/breakdown: spec.json -> a 3D phone that comes apart layer by layer, every part labelled (1080x1920, 4.2 s).

    python3 build.py <spec.json> [--snap 1.0,3.6]
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'kit'))
import anim  # noqa: E402

DEFAULTS = {
    'title': 'Phone', 'subtitle': 'Exploded view',
    'labels': [['Cover glass', 'toughened · 0.6 mm'], ['OLED display', '6.3 in · 120 Hz'], ['Titanium frame', 'grade 5 · 7.8 mm'],
               ['Logic board', '3 nm chip · 8 GB'], ['Battery', '3,582 mAh'], ['Back glass', 'matte · magnet ring']],
    'time': '9:41', 'date': 'Saturday 1 November', 'accent': '#F08A5D', 'sensor': False, 'cues': None,
}


def check(spec):
    lb = spec['labels']
    n = 7 if spec.get('sensor') else 6
    if not isinstance(lb, list) or len(lb) != n or not all(isinstance(x, list) and 1 <= len(x) <= 2 for x in lb):
        sys.exit(f'spec: "labels" needs {n} entries, top layer first, each ["Name", "short note"] (use ["", ""] to hide one)')
    if not re.fullmatch(r'#[0-9a-fA-F]{6}', spec['accent']):
        sys.exit('spec: "accent" must be a hex colour like "#F08A5D"')
    for name, *note in lb:
        if len(name) > 16 or (note and len(note[0]) > 22):
            print(f'note: "{name}" is long for the label column (names ~16, notes ~22 characters)')


def auto_sfx(spec, voice):
    """effects on the beats the template draws: a riser into the flash, a hit as it comes apart, a whoosh at each new
    section, a tick as its label lands, a sparkle when the phone closes up (same timings as template.html)"""
    n = 7 if spec.get('sensor') else 6
    labels = [i for i, lb in enumerate(spec['labels']) if lb and lb[0]][:n]
    if not voice:
        return [{'t': .45, 'name': 'impact', 'gain': -3}] + [{'t': 1.05 + i * .13 + .15, 'name': 'tick', 'gain': -4} for i in range(len(labels))]
    L, lines = len(labels), voice['lines']
    off = 1 if len(lines) > L else 0
    cues = spec.get('cues') or [i + off for i in range(L)] + ([L + off] if len(lines) > L + off else [])
    t_ex = .7
    ev = [{'t': t_ex, 'name': 'riser', 'gain': -6}, {'t': t_ex, 'name': 'impact', 'gain': -3}]
    for i, c in enumerate(cues):
        ct = lines[min(c, len(lines) - 1)]['start'] - .25
        if i < L:
            ev += [{'t': max(ct, t_ex + .3), 'name': 'whoosh', 'gain': -5}, {'t': max(ct, t_ex + .25) + .3, 'name': 'tick', 'gain': -3}]
        else:
            ev += [{'t': ct + .3, 'name': 'whoosh', 'gain': -4}, {'t': ct + 1.6, 'name': 'sparkle', 'gain': -4}]
    return ev


if __name__ == '__main__':
    anim.build(HERE / 'template.html', DEFAULTS, duration=lambda s: 4.2, three=True, check=check, auto_sfx=auto_sfx)
