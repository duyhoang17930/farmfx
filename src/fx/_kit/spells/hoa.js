// Hỏa, fire. Hỏa Tư burns orange, Liệt Quyền crimson, Thiên Diễm Táng Lễ from hell-red to white gold.
import { explode } from "../blasts.js";
import { limb, mass, placer, sculpt } from "./sculpt.js";
import { abs, burning, chips, cos, cracks, dust, EARTH, ease, flameLick, flames, floor, floorRing, gather, hitStar, hold, hoop, INK, K, lerp, max, min, noise2, PI, pulse, pyre, ramp, rand, round, seg, shape, shift, sin, soft, stain } from "./kit.js";

const CRIMSON = ["#4a1228", "#a01c34", "#ec4038", "#ff9040", "#ffe890"], SOLAR = ["#5c1a2c", "#c03a30", "#f88030", "#ffc84c", "#fffbd0"], ROCK = ramp(["#241a24", "#463038", "#6c4844", "#946450", "#c08c64"]);
/** An explosion of fire at (x, y), with a ring running out along the ground. */
const burst = (p, x, y, u, r, C, o, more = {}) => { if (u <= 0 || u >= 1) return; floorRing(p, x, y, r * 1.5 * ease.outCubic(seg(u, 0, 0.5)), C, 1 - seg(u, 0.05, 0.55), K); shift(p, x, y, (q) => explode(q, u, r, C, o.seed, { jets: r > 36 ? 7 : 5, ...more })); };
const FIST = ramp(["#2c0f1c", "#641a2a", "#a82c2c", "#e4602f", "#ffb858"]);
/** A clenched fist of molten rock seen from the side, knuckles to the right: dark crust, bright seams, wrapped in fire. */
const fist = (p, x, y, s, C, t, rush = 0) => {
  const M = placer(x, y, s).all, T = [], S = FIST, L = 1 + 0.5 * rush;
  flames(p, [[-12, 0, 86, 17, 0], [-12, -10, 62, 10, 0.3], [-12, 10, 58, 10, 0.6], [2, -17, 40, 7, 0.8], [0, 16, 34, 7, 0.1], [12, -15, 26, 5, 0.45], [10, 15, 22, 5, 0.7]].map(([a, b, l, w, o]) => [x + a * s, y + b * s, l * s * L * (0.9 + 0.14 * pulse(t, 7, o)), w * s, o, -PI / 2 + (1 - rush) * (b < 0 ? 0.3 : -0.1)]), C, t * 9);
  T.push(limb(M([[-34, 2], [-6, 0]]), (u) => (7 + 5 * u) * s, S, { tone: 1 }), mass(soft(M([[-13, -11], [-4, -17], [8, -17.4], [15, -14], [17, -4], [16, 10], [6, 16.5], [-9, 13], [-15, 2]]), 1), S, { w: 8 * s, tone: 1 }));
  for (let i = 3; i >= 0; i--) { const q = abs(i - 1.2); T.push(limb(M([[5 - q, -12 + i * 7.6], [17 - q * 1.5, -11.4 + i * 7.4]]), 4.7 * s, S, { tone: 1 }), limb(M([[19 - q * 1.5, -10.6 + i * 7.4], [12.5, -8 + i * 7]]), 3.7 * s, S, { tone: 2 })); }
  T.push(limb(soft(M([[-8, 10], [1, 8.4], [10, 4], [16, 5.6]]), 1, false), (u) => (5.4 - 1.1 * u) * s, S, { tone: 2 }));
  const seam = (P, w = 0.9) => T.push(limb(M(P), w * s, C, { tone: 4, edge: 0, tex: (n, d) => (floor(d / 5 + t * 14) % 4 ? 4 : 3) })); seam([[-31, -2], [-24, 1], [-19, -3], [-13, 0], [-9, -6], [-3, -5]]); seam([[-13, 0], [-10, 5], [-13, 9]]); seam([[-9, -6], [-7, -12]]); for (let i = 0; i < 3; i++) seam([[6, -8.2 + i * 7.4], [15.6 - abs(i - 0.7), -7.8 + i * 7.3]], 0.8);
  sculpt(p, T, S[0]); p.glow(x, y, 48 * s, C[3], 0.45);
};
const HORN = ramp(["#1c121a", "#40282e", "#7a5044", "#b88a60", "#f4d090"]);
/** The mouth of the fissure over its length v 0..1: [x, y of the middle, half width]. */
const rift = (v) => { const i = v * 15, n = floor(i), u = i - n, j = (k) => lerp(rand(n, k, 7), rand(n + 1, k, 7), u) - 0.5; return [2 + 172 * v, 5 * sin(v * 7 + 0.6) + 9 * j(2), (2.4 + 6 * sin(PI * min(1, v * 0.86 + 0.1)) ** 0.7) * (1 + 0.7 * j(4))]; };
export const HOA = {
  "blazing-fist": { pal: CRIMSON, d: 1.7, size: [392, 184], origin: [144, 136], hit: 0.46, aim: "aimed", desc: "Fire winds in and sets into a giant molten fist; it draws back, punches across through rings of heat, and blows a pillar of flame out of what it hits.",
    paint(p, t, C, o) {
      const f = ease.outBack(seg(t, 0.06, 0.2)), pull = ease.inOutQuad(seg(t, 0.18, 0.31)), u = ease.inCubic(seg(t, 0.33, 0.46)), h = seg(t, 0.46, 1), D = 156, at = (q) => lerp(lerp(8, -14, pull), D - 20, q), x = at(u), y = -30;
      // fire winds in along two arms until the fist is there
      if (t < 0.22) for (let i = 0; i < 18; i++) { const v = seg(t, 0.006 * i, 0.09 + 0.006 * i), a = i * 2.4 + v * 3.4, d = 58 * (1 - v) ** 1.2; if (v > 0 && v < 1) flames(p, [[8 + cos(a) * d, y + sin(a) * d * 0.8, 17 * sin(PI * v), 3.4 * sin(PI * v), i / 7, a + PI]], C, t * 9); }
      // what it leaves behind: a burning track and rings of hot air
      const gone = seg(t, 0.62, 0.9); if (u > 0) { for (let i = 0; i < 13; i++) { const X = 4 + i * 11, k = seg(x, X - 6, X + 26) * (1 - seg(gone, i * 0.03, 0.6 + i * 0.03)); if (k > 0.1) flameLick(p, X, 3 + 3 * sin(i * 2.3), (9 + 6 * rand(i, 2, 3)) * k * (0.9 + 0.2 * pulse(t, 8, i * 0.37)), 3 * pulse(t, 6, i * 0.3) - 2, C, C); } }
      const rings = [[24, 0.4], [66, 0.43], [106, 0.448]].map(([X, a], i) => [X, seg(t, a, a + 0.17), i]).filter((q) => q[1] > 0 && q[1] < 1), ringAt = (front) => { for (const [X, v] of rings) { const e = ease.outCubic(v); hoop(p, X - 8 * e, y, 5 + 8 * e, 14 + 22 * e, 6 * (1 - v), C, front); } };
      ringAt(false);
      if (h < 0.05) { const k = f * (1 + 0.06 * pull) * (1 - 0.6 * seg(h, 0, 0.05)); if (k > 0.1) { stain(p, x, 3, 30 * k, INK, 0.36); fist(p, x + (pull > 0.9 && !u ? round(pulse(t, 60)) : 0), y, 1.2 * k, C, t, min(1, max(0, x + 14) / 60)); } if (pull > 0 && u <= 0) gather(p, x + 8, y, 0.99 * seg(t, 0.18, 0.33) || 0.01, 12, 46, C); }
      ringAt(true);
      if (h > 0) shift(p, D, 0, (q) => {
        const e = seg(h, 0.66, 0.97); stain(q, 0, 1, 34 * (1 - e), INK, 0.5); cracks(q, 0, 1, 56 * ease.outCubic(seg(h, 0, 0.1)) * (1 - e), 11, C[h < 0.3 ? 3 : 1], 2); dust(q, 0, 2, seg(h, 0.03, 0.7), 58, undefined, 11, 5);
        const k = hold(h, 0.04, 0.16, 0.3, 0.56); if (k > 0.05) pyre(q, t, 2, -4, 22 * (0.5 + 0.5 * k), 104 * k, C, 1, 2); burst(q, 0, 0, seg(h, 0, 0.92) || 0.004, 46, C, o, { lean: 0.35, jets: 8 });
        const v = seg(h, 0, 0.2); if (v < 1) { const g = ease.outCubic(v); hoop(q, 4, y, 6 + 10 * g, 16 + 36 * g, 8 * (1 - v), C, false); hoop(q, 4, y, 6 + 10 * g, 16 + 36 * g, 8 * (1 - v), C, true); } chips(q, 0, 0, seg(h, 0, 0.7), 13, 62, ROCK, 3, 60, 4);
      });
    } },
  "fire-fissure": { pal: CRIMSON, d: 2, size: [256, 160], origin: [32, 126], hit: 0.2, aim: "aimed", desc: "A blow on the ground tears it open to the right; a wall of fire stands up out of the rift behind the split and blows out at its end.",
    paint(p, t, C, o) {
      const g = ease.outQuad(seg(t, 0.05, 0.4)), shut = ease.inQuad(seg(t, 0.78, 0.98)), wide = (v) => ease.outBack(seg(g, v * 0.94, v * 0.94 + 0.14)) * (1 - shut), at = (v) => { const [x, y, w] = rift(v); return [x, y, w * wide(v)]; }, slab = (v, i, side) => { const [x, y, w] = at(v), k = min(1, wide(v)), q = rand(i, side + 3, 5), W = (side ? 3 + 5 * q : 5 + 5 * q) * k, H = (side ? 2 + 4 * rand(i, 11, 5) : 3 + 6 * rand(i, 5, 5)) * k; if (k < 0.15 || w < 1) return; const Y = side ? y + w * 0.8 : y - w * 0.8, d = (q - 0.5) * 6;
        shape(p, side ? [[x - W, Y + 1], [x - W * 0.5 + d, Y - H * 0.8], [x + W * 0.6 + d, Y - H], [x + W, Y + 1], [x + W * 0.5, Y + 4], [x - W * 0.6, Y + 4]] : [[x - W, Y + 1], [x - W * 0.7 + d, Y - H * 0.9], [x + W * 0.3 + d, Y - H * 1.5], [x + W, Y]], (X, Z) => (Z < Y - H * 0.55 ? EARTH[4] : side && Z > Y ? EARTH[1] : X < x + d * 0.5 ? EARTH[3] : EARTH[2]), EARTH[0]); };
      floorRing(p, 4, 0, 34 * ease.outCubic(seg(t, 0.01, 0.2)), C, 1 - seg(t, 0.03, 0.22), K); if (t < 0.12) hitStar(p, 4, -4, 34, seg(t, 0, 0.12) || 0.01, C); chips(p, 4, 0, seg(t, 0.01, 0.3), 9, 26, EARTH, 2, 26, 3);
      // side cracks, then the far lip, then the rift: its far wall, and the melt below it
      for (let i = 0; i < 11; i++) { const v = 0.06 + i * 0.085, [x, y, w] = at(v), s = i % 2 ? 1 : -1, l = (9 + 9 * rand(i, 6, 3)) * min(1, wide(v)); if (l < 2) continue; p.polyline([[x, y + s * w * 0.8], [x + l * 0.4, y + s * (w + l * 0.3)], [x + l * 0.6, y + s * (w + l * 0.34)], [x + l, y + s * (w + l * 0.62)]], EARTH[0]); }
      for (let i = 0; i < 12; i++) slab(0.03 + i * 0.083, i, 0);
      for (let X = 2; X < 175; X++) { const v = (X - 2) / 172, [, y, w0] = at(v), w = w0 * (0.86 + 0.28 * rand(floor(X / 3), 9, 4)); if (w < 0.6) continue; for (let Y = floor(y - w); Y <= y + w; Y++) { const d = (Y + 0.5 - y) / w, n = noise2(X / 6 - t * 5, Y / 3.4, 3); p.px(X, Y, d < -0.78 || d > 0.86 ? INK : d < -0.3 ? (floor(X / 4) % 3 ? ROCK[1] : ROCK[2]) : d < -0.14 ? C[1] : n > 0.34 ? C[4] : n > -0.2 ? C[3] : C[2]); } }
      // one wall of fire rooted in the melt, tallest where the split has just passed
      const F = []; for (let i = 0; i < 17; i++) { const v = 0.03 + i * 0.058, [x, y, w] = at(v), late = seg(t, 0.5 + 0.2 * v, 0.74 + 0.18 * v), k = seg(g, v, v + 0.1) * (1 - ease.inQuad(late)); if (k < 0.05 || w < 1) continue; const peak = 46 * max(0, 1 - ((g - v - 0.08) / 0.2) ** 2) * (t < 0.42 ? 1 : 0), H = (24 + 22 * rand(i, 5, o.seed) + 7 * pulse(t, 7, i * 0.31) + peak) * k; F.push([x, y - w * 0.5, H, (5.4 + 3.6 * rand(i, 7, 2)) * (0.6 + 0.4 * k), i * 0.29, 0.12 * pulse(t, 3, i * 0.2)]); const q = (t * 4.5 + i * 0.37) % 1, z = sin(PI * q) * k; F.push([x + 4 * sin(q * 5 + i), y - H * (0.6 + 0.55 * q), 10 * z, 2.7 * z, i / 5]); }
      if (F.length) flames(p, F, C, t * 7); for (let v = 0.1; v < 1; v += 0.2) p.glow(at(v)[0], -14, 34, C[3], 0.42 * min(1, wide(v)) * (1 - seg(t, 0.55, 0.85)));
      for (let i = 0; i < 12; i++) if (rand(i, 8, 6) > 0.35) slab(0.07 + i * 0.081 + 0.03 * rand(i, 9, 2), i, 1);
      for (let i = 0; i < 6; i++) { const v = 0.1 + i * 0.16, [x, y] = rift(v), a = 0.06 + 0.32 * v; shift(p, x, y, (q) => chips(q, 0, 0, seg(t, a, a + 0.3), 4, 17, i % 2 ? ROCK : EARTH, i + 2, 34, 3)); }
      const h = seg(t, 0.38, 0.86); if (h > 0) burst(p, 172, 2, h, 31, C, o, { jets: 6 }); for (let i = 0; i < 16; i++) { const v = seg(t, 0.16 + i * 0.034, 0.42 + i * 0.034); if (v > 0 && v < 1) p.rect(round(10 + 160 * rand(i, 1, 3) + 5 * sin(v * 8 + i)), round(-24 - 66 * v), v < 0.4 ? 2 : 1, 1, C[v < 0.5 ? 4 : 2]); }
    } },
};
