// Lights, shadows and darkness as layers to lay over (or under) a scene. A light has two parts: a halo round its source,
// `lift` px above the ground, and the pool it throws on the ground at the origin. Both step down in a few flat bands,
// with a checkered seam between them, because added light only comes in sixteenths (see the painter).
import { clamp, hex, noise2, rand, TAU } from "../../core/index.js";
import { asset, wave } from "./art.js";
import { zap } from "./fx-bits.js";
import { twinkle } from "./sprite.js";

const { cos, sin, PI, hypot, abs, floor, max, min, round, atan2 } = Math;
const RAMPS = {
  fire: ["#4a2030", "#a8442e", "#f08a3c", "#ffc860", "#fff2b8"], lamp: ["#4a3424", "#a06a30", "#e8ac50", "#ffd880", "#fff6d0"],
  lava: ["#4a1a2c", "#a02c34", "#f05a38", "#ff9a48", "#ffe09a"], magic: ["#2c2266", "#5540b5", "#8a66ec", "#c3a0ff", "#f4eaff"],
  crystal: ["#203a66", "#3a76b0", "#5cb4e4", "#9ce4f4", "#f0ffff"], moon: ["#1c2a4a", "#35507e", "#6488c0", "#a4c4ec", "#e8f4ff"],
  sun: ["#5a5030", "#a89448", "#e4cc68", "#fff0a0", "#ffffe0"], water: ["#1f3f66", "#2f7f9c", "#46b5bd", "#9fecdc", "#f4fff6"],
  green: ["#24402c", "#4f7a34", "#93c048", "#d8f078", "#fbffd0"], shade: ["#16141f", "#1e1b2c", "#2a2639", "#393450", "#4b4566"],
};
/**
 * Flat steps of light in an ellipse. steps: [[r 0..1, n sixteenths, colour], ...] from the rim in; edge(angle): how far
 * the rim is pushed in or out; keep(x, y, d, angle): false leaves a pixel dark.
 */
function lit(p, cx, cy, rx, ry, steps, q = 1, edge, keep) {
  if (rx < 1 || ry < 1 || q <= 0) return;
  const m = edge ? 1.3 : 1, S = steps.map(([r, n, c]) => [r, max(1, round(n * q)) / 16, c]), seam = 1.1 / min(rx, ry);
  p.each(cx - rx * m, cy - ry * m, cx + rx * m, cy + ry * m, (x, y, sx, sy) => {
    const dx = (x - cx) / rx, dy = (y - cy) / ry, a = atan2(dy, dx), d = hypot(dx, dy) / (edge ? edge(a) : 1);
    if (d >= 1 || (keep && !keep(x - cx, y - cy, d, a))) return;
    for (const [r, k, c] of S) if (d < r && (d < r - seam || (sx + sy) & 1)) p.add(sx, sy, c, k);
  });
}
/** Motes drifting up through a light. */
function motes(p, t, n, w, h, y0, C, seed, q) {
  for (let i = 0; i < n; i++) {
    const u = (t * (1 + (i % 2)) + rand(i, 3, seed)) % 1, x = (rand(i, 4, seed) - 0.5) * w + 2.5 * sin((u * 2 + i * 0.3) * TAU), y = y0 - u * h, k = sin(PI * u) * q;
    if (k > 0.25) { p.px(x, y, C[k > 0.6 ? 4 : 3]); if (k > 0.6) p.light(x, y, C[3], 0.4); }
  }
}
/** Whether a point is in the pool, so a beam can stop at its rim instead of adding to it. */
const pooled = (x, y, rx, ry) => (x / rx) ** 2 + (y / ry) ** 2 < 1;
const ragged = (t, seed, k = 0.09) => (a) => 1 + k * (sin(a * 3 + t * TAU + seed) + 0.6 * sin(a * 5 - t * TAU * 2) + 0.5 * sin(a * 8 + t * TAU * 3));
/** An unsteady flame: how big it is right now, held for a few frames at a time. */
const unsteady = (t, n, seed, k) => 1 - k * rand(floor(t * n) % n, 7, seed);
/** Shadow on the ground, worked out as one mask so its parts never stack: depth(x, y) 0 none, 1 rim, 2 core. */
function shade(p, x0, y0, x1, y1, c, q, depth) {
  p.each(x0, y0, x1, y1, (x, y, sx, sy) => { const n = depth(x, y); if (n) p.blendPx(sx, sy, c, max(1, round(n * q * 1.25)) / 6); });
}

