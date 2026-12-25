// Explosions, ground blows and hits drawn on the same ground plane as the skills: every circle on the floor is an
// ellipse, every stone has its own place to land, fire is tongues, smoke is round-lit puffs, and all of it goes away by
// shrinking. Same entry format as skill-art.js: t runs 0..1, the origin is the feet, aimed things go right.
import { effectOf, ELEMENTS, motes, SKILLS } from "./skill-art.js";
import { breaker, foam, splash } from "./spells/thuy.js";
import { runeBand } from "./spells/arcana.js";
import { drake, drakeMouth } from "./spells/creatures.js";
import { raven } from "./spells/giants.js";
import { phoenix } from "./spells/pyres.js";
import { cube, fragments, hexSphere, tesseract } from "./spells/cosmos.js";
import { noise2 } from "../../core/index.js";
import { abs, ball, bolt, burning, chips, cloud, cos, cracks, CREAM, drop, dust, ease, flameLick, flames, floorRing, gather, glint, hitStar, hold, hypot, INK, K, lerp, max, min, nugget, petal, PI, pulse, ramp, rand, round, seg, shape, sigil, sin, slash, soft, sparks, spike, stain, STONE, TAU, tube, WHITE } from "./spells/kit.js";

const FIRE = ramp(ELEMENTS.fire), SMOKE = ramp(["#2a1824", "#4a2c34", "#704a48", "#987064", "#c8a48c"]), WOOD = ramp(["#2e1f26", "#5a3a30", "#86583c", "#b48350", "#e0b878"]), IRON = ramp(["#22222e", "#434758", "#6d7484", "#a2abb4", "#e0e8e4"]), SOIL = ramp(["#2f2429", "#553d35", "#7f5d44", "#aa8259", "#d6b482"]);

/** Bits thrown up from a blow. Each has its own arc and its own spot on the ground, where it lies until `end` shrinks it. */
export function rubble(p, u, n, r, h, s, C, seed, end = 0, x0 = 0, y0 = 0, draw) {
  if (u <= 0 || end >= 1) return; const L = [];
  for (let i = 0; i < n; i++) {
    const a = (i + 0.8 * rand(i, 1, seed)) * TAU / n, R = r * (0.34 + 0.66 * rand(i, 2, seed)), f = min(1, u / (0.26 + 0.2 * rand(i, 3, seed))), g = seg(u, 0.46, 0.6), q = f + 0.08 * ease.outQuad(g), H = h * (0.45 + 0.55 * rand(i, 4, seed));
    L.push([x0 + cos(a) * R * q, y0 + sin(a) * R * q * K, 4 * H * f * (1 - f) + (f >= 1 ? 3 * sin(PI * g) : 0), s * (0.55 + 0.6 * rand(i, 5, seed)) * (1 - end), a + f * (5 + 4 * rand(i, 6, seed)), i]);
  }
  for (const [x, y, z, k, a, i] of L.sort((m, o) => m[1] - o[1])) { if (k < 0.5) continue; stain(p, x, y + 1, k * 1.2, INK, 0.3); draw ? draw(x, y - z, k, a, i) : nugget(p, x, y - z - k * 0.4, k, C, a); }
}
/** Where the lumps of a puff of fire sit, as in cloud(): [heading, distance, size] in the puff's radius. */
const LUMPS = [[-1.7, 0.56, 0.56], [-0.6, 0.62, 0.5], [-2.8, 0.6, 0.5], [0.5, 0.62, 0.46], [2.3, 0.58, 0.48], [1.4, 0.52, 0.44]];
/** Burning gas as one billowing body. list: [x, y, r, heat]: heat 1 is white hot, 0.5 orange, under 0.2 it is smoke.
 *  Every lump glows on the side that faces the core (cx, cy) and is sooty on its far side; smoke is lit from the sky.
 *  eat 0..1 opens holes in it until nothing is left. */
export function inferno(p, list, C, S = SMOKE, { cx = 0, cy = 0, eat = 0, seed = 1 } = {}) {
  const live = []; for (const [x, y, r, e] of list) { if (r <= 0.7) continue; live.push([x, y, r < 3 ? r : r * 0.86, x, y, r, e]); if (r >= 3) for (const [a, d, z] of LUMPS) { const w = a + 0.6 * sin(r * 0.7 + a * 3 + x * 0.05); live.push([x + cos(w) * r * d, y + sin(w) * r * d * 0.94, r * z, x, y, r, e]); } }
  if (!live.length || eat >= 1) return; live.sort((a, b) => a[4] + a[5] * 0.4 - b[4] - b[5] * 0.4 || a[1] - b[1]);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y, r] of live) { x0 = min(x0, x - r); y0 = min(y0, y - r); x1 = max(x1, x + r); y1 = max(y1, y + r); } x0 = Math.floor(x0); y0 = Math.floor(y0);
  const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(y1) - y0 + 1, own = new Int16Array(w * h).fill(-1), f = p.fx < 0 ? -1 : 1, F = [S[0], S[1], C[0], C[1], C[2], C[3], C[4], WHITE];
  for (const [n, [a, b, r]] of live.entries()) for (let j = max(0, Math.floor(b - r) - y0), e = min(h - 1, Math.ceil(b + r) - y0); j <= e; j++) { const dy = j + y0 + 0.5 - b, q = r * r - dy * dy; if (q <= 0) continue; const m = Math.sqrt(q); for (let k = max(0, round(a - m) - x0), g = min(w - 1, round(a + m) - x0 - 1); k <= g; k++) own[j * w + k] = n; }
  if (eat > 0) for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) if (own[k] >= 0 && noise2((i + x0) / 7 + seed, (j + y0) / 6, 5) * 0.5 + 0.5 < eat * 1.05) own[k] = -1;
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) {
    if (own[k] < 0) continue; const [a, b, r, X, Y, R, heat] = live[own[k]], x = i + x0 + 0.5, y = j + y0 + 0.5, nx = (x - a) / r, ny = (y - b) / r, mx = (x - X) / R, my = (y - Y) / R, gx = cx - x, gy = cy - y, g = hypot(gx, gy) + 6, z = Math.sqrt(max(0, 1 - nx * nx - ny * ny));
    const inw = (nx * gx + ny * gy) / g, big = (mx * gx + my * gy) / g, rim = !i || !j || i === w - 1 || j === h - 1 || own[k - 1] < 0 || own[k + 1] < 0 || own[k - w] < 0 || own[k + w] < 0;
    let v = heat * 6.4 + 1.2 * inw + 0.9 * big + 1.1 * (z - 0.6) + 0.8 * noise2(x / 6 + seed * 3, y / 6, 2); if (rim) v -= 1.7;
    if (v >= 2 && heat > 0.16) { p.px(i + x0, j + y0, F[min(7, Math.floor(v))]); continue; }
const near = (u, v) => hypot(u * f + 0.32, v + 0.44), l = 1.1 - 0.72 * near(nx, ny) - 0.42 * near(mx, my) + 0.14 * (1 - 2 * j / h), d = heat > 0.1 ? 1 : 0; p.px(i + x0, j + y0, S[max(0, (rim && l < 0.2 ? 1 : l > 0.62 ? 4 : l > 0.14 ? 3 : l > -0.3 || r < 2.4 ? 2 : 1) - d)]);
  }
}
/** The puffs of an explosion r px across its half, on the ground at (0, 0), over its life u: a ball that swells at once, cools
 *  from outside in and climbs away as smoke; a skirt that runs along the floor. */
