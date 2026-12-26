---
name: story
description: Makes a silent, cinematic 3D story short (1080x1920, about 60 to 85 s) with soft rounded blocky people, real soft lighting, neon glow, a time-of-day clock, a first-person phone with hands, on-screen text and sound effects. No voiceover. Built-in story "What if you woke up 100 years in the future overnight?", and the kit works for any story. Use when the user runs /story or asks for an interactive-3D-style story video, a "what if you woke up..." video, or a text-and-sound-effects-only story.
---

# /story

A story told with 3D scenes, short captions and sound effects only. **No voice.** Rendered with three.js (PBR materials, sun and moon shadows, bloom), then HyperFrames.

## Run

```bash
python3 skills/story/build.py skills/story/examples/100-years.story.json
```

Render on the user's PC when it is attached (see `CLAUDE.md`). Use a plain `"out": "name.mp4"`. The video is delivered to the Youtube folder and ends with the words "TheNewView". Quick look at frames: `--snap 2.0,9.5`. `"res": 0.5` makes a fast draft.

## Rules for a good story

- 60 to 85 s, 18 to 26 shots of 2.5 to 5 s. One idea per caption, 3 to 9 words, correct grammar, no words that are easy to misread.
- A hook in the first shot (`title` with a highlighted phrase) and a twist or reveal near the end.
- Vary the time of day. Dusk, night and dawn light the neon best.
- End on a still, emotional beat. Do not add a call to action.

## Spec

Top level: `title`, `mood` (pad chords: `warm` `cold` `tense` `hopeful`), `cast`, `shots`, `res`, `bloom`, `out`, `outro`.

**cast**: `{name: {skin, hair, hairStyle: short|long|bun|curly|cap|white, top, bottom, shoes, style: hoodie|dress, glasses, scarf, scale}}` with colours as integers (0xRRGGBB).

**shot**:
- `set`: `street` (with `era`: `past` warm brick, `future` neon glass towers, hover pods, drones), `room` (`variant: "empty"` for a bare room), `wall` (street with a facade wall and a MISSING poster), `park`, `void`.
- `dur` seconds. `time` / `timeTo` (a clock like `"7:20 AM"`, drives sun, moon, sky, stars, window and neon glow), or `tod`.
- `cam`: `{from, to, look, lookTo, fov, linear, sway}` or first person `{pov: {at:[x,z], yaw, pitch, pitchTo, eye, walk}}`.
- `chars`: `[{who, at:[x,z], to, rot, pose, face, head:[yaw,pitch], hold, phase, cadence, side}]`.
  - poses: `stand walk run wave talk shrug cry clap cheer sit kneel handsup hold phone slump point lie`; extras `rotTo` (turn), `nod`, `gaze`, `ease: "smooth"`
  - faces: `neutral smile happy sad worry surprise sleepy serious`
  - hold: `flowers phone bag`
- `props`: `[{type, at:[x,z(,y)], rot}]`: tree, lamp, car, pod, drone, table, chair, sign, poster, flowers, candles, bench, bed, nightstand, plant, fence (`len`), water (`w`, `d`: a pool with caustics and a rippling reflective surface).
- `fp`: first-person hands and a phone with a real UI: `{phone: lock|noservice|text|contact, data}`.
  - lock: `{time, date, line (alarm), charging, notif: {app, title, text}, clock}`
  - text (a chat): `{from, status, clock, msgs: [{text, me?}]}` (older `lines: [sender, message...]` still works)
  - contact: `{name, sub}`; noservice: `{title, sub}`
- On screen: `text` (caption), `title {text, hl}`, `label` and `place` (HUD), `clock`, `hud: false`, `hudTop`, `textAt`.
- Cuts and sound: `cut` (hard cut), `flash` (photo flash), `sfx: [{t, name}]` with `t` relative to the shot.

Sound is automatic: a mood pad, soft whooshes on cuts, a hum indoors, wind outdoors, footsteps for walkers, a tick as each caption lands. Add more with `sfx` (names in `kit/sfx.py`: notify, glitch, camera, heartbeat, buzz, impact, sparkle and more).

