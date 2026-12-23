#!/usr/bin/env node
// Redraws the per-family item boards in docs/preview (food-items.png, gem-items.png, ...): each icon framed at 2x with
// its native-size copy beside it and its name below, the whole board enlarged 2x nearest-neighbour.
// node tools/item-groups.mjs [family ...]   (default: every family that has a board)
import { join } from "node:path";
import { composite, createFrame, createFx, hex, painterFor } from "../src/core/index.js";
import { allIds, loadEffect, ROOT, save, upscale } from "./lib/fxlib.mjs";
import { encodePNG } from "./lib/png.mjs";

const boards = {
  animal: ["animal-items", "Animal items", 7], components: ["component-items", "Components", 5],
  food: ["food-items", "Food and drink", 5], gems: ["gem-items", "Gems", 5],
  processed: ["processed-items", "Processed items", 5], produce: ["produce-items", "Produce", 6],
  raw: ["raw-items", "Raw items", 6],
};
const pick = process.argv.slice(2);
const families = pick.length ? pick : Object.keys(boards);
const BG = hex("#201d27"), RIM = hex("#3a3142"), FILL = hex("#57475a"), EDGE = hex("#6c5a6c"), TEXT = hex("#eadfca");
const CW = 73, CH = 55, BOX = 36, TOP = 24, LEFT = 9;

for (const family of families) {
  if (!boards[family]) throw new Error(`no board for ${family}: ${Object.keys(boards).join(", ")}`);
  const [file, title, cols] = boards[family];
  const ids = allIds().filter((id) => id.startsWith(`items/${family}/`));
  const rows = Math.ceil(ids.length / cols), W = LEFT * 2 + cols * CW, H = TOP + rows * CH + 2;
  const board = createFrame(W, H), p = painterFor(board);
  p.rect(0, 0, W, H, BG);
  p.text(`FARMFX ${title.toUpperCase()}`, LEFT, 7, TEXT, { font: "big" });
  for (const [i, id] of ids.entries()) {
    const { meta, mod } = await loadEffect(id);
    const [w, h] = meta.size, [ox, oy] = meta.origin;
    const icon = createFrame(w, h);
    createFx(mod, { x: ox, y: oy }).draw(icon);
    const cx = LEFT + (i % cols) * CW + 8, cy = TOP + Math.floor(i / cols) * CH;
    p.rect(cx, cy, BOX, BOX, RIM); p.rect(cx + 1, cy + 1, BOX - 2, BOX - 2, EDGE); p.rect(cx + 2, cy + 2, BOX - 4, BOX - 4, FILL);
    const put = (sx, sy, k) => {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const c = icon.color[y * w + x];
        if (c >>> 24) for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) board.color[(sy + y * k + dy) * W + sx + x * k + dx] = c;
      }
    };
    put(cx + (BOX - w * 2) / 2, cy + (BOX - h * 2) / 2, 2);
    put(cx + BOX + 3, cy + BOX - h + 2, 1);
    p.text(meta.name.toUpperCase(), cx + BOX / 2, cy + BOX + 6, TEXT, { font: "mini", align: "center" });
  }
  const rgba = composite(board, new Uint8ClampedArray(W * H * 4), BG);
  save(join(ROOT, "docs", "preview", `${file}.png`), encodePNG(W * 2, H * 2, upscale(rgba, W, H, 2)));
  console.log(`${file}.png  ${ids.length} icons`);
}
