#!/usr/bin/env node
// Presentation shots for the set: the cast lined up at one scale on the tile grid, and two game-resolution
// mock-ups (a boss fight in the dungeon, a morning on the farm) with the HUD on top. Everything is drawn from the
// library at 1x and enlarged nearest-neighbour, so the shots show the real pixels.
//
//   node tools/showcase.mjs                     records/showcase/{cast,mockup-dungeon,mockup-farm}@4x.png
//   node tools/showcase.mjs --out DIR --scale 3

import { join } from "node:path";
import { createFrame, createFx, composite, backdrop, stockActor, painterFor } from "../src/core/index.js";
import { rasterText, textWidth } from "../src/core/font.js";
import { ROOT, allIds, loadEffect, save, upscale } from "./lib/fxlib.mjs";
import { encodePNG } from "./lib/png.mjs";

const args = process.argv.slice(2), flag = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
const OUT = flag("out", join(ROOT, "records", "showcase")), K = +flag("scale", 4);
const T = 16;

/** Draw one asset at (x, y) (its ground point) at time t, as a game would: 2x effects at world scale. */
async function put(frame, id, x, y, o = {}, t) {
  const { mod } = await loadEffect(id), m = mod.meta;
  const opts = { ...m.options, seed: 1, ...(m.actor ? { actor: stockActor(m.actor === 2 ? 2 : 1), ...(m.actor === 2 ? { drawScale: 0.5 } : {}) } : {}), ...o, x, y };
  if (typeof opts.facing === "string" && !o.facing) opts.facing = "down";
  if (typeof opts.state === "string" && !o.state) opts.state = "idle";
  if ("stage" in opts && o.stage === undefined) opts.stage = 4;
  const inst = createFx(mod, opts), at = t ?? (m.loop ? m.duration * 0.3 : m.duration * 0.45);
  for (let s = 0; s < at; s += 1 / 30) inst.update(1 / 30);
  inst.draw(frame);
  return m;
}
function label(rgba, W, s, cx, y, fg = [236, 238, 244], bg = [24, 28, 38]) {
  const tw = textWidth(s, "mini"), x0 = Math.round(cx - tw / 2);
  for (let yy = y - 2; yy < y + 7; yy++) for (let xx = x0 - 2; xx < x0 + tw + 2; xx++) rgba.set([...bg, 255], (yy * W + xx) * 4);
  rasterText(s, "mini", (x, yy) => rgba.set([...fg, 255], ((y + yy) * W + x0 + x) * 4));
}
function out(name, frame, W, H, bgKind, labels = []) {
  const rgba = composite(frame, new Uint8ClampedArray(W * H * 4), bgKind ? backdrop(bgKind, W, H, 0, 0) : null);
  for (const l of labels) label(rgba, W, ...l);
  save(join(OUT, `${name}@${K}x.png`), encodePNG(W * K, H * K, upscale(rgba, W, H, K)));
  console.log(`${name}@${K}x.png  ${W}x${H} -> ${W * K}x${H * K}`);
}

// ---------------------------------------------------------------- the cast, one scale
{
  const ids = allIds();
  const rows = [
    ["player/idle", ...ids.filter((i) => i.startsWith("characters/")).slice(0, 7), "animals/chicken", "animals/cow", "animals/sheep"],
    ids.filter((i) => i.startsWith("enemies/")).slice(0, 14),
    ids.filter((i) => i.startsWith("enemies/")).slice(14, 28),
    ["player/idle", ...ids.filter((i) => i.startsWith("bosses/")).slice(0, 7)],
    ["player/idle", ...ids.filter((i) => i.startsWith("bosses/")).slice(7)],
  ];
  const W = 640, rowH = [48, 56, 56, 112, 112], H = rowH.reduce((a, b) => a + b, 0) + 16;
  const frame = createFrame(W, H), labels = [];
  let y = 8;
  for (const [r, list] of rows.entries()) {
    y += rowH[r];
    const gap = (W - 64) / list.length;
    for (const [i, id] of list.entries()) {
      const x = 32 + Math.round(gap * (i + 0.5));
      await put(frame, id, x, y - 10);
      if (r >= 3 || i % 2 === 0) labels.push([id.split("/")[1].replaceAll("-", " ").toUpperCase().slice(0, 14), x, y - 6]);
    }
  }
  out("cast", frame, W, H, "field", labels);
}

