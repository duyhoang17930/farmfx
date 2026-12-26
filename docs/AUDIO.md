# sound effects

Every asset in the catalog has an entry in `audio/sfx/index.json`: the sounds it makes and what sets them off, or
`silent` with the reason (21 of them, mostly shadows and light). The sounds are synthesized by `tools/sfx/`, with no
samples and no dependencies but ffmpeg for the Ogg encoding.

The older WAV files next to `audio/sfx/` are untouched; the Mist Station demo uses them.

## playing them

```js
const { sounds, assets, scenes } = await (await fetch("audio/sfx/index.json")).json();

assets["player/axe-swing"];  // [{ on: "play", sound: "player/axe-swing" }]
sounds["player/axe-swing"];  // { files: ["player/axe-swing-1.ogg", ...], loop: false, seconds, lufs, peak, contact: 0.267 }
```

- `on` is what sets it off. `play`: start it with the animation. `loop`: keep it running while the asset is on screen.
  A creature state (`attack`, `hurt`, `death`, `move`): start it with that clip. Anything else is a game event: `hit`,
  `break`, `open`, `pickup`, `use`, `step`, `click`.
- Do not delay a sound to meet the blow. The wind-up is in the file, and `contact` is where the blow falls. Change
  the clip's speed and you have to change the sound's playback rate with it.
- An `at` on a cue is a delay in seconds, where two sounds follow each other (a lock, then the door).
- `weather/thunderstorm` is a loop of rain, wind and far thunder with no strike in it. Its `strike` cue plays one of
  the near thunderclaps (`weather/thunder`) with the flash the picture draws, 1.85 s into each round. Skip it at random
  so the storm does not keep time.
- With several `files`, take one at random and avoid the last one. A playback rate of 0.95 to 1.05 hides repeats further.
- `steps/*` stands for the ground underfoot: ask the tile, whose `step` cue names the surface.
- `voices/<name>` is one syllable of speech. Play a random take every 80 to 100 ms while the text types.
- `scenes` maps biomes and places to a background loop.
- For many loops at once (a room of machines), fade by distance and play each kind once.

Hit a rock with a pickaxe and two things sound: the player's swing, and the rock. `player/pickaxe-swing` already has a
stone hit in it. If your game plays the target's `hit` too, use `tools/*` or `weapons/*` for the swing or turn one down.

## levels

Files are levelled by group, so they sit together at volume 1. The figure is the loudest 400 ms, in LUFS.

| group | LUFS | group | LUFS |
| --- | --- | --- | --- |
| bosses | -16 | tools, animals | -21 |
| combat | -17 | objects, emotes | -22 |
| enemies, transitions | -18 | ui, items, voices | -23 |
| weapons, trees | -19 | weather | -24 |
| player, fx, farming, dungeon, exploration, materials | -20 | machines, particles, creature steps | -25 |
| buildings | -26 | footsteps, ambience | -28 |

A few differ from their group (a hover is quieter than a click, a thunderclap louder than drizzle): `LEVEL_OF` in
`tools/sfx/catalog.mjs`. No standard gives loudness for single effects, so these are our own balance. Published targets
are for a whole game mix: around -24 LUFS on consoles and -16 to -18 on phones, with peaks under -1 dBTP. Set your
master volume by that.

## changing one

A sound is one line in `tools/sfx/recipes/`:

```
axe-swing: whoosh@c-.16=.2*.12 f:900 peak:.85; struck@c*1 mat:wood f:330 hard:.6 lp:3000; thump@c*.35 f:120 d:.012 | var:3
```

Layers are split by `;`. `whoosh` is the source, `@c-.16` starts it 0.16 s before contact, `=.2` is its length, `*.7`
its level, and the rest are the source's settings. After `|` come settings for the whole sound: reverb (`wet`, `t60`),
`loop`, `dur`, and `var` for the number of takes. The header of `mix.mjs` has the full syntax. Contact times come from
the asset's own `meta`, so retiming an animation and rebuilding moves the blow in its sound.

Takes are different blows, not one blow at other pitches: `render` moves the parts that are not on the contact, and
changes their weight, length, hardness and brightness. The contact stays where it is.

