---
name: kurzgesagt
description: Makes a Kurzgesagt style flat-vector space explainer shot for a reel. Deep navy-purple space with twinkling stars, flat planets lit from one side with a dark crescent and a soft glow, bright rounded label tags and a white caption low in the frame. The built-in scene stacks all seven planets, to scale, between Earth and the Moon at its farthest. Use when the user runs /kurzgesagt or asks for a Kurzgesagt-style animation, a flat vector space or science explainer shot, or a planets-to-scale visual.
---

# /kurzgesagt

```
┌──────────────────────┐
│    [✓ They all fit]  │  a bright tag pops at the payoff
│      ◐ Earth         │
│    (  ◖◗  ) Jupiter  │  flat planets, lit from the right, glow halos
│  =(  ◖◗  )= Saturn   │  each one drops in from the side with a label
│       ◐  Uranus      │
│       ◐  Neptune     │
│ [spare]· Moon        │
│  At its farthest, yes│  white caption, low and centred
└──────────────────────┘
```

## First use
This skill's folder is the "Base directory" Claude Code shows when it loads it.
```bash
SKILL_DIR="<base directory of this skill>"
KIT=$(python3 -c 'import os,sys;print(os.path.realpath(os.path.join(sys.argv[1],"..","..","kit")))' "$SKILL_DIR")
[ -s "$KIT/vendor/gsap.min.js" ] || bash "$KIT/setup.sh"
```
Needs ffmpeg and Node.

## Steps
1. **Words.** Up to three short captions: a question in two parts and the answer, which shows when the last planet lands. Keep the facts true (see below).
2. **Spec.** Write `<name>.kurz.json` (below).
3. **Build.** Run `python3 "$SKILL_DIR/build.py" <spec.json>`. It takes about 10 seconds. Add `--snap 2.7` for a quick PNG.
4. **Check** the sheet: the captions sit on one line and the tag doesn't cover a planet.
5. **Hand over** the mp4 path.

## Spec
```json
{"lines": ["Could every planet fit", "between Earth and the Moon?", "At its farthest, yes."], "tag": "They all fit"}
```
- **`lines`**: 1 to 3 captions. They show at 0.15 s, 1.3 s and 2.5 s (the payoff).
- **`tag`**: the pill that pops at the payoff, under ~18 characters.
- **`hold`** (optional): extra seconds at the end. **`out`** (optional): the output path.

## The scene and its facts
The template is one worked scene, drawn to scale: Earth's centre to the Moon's at its farthest (406,700 km), and the seven planets' diameters (Mercury 4,879 km through Jupiter 139,820 km, 380,010 km in all) stacked in the gap, which leaves about 18,600 km spare. At the Moon's average distance they don't quite fit surface to surface, so keep "at its farthest" in the words.

For another topic (sizes of stars, how far the ISS is, a planet's moons), copy `template.html` next to the spec, set `"template": "my-scene.html"`, and build the new scene in the same style:
- Background: a vertical gradient from about `#140c3f` to `#0c0830`, a soft purple haze, small purple and white stars, and a few four-point sparkles that twinkle.
- Bodies: a flat base colour, darker blotches or bands, a dark night side on the left (one lit direction for everything) and a blurred halo.
- Labels: rounded pills in bright colours with white Poppins 600, and one hero tag at the payoff.
- Motion: things drop or slide in with a little overshoot, one at a time, and the payoff lands with a small pulse.
- Text: one white caption at a time, low in the frame, plain sentence case.

## Taste
- Check every number. Kurzgesagt-style visuals look authoritative, so a wrong fact is worse here than anywhere.
- One idea per shot, with no paragraphs on screen.
- Named after the style of Kurzgesagt's videos; not affiliated with them. Don't copy their characters (the birds) or artwork.

## Make it fit the idea, and give it a voice
- **Fit the scene to the idea.** The built-in scene is a starting point, not the answer. When the user's idea is not what the template shows, copy `"$SKILL_DIR/template.html"` next to the spec, change what is drawn and said (not just the words), and set `"template": "template.html"` in the spec. Do not hand over the stock scene with new labels on it.
- **Voice and captions, about a minute by default.** Add `"voice": ["Hook.", "One short sentence per beat.", ...]` to the spec: 18 to 22 sentences of about 2 to 3 seconds make roughly 60 seconds (use fewer only if the user asks for a shorter reel). The first sentence is a hook and the last one lands the point. Write it to be heard: short sentences, with a comma, colon or "..." where a speaker would pause. Never mark up words or cut a sentence into pieces (that makes the voice crack); the voice follows punctuation on its own, and a sentence can be `{"text": "...", "speed": 0.95, "pause": 0.6}` when it needs its own pace or a longer beat after it. `build.py` records them with the free voice, burns in black-box captions in the lower third and returns an mp4 with sound, as long as the voice. Run `bash "$KIT/setup.sh" --voice` once first (about 1 GB, on your computer, no API key). Pace the scene to the sentence with `"stretch": true` (slows the scene's own timeline up to 1.8x to fill the sentences it sits under) or `"warp": [[real s, scene s], ...]` (puts the scene's own moment at the second its sentence is spoken); both work in every skill. After the scene's own length the last frame holds, and a minute of a held frame is dull. So for a minute-long reel, copy the template and add scenes, camera moves or cuts every few seconds (see `/breakdown`'s template for a worked example), or keep the voice short. Optional: `"voice_name"` (default `am_michael`, a male voice; others: `am_fenrir`, `am_puck`, `af_heart`, `af_bella`) and `"voice_speed"` (default `1.0`).
- **Sound effects.** Add `"sfx": [{"t": 1.2, "name": "pop"}, {"t": 3.0, "name": "whoosh"}, ...]` to the spec (`t` in seconds). They are made in code by `kit/sfx.py`: `whoosh`, `swipe`, `pop`, `tick`, `click`, `impact`, `boom`, `riser`, `sparkle`, `chime`, `thud`, `blip` (`riser`, `impact` and `boom` land on `t`; the rest start at it). Put one on each visual beat: a `pop` when something appears, a `whoosh` on a camera move or cut, an `impact` on a hit, a `chime` on the payoff. Keep them sparse and quiet; the mix keeps them under the voice. They work with or without a voice. This skill already adds effects on its own scene's moments (and `/breakdown` and `/reel` add theirs); `"sfx": false` turns all of those off.
- **A whole minute, many looks.** For a full reel that cuts between several shots (of this skill or others) with transitions under one voiceover, use `/reel` (`kit/reel.py`): each shot's spec is exactly this skill's spec.
- 3D scenes render at about one second per frame, so a minute-long narrated reel can take 8 to 10 minutes. Say so before you start.