## Other stories

Copy the example and change the cast, sets, text and times. Ideas: waking up in the past, the last person awake in the city, a message from yourself, the day everyone's phones went silent. New props or sets go in `PROPS` and `BUILDERS` in `template.html`.

## Graphics stack (the quality bar for every 3D video)

Procedural noise, normal maps and roughness maps on road, pavement, plaster, wood and grass; ground-truth ambient occlusion (GTAO); soft PCF directional shadows from the sun or moon; skin subsurface scattering and Fresnel rim light; planar reflections on wet roads, glossy floors and water; animated water caustics; volumetric height fog with sun scattering; emissive bloom; ACES tone mapping; interior mapping (every facade window is a lit or dark room with parallax); alpha-masked leaves and chain-link fences; characters with walk, run, talk, shrug, cry, clap and cheer cycles, blinking, idle sway and swinging hair. Spec switches: `ao` (0 turns it off), `fog` (multiplier), `wet` (0 to 1, road reflections), `reflections: false`.

## Natural movement (per shot)

- `path: [[x,z],...]` on a char walks it along the line at a steady pace and turns it to face where it goes (use it along the pavement, not across the road). `moveFrom`/`moveDur` limit the walk to part of the shot; `hideAt` hides the char at a time (boards a bus).
- `seq: [{t, pose, hold, face}, ...]` changes pose over the shot with 0.35 s blends. Extra poses: `pickup` (crouch and reach down), `reach`, `recoil`. `sit` finds the height of the seat under the hips by itself. `hold: "bag"`.
- `items: [{type: "bag"|"orange"|"bus", pos, rot, hidden, phases: [{t, dur, fall|move|roll: {from, to}}]}]` are free props. `from`/`to` may be `"hand:<who>:<0|1>"` so a bag falls out of a hand or is lifted into one.
- `crowd: n` passers-by on the pavements (default 4 on street sets, 0 to turn off); `traffic: false` hides the moving cars. The first-person hands are plain mitts (no fingers).

## Street layout and collisions (check every shot against this)

- Road: x from -3.7 to 3.7 (lanes at x = -1.1 and 1.1; the bus stops at x = -2.45). Pavements: x -7.4..-3.8 and 3.8..7.4. Never put a person, bench or table at |x| < 3.9.
- Left pavement: lamps at x = -4.3 (z = 9, -2, -13, ...), trees at x = -6.4, cafe tables at x = -7.0 with chairs out to x = -5.9. The clear walking lane is x = -5.8 to -4.5 (walk at -4.85). A bench at the stop is `{"type":"bench","at":[-5.2,-1.0],"rot":90}` (faces the road, spans z -1.9..-0.1): paths there use x = -4.55.
- Room: the bed is centred at (-1.5, -2.6); its foot edge is z = -1.5. Its top is about 0.37 m high. To sit on it use a sitting pose at z = -1.66 (hips on the edge, thighs over it); to lie on it use `lie` at (-1.98, -2.32). Nightstand at (0.1, -3.55), plant at (2.7, -3.2).
- Characters are about 0.6 m wide: keep paths at least 0.5 m from every prop and from each other.
- When the story jumps years, add an aged cast entry for every recurring character (e.g. `herOld`: grey hair, glasses).

## Cinematic stack, round 2 (all on by default)

