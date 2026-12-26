// The whole library: every sound to render, and which asset plays what, when.
//   sounds(assets)  -> [{ id, recipe, loop, duration, contact, cues, takes, lufs }]
//   cuesFor(asset)  -> [{ on, sound, at? }]  or  { silent: "why" }
// `on` is a state of the asset (attack, hurt, open), "play" for one that runs once, "loop" for one that keeps sounding
// while it is on screen, or something the game does with it (hit, break, step, pickup, use, click).
import { parse } from "./mix.mjs";
import { COMBAT } from "./recipes/combat.mjs";
import { ANIMALS, ENEMIES, BOSSES } from "./recipes/creatures.mjs";
import * as W from "./recipes/world.mjs";

const lines = (t) => t.trim().split("\n").filter(Boolean).map((l) => { const i = l.indexOf(":"); return [l.slice(0, i), l.slice(i + 1).trim()]; });
/** Loudest 400 ms, LUFS. Blows sit on top, hands and voices under them, feet and air at the bottom. */
export const LEVEL = { combat: -17, bosses: -16, enemies: -18, animals: -21, player: -20, creatures: -25, farming: -20, trees: -19, fx: -20, transitions: -18, exploration: -20, weather: -24, ambience: -28, dungeon: -20, machines: -25, objects: -22, buildings: -26, emotes: -22, ui: -23, steps: -28, materials: -20, items: -23, weapons: -19, tools: -21, particles: -25, voices: -23 };
// a few that must stand out from, or sit under, their group
const LEVEL_OF = { "weather/thunderstorm": -20, "weather/thunder": -17, "weather/lightning-flash": -16, "weather/wind-gust": -21, "weather/heavy-rain": -22, "weather/sunrise": -22, "weather/sunset": -23, "weather/fog": -28, "weather/snow": -30, "weather/floating-dust": -31, "ui/hover": -30, "ui/type": -30, "ui/scroll": -29, "ui/slider": -28, "ui/quest-complete": -19, "ui/quest-start": -20, "ui/level-up-toast": -19, "ui/achievement-toast": -19, "ui/game-over": -19, "ui/start-game": -20, "ui/boss-bar": -18, "buildings/church-bell": -20, "buildings/shop-bell": -22, "buildings/enter": -23, "objects/clock": -30, "objects/fridge-hum": -32, "objects/candle": -33, "objects/lamp-hum": -33, "player/walk": -27, "player/run": -25, "player/sprint": -24, "player/fishing-wait": -29, "player/sleeping": -26, "fx/footsteps": -27, "fx/smoke": -30, "fx/item-glow": -29, "exploration/shore": -25, "exploration/boat": -25, "exploration/sail": -25, "exploration/fishing-spot": -27, "exploration/portal": -25, "dungeon/torch": -28, "dungeon/crystal-hum": -27, "dungeon/rune-hum": -27, "dungeon/boss-door-open": -17, "machines/anvil": -21, "machines/solar-panel": -33, "machines/bank": -31, "materials/crystal-break": -19 };

/** The animals with a second thing to say. */
const SECOND = { cat: "purr", chicken: "murmur", dog: "growl", horse: "snort", pig: "squeal" };

const VOICES = {
  arlo: "f:150 size:1.05", ash: "f:185 size:.98 breath:.35", bram: "f:98 size:1.22 rough:.2", clove: "f:128 size:1.15", cog: "f:172 size:1 lilt:1.2", farmer: "f:138 size:1.08", fern: "f:262 size:.86", grandpa: "f:112 size:1.1 rough:.4 breath:.3 lilt:.94",
  ivy: "f:238 size:.88 lilt:.96", kofi: "f:158 size:1.02 lilt:1.25", marina: "f:290 size:.82 breath:.25", nana: "f:205 size:.92 rough:.3 breath:.25 lilt:.92", pip: "f:345 size:.76 lilt:1.25", rosa: "f:248 size:.87 lilt:1.15", rowan: "f:120 size:1.12 breath:.2",
  suki: "f:305 size:.8 lilt:1.12", sunny: "f:275 size:.85 lilt:1.22", theo: "f:178 size:.98 lilt:1", wade: "f:92 size:1.25 rough:.12 lilt:.97", wisteria: "f:218 size:.92 breath:.4 lilt:.9",
};
/** How enemies get about; one 1.25 s loop each, in step with the walk cycle. */
const GAITS = {
  light: "grains@.05,.36,.68,.99*.8=.1 rate:1100 f:1500; struck@.05,.36,.68,.99*.35=.09 mat:wood f:140 hard:.3",
  paws: "grains@.04,.2,.62,.8*.8=.09 rate:900 f:1800; thump@.04,.2,.62,.8*.4 f:120 d:.02",
  heavy: "thump@.08,.7*1 f:66; struck@.08,.7*.6=.2 mat:hollow f:100 hard:.3; grains@.09,.71*.5=.2 rate:900 f:1100",
  stone: "thump@.08,.7*1 f:54; struck@.08,.7*.8=.4 mat:boulder f:130; scrape@.38,1*.35=.28 f:260; debris@.12,.74*.3=.35",
  plate: "struck@.08,.7*.8=.3 mat:plate f:300 ring:.25; thump@.08,.7*.6 f:80; chain@.12,.74*.4=.2",
  bones: "rattle@.05,.36,.68,.99*.8=.15 rate:26; struck@.05,.68*.5 mat:bone",
  slime: "squelch@.1,.72*.9=.25 f:460; drip@.3,.92*.4 f:520; thump@.42,1.05*.3 f:110 d:.03",
  wings: "flap*1 hz:8 f:900", buzz: "buzz*1 f:150", crawl: "rattle*1 mat:bone rate:16 f:1900",
  slither: "grains*.8 rate:2200 f:2300; rustle@.1,.72*.5=.4 rate:1200", float: "air*.6 f:420; whisper*.5",
  fire: "flame*1 size:1", ice: "air*.4 f:3000; struck@.1,.5,.9*.3=.3 mat:ice", spark: "zap*.8 snaps:8; hum*.4 f:96", burrow: "grains*.8 rate:2600 f:1300; rumble*.8",
};
const GAIT_OF = { "angry-boar": "heavy", bat: "wings", "blue-slime": "slime", "carnivorous-plant": "slither", cobra: "slither", "corrupted-tree": "heavy", "crystal-guardian": "stone", "crystal-slime": "slime", "dark-knight": "plate", "dark-spirit": "float", demon: "heavy", "fire-elemental": "fire", ghost: "float", "giant-bee": "buzz", "giant-rat": "paws", "green-slime": "slime", "hell-hound": "paws", "ice-elemental": "ice", "ice-golem": "stone", "lava-golem": "stone", "lightning-elemental": "spark", "mimic-chest": "heavy", "mini-dragon": "wings", mummy: "slither", "mushroom-monster": "light", orc: "heavy", "poison-slime": "slime", "poison-spider": "crawl", "red-slime": "slime", "sand-worm": "burrow", scorpion: "crawl", skeleton: "bones", "skeleton-archer": "bones", "skeleton-knight": "plate", "skeleton-mage": "bones", "snow-wolf": "paws", spider: "crawl", "stone-golem": "stone", "swamp-monster": "slime", "vampire-bat": "wings", wolf: "paws",
  "ancient-demon": "heavy", "ancient-tree-guardian": "heavy", "crystal-golem": "stone", "dark-wizard": "float", "desert-pharaoh": "slither", "fire-dragon": "heavy", "frost-dragon": "heavy", "giant-spider": "crawl", "goblin-king": "heavy", "ice-giant": "stone", "lava-titan": "stone", "sand-worm-queen": "burrow", "skeleton-king": "bones", "slime-king": "slime", "stone-titan": "stone" };