// ---------------------------------------------------------------- the animated sheet: groups, 4-frame strips
// Every row is one character; every strip is one of its loops sampled at four even steps, labelled the way an
// animator would (Idle Cycle, Walk Cycle, Attack 1...). The frames are the real asset at 1x, nothing redrawn.
{
  const people = (id, name) => [name, [["IDLE CYCLE", id, { anim: "idle", facing: "down" }], ["WALK CYCLE", id, { anim: "walk", facing: "down" }], ["WALK SIDE", id, { anim: "walk", facing: "right" }]]];
  const beast = (id, name, attack = "attack") => [name, [["IDLE CYCLE", id, { state: "idle" }], ["WALK CYCLE", id, { state: "move" }], ["ATTACK 1", id, { state: attack }]]];
  const boss = (id, name) => [name, [["IDLE CYCLE", id, { state: "idle" }], ["WALK CYCLE", id, { state: "move" }], ["ATTACK 1", id, { state: "attack" }], ["ATTACK 2", id, { state: "attack-heavy" }]]];
  const sections = [
    ["PLAYER CHARACTERS", 40, 34, [
      ["PLAYER", [["IDLE CYCLE", "player/idle", {}], ["WALK CYCLE", "player/walk", {}], ["ATTACK 1", "player/sword-attack", {}], ["FARM", "player/watering", {}]]],
      people("characters/ash", "ASH"), people("characters/clove", "CLOVE"), people("characters/farmer", "FARMER")]],
    ["LIVESTOCK", 52, 40, [
      ["COW", [["GRAZE", "animals/cow", { anim: "graze" }], ["WALK CYCLE", "animals/cow", { anim: "walk" }], ["IDLE CYCLE", "animals/cow", { anim: "idle" }]]],
      ["SHEEP", [["GRAZE", "animals/sheep", { anim: "graze" }], ["WALK CYCLE", "animals/sheep", { anim: "walk" }], ["IDLE CYCLE", "animals/sheep", { anim: "idle" }]]],
      ["CHICKEN", [["PECK CYCLE", "animals/chicken", {}]]]]],
    ["DUNGEON ENEMIES", 60, 50, [
      beast("enemies/skeleton", "SKELETON"), beast("enemies/goblin-warrior", "GOBLIN WARRIOR"), beast("enemies/blue-slime", "BLUE SLIME"),
      beast("enemies/bat", "BAT"), beast("enemies/spider", "SPIDER")]],
    ["BOSSES", 100, 92, [
      boss("bosses/skeleton-king", "SKELETON KING"), boss("bosses/fire-dragon", "FIRE DRAGON"), boss("bosses/ancient-tree-guardian", "TREANT"),
      boss("bosses/lava-titan", "LAVA TITAN"), boss("bosses/slime-king", "SLIME KING"), boss("bosses/ancient-demon", "ANCIENT DEMON")]],
  ];
  const NAME = 84, GAP = 12, W = NAME + 4 * (4 * 100 + GAP) + 8;
  let H = 6;
  for (const [, , ch, rows] of sections) H += 18 + rows.length * (ch + 14);
  const frame = createFrame(W, H), labels = [], heads = [];
  let y = 6;
  for (const [title, cw, ch, rows] of sections) {
    heads.push([title, y]); y += 18;
    for (const [name, strips] of rows) {
      labels.push([name, NAME / 2, y + ch / 2 + 4, [255, 240, 196]]);
      let x = NAME;
      for (const [label, id, o] of strips) {
        const { mod } = await loadEffect(id), d = mod.meta.duration, loop = mod.meta.loop;
        labels.push([label, x + 2 * cw, y + 2, [190, 200, 214]]);
        for (let i = 0; i < 4; i++) await put(frame, id, x + cw * (i + 0.5), y + ch + 2, o, loop ? d * i / 4 : d * (i + 0.5) / 4);
        x += 4 * cw + GAP;
      }
      y += ch + 14;
    }
  }
  const rgba = composite(frame, new Uint8ClampedArray(W * H * 4), backdrop("field", W, H, 0, 0));
  for (const [title, hy] of heads) {
    for (let yy = hy; yy < hy + 13; yy++) for (let xx = 4; xx < W - 4; xx++) rgba.set([27, 31, 42, 255], (yy * W + xx) * 4);
    rasterText(title, "mini", (x, yy) => rgba.set([255, 214, 120, 255], ((hy + 4 + yy) * W + 10 + x) * 4));
  }
  for (const [s2, cx, ly, fg] of labels) label(rgba, W, s2, cx, ly, fg);
  save(join(OUT, `sheet@${K}x.png`), encodePNG(W * K, H * K, upscale(rgba, W, H, K)));
  console.log(`sheet@${K}x.png  ${W}x${H} -> ${W * K}x${H * K}`);
}

