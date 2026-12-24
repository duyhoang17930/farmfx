// The skills: spells, blade arts and auras for an actor about 30 px tall. Everything lies on or stands up from one
// ground plane (circles on it are squashed by K), is built from outlined shapes and merged puffs, and goes away by
// shrinking. t runs 0..1 through the skill; the origin is the caster's or the target's feet; anything aimed goes right.
import { ease, hex, noise2, ramp, rand, seg, TAU } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, STEEL, wave, WOOD } from "./art.js";
import { ball, glint, shape, soft, tube, WHITE } from "./forge.js";
import { chevron, cloud, drop, flameLick, floorRing, hitStar, leaf, nugget, zap } from "./fx-bits.js";

export const ELEMENTS = {
  fire: ["#5a2233", "#a8323a", "#e0603a", "#ffb048", "#fff0a8"], ice: ["#24406b", "#3a76b0", "#63b4dc", "#a6e4ee", "#f2ffff"],
  storm: ["#2e3a7a", "#4a6fd0", "#6cb0f5", "#b0e6ff", "#ffffff"], wind: ["#2f5f5a", "#57938a", "#8fc7b4", "#c9ebd2", "#fbfff0"],
  water: ["#1f3f66", "#2f6f9c", "#46a5bd", "#8fdcd4", "#effff2"], nature: ["#1f3d2c", "#357039", "#5da53f", "#a5d84f", "#f0ffa0"],
  earth: ["#3b2c2c", "#6a4d3d", "#98714f", "#c49c69", "#ead09a"], holy: ["#7a4a24", "#c98a35", "#f4c451", "#ffe994", "#ffffff"],
  dark: ["#1c1430", "#43276b", "#7a42ab", "#b974dc", "#f2c4ff"], arcane: ["#2c2266", "#5540b5", "#8a66ec", "#c3a0ff", "#ffffff"],
  blade: ["#33405e", "#5f7fa8", "#9cc4dc", "#d9f0f4", "#ffffff"], blood: ["#4a1730", "#96283f", "#dc4a4a", "#ff9670", "#fff0c8"],
  poison: ["#2a1f3a", "#4c3566", "#6f5a7c", "#93a850", "#dcf47e"], psychic: ["#3a2a68", "#7058b0", "#a88ae4", "#dcc4ff", "#ffffff"],
  heal: ["#1f4a44", "#2f8a6c", "#5cc890", "#b4f4b0", "#fffff0"], bless: ["#6a3a24", "#b8742c", "#eab044", "#ffe08a", "#fffbe0"],
  shadow: ["#120e20", "#2a2048", "#4c3a7c", "#8068b8", "#c8b8f0"], curse: ["#240f28", "#5a1c4c", "#a02c64", "#e0607c", "#ffc8b8"],
  undead: ["#12302e", "#1f6458", "#3aa888", "#8ce8b8", "#f0fff0"], demon: ["#1a0c18", "#5c1424", "#b8242c", "#f86838", "#ffd890"],
  summon: ["#1c2c58", "#34609c", "#4ca4c8", "#94e4dc", "#f8fff4"], space: ["#1a1a3c", "#3c4080", "#7480c8", "#b8c4f4", "#ffffff"],
  sound: ["#4a2050", "#9c3c78", "#ec7c8c", "#ffc498", "#fffbe8"], chaos: ["#1c1628", "#4a3558", "#94487c", "#58b8a8", "#f0f4c8"],
  time: ["#4a2438", "#8c4a3c", "#d08c40", "#ffcc68", "#fff6d0"],
};
const FIRE = ramp(ELEMENTS.fire), EARTH = ramp(ELEMENTS.earth), INK = hex("#1a1426");
const K = 0.45, { cos, sin, PI, floor, min, max, abs, hypot } = Math;
export const lerp = (a, b, u) => a + (b - a) * u;
/** Up over a..b, held, down over c..d. */
export const hold = (t, a, b, c, d) => ease.outCubic(seg(t, a, b)) * (1 - ease.inQuad(seg(t, c, d)));

/** A translucent patch lying on the ground. */
export function stain(p, x, y, r, c, a, squash = K) {
  if (r < 1 || a <= 0) return;
  p.each(x - r, y - r * squash, x + r, y + r * squash, (X, Y, sx, sy) => { if (((X - x) / r) ** 2 + ((Y - y) / (r * squash)) ** 2 < 1) p.blendPx(sx, sy, c, a); });
}
/** Short streaks thrown out from a hit, thinning as they slow. */
export function sparks(p, x, y, u, n, r, C, seed = 1, squash = 0.8) {
  if (u <= 0 || u >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = (i + rand(i, 1, seed) * 0.8) * TAU / n, R = r * (0.55 + 0.45 * rand(i, 2, seed)), d = R * ease.outCubic(u), l = R * 0.4 * (1 - u), ca = cos(a), sa = sin(a) * squash;
    if (l > 0.6) p.line(x + ca * (d - l), y + sa * (d - l) + 5 * u * u, x + ca * d, y + sa * d + 5 * u * u, C[i % 3 ? 3 : 4]);
  }
}
/** Chips that hop off the ground and land. */
export function chips(p, x, y, u, n, r, C, seed = 1, h = 22, s = 2.6) {
  if (u <= 0 || u >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = (i + rand(i, 3, seed)) * TAU / n, R = r * (0.5 + 0.5 * rand(i, 4, seed)) * ease.outQuad(u);
    nugget(p, x + cos(a) * R, y + sin(a) * R * K - h * (0.5 + 0.5 * rand(i, 5, seed)) * 4 * u * (1 - u), s * (0.6 + 0.4 * rand(i, 6, seed)) * (1 - u * u), C, a + u * 5);
  }
}
/** A ring of dust that rolls out and thins. */
export function dust(p, x, y, u, r, C = CREAM, n = 11, s = 5) {
  if (u <= 0 || u >= 1) return;
  cloud(p, Array.from({ length: n }, (_, i) => { const a = (i + 0.3) * TAU / n, R = r * ease.outCubic(u) * (0.82 + 0.3 * rand(i, 9, 2)); return [x + cos(a) * R, y + sin(a) * R * K - 7 * u * rand(i, 7, 2), s * (0.5 + rand(i, 8, 2)) * min(1, u * 9) * (1 - u) ** 0.7 * (1 + u)]; }), C, 0.85);
}
/** Motes that rise from the ground inside a circle, over and over. */
export function motes(p, ph, n, r, h, C, seed = 1, k = 1) {
  for (let i = 0; i < n; i++) {
    const v = (ph + i / n) % 1, a = i * 2.4, q = r * (0.3 + 0.7 * rand(i, 9, seed)), l = 3 * k * sin(PI * v);
    if (l > 0.7) p.line(cos(a) * q, sin(a) * q * K - h * v, cos(a) * q, sin(a) * q * K - h * v - l, C[v < 0.5 ? 4 : 3]);
  }
}
/** A crystal standing on the ground: two lit facets and a dark one. */
export function spike(p, x, y, h, w, lean, C) {
  if (h < 2) return;
  const X = x + lean * h;
  shape(p, [[x - w, y], [X - w * 0.55, y - h * 0.7], [X, y - h], [X + w * 0.6, y - h * 0.62], [x + w, y], [x, y + w * 0.5]], (a, b) => { const q = a - x - lean * (y - b); return b < y - h * 0.72 ? C[4] : q < -w * 0.25 ? C[4] : q < w * 0.3 ? C[3] : C[2]; }, C[0]);
}
/** A blade arc: bright at its outer edge, tapering to both ends. u opens it, gone eats it from the tail. */
export function slash(p, x, y, r, w, a0, a1, u, gone, C, flat = 1) {
  const b0 = lerp(a0, a1, gone), b1 = lerp(a0, a1, u); if (abs(b1 - b0) < 0.05) return;
  const lo = min(b0, b1), hi = max(b0, b1), fwd = a1 > a0;
  p.shade(x - r - 1, y - (r + 1) * flat, x + r + 1, y + (r + 1) * flat, (X, Y) => {
    const dx = X - x, dy = (Y - y) / flat, d = hypot(dx, dy); if (d > r || d < r - w) return 0;
    let a = Math.atan2(dy, dx); while (a < lo) a += TAU; if (a > hi) return 0;
    const q = (a - lo) / (hi - lo), s = fwd ? q : 1 - q, W = w * sin(PI * min(1, s * 0.62 + 0.0001) ) * (s > 0.8 ? (1 - s) * 5 : 1), v = (r - d) / max(0.6, W);
    return v > 1 ? 0 : v < 0.3 ? C[4] : v < 0.62 ? C[3] : v < 0.86 ? C[2] : C[1];
  });
}
/** A cut: a straight stroke, fattest at the middle. */
export function cut(p, x, y, a, len, w, k, C) {
  if (k <= 0 || k >= 1) return; const go = ease.outQuart(min(1, k * 2.2)), W = w * (1 - ease.inQuad(k)); if (W < 0.4) return;
  const dx = cos(a), dy = sin(a), s = -len / 2, e = s + len * go, m = (s + e) / 2;
  for (const [q, c] of [[1, C[2]], [0.62, C[3]], [0.3, C[4]]]) p.poly([[x + dx * s, y + dy * s], [x + dx * m - dy * W * q, y + dy * m + dx * W * q], [x + dx * e, y + dy * e], [x + dx * m + dy * W * q, y + dy * m - dx * W * q]], c);
  p.glowLine(x + dx * s, y + dy * s, x + dx * e, y + dy * e, 7, C[3], 0.35 * (1 - k));
}
/** A column of moving stuff: w(v) its half width at height v 0..1, tone(q, v) a step of C or -1 for a hole. */
export function column(p, x, y, h, w, tone, C) {
  if (h < 2) return; let m = 0; for (let i = 0; i <= 8; i++) m = max(m, w(i / 8));
  p.shade(x - m, y - h, x + m, y + m * K, (X, Y) => {
    const W0 = w(0), v = max(0, (y - Y) / h), W = w(v), q = (X - x) / max(0.5, W);
    if (abs(q) >= 1 || (Y > y && ((X - x) / W0) ** 2 + ((Y - y) / (W0 * K)) ** 2 >= 1)) return 0;
    const k = tone(q, v, Y); return k < 0 ? 0 : C[max(0, min(4, k))];
  });
}
/** An arrow in flight or stuck in something; a: its heading. */
function arrow(p, x, y, a, len, head = true) {
  const dx = cos(a), dy = sin(a), n = (s, q) => [x - dx * s - dy * q, y - dy * s + dx * q];
  p.line(...n(0, 1), ...n(len, 1), WOOD[0]); p.line(...n(0, 0), ...n(len, 0), WOOD[4]);
  if (head) p.poly([n(-3, 0), n(2, -2), n(2, 2.4)], STEEL[4]);
  for (const q of [-1, 1]) p.line(...n(len, q * 2), ...n(len - 4, q), CREAM[q < 0 ? 4 : 3]); p.px(...n(len - 5, 0), hex("#dc4a4a"));
}
/** A sword of light, point down at (x, y). */
function lightSword(p, x, y, s, C) {
  shape(p, [[x, y], [x - 2.6 * s, y - 5 * s], [x - 2.6 * s, y - 22 * s], [x + 2.6 * s, y - 22 * s], [x + 2.6 * s, y - 5 * s]], (X) => (X < x - 0.6 ? C[4] : X < x + 0.8 ? C[3] : C[2]), C[0]);
  tube(p, [[x - 6 * s, y - 23 * s], [x + 6 * s, y - 23 * s]], 1.5 * s, C); tube(p, [[x, y - 24 * s], [x, y - 29 * s]], 1.1 * s, C); ball(p, x, y - 30.5 * s, 1.9 * s, 1.9 * s, C, { bias: 0.3 });
}
const flames = (list) => list.filter((q) => q[2] > 0.6);