- Ground: pavements are the zero level and the road is sunk 0.22 m, so feet always stand on the surface they are on (`gAt` in the template does this for characters and items; props on the road such as cars are lowered in `car()`).
- Procedural architecture: every building gets a plinth, cornice, string course, pilasters, window sills, shutters, balconies with alpha-masked railings, setback tiers and rooftop equipment (water tanks, chimneys, AC units; solar panels, masts and landing pads in the future era). Repeated parts are instanced.
- Instanced foliage: meadow grass (14,000 clumps with wind and flowers), hedges, bushes, reeds, rocks, lily pads and every tree leaf card are single instanced draws.
- World dressing: bollards, hydrants, bins, planters with hedges, bikes, a post box, manholes, crosswalks, string lights, cafe umbrellas, a picnic.
- Flow maps: the water in `water` props advects ripples and foam along a procedural flow-map vector field (two-phase blend).
- Global illumination (approximate): the sky is baked to an environment map each time the light changes and lights every surface, plus a ground-bounce light and screen-space AO. This is not path-traced GI.
- Volumetric clouds: a ray-marched cloud layer in the sky that drifts and is lit by the sun (`clouds` 0..1 sets cover).
- God rays: radial light shafts from the sun through gaps in buildings and clouds (`godrays` strength). The sun sits behind street scenes (`sunBack`) so they show.
- Cinematic finish: subtle depth of field from the depth buffer (`dof`, per-shot `dof`), chromatic fringe, sharpen, split-toned grade, vignette (`vignette`), film grain (`grain`), dithering.

## Library: 156 characters and 200 props (use them in any story)

`skills/story/library/` has a catalog you can use without writing any 3D code. Pictures of everything with its name: `library/characters.png` and `library/items.png`.

- **Characters:** in the cast give a preset and override anything next to it: `"cast": {"hero": {"preset": "knight"}, "boss": {"preset": "wizard", "scale": 1.1}}`. Presets: chefs, doctors, firefighters, police, pilots, astronauts, pirates, farmers, mechanics, artists, knights, kings, wizards, witches, elves, dwarves, vikings, ninjas, cowboys, santa, angels, robots, aliens, athletes, musicians, kids, grandparents and more (names are in `library/chars.js`). Accessories you can set on any character: `hat` (chef tophat crown knight viking hood beanie pirate wizard witch cowboy headband hardhat santa bowler beret turban astronaut police pilot sailor grad headphones bunny cat horns halo antenna straw fez visor bandana laurel) with `hatColor`/`accent`; `faceGear` (beard longbeard rbeard mustache eyepatch sunglasses mask bandit ninja goggles monocle blush scar) with `faceColor`; `body` (cape backpack apron tie bowtie badge vest armor labcoat robe overalls wings quiver sash medal stripes tutu poncho toolbelt) with `bodyColor`; and a default `hold`.
- **Props:** 200 items in 6 groups (adventure, tool, food, drink, tech, misc): swords, axes, bows, shields, staffs, torches, a pistol, revolver, rifle, raygun and water gun, hammers, wrenches, shovels, apples, pizza, burgers, cake, ice cream, water bottles, mugs, potions, laptops, cameras, coins, gems, crowns, chests, umbrellas, trophies, guitars and more (names in `library/items.js`). Use a name anywhere: `"hold": "sword"` (in a hand), an `items` entry `{"type": "pizza_slice", "pos": [x, 0, z]}` (on the ground or moved by `phases`), or a set prop `{"type": "treasure_chest", "at": [x, z], "rot": 90, "scale": 1.5}`.
- **Add more:** edit `items.js` / `chars.js` (one line each), run `python3 skills/story/library/embed.py` (copies the library into `template.html`), then `python3 skills/story/library/gallery.py /tmp/gal` and build the two gallery specs it writes to check them.
- **Looking and doors:** a char can look at a world point: `"look": [x,y,z]` (or `look` inside a `seq` step, eased over 0.35 s). A `door` prop animates: `{"type":"door","at":[x,z],"rot":deg,"color":..,"glow":..,"keyAt":s,"openAt":s,"openDur":s,"closeAt":s,"stuck":true}`: a key appears in the lock, turns, the leaf swings open and light spills out. Stand in front of it at the lock (for a door at (x,z) turned `rot`, the lock is about 0.43 along its width) and use the `reach` pose.

## Sets, doors and options added later