export function blastPuffs(u, r, seed, { lean = 0, lift = 0.75, skirt = 1, hot = 1 } = {}) {
  const L = [], out = 1 - (1 - min(1, u / 0.3)) ** 4, pop = ease.outCubic(seg(u, 0, 0.07)), up = r * lift * ease.inOutQuad(seg(u, 0.1, 1));
  if (skirt) for (let i = 0; i < 18; i++) { const a = (i + 0.8 * rand(i, 11, seed)) * TAU / 18, v = seg(u, 0, 0.46 + 0.2 * rand(i, 12, seed)), R = r * (0.45 + 0.7 * ease.outCubic(v)) * (0.8 + 0.3 * rand(i, 13, seed)); L.push([cos(a) * R, sin(a) * R * K - 2 - r * 0.1 * v, r * 0.2 * pop * (1 - v) ** 0.9 * (0.6 + 0.7 * rand(i, 14, seed)), 1.02 * hot - 0.8 * v ** 1.6]); }
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4 + rand(i, 5, seed), d = Math.sqrt((i + 0.3) / 15), v = min(1, u / (0.74 + 0.26 * rand(i, 6, seed))), x = cos(a) * d * r * 0.56 * out, y = -r * 0.46 + sin(a) * d * r * 0.46 * out;
    L.push([x * (1 + 0.25 * v) + lean * r * 0.35 * out, min(-2, y) - up * (0.55 + 0.6 * rand(i, 7, seed)), r * (0.44 - 0.14 * d) * (0.85 + 0.35 * rand(i, 8, seed)) * pop * (1 - v) ** 0.5, (1.16 - 0.24 * d) * hot - (0.9 + 0.25 * d) * (v / 0.78) ** 1.7]);
  }
  return L;
}
/** Embers thrown out of a fire: each on its own arc, long while it is fast, one pixel before it goes out. */
export function embers(p, u, n, r, C, seed, x0 = 0, y0 = -8) {
  for (let i = 0; i < n; i++) { const o = 0.08 * rand(i, 1, seed), v = seg(u, o, 0.5 + 0.5 * rand(i, 2, seed)); if (v <= 0.1 || v >= 1) continue; const a = lerp(-1.5, 1.5, rand(i, 3, seed)), D = r * (0.6 + 0.8 * rand(i, 4, seed)), at = (q) => [x0 + sin(a) * D * ease.outQuad(q), y0 - cos(a) * D * ease.outQuad(q) + r * 0.7 * q * q], [x, y] = at(v), [X, Y] = at(max(0, v - 0.07)); v < 0.45 ? p.beam(X, Y, x, y, i % 3 ? 1 : 2, C[4]) : p.px(x, y, C[v < 0.75 ? 3 : 2]); }
}
/** A whole explosion on the ground at (0, 0): flash, fire, smoke, embers. */
export function explode(p, u, r, C, seed, o = {}) {
  if (u <= 0 || u >= 1) return; const n = 2 * (o.jets ?? 7) + 1, lean = o.lean ?? 0, T = [], up = r * (o.lift ?? 0.75) * ease.inOutQuad(seg(u, 0.1, 1));
  // a crown of flame all round the ball: it leaps out with the blast, then every tongue bends upward, licks and burns down
  for (let i = 0; i < n; i++) { const a = lerp(-1.75, 1.75, i / (n - 1)) + (rand(i, 1, seed) - 0.5) * 0.16, q = i % 2 ? 0.5 + 0.5 * rand(i, 2, seed) : 0.3 * rand(i, 2, seed), end = 0.5 + 0.26 * rand(i, 3, seed), k = ease.outBack(seg(u, 0, 0.09)) * (1 - ease.inQuad(seg(u, 0.12, end))), R = r * (0.3 + 0.2 * ease.outCubic(seg(u, 0, 0.3))), lick = 1 + 0.16 * sin(u * 50 + i * 2.3); T.push([lean * r * 0.3 + sin(a) * R * 1.1, min(0, -r * 0.42 - cos(a) * R) - up * 0.7, r * (0.44 + 0.5 * q) * k * lick, r * (0.17 + 0.05 * q) * min(1, k * 1.3), rand(i, 5, seed), a * lerp(1, 0.45, seg(u, 0.05, 0.4)) + lean * 0.3]); }
  flames(p, T, C, u * 4); inferno(p, [...blastPuffs(u, r, seed, o), ...(o.more ?? [])], C, o.S ?? SMOKE, { cx: lean * r * 0.3, cy: -r * 0.36 - up * 0.7, eat: ease.inQuad(seg(u, 0.42, 0.9)), seed });
  embers(p, u * 1.15, round(r * 0.8), r * 1.3, C, seed); p.glow(0, -r * 0.4 - up * 0.5, r * 1.7, C[2], 0.7 * (1 - seg(u, 0.1, 0.75))); if (u < 0.05) hitStar(p, 0, -r * 0.35, r * 1.3, 0.1 + u * 9, [C[0], C[1], C[3], C[4], WHITE], 7);
}
const scorch = (p, r, t, a = 0.5) => { const k = 1 - ease.inQuad(seg(t, 0.72, 0.99)); stain(p, 0, 0, r * k, INK, a); stain(p, 0, 0, r * 0.62 * k, INK, a * 0.7); };

/** A powder keg about to go: staves, two hoops, a lit fuse. */
function keg(p, x, y, k) {
  stain(p, x, 1, 12, INK, 0.35);
  shape(p, soft([[x - 6, y], [x - 8.5, y - 9], [x - 6.5, y - 18], [x + 6.5, y - 18], [x + 8.5, y - 9], [x + 6, y], [x, y + 2]], 1), (X, Y) => { const q = (X - x) / 8.5, hoop = abs(Y - y + 3.5) < 1.2 || abs(Y - y + 14) < 1.2; return hoop ? IRON[q < -0.3 ? 3 : q < 0.45 ? 2 : 1] : round(X - x + 20) % 4 === 0 ? WOOD[1] : WOOD[q < -0.35 ? 4 : q < 0.35 ? 3 : 2]; }, WOOD[0]);
  p.ellipse(x, y - 18, 6.6, 2.8, WOOD[0]); p.ellipse(x, y - 18, 5.4, 2, WOOD[3]); p.line(x - 3, y - 18, x + 3, y - 18, WOOD[2]);
  const l = 7 * (1 - k), fx = x + 2 + l * 0.5, fy = y - 19 - l; p.line(x + 1, y - 18, fx, fy, SMOKE[0]); p.glow(fx, fy, 9, FIRE[3], 0.7); hitStar(p, fx, fy, 7, 0.2 + 0.25 * ((k * 9) % 1), FIRE, 5);
}
const stave = (p) => (x, y, k, a) => { const c = cos(a) * k * 2, d = sin(a) * k * 1.4; tube(p, [[x - c, y - d], [x + c, y + d]], k * 0.55, WOOD, { tone: 3 }); };
/** Torn slabs of ground, tipping away from the blow. */
function slabs(p, n, R, g, seed, C = SOIL) {
  if (g <= 0.04) return;
  for (const [ca, sa, i] of Array.from({ length: n }, (_, i) => { const a = (i + 0.6 * rand(i, 3, seed)) * TAU / n; return [cos(a), sin(a), i]; }).sort((a, b) => a[1] - b[1])) {
    const q = rand(i, 4, seed), D = R * (0.8 + 0.3 * rand(i, 5, seed)), x = ca * D, y = sa * D * K, h = (5 + 9 * q) * g, w = (4 + 4 * rand(i, 6, seed)) * min(1, g * 1.5), l = ca * 6 * g;
    shape(p, [[x - w, y + 2], [x - w * 0.7 + l, y - h * 0.8], [x + w * (q - 0.5) + l, y - h - 1], [x + w * 0.8 + l, y - h * 0.6], [x + w, y + 2]], (X, Y) => (Y < y - h * 0.62 ? C[4] : X < x + l * 0.5 ? C[3] : C[i % 2 ? 2 : 1]), C[0]);
  }
}
/** One heavy swing: the weapon's weight drawn back, a broad crescent, and the ground split where it lands. */
const cleave = (desc, el, heavy) => ({ el, d: 1.3, size: [160, 116], origin: [54, 88], hit: 0.3, desc, options: { radius: 38 },
  paint(p, t, C, o) {
    const r = o.radius, x = r * 0.98, u = seg(t, 0.2, 0.34), hit = seg(t, 0.3, 1), pre = seg(t, 0, 0.2);
    if (t < 0.2) { gather(p, -r * 0.34, -r * 0.95, pre, 9, 15, C, o.seed); glint(p, -r * 0.34, -r * 0.95, 2 + 3 * pre, C[3], C[4]); return; }
    if (hit > 0) { const end = seg(hit, 0.62, 0.98); p.tx += x * p.fx; stain(p, 0, 1, 20 * (1 - end), INK, 0.4); cracks(p, 0, 1, r * 0.72 * ease.outCubic(seg(hit, 0, 0.12)) * (1 - end), 7, SOIL[0], o.seed); floorRing(p, 0, 1, 7 + r * 0.66 * ease.outCubic(seg(hit, 0, 0.45)), C, 1 - seg(hit, 0.05, 0.5), K); dust(p, 0, 1, seg(hit, 0.02, 0.8), r * 0.72, CREAM, 8, 3.6);
      slabs(p, heavy ? 9 : 6, heavy ? 17 : 14, ease.outBack(seg(hit, 0, 0.12)) * (1 - end), o.seed); rubble(p, seg(hit, 0, 0.75), 9, r * 0.8, 20, 2.6, SOIL, o.seed, end); p.tx -= x * p.fx; }
    slash(p, 2, -r * 0.42, r, r * (heavy ? 0.42 : 0.34), -2.5, 0.75, ease.outQuad(u), ease.inQuad(seg(t, 0.33, 0.52)), C, 0.92);
    if (hit > 0 && hit < 0.24) hitStar(p, x, -3, r * 0.7, seg(hit, 0, 0.24) || 0.02, C); sparks(p, x, -3, seg(hit, 0, 0.4), 11, r * 0.75, C, o.seed);
  } });