const SHARED = {
  spawn: "suck=.35*.6 f:700; darkhit@.33*.6; grains@.35=.4*.5 rate:1100 f:1300; whoosh@.3=.4*.4 f:700 peak:.2 | wet:.25 dur:1.2",
  stunned: "chime@.05,.36,.68,.99*.5=.35 f:1760; whistle@.2,.82*.2=.2 f:2600 to:3300 | loop dur:1.25 wet:.2",
  "boss-spawn": "rumble=1*.8 a:.3 r:.2; suck@.2=.8*.5 f:500; boom@1*1 size:1.8; darkhit@1*.6; drum@1,1.2*.6 f:48; dread@.5=1.6*.5 f:49; debris@1.05=.8*.4 | dur:2.2 wet:.4 t60:2.2 size:1.5",
  "boss-reward": "holyhit*.6; coins@.1*.8 n:16 spread:.7; arp@.05*.9 f:392 notes:0/4/7/12/16/19 gap:.07 voice:chime ring:1.1; choir@.1=1.3*.35 f:392 chord:0/4/7/12; sparkle@.4=1*.3 | dur:2 wet:.4 t60:2",
};
const ENEMY_STATES = ["idle", "attack", "hurt", "death"], BOSS_STATES = ["idle", "attack", "attack-heavy", "attack-ranged", "phase", "hurt", "death"];
export const enemyContact = (name, state) => (state === "attack" ? (name.endsWith("-archer") ? 0.65 : 0.48) : state === "attack-heavy" ? 0.59 : state === "attack-ranged" ? 0.5 : undefined);

/** Every sound there is. `assets` maps ids to { d, loop, ev }, for the ones timed to a picture. */
export function sounds(assets) {
  const out = [];
  const put = (group, name, recipe, o = {}) => {
    const id = `${group}/${name}`, { opts } = parse(recipe), loop = !!(o.loop ?? opts.loop);
    if (!parse(recipe).layers.length) return;
    out.push({ id, recipe, loop, duration: opts.dur ?? o.duration ?? 0.4, contact: o.contact, cues: o.cues, takes: opts.var ?? o.takes ?? 1, lufs: LEVEL_OF[id] ?? LEVEL[group] });
  };
  /** Timed to the asset of the same name; anything with no such asset stands on its own. */
  const timed = (group, text, dir = group, loops = true) => {
    for (const [name, recipe] of lines(text)) {
      const a = assets[`${dir}/${name}`], own = parse(recipe).opts;
      if (!a || own.dur) { if (!own.dur) throw new Error(`${group}/${name}: no asset and no dur`); put(group, name, recipe); continue; }
      const e = a.ev ?? {};
      put(group, name, recipe, { duration: a.d, contact: e.contact ?? e.pull ?? e.release, loop: loops && a.loop, cues: Object.fromEntries(Object.entries({ d: e.damage, w: e.sceneSwap, i: e.impact, s: e.secondContact, p: e.pourStart, q: e.pourEnd }).filter(([, v]) => v !== undefined)) });
    }
  };
  const own = (group, text, takes) => { for (const [n, r] of lines(text)) put(group, n, r, { takes }); };

  timed("combat", COMBAT); timed("fx", W.FX); timed("player", W.PLAYER); timed("farming", W.FARMING, "farming", false); timed("trees", W.TREES);
  timed("transitions", W.TRANSITIONS); timed("exploration", W.EXPLORATION); timed("weather", W.WEATHER); timed("dungeon", W.DUNGEON, "dungeons", false);
  own("ambience", W.AMBIENCE); own("machines", W.MACHINE); own("objects", W.OBJECT); own("buildings", W.BUILD); own("emotes", W.EMOTE); own("ui", W.UI);
  own("steps", W.STEP, 4); own("materials", W.MATERIAL); own("items", W.ITEM); own("weapons", W.WEAPON); own("tools", W.TOOL); own("particles", W.PARTICLE);
  for (const [n, r] of lines(ANIMALS)) r.split(" | ").forEach((x, i) => put("animals", i ? `${n}-${SECOND[n]}` : n, x, { duration: 0.8, takes: i ? 1 : 2 }));
  for (const [group, text, states] of [["enemies", ENEMIES, ENEMY_STATES], ["bosses", BOSSES, BOSS_STATES]]) for (const [n, r] of lines(text)) {
    const cols = r.split(" | "), all = cols.length > states.length ? cols.pop() : "";
    if (cols.length !== states.length) throw new Error(`${group}/${n}: ${cols.length} states, not ${states.length}`);
    cols.forEach((x, i) => put(group, `${n}-${states[i]}`, all && !x.includes("|") ? `${x} | ${all}` : x, { duration: 1.25, contact: enemyContact(n, states[i]) }));
  }
  for (const [n, r] of Object.entries(GAITS)) put("creatures", `move-${n}`, r, { duration: 1.25, loop: true });
  for (const [n, r] of Object.entries(SHARED)) put("creatures", n, r);
  for (const [n, p] of Object.entries(VOICES)) put("voices", n, `syllable=.095 ${p}`, { duration: 0.1, takes: 6 });
  return out;
}