- **Sets:** `vault` (bank vault), `school` (classroom; `variant:"bare"` hides the blackboard), `sparta` (variants `""` square with stoas, temple, olive trees; `yard` training yard; `hall` barracks with torches; `pass` narrow pass with a shield-wall of rocks, sea and distant camp fires; use `"era":"sparta"` for olive-green trees).
- **Props:** `board` (`lines`, `w`, `h`, `y`, `bg`, `ink`, `size`), `desk`, `shield` (lambda shield), `brazier`, `banner`, `dummy`.
- **Doors:** `kind: "bank"|"house"|"gate"` builds a real portico, porch or free-standing gate. Open doors show a ray-marched interior room (`inside: hall|bank|dark|shop`, `wall`, `floor`, `lamp`, `depth`). `number` and `sign` set the plate text. Keep doors at x = 8.35 (east side, in front of the facade plinth).
- **Paths:** `ease: "smooth"` eases walking in and out. Helpers for generators: `examples/storykit.py` (`act`, `cam`, `door`, `write`).
- **Examples:** `forgotten.story.json` (`gen_forgotten.py`, the newest, passes the solidity check), `mars.story.json` (`gen_mars.py`, also passes it), `last-person.story.json` (`gen_lastperson.py`, also passes it), `pompeii.story.json` (`gen_pompeii.py`, passes the solidity check), `titanic.story.json` (`gen_titanic.py`, also passes it), `richest-man.story.json` (`gen_richest.py`, also passes it), `kid-knows-everything.story.json` (`gen_kid.py`), `woke-up-in-sparta.story.json` (`gen_sparta.py`), `key-opens-everything.story.json` (`gen_key_chaos.py`).

## Solid bodies (physics rule: every body part and piece is solid)

The engine (`src/14b-solid-bodies.js`) keeps bodies solid by itself: arms are moved out of the head, body, legs, the other arm and furniture; knees and elbows bend one way; feet are planted and steps match the distance walked; sitting and lying find the real height of what is under them. What the spec has to get right:

- **Sitting:** give the place and `rot`, no `seat`. A bench faces its local +z (the back is behind); sit with the same `rot`. Bench top 0.29 m, `len` sets its length (2.5 seats two with something between them); keep two people 0.9 m apart or more. The hips must rest on the seat and the feet on the floor in front of it (beds too, also on `land`); `--check` reports anyone who "sits in the air". On a bed, look at one still from the side. To sit down on screen, end the `path` in front of the seat, set `at` to the seat and `rotEnd` to its `rot`; the move takes 0.8 s.
- **Spacing:** 0.6 m between standing people, 1.2 m or more when an arm reaches out, 1.6 m in front of a deep bow. Paths stay 0.5 m from props and people.
- **Hands on things:** `"touch": {"hand": 0|1|"both", "at": [x,y,z]}` in a `seq` step puts the hand (0 is their right) exactly there. For a handover give both people a `touch` at the same thing about 0.2 m apart, and change `hold` on both in the same step.
- **Held things:** `"holdHand": 0` holds in the right hand. Food, drinks, letters and notes stay level.
- **Timing:** `showAt` / `hideAt` show or hide a person at a time; `rotEnd` turns them at the end of a path.
- **Items on furniture:** `pos` y is the height of the surface (bench 0.29, dining table 0.605).
- **Faces:** two people talking look at a point a little in front of them, not straight at each other, or the camera only sees the side of a head.

`python3 skills/story/build.py <spec> --check` measures every shot about five times a second (limbs, own body, furniture, other people, passers-by, held things, items, floating, foot sliding, camera inside or blocked) and takes about 15 s. It must print 0 problems. `"noViewCheck": true` only turns off the test that the subject is visible, for a shot that looks past them on purpose. It cannot judge style: `--frames mid` (or `--frames 2.4,9.5`) saves one still per shot, so look at each one, and at several moments in every sitting, handover and contact shot. Stories made before this check (see Examples) fail it and need their spacing fixed before they are rendered again.

## Estate and mansion

`estate` (drive, lawns, front of a country house with its fountain; add `sportscar` props) and `mansion` (marble hall with red carpet, stairs and portrait; `"variant": "dining"` has a long table and 20 chairs). Props: `sportscar` (`color`), `goldchair`, `chandelier`, `fountain`, `topiary`. Items: `pizza_box`, `pizza_box_open`, `banknote`, `cash_stack`, `cash_pallet`, `gold_bar`, `steak_plate`, `gold_fork`.