// id: { C ramp, R radius, q intensity, h lift, live, paint(p, t, C, { R, q, h, seed }) }
const LIGHTS = {
  "campfire-light": { C: "fire", R: 38, q: 0.8, h: 7, live: 1, desc: "A wide, restless pool round a fire on the ground, with sparks.",
    paint(p, t, C, { R, q, h, seed }) {
      const k = unsteady(t, 20, seed, 0.12); lit(p, 0, 0, R * k, R * 0.55 * k, [[1, 2, C[1]], [0.76, 2, C[2]], [0.48, 3, C[2]]], q, ragged(t, seed));
      lit(p, 0, -h, R * 0.46 * k, R * 0.44 * k, [[1, 2, C[2]], [0.62, 3, C[3]], [0.3, 3, C[4]]], q, ragged(t, seed + 2, 0.06)); motes(p, t, 7, 26, 36, -h, C, seed, q);
    } },
  "torch-light": { C: "fire", R: 26, q: 0.84, h: 27, live: 1, desc: "A tall halo that licks upward round a torch, and a small pool at its foot.",
    paint(p, t, C, { R, q, h, seed }) {
      const k = unsteady(t, 24, seed, 0.16); lit(p, 0, 0, R * 0.95, R * 0.42, [[1, 1, C[2]], [0.62, 2, C[2]]], q, ragged(t, seed, 0.05));
      lit(p, sin(t * TAU) * 1.2, -h - 3, R * 0.72 * k, R * 0.95 * k, [[1, 2, C[1]], [0.72, 2, C[2]], [0.44, 3, C[3]], [0.2, 3, C[4]]], q, (a) => 1 + (sin(a) < 0 ? 0.16 * -sin(a) * (1 + sin(t * TAU * 3)) : 0)); motes(p, t, 4, 12, 24, -h - 4, C, seed, q);
    } },
  "lantern-light": { C: "lamp", R: 30, q: 0.8, h: 20, live: 1, desc: "Steady light through a lantern's four panes: the frame's bars show as dark spokes on the ground.",
    paint(p, t, C, { R, q, h }) {
      const sw = 0.1 * sin(t * TAU), bar = (x, y, d, a) => d < 0.2 || abs(sin((a - sw) * 2 + PI / 2)) > 0.17;
      lit(p, 0, 0, R, R * 0.5, [[1, 2, C[1]], [0.8, 2, C[2]], [0.5, 2, C[3]]], q, null, bar); lit(p, 2 * sin(t * TAU), -h, R * 0.42, R * 0.42, [[1, 2, C[2]], [0.66, 3, C[3]], [0.34, 4, C[4]]], q);
    } },
  "street-light": { C: "lamp", R: 36, q: 0.84, h: 33, desc: "A lamp head and the cone it throws down to a round pool on the ground.",
    paint(p, t, C, { R, q, h }) {
      p.each(-R, -h, R, 0, (x, y, sx, sy) => { const v = (y + h) / h, w = 5 + (R * 0.86 - 5) * v, e = abs(x) / w; if (e >= 1 || pooled(x, y, R, R * 0.44)) return; const n = e < 0.45 ? 3 : e < 0.78 ? 2 : 1; if (((sx + sy) & 1) || abs(e - 0.45) * w > 1) p.add(sx, sy, C[2], max(1, round(n * q * (1.1 - 0.5 * v))) / 16); });
      lit(p, 0, 0, R, R * 0.44, [[1, 2, C[1]], [0.84, 2, C[2]], [0.52, 2, C[3]]], q); lit(p, 0, -h, 13, 12, [[1, 2, C[2]], [0.7, 3, C[3]], [0.4, 4, C[4]]], q);
    } },
  "furnace-light": { C: "lava", R: 36, q: 0.8, h: 5, live: 1, desc: "Heat spilling out of an open mouth: a fan on the ground in front of it, breathing.",
    paint(p, t, C, { R, q, h, seed }) {
      const k = 0.93 + 0.07 * wave(t, 2), n = unsteady(t, 18, seed, 0.08); const fan = (x, y) => y > -1 && abs(x) < 9 + y * 1.35;
      lit(p, 0, -1, R * k, R * 0.72 * k, [[1, 2, C[1]], [0.78, 2, C[2]], [0.52, 3, C[2]], [0.28, 3, C[3]]], q * n, ragged(t, seed, 0.05), fan); lit(p, 0, -h, 13 * k, 10 * k, [[1, 2, C[2]], [0.68, 3, C[3]], [0.36, 4, C[4]]], q); motes(p, t, 5, 22, 20, 6, C, seed, q);
    } },
  "lava-light": { C: "lava", R: 40, q: 0.76, h: 0, live: 1, desc: "Low light welling off molten rock in slow blotches, with sparks lifting out of it.",
    paint(p, t, C, { R, q, seed }) {
      const X = cos(t * TAU) * 5, Y = sin(t * TAU) * 5, blob = (lo) => (x, y) => noise2((x + X) / 9, (y * 1.9 + Y) / 9, seed) > lo;
      lit(p, 0, 0, R, R * 0.5, [[1, 2, C[1]], [0.86, 1, C[2]]], q, ragged(t, seed, 0.07)); lit(p, 0, 0, R * 0.9, R * 0.44, [[1, 3, C[2]]], q, null, blob(0.02)); lit(p, 0, 0, R * 0.8, R * 0.38, [[1, 4, C[3]]], q, null, blob(0.34)); motes(p, t, 9, R * 1.3, 30, 4, C, seed, q);
    } },
  "magic-light": { C: "magic", R: 34, q: 0.78, h: 14, live: 1, desc: "An arcane glow: a broken ring turning on the ground, a halo above it and motes circling both.",
    paint(p, t, C, { R, q, h }) {
      lit(p, 0, 0, R, R * 0.46, [[1, 1, C[1]], [0.7, 2, C[1]], [0.4, 2, C[2]]], q); lit(p, 0, 0, R, R * 0.46, [[1, 5, C[3]]], q, null, (x, y, d, a) => d > 0.88 && sin(a * 4 + t * TAU) > -0.35); lit(p, 0, 0, R * 0.72, R * 0.33, [[1, 4, C[2]]], q, null, (x, y, d, a) => d > 0.86 && sin(a * 3 - t * TAU * 2) > 0);
      const k = 1 + 0.06 * wave(t, 2); lit(p, 0, -h, R * 0.46 * k, R * 0.46 * k, [[1, 2, C[2]], [0.66, 2, C[3]], [0.32, 4, C[4]]], q);
      for (let i = 0; i < 6; i++) { const a = (t + i / 6) * TAU, x = cos(a) * R * 0.7, y = -h * 0.6 + sin(a) * R * 0.3 - 5 * sin(a * 2 + i); p.px(x, y, C[4]); p.light(x - 1, y, C[3], 0.4); p.light(x + 1, y, C[3], 0.4); }
    } },
  "crystal-light": { C: "crystal", R: 32, q: 0.8, h: 16, live: 1, desc: "Light split by facets: six cold beams, and slivers of colour on the ground.",
    paint(p, t, C, { R, q, h }) {
      const T = 0.12 * wave(t), star = (n, k, off) => (x, y, d, a) => abs(((((a + T + off) / TAU) * n) % 1 + 1) % 1 - 0.5) < k * (1.1 - d); lit(p, 0, 0, R, R * 0.46, [[1, 1, C[2]], [0.66, 2, C[2]]], q);
      lit(p, 0, 0, R, R * 0.46, [[1, 4, C[3]]], q, null, star(5, 0.13, 0.3)); lit(p, 0, 0, R * 0.92, R * 0.42, [[1, 4, hex("#c98af0")]], q, null, star(5, 0.08, 0.85));
      lit(p, 0, -h, R * 0.92, R * 0.92, [[1, 3, C[2]], [0.62, 3, C[3]]], q, null, star(6, 0.16, 0.2)); lit(p, 0, -h, R * 0.34, R * 0.34, [[1, 3, C[3]], [0.5, 5, C[4]]], q); twinkle(p, 5, -h - 6, 1 + 2 * max(0, wave(t, 2)), C[3], C[4]); twinkle(p, -6, -h + 4, 1 + 2 * max(0, -wave(t, 2)), C[3], C[4]);
    } },
  "light-flicker": { C: "lamp", R: 34, q: 0.72, h: 14, live: 1, desc: "A failing light: it holds, stutters, almost dies and catches again.",
    paint(p, t, C, { R, q, h }) {
      const k = [1, 1, 1, 0.8, 1, 1, 0.45, 0.9, 0.25, 0.25, 0.7, 1, 1, 0.85, 1, 0.55, 1, 1, 1, 0.9][floor(t * 20) % 20], r = 0.72 + 0.28 * k;
      lit(p, 0, 0, R * r, R * 0.46 * r, [[1, 1, C[1]], [0.76, 2, C[2]], [0.46, 2, C[2]]], q * k); lit(p, 0, -h, R * 0.5 * r, R * 0.5 * r, [[1, 2, C[2]], [0.64, 3, C[3]], [0.3, 4, C[4]]], q * k); if (k < 0.5) zap(p, -4, -h - 2, 5, -h + 3, C, floor(t * 20), 3);
    } },
  "light-pulse": { C: "crystal", R: 36, q: 0.86, h: 40, live: 1, desc: "A beacon's beat: a swell of light at the source and rings running out along the ground.",
    paint(p, t, C, { R, q, h }) {
      const b = max(0, wave(t, 2)) ** 2; lit(p, 0, 0, R * 0.6, R * 0.27, [[1, 2, C[1]], [0.6, 2, C[2]]], q);
      for (const o of [0, 0.5]) { const u = (t * 2 + o * 2) % 2 / 2, r = R * (0.25 + 0.75 * u), w = 0.24 * (1 - u) + 0.06; lit(p, 0, 0, r, r * 0.45, [[1, max(1, 5 * (1 - u)), C[3]]], q, null, (x, y, d) => d > 1 - w); }
      const r = R * (0.36 + 0.14 * b); lit(p, 0, -h, r, r, [[1, 2, C[2]], [0.68, 2 + 2 * b, C[3]], [0.34, 3 + 2 * b, C[4]]], q);
    } },
  "point-light": { C: "lamp", R: 16, q: 0.86, h: 0, desc: "One small, tight light with a hard heart, to place by the handful.",
    paint(p, t, C, { R, q }) { lit(p, 0, 0, R, R, [[1, 2, C[1]], [0.72, 3, C[2]], [0.44, 4, C[3]], [0.2, 5, C[4]]], q); for (const [x, y] of [[1, 0], [0, 1]]) for (let i = -R; i <= R; i++) if (abs(i) > 2) p.light(x * i, y * i, C[3], (2 * (1 - abs(i) / R) + 1) / 16); } },
  "radial-light": { C: "lamp", R: 38, q: 0.78, h: 0, desc: "A plain round light in five even steps: the one to tint for anything else.",
    paint(p, t, C, { R, q }) { lit(p, 0, 0, R, R, [[1, 1, C[2]], [0.82, 2, C[2]], [0.62, 2, C[2]], [0.42, 2, C[3]], [0.22, 3, C[4]]], q); } },
  "window-light": { C: "sun", R: 30, q: 0.8, h: 0, live: 1, desc: "Sun through a window: four slanted panes on the floor, the cross of the frame between them, and dust.",
    paint(p, t, C, { R, q, seed }) {
      const k = R / 30; p.each(-R * 1.5, -R, R * 1.5, R, (x, y, sx, sy) => {
        const v = (y / k + 18) / 36, u = (x / k + 21 - v * 20) / 22; if (v < -0.05 || v > 1.05 || u < -0.06 || u > 1.06) return; const o = v < 0 || v > 1 || u < 0 || u > 1, bar = abs(u - 0.5) < 0.055 || abs(v - 0.5) < 0.04;
        if (o) { if ((sx + sy) & 1) p.add(sx, sy, C[1], 2 / 16); return; } p.add(sx, sy, C[bar ? 1 : 3], max(1, round((bar ? 2 : v < 0.5 ? 7 : 6) * q)) / 16); if (!bar && u + v * 0.4 > 0.4 && u + v * 0.4 < 0.55) p.add(sx, sy, C[4], 2 / 16);
      });
      motes(p, t, 8, 34, 30, 12, C, seed, q);
    } },
  "ambient-light": { C: "sun", R: 38, q: 0.3, h: 0, desc: "An even warm tint over everything: stretch it across the screen at dawn or dusk.", paint(p, t, C, { q, box }) { p.each(...box, (x, y, sx, sy) => p.blendPx(sx, sy, C[2], max(1, round(q * 4)) / 6)); } },
  "cave-darkness": { C: "shade", R: 34, q: 0.8, h: 0, desc: "Dark that closes in raggedly round what little you can see.",
    paint(p, t, C, { R, q, seed, box }) { p.each(...box, (x, y, sx, sy) => { const a = atan2(y, x), d = hypot(x, y * 1.25) / R + 0.13 * noise2(cos(a) * 2.6 + 9, sin(a) * 2.6 + 9, seed) + 0.1 * noise2(x / 7, y / 7, seed + 3), n = d < 0.66 ? 0 : d < 0.86 ? 2 : d < 1.1 ? 3 : d < 1.34 ? 4 : 5; if (n) p.blendPx(sx, sy, C[0], max(1, round(n * q * 1.25)) / 6); }); } },
  "dungeon-darkness": { C: "shade", R: 34, q: 0.92, h: 0, desc: "Blackness with one clean circle of sight cut out of it, in steps.",
    paint(p, t, C, { R, q, box }) { p.each(...box, (x, y, sx, sy) => { const d = hypot(x, y * 1.25) / R, w = 0.7 / R, s = (sx + sy) & 1 ? w : -w, n = d + s < 0.8 ? 0 : d + s < 1 ? 2 : d + s < 1.24 ? 4 : 6; if (n) p.blendPx(sx, sy, C[0], min(1, max(1, round(n * q)) / 6)); }); } },
  // ---- more lights
  "moonlight": { C: "moon", R: 44, q: 0.8, h: 0, live: 1, desc: "Cold light slanting in from the top left onto open ground.",
    paint(p, t, C, { R, q, seed }) {
      for (let i = 0; i < 5; i++) { const w = 3 + 5 * rand(i, 1, seed), x0 = (i - 2) * R * 0.34, n = max(1, round((1.4 + 1.2 * wave(t, 1, i / 5)) * q)); p.each(-R * 1.4, -58, R * 1.4, 4, (x, y, sx, sy) => { const v = -y / 58, X = x - x0 + (-y) * 0.5; if (abs(X) < w * (1 - v * 0.35) && !pooled(x, y, R, R * 0.44) && (v < 0.72 || (sx + sy) & 1)) p.add(sx, sy, C[2], n / 16); }); }
      lit(p, 0, 0, R, R * 0.44, [[1, 2, C[1]], [0.8, 2, C[2]], [0.5, 2, C[3]]], q); motes(p, t, 7, R * 1.4, 34, 2, C, seed, q);
    } },
  "canopy-light": { C: "sun", R: 44, q: 0.8, h: 0, live: 1, desc: "Sun through leaves: spots of light on the forest floor that shift as the branches move.",
    paint(p, t, C, { R, q, seed }) {
      const s = sin(t * TAU) * 2.4; lit(p, 0, 0, R, R * 0.5, [[1, 1, C[1]]], q); for (let i = 0; i < 17; i++) { const a = i * 2.4, r = R * 0.9 * Math.sqrt((i + 0.5) / 17), w = (3 + 5 * rand(i, 1, seed)) * (1 + 0.2 * wave(t, 1, i * 0.37)); lit(p, cos(a) * r + s * (0.6 + rand(i, 2, seed)), sin(a) * r * 0.5 + wave(t, 1, i * 0.21), w, w * 0.6, [[1, 4, C[2]], [0.6, 4, C[3]]], q); }
    } },
  "water-caustics": { C: "water", R: 46, q: 0.8, h: 0, live: 1, desc: "The web of bright lines that sunlit water throws on what lies under it.",
    paint(p, t, C, { R, q, seed }) {
      lit(p, 0, 0, R, R * 0.6, [[1, 1, C[2]]], q); const P = Array.from({ length: 30 }, (_, i) => [(rand(i, 1, seed) - 0.5) * R * 2.2 + 3.4 * cos((t + rand(i, 3, seed)) * TAU), (rand(i, 2, seed) - 0.5) * R * 2.2 + 3.4 * sin((t + rand(i, 3, seed)) * TAU)]);
      lit(p, 0, 0, R, R * 0.6, [[1, 5, C[3]]], q, null, (x, y, d) => { let a = 1e9, b = 1e9; for (const [X, Y] of P) { const e = hypot(x - X, y / 0.6 - Y); if (e < a) { b = a; a = e; } else if (e < b) b = e; } return b - a < 2 * (1.15 - d); });
    } },
  "spotlight": { C: "sun", R: 28, q: 0.86, h: 0, desc: "A hard-edged beam from the top left and the bright oval it cuts on the ground.",
    paint(p, t, C, { R, q }) { p.each(-R * 2, -60, R, 0, (x, y, sx, sy) => { const v = -y / 60, w = R * (1 - 0.72 * v), X = x + v * 26; if (abs(X) < w && !pooled(x, y, R, R * 0.46)) p.add(sx, sy, C[2], max(1, round((X < 0 ? 3 : 2) * q)) / 16); }); lit(p, 0, 0, R, R * 0.46, [[1, 5, C[2]], [0.9, 3, C[3]]], q); } },
  "firefly-light": { C: "green", R: 40, q: 0.86, h: 12, live: 1, desc: "A few green lights that wander, blink and spill a little glow on the grass.",
    paint(p, t, C, { R, q, h, seed }) { for (let i = 0; i < 7; i++) { const a = (t + rand(i, 1, seed)) * TAU, x = (rand(i, 2, seed) - 0.5) * R * 1.6 + 7 * cos(a), g = (rand(i, 3, seed) - 0.5) * R * 0.8 + 3 * sin(a * 2), y = g - h - 5 * sin(a), k = max(0, wave(t, 1 + (i % 2), rand(i, 4, seed)) * 0.8 + 0.4); if (k < 0.15) continue; lit(p, x, g, 9 * k, 4 * k, [[1, 2, C[1]]], q); lit(p, x, y, 8 * k, 8 * k, [[1, 2, C[1]], [0.6, 4, C[2]]], q); p.px(x, y, C[4]); p.px(x + 1, y, C[3]); } } },
};
const SHADOWS = {
  "character-shadow": [18, 0.72, "The small oval under someone's feet.", (R) => { const w = R * 0.52; return [[-w - 2, -4, w + 4, 5], (x, y) => { const d = hypot((x - 1) / w, (y - 0.3) / 3.2); return d < 0.66 ? 2 : d < 1 ? 1 : 0; }]; }],
  "soft-shadow": [18, 0.72, "A soft oval under an object standing on the ground.", (R) => [[-R - 2, -8, R + 4, 9], (x, y) => { const d = hypot((x - 1.5) / R, (y - 0.4) / max(3, R * 0.38)); return d < 0.68 ? 2 : d < 1 ? 1 : 0; }]],
  "building-shadow": [18, 0.72, "What a wall throws down and to the right, dark where it meets the ground.", (R) => { const w = R * 1.1; return [[-w - 3, -5, w * 1.7 + 3, 9], (x, y) => { const v = (y + 3) / 9, s = v * w * 0.42, e = min(x + w - s * 1.1, w + s * 1.25 - x); return v < 0 || v > 1.05 || e < 0 ? 0 : v < 0.62 && e > 2 ? 2 : 1; }]; }],
  "tree-shadow": [18, 0.72, "A crown's shadow, lobed like the leaves, with chinks of light in it.", (R, seed) => {
    const L = Array.from({ length: 9 }, (_, i) => { const a = i * TAU / 8; return i === 8 ? [0, 0, R * 0.7] : [cos(a) * R * 0.62, sin(a) * R * 0.62, R * (0.3 + 0.16 * rand(i, 1, seed))]; }), H = Array.from({ length: 5 }, (_, i) => [(rand(i, 2, seed) - 0.5) * R * 1.3, (rand(i, 3, seed) - 0.5) * R * 1.1, 1.2 + rand(i, 4, seed) * R * 0.05]);
    return [[-R * 1.1, -R * 0.5, R * 1.45, R * 0.62], (x, y) => { const X = x - R * 0.16, Y = (y - R * 0.05) / 0.42; if (H.some(([a, b, r]) => hypot(X - a, Y - b) < r)) return 0; let m = 9; for (const [a, b, r] of L) m = min(m, hypot(X - a, Y - b) - r); return m < -R * 0.14 ? 2 : m < 0 ? 1 : 0; }]; }],
};

