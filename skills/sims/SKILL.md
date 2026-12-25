---
name: sims
description: Makes a 2004 life-sim game scene for a reel, in the style of The Sims. A house with the walls cut away seen from above, striped wallpaper, a slightly stiff game person with painted clothes and a floating crystal over the head, glossy blue need bars and a pop-up game message. The built-in scene is a Sim making toast, the toaster erupts, the crystal flips from green to red and the needs crash. Rendered with three.js, every texture drawn in code. Use when the user runs /sims or asks for a Sims-style, life-sim or 2000s PC game animation, or "my life as a Sims game".
---

# /sims

```
┌──────────────────────┐
│ ▟▀▀▀▀▀▀▀▀▀▙ lawn     │  the house with the walls cut away
│[▦ New skill: Cooking]│  the blue game message pops last
│ ║│║│║│║   ◆    ▐▌   │  a crystal: green, then red
│  ▲▲▲     \o/  (▲)   │  the toaster blows, he panics
│ ▲▟██▙▲    █          │  fire runs along the counter
│ [Hunger ▂▁▁]  / \    │  need bars crash, red - - float up
│ [Energy ▂▁▁] (___)   │  a glowing ring at his feet
└──────────────────────┘
```

## First use
This skill's folder is the "Base directory" Claude Code shows when it loads it.
```bash
SKILL_DIR="<base directory of this skill>"
KIT=$(python3 -c 'import os,sys;print(os.path.realpath(os.path.join(sys.argv[1],"..","..","kit")))' "$SKILL_DIR")
[ -s "$KIT/vendor/gsap.min.js" ] && [ -d "$KIT/node_modules/three" ] || bash "$KIT/setup.sh"
```
Needs ffmpeg and Node.

## Steps
1. **Pick the route.** Toast, or only new words? Use the built-in scene. Any other story ("my Sim works from home") needs a new scene, see below.
2. **Words.** The message is the punchline: a proud game line, then the sad truth ("New skill: Cooking" / "level 0"). No full stops.
3. **Spec.** Write `<name>.sims.json` (below).
4. **Build.** Run `python3 "$SKILL_DIR/build.py" <spec.json>`. It takes about 2 minutes (WebGL in headless Chrome). Add `--snap 1.9,2.6,3.4` for quick PNGs.
5. **Check** the sheet: all words, the Sim's face and the crystal sit inside the red frame (the blue boxes may touch its edge), and the crystal never hides behind the message.
6. **Hand over** the mp4 path.

## Spec
```json
{"lines": ["New skill: Cooking", "level 0"], "needs": ["Hunger", "Fun", "Comfort", "Energy"], "wallpaper": "teal", "shirt": "#6a5136"}
```
- **`lines`**: the game message. Line one up to about 19 characters, line two up to about 24.
- **`needs`**: the four bars. Keep each word to 8 characters.
- **`wallpaper`**: the kitchen: `teal`, `mustard`, `rose` or `sky`.
- **`shirt`**: the T-shirt, any hex colour.
- **`hold`** (optional): extra seconds at the end, and everything keeps moving. **`out`** (optional): the output path.

Timeline: bread in and lever down (0–1.0 s), the toaster smokes and rattles while he leans in and pokes it (1.3–2.3 s), it erupts (2.3 s), the crystal flips to red (2.4 s), the needs crash (2.4–3.0 s), the message pops (2.82 s), a burnt slice lands on his head (3.3 s). For a reel that shows about 2 seconds, start at 1.6 s.

## Make another scene
`template.html` has two marked parts. Copy it next to the spec, set `"template": "my-scene.html"`, keep everything under **STYLE KIT** and replace everything under **SCENE**. Metres everywhere: x goes right, y up, z towards the camera.

`p` is the group a prop goes into; `null` puts it straight in the world. `ry` turns it (radians). `t0` is always the second when something starts.

**Camera and time**

