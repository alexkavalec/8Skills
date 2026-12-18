---
name: map-route
description: Makes a 3D map animation for a reel. A clean white city with parks and a river, a coloured route that draws itself from start to destination while the camera follows, a red pin that drops with a bounce, an ETA card that counts down and a destination card. Use when the user runs /map-route or asks for an animated route, a "from A to B" map, a journey or a commute animation.
---

# /map-route

```
┌──────────────────────┐
│ [▲ 9 min]            │  ETA card counts down, then "Arrived"
│      ┌Iron Yard Gym┐ │  destination card after the pin lands
│  ▒▒   ▒▒   📍  ▒▒    │  white 3D blocks, parks, a river
│  ▒▒ ━━━━━━━┛   ▒▒    │  the route draws itself, the camera rides along
│  ▒▒ ┃  ▒▒      ▒▒    │  and pulls back at the end
└──────────────────────┘
```

## First use
This skill's folder is the "Base directory" Claude Code shows when it loads it.
```bash
SKILL_DIR="<base directory of this skill>"
KIT=$(python3 -c 'import os,sys;print(os.path.realpath(os.path.join(sys.argv[1],"..","..","kit")))' "$SKILL_DIR")
[ -s "$KIT/node_modules/three/build/three.module.js" ] || bash "$KIT/setup.sh"
```
Needs ffmpeg and Node. It renders with WebGL in headless Chrome.

## Steps
1. **Trip.** Get the destination name, the minutes and the distance from the user ("home to the gym, 2.8 km, 9 min"). If they only give one of minutes or distance, estimate the other (walking about 12 min per km, cycling about 4, driving in town about 2) and say so.
2. **Spec.** Write `<name>.map.json` (below).
3. **Build.** Run `python3 "$SKILL_DIR/build.py" <spec.json>`. A 3D render takes about 1.5 minutes, most of it HyperFrames waiting on WebGL (a `sub_timeline_readiness_timeout` warning is normal). Add `--snap 3.8` to check the last frame first.
4. **Check** the sheet: the destination card is fully on screen and the street labels don't sit on the ETA card.
5. **Hand over** the mp4 path.

## Spec
```json
{
  "destination": "Iron Yard Gym", "minutes": 9, "distance": 2.8, "unit": "km",
  "places": ["North Quay", "Botanic Gardens", "Market Hall", "Elm Park", "The Canal"],
  "accent": "#2f7cf6", "seed": 7
}
```
- **`destination`**, **`minutes`**, **`distance`**: required. **`unit`**: `"km"` or `"mi"`.
- **`places`**: 5 small grey labels at fixed spots on the map. In order: near the start, a park at the far left, a block mid-route, a park at the far right, the river. Use names that fit the user's city, or `""` to hide one. They are decoration, not real geography.
- **`accent`**: the route, the moving dot and the ETA icon (hex). The pin stays red.
- **`seed`**: a different whole number gives a different arrangement of buildings and parks.
- **`hold`** (optional): extra seconds at the end. **`out`** (optional): the output path.

## Changing the route
The route shape is fixed: up, right, up, right, ending at the pin. To change it, copy `"$SKILL_DIR/template.html"` next to the spec, edit `WP` in the copy (`[x, z]` points; every corner must sit on a street, which run along multiples of 4; `x` from -36 to 36, `z` from -88 to 24, and north is negative `z`), and add `"template": "template.html"` to the spec. The camera's final pull-back target (`new THREE.Vector3(3, 0, -27)`) and the label spots (`LBL`) are tuned for the default route, so move them with it and check with `--snap`.

## Taste
- Short, real-sounding names. The destination card holds about 26 characters.
- Keep it calm: one route, one pin, no extra arrows or callouts.

## Make it fit the idea, and give it a voice
- **Fit the scene to the idea.** The built-in scene is a starting point, not the answer. When the user's idea is not what the template shows, copy `"$SKILL_DIR/template.html"` next to the spec, change what is drawn and said (not just the words), and set `"template": "template.html"` in the spec. Do not hand over the stock scene with new labels on it.
- **Voice and captions, about a minute by default.** Add `"voice": ["Hook.", "One short sentence per beat.", ...]` to the spec: 18 to 22 sentences of about 2 to 3 seconds make roughly 60 seconds (use fewer only if the user asks for a shorter reel). The first sentence is a hook and the last one lands the point. Write it to be heard: short sentences, with a comma, colon or "..." where a speaker would pause. Never mark up words or cut a sentence into pieces (that makes the voice crack); the voice follows punctuation on its own, and a sentence can be `{"text": "...", "speed": 0.95, "pause": 0.6}` when it needs its own pace or a longer beat after it. `build.py` records them with the free voice, burns in black-box captions in the lower third and returns an mp4 with sound, as long as the voice. Run `bash "$KIT/setup.sh" --voice` once first (about 1 GB, on your computer, no API key). Pace the scene to the sentence with `"stretch": true` (slows the scene's own timeline up to 1.8x to fill the sentences it sits under) or `"warp": [[real s, scene s], ...]` (puts the scene's own moment at the second its sentence is spoken); both work in every skill. After the scene's own length the last frame holds, and a minute of a held frame is dull. So for a minute-long reel, copy the template and add scenes, camera moves or cuts every few seconds (see `/breakdown`'s template for a worked example), or keep the voice short. Optional: `"voice_name"` (default `am_michael`, a male voice; others: `am_fenrir`, `am_puck`, `af_heart`, `af_bella`) and `"voice_speed"` (default `1.0`).
- **Sound effects.** Add `"sfx": [{"t": 1.2, "name": "pop"}, {"t": 3.0, "name": "whoosh"}, ...]` to the spec (`t` in seconds). They are made in code by `kit/sfx.py`: `whoosh`, `swipe`, `pop`, `tick`, `click`, `impact`, `boom`, `riser`, `sparkle`, `chime`, `thud`, `blip` (`riser`, `impact` and `boom` land on `t`; the rest start at it). Put one on each visual beat: a `pop` when something appears, a `whoosh` on a camera move or cut, an `impact` on a hit, a `chime` on the payoff. Keep them sparse and quiet; the mix keeps them under the voice. They work with or without a voice. This skill already adds effects on its own scene's moments (and `/breakdown` and `/reel` add theirs); `"sfx": false` turns all of those off.
- **A whole minute, many looks.** For a full reel that cuts between several shots (of this skill or others) with transitions under one voiceover, use `/reel` (`kit/reel.py`): each shot's spec is exactly this skill's spec.
- 3D scenes render at about one second per frame, so a minute-long narrated reel can take 8 to 10 minutes. Say so before you start.