// id: { el, d: seconds, size, origin, hit: when it lands (0..1), loop, desc, back(p,t,C,o), paint(p,t,C,o) }
export const SKILLS = {
  // ---- fire
  "meteor-strike": { el: "fire", d: 1.7, size: [168, 192], origin: [72, 158], hit: 0.4, desc: "A burning boulder falls out of the sky, bursts on the ground and leaves glowing cracks.",
    paint(p, t, C, o) {
      const u = seg(t, 0, 0.4), hit = seg(t, 0.4, 1);
      if (t < 0.4) {
        const k = u * u, x = lerp(62, 0, k), y = lerp(-104, -7, k), g = min(1, u * 4), dx = 0.47, dy = -0.88;
        stain(p, 0, 0, 8 + 18 * u, INK, 0.2 + 0.25 * u); floorRing(p, 0, 0, 30 - 6 * u, C, 0.4 + 0.5 * u, K);
        for (const [tone, s, off] of [[-1, 1, 26], [0, 0.85, 17], [1, 0.62, 9]]) cloud(p, flames(Array.from({ length: 6 }, (_, i) => { const q = (off + i * 5) * g; return [x + dx * q + wave(t, 14, i * 0.3) * 2, y + dy * q, (9 - i * 1.1) * s * g]; })), C, 1, { tone });
        nugget(p, x, y, 10 * g, EARTH, t * 24); p.glow(x, y, 26, C[3], 0.6);
        for (let i = 0; i < 3; i++) p.line(x - 5 + i * 4, y - 3 + i * 2, x - 3 + i * 4, y + 2, C[3]);
        return;
      }
      const cool = 1 - seg(hit, 0.45, 0.95);
      stain(p, 0, 0, 27 * cool, INK, 0.5);
      for (let i = 0; i < 9 && cool > 0.05; i++) { const a = i * TAU / 9 + 0.3, r = (15 + 12 * rand(i, 2, o.seed)) * cool; p.polyline([[0, 0], [cos(a) * r * 0.5, sin(a + 0.4) * r * 0.5 * K], [cos(a) * r, sin(a) * r * K]], C[hit < 0.3 ? 4 : hit < 0.6 ? 3 : 2]); }
      floorRing(p, 0, 0, 10 + 52 * ease.outCubic(seg(hit, 0, 0.5)), C, 1 - seg(hit, 0.05, 0.5), K); dust(p, 0, 0, seg(hit, 0.03, 0.75), 46);
      const f = seg(hit, 0, 0.5), b = min(1, f * 7) * (1 - f * f);
      for (const [tone, s, up] of [[-1, 1, 1.25], [0, 0.78, 1], [1, 0.5, 0.8]]) cloud(p, flames(Array.from({ length: 8 }, (_, i) => { const a = i * 2.4; return [cos(a) * 14 * b * s, -6 - up * (8 + 26 * f) * rand(i, 4, o.seed), 12 * b * s * (0.6 + 0.5 * rand(i, 5, o.seed))]; })), C, 1, { tone });
      hitStar(p, 0, -8, 40, seg(hit, 0, 0.2), C); chips(p, 0, 0, seg(hit, 0, 0.7), 12, 54, EARTH, o.seed, 40, 4); p.glow(0, -8, 48, C[3], 0.6 * (1 - seg(hit, 0, 0.6)));
    } },
  "flame-pillar": { el: "fire", d: 1.6, size: [112, 152], origin: [56, 122], hit: 0.3, desc: "A ring lights on the ground, then a pillar of fire roars up out of it.",
    paint(p, t, C, o) {
      const k = hold(t, 0.24, 0.36, 0.68, 0.94), pre = seg(t, 0, 0.24);
      stain(p, 0, 0, 24 * hold(t, 0, 0.3, 0.75, 0.97), C[0], 0.55); if (t < 0.32) floorRing(p, 0, 0, 24 - 8 * pre, C, 1, K); else floorRing(p, 0, 0, 22 + 26 * ease.outCubic(seg(t, 0.28, 0.6)), C, 1 - seg(t, 0.3, 0.6), K);
      if (t < 0.3) for (let i = 0; i < 7; i++) { const a = i * TAU / 7; flameLick(p, cos(a) * 20, sin(a) * 20 * K, 7 * sin(PI * seg(t, i * 0.012, 0.3)), wave(t, 9, i / 7) * 2); }
      column(p, 0, 0, 104 * k, (v) => (15 * (1 - v * 0.35) + 3 * noise2(v * 5 + t * 16, 1, o.seed) + (v > 0.7 ? -(v - 0.7) * 26 : 0)) * min(1, k * 1.2), (q, v, Y) => {
        const n = noise2(q * 2.2, Y / 11 + t * 26, o.seed), e = abs(q) + n * 0.35 + v * 0.3; return e > 1.04 ? -1 : e > 0.86 ? 1 : e > 0.6 ? 2 : e > 0.32 ? 3 : 4; }, C);
      if (k > 0.1) { for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.5; flameLick(p, cos(a) * 17, 2 + sin(a) * 17 * K, (9 + 4 * wave(t, 8, i / 6)) * k, wave(t, 7, i / 4) * 3); } p.glow(0, -30, 54, C[3], 0.45 * k); }
      for (let i = 0; i < 12; i++) { const v = seg(t, 0.3 + i * 0.03, 0.62 + i * 0.03); if (v > 0 && v < 1) p.rect(Math.round((rand(i, 1, o.seed) - 0.5) * 44 + 5 * sin(v * 9 + i)), Math.round(-14 - 96 * v), v < 0.5 ? 2 : 1, v < 0.5 ? 2 : 1, C[v < 0.6 ? 4 : 2]); }
    } },
  "fire-breath": { el: "fire", d: 1.4, size: [172, 112], origin: [28, 80], hit: 0.3, desc: "A cone of flame poured out to the right from the caster's mouth.",
    paint(p, t, C, o) {
      // one body of fire: its puffs overlap along the whole cone, ragged at the front and torn off at the back
      const front = ease.outQuad(seg(t, 0.04, 0.3)), back = ease.inQuad(seg(t, 0.62, 0.94)); stain(p, 74, 2, 46 * hold(t, 0.2, 0.5, 0.7, 0.96), C[0], 0.35, 0.2);
      for (const [tone, s, reach] of [[-1, 1, 1], [0, 0.74, 0.88], [1, 0.42, 0.68]]) cloud(p, flames(Array.from({ length: 34 }, (_, i) => {
        const v = (i / 34 + t * 4) % 1, r = (i * 0.618) % 1 * 2 - 1; if (v > front * reach || v < back) return [0, 0, 0];
        const edge = min(1, (front * reach - v) * 5 + 0.25, (v - back) * 6 + (back ? 0.1 : 1)); return [9 + 112 * v, -17 + r * 21 * v * s - 7 * v * v + 2 * wave(t, 9, i * 0.37), (2.6 + 11.5 * v) * s * edge * (0.75 + 0.4 * rand(i, 1, o.seed))]; })), C, 1, { tone, rim: tone < 1 });
      for (let i = 0; i < 14; i++) { const v = seg(t, 0.12 + i * 0.045, 0.36 + i * 0.045); if (v > 0 && v < 1) p.rect(Math.round(16 + 122 * v), Math.round(-17 + (rand(i, 6, o.seed) - 0.5) * 62 * v - 14 * v * v), v < 0.6 ? 2 : 1, 1, C[v < 0.6 ? 4 : 2]); }
      if (t > 0.05 && t < 0.72) { p.glow(12, -17, 14, C[3], 0.5); p.glow(64, -18, 46, C[2], 0.4); }
    } },
  "phoenix-strike": { el: "fire", d: 1.5, size: [216, 128], origin: [118, 98], hit: 0.56, desc: "A firebird sweeps in from the left, trailing flame, and bursts on its target.",
    paint(p, t, C, o) {
      const u = seg(t, 0.02, 0.56), x = lerp(-72, 0, ease.inOutQuad(u)), y = -22 - 16 * sin(PI * u) + 4 * u, f = sin(t * TAU * 6), hit = seg(t, 0.56, 1), g = min(1, u * 6);
      for (let i = 0; i < 16; i++) { const v = seg(t, 0.06 + i * 0.03, 0.34 + i * 0.03), w = seg(0.06 + i * 0.03, 0.02, 0.56); if (v <= 0 || v >= 1 || w >= 1) continue; flameLick(p, lerp(-72, 0, ease.inOutQuad(w)) - 6, -20 - 16 * sin(PI * w) + 8 * rand(i, 2, o.seed), 11 * (1 - v), -5 * v); }
      if (t < 0.56) {
        p.glow(x, y, 34, C[3], 0.5 * g);
        for (const s of [-1, 0, 1]) tube(p, soft([[x - 6, y], [x - 20, y + s * 6 + f * 2], [x - 32 * g, y + s * 10 - f * 3]], 2, false), (v) => 2.8 * (1 - v) + 0.6, C, { tone: 2 });
        const wing = (dx, k, ink) => { const up = f * k; shape(p, [[x + 5 + dx, y - 2], [x + 2 + dx, y - 12 * up - 6], [x - 8 + dx, y - 27 * up - 5], [x - 11 + dx, y - 17 * up - 1], [x - 17 + dx, y - 19 * up], [x - 16 + dx, y - 9 * up + 2], [x - 8 + dx, y + 3]], (X, Y) => { const q = hypot(X - x - 4 - dx, Y - y) / 26; return q < 0.35 ? C[4] : q < 0.68 ? C[3] : C[2]; }, ink); };
        wing(4, 0.8, C[1]); shape(p, soft([[x - 9, y + 1], [x, y - 5], [x + 9, y - 5], [x + 12, y - 1], [x + 5, y + 5], [x - 4, y + 5]], 1), (X, Y) => (Y < y - 1 ? C[4] : C[3]), C[1]); wing(0, 1, C[0]);
        ball(p, x + 12, y - 5, 4.4, 4, C, { bias: 0.4, ink: C[1] }); shape(p, [[x + 15, y - 7], [x + 21, y - 4], [x + 15, y - 3]], C[2], C[0]); p.rect(Math.round(x + 13), Math.round(y - 6), 1, 2, INK);
        for (let i = 0; i < 3; i++) p.line(x + 10 - i, y - 9, x + 5 - i * 3, y - 14 + i * 2, C[3]);
        return;
      }
      const b = min(1, hit * 7) * (1 - hit * hit);
      floorRing(p, 0, 0, 44 * ease.outCubic(seg(hit, 0, 0.7)), C, 1 - seg(hit, 0.1, 0.8), K);
      for (const [tone, s] of [[-1, 1], [0, 0.75], [1, 0.45]]) cloud(p, flames(Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8; return [cos(a) * (6 + 18 * hit) * s, -20 + sin(a) * (6 + 16 * hit) * s - 10 * hit, 10 * b * s]; })), C, 1, { tone });
      hitStar(p, 2, -20, 38, seg(hit, 0, 0.32), C); sparks(p, 0, -20, seg(hit, 0, 0.7), 16, 50, C, o.seed);
      for (let i = 0; i < 7; i++) { const v = seg(hit, 0.1 + i * 0.03, 0.75 + i * 0.03); if (v > 0 && v < 1) { const X = (i - 3) * 13 * ease.outQuad(v) + 4 * sin(v * 8 + i), Y = -30 - 16 * rand(i, 6, o.seed) + 34 * v - 40 * v * (1 - v); tube(p, [[X - 2, Y + 3], [X + 2, Y - 3]], 1.5 * (1 - v) + 0.5, C, { tone: 3 }); } }
    } },
  // ---- ice
  "ice-spikes": { el: "ice", d: 1.7, size: [180, 100], origin: [26, 74], hit: 0.2, desc: "Crystals break out of the ground one after another in a line to the right.",
    paint(p, t, C, o) {
      const S = [];
      for (let i = 0; i < 9; i++) for (const [j, dy, m] of [[0, -4, 0.62], [1, 3, 1], [2, 7, 0.45]]) S.push([12 + i * 13.5 + (rand(i, j, o.seed) - 0.5) * 9, dy, (16 + i * 2.6) * m * (0.8 + 0.4 * rand(i, j + 3, o.seed)), i]);
      S.sort((a, b) => a[1] - b[1]);
      for (let i = 0; i < 9; i++) stain(p, 12 + i * 13.5, 2, 13 * hold(t, i * 0.045, 0.12 + i * 0.045, 0.72, 0.97), C[2], 0.35, 0.5);
      for (const [x, y, h, i] of S) { const a = 0.03 + i * 0.045, k = ease.outBack(seg(t, a, a + 0.1)) * (1 - ease.inQuad(seg(t, 0.66 + i * 0.012, 0.86 + i * 0.012))); spike(p, x, y, h * k, 3.2 + h * 0.07, 0.24 + (rand(i, y, o.seed) - 0.5) * 0.3, C); }
      for (let i = 0; i < 9; i++) { const a = 0.04 + i * 0.045, u = seg(t, a, a + 0.26); chips(p, 12 + i * 13.5, 2, u, 4, 16, C, i + 3, 20, 2); if (u > 0 && u < 0.4) p.glow(12 + i * 13.5, -10, 18, C[3], 0.5); }
      for (let i = 0; i < 5; i++) { const v = seg(t, 0.48 + i * 0.05, 0.62 + i * 0.05); if (v > 0 && v < 1) glint(p, 24 + i * 24, -14 - i * 3, sin(PI * v) > 0.6 ? 2 : 1, C[4]); }
    } },
  "hail-storm": { el: "ice", d: 2, size: [152, 160], origin: [74, 126], hit: 0.22, desc: "Lumps of ice hammer a circle of ground and burst where they land.",
    paint(p, t, C, o) {
      const a = hold(t, 0, 0.12, 0.78, 0.97); stain(p, 0, 0, 48 * a, C[1], 0.3); if (a > 0.05) floorRing(p, 0, 0, 48 * a, C, 0.5, K);
      const H = Array.from({ length: 17 }, (_, i) => { const q = i * 2.4, r = 42 * Math.sqrt(rand(i, 1, o.seed)); return [cos(q) * r, sin(q) * r * K, i * 0.04, 3 + 2.6 * rand(i, 2, o.seed)]; }).sort((q, r) => q[1] - r[1]);
      for (const [x, y, t0, s] of H) {
        const u = seg(t, t0, t0 + 0.16), h = seg(t, t0 + 0.16, t0 + 0.36);
        if (u > 0 && u < 1) { const z = 98 * (1 - u); stain(p, x, y, 2 + 4 * u, INK, 0.3); p.line(x + z * 0.18, y - z - 16, x + z * 0.18, y - z - 5, C[3]); nugget(p, x + z * 0.18, y - z, s, C, t * 20 + s); }
        if (h > 0 && h < 1) { floorRing(p, x, y, 11 * ease.outCubic(h), C, 1 - h, K); hitStar(p, x, y - 2, 9, seg(h, 0, 0.45), C, 6); chips(p, x, y, h, 5, 13, C, s, 14, 1.9); }
      }
    } },
  // ---- storm
  "thunder-storm": { el: "storm", d: 1.9, size: [144, 164], origin: [72, 132], hit: 0.24, desc: "A black cloud gathers overhead and throws down four bolts, one after another.",
    paint(p, t, C, o) {
      const k = hold(t, 0, 0.16, 0.8, 0.97), B = [[-26, 4, 0.22], [24, -8, 0.36], [2, 9, 0.5], [-4, -4, 0.66]], fl = max(...B.map((b) => (t >= b[2] && t < b[2] + 0.05 ? 1 : 0)));
      stain(p, 0, 0, 46 * k, INK, 0.28);
      for (const [x, y, a] of B) { const u = seg(t, a, a + 0.09), v = seg(t, a, a + 0.28); if (u > 0 && u < 1) { const s = floor(t * 34); for (const w of [0, 1]) zap(p, x * 0.6, -92, x, y, C, s + w * 7, 13 - w * 6); zap(p, x * 0.8, -48, x + 16, -22, C, s + 3, 5); p.glowLine(x * 0.6, -90, x, y, 15, C[2], 0.5); hitStar(p, x, y - 2, 20, min(0.99, u), C); } if (v > 0 && v < 1) { floorRing(p, x, y, 19 * ease.outCubic(v), C, 1 - v, K); sparks(p, x, y - 3, v, 9, 22, C, o.seed + a * 9); } if (v >= 0.5) stain(p, x, y, 8 * (1 - seg(t, a + 0.2, a + 0.3)), INK, 0.4); }
      cloud(p, flames([[-34, -96, 11], [-20, -102, 14], [-2, -106, 17], [17, -102, 15], [33, -96, 11], [-10, -94, 12], [12, -93, 12], [44, -92, 6], [-45, -92, 6]].map(([x, y, r], i) => [x * (0.6 + 0.4 * k) + wave(t, 2, i / 9), y, r * k])), fl ? [C[1], C[1], C[2], C[3], C[4]] : ramp(["#1f2138", "#2c3150", "#40486c", "#5d6a90", "#8492b4"]), 1);
    } },
  "ball-lightning": { el: "storm", d: 0.8, size: [96, 72], origin: [52, 52], loop: true, desc: "A crackling sphere of lightning in flight to the right.",
    paint(p, t, C, o) {
      const y = -14 + wave(t) * 1.5, s = floor(t * 12) % 12;
      for (let i = 0; i < 7; i++) { const v = (t * 2 + i / 7) % 1, yy = y + (i % 3 - 1) * 5; p.line(-10 - 30 * v, yy, -15 - 30 * v, yy, C[v < 0.5 ? 3 : 1]); }
      p.glow(0, y, 28, C[2], 0.55 + 0.15 * wave(t, 3)); stain(p, 0, 0, 9, C[2], 0.35);
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + rand(s, i, o.seed) * 1.2, r = 14 + 6 * rand(i, s, o.seed + 1); zap(p, cos(a) * 7, y + sin(a) * 7, cos(a) * r, y + sin(a) * r, C, s * 5 + i, 3); }
      ball(p, 0, y, 9.5, 9.5, C, { bias: 0.1, mark: (nx, ny) => { const d = hypot(nx, ny), q = sin(Math.atan2(ny, nx) * 3 + d * 6 - t * TAU * 2); return d < 0.32 ? C[4] : q > 0.78 ? C[4] : d > 0.8 ? C[2] : 0; } });
    } },
  // ---- wind
  "tornado": { el: "wind", d: 1.2, size: [112, 124], origin: [56, 98], loop: true, desc: "A whirlwind, wide at the top, that carries leaves and dust round with it.",
    paint(p, t, C, o) {
      stain(p, 0, 0, 20, INK, 0.25); cloud(p, Array.from({ length: 10 }, (_, i) => { const a = (i / 10 + t) * TAU, q = 0.75 + 0.25 * wave(t, 2, i * 0.3); return [cos(a) * 17, sin(a) * 7 - 1, 5.5 * q]; }), CREAM, 0.9);
      const W = (v) => 5 + 25 * v ** 1.5, X = (v) => 6 * sin(v * 4.5 - t * TAU) * v, orbit = (front) => { for (let i = 0; i < 11; i++) { const v = 0.12 + 0.8 * rand(i, 1, o.seed), a = (t * (i % 2 ? 1 : 2) + i / 11) * TAU; if (sin(a) > 0 !== front) continue; const x = X(v) + cos(a) * (W(v) + 8), y = -78 * v + sin(a) * W(v) * 0.32; if (i % 3) leaf(p, x, y, t * 8 + i, LEAF, i % 4 === 0); else nugget(p, x, y, 2.2, EARTH, i); } };
      orbit(false);
      // see-through air, with loose bands of wind wound round it: each its own height, tilt, width and speed
      p.each(-42, -82, 42, 6, (x, y, sx, sy) => { const v = -(y - 3) / 84; if (v < 0 || v > 1) return; const q = (x - X(v)) / W(v), e = 1 + 0.08 * sin(y * 0.9 + t * TAU * 2); if (abs(q) < e) p.blendPx(sx, sy, q < -0.35 ? C[2] : C[1], (0.5 - 0.22 * v) * (abs(q) > 0.75 ? 1 : 0.75)); });
      for (let i = 0; i < 13; i++) {
        const v = 0.05 + i * 0.076, w = W(v) * (1.04 + 0.14 * rand(i, 2, o.seed)), y = -80 * v, a0 = (t * (i % 3 ? 2 : 1) + rand(i, 3, o.seed)) * TAU, len = 2.6 + 2.2 * rand(i, 4, o.seed), n = Math.ceil(w * len * 1.3);
        for (let j = 0; j < n; j++) { const u = j / n, a = a0 + u * len, s = sin(a), th = sin(PI * u) * (1.2 + v * 3); if (th < 0.4) continue; const px = X(v) + cos(a) * w, py = y + s * w * 0.3 + cos(a) * w * 0.12; if (s < 0) { p.px(px, py, C[1]); continue; } p.rect(px, py, 1, max(1, Math.round(th)), C[u > 0.55 ? 4 : 3]); if (th > 2) p.px(px, py + Math.round(th), C[2]); }
      }
      orbit(true);
    } },
  "wind-blade": { el: "wind", d: 0.6, size: [112, 72], origin: [66, 52], loop: true, desc: "A crescent of cutting air in flight to the right.",
    paint(p, t, C) {
      stain(p, 4, 0, 11, INK, 0.2);
      for (let i = 0; i < 9; i++) { const v = (t + i * 0.37) % 1, y = -29 + i * 3.6, l = 7 + 9 * sin(PI * v); p.line(-8 - 42 * v - l, y, -8 - 42 * v, y, C[v < 0.35 ? 4 : v < 0.7 ? 3 : 2]); }
      for (const [dx, r, w, tone] of [[-22, 13, 4, 1], [-12, 16, 6, 0], [0, 20, 9, 0]]) slash(p, dx - 6, -15 + wave(t, 1, dx) * 0.8, r, w, -1.45, 1.45, 1, 0, tone ? [C[0], C[1], C[1], C[2], C[3]] : C);
      p.glow(8, -15, 24, C[3], 0.35);
    } },
  // ---- water
  "tidal-wave": { el: "water", d: 1.7, size: [224, 104], origin: [122, 80], hit: 0.5, desc: "A wave rears up, curls over and rolls across to the right.",
    paint(p, t, C, o) {
      const k = hold(t, 0, 0.3, 0.7, 0.96), x = lerp(-54, 46, ease.inOutQuad(seg(t, 0.05, 0.9))), h = 50 * k; if (h < 2) return;
      stain(p, x - 16, 3, 50 * k, C[1], 0.45, 0.22);
      const B = [[x - 46 * k, 4], [x - 32, -h * 0.26], [x - 16, -h * 0.72], [x - 2, -h], [x + 12, -h * 0.98], [x + 21, -h * 0.76], [x + 23, -h * 0.52], [x + 15, -h * 0.66], [x + 7, -h * 0.6], [x + 5, -h * 0.32], [x + 12, -h * 0.08], [x + 24 * k, 4]];
      shape(p, soft(B, 2), (X, Y) => { const v = -Y / h, q = (X - x) / 34 + v * 0.4, s = sin(q * 7 - v * 5 - t * 22); return X > x + 4 - v * 3 && v < 0.62 ? (s > 0.4 ? C[2] : C[1]) : v > 0.88 ? C[4] : s > 0.86 ? C[4] : s > 0.2 ? C[3] : C[2]; }, C[0]);
      cloud(p, flames([[x + 21, -h * 0.55, 5], [x + 23, -h * 0.72, 5.5], [x + 14, -h * 0.94, 5], [x + 3, -h, 4], [x + 26, 1, 6], [x + 18, 2, 5], [x + 33, 3, 4]].map(([a, b, r], i) => [a + wave(t, 6, i / 7), b, r * k])), [C[1], C[2], C[3], C[4], WHITE], 1);
      for (let i = 0; i < 16; i++) { const v = (t * 3 + i / 16) % 1; drop(p, x + 18 + 26 * v + 5 * rand(i, 1, o.seed), -h * (0.6 + 0.4 * rand(i, 2, o.seed)) - 14 * v + 48 * v * v * k, 2.3 * (1 - v) * k, C); }
      for (let i = 0; i < 6; i++) p.line(x - 60 + i * 9, 5 + (i % 3), x - 54 + i * 9, 5 + (i % 3), C[3]);
    } },
  "water-geyser": { el: "water", d: 1.6, size: [120, 144], origin: [60, 112], hit: 0.24, desc: "The ground wells up and a jet of water shoots skyward, raining back down.",
    paint(p, t, C, o) {
      const k = hold(t, 0.18, 0.32, 0.6, 0.86), pool = hold(t, 0, 0.2, 0.78, 0.97);
      stain(p, 0, 0, 25 * pool, C[1], 0.7); for (let i = 0; i < 3; i++) { const u = (t * 3 + i / 3) % 1; floorRing(p, 0, 0, (5 + 24 * u) * pool, C, 0.7 * (1 - u) + 0.05, K); }
      if (t < 0.2) for (let i = 0; i < 6; i++) p.circle(cos(i * 2.4) * 10, sin(i * 2.4) * 4 - 2, 3 * abs(sin(t * 20 + i)), C[i % 2 ? 3 : 4]);
      const H = 80 * k; column(p, 0, 0, H, (v) => 9 - 3 * sin(PI * v) + wave(t, 7, v * 2) * 0.9, (q, v, Y) => { const s = noise2(q * 3, Y / 15 + t * 24, o.seed); return abs(q) > 0.84 ? 0 : s > 0.3 ? 4 : q < -0.25 || s > 0 ? 3 : q > 0.5 ? 1 : 2; }, C);
      if (k > 0.05) { cloud(p, flames([[0, -H, 10], [-9, -H + 3, 7.5], [9, -H + 3, 7.5], [-15, -H + 9, 5], [15, -H + 9, 5], [-4, -H - 6, 6], [5, -H - 5, 5]].map(([x, y, r], i) => [x + wave(t, 5, i / 7) * 1.5, y + wave(t, 6, i / 5) * 1.5, r * min(1, k * 1.1)])), C, 1); cloud(p, flames(Array.from({ length: 9 }, (_, i) => { const a = i * TAU / 9; return [cos(a) * 15, 1 + sin(a) * 6, 5 * k]; })), C, 1); }
      for (let i = 0; i < 22; i++) { const a = 0.28 + i * 0.018, v = seg(t, a, a + 0.28); if (v <= 0 || v >= 1) continue; const s = i % 2 ? 1 : -1; drop(p, s * (6 + (14 + 24 * rand(i, 1, o.seed)) * v), -78 - 16 * 4 * v * (1 - v) * rand(i, 2, o.seed) + 80 * v * v, 2.6 * (1 - v * 0.6), C); }
    } },
  "bubble-trap": { el: "water", d: 2.2, size: [96, 104], origin: [48, 78], hit: 0.18, desc: "A bubble closes round the target, lifts and wobbles, then pops into drops.",
    paint(p, t, C, o) {
      const g = ease.outBack(seg(t, 0.02, 0.18)), pop = seg(t, 0.8, 1), y = -18 - 5 * ease.inOutQuad(seg(t, 0.15, 0.4)), wob = wave(t, 5) * 1.2 * (1 - seg(t, 0.2, 0.7) * 0.6);
      if (t < 0.8) {
        const rx = 24 * g + wob, ry = 24 * g - wob; stain(p, 0, 1, 18 * g, INK, 0.25); if (rx < 3) return;
        p.each(-rx, y - ry, rx, y + ry, (X, Y, sx, sy) => { const nx = X / rx, ny = (Y - y) / ry, d = hypot(nx, ny); if (d >= 1) return; const a = Math.atan2(ny, nx);
          if (d > 1 - 1.3 / rx) p.put(sx, sy, C[1]); else if (d > 1 - 2.6 / rx) p.put(sx, sy, C[sin(a - 0.8) < -0.2 ? 4 : 3]); else if (d > 0.72 && d < 0.84 && a < -1.9 && a > -2.9) p.put(sx, sy, C[4]); else if (d > 0.76 && d < 0.84 && a > 0.4 && a < 1.2) p.put(sx, sy, C[3]); else p.blendPx(sx, sy, C[2], 0.12 + 0.3 * d ** 4); });
        for (let i = 0; i < 5; i++) { const v = (t * 3 + i / 5) % 1; p.ring((i - 2) * 6 + 2 * sin(v * 9 + i), y + 15 - 26 * v, 1.6, 1, C[4]); }
        return;
      }
      sparks(p, 0, y, seg(pop, 0, 0.6), 18, 36, C, o.seed, 1); floorRing(p, 0, 0, 30 * ease.outCubic(pop), C, 1 - pop, K);
      for (let i = 0; i < 14; i++) { const a = i * TAU / 14, v = pop; if (v < 1) drop(p, cos(a) * (22 + 14 * v), y + sin(a) * (22 + 8 * v) + 22 * v * v, 3 * (1 - v), C); }
    } },
  // ---- nature
  "vine-snare": { el: "nature", d: 2, size: [104, 96], origin: [52, 74], hit: 0.22, desc: "Thorned vines burst up round the target, coil shut and drag it down.",
    back(p, t, C, o) { vines(p, t, C, o, false); }, paint(p, t, C, o) { vines(p, t, C, o, true); chips(p, 0, 2, seg(t, 0.02, 0.3), 10, 30, EARTH, o.seed, 20, 2.6); } },
  "leaf-storm": { el: "nature", d: 1.7, size: [168, 128], origin: [84, 92], hit: 0.3, desc: "Leaves spin up round the caster and fly out in a cutting ring.",
    paint(p, t, C, o) {
      const g = ease.outCubic(seg(t, 0, 0.3)), out = ease.inQuad(seg(t, 0.45, 0.95)), gone = seg(t, 0.68, 0.97), turn = t * TAU * 1.6;
      stain(p, 0, 0, 34 * g * (1 - gone), C[0], 0.35);
      for (let r = 0; r < 5; r++) { const R = (17 + (r % 3) * 7) * g + 36 * out, a = turn * (1 + r * 0.1) + r * 1.9; if (gone < 0.9) slash(p, 0, 2 - r * 8, R, 9 * (1 - gone), a, a + 2.5, 1, 0, C, K); }
      const L = Array.from({ length: 44 }, (_, i) => { const a = i * 2.4 + turn * (1 + 0.3 * rand(i, 2, o.seed)), R = (11 + 25 * rand(i, 1, o.seed)) * g + 38 * out; return [cos(a) * R, sin(a) * R * K - 2 - 38 * rand(i, 3, o.seed), i, sin(a)]; }).sort((a, b) => a[3] - b[3]);
      for (const [x, y, i] of L) if (rand(i, 7, o.seed) > gone && t > rand(i, 8, o.seed) * 0.16) { leaf(p, x, y, t * 14 + i, i % 6 === 0 ? GOLD : i % 3 ? C : LEAF); if (i % 4 === 0) leaf(p, x + 2, y + 1, t * 14 + i + 1, C); }
      if (t > 0.42) floorRing(p, 0, 0, 14 + 54 * ease.outCubic(seg(t, 0.42, 0.9)), C, 1 - seg(t, 0.45, 0.9), K); p.glow(0, -14, 40, C[3], 0.25 * (1 - gone) * g);
    } },
  // ---- earth
  "earth-shield": { el: "earth", d: 2.4, size: [88, 80], origin: [44, 62], loop: true, desc: "Boulders circle the caster, passing behind and in front.",
    back(p, t, C, o) { floorRing(p, 0, 0, 25, C, 0.5, K); motes(p, (t * 2) % 1, 8, 22, 14, C, o.seed); orbitRocks(p, t, C, false); }, paint(p, t, C) { orbitRocks(p, t, C, true); } },
  // ---- holy
  "holy-beam": { el: "holy", d: 1.6, size: [120, 160], origin: [60, 130], hit: 0.26, desc: "A shaft of light comes down on the target and flares on the ground.",
    paint(p, t, C, o) {
      const pre = seg(t, 0, 0.22), k = hold(t, 0.22, 0.28, 0.6, 0.86), w = 15 * k + wave(t, 12) * 0.8 * k;
      stain(p, 0, 0, 30 * hold(t, 0, 0.2, 0.7, 0.95), C[2], 0.32); floorRing(p, 0, 0, 30 * hold(t, 0, 0.2, 0.7, 0.95), C, 0.9, K);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 2, r = 23 * hold(t, 0.02, 0.2, 0.7, 0.93); if (r > 4) glint(p, Math.round(cos(a) * r), Math.round(sin(a) * r * K), 1, C[3]); }
      if (t < 0.24) p.rect(0, -116, 1, 116 * pre, C[4]);
      if (w > 0.8) { column(p, 0, 0, 120, () => w * 1.45, (q, v, Y) => { const s = noise2(q * 4, Y / 40 + t * 9, o.seed); return abs(q) > 0.94 ? 2 : abs(q) > 0.7 ? (s > 0.1 ? 2 : -1) : abs(q) > 0.46 ? (s > 0 ? 3 : 2) : abs(q) > 0.3 ? 3 : 4; }, C); p.glowLine(0, -92, 0, 0, 28, C[2], 0.4 * k); }
      floorRing(p, 0, 0, 16 + 34 * ease.outCubic(seg(t, 0.26, 0.6)), C, (1 - seg(t, 0.28, 0.6)) * (t > 0.26), K);
      for (let i = 0; i < 16; i++) { const a = 0.26 + i * 0.03, v = seg(t, a, a + 0.24); if (v > 0 && v < 1) { const x = (rand(i, 1, o.seed) - 0.5) * 60, y = 6 - 70 * v - 10 * rand(i, 2, o.seed); if (i % 3) p.rect(Math.round(x), Math.round(y), 1, 3, C[4]); else glint(p, Math.round(x), Math.round(y), v < 0.6 ? 2 : 1, C[3]); } }
    } },
  "holy-swords": { el: "holy", d: 2, size: [136, 168], origin: [68, 136], hit: 0.2, desc: "Five swords of light drop round the target, stand in the ground and dissolve.",
    paint(p, t, C, o) {
      const S = [[0, -13, 0.26], [-34, -5, 0.05], [33, -3, 0.12], [-19, 11, 0.19], [20, 12, 0.33]];
      stain(p, 0, 0, 44 * hold(t, 0, 0.2, 0.75, 0.96), C[2], 0.24); if (t < 0.95) floorRing(p, 0, 0, 44 * hold(t, 0, 0.2, 0.75, 0.96), C, 0.6, K);
      for (const [x, y, a] of S) {
        const u = seg(t, a, a + 0.13), h = seg(t, a + 0.13, a + 0.38), end = seg(t, 0.72 + a * 0.3, 0.88 + a * 0.3); if (u <= 0) continue;
        if (u < 1) { const z = 74 * (1 - u * u); p.rect(x, y - z - 48, 1, 16, C[3]); stain(p, x, y, 3 + 4 * u, INK, 0.3); lightSword(p, x, y - z, 1, C); p.glowLine(x, y - z - 24, x, y - z, 8, C[2], 0.4); continue; }
        if (h < 1) { floorRing(p, x, y, 19 * ease.outCubic(h), C, 1 - h, K); hitStar(p, x, y - 2, 14, seg(h, 0, 0.5), C); chips(p, x, y, h, 5, 14, EARTH, a * 30, 14, 2); }
        if (end < 1) { lightSword(p, x, y + 4, 1 - end, C); p.ellipse(x, y + 4, 4 * (1 - end), 1.5, C[0]); p.glow(x, y - 12, 16, C[2], 0.3 * (1 - end)); }
        if (end > 0 && end < 1) for (let i = 0; i < 5; i++) p.px(x + (rand(i, a * 99, 2) - 0.5) * 12, y - 30 * rand(i, 3, 2) - 20 * end, C[4]);
      }
    } },
  // ---- dark
  "black-hole": { el: "dark", d: 2.2, size: [136, 120], origin: [68, 88], hit: 0.3, desc: "A hole opens in the air, drags everything round it in, then collapses.",
    paint(p, t, C, o) {
      const k = ease.outBack(seg(t, 0, 0.2)) * (1 - ease.inCubic(seg(t, 0.74, 0.84))), y = -26, R = 14 * k, end = seg(t, 0.82, 1);
      stain(p, 0, 0, 38 * k, INK, 0.35);
      if (k > 0.05) {
        for (let i = 0; i < 26; i++) { const v = (t * 3 + rand(i, 1, o.seed)) % 1, a = i * 2.4 + v * 2.6, d = lerp(52, 12, v * v) * min(1, k), a2 = a - 0.16; p.line(cos(a) * d, y + sin(a) * d * 0.62, cos(a2) * (d + 4), y + sin(a2) * (d + 4) * 0.62, C[v > 0.6 ? 4 : v > 0.3 ? 3 : 2]); if (i % 7 === 0) nugget(p, cos(a + 1) * d, y + sin(a + 1) * d * 0.62, 2.6 * (1 - v), EARTH, v * 9); }
        const disc = (front) => p.shade(-34, y - 14, 34, y + 14, (X, Y) => { const dy = Y - y; if (dy > 0 !== front) return 0; const d = hypot(X, dy * 2.9) / max(0.1, k); const far = 27 + 7 * sin(X * 0.4 + t * 40) * (d > 27 ? 1 : 0); if (d > far + 4 || d < 16) return 0; const s = sin(Math.atan2(dy * 2.9, X) * 2 + d * 0.5 - t * TAU * 4); return d < 18.5 ? C[4] : s > 0.3 ? C[3] : s > -0.45 ? C[2] : d > 27 ? 0 : C[1]; });
        disc(false); p.arc(0, y, R + 8, (v) => 6 * sin(PI * v), PI * 0.94, PI * 2.06, (u, v) => (sin(u * 16 + t * TAU * 4) > 0.5 ? C[4] : v > 0.5 ? C[3] : C[2])); p.circle(0, y, R + 2, C[3]); p.circle(0, y, R + 0.8, C[4]); p.circle(0, y, R, INK); disc(true); p.glow(0, y, 40 * k, C[2], 0.4);
      }
      if (end > 0) { hitStar(p, 0, y, 42, seg(end, 0, 0.5), C); p.ring(0, y, 6 + 44 * ease.outCubic(end), 3 * (1 - end), C[4]); sparks(p, 0, y, end, 16, 46, C, o.seed, 1); }
    } },
  "shadow-claws": { el: "dark", d: 0.95, size: [120, 104], origin: [52, 76], hit: 0.18, desc: "Three claws of shadow rake down across the target, then back.",
    paint(p, t, C, o) {
      for (const [a, s] of [[0.04, 1], [0.36, -1]]) for (let i = 0; i < 3; i++) {
        const u = ease.outQuart(seg(t, a + i * 0.02, a + 0.16 + i * 0.02)), g = ease.inQuad(seg(t, a + 0.16 + i * 0.03, a + 0.46 + i * 0.03)); if (u <= 0 || g >= 1) continue;
        const q = [C[0], INK, C[1], C[2], C[4]]; slash(p, -s * 14 + (i - 1) * 9, -26 + (i - 1) * -7 + 8, 34, 7.5 * (1 - g * 0.5), s > 0 ? -1.25 : PI + 1.25, s > 0 ? 1.15 : PI - 1.15, u, g, q);
      }
      for (const a of [0.12, 0.44]) { hitStar(p, 8, -18, 20, seg(t, a, a + 0.16), C, 6); sparks(p, 8, -18, seg(t, a, a + 0.4), 9, 34, C, o.seed + a * 10); }
      for (let i = 0; i < 9; i++) { const v = seg(t, 0.2 + i * 0.03, 0.7 + i * 0.03), x = 8 + (i - 4) * 7; if (v > 0 && v < 1) tube(p, [[x, -10 - (i % 4) * 7 - 16 * v], [x + 2 * sin(v * 9 + i), -17 - (i % 4) * 7 - 18 * v]], 1.7 * (1 - v), [C[0], INK, C[0], C[1], C[2]], { ink: 0 }); }
      p.glow(8, -18, 34, C[2], 0.4 * (1 - seg(t, 0.4, 0.85)));
    } },
  "soul-drain": { el: "dark", d: 1.9, size: [152, 96], origin: [34, 74], hit: 0.14, desc: "Wisps are torn out of a target on the right and flow back into the caster.",
    paint(p, t, C, o) {
      const X = 88; stain(p, X, 0, 20 * hold(t, 0, 0.12, 0.6, 0.85), C[1], 0.5); if (t < 0.7) floorRing(p, X, 0, 24 - 16 * ((t * 5) % 1), C, 0.7, K);
      for (let i = 0; i < 9; i++) {
        const a = 0.05 + i * 0.06, u = seg(t, a, a + 0.38); if (u <= 0 || u >= 1) continue;
        const at = (v) => { const e = ease.inOutQuad(max(0, v)), b = (i % 3 - 1) * 24 - 8; return [lerp(X, 0, e) + 3 * sin(v * 9 + i), -15 + b * sin(PI * e)]; };
        const T = Array.from({ length: 6 }, (_, j) => at(u - 0.14 + j * 0.028)), k = min(1, u * 6, (1 - u) * 8);
        tube(p, T, (v) => (0.5 + 3 * v) * k, C, { tone: 2, ink: C[0] }); const [x, y] = at(u); ball(p, x, y, 4.2 * k + 0.6, 4 * k + 0.6, C, { bias: 0.45, ink: C[1] }); if (k > 0.8) { p.rect(Math.round(x) - 2, Math.round(y) - 1, 1, 2, INK); p.rect(Math.round(x) + 1, Math.round(y) - 1, 1, 2, INK); } p.glow(x, y, 10, C[3], 0.4);
      }
      const h = hold(t, 0.4, 0.55, 0.85, 0.97); if (h > 0.02) { p.glow(0, -15, 28 * h, C[3], 0.45); floorRing(p, 0, 0, 17 * h, C, 0.8, K); motes(p, (t * 3) % 1, 9, 15, 34, C, o.seed, h); }
    } },
  // ---- arcane
  "arcane-barrage": { el: "arcane", d: 1.5, size: [176, 128], origin: [44, 98], hit: 0.42, desc: "Seven bolts fan out over the caster, curve and converge on a target to the right.",
    paint(p, t, C, o) {
      const X = 92, Y = -16;
      for (let i = 0; i < 7; i++) {
        const a = i * 0.045, u = seg(t, a, a + 0.42), h = seg(t, a + 0.42, a + 0.66), q = -2.6 + i * 0.5, cx = 14 + cos(q) * 74, cy = -22 + sin(q) * 74;
        const at = (v) => { const e = ease.inQuad(max(0, v)) * 0.6 + max(0, v) * 0.4, m = 1 - e; return [2 * m * e * cx + e * e * X, m * m * -20 + 2 * m * e * cy + e * e * Y]; };
        if (u > 0 && u < 1) { const T = Array.from({ length: 7 }, (_, j) => at(u - 0.2 + j * 0.033)); tube(p, T, (v) => 0.4 + 2.6 * v, C, { tone: 2, ink: 0 }); const [x, y] = at(u); ball(p, x, y, 3.6, 3.6, C, { bias: 0.6, ink: C[1] }); p.glow(x, y, 13, C[3], 0.5); }
        if (h > 0 && h < 1) { const x = X + (rand(i, 1, o.seed) - 0.5) * 18, y = Y + (rand(i, 2, o.seed) - 0.5) * 18; hitStar(p, x, y, 17, seg(h, 0, 0.6), C, 6); sparks(p, x, y, h, 7, 24, C, i + 2); }
      }
      const c = hold(t, 0, 0.1, 0.3, 0.45); if (c > 0.02) { floorRing(p, 0, 0, 18 * c, C, 0.9, K); p.glow(0, -18, 22, C[2], 0.4 * c); } floorRing(p, X, 0, 36 * ease.outCubic(seg(t, 0.5, 0.95)), C, (1 - seg(t, 0.5, 0.95)) * (t > 0.5), K);
    } },
  "time-stop": { el: "arcane", d: 2.4, size: [144, 104], origin: [72, 72], hit: 0.36, desc: "A clock face opens on the ground, its hands race, slam to twelve and everything holds.",
    back(p, t, C, o) {
      const k = hold(t, 0, 0.16, 0.82, 0.97), R = 50 * k, Y = 0; if (R < 3) return; const run = ease.inOutQuad(seg(t, 0.06, 0.36)), stop = t > 0.36;
      stain(p, 0, Y, R, C[0], 0.5); floorRing(p, 0, Y, R, C, 1, K); floorRing(p, 0, Y, R * 0.68, [C[1], C[1], C[1], C[2], C[2]], 0.5, K);
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12, r0 = R * (i % 3 ? 0.8 : 0.74), r1 = R * 0.9; p.beam(cos(a) * r0, Y + sin(a) * r0 * K, cos(a) * r1, Y + sin(a) * r1 * K, i % 3 ? 1 : 2.4, C[i % 3 ? 3 : 4]); }
      const hand = (a, l, w) => { const x = cos(a - PI / 2) * R * l, y = sin(a - PI / 2) * R * l * K; p.beam(0, Y + 1, x, Y + y + 1, w + 1, C[0]); p.beam(0, Y, x, Y + y, w, GOLD[3]); p.line(0, Y, x, Y + y, GOLD[4]); };
      hand(-run * TAU, 0.44, 2.4); hand(-run * TAU * 5, 0.66, 1.6); ball(p, 0, Y, 3 * k, 2.4 * k, GOLD);
      if (stop) floorRing(p, 0, Y, 10 + 54 * ease.outCubic(seg(t, 0.36, 0.6)), C, 1 - seg(t, 0.36, 0.6), K); motes(p, stop ? 0.62 : (t * 4) % 1, 14, 46 * k, 34, C, o.seed, k);
    },
    paint(p, t, C, o) { const k = hold(t, 0.36, 0.42, 0.8, 0.95); for (let i = 0; i < 7 && k > 0.05; i++) { const a = i * 2.4, x = Math.round(cos(a) * (18 + 20 * rand(i, 1, o.seed))), y = Math.round(-10 - 38 * rand(i, 2, o.seed)); glint(p, x, y, k > 0.6 ? 2 : 1, C[3]); } hitStar(p, 0, -20, 26, seg(t, 0.36, 0.46), C); } },
  // ---- blades and bodies
  "arrow-rain": { el: "blade", d: 1.9, size: [176, 168], origin: [76, 136], hit: 0.2, desc: "A volley comes down over a circle of ground; the arrows stand in it, then go.",
    paint(p, t, C, o) {
      const k = hold(t, 0, 0.1, 0.55, 0.75); if (k > 0.05) floorRing(p, 0, 0, 46 * k, C, 0.5, K);
      const A = Array.from({ length: 15 }, (_, i) => { const q = i * 2.4, r = 42 * Math.sqrt((i + 0.5) / 15); return [cos(q) * r, sin(q) * r * K, 0.02 + rand(i, 1, o.seed) * 0.42, i]; }).sort((a, b) => a[1] - b[1]);
      for (const [x, y, a, i] of A) {
        const u = seg(t, a, a + 0.13), h = seg(t, a + 0.13, a + 0.3), end = seg(t, 0.76 + (i % 5) * 0.03, 0.86 + (i % 5) * 0.03); if (u <= 0 || end >= 1) continue; const H = 1.92;
        if (u < 1) { const z = 88 * (1 - u); arrow(p, x + z * 0.36, y - z, H, 13); p.line(x + z * 0.36 + 5, y - z - 14, x + z * 0.36 + 10, y - z - 27, C[3]); stain(p, x, y, 3, INK, 0.3); }
        else { const s = h < 1 ? sin(h * 30) * 0.12 * (1 - h) : 0; arrow(p, x, y - 1, H + s, 15 * (1 - end), false); p.px(x, y, INK); p.px(x - 1, y, INK); if (h < 1) { floorRing(p, x, y, 8 * h, CREAM, 1 - h, K); chips(p, x, y, h, 3, 9, EARTH, i, 10, 1.7); } }
      }
    } },
  "dash-strike": { el: "blade", d: 0.9, size: [184, 80], origin: [30, 58], hit: 0.34, desc: "A streak to the right, a held breath, then the cut opens along the whole path.",
    paint(p, t, C, o) {
      const go = ease.outQuart(seg(t, 0, 0.22)), g = ease.inQuad(seg(t, 0.14, 0.42)), k = seg(t, 0.34, 0.86);
      for (let i = 0; i < 9; i++) { const y = -28 + i * 3.3, x1 = 134 * go * (0.82 + 0.18 * rand(i, 1, o.seed)), x0 = x1 * g * 1.01 + 18 * rand(i, 2, o.seed); if (x1 - x0 > 3) { p.line(x0, y, x1, y, C[i % 3 === 1 ? 4 : i % 3 ? 3 : 2]); if (i % 3 === 1) p.line(x0 + 12, y + 1, x1, y + 1, C[3]); } }
      dust(p, 4, 0, seg(t, 0, 0.5), 15, CREAM, 7, 4); dust(p, 132, 0, seg(t, 0.16, 0.6), 13, CREAM, 6, 3.4);
      cut(p, 70, -15, -0.035, 138, 6, k, C); for (const [i, x] of [34, 72, 108].entries()) { cut(p, x, -15, i % 2 ? 0.95 : -0.95, 38, 3, seg(t, 0.4 + i * 0.05, 0.75 + i * 0.05), C); sparks(p, x, -15, seg(t, 0.4 + i * 0.05, 0.85 + i * 0.05), 8, 24, C, i + o.seed); }
    } },
  "blade-flurry": { el: "blade", d: 1.2, size: [120, 104], origin: [60, 76], hit: 0.1, desc: "Nine fast cuts from every side, then one heavy one.",
    paint(p, t, C, o) {
      for (let i = 0; i < 9; i++) { const a = 0.03 + i * 0.06, ang = i * 2.0 + rand(i, 1, o.seed) * 0.8, x = (rand(i, 2, o.seed) - 0.5) * 22, y = -18 + (rand(i, 3, o.seed) - 0.5) * 20; cut(p, x, y, ang, 40 + 14 * rand(i, 4, o.seed), 2.6, seg(t, a, a + 0.18), C); sparks(p, x, y, seg(t, a + 0.02, a + 0.2), 5, 22, C, i + 4); }
      cut(p, 0, -18, -0.62, 98, 8, seg(t, 0.62, 0.94), C); hitStar(p, 0, -18, 34, seg(t, 0.64, 0.8), C); sparks(p, 0, -18, seg(t, 0.64, 0.97), 16, 46, C, o.seed); floorRing(p, 0, 0, 42 * ease.outCubic(seg(t, 0.64, 0.95)), C, (1 - seg(t, 0.64, 0.95)) * (t > 0.64), K);
    } },
  "shuriken-throw": { el: "blade", d: 0.95, size: [172, 102], origin: [24, 66], hit: 0.5, desc: "Three throwing stars fan out to the right and bite where they land.",
    paint(p, t, C, o) {
      for (let i = 0; i < 3; i++) {
        const a = i * 0.06, u = seg(t, a, a + 0.48), h = seg(t, a + 0.48, a + 0.8), X = 118, Y = -16 + (i - 1) * 24, e = ease.outQuad(u), x = 8 + (X - 8) * e, y = lerp(-16, Y, e); if (u <= 0) continue;
        if (u < 1) {
          const dy = (Y + 16) / 110; stain(p, x, 2 + (i - 1) * 8 * e, 5, INK, 0.25); p.line(x - 34 * min(1, u * 4), y - 34 * dy * min(1, u * 4), x - 7, y - 7 * dy, C[3]); p.line(x - 24 * min(1, u * 4), y - 24 * dy + 2, x - 7, y - 7 * dy + 2, C[2]);
          const pts = Array.from({ length: 8 }, (_, j) => { const q = t * 40 + j * TAU / 8, r = j % 2 ? 2.8 : 8.5; return [x + cos(q) * r, y + sin(q) * r * 0.86]; }); shape(p, pts, (A, B) => (A + B < x + y - 1 ? STEEL[4] : A + B < x + y + 3 ? STEEL[3] : STEEL[2]), STEEL[0]); p.rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2, INK);
        } else if (h < 1) { hitStar(p, X, Y, 15, seg(h, 0, 0.5), C, 6); sparks(p, X, Y, h, 9, 26, C, i + o.seed); }
      }
    } },
  "war-cry": { el: "blood", d: 1.5, size: [144, 112], origin: [72, 82], hit: 0.14, desc: "A shout goes out in rings, dust lifts off the ground and strength rises.",
    back(p, t, C, o) { stain(p, 0, 0, 26 * hold(t, 0.05, 0.2, 0.7, 0.95), C[1], 0.45); for (let i = 0; i < 3; i++) { const u = seg(t, 0.06 + i * 0.14, 0.46 + i * 0.14); if (u > 0 && u < 1) floorRing(p, 0, 0, 10 + 54 * ease.outCubic(u), C, 1 - u, K); } dust(p, 0, 0, seg(t, 0.08, 0.7), 42, CREAM, 12, 4.4); },
    paint(p, t, C, o) {
      for (let i = 0; i < 3; i++) { const u = seg(t, 0.05 + i * 0.13, 0.4 + i * 0.13); if (u <= 0 || u >= 1) continue; for (const s of [0, PI]) slash(p, 0, -22, 12 + 40 * ease.outCubic(u), 4.5 * (1 - u), s - 0.62, s + 0.62, 1, 0, C); }
      const k = hold(t, 0.2, 0.36, 0.75, 0.96); motes(p, (t * 3) % 1, 14, 22, 40, C, o.seed, 1.6 * k); for (let i = 0; i < 3; i++) { const v = seg(t, 0.3 + i * 0.13, 0.68 + i * 0.13); if (v > 0 && v < 1) chevron(p, (i - 1) * 15, -16 - 34 * v, round3(4 * sin(PI * v)), C); } p.glow(0, -16, 34, C[2], 0.4 * k);
    } },
};
const round3 = (v) => max(1, Math.round(v));