export const BLASTS = {
  "bomb-explosion": { el: "fire", d: 2.7, size: [216, 194], origin: [108, 142], hit: 0.28, desc: "A powder keg rattles on its fuse, then goes up in fire; staves, hoops and stones land all round and the smoke rolls away.",
    paint(p, t, C, o) {
      const u = seg(t, 0.28, 1), end = seg(t, 0.8, 0.99);
      if (t < 0.28) { const k = t / 0.28, j = k * k * 1.6; for (let i = 0; i < 4; i++) { const v = (k * 5 + i / 4) % 1; p.rect(round(5 + 6 * v + 3 * i % 4), round(-26 - 9 * v), 1, 1, C[v < 0.5 ? 4 : 3]); } keg(p, round(j * sin(k * 60)), 0, k); return; }
      scorch(p, 40, t); cracks(p, 0, 0, 44 * ease.outCubic(seg(u, 0, 0.08)) * (1 - end), 9, SMOKE[0], o.seed);
      floorRing(p, 0, 0, 12 + 74 * ease.outCubic(seg(u, 0, 0.3)), C, 1 - seg(u, 0.03, 0.3), K); dust(p, 0, 0, seg(u, 0.01, 0.55), 72, CREAM, 13, 5.5);
      explode(p, seg(u, 0, 0.86) || 0.004, 58, C, o.seed, { jets: 8 });
      rubble(p, seg(u, 0, 0.8), 11, 82, 62, 3, WOOD, o.seed + 1, end, 0, 0, stave(p)); rubble(p, seg(u, 0, 0.8), 9, 70, 44, 3, STONE, o.seed + 4, end);
      burning(p, t, 5, 26, 11, C, hold(u, 0.18, 0.34, 0.62, 0.92)); 
    } },
  "large-explosion": { el: "fire", d: 3.4, size: [304, 262], origin: [152, 184], hit: 0, desc: "A great blast: a sheet of fire, a ring that flattens the grass, and a column of smoke that opens into a cap.",
    paint(p, t, C, o) {
      const u = t, end = seg(t, 0.8, 0.99); scorch(p, 58, t); cracks(p, 0, 0, 66 * ease.outCubic(seg(u, 0, 0.07)) * (1 - end), 12, SMOKE[0], o.seed);
      for (const d of [0, 0.05]) floorRing(p, 0, 0, 16 + 98 * ease.outCubic(seg(u, d, 0.3 + d)), C, 1 - seg(u, 0.04 + d, 0.3 + d), K); dust(p, 0, 0, seg(u, 0.01, 0.55), 100, CREAM, 17, 7);
      // the stalk pulls smoke up into a cap that rolls over at its rim and thins from below
      const rise = ease.outCubic(seg(u, 0.05, 0.62)), go = seg(u, 0.52, 0.97), L = [];
      if (u > 0.05) { for (let i = 0; i < 12; i++) { const v = i / 11, w = seg(go, v * 0.4, 0.45 + v * 0.45); L.push([sin(i * 2.1 + t * 5) * (9 - 3 * v) + 8 * go, 2 - 92 * rise * v, (11 - 4 * sin(PI * v)) * min(1, rise * 2) * (1 - w)]); }
        for (let i = 0; i < 17; i++) { const a = i * TAU / 17 * (i < 11 ? 17 / 11 : 17 / 6), q = i < 11 ? 1 : 0.45, w = seg(go, 0.3 + 0.3 * rand(i, 2, o.seed), 1), roll = sin(a) * 0.3; L.push([cos(a) * 42 * rise * q + 12 * go, -100 * rise - (i < 11 ? roll * 26 : 14) * rise - 10 * go, (13 + 6 * rand(i, 3, o.seed)) * min(1, rise * 1.5) * (1 - w)]); } }
      const cap = L.map(([x, y, z], i) => [x, y, z, (i < 12 ? 1.1 - 0.3 * i / 11 : 0.98) - 1.05 * (u / 0.62) ** 1.6]); inferno(p, cap, C, SMOKE, { cx: 4 * go, cy: -78 * rise, seed: 2 }); p.glow(0, -84 * rise, 70, C[3], 0.6 * (1 - seg(u, 0.1, 0.5)));
      explode(p, seg(u, 0, 0.62) || 0.004, 80, C, o.seed, { jets: 10, lift: 0.4 });
      rubble(p, seg(u, 0, 0.66), 24, 112, 88, 4, STONE, o.seed, end); burning(p, t, 9, 42, 14, C, hold(u, 0.14, 0.3, 0.6, 0.94)); 
    } },
  "ground-slam": { el: "earth", d: 1.6, size: [208, 128], origin: [104, 86], hit: 0, desc: "Something heavy comes down: the ground dents, slabs tip up round the dent, and stones and dust fly out.",
    paint(p, t, C, o) {
      const end = seg(t, 0.68, 0.98), g = ease.outBack(seg(t, 0, 0.1)) * (1 - ease.inQuad(end)); stain(p, 0, 0, 34 * (1 - end), INK, 0.45); stain(p, 0, 1, 20 * (1 - end), INK, 0.4);
      cracks(p, 0, 0, 68 * ease.outCubic(seg(t, 0, 0.14)) * (1 - end), 12, SOIL[0], o.seed); floorRing(p, 0, 0, 14 + 74 * ease.outCubic(seg(t, 0, 0.4)), C, 1 - seg(t, 0.04, 0.42), K);
      dust(p, 0, 0, seg(t, 0.02, 0.82), 78, CREAM, 14, 6); slabs(p, 13, 31, g, o.seed); rubble(p, seg(t, 0, 0.72), 17, 84, 42, 3.4, SOIL, o.seed, end); hitStar(p, 0, -3, 52, seg(t, 0, 0.17) || 0.01, C, 9);
    } },
  "ground-crack": { el: "earth", d: 2, size: [160, 136], origin: [80, 106], hit: 0.34, desc: "Cracks run through the ground, it bulges, and a spire of rock drives up out of it among smaller ones.",
    paint(p, t, C, o) {
      const pre = seg(t, 0, 0.32), end = seg(t, 0.76, 0.98), hit = seg(t, 0.34, 1), jit = t < 0.34 ? round(pre * 1.4 * sin(t * 190)) : 0; stain(p, 0, 0, 34 * pre * (1 - end), INK, 0.35);
      cracks(p, jit, 0, 54 * ease.outQuad(pre) * (1 - end), 10, SOIL[0], o.seed); if (t < 0.34) { rubble(p, pre, 8, 26, 9, 2, SOIL, o.seed); slabs(p, 7, 13, 0.55 * pre, o.seed); return; }
      floorRing(p, 0, 0, 12 + 50 * ease.outCubic(seg(hit, 0, 0.36)), C, 1 - seg(hit, 0.04, 0.4), K); const up = (i) => ease.outBack(seg(hit, i * 0.02, 0.1 + i * 0.02)) * (1 - ease.inQuad(seg(t, 0.78 + (i % 3) * 0.02, 0.97)));
      for (const [x, y, h, w, l, i] of [[-15, -6, 34, 7, -0.24, 3], [16, -5, 40, 7.5, 0.22, 2], [0, 1, 72, 12, 0.05, 0], [-22, 4, 22, 6, -0.4, 5], [24, 5, 25, 6, 0.4, 4], [-9, 8, 28, 6.5, -0.16, 1], [11, 9, 21, 6, 0.2, 3]]) spike(p, x, y, h * up(i), w * min(1, up(i) * 1.3), l, SOIL);
      slabs(p, 11, 32, up(1) * 0.8, o.seed + 2); dust(p, 0, 2, seg(hit, 0.01, 0.6), 50, CREAM, 11, 4.6); rubble(p, seg(hit, 0, 0.7), 13, 62, 46, 3, SOIL, o.seed, end);
    } },
  "rock-projectile": { el: "earth", d: 1.9, size: [248, 116], origin: [34, 88], hit: 0.5, desc: "A boulder hurled to the right skips off the ground once and breaks to pieces on its mark.", options: { size: 11 },
    paint(p, t, C, o) {
      const r = o.size, X = 150, u = seg(t, 0, 0.5), hop = 0.56, at = (v) => [X * v, v < hop ? -26 * (1 - v / hop) - 60 * (v / hop) * (1 - v / hop) - r * 0.7 : -74 * ((v - hop) / (1 - hop)) * (1 - (v - hop) / (1 - hop)) - r * 0.7];
      const b = seg(t, 0.28, 0.72); if (b > 0) { p.tx += X * hop * p.fx; stain(p, 0, 0, 9 * (1 - b), INK, 0.4); dust(p, 0, 0, b, 20, CREAM, 6, 3.4); rubble(p, b, 5, 20, 12, 1.8, SOIL, o.seed + 3, seg(b, 0.7, 1)); p.tx -= X * hop * p.fx; }
      if (t < 0.5) { const [x, y] = at(u), g = min(1, u * 8); stain(p, x, 0, r * (1.1 - 0.4 * min(1, -y / 60)), INK, 0.4); for (let i = 1; i < 6; i++) { const v = u - i * 0.03; if (v > 0) { const [a, c] = at(v); p.line(a - 7, c + (i % 3 - 1) * r * 0.5, a + 1, c + (i % 3 - 1) * r * 0.5, i < 3 ? CREAM[4] : CREAM[3]); } } nugget(p, x, y, r * g, STONE, u * 8); return; }
      const h = seg(t, 0.5, 1), end = seg(h, 0.66, 0.98); p.tx += X * p.fx; stain(p, 0, 0, 20 * (1 - end), INK, 0.4); cracks(p, 0, 0, 30 * ease.outCubic(seg(h, 0, 0.12)) * (1 - end), 8, SOIL[0], o.seed); floorRing(p, 0, 0, 8 + 34 * ease.outCubic(seg(h, 0, 0.4)), C, 1 - seg(h, 0.05, 0.45), K);
      dust(p, 0, 0, seg(h, 0.01, 0.8), 40, CREAM, 10, 4.6); rubble(p, seg(h, 0, 0.72), 14, 44, 36, r * 0.42, STONE, o.seed, end); hitStar(p, 0, -r * 0.7, 34, seg(h, 0, 0.18) || 0.01, C); p.tx -= X * p.fx;
    } },
  "fireball-impact": { el: "fire", d: 1.7, size: [264, 244], origin: [132, 172], hit: 0, desc: "A fireball bursts: a ball of fire crowned with tongues of flame swells and climbs, embers rain, and the last fires burn low.",
    paint(p, t, C, o) {
      const end = seg(t, 0.8, 0.98), go = ease.outCubic(seg(t, 0, 0.08)); scorch(p, 44, t); cracks(p, 0, 0, 52 * go * (1 - end), 9, C[t < 0.5 ? 2 : 1], o.seed); for (const d of [0, 0.08]) floorRing(p, 0, 0, 14 + 82 * ease.outCubic(seg(t, d, d + 0.36)), C, t > d ? 1 - seg(t, d + 0.03, d + 0.38) : 0, K);
      explode(p, seg(t, 0, 0.94) || 0.004, 62, C, o.seed, { jets: 7, lift: 0.7 }); burning(p, t, 8, 38, 17, C, hold(t, 0.2, 0.4, 0.66, 0.96)); rubble(p, seg(t, 0, 0.75), 14, 86, 62, 2.6, C, o.seed, end);
    } },
  "heavy-slash": cleave("A slow, heavy overhead cut that lands ahead of the fighter and splits the ground.", "blade", true),
  "axe-cleave": { ...cleave("An axe swung over the shoulder in a hot arc, biting into the ground ahead.", "blade", false), pal: ["#653940", "#a95e4f", "#df8971", "#ffc18d", "#fff1c9"], options: { radius: 35 } },
  "magic-explosion": { el: "arcane", d: 2, size: [320, 264], origin: [160, 188], hit: 0.34, desc: "A cube folds out of nothing inside a cube, turns faster and faster, and bursts in a full ring of light and panes of broken space.",
    paint(p, t, C, o) {
      const pre = seg(t, 0, 0.34), h = seg(t, 0.34, 1), y = -58; sigil(p, 0, 0, 74 * ease.outBack(seg(t, 0, 0.16)) * (1 - ease.inQuad(seg(t, 0.74, 0.96))), C, t * 2, min(1, pre * 2), 6, 2);
      if (h <= 0) { const g = ease.outBack(seg(t, 0.02, 0.2)) * (1 - 0.45 * ease.inQuad(seg(t, 0.26, 0.34))), a = pre * pre * 9 + pre * 2; stain(p, 0, 0, 34 * g, INK, 0.4); p.glow(0, y, 80, C[3], 0.35 + 0.4 * pre); for (const f of [false, true]) { if (!f) runeBand(p, 0, y + 4, 66 * g, 66 * g * K, C, t * 9, false); if (f) { gather(p, 0, y, pre * 0.98, 26, 96, C, o.seed); tesseract(p, 0, y, 30 * g, a, C, 0.36 + 0.2 * pulse(t, 6)); ball(p, 0, y, 9 * pre, 9 * pre, C, { bias: 0.5 }); } cube(p, 0, y, 30 * g, a, C, f, { frame: 1, ph: t * 3 }); } runeBand(p, 0, y + 4, 66 * g, 66 * g * K, C, t * 9, true); return; }
      floorRing(p, 0, 0, 16 + 124 * ease.outCubic(seg(h, 0, 0.45)), C, 1 - seg(h, 0.05, 0.5), K); floorRing(p, 0, 0, 10 + 84 * ease.outCubic(seg(h, 0.1, 0.55)), C, 1 - seg(h, 0.12, 0.55), K);
      const L = []; for (const [n, r, q] of [[20, 1, 0], [12, 0.6, 0.06]]) for (let i = 0; i < n; i++) { const a = i * TAU / n + 0.1 + q, k = ease.outCubic(seg(h, q, 0.12 + q)) * (1 - ease.inQuad(seg(h, 0.14 + q + 0.12 * rand(i, 1, o.seed), 0.5 + q))), d = (12 + 46 * ease.outQuad(seg(h, 0, 0.5))) * r; L.push([cos(a) * d, y + sin(a) * d * 0.86, 56 * k * r * (0.7 + 0.5 * rand(i, 2, o.seed)), 12 * k * r, rand(i, 3, o.seed), a + PI / 2]); } flames(p, L, C, h * 3);
      const R = 20 + 78 * ease.outCubic(seg(h, 0, 0.5)), w = 6 * (1 - seg(h, 0.08, 0.52)); if (w > 0.4) for (let i = 0; i < 90; i++) { const a = i * TAU / 90, b = a + TAU / 90; p.beam(cos(a) * R, y + sin(a) * R * 0.86, cos(b) * R, y + sin(b) * R * 0.86, w, a > PI * 0.8 && a < PI * 1.7 ? C[4] : C[3]); }
      fragments(p, 0, y, 128, C, seg(h, 0.02, 0.86), 26, 2, { fall: 66, size: 1.5 }); hitStar(p, 0, y, 104, seg(h, 0, 0.2) || 0.01, C, 14); for (let i = 0; i < 22; i++) { const v = seg(h, 0.04, 0.6 + 0.35 * rand(i, 4, o.seed)), a = i * 2.4, d = 124 * (0.45 + 0.55 * rand(i, 5, o.seed)) * ease.outCubic(v); if (v > 0 && v < 1) glint(p, cos(a) * d, y + sin(a) * d * 0.8 - 8 * v, 5 * (1 - v), C[3], C[4]); } p.glow(0, y, 104, C[3], 0.6 * (1 - seg(h, 0, 0.6)));
    } },
  "magic-shield": { el: "arcane", d: 3, size: [136, 144], origin: [68, 108], loop: true, desc: "A turning sphere of six-sided panes shuts round its caster, a gleam running over it, two rings of runes going round it opposite ways.", options: { radius: 44 }, pal: ["#24406b", "#3a76b0", "#63b4dc", "#a6e4ee", "#f2ffff"],
    back(p, t, C, o) { const r = o.radius, y = -r * 0.72; stain(p, 0, 0, r, C[2], 0.3); ring(p, r * 0.92, C, t, false); runeBand(p, 0, y - r * 0.5, r * 1.02, r * 0.3, C, t * TAU / 2, false); runeBand(p, 0, y + r * 0.5, r * 1.12, r * 0.36, C, -t * TAU / 2, false); hexSphere(p, 0, y, r, C, t * TAU, false, { ph: t }); },
    paint(p, t, C, o) { const r = o.radius, y = -r * 0.72; hexSphere(p, 0, y, r, C, t * TAU, true, { ph: t, a: 0, struck: (i) => max(0, sin((t * 2 + i * 0.137) * TAU) - 0.8) * 5 }); p.arc(-2, y, r * 0.86, 2, PI * 1.08, PI * 1.36, C[4]); ring(p, r * 0.92, C, t, true); runeBand(p, 0, y - r * 0.5, r * 1.02, r * 0.3, C, t * TAU / 2, true); runeBand(p, 0, y + r * 0.5, r * 1.12, r * 0.36, C, -t * TAU / 2, true); for (let i = 0; i < 8; i++) { const v = (t * 2 + i / 8) % 1, a = i * 2.4; glint(p, cos(a) * r, y + r * 0.8 - r * 2 * v, 3.4 * sin(PI * v), C[3], C[4]); } p.glow(0, y, r * 1.5, C[2], 0.28 + 0.06 * sin(t * TAU)); } },
  "poison-hit": { el: "poison", d: 1.7, size: [136, 100], origin: [68, 74], hit: 0.18, desc: "A gob of venom arcs in, splashes up in a crown, and leaves a bubbling puddle that dries from its rim.",
    paint(p, t, C, o) {
      if (t < 0.18) { const u = t / 0.18, x = lerp(-46, 0, u), y = -30 + 22 * u - 40 * u * (1 - u); stain(p, x, 0, 6, INK, 0.3); for (let i = 3; i > 0; i--) ball(p, x - i * 5, y - i * (2 - 4 * u) * 1.2, 4.2 - i, 3.6 - i * 0.8, C, { tone: 1 }); ball(p, x, y, 5.6, 4.8, C, { bias: 0.4, tone: 1 }); return; }
      const h = seg(t, 0.18, 1), r = 27 * ease.outCubic(seg(h, 0, 0.16)) * (1 - ease.inQuad(seg(h, 0.62, 0.99)));
      if (r > 2) { const edge = (a) => 1 + 0.13 * sin(a * 3 + 1) + 0.08 * sin(a * 5 + 2.6); for (const [k, dy, c] of [[1.08, 1, C[0]], [1, 0, C[1]], [0.9, -0.4, C[3]], [0.66, 0.6, C[2]]]) p.each(-r * 1.4, -r * 0.8, r * 1.4, r * 0.8, (x, y, sx, sy) => { const a = Math.atan2((y - dy) / K, x); if (hypot(x, (y - dy) / K) < r * k * edge(a)) p.put(sx, sy, c); }); p.arc(-r * 0.3, -r * 0.12, r * 0.42, 1, PI * 1.05, PI * 1.5, C[4]); }
      for (let i = 0; i < 9; i++) { const v = (h * 2.6 + rand(i, 1, o.seed)) % 1, a = i * 2.4, q = r * 0.7 * rand(i, 2, o.seed), x = cos(a) * q, y = sin(a) * q * K, z = (1.2 + 2.4 * rand(i, 3, o.seed)) * sin(PI * min(1, v * 1.2)); if (h < 0.12 || r < 9) break; if (v < 0.83 && z > 0.8) { p.ellipse(x, y - z * 0.6, z, z * 0.85, C[1]); p.ellipse(x, y - z * 0.6 - 0.4, z * 0.7, z * 0.6, C[3]); p.px(x - 1, y - z, C[4]); } }
      const c = seg(h, 0, 0.34); if (c < 1) for (let i = 0; i < 13; i++) { const a = i * TAU / 13 + 0.2, f = c * (0.85 + 0.3 * rand(i, 4, o.seed)), d = 9 + 34 * f * (0.6 + 0.5 * rand(i, 5, o.seed)), H = 34 * (0.5 + 0.6 * rand(i, 6, o.seed)); if (f < 1) { const x = cos(a) * d, y = sin(a) * d * K - 4 * H * f * (1 - f); if (f < 0.5) p.beam(cos(a) * 11, sin(a) * 11 * K, x, y, 3 * (1 - 2 * f), C[2]); ball(p, x, y, 2.9 * (1 - f * 0.4), 2.7 * (1 - f * 0.4), C, { tone: 1 }); } }
      hitStar(p, 0, -5, 26, seg(h, 0, 0.14) || 0.01, C, 7); cloud(p, Array.from({ length: 7 }, (_, i) => { const v = seg(h, 0.12 + i * 0.05, 0.6 + i * 0.05), a = i * 2.4; return [cos(a) * 14 + 5 * sin(v * 4 + i), sin(a) * 5 - 8 - 26 * v, 5 * sin(PI * v)]; }), C, 0.66);
    } },
  "fire-breath": { ...SKILLS["fire-breath"], d: 1.9, size: [384, 260], origin: [130, 196], hit: 0.4, desc: "A dragon of fire swoops in over the caster's shoulder, throws its head back, and pours flame over the ground to the right.",
    way(t) { const g = ease.outCubic(seg(t, 0, 0.2)) * (1 - ease.inQuad(seg(t, 0.82, 0.98))), r = ease.inOutQuad(seg(t, 0.12, 0.24)) * (1 - ease.inCubic(seg(t, 0.25, 0.31))); return [lerp(-70, -26, g) - 10 * r, lerp(-116, -66, g) - 10 * r + 3 * pulse(t, 3), 1.62 * (0.35 + 0.65 * g), g]; },
    back(p, t, C) { const [x, y, s, g] = this.way(t); if (g < 0.04) return; stain(p, x + 12, 4, 44 * g, INK, 0.4); p.glow(x, y - 10, 80, C[2], 0.35 * g); flames(p, [0, 1, 2, 3, 4].map((i) => [x - 40 * s + i * 11 * s, y - 6 * s, (24 + 5 * pulse(t, 6, i * 0.3)) * g, 6 * g, i * 0.27, -1.1]), C, t * 8); drake(p, x, y, s, C, t * 3, { eye: WHITE, jaw: t > 0.28 && t < 0.72 ? 1 : 0.25, belly: [C[1], C[2], C[3], C[4], C[4]], wing: [C[0], C[1], C[1], C[2], C[3]] }); },
    paint(p, t, C, o) {
      const [x, y, s] = this.way(t), [x0, y0] = drakeMouth(x, y, s, t * 3), front = ease.outQuad(seg(t, 0.28, 0.46)), end = ease.inQuad(seg(t, 0.68, 0.94)), X = 178, dx = X - x0, dy = -8 - y0, A = Math.atan2(dy, dx), nx = -sin(A), ny = cos(A); if (front <= 0) { if (t > 0.1) gather(p, x0, y0, seg(t, 0.1, 0.28) * 0.98, 14, 34, C); return; } stain(p, 128, 4, 84 * hold(t, 0.34, 0.5, 0.74, 0.97), C[0], 0.5, 0.24);
      const L = [], N = 46; for (let i = 0; i < N; i++) { const v = ((i + 0.5) / N + t * 3.4) % 1; if (v > front || v < end) continue; const e = (rand(i, 1, o.seed) - 0.5) * 2, sp = 27 * v ** 0.9 * e, g = min(1, (front - v) * 6 + 0.35) * min(1, (v - end) * 7 + (end ? 0 : 1)); L.push([x0 + dx * 0.84 * v + nx * sp, min(4, y0 + dy * 0.9 * v + ny * sp), (22 + 34 * v) * g * (1 - 0.35 * abs(e)), (4 + 13 * v) * g, rand(i, 2, o.seed), PI / 2 + A * (1 - 0.8 * v * v) - e * 0.3]); }
      if (end < 0.6) { const g = min(1, front * 2) * (1 - end), l = hypot(dx, dy); L.push([x0, y0, l * 0.5 * front * g, 8 * g, 0.2, PI / 2 + A], [x0, y0, l * 0.78 * front * g, 11 * g, 0.6, PI / 2 + A - 0.05]); } flames(p, L, C, t * 7);
      // where it meets the ground it runs on, and stays burning
      const r = seg(t, 0.4, 0.62), q = hold(t, 0.4, 0.54, 0.74, 0.97); for (let i = 0; i < 13; i++) { const z = 78 + i * 12, w = min(1, max(0, r * 15 - i)) * q; if (w > 0.05) flames(p, [[z, 5 + 6 * sin(i * 2.3), (24 + 12 * rand(i, 7, 2) + 6 * pulse(t, 6, i * 0.31)) * w, 8 * w, i * 0.37, 0.35 * sin(i)]], C, t * 6); }
      for (let i = 0; i < 20; i++) { const v = seg(t, 0.34 + i * 0.022, 0.6 + i * 0.022); if (v > 0 && v < 1) p.rect(round(80 + 130 * rand(i, 3, o.seed) + 20 * v), round(-20 - 56 * v + 12 * rand(i, 4, o.seed)), v < 0.5 ? 2 : 1, v < 0.5 ? 2 : 1, C[v < 0.5 ? 4 : 3]); }
      if (end > 0) cloud(p, Array.from({ length: 11 }, (_, i) => { const v = seg(end, i * 0.04, 0.6 + i * 0.04); return [76 + i * 14, -20 - 34 * v - 8 * rand(i, 6, 1), 9 * sin(PI * v)]; }), SMOKE); p.glow(150, -20, 84, C[3], 0.45 * q);
    } },
  "phoenix-strike": { ...SKILLS["phoenix-strike"], d: 1.9, size: [364, 296], origin: [226, 229], hit: 0.44, desc: "A phoenix stoops out of the sky from the left, strikes, and is burnt to nothing; then it rises out of its own fire with a cry.",
    paint(p, t, C, o) {
      const D = [C[1], C[2], C[3], C[4], WHITE];
      if (t < 0.44) {
        const u = seg(t, 0.02, 0.44), at = (q) => [lerp(-140, 0, ease.inQuad(q) * 0.55 + q * 0.45), -120 - 34 * sin(PI * min(1, q * 1.5)) + 104 * ease.inCubic(q)], [x, y] = at(u), [x2, y2] = at(min(1, u + 0.02)), [x1, y1] = at(max(0, u - 0.02)), g = ease.outBack(min(1, u * 5)), a = Math.atan2(y2 - y1, x2 - x1 || 1), w = seg(u, 0.55, 0.75), f = cos(t * TAU * 7) * (1 - w), H = a - PI / 2;
        for (let i = 0; i < 18; i++) { const b = 0.04 + i * 0.022, v = seg(t, b, b + 0.24), q = seg(b, 0.02, 0.44); if (v <= 0 || v >= 1) continue; const [m, n] = at(q); flameLick(p, m - 14, n + 16 * rand(i, 2, o.seed) + 14 * v, 17 * (1 - v), -7 * v, C, C); }
        stain(p, x, 0, 26 * u, INK, 0.4); p.glow(x, y, 64, C[3], 0.5); flames(p, [[0, 0, 96, 9, 0, 0], [-3, -5, 78, 7, 0.35, 0.13], [-3, 5, 82, 7, 0.7, -0.13], [-6, -9, 56, 5, 0.2, 0.28], [-6, 9, 58, 5, 0.5, -0.28]].map(([m, n, l, r, q, h]) => [x - (14 - m) * cos(a) * g - n * sin(a), y - (14 - m) * sin(a) * g + n * cos(a), l * g, r * g, q, H + h + 0.06 * sin(t * 40 + q * 9)]), C, t * 8);
        raven(p, x, y, 2.1 * g, C, a * 0.9, f, { eye: WHITE, ink: C[0], fold: w }); flames(p, [[24, -13, 24, 4.4, 0, -1.2], [21, -13, 20, 4, 0.4, -1.6], [28, -14, 20, 3.6, 0.7, -0.8]].map(([m, n, l, r, q, h]) => [x + (m * cos(a) - n * sin(a)) * g, y + (m * sin(a) + n * cos(a)) * g, l * g, r * g, q, h + a]), C, t * 8); return;
      }
      const h = seg(t, 0.44, 1), up = ease.outCubic(seg(h, 0.14, 0.5)), g = ease.outBack(seg(h, 0.12, 0.34)) * (1 - ease.inQuad(seg(h, 0.74, 0.96))), k = hold(h, 0.02, 0.16, 0.6, 0.96);
      stain(p, 0, 0, 44 * k, INK, 0.5); cracks(p, 0, 0, 52 * k, 9, C[2], 3); floorRing(p, 0, 0, 14 + 86 * ease.outCubic(seg(h, 0, 0.4)), C, 1 - seg(h, 0.04, 0.44), K); floorRing(p, 0, 0, 10 + 70 * ease.outCubic(seg(h, 0.26, 0.62)), C, seg(h, 0.26, 0.3) * (1 - seg(h, 0.3, 0.62)), K);
      for (let i = 0; i < 9; i++) { const a = PI + i * PI / 8; flames(p, [[cos(a) * 40 * k, sin(a) * 40 * K * k, (40 + 9 * pulse(t, 6, i * 0.3)) * k, 9 * k, i * 0.3, 0.35 * cos(a)]], C, t * 8); }
      phoenix(p, 0, -26 - 66 * up - 30 * seg(h, 0.74, 0.96), 1.42 * g, lerp(-0.7, 0.95, ease.outQuad(seg(h, 0.2, 0.42))) - 0.5 * abs(pulse(h, 2)) * seg(h, 0.45, 0.55), h * 3, { C, D, cry: hold(h, 0.3, 0.42, 0.62, 0.74), tail: 0.3 + 0.6 * up });
      for (let i = 0; i < 9; i++) { const a = 0.2 + i * PI / 10; flames(p, [[cos(a) * 42 * k, 3 + sin(a) * 42 * K * k, (24 + 7 * pulse(t, 6, i * 0.37)) * k, 7 * k, i * 0.41, 0.3 * cos(a)]], C, t * 8); } hitStar(p, 0, -14, 70, seg(h, 0, 0.18) || 0.01, C, 12); sparks(p, 0, -20, seg(h, 0, 0.5), 24, 92, C, o.seed);
      for (let i = 0; i < 12; i++) { const v = seg(h, 0.3 + i * 0.03, 0.72 + i * 0.02); if (v > 0 && v < 1) flameLick(p, (i - 5.5) * 15 + 8 * sin(v * 8 + i), -110 + 100 * v + 30 * rand(i, 6, o.seed), 12 * (1 - v), 4 * cos(v * 8 + i), C, C); }
    } },
};
/** Half of the ring a shield stands on, with motes of light running round it. */
function ring(p, r, C, t, front) { for (let i = 0; i < 64; i++) { const a = i * TAU / 64, s = sin(a); if (s >= 0 !== front) continue; const b = a + TAU / 64, run = ((i / 64 * 3 - t) % 1 + 1) % 1; p.line(cos(a) * r, s * r * K, cos(b) * r, sin(b) * r * K, run > 0.78 ? C[4] : front ? C[3] : C[2]); if (run > 0.86) p.px(cos(a) * r, s * r * K - 1, C[4]); } }