// ---------------------------------------------------------------- which asset plays what
const c = (on, sound, at) => (at === undefined ? { on, sound } : { on, sound, at });
const silent = (why) => ({ silent: why });
/** What to lay under a scene, by biome or place. */
export const SCENES = { grassland: "ambience/grassland", desert: "ambience/desert", snowland: "ambience/snowland", swamp: "ambience/swamp", graveyard: "ambience/graveyard", volcanic: "ambience/volcanic", crystal: "ambience/crystal", tropical: "ambience/tropical", village: "ambience/village", dungeon: "ambience/dungeon", cave: "ambience/cave" };
const pick = (table, name, fallback) => { for (const [k, v] of table) if (k.test(name)) return v; return fallback; };
const words = (t) => new RegExp(`^(?:${t.trim().split(/\s+/).join("|")})$`);

const RESOURCE = [[words("bamboo driftwood"), "wood"], [words("bone-pile"), "bone"], [words("cactus cotton-bush fiber-bush seaweed"), "plant"], [words("mushroom red-mushroom"), "mushroom"], [words("clay-deposit"), "clay"],
  [/amethyst|crystal|diamond|emerald|ruby|sapphire/, "crystal"], [words("salt-deposit obsidian-deposit"), "crystal"], [words("sulfur-deposit"), "sulfur"], [words("meteorite"), "meteor"], [/-ore$|-node$|-seam$/, "ore"], [words("seashell"), "shell"]];
const BREAK = { mushroom: "plant-break", clay: "stone-break", sulfur: "stone-break", meteor: "ore-break" };
const hits = (m) => (m === "shell" ? [c("pickup", "materials/shell-pick")] : [c("hit", `materials/${m}-hit`), c("break", `materials/${BREAK[m] ?? `${m}-break`}`)]);

const CROP_STEM = /corn|cassava|sugarcane|oil-palm|bananas|apples|oranges|coconuts/;
const GROUND = [
  [/shadow$|display-mat/, null],
  [/^(ocean|deep)-|waterfall|lava|^river|^pond|coastal-pond|water$|-shore$|sand-to-water|lily-pad|oasis/, "water"],
  [/fence$|gate$/, "gate"], [/wall$/, "wall"],
  [/wooden-(bridge|dock|floor|stairs)|^bridge$|rope-bridge|boardwalk/, "wood"], [/metal-(bridge|floor)/, "metal"], [/crystal-(floor|ground)/, "crystal"], [/marble|brick-floor|stone-(floor|path|bridge|stairs)|dirt-to-stone|grass-to-stone|cracked-ground|dark-ground/, "stone"],
  [/^(rock|.*-rock|.*-cliff|cliff.*|tombstone|grave|crystal-cluster|icicle|coral|sandstone.*)$/, "solid"],
  [/ice|frozen/, "ice"], [/snow|grass-winter/, "snow"], [/sand|desert-ground/, "sand"], [/mud|swamp-ground/, "mud"], [/burnt|volcanic-ground|ash/, "ash"],
  [/grass-autumn/, "leaves"], [/bush|vines|weeds|wildflowers|mist-fern|tall-grass|glowing-flower|tropical-flower|swamp-grass|crystal-grass|tropical-grass/, "plant"], [/stump|fallen-log/, "log"], [/dirt|soil|farmland|coastal-field/, "dirt"], [/grass|flower-ground|tropical-ground|island|edge/, "grass"],
];
const LIQUID = [[/waterfall/, "waterfall"], [/lava/, "lava"], [/ocean|wave|beach|shore$|sand-to-water|deep-water/, "ocean"], [/^river/, "river"], [/./, "pond"]];
function ground(id, name) {
  const g = pick(GROUND, name, "grass");
  if (g === null) return silent("a shadow or an overlay: nothing touches it");
  if (g === "water") {
    if (name === "frozen-pond") return [c("step", "steps/ice"), c("break", "materials/ice-break")];
    const l = pick(LIQUID, name); return [c("loop", l === "lava" && /waterfall/.test(name) ? "ambience/lava" : `ambience/${l}`), l === "lava" ? c("step", "fx/smelting-sparks") : c("step", "steps/water")];
  }
  if (g === "gate") return /stone-fence/.test(name) ? [c("hit", "materials/stone-hit"), c("break", "materials/stone-break")] : /iron|graveyard/.test(name) ? [c("open", "objects/metal-door-open"), c("close", "objects/metal-door-close"), c("hit", "materials/metal-hit")] : /stone-gate/.test(name) ? [c("open", "objects/stone-door-open"), c("close", "objects/stone-door-close")] : [c("open", "objects/wood-door-open"), c("close", "objects/wood-door-close"), c("hit", "materials/wood-hit"), c("break", "materials/wood-break")];
  if (g === "wall") { const m = /wood/.test(name) ? "wood" : /metal/.test(name) ? "metal" : "stone"; return [c("hit", `materials/${m}-hit`), ...(m === "metal" ? [] : [c("break", `materials/${m}-break`)])]; }
  if (g === "log") return hits("wood");
  if (g === "plant") return [c("step", "steps/grass"), c("hit", "materials/plant-hit"), c("break", "materials/plant-break")];
  if (g === "solid") { const m = /crystal|coral/.test(name) ? "crystal" : /ice|icicle/.test(name) ? "ice" : "stone"; return [c("hit", `materials/${m}-hit`), c("break", `materials/${m}-break`)]; }
  const dig = { dirt: "soil-dig", sand: "sand-dig", mud: "clay-hit", snow: "sand-dig", grass: "soil-dig" }[g];
  return [c("step", `steps/${g}`), ...(dig ? [c("dig", `materials/${dig}`)] : [])];
}