## Ocean liner of 1912 (Titanic) and the open sea

Sets (forward is -z; use `noViewCheck` on wide sea shots): `ocean` (flat calm sea, water at y -0.7; add the props below), `deck` (boat deck, people between x -3 and 3.6, rail at x 4.2, sea 18 m below; `"variant": "board"` puts a boat level with the deck at x 5.6 with the rail open at z -2.6..2.6), `nest` (crow's nest, two people at x -0.65 and 0.65), `cabin` (variants: `""` bedroom with porthole and life ring, `radio` wireless room with six ice warnings, seat at (0, -2.6), `stairs` grand staircase whose clock shows the shot's time, `corridor`, `flood` corridor with water).

- `liner`: `{at:[x,z,y], rot, speed, pitch, pitchTo, sink, sinkTo, over, outAt, funnels, funnelColor, scale, smoke, boats}`. `pitch` is bow down in degrees, `sink` metres, `over` the seconds they take, `outAt` the second the lights fail. With `funnels: 1`, `scale: 0.62` and a red `funnelColor` it is a rescue ship. Use `shadowR: 170` when it is the subject.
- `lifeboat`: `{at:[x,z,y], rot, people, lamp, drift}`; floor at y 0; thwarts at z -3.3 + 1.1 i, seat people at x -0.5 and 0.5, z of the thwart + 0.03. `people` adds simple far-away figures. `iceberg`: `{at:[x,z,y], h, seed, speed}`.
- Cast presets: `gent_1912 lady_1912 ship_officer lookout_1912 wireless_operator emigrant_1912`. Item: `ice_block`. Pose `play_violin` with `"hold": "violin"` places both hands and moves the bow by itself; give the player 0.9 m on the left and right.

## Pompeii and Vesuvius

Sets (-z is toward the mountain): `pompeii` (street x -4.2..4.2, z 34..-41, arches at z 31.6 (sea gate) and -45; shop counters stand at x 3.6..4.2, stepping stones at z -13, fountain at (-3.35, -6.9), a plain wall for drawings at x -4.3, z -3.4..4.4; variants `""`, `ash` under pumice, `ruins` today), `campania` (hill 45 m over the plain, stand within 14 m of the origin, city 420 m away; `"variant": "ash"`; `"era": "gone"` removes the city; `shadowR` 400 wide, 26 close), `villa` (`""` painted bedroom with the bed where `room` has it, `bakery`).

- `volcano`: `{at:[x,z,y], h, r, look: green|ash|today, erupt, grow:[from,to], t0, over, height}`. In `pompeii` use at [-60,-1900,0], h 560, r 1500; in `campania` at [120,-2300,-45], h 620, r 1700. `surge`: `{at, to, t0, over, w, h, y0}` rolls down on the city. `pumice`: `{at:[x,z], n, w, d}` falling stones. `graffiti`: `{at:[x,z,y], rot, w, kind: ship|friend}`. `amphora`.
- Shot field `gloom: [from, to]` (0 to 1) is the darkness under an ash cloud, at any hour and in any set.
- Cast presets: `roman_man roman_senator roman_woman roman_baker roman_boy`; `hat: "pillow"`. Items: `roman_loaf clay_cup pumice_stone`.

## Empty city and power cuts

Shot field `power`: 0 to 1, or `[from, to]`, is the electricity in any set (windows, street lamps, string lights, ceiling lamps). In `roof` and `flat` the city goes out block by block.