function vines(p, t, C, o, front) {
  const k = hold(t, 0.02, 0.26, 0.76, 0.96), tight = ease.inOutQuad(seg(t, 0.24, 0.4)) * (1 + 0.06 * wave(t, 8)); if (k < 0.03) return;
  if (!front) stain(p, 0, 1, 25 * k, C[0], 0.45);
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6 + 0.35, near = sin(a) > 0; if (near !== front) continue;
    const x = cos(a) * 23, y = sin(a) * 23 * K, h = (32 + 10 * rand(i, 1, o.seed)) * k, s = x > 0 ? -1 : 1, in_ = (4 + 19 * tight) * s;
    const T = soft([[x, y + 2], [x - s * 6, y - h * 0.35], [x - s * 2 + in_ * 0.3, y - h * 0.75], [x + in_, y - h * (0.92 - 0.2 * tight)], [x + in_ * 1.25, y - h * (0.7 - 0.25 * tight)]], 1, false), n = T.length;
    tube(p, T, (v) => (3.2 - 2.4 * v) * min(1, k * 1.3), C, { tone: 2 });
    for (let j = 1; j < n - 1; j += 2) { const [X, Y] = T[j], q = j % 4 === 1 ? 1 : -1; if (j % 4 === 1) leaf(p, X + q * 4, Y - 1, i + j, C); else { p.px(X + q * 3, Y, C[4]); p.px(X + q * 4, Y - 1, C[4]); } }
    if (i % 2 === 0) { const [X, Y] = T[n - 1]; ball(p, X, Y, 2.6 * k, 2.4 * k, FIRE, { tone: 1 }); p.px(X, Y, WHITE); }
  }
  if (front) floorRing(p, 0, 0, 34 * ease.outCubic(seg(t, 0, 0.3)), C, 1 - seg(t, 0, 0.3), K);
}
function orbitRocks(p, t, C, front) {
  for (let i = 0; i < 5; i++) {
    const a = (t + i / 5) * TAU; if (sin(a) > 0 !== front) continue; const x = cos(a) * 27, z = -17 + wave(t, 2, i / 5) * 2.5, y = sin(a) * 27 * K, s = 5.4 + (i % 2) * 1.4;
    stain(p, x, y, s, INK, 0.3); nugget(p, x, y + z, s, C, i * 1.3 + wave(t, 1, i / 5) * 0.4); p.px(x - 2, y + z - s * 0.5, C[4]); p.glow(x, y + z, 9, C[4], 0.16);
    for (let j = 1; j < 4; j++) { const b = a - 0.2 - j * 0.13; p.px(cos(b) * 27, sin(b) * 27 * K + z + (j % 2), C[j > 2 ? 2 : 3]); }
  }
}

