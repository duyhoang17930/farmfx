// Preview backdrops: what the tools and the gallery draw behind an effect. Sprite sheets stay transparent.

import { hex, mix } from "./color.js";
import { noise2, rand } from "./math.js";

const SKY = hex("#15131d"), SKY_TOP = hex("#0d0b14"), SKY_LOW = hex("#221d33");
const FLOOR_EDGE = hex("#4a4263"), FLOOR = hex("#2b2639"), FLOOR_DARK = hex("#211d2d"), MORTAR = hex("#1a1724");
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export const BACKDROPS = ["field", "dark", "ground", "sky", "day", "light", "black"];

const GRASS = ["#4a7a33", "#538538", "#5d9040", "#3f6b2e", "#74a64a", "#8dba58"].map(hex);

/**
 * The top-down field: grass seen from above, a faint 16 px tile grid lined up with the origin (ox, oy), so a thing's
 * footprint sits on a tile (tile edges 8 px either side of ox, the front edge 4 px below oy), and a few tufts.
 * Two close greens drift across it in patches that ignore the tiles, and the blades are gathered in a few tufts with
 * calm ground between them: a texture spread evenly over everything is noise, and buries what stands on it.
 */
function field(out, w, h, ox, oy) {
  const gx0 = ox - 8, gy0 = oy + 4;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const gx = x - gx0, gy = y - gy0, lx = ((gx % 16) + 16) % 16, ly = ((gy % 16) + 16) % 16;
      const n = noise2(gx / 26 + 90, gy / 19 + 90, 41) + 0.22 * noise2(gx / 5 + 40, gy / 4 + 40, 42);
      let c = GRASS[n > 0.42 ? 2 : n > 0.02 ? 1 : 0];
      // the grid: a dot every other pixel along the top and left edge of each tile, a hair darker
      if ((lx === 0 && ly % 4 === 0) || (ly === 0 && lx % 4 === 0)) c = mix(c, GRASS[3], 0.6);
      out[y * w + x] = c;
    }
  const put = (x, y, c) => { if (x >= 0 && x < w && y >= 0 && y < h) out[y * w + x] = c; };
  // tufts: little fans of blades, lit on the left, dark at the root; single blades between them
  for (let ty = Math.floor(-gy0 / 16) - 1; ty <= Math.ceil((h - gy0) / 16); ty++)
    for (let tx = Math.floor(-gx0 / 16) - 1; tx <= Math.ceil((w - gx0) / 16); tx++)
      for (let k = 0; k < 3; k++) {
        const r = rand(tx, ty, 50 + k);
        if (r > 0.5) continue;
        const x = gx0 + tx * 16 + 2 + Math.floor(rand(tx, ty, 60 + k) * 12), y = gy0 + ty * 16 + 3 + Math.floor(rand(tx, ty, 70 + k) * 11);
        if (r < 0.2) for (const [dx, dy, c] of [[0, 0, 3], [1, 0, 3], [-1, -1, 4], [0, -1, 4], [2, -1, 2], [-1, -2, 5], [1, -2, 4], [2, -2, 4]]) put(x + dx, y + dy, GRASS[c]);
        else (put(x, y, GRASS[3]), put(x, y - 1, GRASS[4]));
      }
  return out;
}
const DAY = ["#5b93c7", "#72a8d4", "#8dbddf", "#abd2e6", "#cbe4ea"].map(hex);

/**
 * A backdrop as a Uint32Array of w x h colors. kind: "field" (top-down grass on a 16 px grid lined up with the origin
 * at (groundX, groundY)) | "day" (a daylight sky in bands) | "dark" | "ground" (a stone floor from groundY down) | "sky" (night gradient with stars)
 * | "light" | "black".
 */
export function backdrop(kind, w, h, groundY = h, groundX = w / 2) {
  const out = new Uint32Array(w * h);
  if (kind === "field") return field(out, w, h, Math.round(groundX), Math.round(groundY));
  if (kind === "light") return out.fill(hex("#ebe8f0"));
  if (kind === "day") {
    for (let y = 0; y < h; y++) {
      const u = (y / Math.max(1, h - 1)) * DAY.length, i = Math.min(DAY.length - 1, Math.floor(u)), next = Math.min(DAY.length - 1, i + 1);
      for (let x = 0; x < w; x++) out[y * w + x] = DAY[u - i > 0.85 && (x + y) % 2 ? next : i];
    }
    return out;
  }
  if (kind === "black") return out.fill(hex("#000000"));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let c = SKY;
      if (kind === "sky") {
        const t = y / Math.max(1, h - 1), step = (t * 5 + BAYER[((y & 3) << 2) | (x & 3)] / 16) | 0;
        c = mix(SKY_TOP, SKY_LOW, Math.min(1, step / 4));
        const r = rand(x, y, 77);
        if (r > 0.994) c = mix(c, hex("#cfc8ff"), 0.35 + (r - 0.994) * 90);
      }
      if (kind === "ground" && y >= groundY) {
        const gy = y - groundY;
        if (gy === 0) c = FLOOR_EDGE;
        else {
          const row = Math.floor((gy - 1) / 5), off = row % 2 ? 6 : 0;
          const mortar = (gy - 1) % 5 === 4 || (x + off) % 12 === 0;
          c = mortar ? MORTAR : gy < 3 ? FLOOR : FLOOR_DARK;
        }
      }
      out[y * w + x] = c;
    }
  return out;
}