- `street` variants: `open` (no cars at all), `empty` (abandoned cars with open doors at fixed places, papers), `wild` (the same cars, grass in the road, ivy). Abandoned cars stand at x -2.2..2.2, z 21, 13, 4.5, -3.5, -11, -19, -28, -37, -46: keep people and animals clear of them.
- `roof` (people x -6..6, z -2.6..4; city 24 m below toward -z), `flat` (`""` or `hers`: open window at x -1.5..1.5, y 0.8..2.5, z -4; window sill lamp at `[0.75, -3.95, 0.84]`; the outside wall is built, so the camera can pull out through the window to z -21), `market` (aisle x -1.25..1.25, z -13..5), `hallway` (x -1.3..1.3, put a `door` at `[0, -5.86]`).
- Props: `dinner` (table for two at `[0, -2.2]` in `flat`: sit at x -1 rot 90 and x 1 rot -90), `oillamp` (`at [x,z,y]`, `onAt`), `lonelight` (one lit window far away on its own building, `onAt`), `glowlight` (a moving warm light for a carried lantern), `tally` (day marks, `n`), `papernote` (`lines`), `pigeons` (`flyAt`), `deer` (`to`, `over`, `antlers`), `steam`, `cart`, `deadcar`, `drivecar` (`at`, `to`, `over`). Animals, the driven car and grass are not checked for collisions: look at them.

## Mars

- Land variants `mars` (red plain; keep people within x -3..3, pebbles start beyond; butterscotch day sky, blue sunset near 6:40 PM in the direction rot -133) and `marsgreen` (stand near the origin on a shelf; valley and lake 46 m below toward -z; blue sunset over the lake). Add `noViewCheck` on wide shots.
- `habitat`: inside the base, x -3.2..3.2, z -4..4, bed as in `room`, round window at x 1.3, y 1.6, z -4 (a person can look in from z -4.75), console along x 2.5..3.2, doorway at z 4 closed by the prop `hatch` (`openAt`, `over`).
- Props: `marsbase`, `rover` (`sunk`), `marsflag`, `footprints` (`path`, `kind: bare|boot`, `scale`, `step`), `sprout`, `duststorm` (with `gloom`), `colony` (`at`, `r`, `n`), `statue` (`lines: [[text, size]]`), `earthstar` (`at [x,z,y]`), `boulder`, `screen` (`lines: [[text, colour, size]]`, `blink`), `dustcover`, `deadplant`.
- Cast presets `mars_astronaut` (hat `marshelmet`, body `lifesupport`) and `mars_girl` (barefoot). On a shot's char: `visorAt` slides the visor open, `helmet: false` hides it. Item `mars_helmet` stands on the ground.
- A biome can bring its own sky table (`sky` in `BIOMES`, `MARS_TOD` in the source), drop into a valley (`drop`) and hold a `lake`.

## Everyday city: dog, rain, family photo

- `dog`: `{at:[x,z], rot, steps:[[t,"stand"|"sit"|"paws"]], wag, look:[yaw,pitch], bark:[t], color}` or running: `{path:[[x,z],...], t0, over, rotEnd}` (gallops above about 3 m/s). A dog that stays in place is solid for `--check`; a running one is not, so look at it. In front of someone on a bench: sit 0.98 m from the seat, `paws` (front paws on the lap, add `soft: true`) 0.82 m, arrive standing at 1.22 m. Sitting head top is about 0.95 m up; pet it with `touch`.
- `rain`: `{at:[x,z], w, d, n, stopAt, dry:[[x,z,radius,height]]}` (`dry` keeps drops out from under an umbrella). Shot field `wet` (0 to 1) wets the ground for that shot. Sounds `rain` (with `dur`) and `bark`. Item `big_umbrella` stays upright in a hand; start that person's `seq` at t -1 so the arm is already up.
- `familyphoto`: `{at:[x,z,y], rot, w, youAt}` (parents, a gap and the dog; `youAt` fades the missing person in), `lostdog`: `{at:[x,z,y], rot, w, name, line, line2}` poster. `hallway` variant `home` has a ceiling lamp, for people standing at the door.
- Handshake: stand 1.06 m apart, each 0.12 m to their own left, both `touch` with hand 0 at y 0.86, each 0.02 m short of the middle. See `gen_forgotten.py`.

## Landscapes and massed armies (`set: "land"`)