const ITEM_SOUND = [
  // animal
  [words("egg fried-egg golden-egg"), "egg"], [words("beeswax butter cheese"), "food"], [words("cream milk goat-milk honey"), "bottle"], [words("raw-chicken raw-fish raw-meat fish-roe cooked-meat cooked-fish"), "meat"], [words("animal-feed"), "seed"],
  // parts
  [words("battery circuit-board electronic-part microchip fuel-cell"), "electronic"], [words("bolt nail screw gear spring engine motor mechanical-part repair-kit"), "mechanical"], [words("copper-wire wire metal-pipe metal-plate"), "metal"], [words("glass-tube glass"), "bottle"], [words("plastic rubber"), "plastic"],
  // things to use
  [/potion$|^antidote$/, "bottle"], [words("bomb"), "metal"], [/scroll$|^treasure-map$|^paper$/, "paper"], [words("fertilizer growth-booster cement flour sugar salt sand magic-dust"), "powder"],
  // food and harvest
  [words("coffee tea juice soup mushroom-soup vegetable-stew cooking-oil refined-oil resin sap jam"), "liquid"], [words("salad cabbage seaweed wheat barley rice sorghum rapeseed cotton fiber"), "leafy"], [words("bread burger cake cheese-pizza cookie fruit-bowl grilled-corn omelette pie rice-bowl roasted-potato sandwich sushi toast"), "food"],
  // materials
  [/-ingot$|^gold-bar$/, "ingot"], [/-ore$/, "stone"], [words("brick polished-stone limestone obsidian pebble stone sulfur coal charcoal clay fossil"), "stone"], [words("wood hardwood plank hardwood-plank stick bark"), "wood"], [words("cloth wool thread"), "cloth"], [words("leather leather-roll"), "leather"], [words("rope"), "rope"], [words("bone"), "bone"], [words("feather"), "feather"], [words("seashell"), "shell"], [words("crystal crystal-shard amber amethyst diamond emerald jade opal quartz ruby sapphire topaz"), "gem"],
  // rare
  [/-key$/, "key"], [words("coin"), "coin"], [words("coin-pouch"), "pouch"], [words("ancient-relic ancient-tablet artifact"), "relic"], [words("experience-orb magic-orb skill-point soul-shard spirit-essence"), "magic"], [words("dragon-scale"), "dragon"], [words("monster-fang"), "fang"], [words("monster-eye slime-gel"), "slime"], [words("mystery-box"), "box"],
];
const USE = [[words("poison-potion"), "items/drink-poison"], [/potion$|^antidote$/, "items/drink-potion"], [words("bomb"), "items/throw-bomb"], [words("teleport-scroll"), "player/teleport"], [/scroll$|^treasure-map$/, "items/read-scroll"], [words("fertilizer growth-booster"), "items/use-fertilizer"], [words("repair-kit"), "items/use-repair"],
  [words("coffee tea juice soup mushroom-soup vegetable-stew milk goat-milk honey"), "items/drink"], [words("cookie toast salad grilled-corn cheese-pizza apple carrot cabbage cucumber gherkin corn onion shallot"), "items/eat-crunch"], [words("bread burger cake cooked-fish cooked-meat fried-egg fruit-bowl jam omelette pie rice-bowl roasted-potato sandwich sushi banana berry cherry grape orange tomato watermelon cheese"), "items/eat-soft"], [/-key$/, "dungeon/door-unlock"], [words("coin-pouch"), "fx/coin-burst"], [words("mystery-box"), "fx/rare-item-drop"], [words("skill-point"), "fx/skill-unlock"], [words("experience-orb"), "fx/experience-collect"]];

const EQUIP = [[/^(fire)-/, "fire"], [/^(ice)-/, "ice"], [/ring$/, "ring"], [/crystal/, "crystal"], [/golden/, "gold"], [/iron/, "metal"], [/magic|speed-boots/, "magic"], [/leather|gloves/, "leather"]];

const OBJECT = {
  banner: [c("loop", "objects/cloth-flap")], flag: [c("loop", "objects/cloth-flap")], barrel: [c("hit", "objects/barrel-hit"), c("break", "objects/barrel-break")], bed: [c("use", "objects/bed")], "double-bed": [c("use", "objects/bed")], beehive: [c("loop", "objects/beehive")],
  bench: [c("use", "objects/sit")], "coastal-bench": [c("use", "objects/sit")], chair: [c("use", "objects/sit")], stool: [c("use", "objects/sit")], bookshelf: [c("use", "objects/book-open")], brazier: [c("loop", "objects/torch"), c("active", "fx/smelting-sparks")],
  cabinet: [c("open", "objects/drawer-open"), c("close", "objects/drawer-close")], "kitchen-counter": [c("open", "objects/drawer-open"), c("close", "objects/drawer-close")], wardrobe: [c("open", "objects/wood-door-open"), c("close", "objects/wood-door-close")],
  campfire: [c("loop", "objects/campfire")], fireplace: [c("loop", "objects/fireplace")], carpet: [c("step", "steps/carpet")], rug: [c("step", "steps/carpet")],
  chest: ["chest"], "large-storage-chest": ["chest"], "treasure-chest": ["chest"], "silver-chest": ["silver-chest"], "golden-chest": ["golden-chest"], "crystal-chest": ["crystal-chest"], "locked-chest": [c("locked", "objects/chest-locked"), c("open", "dungeon/door-unlock"), c("open", "objects/chest-open", 0.3), c("close", "objects/chest-close")],
  "coastal-dock": [c("step", "steps/wood")], "coastal-supplies": [c("hit", "objects/crate-hit"), c("loop", "objects/cart")], "coastal-waypost": [c("use", "objects/sign-read")], signpost: [c("use", "objects/sign-read")], "notice-board": [c("use", "objects/board-open")], "quest-board": [c("use", "objects/board-open")],
  "cooking-pot": [c("loop", "objects/cooking-pot")], "crafting-table": [c("use", "objects/work")], workbench: [c("use", "objects/work")], "weather-workbench": [c("use", "objects/work")], crate: [c("hit", "objects/crate-hit"), c("break", "objects/crate-break")], "resource-crate": [c("hit", "objects/crate-hit"), c("break", "objects/crate-break")], "wooden-pallet": [c("hit", "materials/wood-hit"), c("break", "objects/crate-break")],
  "dining-table": [c("place", "objects/place")], "wooden-table": [c("place", "objects/place")], "donation-box": [c("use", "objects/donate")], "feeding-trough": [c("use", "objects/trough")], "flower-pot": [c("hit", "materials/clay-hit"), c("break", "objects/pot-break")], fountain: [c("loop", "objects/fountain")], furnace: [c("loop", "objects/furnace")], stove: [c("loop", "objects/stove")],
  "hay-bale": [c("hit", "objects/hay")], lamp: [c("active", "objects/lamp-on"), c("loop", "objects/lamp-hum")], "street-lamp": [c("active", "objects/lamp-on"), c("loop", "objects/lamp-hum")], mailbox: [c("open", "objects/mailbox")], "market-cart": [c("move", "objects/cart")], wheelbarrow: [c("move", "objects/wheelbarrow")], minecart: [c("move", "objects/minecart")], "minecart-track": [c("step", "steps/metal")],
  "metal-door": ["metal-door"], "stone-door": ["stone-door"], "wooden-door": ["wood-door"], "mist-beacon": [c("loop", "objects/beacon"), c("active", "objects/beacon-restore")], painting: [c("use", "objects/sign-read")], refrigerator: [c("open", "objects/fridge-open"), c("close", "objects/drawer-close"), c("loop", "objects/fridge-hum")],
  "shipping-bin": [c("open", "objects/chest-open"), c("close", "objects/chest-close"), c("use", "objects/ship")], statue: [c("hit", "materials/stone-hit"), c("move", "objects/statue")], "stone-pile": [c("hit", "materials/stone-hit"), c("break", "materials/stone-break")], "wood-pile": [c("hit", "materials/wood-hit"), c("break", "materials/wood-break")],
  torch: [c("loop", "objects/torch")], "trash-bin": [c("use", "objects/trash")], "wall-clock": [c("loop", "objects/clock"), c("hour", "objects/clock-chime")], "water-pump": [c("use", "objects/water-pump")], "water-tank": [c("loop", "objects/water-tank")], window: [c("open", "objects/window"), c("break", "materials/glass-break")],
};
const openClose = (n) => [c("open", `objects/${n}-open`), c("close", /chest/.test(n) ? "objects/chest-close" : `objects/${n}-close`)];

