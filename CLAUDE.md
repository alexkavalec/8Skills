# Standing rules for this repo (from the user)

- **Voice:** a male voice. Default `am_michael` (`voice_name`), spoken one piece per sentence (never cut a sentence up or pitch-shift words: it cracks). Reels run about a minute.
- **Explaining parts of something (breakdowns, teardowns, labelled diagrams):** the part being explained must be shown clearly *from the stack*: whatever sits above it fades almost out of the way, it lifts out, and the camera tilts to look at it. Never leave it half hidden behind other layers. (`/breakdown` does this; copy the approach for any layered or stacked scene.)
- **Sound effects:** every reel gets them, sparse and under the voice (`kit/sfx.py`; `/breakdown` and `/reel` add their own, other skills via `"sfx": [...]`).
- **No call-to-action end card** ("Comment ANIMATE" and the like). The only ending is the channel tag (TheNewView, @TheNewView, `kit/brand/channel.png`) shown at the top for the last 2.8 s of every finished video; `anim.add_outro` does it, `"outro": false` turns it off.
- Skills are in `skills/` and linked into `.claude/skills/`; the shared build code is in `kit/` (`anim.py`, `narrate.py`, `sfx.py`, `reel.py`).
