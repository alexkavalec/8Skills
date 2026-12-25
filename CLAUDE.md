# Standing rules (from the user). Short form: the full wording of every rule is in `skills/story/RULES.md`; read it only when working on a story.

**All videos**
- Voice (reels): male `am_michael`, one piece per sentence, never pitch-shifted; reels about 1 min. `/story` has no voice: captions plus sound effects.
- Sound effects on every video, sparse and under the voice (`kit/sfx.py`, `"sfx": [...]`).
- Ending: no call-to-action card, no logo block. Last 2.8 s show only "TheNewView" (`"outro": false` turns it off). A closing question as the last caption or line is welcome.
- Script language: natural grammar, no words Kokoro misreads or homographs/rare names ("kneel" not "bow"); read every line twice; check easily confused words (pass/past).
- Delivery: finished video goes to `C:\Users\alexk\OneDrive\Documents\Youtube`, one file per video (same name replaces the old one). Test renders must use a unique `"out"` name.
- Render on the PC `akav` (Intel Arc GPU) in `C:\Users\alexk\8Skills-render` (`git pull` first); renders over 10 min run detached from a `.ps1`.
- Every time a video is made or delivered, reply with a YouTube title, description and hashtags (title incl. hashtags at most 100 characters, counted; hook first; description 2 to 3 lines ending with the closing question; 8 to 12 hashtags incl. #shorts).
- Breakdowns/teardowns: the part explained is lifted clear of the stack, never half hidden. `/low-poly`: 540x960, real shadows, set dressing, copy `skills/low-poly/rome.html`.
- Skills are in `skills/` (linked into `.claude/skills/`); shared build code is in `kit/`.

**/story (3D stories)**
- Source is split: edit the part you need in `skills/story/src/` (index in `skills/story/SKILL.md`); `build.py` re-assembles `template.html`. Library changes go through `library/embed.py`.
- Graphics bar: the full stack in `skills/story/template.html` (PBR, GTAO, soft shadows, SSS, reflections, caustics, fog, bloom, ACES, interior mapping, instanced foliage, GI approximation, clouds, god rays, DOF, grade, grain). Characters: boxy, bevelled, neck block, white-eyed faces, one connected body.
- Look: shots dissolve, never through black. Real places use a matching `land` biome/period set; "a big army" means hundreds to thousands on screen with a crane/pan-out shot.
- Physics: realistic, always. Every body part, held thing, prop and piece is solid: nothing passes through, sinks into, floats above or slides over anything, a person's own body included. `--check` must print 0 problems before a render; the rules are in `skills/story/RULES.md`.
- Animation: use the clip library (160+ poses), no frozen stands. Clock/date only where time matters; a focus number is shown with `stat`. Captions match the picture word for word.
- Process (every story): setting brief, `build.py` pre-flight clean, `--check`, half-resolution contact sheet viewed shot by shot, full render, then a frame per shot of the finished video, then the YouTube text.
- Library: keep growing `skills/story/library/` and regenerate its pictures with `gallery.py`.