| Function | What it does |
|---|---|
| `gameCam({target: [x, y, z], az, pitch, zoom, shake})` | The game camera, angles in degrees. `zoom` is pixels per metre: 180 shows the house, 430 makes the Sim a third of the frame. |
| `track(t, [[time, value], ...])` | One smooth curve through keys. A value can be a number or an array. |
| `smooth(a, b, t)`, `pop(age)` | A soft 0 to 1 step, and a 0 to 1 with overshoot for things that pop in. |
| `onScreen(point)` | Where a 3D point lands on the picture, as `[x, y]` pixels. |

**House and garden**

| Function | What it does |
|---|---|
| `wall([x, z], [x, z], {h, paper, cut, holes})` | A papered wall with red trim and a black cut edge. `cut` = `[[metres along, height], ...]` from the first point to the second (full height is 2.35), `holes` = `[[x, y, w, h], ...]`. Papers: `teal`, `mustard`, `rose`, `sky`, `cream`, `moss`. |
| `floor(x0, x1, z0, z1, colour, kind)` | `tile`, `planks` or `carpet`, with lamp light and dark edges painted in. |
| `door(wall, x)` | A panelled door, x metres along a wall. |
| `windowFrame(wall, x, y, w, h)` | A window; give the wall the same numbers in `holes`. |
| `picture(wall, x, y, w, h, draw)` | A framed picture. `draw(g, w, h)` paints a 96 px canvas. |
| `roomLight(x, z, strength, reach)` | A warm ceiling lamp, one per room. |
| `lawn()`, `road(z)`, `path(x, z, w, d)` | Grass, a street with pavements, a stone path. |
| `hedge(x, z, length, ry)`, `tree(x, z, size)` | Bright hedges and a leafy tree. A hedge runs along x; `ry` = `Math.PI / 2` runs it along z. |

**Furniture and props**

| Function | What it does |
|---|---|
| `counter(p, length, x, z, ry, {back})` | Wooden cabinets, 0.9 m high, running along +x from that point with the doors facing +z. `back: true` adds doors behind. |
| `fridge`, `stove`, `sofa`, `bed` `(p, x, z, ry)` | Big furniture. `sofa` and `bed` also take a colour. |
| `table(p, x, z)`, `chair(p, x, z, ry)`, `lamp(p, x, z, height)` | Dining table, chair, floor lamp with a glow. |
| `plant(p, x, y, z, size)`, `bin(p, x, z, colour)`, `rug(x, z, w, d)` | Small things that fill a room. |
| `toaster(p, x, y, z, ry, size)` | `.set({lever, heat, char})`, each 0 to 1. Shake and stretch it through `.k`. |
| `bread(p, burnt)` | One slice. |
| `box`, `rbox`, `cyl` | Your own props: `box(p, w, h, d, material, x, y, z)`, `rbox(p, w, h, d, radius, material, x, y, z)`, `cyl(p, rTop, rBottom, h, material, x, y, z)`. |
| `matte`, `gloss`, `woodTex`, `paint`, `mottle`, `panel` | Flat and shiny materials, wood, a painted canvas, brush marks, a raised panel. |
| `blob(p, w, d, x, z, opacity)` | The soft dark patch under everything that stands on the floor. |

**People**

| Function | What it does |
|---|---|
| `makeSim({shirt, trim, jeans, skin, hair, shoes})` | A person, all colours as hex. |
| `.pose(P)`, `.face(name)` | Puts the body in a pose; the face is `calm`, `curious` or `panic`. |
| `.place([x, y, z], yaw)`, `.local([x, y, z])` | Stand him somewhere, then turn a place in the room into a hand target. |
| `.top()`, `.B.head` | The point over his head, and the bones if you want to attach something. |
| `STAND`, `mixPose(a, b, k)` | The resting pose, and a blend of two poses. |
| `crystal(p, size)` | `.set(point, t, mood, spin, scale)`. `mood` 0 is green, 1 is red. |
| `footRing()` | The glowing ring: `.set(x, z, mood, scale, opacity)`. |

**Effects**