const door = [c("open", "buildings/enter"), c("close", "objects/wood-door-close")];
const BUILDING_LOOP = [[/windmill/, "windmill"], [/blacksmith|weapon-shop/, "smithy"], [/tavern|restaurant/, "tavern"], [/market-stall|merchant-house|coastal-trades/, "market"], [/clock-tower/, "clock-tower"], [/bakery/, "bakery"], [/laboratory|potion-shop/, "lab"], [/magic-tower/, "magic-tower"], [/power-station/, "power-station"], [/factory/, "factory"], [/shrine|temple/, "shrine"], [/barn|animal-shelter|coastal-farmstead/, "barn"], [/coop$/, "coop"], [/sheep-pen/, "sheep-pen"], [/pigsty/, "pigsty"], [/^stable/, "stable"], [/duck-house/, "duck-house"], [/greenhouse/, "greenhouse"], [/mine-entrance|cave-entrance|dungeon-entrance/, "mine"], [/abandoned/, "haunted"], [/fish-farm/, "fish-farm"]];
const BUILDING_ALSO = { church: [c("hour", "buildings/church-bell")], "town-hall": [c("hour", "buildings/church-bell")], shop: [c("open", "buildings/shop-bell", 0.25)], "seed-shop": [c("open", "buildings/shop-bell", 0.25)], "clothing-shop": [c("open", "buildings/shop-bell", 0.25)], "potion-shop": [c("open", "buildings/shop-bell", 0.25)], "weapon-shop": [c("open", "buildings/shop-bell", 0.25)], "bank-building": [c("use", "ui/buy")], workshop: [c("use", "objects/work")] };

const D = (n) => `dungeon/${n}`;
const DUNGEON = {
  "ancient-altar": [c("loop", D("altar"))], "ancient-statue": [c("hit", "materials/stone-hit"), c("move", "objects/statue")], "boss-chest": [c("open", "objects/boss-chest-open"), c("close", "objects/chest-close")], "dungeon-chest": openClose("chest"), "boss-door": [c("open", D("boss-door-open")), c("close", "objects/stone-door-close")], "boss-summoning-circle": [c("loop", D("summoning-circle")), c("active", "creatures/boss-spawn")],
  cobweb: [c("break", D("web"))], "cracked-floor": [c("step", "steps/stone"), c("break", D("collapsing-floor"))], "dungeon-barrel": [c("hit", "objects/barrel-hit"), c("break", "objects/barrel-break")], "dungeon-crate": [c("hit", "objects/crate-hit"), c("break", "objects/crate-break")], "dungeon-brazier": [c("loop", D("torch")), c("active", "fx/smelting-sparks")], "dungeon-torch": [c("loop", D("torch"))],
  "dungeon-complete-portal": [c("loop", D("portal-complete")), c("use", "player/teleport")], "dungeon-door": [c("open", D("door-open")), c("close", D("door-close"))], "locked-door": [c("locked", D("door-locked")), c("open", D("door-unlock")), c("open", D("door-open"), 0.45), c("close", D("door-close"))], "dungeon-entrance": [c("loop", "ambience/dungeon"), c("use", "transitions/dungeon-enter")], "dungeon-exit": [c("use", "transitions/dungeon-exit")],
  "dungeon-floor": [c("step", "steps/stone")], "dungeon-stairs": [c("step", "steps/stone")], "rune-floor": [c("step", "steps/stone"), c("active", D("rune-activate")), c("loop", D("rune-hum"))], "rune-block": [c("move", D("block-push")), c("active", D("rune-activate"))], "dungeon-pillar": hits("stone"), "dungeon-wall": hits("stone"), "dungeon-wall-corner": hits("stone"),
  "enemy-spawner": [c("loop", D("enemy-spawner")), c("active", D("spawn")), c("break", "materials/stone-break")], "floor-button": [c("active", D("button"))], "wall-button": [c("active", D("button"))], "pressure-plate": [c("active", D("pressure-plate"))], lever: [c("active", D("lever"))], "rotating-mirror": [c("active", D("rotate"))], "rotating-switch": [c("active", D("rotate"))],
  "healing-fountain": [c("loop", D("fountain-heal")), c("use", "fx/heal")], "mana-fountain": [c("loop", D("fountain-mana")), c("use", "ui/mana-gain")], "iron-bars": [c("hit", D("bars-rattle"))], "prison-cell": [c("open", D("gate-open")), c("close", D("gate-close")), c("hit", D("bars-rattle"))], "prison-gate": [c("open", D("gate-open")), c("close", D("gate-close")), c("hit", D("bars-rattle"))],
  "laser-emitter": [c("active", D("laser-fire")), c("loop", D("laser"))], "laser-receiver": [c("active", D("laser-receive"))], "magic-crystal": [c("loop", D("crystal-hum")), c("hit", "materials/crystal-hit"), c("break", "materials/crystal-break")], "pushable-block": [c("move", D("block-push")), c("place", D("block-set"))], "puzzle-pedestal": [c("place", D("block-set")), c("active", D("puzzle-solved"))],
  "sacrifice-altar": [c("loop", D("altar")), c("active", D("sacrifice"))], "skeleton-remains": [c("hit", D("bones")), c("break", "materials/bone-break")],
};

