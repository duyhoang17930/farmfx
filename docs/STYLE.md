# Art direction: top-down 3/4

farmfx draws for **2D top-down farming games seen at a 3/4 angle**: the camera looks down at the ground from above and
a little in front, so the ground is a flat map of tiles, and everything standing on it (crops, trees, animals,
buildings, people) shows its **front and its top** at once. It's the look of the cozy farming-sim genre. Generic
genre conventions are fine; never copy a specific game's sprites, characters, palettes, UI or logos.

## The grid

- **One tile is 16 x 16 px.** Everything is sized in tiles. A crop fills one tile, a bush one, a tree 2 x 3 (trunk on
  one tile, canopy spilling over the ones around it), a chicken about one tile, a cow 2 x 2, a person about 1 wide and
  1.5 tall, a small building 3 x 3 to 5 x 4.
- **The reference body is the player.** `player/idle` inks 13 x 23 px (hat included); the bare stock actor
  (`stockActor()`, k = 1) is 12 x 19. Measure new people, animals and props against it, not against a number in a doc:

  | thing | ink size (px) | in tiles |
  |---|---|---|
  | player, villager (`player/*`, `characters/*`) | 12-13 x 19-25 | 1 x 1.5 |
  | pine, oak | ~30 x 48 | 2 x 3 |
  | cow | ~39 x 30 | 2.5 x 2 |

- **Effects are authored at 2x, placed at 1x.** Effects with `actor: 2` are drawn round a 24 x 38 stock actor, twice
  the world scale, so a spell reads in a preview. In a 1x scene, give them the 2x actor and `drawScale: 0.5`: the
  painter rasterises their shapes again at half size, one screen pixel per pixel (never a resample), so they sit at
  the player's size with 1 px detail. `drawScale` is a placement option like `x`, `y`, `flip`; effects can't use it.
- **Inventory icons are half the hand-held size.** Weapons, equipment and tools are drawn to be held (20-30 px).
  Where they sit beside items (a shop shelf, a bag), draw them at `drawScale: 0.5`, about 12 x 15 px, the size of
  the 10 x 10 item icons.