| Function | What it does |
|---|---|
| `fire([{p, t0, s, tall, n, end}, ...])` | Flames at point `p`, `s` metres wide, `tall` times as high. Set the returned `.value = t` each frame. |
| `smoke([{p, t0, life, v, s, k, a}, ...])` | Puffs: speed `v`, size `s`, `k` 0 white to 1 black, opacity `a`. Set `.value = t` each frame. |
| `burst({p, t0, n, speed, color, size, life, hot})` | Thrown crumbs, or sparks with `hot: true`. `.set(t)` each frame. |
| `halo(size, colour, opacity)` | A soft glow to add to the scene. |

**Building your own things**

| Function | What it does |
|---|---|
| `group(p, x, y, z, ry)` | An empty holder: put parts in it, then move or turn it as one. |
| `add(p, geometry, material, x, y, z, {r: [rx, ry, rz], cast, recv})` | Any three.js shape, with shadows on. |
| `tube(nu, nv, (u, v) => [x, y, z], (u, v) => [u, v])` | A smooth skin for bodies, heads and limbs. `u` runs round it and `v` runs along it, both 0 to 1. `sect([[v, a, b], ...], v)` gives the widths between keys. |
| `paint(w, h, (g, w, h) => ...)` | A painted texture. Inside it: `fade` (linear gradient), `glow` (round gradient), `stroke(g, points, colour, width)`, `mottle`, `darkEdges`, and `tone(hex, brightness, alpha)` for a lighter or darker colour. |
| `rnd()`, `rr(a, b)` | Seeded random numbers. Only while building, never inside `renderAt`. |
| `hash2(i, j, seed)`, `vnoise` | Random numbers you may use inside `renderAt`: the same input gives the same value (a flickering lamp). |
| `lerp(a, b, k)`, `clamp(x, a, b)` | Blend and limit. |
| `el(className, html)`, `show(element, on)` | Your own interface piece over the picture. Move it with `style.transform` in `renderAt`, not with CSS animation. |
| `SPEC`, `CH`, `WT`, `BLACK` | The spec, the counter height (0.9), the wall thickness (0.12) and the black material of the cut edges. |

**Interface**

| Function | What it does |
|---|---|
| `needPanel(words)` | Four bars: `.set(index, 0..1, t)`. Low bars turn red and blink. |
| `minus(n)` | Floating red dashes: `.set(age, x, y)`. For a need that goes up, copy it and draw green plus signs. |
| `notice(lines, icon)` | The blue message box: `.set(age)`. |
| `bubble(icon)` | A speech bubble with a picture: `.set(age, x, y, t)`, where x, y is the tip of its tail. |
| `ICON` | The small pictures (`flame`, `toast`). Add your own SVG paths, 120 x 120, before you call `notice` or `bubble`. |

1. **Room.** Build the two back walls at full height, let the side wall step down towards the camera with `cut`, and leave only a 16 cm stub in front. Put a second room behind it, and grass outside.
2. **Pose.** A pose is `{...STAND, ...}` with a few changes. Hands and feet are points in metres in front of the Sim (+x his left, +y up, +z forward), and the elbows and knees follow. Turn him with `yaw`: 0 faces the camera side, `-Math.PI / 2` faces left.
3. **Action.** Write one small function per action, `(t) => pose`, and blend them with `mixPose`. Let him stand side-on to the thing he uses, so the camera sees his face and his hands.
4. **Night.** The kit lights a sunny day. For a night, set `scene.background` and `scene.fog.color` to a dark blue, turn the three lights `hemi`, `sun` and `fill` down and blue, and let one object in the room be the lamp (a `THREE.SpotLight` with a shadow plus a `halo`). Put the three light levels in one function of `k`, and you can switch the room on at the crash.
5. **An animal or another hero.** `makeSim` only makes people. Build another hero from `tube` bodies with painted textures, arms that reach for points, a `set(P)` pose and a `top()` for the crystal. Keep the crystal and the ring on whoever is the hero.
6. **A pile or an avalanche.** Give every object a start and an end place while building, and fly it between them with a thrown curve. Nothing is simulated, so any frame can be drawn on its own.
7. **Room for the panel.** The need panel covers x 70-566, y 1112-1474 and the message y 256-456. Keep the hero's face and hands between them and right of the middle, and the hero's feet or the pile may go behind the panel.
8. **Clock.** Put it all in `renderAt(t)`. It must depend on `t` only: no clocks, no counters, random numbers only while building.