Use `set: "land"` with `variant` = a biome whenever a story has a real place: `laconia` (Eurotas valley: Taygetus west, Parnon east, olive groves, cypress, fields, river), `coast` (narrow pass, cliff west, sea east: Thermopylae), `steppe`, `desert`, `alpine`, `forest`, `wasteland` (scorched battlefield, craters, dead trees). Add a biome with one line in `BIOMES` in `template.html`. The terrain is a heightfield out to 2 km with mountains, rivers or sea, thousands of instanced trees, bushes, rocks and meadow grass; the camera far plane, fog, haze and shadow range switch automatically (`shadowR` per shot sets the shadow reach: 70 for ground level, 140 to 180 for crane shots).

- Landmarks (props, placed on the terrain): `town {at,r,n,temple}`, `fortress {at,s,style:'dome'|'keep',rot,flag}` (domes and minarets for Ottoman or Persian looks), `camp {at,r,n}` (tents and fires), `debris {at,w,d,n}` (broken spears, swords, shields), `stonewall {from,to}`.
- Armies: per-shot `armies: [{kind, at:[x,z], dir:deg, shape, rows, cols, n, gap, speed, banners, mounted, dust, colors}]`. `kind`: `hoplite persian knight turkic militia`; `shape`: `phalanx` (rows x cols), `wedge`, `column` (cols wide, n men), `horde` (random crowd in w x d). `mounted: true` puts every soldier on a horse. `speed` marches them (with dust). `dir` is the facing in degrees (180 faces -z). Hundreds to thousands are single draws, so use real numbers: 300 for the 300, 2,000 to 5,000 for a horde.
- Camera: a "big army" needs a crane or pan-out shot: start low behind the front rank and rise 40 to 100 m while the look point stays on the far end, so the whole mass shows. Add `noViewCheck` on those shots.
- Heights: `gAt` follows the terrain, so characters stand on the ground at any slope; keep characters on the flat core (within about 60 m of the origin).

## Pre-flight (do this before the first render, so the user never has to ask twice)

1. Write a one-line setting brief: real place, season, time of day, biome, landmarks, who is there and how many. Pick the set and biome from it; never use a generic square or street for a real place.
2. Every number in the script must be on screen: "an army" means hundreds or thousands of instances and one pan-out or crane shot that shows the whole mass.
3. Run `build.py <spec> --check`, then `--snap` a contact sheet at `res: 0.5` and look at every shot: subject visible, nothing floating or sunk, background matches the place, text readable.
4. Only then render on the PC, with a unique `out` name for tests.

## Requirements for every story video (checked by `preflight.py`, which `build.py` runs on every build)

**Look.** A real place gets a setting brief (place, season, time, biome, landmarks) and the matching `land` or period set, never a generic backdrop. Every number in the script is on screen (an army is 300+ instances, a horde thousands) and one wide shot shows the whole mass. Wide shots have foreground, midground and hazy background. Costumes, props and buildings fit the era; characters age across time jumps. Sun direction and sky agree across the shots of a scene.

**Story craft.** 60 to 85 s, 18 to 26 shots of 2.5 to 5 s. A hook in the first shot, one idea per caption (max about 3 words per second, at least 2.5 s on screen), a twist near the end, a still emotional last beat, and a closing question as the final caption. Facts are checked; legends are framed as legends.

**Staging.** Vary wide, medium and close (never three in a row at one size). Every shot has a camera move with a purpose (push-in, crane, reveal); no dead static frames. The subject is visible and identifiable in every shot, eyelines carry over a cut, and shots dissolve, never through black.

**Physics.** `--check` prints 0 problems: every body part, held thing and prop is solid and nothing passes through anything, a person's own body included, feet stand on the real ground height at any slope, characters sit on furniture, walk clear lanes, armies stay out of props. A prop held in a hand stays in the hand across a cut; doors open when the key turns.

**Process.** 1) setting brief and beat sheet, read back for sense. 2) build, fix every `pre-flight` line. 3) `--check`. 4) half-resolution contact sheet, look at every shot (subject visible, background matches the place, scale right, text readable, nothing clipping). 5) full render on the PC, then look at one frame per shot of the finished video before reporting it done. 6) give the YouTube title, description and hashtags.

## Animation clips (182 poses)