// ---------------------------------------------------------------- a boss fight in the dungeon
// Daylight falls through a hole in the ceiling between the player and the Skeleton King; everything outside it and
// the torches steps down into the dark (three banded levels, not a gradient). Cracked flags and loose bones on the
// floor, sparks off the swing, an impact flash and bone chips on the boss, his bar draining after the hit.
{
  const W = 320, H = 180, frame = createFrame(W, H);
  const DUNGEON_STONE = ["#232a38", "#3a4558", "#526073", "#6f7f92", "#a3b3c2"];
  for (let r = 0; r < 12; r++) for (let c = 0; c < 20; c++) {
    const wall = r < 2, cracked = !wall && c >= 7 && c <= 13 && r >= 5 && r <= 9 && (c + r) % 3 !== 0;
    await put(frame, wall ? "dungeons/dungeon-wall" : cracked ? "dungeons/cracked-floor" : "dungeons/dungeon-floor", c * T + 8, r * T + 12,
      { tileX: c, tileY: r, ...(wall ? {} : { palette: DUNGEON_STONE }), edges: wall ? (r ? "NEW" : "ESW") : "", corners: [] }, 0);
  }
  // loose bones on the floor: a shaft with a knob at each end, some snapped
  const pd = painterFor(frame), BONE_C = [0x5a4a4a, 0xa89a88, 0xd8ccb6, 0xf2ead8].map((v) => (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >>> 16)) >>> 0);
  for (const [x, y, dx, dy, snapped] of [[118, 148, 4, 1, 0], [214, 132, -3, 2, 1], [232, 152, 4, -1, 0], [96, 116, 2, 2, 1], [262, 104, -4, 0, 0], [150, 160, 3, -2, 1]]) {
    pd.place(0, 0); pd.line(x, y, x + dx, y + dy, BONE_C[2]); pd.px(x, y + 1, BONE_C[0]);
    pd.px(x - Math.sign(dx), y, BONE_C[3]); if (!snapped) pd.px(x + dx + Math.sign(dx), y + dy, BONE_C[3]);
  }
  const scene = [
    ["dungeons/dungeon-torch", 40, 78], ["dungeons/dungeon-torch", 280, 78], ["dungeons/cobweb", 14, 46], ["objects/golden-chest", 296, 112],
    ["dungeons/spike-trap", 56, 156], ["dungeons/skeleton-remains", 268, 166],
    ["bosses/skeleton-king", 184, 112, { state: "hurt" }, 0.55], ["enemies/skeleton", 262, 128, { state: "move", facing: "left" }],
    ["enemies/bat", 104, 62, { state: "move" }], ["player/sword-attack", 168, 146, { facing: "up" }, 0.32],
  ].sort((a, b) => a[2] - b[2]);
  for (const [id, x, y, o, t] of scene) await put(frame, id, x, y, o, t);
  // the swing, its sparks, the hit
  await put(frame, "combat/sword-slash", 170, 138, { angle: -Math.PI / 2 }, 0.12);
  await put(frame, "particles/spark", 174, 120, {}, 0.2);
  await put(frame, "particles/star", 160, 128, {}, 0.3);
  await put(frame, "combat/enemy-hit", 184, 86, {}, 0.08);
  await put(frame, "particles/stone-chip", 188, 84, { palette: ["#5a4a4a", "#a89a88", "#d8ccb6", "#f2ead8"] }, 0.18);
  // light: the shaft and the torches
  await put(frame, "lighting/light-shaft", 176, 124, { height: 120, pool: 30 }, 1.2);
  for (const x of [40, 280]) await put(frame, "lighting/torch-light", x, 78, { lift: 33, radius: 20 }, 0.4);
  // chiaroscuro: step everything away from the light down into the dark, in three bands
  const near = (x, y) => {
    const v = Math.max(0, Math.min(1, (y - 4) / 120)), w = 6 + 24 * v, beam = y < 124 ? Math.abs(x - 176) / (w * 1.25) : 99;
    const pool = Math.hypot((x - 176) / 44, (y - 124) / 22);
    const torch = Math.min(Math.hypot((x - 40) / 34, (y - 58) / 30), Math.hypot((x - 280) / 34, (y - 58) / 30));
    return Math.min(beam, pool, torch);
  };
  const dk = painterFor(frame), DARK = 0xff1a0e0e;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = near(x, y), a = d < 1 ? 0 : d < 1.6 ? 1 / 3 : d < 2.4 ? 1 / 2 : 2 / 3;
    if (a) dk.blendPx(x, y, DARK, a);
  }
  // HUD
  await put(frame, "ui/health-bar", 52, 14, { value: 0.72 }, 0);
  await put(frame, "ui/hud/boss-health-bar", 236, 14, { value: 58, trail: 76, max: 100, label: "Skeleton King" }, 0.45);
  await put(frame, "ui/hotbar", 160, 164, { selected: 1 }, 0);
  out("mockup-dungeon", frame, W, H, null);
}

