# Broken Moon and friends

The source of four space games that run in a browser: Hangar, Broken Moon, Long Dusk and Ringfall. A hobby project, made with Claude.

Who made what else is in here: [CREDITS.md](CREDITS.md).

**Reuse:** the code is under the [MIT License](LICENSE), so you can use it freely. The story, characters, art and tunes are not, even where they sit inside code files: please ask first. Work by other people keeps its own licence.

To play one on your own computer, run `python3 -m http.server` in `bm/` (Broken Moon, with the others inside it), then open http://localhost:8000.

| Folder | What is in it |
|---|---|
| `sh/` | Game code. `sh/out/` is the Hangar page as it goes live |
| `sh/pad.js` | A controller in space and in the menus, laid out as it is on foot. Ringfall has its own small copy (`padR` in `rf/src.html`), and walking about aboard has `wPad` in `sh/walk.js` |
| `sh/look.js` | The look of each place in Hangar and Broken Moon: its film colour, the soft dark patches under stalls, people and parked ships, and the switches (`__g.LOOK`, then `__g.lookSet()`) that turn each part off to compare |
| `sh/stage.js` | The crew page in 3D: anybody in `CREW3` (`sh/walk.js`) and not in `ROUGH` stands there as their model, turned by dragging, and *See the painting* brings the picture back. Nobody whose model is still loading is shown as a flat picture, there or at the stalls: the picture is for people with no model, or whose model wouldn't load (`C3F`) |
| `sm/` | Star map, and `mk.sh`, which builds Hangar and Broken Moon |
| `bm/` | Broken Moon page as it goes live, plus the scripts that build it |
| `tp/` | Long Dusk (`src/salt.js` is the salt sea, `src/market.js` the night market, `src/glass.js` the glasshouse, `src/storm.js` the storm shelf, `src/haul.js` the inside of the Longer Haul; add a new place to `PLACES` in `src/places.js`; `src/blade.js` is the close-combat style and the swap; `src/sabre.js` is Barty's sabre moves, made by `rig/sabre.js`: change the poses there, then `node tp/rig/sabre.js`; `src/choir.js` is the Salvage Choir: their songs are in `SONGS`, a place puts them in its waves as `cso`, `cte`, `cba` and `cca`, and `choir: 1` leaves beaten raiders lying about for a cantor to wake; `src/herd.js` is the wildlife, and a place gets some with `herds: [[stop, how many, 1 for the old one too]]`; `light/` works out the glasshouse's and night market's bounced light and packs each with its surfaces into `out/glasslight.js` and `out/marketlight.js`) |
| `c3/full/` | The crew's 3D models at full size. `node c3/pack/pack.mjs` turns them into the small copies the games load (`barty.js`, `teo3d.js` and so on, in `sh/out/` and `bm/`, and in `tp/out/` for the ones in Long Dusk), and checks that no number changed. Never edit the small copies |
| `rf/` | Ringfall |
| `crew/` | Portraits used in the games |
| `pl/`, `am/` | The talking portraits, and the page top that Broken Moon is built on |
| `check/` | Opens and plays every game |

## Surfaces in the glasshouse

All three are from [Poly Haven](https://polyhaven.com/license), CC0: free for any use, no credit required.

- `rock_05` and `aerial_grass_rock`, from the npm package `aframe-enviropacks` 0.10.0
- `concrete_wall_003`, from the npm package `@nice2dev/assets-2d` 1.2.0

If you move walls, beds, plants or the sun in the glasshouse, work the light out again: `node tp/light/scene.js`, then `tp/light/light.py`, then `tp/light/pack.py` (each says how at the top), then `bash tp/build.sh`.

## Surfaces in the night market

Both are CC0: free for any use, no credit required.

- `weathered_brown_planks`, from [Poly Haven](https://polyhaven.com/license), in the npm package `@nice2dev/assets-2d` 1.2.0
- `Snow003`, from [ambientCG](https://docs.ambientcg.com/license/), in the npm package `aframe-enviropacks` 0.10.0

If you move stalls, lamps, crates or ice in the night market, work the light out again: `node tp/light/scene.js <three.min.js> <folder> market`, then `tp/light/lamps.py`, then `python3 tp/light/packmarket.py <light folder> <surfaces folder> tp/out/marketlight.js 1.3`, then `bash tp/build.sh`.

## Surfaces on the sunset shore, the salt sea and the storm shelf

All are CC0: free for any use, no credit required, and all come from the npm package `aframe-enviropacks` 0.10.0.

- `sandstone_cracks` (the shore's salt), `rock_05` (the shore's columns and cliffs, rust and boulders in the other two) and `aerial_grass_rock` (the storm shelf's grass), from [Poly Haven](https://polyhaven.com/license)
- `Snow003` (bumps in the salt sea's salt), from [ambientCG](https://docs.ambientcg.com/license/)

If you move ground, wrecks, columns, decks or the sun in one of these, work its light out again. For the shore (`salt` and `storm` work the same way): `node tp/light/scene.js <three.min.js> <folder> dusk`, then `python3 tp/light/open.py dusk <folder> <folder> 256 128`, then `python3 tp/light/packopen.py dusk <folder> <surfaces folder> tp/out/dusklight.js`, then `bash tp/build.sh`. It takes about a minute a place. Each place's file (`dusklight.js`, `saltlight.js`, `stormlight.js`) has to sit beside Long Dusk's page, in the Hangar and Broken Moon too.

## Drawing with WebGPU

Long Dusk, the Hangar and Broken Moon draw with WebGPU on computers and iPads that have it. Phones (a touch device whose screen, not window, is under 600 points on its short side) start on WebGL, which was faster in Long Dusk on an iPhone 14 Pro. Players can switch either way on the Rookery's home page or Long Dusk's pause screen. The button shows which way is really in use, and the choice stays on that device (`DRAW` in `tp/src/gpu.js`, `localStorage.webgpu`). Without WebGPU, or if it stops, the games go back to WebGL. Add `?gl` to the address, or set `window.LDGPU=false` before the game's script, to use WebGL. `tp/src/gpu.js` does the drawing for all three and takes the same calls as three.js's renderer, so the rest of each game doesn't change. `bm/webgpu.py` puts it into the Hangar and Broken Moon. The star map and Ringfall stay on WebGL.

`gpushaders.js` has to sit beside Long Dusk's page, and both `gpushaders.js` and `hangshaders.js` beside the Hangar's and Broken Moon's.

Shaders are still written once, in GLSL. After changing any of them, make the WebGPU versions again (`check/check.sh` fails if one is missing). `<naga>` comes from `cargo install naga-cli`:

- Long Dusk: `node tp/gpu/dump.js shaders.json`, then `python3 tp/gpu/translate.py shaders.json <naga> tp/out/gpushaders.js`
- Hangar and Broken Moon: `node sh/gpu/dump.js shaders.json`, then `python3 tp/gpu/translate.py shaders.json <naga> sh/out/hangshaders.js`

The glasshouse has thousands of extra plants that only WebGPU draws, so phones don't get them. `lots()` in `tp/src/glass.js` hands the graphics card the whole list once, and `R.sift()` in `tp/src/gpu.js` has it pick, every frame, which are in view and which shape each one gets. Plants change shape and end at slightly different distances, growing or sinking as they do, so you never see one pop. It costs the main processor nothing, however long the list is.

The salt sea's low fog is `mist()` in `tp/src/core.js`: for every pixel, the sky and water included, it walks along the line of sight and adds up the fog standing in the air there, so there are no extra layers to draw. It's thinner on robots, animals and the crew so they never hide in it. Anything new on the salt sea has to go through `haze()` or `mist()`, or it shows as a hole in the fog.

The rest of Long Dusk's look, and where to find it:

- `tp/src/lens.js`: shading in corners, sun glare and brightness that settles by itself (`LENS`), the stored picture of the place that robots' shells reflect (`BALL`), and the slash of ink from one place to the next (`INK`, drawn at the end of `fiM` in `tp/src/view.js`, to match `sh/change.js`). `LENS.usual` holds each place's normal brightness, so measure it again after a big change to a place's light. `LENS` and `BALL` are off on phones.
- `tp/src/core.js`: shadows that soften with distance (`shW`, off on phones), three-step shading on the crew (`triH`), the ground fading into the sky far off (`edK`), and plants leaning away from legs (`leanA`, `leanN`).
- `PACE` in `tp/src/view.js` remembers the sharpness that suited the device last time (`localStorage.ldsharp`).

`tp/gpu/dump.js` has to draw anything new at least once, or WebGPU has no shader for it.

The last step writes most loops out in full, because loops in WebGPU shaders ran about 2.6 times slower than WebGL on an iPhone 14 Pro.

The Longer Haul (`tp/src/haul.js`) is a place made of rooms. Rooms (`RM`), doors (`DR`), pillars, beds, robot hatches and who attacks (`z`) are lists at the top and bottom of the file. Everything is laid out flat, then bent on to the ring by `at()`, and `turn()` leans the player, robots and camera to match. `rooms:1` on a place switches off the outdoor raiders' fence and keeps the camera inside the walls; `begin`, `exit`, `vent`, `solid`, `top` and `grav` say when a fight starts, when the job ends, where robots drop from, what stops a shot, how high the ceiling is and how strong gravity is.

How hard the jobs are climbs through each chapter. In space it's each mission's `lv` (how hard raiders hit) and `r` (who comes, wave by wave) in `sh/missions.js` and `sh/story.js`; on foot it's `hard` in `tp/src/places.js`. If you move a job in `WAY`, look at these too.

The star map draws the wormhole as a bent line between the two places marked `mouth` in `PLACES` (`sh/home.js`). It shows once the wormhole jobs are open (`wormOpen` in `sh/worm.js`).

The black hole in Late Arrivals is `sh/late.js`. Its sky follows each ray of light through curved space (`pre` and `fn` in `WLD.late`, added to the shader in `skyM`), and a black ball in the middle runs the same shader so that ships behind it are hidden. `LTG` lists the ships and the raiders that come with them. A place whose star isn't in `sm/mapdata.js` gives its own position as `xyz` in `PLACES`. `sh/late_pic.js` is its picture on the missions page.

Build both games with `bash sm/mk.sh`. Make changes in the source, never in the built pages (`sh/out/index.html`, and `index.html`, `src.html`, `gal.html` and `game.js` in `bm/`): the next build replaces them. The scripts expect the folders under `/home/claude`; `check/check.sh` links them there.

Before anything goes live, run `bash check/check.sh`. It rebuilds every game, fails if the built pages didn't match the source, then plays each game and checks saving. It also runs on every pull request, in five parts side by side (`check/check.sh near`, `far`, `webgpu`, `games` and `looks`). To run one test: `node check/play.js "long dusk"`.

## The light in the hangars and on Long Street

Broken Moon has one menu, one pause menu and one settings page, all in `sh/menu.js` (the Hangar skips that file and keeps its own pages). A page listed in `keeps` opens over the walk and leaves it running; anything else ends the walk, and `BACK` remembers the spot. Long Dusk and Ringfall, when opened with `one` in the address, don't draw a pause of their own: they post `pause` to the page around them and get `on`, `over`, `back`, `who`, `photo`, `shot` or `set` back. On Long Dusk's own page nothing changes. A new setting is one `row(…)` in `sets()`.

The buttons mean the same on foot and in space: Shift or B is dash and boost, F, right click or X is strike and missile, Space or A is jump and drift, E or LT is the skill, Q or LB is the big move, click or RT fires, Esc or Start pauses. On a touch screen each one also sits in the same spot (`.b` in `tp/src/ui.html`, `#pad` and `#sk` in `bm/post.py`), so move both together. The design classes, the archive and the jump controls on the ships page are test tools, hidden until Test tools is switched on in Settings (`SAVE.tools`); the Hangar always shows them. A new fight on foot needs a picture: add a 224 pixel square to the strip `FOOTU` in `sh/home.js`, with the person on the right, and its place to `FOOTP`.

All sound is made in code when it first starts, except the crew's voices in Long Dusk (below). `sh/kit.js` is the shared workshop: drums, blasts, echo, the mix, and a small pattern language for music, explained above `K.band`. `sh/sound.js` is flying, `tp/src/snd.js` is Long Dusk, and `snd` in `rf/src.html` is Ringfall. Every tune has four strengths that follow the fight: `SONG` in `sh/sound.js`, `TUNES` in `tp/src/snd.js` and `SONGS` in `rf/src.html` (First contact's own is `X.play`). A tune is about two minutes long: `F` is its form, one letter for each eight bars, and `X` says what each letter changes. The settings page has a switch for old or new tunes (`SAVE.oldTunes`, sent to the other games as `old`): the old ones are the players in `sh/music.js`, and `before` in `tp/src/snd.js` and `rf/src.html`. Sounds come from left or right of the camera, and are mixed so a small speaker still carries them. Paused means silent, and the ship's sound sleeps while a fight on foot or Ringfall is open. `SX.set(false)` brings back the old sound of flying, to compare. Ringfall is built from `rf/src.html` by `bm/scifi2.py`, which puts the kit in at `/*KIT*/`; `rf/index.html` is a built page too.

Short voice sounds (a grunt, a hmm, a sigh) are clips in `tp/voice`, one folder a person, named by kind and number. After changing any, run `python3 tp/voice/pack.py`, then `bash tp/build.sh`. `tp/src/voice.js` plays them, and says how long each kind rests so nobody chatters. Only Barty has a voice so far. Someone without a folder stays silent.

What shiny things reflect is a small picture all round, taken once in each place by `sh/mirror.js`. `LOOK.mirror` turns it off, to compare. Anything that moves or flies off must be hidden while it is taken.

The crew are shaded in three flat steps (`tri3` in `sh/walk.js`): lit, half and shade. `TRI` is how strong it is, from 0 to 1. `LOOK.steps` turns it off, to compare.

One place turns into the next behind a slash of ink, in `sh/change.js`. It follows `#fade`, so anything that changes the place only has to turn `#fade` on and off as before. `LOOK.change` turns it off, to compare.

An effect that first shows in the middle of a fight must be on the list in `sh/ready.js`, or the game stutters the first time it is drawn. The check fails if one is missing.

Rocks out of view are left out of each picture by `sh/rocks.js`. A new lot of rocks joins in by being in `AST`, `ICE` or `BLT`. `LOOK.rocks` turns it off, to compare.

The moving parts of ships are in `sh/lively.js`, and only change how things look. Every engine has a turning point (`e.nz`, made in `add`) that its plume hangs from, and `swivel` turns them to where the exhaust has to go to turn the ship. A ship built with `eng()` in `sh/ships.src.js` has its nozzles moved to the end of its shape (`nozLast`), so they can be drawn apart from the hull and turn too; ships that ripple only turn their plumes. `liftOff` is the take-off from home: `LFT` is when it goes and `LEND` when the flight starts. The walk-in Longshore is a model of its own, and `lsLive` makes it copy your ship. `breakUp` cuts an exploding ship's own shape into five pieces (`cuts`, done once for each kind of ship), and `bits` moves them.

Shots, guns, hits, missiles and explosions share the four lamps every hull and rock already answers to (`sh/marks.js`, `glowAdd`), and shots leave scorch marks (`scorch`), boxes laid over the picture's depth, so they fit any shape. Long Dusk has its own in `tp/src/marks.js`: up to six lights added in `haze()`, scorch marks, and footprints where a place has `prints` above 0. `LOOK.glow` and `LOOK.marks`, or `FXO.glow` and `FXO.marks` in Long Dusk, turn them off.

Feet stay where they land. `GAIT` in `tp/src/anim.js` (the men, on foot and at home), `STEP` in `tp/src/bots.js` (robots) and `herdGait` in `tp/src/herd.js` (baskers) turn a speed into how long a foot is down, how far the body goes over it and how fast the legs go round. The three belong together: change one alone and the feet slide, and the check fails.

The moves in between are in `tp/src/anim.js`, and shared by the walk around the Hangar. Standing still, each foot keeps its place on the ground while he turns over it, and steps back under him once it is too far out (`stand`). `weigh` lays springs over the finished pose: he leans into a start and back against a stop, rocks away from a hit (`AC.hit`), and pushes off the ground in a jump that still starts at once (`AC.hop`). None of it changes how fast he moves or when a blow lands. It needs `yaw`, `vx` and `vz` from whoever calls `step`; without them it stays off, as in the menu. `CARRY` is how the sabre and the spanner are held on the run, and `DOWN` is how each man loses.

Loose hair hangs on a spring (`hair` in `tp/src/pose.js`, with a copy in `sh/barty_pose.js`: change both). `looseHair` in `tp/src/faces.js` works out which hair is loose when a model loads, by its colour and how far it stands off the skull, and keeps the answer in the last joint number, from 128 up. A new head only needs its hair colour in `EYES`. Coat tails hang on springs in the same file, and take the joints `tailc`, `sidec`, `tailm` and `tailmb` if a model has them.

What people do at home when nobody's asking is in `sh/habits.js`: habits (the poses are `HAB` in `sh/barty_moves.js`), strolls near where they live, sitting down and getting up, and what your hands do at the soup, reactor, bench and plant. A new seat needs nothing special: the way to it is found round the furniture, and if there's no way it is a plain cut.

Faces (blinks, the glint and depth in the eyes, glow on skin, shine in hair, lips that part when they talk) are in `tp/src/faces.js` for all three games. A new or changed head needs its line in `EYES` measured again: `node tp/face/measure.js` draws the pictures to read it from. `FACEON.value` (`LOOK.faces`) turns it off.

The four stars on the way to the Last Orders (Ran, Spares, Boomerang and Vega) each have a sky of their own. `LKS` in `sh/skies.js` holds their settings and what stands in space there; the sky itself is drawn in `sh/atstar.js`. The same settings are used for the mission and for the Rookery parked there.

The light in the four hangar homes and on Long Street is worked out once and kept in `sh/out/light_<home>.js`, one file each, loaded when you move in and let go when you leave. `sh/homelight.js` and `sh/townlight.js` look it up. `LOOK.light` in `sh/look.js` turns it off, to compare.

After changing the shape of a hangar or the street, work it out again (about 90 seconds a hangar and a minute for the street on four cores; needs `pip install numpy pillow embreex`), then run `bash sm/mk.sh`:

```
node sh/homelight/scene.js /tmp/hl
python3 sh/homelight/light.py /tmp/hl/rookery sh/out/light_rookery.js 128
python3 sh/homelight/town.py /tmp/hl/rookdrum <folder of surface pictures> sh/out/light_rookdrum.js 80
```

The hangars wear the same surfaces as the ship's rooms. The street has three of its own, all CC0: free for any use, no credit required.

- `sandstone_cracks` and `aerial_grass_rock`, from [Poly Haven](https://polyhaven.com/license), in the npm package `aframe-enviropacks` 0.10.0
- `brick_4`, from [Poly Haven](https://polyhaven.com/license), in the npm package `@nice2dev/assets-2d` 1.2.0

## The ship's rooms

"Step inside" beside the ship in the Hangar opens the galley, and a sliding door at the end of its passage leads to the engine room. A ladder beside the passage goes up through an open hatch to the cockpit. The two sit one above the other, so each can be seen from the other through the hatch. All three are our own models: nothing from Atlas (World Labs) is in them.

- `sh/ship_geo.js` is the kit they are built from. `sh/galley_geo.js`, `sh/engine_geo.js` and `sh/cockpit_geo.js` build every surface, in metres. `sh/galley.js` draws them and handles walking, the door, the ladder, and stepping in and out.
- The light is worked out once and kept in `sh/out/galleylight.js`, `sh/out/enginelight.js` and `sh/out/cockpitlight.js`. After changing a room's shape, work that room out again (about 80 seconds for the galley and 3 minutes for the engine room and 1 for the cockpit on four cores; needs `pip install numpy scipy pillow embreex`), then run `bash sm/mk.sh`. A change to `sh/ship_geo.js` means doing all three:

```
node sh/galley/scene.js galley /tmp/gal
python3 sh/galley/light.py /tmp/gal 256 3
python3 sh/galley/pack.py /tmp/gal <folder of surface pictures> sh/out/galleylight.js

node sh/galley/scene.js engine /tmp/eng
python3 sh/galley/light.py /tmp/eng 256 3
python3 sh/galley/pack.py /tmp/eng - sh/out/enginelight.js

node sh/galley/scene.js cockpit /tmp/cok
python3 sh/galley/light.py /tmp/cok 256 3
python3 sh/galley/pack.py /tmp/cok - sh/out/cockpitlight.js
```

The four surface pictures are all CC0: free for any use, no credit required.

- `green_metal_rust` and `concrete_floor_worn_001`, from [Poly Haven](https://polyhaven.com/license), in the npm package `@nice2dev/assets-2d` 1.2.0
- `Wood027` and `Metal009`, from [ambientCG](https://docs.ambientcg.com/license/), in the npm package `aframe-enviropacks` 0.10.0
