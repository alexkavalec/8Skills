---
name: reel
description: Makes a finished minute-long vertical reel with a voiceover, captions and transitions by cutting together several shots from the other skills (minecraft, graph, kurzgesagt, breakdown, ps2, vox and the rest). Use when the user runs /reel, asks for a full reel or short on a topic, or wants "about a minute" of video that mixes looks, as in a reel where a new clip comes in every few seconds.
---

# /reel

A topic in, one finished reel out: a script read aloud, a new picture every few seconds with a real transition between them, and black-box captions. Each picture is a shot made by one of the other skills.

```
 voice:  "Small steps feel like nothing."   "A penny, doubled every day..."   "...seven planets fit."
 shot 1  /dan-koe       ──wipe──▶  shot 2  /graph        ──circle──▶  shot 3  /kurzgesagt
```

## First use
This skill's folder is the "Base directory" Claude Code shows when it loads it.
```bash
SKILL_DIR="<base directory of this skill>"
KIT=$(python3 -c 'import os,sys;print(os.path.realpath(os.path.join(sys.argv[1],"..","..","kit")))' "$SKILL_DIR")
[ -s "$KIT/node_modules/three/build/three.module.js" ] && [ -x "$KIT/.venv/bin/python" ] || bash "$KIT/setup.sh" --voice
```
Needs ffmpeg and Node. The voice is free and runs on this computer (about 1 GB, once).

## Steps
1. **Idea and length.** Take the topic and aim for about a minute unless the user says otherwise. Ask nothing you can decide yourself.
2. **Script.** Write 18 to 22 sentences of 2 to 3 seconds each. Sentence 0 is a hook, the last one lands the point. Write it to be heard: short sentences, plain words, one idea each. Write it for the ear, in one piece per sentence: commas, colons and "..." where a speaker would pause, nothing marked up (never cut a sentence into pieces or stress words artificially, it makes the voice crack). A sentence can be `{"text": "...", "speed": 0.95, "pause": 0.6}` when it needs its own pace or a longer beat after it. Questions get a beat after them automatically.
3. **Shots.** Cut the script into 6 to 10 shots of two or three sentences each (so a picture holds for 5 to 8 seconds). For each shot pick the skill whose look fits that beat, and fill that skill's spec (read its `SKILL.md`). Mix looks on purpose, but keep one look for a run of related beats. When what the shot must show is not what a skill's template draws, copy its `template.html` next to the reel, change what is drawn, and give it as the shot's `"template"` (see the "fit the idea" notes in that skill). Do not hand over a stock scene with new words on it.
4. **Sound effects.** Every cut already gets a whoosh (or a swipe for slides and wipes); `"sfx": false` on the reel turns that off. Add more to a shot with `"sfx": [{"t": 1.5, "name": "impact"}]` (`t` counts from the start of that shot; names: `whoosh`, `swipe`, `pop`, `tick`, `click`, `impact`, `boom`, `riser`, `sparkle`, `chime`, `thud`, `blip`). One on each visual beat, sparse and quiet: a `pop` when something appears, an `impact` on a hit, a `chime` on the payoff.
5. **Camera and pacing.** Each shot gets a slow camera move (push in, pull out, drift left or right; alternating, none for `/breakdown`, which moves its own camera), its scene is slowed up to 1.8x to fill its sentences, and its skill adds effects on its own beats (a slam, a pin drop, a crash). Override with `"move"` on the shot, and `"stretch": false` or `"warp"` in its spec. 
6. **Transitions.** Left out, they rotate through fade, wipeleft, slideup, circleopen, smoothleft, zoomin and more. Set `"transition"` on a shot to choose how it is entered (any ffmpeg `xfade` name); use a hard, fast one for a jolt (`slideup`, `pixelize`) and a soft one (`fade`, `dissolve`) for a calm beat.
7. **Spec.** Write `<name>.reel.json` (below). Build: `python3 "$KIT/reel.py" <name>.reel.json`. Rendered shots are kept, so changing the script or one shot only redoes what changed. 3D shots take about a second per frame; tell the user a minute can take 8 to 10 minutes.
8. **Check** the contact sheet (`<name>.sheet.jpg`): the caption never covers a label, every shot reads at a glance, no two neighbours look the same unless meant. Fix the shot, rebuild.
9. **Hand over** the mp4 path.

## Spec
```json
{
  "voice": ["Small steps feel like nothing.", "A penny, doubled every day... looks harmless.", "By day thirty, it's over five million dollars."],
  "voice_name": "am_michael", "voice_speed": 1.0,
  "transition": 0.5,
  "shots": [
    {"skill": "dan-koe", "lines": [0], "spec": {}},
    {"skill": "graph", "lines": [1, 2], "transition": "wipeleft",
     "spec": {"label": "A penny, doubled daily", "values": [0.01, 1, 100, 10000, 5368709], "prefix": "$"}}
  ],
  "out": "reel.mp4"
}
```
- **`voice`**: the whole script, one entry per sentence.
- **`shots`**: in script order; `"lines"` starts at the sentence a shot comes in on (the first shot starts at 0) and it stays until the next shot comes in. `"skill"` is any skill that has a `build.py` (not `/stick-figure` or `/zach-d-films`, which are whole reels already).
- **`voice_name`**: `am_michael` (default, a male voice; the user prefers a guy's voice), `am_fenrir`, `am_puck`, or female `af_heart`, `af_bella`. Keep it male unless asked.

## Taste
- The voice sells it: plain, specific, one claim per sentence, no filler openers ("Did you know").
- A shot is a picture for a sentence or two, not a lecture; cut on the idea, not the clock.
- Captions are automatic; leave room for them in the lower third (the skills already do).