- **Big means more detail, not bigger blocks.** A sprite drawn bigger (a boss at 1.9x, a cave mouth, a town hall)
  must keep the texel density of the small sprites round it: no area wider than 5 x 5 px of one flat color.
  Creatures get this from `detailSlabs()` (material per family: cracks, grain, scales, facets, bubbles, folds,
  wraps); buildings, machines and gear from `withSurfaceDetail()` (material picked from the fill's color), both in
  `_kit/surface-detail.js`.
- **Canvases are whole tiles**: 16, 32, 48, 64... wide and tall, with room for what pokes out of the footprint (a
  canopy, a raised wing, flying soil).
- **The origin is where the thing stands on the ground**: x in the middle of its footprint, y = 0 where its base meets
  the ground, which sits 4 px above the footprint's front edge. So a one-tile footprint spans x -8..+8 and y -12..+4
  around the origin. For a one-tile crop on a 32 x 48 canvas, `origin: [16, 40]`. Engines line that point up with
  the tile (tile's left edge + 8, top edge + 12).
- **Depth sorts by y.** Anything that stands is drawn so its ground contact is at y = 0 and taller parts go up from
  there; a game draws things in order of their y.

## Terrain

- **Coasts are one line.** Shore tiles round their outer corners (radius 11), curve the inner ones, let the
  waterline wander 2-3 px in world space and ride it with a 1 px foam line; the water side is transparent, so the
  water layer (the map's sea with its shallows) shows through the curve. A coast facing the camera shows a short
  earth face under its lip.
- **Big floors drift.** Every open floor mixes a slow noise a few tiles across into its tone choice, and scatters
  3-5 kinds of 1 px detail (pebbles, cracks, tufts or ridges, hollows) on a 12 px hash grid that ignores tile seams:
  `groundDecal()` in `_kit/world-terrain.js`. Floors of slabs drift slab by slab.
- **Roads bend.** Path tiles wander at the verge, round the outside of a turn (radius 6) and fillet the grass
  corners of a crossing (radius 4), so roads never meet at a ruled right angle.

## The view

- **Ground is a plan.** Soil, water, paths, puddles, wet patches and furrows lie flat: they're shapes on the floor,
  seen from above, drawn as tiles or blobs, not as a horizon. There's no floor line, no sky behind the ground.
- **Standing things show front and top.** A box shows its front face and a lighter top face above it; a stump shows
  its rings on top; a crop's leaves are seen from slightly above; a pot shows its rim as an ellipse.
- **Round things on the ground are flattened.** A circle on the floor is an ellipse about twice as wide as it is tall
  (ry = rx / 2): rings, shadows, ripples, splashes, the mound of a crop.
- **Contact shadows, not cast shadows.** Under anything that stands, a soft dark ellipse (about the footprint's width,
  a quarter as tall), darker in the middle, nudged 1-2 px right (light from the top-left): `groundShadow()`. Flat
  things (rugs, tracks, wall hangings) and things that fly or swim have none. When something jumps, its shadow stays on the ground and shrinks.
- **Animals and people face four ways**: down (towards the camera), up (away), and sideways (draw right, flip for
  left). An asset that only does one direction says so in its `desc` and faces down or right.
- **Things fall towards the bottom of the screen** in screen space, but particles that land do so on the ground near
  where they started, not on a floor line: give each one its own landing y (its own depth).

## Light, color, line

- **Light from the top-left**, always. Tops and left sides catch it, right sides and undersides go one or two steps
  darker.
- **Warm, saturated, friendly colors**, 3 to 5 shades per material, hue-shifted: shadows lean cooler and towards
  purple or blue, highlights warmer and towards yellow. Avoid pure black and pure grey.
- **Colored outlines.** A 1 px outline one or two steps darker than the color it wraps (dark brown round soil and
  wood, dark green round leaves), never flat black. Don't make a rim by drawing a dark shape and a lighter one 2 px
  inside it (that rim is 2 px); fill the shape and stroke it, as `plate()` in `_kit/art.js` does. Inner detail lines are softer still. Drop the outline where a
  highlight touches the edge.
- **Who gets an outline.** Anything you can walk up to (people, creatures, chests, traps, altars, buildings,
  machines, boats, doors) has the 1 px colored outline; `outlineRim()` in `_kit/surface-detail.js` inks the rim of
  a finished sprite where it is missing (buildings, machines, dungeon and exploration props go through it). Ground
  (floors, grass, paths, water) has none, so the two layers never merge. Threads (lines, hooks) and glowing or
  underwater things are the exceptions.
- **Clean shapes at 1x.** No anti-aliasing noise, no lone pixels inside shapes, no gradients: hard ramp steps. Dither
  only for translucent things (water, mist, shadows) or big soft surfaces.
- **Dark biomes step back.** Where fights happen (dungeon, graveyard, volcano, swamp, crystal caves) the floor's
  tones sit close together with little color, so the cast stands off it: dungeon and swamp floors go darker,
  graveyard and volcano floors go to pale fog and grey ash (their cast is dark). `CALM` in `_kit/world-terrain.js`.
  Enemies and bosses get a rim light on their lit edges (`rimLight()`), so they read on any floor.
- **Goods on slate.** Item icons are shown on a neutral cool slate (`tiles/display-mat`, `#262b38`), not on wood or
  brick: brown swallows wood, leather, copper and soil icons.
- **Light buffer sparingly.** Farm daylight is mostly color. Keep glow for things that really glow: sparkles,
  fireflies, lanterns, magic, the ripe twinkle.

## Effects: one way to render

Every effect mixes three things: opaque pixels, translucent volumes and light. Keep each in its lane so a sheet of
effects reads as one set.

- **Light falls off in steps.** `glow`, `glowLine` and `glowRing` quantize their falloff into 4 levels (the faint
  tail under the first level stays smooth) and dither
  between them (4 x 4 Bayer), so a flash or a bloom is a few hard rings, never a smooth airbrushed gradient. Don't
  rebuild a smooth glow by stacking many small ones.
- **Veils and darkening are banded too.** A screen-darkening veil or a big soft area picks its alpha from 2 or 3
  levels, not a continuous ramp. The painter enforces it: `blend`/`disc` alpha lands on steps of 1/6 (fainter than
  the first step is dithered), added light on steps of 1/16 of its color with Bayer dither between steps, so no
  effect can airbrush, whatever amounts it asks for.
- **No pure black, enforced.** Any color darker than `#161122` per channel is lifted to that floor (a deep cool
  violet) by the painter. Soot, scorch and shadow colors should still be picked warm-dark or violet-dark on purpose.
- **Glow belongs to the engine.** The `light` buffer is separate from color: in a game, feed it to the engine's
  lights or bloom (Unity URP 2D lights, Godot Light2D) instead of baking it in. Previews and the map composite it.
- **Translucent volumes** (smoke, gas, vapour, mist) use `blend`/`disc` with a flat alpha per puff; their edges come
  from overlapping puffs, and each volume needs a readable silhouette: a lit rim or a darker outline row, not just
  a fade.
- **Small bits come from one box.** Dust, stones, leaves, drops, coins, hearts, floor rings and rays are drawn by
  `_kit/fx-bits.js`. They go away by shrinking, not by dithering out, and `cloud()` merges puffs into one volume with a
  single rim, a lit cap on every lump and a shaded underside.
- **Gear and bosses are built from solids.** `_kit/forge.js` works out rods, balls, slabs and cut stones pixel by pixel:
  light from the top left, a bevel, one pixel of outline at any angle. Weapons and tools share the metals in
  `_kit/metals.js`; each boss has its own colours and painter in `_kit/boss-art.js`. A tool is laid out along its handle
  (`axis()`), so a slanted tool has a slanted head; only what obeys gravity, a flame or a drip, stays upright. Bosses hang
  their weight to one side and sway from the ground up (`bossBend`), never the whole figure at once.
- **Sizes are shared.** The farmer is about 30 px tall; armor, tools and weapons about 30 px, stations about 44 px wide,
  houses about 70. Gear and stations are laid out larger and drawn through `Scaled` (`_kit/scaled.js`), which works the
  shape out at its final size, so outlines stay one pixel. Machine parts (cabinets, drums, domes, fires, cogs) are in
  `_kit/machine-art.js`.
- **Windows are parchment in a honey-wood frame.** `_kit/farm-ui.js` has the frame, ribbon, slot, button and gauge. Text
  is dark ink on paper, light on a coloured button; green is the chosen or good answer, red closes or warns.
- **Cooling fire leaves the fire ramp.** Flame puffs past orange turn translucent and drift into the smoke ramp;
  they never linger as hard saturated red discs.
- **One pixel size.** Detail is 1 px at the effect's scale. No 2 x 2 or larger "fat pixels" mixed in with 1 px ones.
- **Contrast with the ground it sits on.** An effect drawn on the floor must read on grass, sand and stone; check
  it on the `field` backdrop, not only on `ground`. Gas on grass needs a hue the grass doesn't have.

## Motion

- **Gentle and readable.** Idle loops breathe and sway (1 to 2 px), crops and grass sway in the wind on whole-loop
  sine waves, animals blink and look about.
- **Pops and squash.** Growing, harvesting, picking up: a squash-and-stretch pop, a little bounce, a sparkle.
- **12 fps feel for bodies** (poses hold on 12 fps steps), particles at full rate.
- **Loops for anything that lives on the map**, one-shots for actions and feedback.

## Previews

Render on the `field` backdrop (`bg: "field"`): grass seen from above with a faint dotted 16 px tile grid, so size and
footing are easy to judge. Sprite sheets stay transparent: the game draws the ground.

## Dungeon parts

`_kit/dungeon-art.js` draws what stands in a dungeon from the forge and machine parts. Anything set in the floor starts
from `bed`, a stone rim seen from above with a front lip, so traps, switches and rune floors read as lying flat. The
parts are laid out a little large and drawn through `Scaled(p, .9)` to sit beside the doors and chests.

`dungeon-floor`, `cracked-floor` and `dungeon-wall` lay their stones in world pixels: pass `tileX` and `tileY`. On a wall,
`edges` names the sides that join more wall: leave out `N` for a coping on top, and `S` for a shadow at the foot.

## Skills

`_kit/skill-art.js` holds the cast skills, one entry each: element, length, canvas, when it lands (`hit`, a share of the
length, which becomes the `contact` and `damage` events), and a painter. `back` draws what belongs behind the actor. All
of them share one ground plane (circles squashed by .45) and an actor about 30 px tall; anything aimed goes right, so
mirror it with `flip`. `ELEMENTS` has a ramp per element, which the skill and its badge both use.

Every cast skill has a badge under `skills/active/` with the same name, drawn in `_kit/skill-glyphs.js`. Cast skills get
square badges, passive ones round badges.

### Spell schools

`_kit/spells.js` lists the spells of the schools: seven elements with three branches of three spells, then psychic, plant,
healing, blessing, shadow, curse, undead, poison, demon, summoning, space, sound, chaos and time, whose branches vary in length.
The painters are in `_kit/spells/<school>.js` (`grace.js` has both healing and blessing), in the format of the skills above.
They share `_kit/spells/kit.js` (thick lightning, bodies of fire, chains, panes, wings, magic circles, a person's outline)
and `_kit/spells/figures.js` (great hands, vines, portals, rifts, medals, notes).
Animals, people and buildings are built with `_kit/spells/sculpt.js`: list the parts back to front (`limb`, `mass`, `orb`,
`flat`) and `sculpt` lights each as a volume, darkens the seams and outlines only the whole. Don't outline the parts one by
one: that makes a jointed doll. Ready-made ones are in `creatures.js` (beasts, dragons, skulls, the dead), `giants.js`
(demon, reaper, lich, horse, raven, serpent heads) and `builds.js` (gate, castle, cathedral, clock tower, clock face).
`_kit/spell-glyphs.js` and `_kit/spell-glyphs-2.js` have their badges. Rules:

- A branch has its own ramp (`pal`) within its element, and its own kind of shape. Its tier sets the size: a first
  branch spell covers one target, a third branch one fills the canvas. The badge shows the tier as one to four pips.
- Fire is `flames`: tongues that end in a point, a dark rim, a hot heart that sits low, tips that tear off. Smoke is the
  `cloud` of `kit.js`: a round lit cap on each lump, a shadow crescent under it. Round puffs are for smoke, never for a standing fire.
- Living things of the spells are in `creatures.js`, `giants.js`, `dragons.js`, `haunts.js` (hands, souls, skulls, steeds, snakes), `risen.js` (skeletons, the reaper, graves) and `summoned.js` (nine-tailed fox, mammoth, beast skulls, tears between worlds). Deep sky, crystal, black holes, hex spheres, brass rings and ground thrown up in slabs are in `cosmos.js`. The muses, their instruments, the bell, blades of sound and staves are in `music.js`. The harlequin, his mask and doors, the reading eye and the funnel are in `disorder.js`. Weapons (sword, spear, axe, war bow, arrow, throwing star, the biting maw) are in `arms.js`, and the blows struck with them in `_kit/strikes.js`; the first spells of each school (fireball, tornado, bubble trap, ...) are in `_kit/basics.js`. Father Time, the great clock, the clock on the ground, wings of brass and the horses of sand are in `hours.js`. The nightmare, the mask of rage, the lion, the lurkers and the moth are in `minds.js`. Angels, the paladin, sword and shield, dove, urn, coloured glass and pillars are in `holy.js`. Crystals, the snowflake, the ice lotus, the casket, the snow queen and the frost giant are in `frost.js`. The sea maiden, the turtle, koi, dolphins, kraken arms and the river dragon are in `tide.js`. The dryad, the ent, the rose, briars and the wooden face are in `grove.js`. The sylph, the old wind, the golem, the gorgon, the sand worm and the pharaoh are in `peaks.js`. The toad, the witch and her cauldron are in `brews.js`. The phoenix and the demon's heart are in `pyres.js`. The archmage, his book and level bands of runes are in `arcana.js`.
  Jaws are two parts on one hinge, and hair, cloth or smoke on every figure keeps moving, so nothing stands like a cut-out.
- Lightning is `bolt` of `kit.js`: a crooked path that thins to a point, with branches that leave it forward and end sooner. A ring of
  current is `arcRing`. Never an even zigzag, never one width from end to end.
- An explosion is `explode` of `blasts.js`: one billowing body whose lumps glow toward the core, white for a frame or two, then
  yellow, orange, red and smoke from outside in, with a few unequal tongues shot out from under it. It ends in holes, not in a fade.
- One big shape says what the spell is; embers, drops and dust stay smaller and darker. White belongs to the moment of
  impact, and `hitStar` is a jagged star, never a disc.
- A spell ends by breaking up: a hole opens from the middle, pieces fall, puffs go one at a time. No even fade.
- The basic magic of `combat` (fireball, meteor, ice, chain lightning, missiles, circle, auras) is in `_kit/magic.js`, by the same rules.
- What flies is a `comet`: a bright head and a tail that lags and tears. A blow on the ground spreads `shockRing`, thick at the
  front and thin at the back, breaking into arcs as it goes.
- `aim` says how to place it: `self` at the caster, `target` at the target's feet, `area` at the middle of the field,
  `aimed` at the caster, going right.

## Enemies

`_kit/enemy-art.js` draws each enemy for its own silhouette with the solid shapes of `_kit/forge.js`, laid out facing right
and mirrored by a rig so the light stays top left. A blow is one number, `k`: -1 drawn back, 1 landed. People are about as
tall as the hero (30 px); golems, the demon and the orc loom to about 40. Nothing fades through a mesh: a death or a spawn
goes in clumps of pixels.

## Transitions

A transition in `_kit/screen-transitions.js` is solid colour or one of six even steps of translucency, never a dithered
fade. A two-way one covers every pixel from 42% to 58% of its length, so the scene can be swapped on the `sceneSwap` cue.
Pass `width` and `height` for the game's own screen size.

## Light

A light in `_kit/lighting-additions.js` is a halo round its source plus the pool it throws on the ground. Place it at the
foot of the thing that shines; `lift` is how high the source sits above that. Added light comes in sixteenths, so steps
are given as whole sixteenths and stay flat, with a one pixel checkered seam between them. Shadows are one mask each:
their parts never stack into a darker patch.
