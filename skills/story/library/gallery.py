#!/usr/bin/env python3
"""Builds the two catalog specs (every character preset, every item) as story specs, with a name tag under each one.
    python3 skills/story/library/gallery.py <outdir>      then:   python3 skills/story/build.py <outdir>/gallery_chars.json --snap 1,3,5,...
The contact sheets in this folder (characters.png, items.png) are made from those snapshots."""
import json, re, sys
from pathlib import Path
H = Path(__file__).resolve().parent
out = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp'); out.mkdir(parents=True, exist_ok=True)
items = re.findall(r"^D\('(\w+)', '(\w+)'", (H / 'items.js').read_text(), re.M)
chars = re.findall(r"^P\('(\w+)'", (H / 'chars.js').read_text(), re.M)
base = {"title": "gallery", "mood": "warm", "res": 0.5, "dof": 0, "vignette": 0.0, "grain": 0.0, "godrays": 0, "clouds": 0}

def shots_for(names, cols, rows, dx, dz, cam, kind):
    per = cols * rows; shots = []
    for s in range(0, len(names), per):
        grp = names[s:s + per]; ch, its, tags = [], [], []
        for j, n in enumerate(grp):
            r, c = (rows - 1, cols - 1) if n[1] == 'cash_pallet' and len(grp) < per - cols else divmod(j, cols)   # the big pallet stands in the empty corner, hiding nothing
            x = (c - (cols - 1) / 2) * dx; z = (r - (rows - 1) / 2) * dz
            name = n if kind == 'chars' else n[1]
            if kind == 'chars': ch.append({"who": n, "at": [x, z], "rot": 0, "pose": "stand", "face": "smile"})
            else: its.append({"type": n[1], "pos": [x, 0, z]})
            tags.append({"text": name.replace('_', ' '), "at": [x, 0.12, z + (0.55 if kind == 'chars' else 0.4)], "w": dx * 0.82, "size": 52})
        sh = {"set": "void", "era": "past", "time": "2:00 PM", "dur": 2.0, "hud": False, "cam": cam, "tags": tags, "crowd": 0}
        if ch: sh["chars"] = ch
        if its: sh["items"] = its
        shots.append(sh)
    return shots

cam_c = {"from": [0, 14.5, 12.5], "to": [0, 14.5, 12.5], "look": [0, 0.4, 0.3], "lookTo": [0, 0.4, 0.3], "fov": 36}
cam_i = {"from": [0, 11.5, 8.5], "to": [0, 11.5, 8.5], "look": [0, 0.3, 0.3], "lookTo": [0, 0.3, 0.3], "fov": 32}
json.dump({**base, "cast": {n: {"preset": n} for n in chars}, "shots": shots_for(chars, 3, 4, 1.5, 2.9, cam_c, 'chars'), "out": "gallery_chars.mp4"}, open(out / 'gallery_chars.json', 'w'))
json.dump({**base, "cast": {}, "shots": shots_for(items, 4, 5, 1.0, 1.35, cam_i, 'items'), "out": "gallery_items.mp4"}, open(out / 'gallery_items.json', 'w'))
print(len(chars), 'characters,', len(items), 'items')
