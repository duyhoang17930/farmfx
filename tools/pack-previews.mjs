#!/usr/bin/env node
// The two composed previews the README links to, drawn from the library so they never go stale:
//   docs/preview/tree-pack.png           every tree on its own tile, the falling tree over time, the regrowth stages
//   docs/preview/island-exploration.png  two islands on the 16 px grid: shoreline, bridge, ore, locked plot, explorer
//
//   node tools/pack-previews.mjs                 both, 2x, into docs/preview
//   node tools/pack-previews.mjs --out DIR --scale 3

import { join } from "node:path";
import { createFrame, createFx, composite, backdrop, stockActor } from "../src/core/index.js";
import { rasterText, textWidth } from "../src/core/font.js";
import { ROOT, loadEffect, save, upscale } from "./lib/fxlib.mjs";
import { encodePNG } from "./lib/png.mjs";

const args = process.argv.slice(2), flag = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
const OUT = flag("out", join(ROOT, "docs", "preview")), K = +flag("scale", 2), T = 16;
const PAGE = [23, 26, 36, 255], INK = [244, 232, 200, 255], SHADE = [12, 14, 20, 255];

/** Draw one asset with its ground point at (x, y) after t seconds, the way a game would. */
async function put(frame, id, x, y, o = {}, t) {
  const { mod } = await loadEffect(id), m = mod.meta;
  const opts = { ...m.options, seed: 1, ...(m.actor ? { actor: stockActor(m.actor === 2 ? 2 : 1) } : {}), ...o, x, y };
  if (typeof opts.facing === "string" && !o.facing) opts.facing = "down";
  const inst = createFx(mod, opts), at = t ?? (m.loop ? m.duration * 0.3 : m.duration * 0.45);
  for (let s = 0; s < at; s += 1 / 30) inst.update(1 / 30);
  inst.draw(frame);
}
/** A cell on the field backdrop with one asset in it, composited to RGBA. */
async function cell(w, h, id, gx, gy, o, t) {
  const f = createFrame(w, h), bg = backdrop("field", w, h);
  f.color.set(bg.color ?? bg);
  await put(f, id, gx, gy, o, t);
  return composite(f, new Uint8ClampedArray(w * h * 4), null);
}
function page(W, H) { const rgba = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < W * H; i++) rgba.set(PAGE, i * 4); return rgba; }
function blit(rgba, W, src, w, h, x0, y0) {
  for (let y = 0; y < h; y++) rgba.set(src.subarray(y * w * 4, (y + 1) * w * 4), ((y0 + y) * W + x0) * 4);
}
function text(rgba, W, s, x0, y0, centre = false) {
  const x = centre ? Math.round(x0 - textWidth(s, "mini") / 2) : x0;
  const ink = (px, py, c) => rgba.set(c, (py * W + px) * 4);
  rasterText(s, "mini", (dx, dy) => ink(x + dx + 1, y0 + dy + 1, SHADE));
  rasterText(s, "mini", (dx, dy) => ink(x + dx, y0 + dy, INK));
}
function write(name, rgba, W, H) {
  const file = join(OUT, name + ".png");
  save(file, encodePNG(W * K, H * K, K > 1 ? upscale(rgba, W, H, K) : rgba));
  console.log(`${name}.png  ${W}x${H} -> ${W * K}x${H * K}`);
}