export function lightAsset(id) {
  const S = SHADOWS[id];
  if (S) return asset({ name: id.replaceAll("-", " "), desc: S[2], tags: ["lighting", "shadow"], size: [128, 80], origin: [58, 45], palette: RAMPS.shade, duration: 1, fps: 1, bg: "field", options: { radius: S[0], intensity: S[1] } }, (p, t, C, o) => {
    const [box, depth] = S[3](clamp(o.radius, 3, 44), o.seed); shade(p, ...box, C[1], clamp(o.intensity), depth);
  });
  const L = LIGHTS[id], flat = /darkness|ambient/.test(id), size = flat ? [96, 80] : [128, 112], origin = flat ? [48, 45] : [64, 78];
  return asset({ name: id.replaceAll("-", " "), desc: L.desc, tags: ["lighting", flat && L.C === "shade" ? "mask" : "light"], size, origin, palette: RAMPS[L.C], duration: L.live ? 2.5 : 1, fps: L.live ? 16 : 1, bg: flat ? "field" : "dark",
    options: { radius: L.R, intensity: L.q, ...(L.h ? { lift: L.h } : {}) } }, (p, t, C, o) => L.paint(p, t % 1, C, { R: clamp(o.radius, 3, 46), q: clamp(o.intensity), h: o.lift ?? 0, seed: o.seed, box: [-48, -45, 47, 34] }));
}