| file | holds |
| --- | --- |
| `dsp.mjs` | oscillators, filters, noise, reverb, loudness, limiter |
| `sources.mjs`, `voices.mjs` | things that make sound: struck bodies, fire, water, wind, engines, throats |
| `recipes/` | the sounds, and macros for blows they share |
| `catalog.mjs` | the list of sounds, their levels, and which asset plays which |
| `build.mjs`, `check.mjs` | render, measure |

The same code renders the same sound each time. `node tools/sfx/build.mjs --wav out/` writes 16-bit WAV masters instead.

## what was checked, and what was not

`check.mjs` decodes the shipped files and measures them: peaks, loudness, silence, loop length and seams, and
whether something sharp happens at the contact. Its notes list the sounds whose sharpest moment is elsewhere, usually a spell that is cast at
contact and lands later. These are measurements. They do not say whether a sound is pleasant or fits, so listen in
the gallery (`npm run gallery`) before shipping. The animals and the voices are the most stylized.

Common sounds were also compared by measurement with recordings and with the effects of open-source games: how fast
they die, how bright they are, how pitched, how uneven. That is where the short dry wood and stone, the loud separate
snaps over a quiet fire, and the shallow pitch drop of a blow come from. The files were only measured. None is in this
repository and none was used to make a sound. They came from [Luanti](https://github.com/luanti-org/minetest_game),
[0 A.D.](https://github.com/0ad/0ad), [Veloren](https://github.com/veloren/veloren),
[Wesnoth](https://github.com/wesnoth/wesnoth), [ESC-50](https://github.com/karolpiczak/ESC-50),
[Wikimedia Commons](https://commons.wikimedia.org) and the
[Yellowstone sound library](https://www.nps.gov/yell/learn/photosmultimedia/soundlibrary.htm).

## sources

- Struck bodies as decaying modes, with decay telling the material:
  [Microsoft Research](https://microsoft.com/en-us/research/?p=309038),
  [SMC 2019](https://www.smc2019.uma.es/articles/P1/P1_05_SMC2019_paper.pdf)
- Fire, bubbles, rain, sparks, motors, creaks, after Andy Farnell:
  [Designing Sound in SuperCollider](https://en.wikibooks.org/wiki/Designing_Sound_in_SuperCollider/Print_version)
- Bubble pitch and damping: [Georgia Tech](https://repository.gatech.edu/entities/publication/dcc121b6-5fdb-42db-b758-971522f01c70),
  [Cornell](https://research.cs.cornell.edu/Sound/bubbles/bubbles.pdf), [UNC](https://techreports.cs.unc.edu/papers/09-012.pdf)
- Fire: [Cornell](https://research.cs.cornell.edu/Sound/fire/FireSound2011.pdf). Thunder: [arXiv 2204.08026](https://arxiv.org/pdf/2204.08026.pdf)
- Footsteps on solid and loose ground: [DAFx 2010](https://vbn.aau.dk/files/37619408/Serafin_Turchet_Nordahl_DAFx10_P82.pdf)
- Bell partials: [Strike tone](https://en.wikipedia.org/wiki/Strike_tone), [Physics Today](https://physicstoday.aip.org/quick-study/what-did-the-liberty-bell-sound-like)
- Layering a spell (cast, impact, tail): [Making of RPG Magic 2](https://www.gamedeveloper.com/audio/making-of-rpg-magic-2-sound-pack)
- Mix loudness: [Game Audio Network Guild](https://www.audiogang.org/wp-content/uploads/2015/04/IESD-Mix-Ref-Levels-v03.02.pdf),
  [Audiokinetic](https://audiokinetic.com/en/mastering-a-game-with-wwise-part1)
- Animal calls: [cattle](https://ecology.nottingham.ac.uk/tomreader//assets/pdf/Padilla%20de%20la%20Torre-mother-offspring%20contact%20calls%20cattle-2015.pdf),
  [PMC2468220](https://pmc.ncbi.nlm.nih.gov/articles/PMC2468220), [hens](https://edepot.wur.nl/543272). Pitches of the other
  animals, and most of the mode ratios, are from general knowledge and tuned by spectrum, not taken from a paper.