// ---------------------------------------------------------------- a morning on the farm
{
  const W = 320, H = 180, frame = createFrame(W, H);
  for (let r = 0; r < 12; r++) for (let c = 0; c < 20; c++) {
    const soil = c >= 9 && c <= 16 && r >= 6 && r <= 10, path = r === 5 && c < 18 || c === 7 && r >= 5;
    if (soil) {
      const e = (c === 9 ? "W" : "") + (c === 16 ? "E" : "") + (r === 6 ? "N" : "") + (r === 10 ? "S" : "");
      await put(frame, "tiles/tilled-soil", c * T + 8, r * T + 12, { tileX: c, tileY: r, edges: e, wet: 0.6 }, 0);
    } else if (path) {
      const e = (r === 5 && c > 0 ? "W" : "") + (r === 5 && c < 17 ? "E" : "") + (c === 7 && r > 5 ? "N" : "") + (c === 7 && r < 11 ? "S" : "") + (c === 7 && r === 5 ? "S" : "");
      await put(frame, "tiles/grass", c * T + 8, r * T + 12, { tileX: c, tileY: r }, 0);
      await put(frame, "tiles/dirt-path", c * T + 8, r * T + 12, { tileX: c, tileY: r, edges: e }, 0);
    } else await put(frame, "tiles/grass", c * T + 8, r * T + 12, { tileX: c, tileY: r }, 0);
  }
  const crops = ["crops/carrot", "crops/tomatoes", "crops/corn", "crops/cabbages", "crops/wheat", "crops/potatoes"];
  const scene = [["buildings/farmhouse", 60, 76], ["trees/oak", 300, 132], ["trees/oak", 18, 150], ["objects/shipping-bin", 108, 78],
    ["objects/mailbox", 132, 76]];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) if ((c + r) % 3 !== 2) scene.push([crops[(c + r * 2) % crops.length], 160 + c * 16, 116 + r * 16, { stage: 2 + ((c * 7 + r) % 3) }]);
  scene.push(["player/watering", 154, 134], ["farming/water", 160, 134], ["animals/chicken", 60, 126, { facing: "right" }],
    ["animals/chicken", 86, 140], ["animals/cat", 124, 110], ["fx/harvest-sparkle", 208, 148]);
  scene.sort((a, b) => a[2] - b[2]);
  for (const [id, x, y, o] of scene) await put(frame, id, x, y, o);
  await put(frame, "ui/health-bar", 52, 14, { value: 0.9 }, 0);
  await put(frame, "ui/currency", 278, 16, { amount: 1250 }, 0);
  await put(frame, "ui/hotbar", 160, 164, { selected: 2 }, 0);
  out("mockup-farm", frame, W, H, null);
}