const X = (n) => `exploration/${n}`;
const EXPLORE = {
  boat: [c("loop", X("boat")), c("move", X("row"))], raft: [c("loop", X("boat")), c("move", X("row"))], "sailing-boat": [c("loop", X("sail"))], "boat-dock": [c("step", "steps/wood"), c("loop", X("shore"))], "buried-treasure": [c("dig", X("treasure-dig")), c("open", X("treasure-reveal"))], "coastal-shore": [c("loop", X("shore")), c("step", "steps/sand")], "island-shore": [c("loop", X("shore")), c("step", "steps/sand")],
  "exploration-flag": [c("place", X("flag-plant")), c("loop", "objects/cloth-flap")], "fast-travel-point": [c("active", X("waypoint")), c("use", X("fast-travel"))], waypoint: [c("active", X("waypoint"))], "fishing-spot": [c("loop", X("fishing-spot"))], "fog-of-war": [c("clear", X("fog-clear"))], "hidden-treasure-marker": [c("appear", X("map-marker"))], "map-marker": [c("appear", X("map-marker"))], ingot: [c("pickup", "items/ingot")],
  "island-explorer": [c("walk", "player/walk"), c("run", "player/run")], "island-locked-overlay": [c("click", X("locked"))], "locked-plot": [c("click", X("locked")), c("unlock", X("plot-unlock"))], "island-purchase-border": [c("buy", "ui/purchase-land")], "island-purchase-preview": [c("hover", "ui/hover"), c("buy", "ui/purchase-land")], "magical-portal": [c("loop", X("portal")), c("use", "player/teleport")], "teleport-gate": [c("loop", X("portal")), c("use", "player/teleport")],
  "ore-deposit": hits("ore"), "resource-highlight": [c("hover", "ui/hover")], "target-brackets": [c("hover", "ui/hover")], "secret-door": [c("open", X("secret-door")), c("open", X("secret"), 1.3)], "secret-island": [c("found", X("secret")), c("loop", X("shore"))],
};

const U = (n) => `ui/${n}`, clicky = [c("hover", U("hover")), c("click", U("click"))], panel = [c("open", U("panel-open")), c("close", U("panel-close"))];
const UI = {
  calendar: [c("open", U("page-turn")), c("change", U("page-turn"))], "crafting-menu": panel, currency: [c("change", U("currency-tick"))], cursor: clicky, "day-clock": [c("change", U("compass"))], "dialogue-box": [c("open", U("dialogue-open")), c("type", U("type")), c("next", U("dialogue-next"))], "energy-bar": [c("fill", "fx/energy-restore"), c("low", "fx/low-energy-warning")], "health-bar": [c("fill", "fx/heal"), c("low", U("health-low"))],
  hotbar: [c("change", U("slot-select"))], "inventory-slots": [c("hover", U("hover")), c("click", U("slot-select")), c("drop", U("drop"))], "item-icons": [c("hover", U("hover")), c("drag", U("drag")), c("drop", U("drop"))], "pickup-toast": [c("play", "fx/item-pickup")], "quest-marker": [c("appear", U("notify"))], "shop-interface": [c("open", "buildings/shop-bell"), c("buy", U("buy")), c("sell", U("sell")), c("error", U("not-enough"))], tooltip: [c("open", U("hover"))],
};
const COMPONENT = {
  "icon-button": clicky,
  "achievement-card": [c("click", U("click"))], button: [...clicky, c("press", U("press-heavy"))], checkbox: [c("click", U("checkbox"))], "radio-button": [c("click", U("checkbox"))], "circular-progress": [c("fill", U("bar-fill"))], "loading-bar": [c("fill", U("bar-fill"))], "progress-bar": [c("fill", U("bar-fill"))], "confirmation-dialog": [c("open", U("warning")), c("confirm", U("confirm")), c("cancel", U("cancel"))], modal: [...panel, c("confirm", U("confirm")), c("cancel", U("cancel"))],
  "context-menu": [c("open", U("dropdown")), c("click", U("click"))], dropdown: [c("open", U("dropdown")), c("click", U("click"))], "controller-prompt": [c("press", U("click"))], "keyboard-prompt": [c("press", U("click"))], "touch-action": [c("press", U("click"))], "touch-prompt": [c("press", U("click"))], "equipment-slot": [c("equip", U("equip")), c("unequip", U("unequip"))], "item-drag-preview": [c("drag", U("drag")), c("drop", U("drop"))], "item-rarity-border": [c("hover", U("hover"))], "item-slot": [c("hover", U("hover")), c("click", U("slot-select"))], "item-stack-counter": [c("change", U("stack"))],
  "locked-slot": [c("click", U("locked")), c("unlock", X("plot-unlock"))], "notification-badge": [c("appear", U("notify"))], pagination: [c("click", U("page-turn"))], panel, popup: panel, "quest-card": [c("click", U("click")), c("complete", U("quest-complete"))], "radial-menu": [c("open", U("menu-open")), c("change", U("slot-select"))], "recipe-card": [c("click", U("click")), c("unlock", U("recipe-toast"))], scrollbar: [c("change", U("scroll"))], "selection-highlight": [c("change", U("hover"))], "skill-connection": [c("unlock", U("skill-link"))], "skill-node": [c("click", U("click")), c("unlock", "fx/skill-unlock")], slider: [c("change", U("slider"))], tab: [c("click", U("tab"))], toggle: [c("on", U("toggle-on")), c("off", U("toggle-off"))],
};
const HUD = {
  "armor-bar": [c("fill", U("bar-fill")), c("break", "materials/metal-hit")], "boss-health-bar": [c("appear", U("boss-bar"))], "enemy-health-bar": silent("follows the blows, which have their own sounds"), "resource-health-bar": silent("follows the blows, which have their own sounds"), "buff-indicator": [c("appear", "fx/buff-activate"), c("expire", "fx/buff-expire")], "debuff-indicator": [c("appear", U("stamina-out"))], "combo-counter": [c("change", U("combo"))], compass: [c("change", U("compass"))], "cooldown-indicator": [c("ready", U("cooldown-ready"))], "experience-bar": [c("fill", U("bar-fill")), c("full", "fx/level-up")],
  "hunger-bar": [c("low", "fx/hunger-warning"), c("fill", "player/eating")], "interaction-prompt": [c("appear", U("hover")), c("press", U("click"))], "level-indicator": [c("change", "fx/level-up")], "mana-bar": [c("fill", U("mana-gain"))], minimap: [c("open", U("map-open")), c("click", U("click"))], "oxygen-bar": [c("low", U("warning"))], "resource-counter": [c("change", U("gain-tick"))], "skill-point-counter": [c("change", U("skill-point"))], "stamina-bar": [c("empty", U("stamina-out"))],
};
const MENU = [[/^(bestiary|collection-book|recipe-book|quest-log|quest-detail|achievement-menu|museum-menu|relationship-menu)$/, [c("open", U("book-open")), c("change", U("page-turn")), c("close", U("menu-close"))]], [/^(world-map|fast-travel-menu)$/, [c("open", U("map-open")), c("click", U("click")), c("close", U("menu-close"))]], [/^(backpack-menu|expanded-inventory|equipment-menu)$/, [c("open", U("bag-open")), c("click", U("slot-select")), c("close", U("bag-close"))]], [/^chest-inventory$/, [c("open", "objects/chest-open"), c("click", U("slot-select")), c("close", "objects/chest-close")]],
  [/^(merchant-menu|trade-menu|sell-menu)$/, [c("open", "buildings/shop-bell"), c("buy", U("buy")), c("sell", U("sell")), c("close", U("menu-close"))]], [/^land-purchase-menu$/, [c("open", U("map-open")), c("buy", U("purchase-land")), c("close", U("menu-close"))]], [/^main-menu$/, [c("hover", U("hover")), c("click", U("confirm")), c("start", U("start-game"))]], [/^pause-menu$/, [c("open", U("pause")), c("click", U("click")), c("close", U("resume"))]], [/^game-over-menu$/, [c("open", U("game-over")), c("click", U("confirm"))]], [/^respawn-menu$/, [c("open", U("menu-open")), c("click", "player/respawn")]], [/^save-slot-menu$/, [c("open", U("menu-open")), c("click", U("click")), c("save", U("save"))]],
  [/^skill-(tree|detail)$/, [c("open", U("menu-open")), c("unlock", "fx/skill-unlock"), c("close", U("menu-close"))]], [/^(crafting-queue|cooking-menu|alchemy-menu|enchanting-menu|repair-menu|upgrade-menu|building-upgrade-menu|build-menu|furnace-interface|machine-interface)$/, null]];
