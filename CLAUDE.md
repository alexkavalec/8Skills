# Standing rules for this repo (from the user)

- **Voice:** a male voice. Default `am_michael` (`voice_name`), spoken one piece per sentence (never cut a sentence up or pitch-shift words: it cracks). Reels run about a minute.
- **Explaining parts of something (breakdowns, teardowns, labelled diagrams):** the part being explained must be shown clearly *from the stack*: whatever sits above it fades almost out of the way, it lifts out, and the camera tilts to look at it. Never leave it half hidden behind other layers. (`/breakdown` does this; copy the approach for any layered or stacked scene.)
- **Sound effects:** every reel gets them, sparse and under the voice (`kit/sfx.py`; `/breakdown` and `/reel` add their own, other skills via `"sfx": [...]`).
- **Ending:** no call-to-action end card ("Comment ANIMATE" and the like) and no logo block. The last 2.8 s of every finished video show only the words "TheNewView" (`kit/brand/channel.png`; `anim.add_outro` does it, `"outro": false` turns it off). A spoken closing line that asks the viewer a question to answer in the comments is welcome.
- **Script language:** correct, natural grammar, and no words Kokoro misreads. Avoid homographs and rare names (use "kneel" not "bow", "silver coins" not "denarii", "the fifteenth of March" not "the Ides of March"). Read every sentence twice for sense before building.
- **/low-poly quality:** always render at 540x960 (shown 2x) with real sun shadows, a gradient sky, faces with brows and mouths, set dressing (trees, statues, props) and a little camera sway. Quality over speed; copy `skills/low-poly/rome.html` as the reference.
- Skills are in `skills/` and linked into `.claude/skills/`; the shared build code is in `kit/` (`anim.py`, `narrate.py`, `sfx.py`, `reel.py`).