// ---- skills that were already here under these names, redrawn on the same ground plane
export const REDRAWN = {
  "fire-arrow-impact": { el: "fire", d: 1.2, size: [112, 104], origin: [56, 76], hit: 0.02, desc: "A fire arrow strikes: a flash, a small burst and flames that burn down where it stuck.", options: { reach: 26 },
    paint(p, t, C, o) {
      const R = o.reach, f = seg(t, 0, 0.45), b = min(1, f * 8 + 0.3) * (1 - f * f), k = 1 - seg(t, 0.55, 0.96); stain(p, 0, 0, R * 0.8 * k, INK, 0.4); floorRing(p, 0, 0, R * 1.3 * ease.outCubic(seg(t, 0, 0.4)), C, 1 - seg(t, 0, 0.4), K);
      for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + 0.4, r = R * 0.62; const s = (8 + 5 * rand(i, 1, o.seed)) * min(1, t * 7) * k; if (s > 1.2) flameLick(p, cos(a) * r, sin(a) * r * K, s, wave(t, 5, i / 7) * 3); }
      for (const [tone, s] of [[-1, 1], [0, 0.74], [1, 0.44]]) cloud(p, flames(Array.from({ length: 6 }, (_, i) => { const a = i * TAU / 6; return [cos(a) * R * 0.4 * b * s, -11 + sin(a) * R * 0.3 * b * s - 12 * f, R * 0.36 * b * s]; })), C, 1, { tone });
      hitStar(p, 0, -12, R * 1.25, seg(t, 0, 0.2) || 0.01, C); sparks(p, 0, -12, seg(t, 0, 0.55), 12, R * 1.5, C, o.seed); if (t > 0.2 && k > 0.1) arrow(p, 0, -1, 0.75, 14 * k, false);
    } },
  "ice-arrow-impact": { el: "ice", d: 1.2, size: [112, 96], origin: [56, 70], hit: 0.02, desc: "An ice arrow strikes: a star of frost, crystals round the point and flying chips.",
    paint(p, t, C, o) {
      const k = ease.outBack(seg(t, 0.02, 0.16)) * (1 - ease.inQuad(seg(t, 0.62, 0.94))); stain(p, 0, 0, 25 * hold(t, 0, 0.14, 0.7, 0.97), C[3], 0.42);
      for (let i = 0; i < 6 && k > 0.05; i++) { const a = i * TAU / 6 + 0.3, r = 24 * min(1, k); p.line(0, 0, cos(a) * r, sin(a) * r * K, C[4]); for (const s of [-0.5, 0.5]) p.line(cos(a) * r * 0.6, sin(a) * r * 0.6 * K, cos(a) * r * 0.6 + cos(a + s) * 6, sin(a) * r * 0.6 * K + sin(a + s) * 3, C[3]); }
      const S = Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8 + 0.2, r = 9 + 3 * (i % 2); return [cos(a) * r, sin(a) * r * K, 13 + 10 * rand(i, 1, o.seed), cos(a) * 0.55]; }).sort((a, b) => a[1] - b[1]); for (const [x, y, h, l] of S) spike(p, x, y, h * k, 2.8, l, C);
      hitStar(p, 0, -9, 30, seg(t, 0, 0.18) || 0.01, C); sparks(p, 0, -10, seg(t, 0, 0.5), 10, 32, C, o.seed); chips(p, 0, 0, seg(t, 0, 0.62), 9, 34, C, o.seed, 26, 2.6); p.glow(0, -8, 28, C[3], 0.4 * (1 - seg(t, 0, 0.5)));
    } },
  "shield-break": { el: "storm", d: 1.3, size: [120, 112], origin: [60, 80], hit: 0.2, desc: "A raised magic shield cracks across, flashes and flies apart in shards.",
    paint(p, t, C, o) {
      const Y = -20, jolt = t < 0.2 ? Math.round(sin(t * 160) * 1.4 * seg(t, 0.04, 0.12)) : 0, S = [[-17, -20], [0, -25], [17, -20], [17, 0], [10, 13], [0, 21], [-10, 13], [-17, 0]], u = seg(t, 0.2, 0.92);
      const face = (x, y) => { const e = max(abs(x) / 17, y > 0 ? (abs(x) + y * 0.72) / 18 : 0, -y / 23); return e > 0.86 ? C[x + y < -6 ? 4 : 3] : e > 0.74 ? C[1] : x < -1 ? C[y < -6 ? 3 : 2] : x < 1 ? C[4] : C[y < -8 ? 2 : 1]; };
      if (t < 0.2) {
        const g = ease.outBack(seg(t, 0, 0.05)) * 0.3 + 0.7, w = t > 0.16; shape(p, S.map(([x, y]) => [x * g + jolt, Y + y * g]), (X, Z) => (w ? WHITE : face((X - jolt) / g, (Z - Y) / g)), C[0]); p.glow(0, Y, 34, C[2], 0.4);
        const c = seg(t, 0.05, 0.17); for (const L of [[[2, -4], [9, -12], [8, -19], [13, -24]], [[2, -4], [-6, -9], [-10, -5], [-17, -9]], [[2, -4], [4, 5], [-2, 10], [-1, 19]], [[4, 5], [11, 6], [16, 2]]]) { const n = Math.ceil(c * (L.length - 1)); p.polyline(L.slice(0, n + 1).map(([x, y]) => [x + jolt, y + Y]), w ? C[1] : WHITE); }
        return;
      }
      hitStar(p, 2, Y - 4, 40, seg(u, 0, 0.2), C); p.ring(0, Y, 10 + 38 * ease.outCubic(seg(u, 0, 0.45)), 2.4 * (1 - seg(u, 0, 0.45)), C[4]); floorRing(p, 0, 0, 42 * ease.outCubic(seg(u, 0, 0.6)), C, (1 - seg(u, 0, 0.6)), K);
      if (u < 1) for (let i = 0; i < 14; i++) { const [ax, ay] = S[i % 8], [bx, by] = S[(i + 1) % 8], q = i < 8 ? 1 : 0.5, cx = (ax + bx) / 2 * 0.68 * q, cy = (ay + by) / 2 * 0.68 * q, d = 1 + (1.6 + rand(i, 1, o.seed)) * ease.outCubic(u), x = cx * d, y = Math.min(4 + cy * 0.2, Y + cy * d - 16 * u + 58 * u * u), a = i + u * (6 + 5 * rand(i, 2, o.seed)), s = (5.4 + 3 * rand(i, 3, o.seed)) * (1 - u * u);
        if (s > 1) shape(p, [[x + cos(a) * s, y + sin(a) * s], [x + cos(a + 2.2) * s * 0.7, y + sin(a + 2.2) * s * 0.7], [x + cos(a + 3.9) * s * 0.85, y + sin(a + 3.9) * s * 0.85]], C[i % 3 + 2], C[0]); }
      sparks(p, 0, Y, seg(u, 0, 0.5), 14, 46, C, o.seed);
    } },
  "shockwave": { el: "earth", d: 1.4, size: [176, 112], origin: [88, 76], hit: 0.06, desc: "The ground jumps in a ring that runs outward, throwing up slabs, stones and dust.",
    paint(p, t, C, o) {
      const u = ease.outQuad(seg(t, 0, 0.62)), R = 8 + 62 * u, k = 1 - seg(t, 0.4, 0.66), end = 1 - seg(t, 0.6, 0.96); stain(p, 0, 0, min(R, 30) * end, INK, 0.3);
      for (let i = 0; i < 11 && end > 0.03; i++) { const a = i * TAU / 11 + 0.2, r = min(R, 36 + 26 * rand(i, 1, o.seed)) * end; p.polyline([[cos(a) * 5, sin(a) * 2], [cos(a + 0.18) * r * 0.55, sin(a + 0.18) * r * 0.55 * K], [cos(a) * r, sin(a) * r * K]], C[0]); }
      dust(p, 0, 0, seg(t, 0.04, 0.9), 66, CREAM, 17, 6);
      // torn slabs of turf and rock, no two alike, tipping outward as the ring passes under them
      const S = Array.from({ length: 24 }, (_, i) => { const a = (i + 0.7 * rand(i, 3, o.seed)) * TAU / 24; return [cos(a), sin(a), i]; }).sort((a, b) => a[1] - b[1]);
      if (k > 0.05) for (const [ca, sa, i] of S) {
        const q = rand(i, 4, o.seed), D = R * (0.86 + 0.2 * rand(i, 5, o.seed)), x = ca * D, y = sa * D * K, g = min(1, t * 12) * k, h = (4 + 13 * q * q) * g, w = (3 + 5 * rand(i, 6, o.seed)) * min(1, k * 1.6), l = ca * (4 + 7 * u) * g;
        shape(p, [[x - w, y + 2], [x - w * 0.8 + l, y - h * 0.8], [x + w * (q - 0.5) + l, y - h - 2 * g], [x + w * 0.8 + l, y - h * 0.62], [x + w, y + 2]], (X, Y) => (Y < y - h * 0.6 ? (i % 3 ? C[4] : LEAF[3]) : X < x + l * 0.5 ? C[3] : C[i % 2 ? 2 : 1]), C[0]);
      }
      chips(p, 0, 0, seg(t, 0.02, 0.75), 14, 64, C, o.seed, 34, 3.2); hitStar(p, 0, -3, 32, seg(t, 0, 0.16) || 0.01, C);
    } },
  "poison-cloud": { el: "poison", d: 3, size: [144, 110], origin: [72, 78], loop: true, desc: "A bank of poison gas that churns over a circle of ground, bubbles rising through it.", options: { spread: 1 },
    back(p, t, C, o) { const s = o.spread; stain(p, 0, 0, 43 * s, C[1], 0.45); poison(p, t, C, o, false); }, paint(p, t, C, o) {
      poison(p, t, C, o, true); for (let i = 0; i < 9; i++) { const v = (t * 2 + i / 9) % 1, x = cos(i * 2.4) * 36 * o.spread * rand(i, 1, o.seed) + 2 * sin(v * 9 + i), y = sin(i * 2.4) * 13 - 8 - 34 * v, r = 1 + 2.4 * sin(PI * v); if (v < 0.88) { p.ring(x, y, r, 1, C[4]); p.px(x - 1, y - 1, WHITE); } else for (let j = 0; j < 4; j++) p.px(x + cos(j * PI / 2) * 4, y + sin(j * PI / 2) * 4, C[4]); } p.glow(0, -10, 42 * o.spread, C[3], 0.2); } },
  "speed-aura": { el: "wind", d: 1, size: [96, 72], origin: [56, 58], loop: true, desc: "Wind wraps a quick runner: streaks behind, bands round the body and kicked up dust. Faces right.",
    back(p, t, C) { wrap(p, t, C, false); for (let i = 0; i < 9; i++) { const v = (t * 2 + i * 0.37) % 1, y = -31 + i * 3.6, l = 5 + 11 * sin(PI * v); p.line(-9 - 28 * v - l * 0.6, y, -9 - 28 * v + l * 0.4, y, C[v < 0.4 ? 4 : v < 0.75 ? 3 : 2]); if (i % 3 === 1) p.line(-9 - 28 * v - l * 0.3, y + 1, -9 - 28 * v + l * 0.4, y + 1, C[2]); } cloud(p, Array.from({ length: 6 }, (_, i) => { const v = (t * 2 + i / 6) % 1; return [-5 - 24 * v, -1 - 7 * v * (i % 2), 4.2 * sin(PI * min(1, v + 0.12))]; }), CREAM, 0.85); },
    paint(p, t, C) { wrap(p, t, C, true); } },
};
function wrap(p, t, C, front) {
  for (let r = 0; r < 3; r++) { const a = (t * (r === 1 ? 2 : 1) + r / 3) * TAU, y = -6 - r * 10, R = 15 - r; for (let i = 0; i < 26; i++) { const q = a + i * 0.09, s = sin(q); if (s > 0 !== front) continue; const x = cos(q) * R, Y = y + s * R * 0.34; p.px(x, Y, C[i > 18 ? 4 : i > 8 ? 3 : 2]); if (i > 9) p.px(x, Y + 1, C[2]); } }
}
function poison(p, t, C, o, front) {
  // one body of gas: puffs added up into a field, cut off where it thins, with an acid light along its upper edge
  const s = o.spread, L = Array.from({ length: 20 }, (_, i) => { const a = i * 2.4, r = 38 * s * Math.sqrt((i + 0.5) / 20), g = sin(a) * r * K; return [cos(a) * r + 5 * wave(t, 1, i * 0.37), g - 5 - 4 * wave(t, 1, i * 0.61) - (i % 4 === 0 ? 11 : 0), (12 + 6 * rand(i, 2, o.seed)) * (1 + 0.16 * wave(t, 2, i * 0.23)), g]; }).filter((q) => (q[3] >= 0) === front);
  const field = (x, y) => { let d = 0; for (const [a, b, r] of L) { const q = 1 - ((x - a) ** 2 + ((y - b) * 1.25) ** 2) / (r * r); if (q > 0) d += q * q; } return d; };
  p.each(-56 * s, -36, 56 * s, 28, (x, y, sx, sy) => {
    const d = field(x, y); if (d < 0.12) return; const up = d - field(x + 1.5, y - 3), curl = sin(x * 0.16 + sin(y * 0.2 + t * TAU) * 1.6 + d * 2.4);
    p.blendPx(sx, sy, d < 0.24 && up > 0.03 ? C[4] : up > 0.4 ? C[3] : curl > 0.86 ? C[3] : up < -0.3 || curl < -0.6 ? C[1] : C[2], d < 0.24 ? 0.6 : 0.74);
  });
}

/** The module of one skill: { meta, draw, drawBack }. */
export const skillEffect = (id) => effectOf(SKILLS[id] ?? REDRAWN[id], id.replaceAll("-", " "));
export function effectOf(S, name, tags = []) {
  const fx = asset({ name, desc: S.desc, tags: ["combat", "skill", S.el, S.loop ? "loop" : "one-shot", ...tags], size: S.size, origin: S.origin,
    duration: S.d, fps: 30, loop: !!S.loop, bg: "field", palette: S.pal ?? ELEMENTS[S.el], options: S.options ?? {} }, (p, t, C, o) => { if (S.loop || t < 1) S.paint(p, S.loop ? t % 1 : t, C, o); });
  const hit = +((S.hit ?? 0) * S.d).toFixed(3), meta = S.loop ? fx.meta : { ...fx.meta, events: { contact: hit, damage: hit, completion: S.d } };
  if (!S.back) return { meta, draw: fx.draw };
  const behind = asset({ palette: S.pal ?? ELEMENTS[S.el], duration: S.d }, (p, t, C, o) => { if (S.loop || t < 1) S.back(p, S.loop ? t % 1 : t, C, o); });
  return { meta, draw: fx.draw, drawBack: behind.draw };
}