const MAKE = { "cooking-menu": "machines/done", "alchemy-menu": "weapons/magic-wand", "enchanting-menu": "fx/skill-unlock", "repair-menu": "items/use-repair", "upgrade-menu": "fx/building-upgrade", "building-upgrade-menu": "fx/building-upgrade", "build-menu": "fx/build-placement", "crafting-queue": "fx/crafting-start", "furnace-interface": "machines/insert", "machine-interface": "machines/start" };
const TOAST = { "achievement-toast": "achievement-toast", "building-complete-toast": "building-toast", "crafting-complete-toast": "crafting-toast", "error-toast": "error", "insufficient-gold-toast": "not-enough", "insufficient-resource-toast": "insufficient", "inventory-full-toast": "inventory-full", "island-unlock-toast": "island-unlock-toast", "level-up-toast": "level-up-toast", "new-biome-toast": "new-biome-toast", "quest-complete-toast": "quest-complete", "quest-start-toast": "quest-start", "rare-item-toast": "rare-item-toast", "recipe-unlock-toast": "recipe-toast", "save-success-toast": "save", "skill-unlock-toast": "skill-toast", "tutorial-popup": "tutorial", "warning-toast": "warning" };

const LIGHT = { "campfire-light": "objects/campfire", "furnace-light": "objects/furnace", "torch-light": "objects/torch", "lantern-light": "objects/lamp-hum", "street-light": "objects/lamp-hum", "lava-light": "ambience/lava", "firefly-light": "weather/fireflies", "magic-light": "particles/magic", "crystal-light": "dungeon/crystal-hum", "water-caustics": "ambience/pond", "cave-darkness": "ambience/cave", "dungeon-darkness": "ambience/dungeon" };
const PARTICLE = { ash: "weather/falling-ash", dust: "fx/dust", ember: "weather/floating-embers", "experience-orb": "fx/experience-collect", flame: "objects/torch", "glowing-pixel": "fx/item-glow", heart: "fx/animal-heart", "holy-mote": "particles/holy", leaf: "weather/falling-leaves", "light-ray": "particles/holy", "magic-dust": "particles/magic", "magic-orb": "particles/magic", "poison-drop": "particles/poison", "shadow-wisp": "particles/shadow", "shockwave-ring": "particles/shockwave", smoke: "fx/smoke", snowflake: "weather/snow", "soil-clod": "particles/soil", star: "fx/harvest-sparkle", "water-bubble": "particles/bubbles", "water-drop": "fx/watering-droplets", "water-spray": "particles/spray", "wind-streak": "particles/wind" };

