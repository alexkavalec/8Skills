---
name: low-poly
description: Makes a PS1/N64-era low-poly 3D animation for a reel, in the style of "low poly shorts". Chunky low-resolution pixels, wobbly vertices, dithering, flat warm lighting and small yellow captions with a thin black outline. The built-in scene is a train platform: a dog sits and waits, a train brakes in and pulls away, and he is still there in the snow. Use when the user runs /low-poly or asks for a low-poly, PS1-style, retro 3D or "low poly shorts" animation.
---

# /low-poly

```
┌──────────────────────┐
│  [ SHIBUYA ]         │  pixel-font station sign (your names)
│  <EBISU  HARAJUKU>   │
│        ▟▙            │  a cream low-poly dog, sitting
│ ▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬   │  yellow tactile strip
│  for almost 10 years │  small yellow caption, thin black outline
│ ═╪══╪══╪══╪══╪══╪═   │  the train passes here; snow after it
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
1. **Words.** Two captions: the setup while the dog waits, and the turn when the train has gone ("he waited every day" / "for almost 10 years"). Lowercase, no full stops, like the channel's captions. Check the facts of the story.
2. **Spec.** Write `<name>.lowpoly.json` (below).
3. **Build.** Run `python3 "$SKILL_DIR/build.py" <spec.json>`. It takes about 1.5 minutes (WebGL in headless Chrome). Add `--snap 3.0` for a quick PNG.
4. **Check** the sheet: the dog and the captions sit inside the red frame.
5. **Hand over** the mp4 path.

## Spec
```json
{"lines": ["he waited every day", "for almost 10 years"], "sign": "SHIBUYA", "prev": "EBISU", "next": "HARAJUKU", "snow": true}
```
- **`lines`**: line one shows from 0.3 s, line two from 2.6 s, just before the train clears.
- **`sign`**, **`prev`**, **`next`**: the station sign and the stations either side. A tiny pixel font, so letters, digits, spaces, dots and dashes only. Up to 10 characters print large, up to 20 small.
- **`snow`**: after the train passes, petals turn to falling snow and a little snow sits on the dog (time has passed). `false` keeps spring.
- **`hold`** (optional): extra seconds at the end. **`out`** (optional): the output path.

Timeline: the dog waits (0–1.2 s), the train hides him (1.2–2.67 s), he is revealed (2.67 s), and he turns his head down the platform (3.45–3.95 s). For a reel that shows only part of the clip, start around 2.75 s to open on the dog.

## Make another scene
Copy `template.html` next to the spec, set `"template": "my-scene.html"`, and change the models. Keep what makes the style:
- Render the scene at 360x640 and show it 3x with nearest-neighbour scaling.
- Snap vertices a little in the shader and dither the colours.
- Draw textures in code at 16–64 px with nearest filtering, and keep models to a few boxes, cones and cylinders.
- Use a wide lens close to the subject, and a small yellow caption about two thirds of the way down.

## Taste
- True, slightly sad or strange stories suit it: animals, history, odd facts.
- Named after the style of "low poly shorts" videos; not affiliated with any channel.

## Make it fit the idea, and give it a voice
- **Fit the scene to the idea.** The built-in scene is a starting point, not the answer. When the user's idea is not what the template shows, copy `"$SKILL_DIR/template.html"` next to the spec, change what is drawn and said (not just the words), and set `"template": "template.html"` in the spec. Do not hand over the stock scene with new labels on it.
- **Voice and captions, about a minute by default.** Add `"voice": ["Hook.", "One short sentence per beat.", ...]` to the spec: 18 to 22 sentences of about 2 to 3 seconds make roughly 60 seconds (use fewer only if the user asks for a shorter reel). The first sentence is a hook and the last one lands the point. Write it to be heard: short sentences, with a comma, colon or "..." where a speaker would pause. Never mark up words or cut a sentence into pieces (that makes the voice crack); the voice follows punctuation on its own, and a sentence can be `{"text": "...", "speed": 0.95, "pause": 0.6}` when it needs its own pace or a longer beat after it. `build.py` records them with the free voice, burns in black-box captions in the lower third and returns an mp4 with sound, as long as the voice. Run `bash "$KIT/setup.sh" --voice` once first (about 1 GB, on your computer, no API key). Pace the scene to the sentence with `"stretch": true` (slows the scene's own timeline up to 1.8x to fill the sentences it sits under) or `"warp": [[real s, scene s], ...]` (puts the scene's own moment at the second its sentence is spoken); both work in every skill. After the scene's own length the last frame holds, and a minute of a held frame is dull. So for a minute-long reel, copy the template and add scenes, camera moves or cuts every few seconds (see `/breakdown`'s template for a worked example), or keep the voice short. Optional: `"voice_name"` (default `am_michael`, a male voice; others: `am_fenrir`, `am_puck`, `af_heart`, `af_bella`) and `"voice_speed"` (default `1.0`).
- **Sound effects.** Add `"sfx": [{"t": 1.2, "name": "pop"}, {"t": 3.0, "name": "whoosh"}, ...]` to the spec (`t` in seconds). They are made in code by `kit/sfx.py`: `whoosh`, `swipe`, `pop`, `tick`, `click`, `impact`, `boom`, `riser`, `sparkle`, `chime`, `thud`, `blip` (`riser`, `impact` and `boom` land on `t`; the rest start at it). Put one on each visual beat: a `pop` when something appears, a `whoosh` on a camera move or cut, an `impact` on a hit, a `chime` on the payoff. Keep them sparse and quiet; the mix keeps them under the voice. They work with or without a voice. This skill already adds effects on its own scene's moments (and `/breakdown` and `/reel` add theirs); `"sfx": false` turns all of those off.
- **A whole minute, many looks.** For a full reel that cuts between several shots (of this skill or others) with transitions under one voiceover, use `/reel` (`kit/reel.py`): each shot's spec is exactly this skill's spec.
- 3D scenes render at about one second per frame, so a minute-long narrated reel can take 8 to 10 minutes. Say so before you start.

## Worked example: ancient Rome
`rome.html` is a second template in this style (a Roman forum, legion, market, arena and Caesar's podium, with you in a blue hoodie dropped in). Renders at 540x960 (2x) with sun shadows, a gradient sky, faces and set dressing. Pick the stage with `"shot": "forum|legion|market|arena|caesar"`; `"flip": true` mirrors the camera and `"t0"` starts the animation later, so one stage can serve two shots. `out/rome.reel.json` cuts eight of these under a minute-long voiceover with `/reel`.