/** A shaft of light standing on (0, y): soft at the edges, a white core, bands of brightness sliding down inside it. */
function shaft(p, y, h, w, t, C, { flare = 0.35, a = 1 } = {}) {
  if (w < 0.8) return;
  p.each(-w * 1.6, y - h, w * 1.6, y + w * 0.7, (x, Y, sx, sy) => {
    const v = (y - Y) / h, W = w * (1 + flare * max(0, 1 - v * 5) ** 2 + 0.1 * v), q = abs(x) / W; if (q >= 1 || (Y > y && (x / W) ** 2 + ((Y - y) / (W * K)) ** 2 >= 1)) return;
    const s = noise2(x / 3.2, Y / 46 + t * 7, 3), thin = v > 0.8 ? (1 - v) * 5 : 1;                       // it thins out toward the sky
    const [c, o] = q < 0.34 ? [C[4], 6] : q < 0.58 ? [s > 0.1 ? C[4] : C[3], 6] : q < 0.8 ? [C[3], s > 0 ? 5 : 3] : [C[2], s > 0.15 ? 4 : 2];
    const op = o * thin * a; op >= 5.6 ? p.put(sx, sy, c) : op > 0.5 && p.blendPx(sx, sy, c, op / 6);
  });
}

Object.assign(BLASTS, {
  "tidal-wave": { el: "water", d: 1.7, size: [256, 112], origin: [122, 84], hit: 0.5, desc: "A wave rears up out of the ground, curls over in claws of foam, rolls to the right and breaks.", options: {},
    paint(p, t, C, o) {
      const x = lerp(-48, 38, ease.inOutQuad(seg(t, 0.04, 0.72))), k = ease.outCubic(seg(t, 0, 0.3)) * (1 - ease.inQuad(seg(t, 0.62, 0.86))), c = seg(t, 0.26, 0.6), h = seg(t, 0.5, 1);
      stain(p, x - 8, 3, 54 * min(1, k * 2) * (1 - seg(t, 0.8, 0.98)), C[0], 0.5, 0.16);
      if (k > 0.04) { breaker(p, x - 26, -5, 30 * k, c * 0.6, t + 0.4, [C[0], C[0], C[1], C[2], C[3]]); breaker(p, x, 0, 56 * k, c, t, C); }
      if (h > 0) { foam(p, Array.from({ length: 13 }, (_, i) => [x + 40 + (i - 6) * 7 * (0.4 + h), 2 - 18 * sin(PI * min(1, h * 1.4)) * rand(i, 1, 2), 6.6 * sin(PI * min(1, h * 0.92 + 0.08)) ** 0.7 * (0.5 + 0.6 * rand(i, 2, 2)) * max(0, 1 - (h / (0.6 + 0.4 * rand(i, 5, 2))) ** 2)])); splash(p, x + 36, -6, seg(h, 0, 0.7), 14, 44, 32, C, o.seed); floorRing(p, x + 36, 2, 44 * ease.outCubic(seg(h, 0, 0.8)), C, 1 - seg(h, 0.05, 0.85), 0.34); }
      splash(p, x - 18, -12, (t * 3) % 1, 5, 26 * k, 16 * k, C, 5);
    } },
  "water-geyser": { el: "water", d: 1.6, size: [136, 152], origin: [68, 118], hit: 0.24, desc: "The ground wells up and a jet of water bursts skyward, opens like a palm and falls back in ropes of spray.", options: {},
    paint(p, t, C, o) {
      const k = hold(t, 0.16, 0.3, 0.6, 0.84), q = hold(t, 0, 0.2, 0.8, 0.97), H = 84 * k;
      stain(p, 0, 0, 30 * q, C[1], 0.75); for (let i = 0; i < 3; i++) { const u = (t * 3 + i / 3) % 1; floorRing(p, 0, 0, (8 + 26 * u) * q, C, 0.8 * (1 - u), K); }
      if (t < 0.22) foam(p, Array.from({ length: 6 }, (_, i) => [cos(i * 2.4) * 9, sin(i * 2.4) * 4 - 3 * seg(t, 0, 0.2), 4.4 * abs(sin(t * 16 + i))]));
      if (H > 4) {
        // the falling ropes behind, the jet, then those in front
        const rope = (i) => { const a = i * TAU / 9 + 0.3, r = (20 + 14 * rand(i, 1, 4)) * k, f = 0.5 + 0.5 * rand(i, 2, 4), P = Array.from({ length: 9 }, (_, j) => { const v = j / 8 * f; return [cos(a) * r * v ** 0.75, -H - 9 * sin(PI * min(1, v * 1.9)) + (H * 0.8) * v ** 2 + sin(a) * 9 * v]; }); tube(p, P, (v) => (3.4 * (1 - v) ** 0.6 + 0.6) * min(1, k * 1.2), C, { tone: sin(a) < 0 ? 2 : 3, ink: C[sin(a) < 0 ? 1 : 2], band: (d, l) => { const q = ((d - t * 150 + i * 7) % 17 + 17) % 17; return l > 0.1 && q < 9 ? C[4] : l < -0.3 && q > 11 ? C[2] : 0; } }); const e = P[8]; drop(p, e[0], e[1] + 5 + 12 * ((t * 5 + i * 0.3) % 1), 2, C); };
        for (let i = 0; i < 9; i++) if (sin(i * TAU / 9 + 0.3) < 0) rope(i);
        const w = (v) => 7.5 * (1 - 0.35 * v) + 8 * max(0, 0.14 - v) * 7 + 0.8 * pulse(t, 6, v * 2);
        p.each(-18, -H, 18, 6, (x, y, sx, sy) => { const v = max(0, -y / H), W = w(v), u = x / W; if (abs(u) >= 1 || (y > 0 && u * u + (y / (W * K)) ** 2 >= 1)) return; const s = noise2(x / 2.2, y / 16 + t * 26, 5), e = 1 - abs(u); p.put(sx, sy, e < 0.12 ? C[1] : s > 0.24 ? C[4] : u < -0.1 || s > -0.1 ? C[3] : u > 0.55 ? C[1] : C[2]); });
        foam(p, [[0, -H - 4, 8], [-7, -H - 1, 6], [8, -H, 6], [2, -H - 9, 5]].map(([x, y, r], i) => [x + 1.4 * pulse(t, 5, i / 4), y + 1.6 * pulse(t, 6, i / 3), r * k]));
        for (let i = 0; i < 9; i++) if (sin(i * TAU / 9 + 0.3) >= 0) rope(i);
        foam(p, Array.from({ length: 11 }, (_, i) => { const a = i * TAU / 11; return [cos(a) * 16, 1 + sin(a) * 7, (4 + 1.4 * pulse(t, 7, i * 0.37)) * k]; }));
      }
      splash(p, 0, -4, seg(t, 0.18, 0.5), 12, 46, 40, C, o.seed); splash(p, 0, 0, seg(t, 0.76, 1), 10, 34, 18, C, 7);
    } },
  "holy-beam": { el: "holy", d: 1.6, size: [136, 184], origin: [68, 144], hit: 0.26, desc: "A shaft of light comes down on the target, feathers turning in it, and flares over a seal on the ground.", options: {},
    paint(p, t, C, o) {
      const k = hold(t, 0.22, 0.28, 0.62, 0.86), g = hold(t, 0, 0.18, 0.74, 0.96), h = seg(t, 0.26, 1);
      stain(p, 0, 0, 34 * g, C[1], 0.3); sigil(p, 0, 0, 34 * g, C, t * 1.4, 1, 8, 3);
      if (t < 0.26) { const u = seg(t, 0, 0.22); p.beam(0, -136, 0, -136 * (1 - u), 1 + u, C[4]); p.glowLine(0, -136, 0, -136 * (1 - u), 8, C[3], 0.4); }
      shaft(p, 1, 138, 17 * k * (1 + 0.04 * pulse(t, 9)), t, C); if (k > 0.05) p.glowLine(0, -100, 0, 0, 34 * k, C[2], 0.5);
      hitStar(p, 0, -4, 46, seg(h, 0, 0.2), C, 10); for (const d of [0, 0.12]) floorRing(p, 0, 0, 20 + 42 * ease.outCubic(seg(h, d, d + 0.45)), C, h > d ? 1 - seg(h, d, d + 0.45) : 0, K);
      for (let i = 0; i < 9; i++) { const v = seg(t, 0.26 + i * 0.045, 0.62 + i * 0.042); if (v <= 0 || v >= 1) continue; const a = i * 2.4 + v * 5, r = 15 + 13 * v; petal(p, cos(a) * r, -112 + 108 * v + sin(a) * 5, a + 1.2 + sin(v * 9), 7.5 * min(1, (1 - v) * 4), 2, C, 3); }
      motes(p, seg(t, 0.28, 0.98), 14, 30, 70, C, o.seed, 1.8 * g);
    } },
  "hail-storm": { el: "ice", d: 2, size: [168, 176], origin: [84, 140], hit: 0.22, desc: "A cold cloud gathers and lumps of ice hammer the ground beneath it, bursting, sticking and frosting it over.", options: {},
    paint(p, t, C, o) {
      const a = hold(t, 0, 0.12, 0.8, 0.98), COLD = ramp(["#3a4a70", "#5c7098", "#8aa0c0", "#bccfe0", "#eef6fa"]);
      stain(p, 0, 0, 54 * a, C[1], 0.34); p.each(-54, -25, 54, 25, (x, y, sx, sy) => { const d = hypot(x, y / K) / (54 * max(0.01, a) * min(1, t * 2.2)); if (d < 1 && noise2(x / 7, y / 4, 4) > d * 0.9 - 0.28) p.blendPx(sx, sy, noise2(x / 3, y / 2, 8) > 0.3 ? C[4] : C[3], 4 / 6); });
      const H = Array.from({ length: 26 }, (_, i) => { const q = i * 2.4, r = 46 * Math.sqrt((i * 0.618) % 1); return [cos(q) * r, sin(q) * r * K, 0.06 + i * 0.024, 3 + 3.4 * rand(i, 2, o.seed), i]; }).sort((q, r) => q[1] - r[1]);
      for (const [x, y, t0, s, i] of H) {
        const u = seg(t, t0, t0 + 0.11), h = seg(t, t0 + 0.11, t0 + 0.3), z = 104 * (1 - u), X = x + z * 0.22;
        if (u > 0 && u < 1) { stain(p, x, y, 3 + 4 * u, INK, 0.3); for (const [m, c] of [[1.6, C[2]], [0.7, C[4]]]) p.beam(X + 5, y - z - 22, X, y - z, m, c); nugget(p, X, y - z, s, C, t * 20 + i); }
        if (h > 0) { const left = 1 - ease.inQuad(seg(t, 0.8, 0.96)); if (i % 2 && left > 0.1) for (const [d, l] of [[-0.4, 0.8], [0.35, 1], [0, 1.4]]) spike(p, x + d * 6, y + 1, s * 2.1 * l * left * ease.outBack(min(1, h * 5)), 2, d, C); if (h < 1) { floorRing(p, x, y, 15 * ease.outCubic(h), C, 1 - h, K); hitStar(p, x, y - 2, 13, seg(h, 0, 0.4), C, 6); chips(p, x, y, h, 6, 17, C, i, 18, 2.2); } }
      }
      const c = hold(t, 0, 0.14, 0.66, 0.84); if (c > 0.05) cloud(p, Array.from({ length: 15 }, (_, i) => [(i - 7) * 7.6 * (0.5 + 0.5 * c) + 2 * pulse(t, 1, i / 5), -116 - 7 * sin(PI * i / 14) + (i % 3) * 4, (7 + 5 * rand(i, 3, 5)) * c]), COLD);
    } },
  "lightning-bolt": { el: "storm", d: 1.8, size: [260, 296], origin: [128, 237], hit: 0.3, desc: "Sparks gather over a mark on the ground, then one great blade of lightning drops on it and runs out over the grass in crooked arms.", options: {},
    paint(p, t, C, o) {
      const h = seg(t, 0.3, 1), n = Math.floor(t * 1.8 * 15), g = hold(t, 0, 0.18, 0.3, 0.42);
      if (g > 0.05) { sigil(p, 0, 0, 44 * g, C, t * 5, 1, 6, 3); gather(p, 0, -8, seg(t, 0.03, 0.3), 24, 66, C); if (t > 0.1 && t < 0.3) for (const e of [-1, 1]) if (rand(n, e, 6) < 0.65) bolt(p, e * 60, -214, e * 20, -130 + 50 * rand(n, e, 2), C, n * 2 + e, { w: 2.4, jag: 10, fork: 1, end: 0.1 }); }
      if (h <= 0) return;
      const end = 1 - seg(h, 0.74, 0.97), go = ease.outCubic(seg(h, 0, 0.1)), step = Math.floor(h / 0.09);
      stain(p, 0, 0, 46 * go * end, INK, 0.5); cracks(p, 0, 0, 66 * go * end, 13, C[h < 0.35 ? 3 : 1], 3); for (const d of [0, 0.1]) floorRing(p, 0, 0, 96 * ease.outCubic(seg(h, d, d + 0.4)), C, h > d ? 1 - seg(h, d, d + 0.4) : 0, K);
      // the arms that run out over the ground: far ones, the strike, then near ones
      const arms = (near) => { const w = 7 * (1 - ease.inQuad(seg(h, 0.1, 0.62))); if (w > 0.7) for (let i = 0; i < 9; i++) { const a = (i + 0.5 * rand(i, step, 4)) * TAU / 9; if (sin(a) > 0 !== near) continue; const r = go * (66 + 34 * rand(i, 3, 7)); bolt(p, cos(a) * 8, sin(a) * 4, cos(a) * r, sin(a) * r * K, C, step * 11 + i, { w, jag: 8, fork: 0.6, end: 0.1 }); } }; arms(false);
      const w = 21 * (1 - ease.inQuad(seg(h, 0.06, 0.44))); if (w > 1) { for (const s of [-1, 1]) if (h < 0.3) bolt(p, s * 62, -222, s * 13, -62, C, step + s + 4, { w: w * 0.24, jag: 13, fork: 0.8, end: 0.2 }); bolt(p, 14, -230, 0, -2, C, 7 + step * 3, { w, jag: 21, fork: 1, end: 0.7 }); p.glow(0, -20, 110 * (1 - h), C[2], 0.7); }
      hitStar(p, 0, -8, 78, seg(h, 0, 0.2) || 0.01, C, 11); arms(true); dust(p, 0, 2, seg(h, 0.02, 0.6), 74, SMOKE, 12, 6); rubble(p, seg(h, 0, 0.66), 15, 78, 60, 4.6, SOIL, o.seed, 1 - end);
      if (h > 0.3 && h < 0.9) for (let i = 0; i < 5; i++) if (rand(i, n, 4) > h) { const a = rand(i, n, 5) * TAU, r = 16 + 40 * rand(i, n, 6); bolt(p, cos(a) * r, sin(a) * r * K, cos(a + 0.6) * (r + 14), sin(a + 0.6) * (r + 14) * K - 9, C, n + i, { w: 2, jag: 5, fork: 0, end: 0.2 }); }
    } },
  "healing-aura": { el: "heal", d: 2, size: [208, 144], origin: [104, 100], hit: 0.24, desc: "A seed of light drops and opens into a lotus of green light; a warm ring rolls out and leaves, blossoms and crosses rise behind it.", options: {},
    paint(p, t, C, o) {
      const h = seg(t, 0.2, 1), q = 1 - ease.inQuad(seg(t, 0.78, 0.97)), R = 84 * ease.outCubic(seg(h, 0, 0.42));
      if (t < 0.22) { const u = ease.inQuad(t / 0.22); ball(p, 0, -58 * (1 - u) - 3, 3.4, 4.4, C, { bias: 0.4 }); p.glow(0, -58 * (1 - u), 20, C[3], 0.6); for (let i = 1; i < 5; i++) p.px(sin(i + t * 30) * 2, -58 * (1 - u) - 6 - i * 4, C[4]); return; }
      stain(p, 0, 0, R * q, C[1], 0.34); stain(p, 0, 0, R * 0.62 * q, C[2], 0.3); sigil(p, 0, 0, 0.62 * R * q, C, t * 1.2, 1, 6, 1);
      for (const d of [0, 0.1, 0.34]) floorRing(p, 0, 0, 88 * ease.outCubic(seg(h, d, d + 0.45)), C, h > d ? 1 - seg(h, d + 0.05, d + 0.5) : 0, K);
      const b = ease.outBack(seg(h, 0.02, 0.2)) * q; shaft(p, -2, 72, 9 * hold(h, 0.02, 0.12, 0.4, 0.75), t * 0.6, C, { a: 0.75 });
      if (b > 0.05) for (const [n, l, w, up, T] of [[10, 25, 5, 0.42, 1], [8, 18, 4.6, 0.7, 2], [6, 11, 4, 1, 3]]) for (const i of [...Array(n).keys()].sort((x, y) => sin(x * TAU / n) - sin(y * TAU / n))) { const a = i * TAU / n + T * 0.4, x = cos(a) * l * b, y = sin(a) * l * K * b - l * up * 0.55 * b; petal(p, cos(a) * 2, sin(a) * 1.4 - 1, Math.atan2(y, x), hypot(x, y), w * b * (0.55 + 0.45 * abs(cos(a))), C, T); }
      p.glow(0, -8, 60, C[3], 0.45 * q);
      for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 18 + 60 * Math.sqrt((i * 0.618) % 1), v = seg(h, 0.06 + r / 340 + i * 0.012, 0.52 + r / 340 + i * 0.016); if (v <= 0 || v >= 1) continue; const x = cos(a) * r + 4 * sin(v * 6 + i), y = sin(a) * r * K - 38 * v, s = sin(PI * v); if (i % 3 === 0) { const e = round(1 + 2.4 * s); p.rect(round(x) - e - 1, round(y) - 2, e * 2 + 3, 5, C[1]); p.rect(round(x) - 2, round(y) - e - 1, 5, e * 2 + 3, C[1]); p.rect(round(x) - e, round(y) - 1, e * 2 + 1, 3, C[4]); p.rect(round(x) - 1, round(y) - e, 3, e * 2 + 1, C[4]); } else petal(p, x, y, v * 7 + i, 6 * s, 1.8 * s, C, i % 3 + 1); }
    } },
});

/** The module of one blast: { meta, draw, drawBack }. */
export const blast = (id) => effectOf(BLASTS[id], id.replaceAll("-", " "), [id]);