const PLAYER_MATERIAL = [c("surface", "steps/*")];
/** What an asset sounds like. `has(id)` tells whether a sound exists; `isLoop(id)` whether it runs without end. */
export function cuesFor(id, asset, { has, isLoop }) {
  const parts = id.split("/"), top = parts[0], name = parts.at(-1), sub = parts.length > 2 ? parts[1] : null;
  const same = (s) => [c(isLoop(s) ? "loop" : "play", s)];
  switch (top) {
    case "combat": return same(id);
    case "skills": return sub === "active" ? [c("hover", U("hover")), c("click", U("slot-select")), c("cast", `combat/${name}`)] : [c("hover", U("hover")), c("click", U("click")), c("unlock", "fx/skill-unlock")];
    case "player": return id === "player/idle" ? silent("standing still") : [...same(id), ...(/^player\/(walk|run|sprint)$/.test(id) ? PLAYER_MATERIAL : [])];
    case "fx": case "transitions": case "farming": return has(id) ? same(id) : silent(name === "player-shadow" ? "a shadow" : "nothing to hear");
    // the storm runs as rain and far thunder; the near strikes are sounds of their own, set off when a flash is drawn (or when
    // the game likes): a strike baked into the loop would come round every five seconds, the same each time
    case "weather": return id === "weather/thunderstorm" ? [c("loop", id), c("strike", "weather/thunder", 1.85)] : id === "weather/cloud-shadow" ? silent("a shadow passing over") : id === "weather/day-night" ? [c("day", "ambience/grassland"), c("night", "weather/moonlight"), c("sunrise", "weather/sunrise"), c("sunset", "weather/sunset")] : same(id);
    case "exploration": return EXPLORE[name] ?? same(id);
    case "dungeons": return DUNGEON[name] ?? [c("play", `dungeon/${name}`)];
    case "animals": return [c("call", id), ...(SECOND[name] ? [c(SECOND[name], `${id}-${SECOND[name]}`)] : [])];
    case "enemies": case "bosses": {
      const states = top === "bosses" ? BOSS_STATES : ENEMY_STATES, g = GAIT_OF[name] ?? "light";
      return [...states.map((s) => c(s, `${id}-${s}`)), c("move", `creatures/move-${g}`), c("spawn", top === "bosses" ? "creatures/boss-spawn" : "creatures/spawn"), ...(top === "bosses" ? [c("reward", "creatures/boss-reward")] : [c("stunned", "creatures/stunned")])];
    }
    case "characters": return [c("walk", "player/walk"), c("talk", `voices/${name}`)];
    case "portraits": return [c("talk", `voices/${name}`)];
    case "machines": {
      const s = /^conveyor/.test(name) ? "machines/conveyor-belt" : id;
      return /^(bank|anvil|fish-trap)$/.test(name) ? [c("loop", s), c("use", name === "bank" ? U("buy") : name === "anvil" ? "machines/done" : "fx/fishing-catch")] : [c("loop", s), c("start", "machines/start"), c("stop", "machines/stop"), c("done", "machines/done"), c("jam", "machines/jam"), c("insert", "machines/insert"), c("collect", "machines/collect")];
    }
    case "objects": { const o = OBJECT[name]; if (!o) throw new Error(`no cues for ${id}`); return typeof o[0] === "string" ? openClose(o[0]) : o; }
    case "buildings": {
      if (name === "well") return [c("use", "buildings/well")];
      if (name === "portal-building") return [c("loop", X("portal")), c("use", "player/teleport")];
      const l = pick(BUILDING_LOOP, name), open = asset.opt.includes("open") ? door : [];
      const out = [...(l ? [c("loop", `buildings/${l}`)] : []), ...open, ...(BUILDING_ALSO[name] ?? [])];
      return out.length ? out : [c("open", "buildings/enter")];
    }
    case "emotes": return [c("play", id)];
    case "trees": {
      if (/^(falling-tree|wind-pine-fall)$/.test(name)) return same(id);
      if (name === "tree-regrowth") return [c("play", "trees/regrow")];
      const m = name === "crystal-tree" ? "crystal" : name === "mushroom-tree" ? "mushroom" : "wood", fruit = /apple|fruit|oak|pine$|palm/.test(name) && name !== "wind-pine";
      return [c("hit", `materials/${m}-hit`), c("fall", "trees/falling-tree"), name === "crystal-tree" ? c("rustle", "trees/crystal-chime") : /burnt|dead/.test(name) ? c("rustle", "buildings/haunted") : c("rustle", "trees/rustle"), ...(fruit ? [c("fruit", "trees/fruit-drop")] : [])];
    }
    case "resources": return hits(pick(RESOURCE, name, "stone"));
    case "crops": return [c("plant", "items/plant-seed"), c("grow", "fx/crop-growth"), c("hit", "materials/plant-hit"), c("harvest", CROP_STEM.test(name) ? "materials/plant-break" : "fx/crop-harvest"), c("wither", "fx/crop-wither")];
    case "tiles": case "biomes": return ground(id, name);
    case "items": {
      const s = sub === "seeds" ? "seed" : pick(ITEM_SOUND, name, sub === "produce" ? "produce" : null); if (!s) throw new Error(`no sound for ${id}`);
      const use = sub === "seeds" ? "items/plant-seed" : pick(USE, name);
      return [c("pickup", `items/${s}`), ...(use ? [c("use", use)] : [])];
    }
    case "equipment": return [c("equip", `items/equip-${pick(EQUIP, name, "cloth")}`), c("unequip", U("unequip")), ...(/backpack/.test(name) ? [c("open", U("bag-open")), c("close", U("bag-close"))] : [])];
    case "weapons": return [c("use", id), c("hit", /shield/.test(name) ? "player/shield-block" : /arrow|bow$/.test(name) ? "weapons/arrow-hit" : /staff|wand/.test(name) ? { "fire-staff": "combat/fireball-impact", "ice-staff": "combat/ice-arrow-impact" }[name] ?? "weapons/blunt-hit" : /wooden-sword|boomerang/.test(name) ? "weapons/blunt-hit" : "weapons/sword-hit"), ...(/sword|dagger/.test(name) && !/wooden|stone/.test(name) ? [c("draw", "weapons/draw")] : [])];
    case "tools": return [c(isLoop(id) ? "loop" : "use", id)];
    case "lighting": return LIGHT[name] ? [c("loop", LIGHT[name])] : silent("light or shade: let what casts it do the sounding");
    case "particles": { const s = PARTICLE[name] ?? id; return same(s); }
    case "ui": {
      if (sub === "components") return COMPONENT[name]; if (sub === "hud") return HUD[name]; if (sub === "notifications") return [c("play", U(TOAST[name]))];
      if (sub === "menus") { const m = pick(MENU, name, undefined); return m === null ? [c("open", U("menu-open")), c("click", U("click")), c("confirm", MAKE[name]), c("close", U("menu-close"))] : m ?? [c("open", U("menu-open")), c("hover", U("hover")), c("click", U("click")), c("close", U("menu-close"))]; }
      return UI[name];
    }
  }
  throw new Error(`no cues for ${id}`);
}