`pose` (and `seq` steps) accept the 20 base poses plus 160+ named clips defined as data in `CLIPS` in `src/14-animation-clips.js` (add one line to add a clip; the pre-flight rejects a pose name that does not exist). Families: idle and attitude (`hands_on_hips arms_crossed hands_behind at_ease attention proud_chest weight_left look_around shiver yawn ...`), gestures (`wave_small wave_big salute point_left point_up beckon stop_palm clap_slow fist_pump hand_on_heart thinking facepalm plead bow_deep curtsy ...`), emotions (`laugh angry furious scared_cower terrified surprised sad_head_down smug nervous tired_slump exhausted joy_jump awe ...`), gaits (`walk_tired walk_proud walk_sneak walk_march walk_limp walk_drunk walk_carry walk_scared run_sprint run_flee run_jog run_charge ...`), actions (`spear_thrust spear_ready shield_block sword_swing punch kick throw catch push pull lift climb jump_up fall_back duck crouch_hide peek drink eat write read dig hammer chop row sweep`), dance (`dance_sway dance_bounce dance_arms_up dance_spin march_in_place jumping_jacks victory_pose`), sitting (`sit_relaxed sit_lean_back sit_elbows_knees sit_hands_lap sit_attentive sit_slump sit_eat sit_write sit_laugh sit_cry sit_listen sit_talk`, the seat height is found automatically), kneeling and low (`kneel_pray kneel_plead kneel_look_up kneel_grieve crouch_low squat_inspect lunge`). A character that just stands gets its own idle automatically (`"still": true` keeps it frozen). Bending clips keep the feet planted.

## On-screen text rules

- The clock and place show only where they matter (a scene change, a time jump), never on every shot: set `time` for the light, and `clock: true` plus `place` on the shot where the viewer should read it (`storykit.hud_once` does this for generated stories).
- If another number is the point of the video, show that instead: `stat: {label, value, sub}` (for example `{label: "Spartans", value: "300", sub: "against 5,000"}`), highlighted in the HUD slot.
- Captions must match what is on screen and use the right word. Re-read every caption against the picture; `preflight.py` flags easily confused words (pass/past, its/it's, their/there, and more) so each is read for sense. Prefer an unambiguous word ("the narrow gate", "Thermopylae") to a homophone.
- The solidity check also fails a character standing inside a soldier of a massed army.

## Source layout (read only the part you need)

`template.html` is generated: edit the parts in `skills/story/src/` (joined in file-name order by `assemble.py`, which `build.py` runs automatically). `00-head.html` page and CSS, `01-imports.js`, `02-renderer-bloom.js`, `03-materials.js`, `04-graphics-stack.js` (noise, surfaces, foliage, water), `05-time-of-day.js`, `06-canvas-textures.js`, `07-props.js` (PROPS), `08-sets.js`, `09-procedural-architecture-stre.js` (street/room/doors), `10-the-classroom.js`, `11-ancient-sparta.js`, `12-landscapes.js` (BIOMES, terrain, landmarks, armies, BUILDERS), `12b-estate-and-mansion.js` (estate, mansion, sports car, chandelier, fountain), `12c-ocean-liner.js` (sea, liner, lifeboat, iceberg, deck, crow's nest, cabins), `12d-pompeii.js` (street, hill, villa, volcano, surge, pumice), `12e-empty-city.js` (power cuts, roof, flat, market, hallway, abandoned cars, pigeons, deer), `12f-mars.js` (Mars skies, base, habitat, colony, footprints), `12g-dog-and-rain.js` (dog, rain, family photo, lost-dog poster), `13-characters-a.js`, `13b-library.generated.js` (generated by `library/embed.py`, never edit), `13c-characters-b.js` (character rig, poses, `solvePose`), `14-animation-clips.js` (CLIPS, gaits, sitting), `14b-solid-bodies.js` (collision boxes, arm solver, seat height, held things), `15-first-person-hands-and-phone.js`, `16-the-timeline.js` (shots, HUD, `__chkAll` solidity check), `99-tail.html`. Search with grep before reading.
