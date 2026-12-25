---
name: roblox
description: Makes a Roblox-style 3D animation for a reel, with blocky game people. Soft rounded plastic, simple drawn faces, bright clean rooms and one-word white captions. The built-in scene is "The floor is lava, at school" - the classroom floor cracks, a kid in a blue hoodie hops desk to desk, makes the big jump to the teacher's desk, and a classmate misses and pops into six blocks. Comes with a kit of characters, faces, poses and props for new scenes. Use when the user runs /roblox or asks for a Roblox-style, blocky character or game-world story animation.
---

# /roblox

```
┌──────────────────────┐
│ ▭  ▭   ▭   ▭   ▭  ▭  │  bright room, ceiling lamps
│ ▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼▼ ◷  │  chalkboard with your words
│ ┌──────────┐  (●)    │
│ │NO RUNNING│ ┌▟█▙┐   │  the hero, arms up, on the desk
│ └──────────┘ ▀▐█▌▀   │
│  oof   \o/    ▐ ▌    │  classmates yell on their chairs
│  ▣ ▪ ▫      ▄▄▄▄▄▄▄  │  the one who missed, in six blocks
│ ≈≈≈≈ LAVA ≈≈█▌ ▐█≈≈  │  one-word caption, white, dark outline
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
1. **Words.** Three captions that make one short sentence, one or two words each ("the floor" / "is" / "LAVA"). The last one is the punchline and stays on screen.
2. **Spec.** Write `<name>.roblox.json` (below).
3. **Build.** Run `python3 "$SKILL_DIR/build.py" <spec.json>`. It takes about 2 minutes (WebGL in headless Chrome). Add `--snap 1.7,2.6,3.2` for quick PNGs first.
4. **Check** the sheet: the hero's face and the captions sit inside the red frame, and nothing covers his face.
5. **Hand over** the mp4 path.

## Spec
```json
{"lines": ["the floor", "is", "LAVA"], "oof": "oof", "board": ["NO", "RUNNING"], "hoodie": "#2f6bff", "beanie": "#ffc928"}
```
- **`lines`**: 1 to 3 captions. The first shows from 0.5 s, the second from 2.02 s, and the last slams in big at 2.28 s, on the jump. Keep the last one to 8 characters or fewer.
- **`oof`**: the small word over the classmate who pops, from 2.92 s.
- **`board`**: up to 2 lines of chalk writing, up to 9 characters each. Letters, digits and `! ? + - =` only.
- **`hoodie`**, **`beanie`**: the hero's colours. Stay away from orange, or he gets lost in the lava.
- **`hold`** (optional): extra seconds at the end. **`out`** (optional): the output path.

Timeline: the floor cracks and breaks from the back wall to the front (0-2 s), the hero hops over three desks (0.44-1.78 s), sprints (1.78-2.28 s), jumps (2.28 s) and lands (2.76 s). The classmate falls in and pops at 2.82 s. The hero cheers, sees what happened (3.5 s), shrugs and cheers again.

## Make another scene
`template.html` has two marked parts. Copy it next to the spec, set `"template": "my-scene.html"`, keep everything under `STYLE KIT` and replace everything under `SCENE`.

1. Call `makeStage()` once. Build people, props and effects once, outside `renderAt`.
2. Write `renderAt(t)`: pose the people, move the props, set the camera, call `stage.render()`, then draw the captions.
3. Keep the last two lines of the script (the `hf-seek` listener and the first `renderAt` call).
4. The spec fields `lines`, `oof` and `board` reach your scene as `SPEC.lines`, `SPEC.oof` and `SPEC.board`. Write the ones you use into your spec, or you get the lava scene's words.

Everything must be a function of `t` only. No `Math.random()`, no clocks, nothing that remembers the last frame: use `rng(seed)` at set-up time.

One unit is one "stud". A kid is 5.2 tall, stands on y 0 and faces +z, towards the camera. Angles are in degrees.

```js
const stage = makeStage(), { scene, camera } = stage;
makeRoom(scene);
const kid = makeKid({ shirt: '#2f6bff', hoodie: true, pants: '#3a3f55', hair: ['curly', '#2a1d1a'] }); scene.add(kid.root);
const word = caption('hello', { t0: .4, size: 120 });
function renderAt(t) {
  pose(kid, t < 1 ? POSES.run(t * 23) : mix(POSES.land(), POSES.cheer(t), smooth(1, 1.3, t)));
  camera.position.set(0, 5, 15); camera.lookAt(0, 4, 0);
  stage.render(); word(t);
}
```

**People**
- `makeKid({...})`: a person. `skin, shirt, stripe, collar, pants, skirt, dungarees, shoes, sole, hair, hat, hoodie, string, badge, pack, sleeveBand, glasses, face`. Hair: `short swoop bob long pony buns curly spiky`. Hats: `beanie cap band`. Badges: `bolt star heart`. Face extras: `plaster freckles blush brow`.
- `pose(kid, {...})`: puts the kid in a pose. Limbs are `[swing forwards, out to the side, bend]`. The lowest foot always stays on `y`, unless `air: true`.
- `POSES`: `stand sit run hop leap crouch land cheer yell panic point balance flail shrug`. `run` takes a phase, `hop` and `leap` take 0..1 through the jump, and the others take the time. `crouch`, `land` and `shrug` take nothing.
- `mix(poseA, poseB, k)`: blends two poses. Anticipation is a `mix` into `crouch`, and follow-through is a `mix` from `land` into the next pose.
- `setFace(kid, name)`, or `face:` in a pose: `smile happy grin focus go yell yell2 shock scared wince worry sideeye awkward blink dizzy`.
- `hopPath(t, stops, heights)`: where a kid is while hopping from place to place.
- `FACES.sleep = { eyes: 'closed', brow: 0, lift: 0, mouth: 'none' }` adds a face. Eyes: `dot wide happy closed shut x`. Mouths: `smile side line wavy o laugh yell YELL grin teeth tongue none`.
- `makePieces(spec)` + `popPieces(pieces, secondsSincePop, [x, y, z], floorY)`: the same kid as six loose blocks that fly up, land and bob.

**Animals and other creatures.** Start from `makeKid`, so `pose` and `POSES` still work, then swap the parts:
- The joints are `root tilt trunk neck head armL armR elbowL elbowR legL legR`. Hang ears, paws, a tail or something to hold on them with `add(...)` or `group(...)`.
- `kid.head.clear()` empties the head for your own. `kid.trunk.remove(kid.trunk.children[0], kid.trunk.children[1])` takes off the torso and collar.
- `pose()` sets a human face every frame, so paint your own eyes and mouth with `paint(...)` on small planes and set them after `pose()`.
- Short legs: scale `legL` and `legR` in y, then multiply `kid.tilt.position.y` by the same number after every `pose()`.
- Use white eyes on dark fur. The ink-coloured `dot` eyes vanish there.

**Places and props**
- `makeStage({ sky, sun, hemi, shadow, glow })`: renderer, lights, shadows and the soft glow. Returns `{ scene, camera, sun, hemi, render }`.
- `makeRoom(scene, {...})`: walls, plank floor, ceiling and lamps. `heat(k)` on the result lights the walls from below.
- Night indoors: `makeStage({ sky: '#22345f', sun: 1.15, hemi: 1, ground: '#3a4f80' })`, then `stage.sun.color.set('#cfe0ff')`. Give `makeRoom` blue walls and `lamps: 0`, and let one warm thing glow. Keep the blue fairly bright, or it turns to mud on a phone. `PROPS.window` shows a day sky, so paint your own.
- `makeStreet(scene)`: grass, a road and pavements. Light it with `makeStage({ sky: '#7cc6ff', shadow: [-24, 24, 24, -30] })`.
- `PROPS` indoors: `desk chair bigDesk globe apple books cup backpack clock window door poster bunting shelf`. Outdoors: `house tree bush cloud`.
- `chalkboard(...)` + `chalk(...)`: a board with chalk handwriting. `chalk` also writes shop signs inside any `paint(...)` texture. Don't use `fillText` there: the font may not be loaded yet.

**Effects**
- `makeLava(scene, { rings })`: cartoon lava with bubbles, ripples and its own light.
- `makeBreakingFloor(scene, { breakAt })`: tiles that crack and fall at the time `breakAt(x, z)` gives.
- `makeSplash`, `makePuffs`, `makePapers`: droplets, soft puffs and flying paper, each from a list of events.

**Words, camera, shapes**
- `caption(text, { t0, t1, x, y, size, tilt })`: returns `draw(t, dx, dy)`. A big word of 7 letters fits at size 146, one of 4 at 196.
- `onScreen(camera, x, y, z)`: where a 3D point is in pixels, to pin a small word to someone.
- `track(t, [[time, value], ...])`: a smooth curve through keys, for cameras and anything else.
- `clamp lerp smooth easeOut back wobble rng`: the maths. `back(k)` overshoots and settles, `wobble(secondsSinceHit)` is the shake after an impact.
- `block(w, h, d, {...})` + `plastic(colour)` + `add(parent, geometry, colour, x, y, z)`: build your own props the same way as the rest.

## What makes the style
- **Blocks with soft edges.** Every body part is one rounded block with a flared cuff or hem. Elbows and knees bend, but only a little.
- **Faces do the acting.** Two tall oval eyes, thin brows and a small mouth, drawn flat on a round head. Change the face on every beat.
- **Big clear poses.** Arms up, legs split, whole-body lean. Squash on landings, overshoot on the way up. Nobody stands still: the crowd bounces and yells at its own speed.
- **Bright and clean.** Cream walls, one saturated colour per shirt, soft shadows, a glow only on things that really shine.
- **Wide lens, close to the hero.** Back away in front of a runner and tilt up with a jump.
- **One or two words at a time**, white with a dark round outline, where they don't cover a face.

## Taste
- One silly problem, one hero, one payoff. It should be clear with the sound off.
- Silly, never scary. When someone loses, they pop into blocks and say `oof`.
- Design your own characters. Don't use Roblox's logo, faces, avatars or game names, or another creator's characters.
- Named after the look of Roblox games; not affiliated with Roblox Corporation.

## Make it fit the idea, and give it a voice
- **Fit the scene to the idea.** The built-in scene is a starting point, not the answer. When the user's idea is not what the template shows, copy `"$SKILL_DIR/template.html"` next to the spec, change what is drawn and said (not just the words), and set `"template": "template.html"` in the spec. Do not hand over the stock scene with new labels on it.
- **Voice and captions, about a minute by default.** Add `"voice": ["Hook.", "One short sentence per beat.", ...]` to the spec: 18 to 22 sentences of about 2 to 3 seconds make roughly 60 seconds (use fewer only if the user asks for a shorter reel). The first sentence is a hook and the last one lands the point. Write it to be heard: short sentences, with a comma, colon or "..." where a speaker would pause. Never mark up words or cut a sentence into pieces (that makes the voice crack); the voice follows punctuation on its own, and a sentence can be `{"text": "...", "speed": 0.95, "pause": 0.6}` when it needs its own pace or a longer beat after it. `build.py` records them with the free voice, burns in black-box captions in the lower third and returns an mp4 with sound, as long as the voice. Run `bash "$KIT/setup.sh" --voice` once first (about 1 GB, on your computer, no API key). Pace the scene to the sentence with `"stretch": true` (slows the scene's own timeline up to 1.8x to fill the sentences it sits under) or `"warp": [[real s, scene s], ...]` (puts the scene's own moment at the second its sentence is spoken); both work in every skill. After the scene's own length the last frame holds, and a minute of a held frame is dull. So for a minute-long reel, copy the template and add scenes, camera moves or cuts every few seconds (see `/breakdown`'s template for a worked example), or keep the voice short. Optional: `"voice_name"` (default `am_michael`, a male voice; others: `am_fenrir`, `am_puck`, `af_heart`, `af_bella`) and `"voice_speed"` (default `1.0`).
- **Sound effects.** Add `"sfx": [{"t": 1.2, "name": "pop"}, {"t": 3.0, "name": "whoosh"}, ...]` to the spec (`t` in seconds). They are made in code by `kit/sfx.py`: `whoosh`, `swipe`, `pop`, `tick`, `click`, `impact`, `boom`, `riser`, `sparkle`, `chime`, `thud`, `blip` (`riser`, `impact` and `boom` land on `t`; the rest start at it). Put one on each visual beat: a `pop` when something appears, a `whoosh` on a camera move or cut, an `impact` on a hit, a `chime` on the payoff. Keep them sparse and quiet; the mix keeps them under the voice. They work with or without a voice. This skill already adds effects on its own scene's moments (and `/breakdown` and `/reel` add theirs); `"sfx": false` turns all of those off.
- **A whole minute, many looks.** For a full reel that cuts between several shots (of this skill or others) with transitions under one voiceover, use `/reel` (`kit/reel.py`): each shot's spec is exactly this skill's spec.
- 3D scenes render at about one second per frame, so a minute-long narrated reel can take 8 to 10 minutes. Say so before you start.