// ---------------------------------------------------------------- the tree pack
{
  const trees = ["oak", "birch", "maple", "willow", "pine", "palm", "fruit-tree", "bamboo-tree", "dead-tree", "snow-covered-tree",
    "burnt-tree", "mushroom-tree", "crystal-tree", "magical-tree", "sapling", "apple-tree", "acacia", "baobab", "cypress", "ginkgo",
    "wisteria", "mangrove", "hollow-oak", "wind-pine"];
  const C = 64, GAP = 10, COLS = 5, X0 = 10, Y0 = 22, W = X0 * 2 + COLS * C + (COLS - 1) * GAP;
  const rowsT = Math.ceil(trees.length / COLS), fallY = Y0 + rowsT * (C + 14) + 6, FW = 86, FH = 78;
  const growY = fallY + 14 + FH + 20, H = growY + 14 + C + 16;
  const rgba = page(W, H);
  text(rgba, W, "FARMFX TREES", X0, 8);
  for (const [i, id] of trees.entries()) {
    const x = X0 + (i % COLS) * (C + GAP), y = Y0 + Math.floor(i / COLS) * (C + 14);
    blit(rgba, W, await cell(C, C, "trees/" + id, C / 2, C - 6), C, C, x, y);
    text(rgba, W, id.replaceAll("-", " ").toUpperCase(), x + C / 2, y + C + 3, true);
  }
  text(rgba, W, "FALLING TREE", X0, fallY);
  const fgap = (W - X0 * 2 - 4 * FW) / 3;
  for (const [i, s] of [0, 0.5, 0.75, 1].entries()) {
    const x = Math.round(X0 + i * (FW + fgap));
    blit(rgba, W, await cell(FW, FH, "trees/falling-tree", 32, FH - 18, {}, s), FW, FH, x, fallY + 12);
    text(rgba, W, s.toFixed(2) + " S", x + FW / 2, fallY + 14 + FH + 2, true);
  }
  text(rgba, W, "TREE REGROWTH", X0, growY);
  const ggap = (W - X0 * 2 - 4 * C) / 3;
  for (const [i, name] of ["STUMP", "SAPLING", "YOUNG TREE", "MATURE MAPLE"].entries()) {
    const x = Math.round(X0 + i * (C + ggap));
    blit(rgba, W, await cell(C, C, "trees/tree-regrowth", C / 2, C - 6, { stage: i }, 0), C, C, x, growY + 12);
    text(rgba, W, name, x + C / 2, growY + 14 + C + 2, true);
  }
  write("tree-pack", rgba, W, H);
}

// ---------------------------------------------------------------- two islands and a bridge
{
  const MAP = [
    "..............................",
    "...######.....................",
    "..########...........######...",
    "..#########.........########..",
    "..##########........########..",
    ".###########.......#########..",
    ".############......#########..",
    ".############......#########..",
    ".###########.......########...",
    "..##########........#######...",
    "..#########.........######....",
    "...########...................",
    "....#####.....................",
    "..............................",
    "..............................",
  ];
  const W = MAP[0].length * T, H = MAP.length * T, frame = createFrame(W, H);
  const land = (c, r) => MAP[r]?.[c] === "#";
  for (let r = 0; r < MAP.length; r++) for (let c = 0; c < MAP[0].length; c++) {
    const x = c * T + 8, y = r * T + 12;
    await put(frame, "tiles/pond", x, y, { tileX: c, tileY: r, banks: "" }, 0); // shore tiles are drawn over water
    if (!land(c, r)) continue;
    const open = { N: !land(c, r - 1), E: !land(c + 1, r), S: !land(c, r + 1), W: !land(c - 1, r) };
    const edges = "NESW".split("").filter((d) => open[d]).join("");
    const corners = [["NE", 1, -1], ["SE", 1, 1], ["SW", -1, 1], ["NW", -1, -1]]
      .filter(([, dx, dy]) => land(c + dx, r) && land(c, r + dy) && !land(c + dx, r + dy)).map(([k]) => k);
    await put(frame, "exploration/island-shore", x, y, { tileX: c, tileY: r, edges, corners }, 0);
  }
  const scene = [
    ["trees/oak", 70, 92], ["tiles/rock", 124, 84, { moss: true }], ["tiles/berry-bush", 170, 102], ["objects/workbench", 66, 132],
    ["exploration/ore-deposit", 186, 150], ["exploration/gather-swing", 164, 154, { facing: "right", tool: "pickaxe" }, 0.33],
    ["objects/furnace", 60, 176], ["tiles/berry-bush", 112, 186], ["tiles/rock", 86, 196, { moss: false }],
    ["tiles/bridge", 232, 124, { water: false }], ["tiles/bridge", 280, 124, { water: false }],
    ["trees/pine", 384, 76], ["exploration/locked-plot", 344, 118, { price: 50 }], ["trees/oak", 420, 130],
    ["exploration/ore-deposit", 392, 166], ["tiles/rock", 356, 172, { moss: false }], ["tiles/stump", 412, 156],
  ];
  scene.sort((a, b) => a[2] - b[2]);
  for (const [id, x, y, o, t] of scene) await put(frame, id, x, y, o, t);
  write("island-exploration", composite(frame, new Uint8ClampedArray(W * H * 4), null), W, H);
}