## Taste
- One Sim, one silly disaster, one message. The joke is a normal day treated like a game.
- The cut-away walls, the crystal and the blue panel carry the style. Keep all three in frame.
- Stiff is good: bodies stay upright, arms do the acting, and the face swaps in one frame.
- Keep the painted, slightly blurry textures. Sharp photo textures or glossy modern light break the look.
- No game logos, no copied characters, interface art or music.
- Named after the look of The Sims; not affiliated with Electronic Arts or Maxis.

## Make it fit the idea, and give it a voice
- **Fit the scene to the idea.** The built-in scene is a starting point, not the answer. When the user's idea is not what the template shows, copy `"$SKILL_DIR/template.html"` next to the spec, change what is drawn and said (not just the words), and set `"template": "template.html"` in the spec. Do not hand over the stock scene with new labels on it.
- **Voice and captions, about a minute by default.** Add `"voice": ["Hook.", "One short sentence per beat.", ...]` to the spec: 18 to 22 sentences of about 2 to 3 seconds make roughly 60 seconds (use fewer only if the user asks for a shorter reel). The first sentence is a hook and the last one lands the point. Write it to be heard: short sentences, with a comma, colon or "..." where a speaker would pause. Never mark up words or cut a sentence into pieces (that makes the voice crack); the voice follows punctuation on its own, and a sentence can be `{"text": "...", "speed": 0.95, "pause": 0.6}` when it needs its own pace or a longer beat after it. `build.py` records them with the free voice, burns in black-box captions in the lower third and returns an mp4 with sound, as long as the voice. Run `bash "$KIT/setup.sh" --voice` once first (about 1 GB, on your computer, no API key). Pace the scene to the sentence with `"stretch": true` (slows the scene's own timeline up to 1.8x to fill the sentences it sits under) or `"warp": [[real s, scene s], ...]` (puts the scene's own moment at the second its sentence is spoken); both work in every skill. After the scene's own length the last frame holds, and a minute of a held frame is dull. So for a minute-long reel, copy the template and add scenes, camera moves or cuts every few seconds (see `/breakdown`'s template for a worked example), or keep the voice short. Optional: `"voice_name"` (default `am_michael`, a male voice; others: `am_fenrir`, `am_puck`, `af_heart`, `af_bella`) and `"voice_speed"` (default `1.0`).
- **Sound effects.** Add `"sfx": [{"t": 1.2, "name": "pop"}, {"t": 3.0, "name": "whoosh"}, ...]` to the spec (`t` in seconds). They are made in code by `kit/sfx.py`: `whoosh`, `swipe`, `pop`, `tick`, `click`, `impact`, `boom`, `riser`, `sparkle`, `chime`, `thud`, `blip` (`riser`, `impact` and `boom` land on `t`; the rest start at it). Put one on each visual beat: a `pop` when something appears, a `whoosh` on a camera move or cut, an `impact` on a hit, a `chime` on the payoff. Keep them sparse and quiet; the mix keeps them under the voice. They work with or without a voice. This skill already adds effects on its own scene's moments (and `/breakdown` and `/reel` add theirs); `"sfx": false` turns all of those off.
- **A whole minute, many looks.** For a full reel that cuts between several shots (of this skill or others) with transitions under one voiceover, use `/reel` (`kit/reel.py`): each shot's spec is exactly this skill's spec.
- 3D scenes render at about one second per frame, so a minute-long narrated reel can take 8 to 10 minutes. Say so before you start.
