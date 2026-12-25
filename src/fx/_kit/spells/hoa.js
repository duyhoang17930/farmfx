// Hỏa, fire. Hỏa Tư burns orange, Liệt Quyền crimson, Thiên Diễm Táng Lễ from hell-red to white gold.
import { skyRift, surge } from "./forces.js";
import { RITES, SOOT } from "./rites.js";
import { embers, explode } from "../blasts.js";

import { lotus } from "./spirits.js";
import { aglow, limb, mass, placer, sculpt } from "./sculpt.js";
import { abs, burning, chips, comet, cos, cracks, EARTH, ease, lick as flameLick, flames, floor, floorRing, gather, hitStar, hold, hoop, INK, K, lerp, max, min, noise2, petal, PI, pulse, pyre, ramp, rand, round, seg, shape, shift, sigil, sin, soft, sparks, stain, TAU, gas } from "./kit.js";

const CRIMSON = ["#4a1228", "#a01c34", "#ec4038", "#ff9040", "#ffe890"], SOLAR = ["#5c1a2c", "#c03a30", "#f88030", "#ffc84c", "#fffbd0"], ROCK = ramp(["#241a24", "#463038", "#6c4844", "#946450", "#c08c64"]);
/** An explosion of fire at (x, y), with a ring running out along the ground. */
const burst = (p, x, y, u, r, C, o, more = {}) => { if (u <= 0 || u >= 1) return; shift(p, x, y, (q) => explode(q, u, r, C, o.seed, { jets: r > 36 ? 7 : 5, ...more })); };
const FIST = ramp(["#1e0a14", "#48121e", "#801e22", "#bc3a22", "#f07c30"]);
/** A clenched fist of molten rock seen from the side, knuckles to the right: dark crust, bright seams, wrapped in fire. */
const fist = (p, x, y, s, C, t, rush = 0) => {
  const M = placer(x, y, s).all, T = [], S = FIST, L = 1 + 0.5 * rush;
  flames(p, [[-12, 0, 86, 17, 0], [-12, -10, 62, 10, 0.3], [-12, 10, 58, 10, 0.6], [2, -17, 40, 7, 0.8], [0, 16, 34, 7, 0.1], [12, -15, 26, 5, 0.45], [10, 15, 22, 5, 0.7]].map(([a, b, l, w, o]) => [x + a * s, y + b * s, l * s * L * (0.9 + 0.14 * pulse(t, 7, o)), w * s, o, -PI / 2 + (1 - rush) * (b < 0 ? 0.3 : -0.1)]), C, t * 9);
  T.push(limb(M([[-34, 2], [-6, 0]]), (u) => (7 + 5 * u) * s, S, { tone: 1 }), mass(soft(M([[-13, -11], [-4, -17], [8, -17.4], [15, -14], [17, -4], [16, 10], [6, 16.5], [-9, 13], [-15, 2]]), 1), S, { w: 8 * s, tone: 1 }));
  for (let i = 3; i >= 0; i--) { const q = abs(i - 1.2); T.push(limb(M([[5 - q, -12 + i * 7.6], [17 - q * 1.5, -11.4 + i * 7.4]]), 4.7 * s, S, { tone: 1 }), limb(M([[19 - q * 1.5, -10.6 + i * 7.4], [12.5, -8 + i * 7]]), 3.7 * s, S, { tone: 2 })); }
  T.push(limb(soft(M([[-8, 10], [1, 8.4], [10, 4], [16, 5.6]]), 1, false), (u) => (5.4 - 1.1 * u) * s, S, { tone: 2 }));
  const seam = (P, w = 0.9) => T.push(limb(M(P), w * s, C, { tone: 4, edge: 0, tex: (n, d) => (floor(d / 5 + t * 14) % 4 ? 4 : 3) })); seam([[-31, -2], [-24, 1], [-19, -3], [-13, 0], [-9, -6], [-3, -5]]); seam([[-13, 0], [-10, 5], [-13, 9]]); seam([[-9, -6], [-7, -12]]); for (let i = 0; i < 3; i++) seam([[6, -8.2 + i * 7.4], [15.6 - abs(i - 0.7), -7.8 + i * 7.3]], 0.8);
  aglow({ C, ph: t * 7, amp: 1.2, up: 3, vein: 0.07 }, () => sculpt(p, T, S[0])); p.glow(x, y, 48 * s, C[3], 0.45);
};
/** The mouth of the fissure over its length v 0..1: [x, y of the middle, half width]. */
const rift = (v) => { const i = v * 15, n = floor(i), u = i - n, j = (k) => lerp(rand(n, k, 7), rand(n + 1, k, 7), u) - 0.5; return [2 + 172 * v, 5 * sin(v * 7 + 0.6) + 9 * j(2), (2.4 + 6 * sin(PI * min(1, v * 0.86 + 0.1)) ** 0.7) * (1 + 0.7 * j(4))]; };
export const HOA = {
  "searing-flame": { d: 1.8, size: [424, 288], origin: [112, 224], hit: 0.4, aim: "aimed", desc: "Fire is thrown down at the caster's feet and gets up as a wave; it rolls right, growing, breaks over the target and burns there.",
    paint(p, t, C, o) {
      const X = 186, u = seg(t, 0.03, 0.4), e = ease.inOutQuad(u), x = lerp(4, X + 14, e), g = ease.outCubic(seg(t, 0.02, 0.16)) * (1 - seg(t, 0.4, 0.48)), H = (34 + 62 * e) * g;
      if (t < 0.5) { stain(p, x - 30, 2, 60 * g, C[0], 0.5, 0.24); const lane = (near) => flames(p, Array.from({ length: 16 }, (_, i) => { const X0 = -4 + i * 12, k = seg(x, X0 + 10, X0 + 40) * (1 - 0.75 * seg(x, X0 + 60, X0 + 190)) * (1 - seg(t, 0.4, 0.5)); return i % 2 === near ? [X0, near ? 14 : -12, (30 + 12 * rand(i, 1, 4)) * k, 8 * k, i * 0.31, -0.35] : [0, 0, 0, 0]; }), C, t * 9); lane(0); if (H > 3) { p.glow(x, -H * 0.4, 90, C[2], 0.6 * g); gas(p, surge(x, H, 74 * (0.4 + 0.6 * e), t), C, { ph: t * 11, cell: 12, amp: 9, full: 2.8 }); flames(p, Array.from({ length: 7 }, (_, i) => [x - 6 - i * 9, -H * (0.9 - i * 0.1), (34 - 2 * i) * g, 7 * g, i * 0.27, -0.9]), C, t * 10); embers(p, (t * 6) % 1, 14, 70, C, floor(t * 6), x, -H * 0.7); } lane(1); }
      const h = seg(t, 0.4, 1), k = hold(t, 0.38, 0.48, 0.66, 0.97); if (h > 0) shift(p, X, 0, (q) => { stain(q, 0, 1, 56 * k, C[0], 0.5); cracks(q, 0, 0, 60 * k, 9, C[2], 5);
        pyre(q, t, 0, 0, 38, 128 * (1 + 0.25 * (1 - seg(h, 0.1, 0.4))), C, k); flames(q, Array.from({ length: 11 }, (_, i) => { const a = PI * i / 10; return [cos(a) * 48 * k, sin(a) * 48 * K * k, (34 + 20 * rand(i, 2, 4) + 8 * pulse(t, 6, i * 0.37)) * k, 9 * k, i * 0.31, 0.34 * cos(a)]; }), C, t * 8);
        embers(q, h * 1.1, 46, 100, C, o.seed); q.glow(0, -46, 92, C[2], 0.5 * k); hitStar(q, 0, -26, 78, seg(h, 0, 0.18), C, 10); });
    } },
  "bone-burner": RITES["bone-burner"],
  "flame-burst": RITES["flame-burst"],
  "blazing-fist": { pal: CRIMSON, d: 1.7, size: [476, 228], origin: [198, 166], hit: 0.46, aim: "aimed", desc: "Fire winds in and sets into a giant molten fist; it draws back, punches across through rings of heat, and blows a pillar of flame out of what it hits.",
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
        const e = seg(h, 0.66, 0.97); stain(q, 0, 1, 34 * (1 - e), INK, 0.5); cracks(q, 0, 1, 56 * ease.outCubic(seg(h, 0, 0.1)) * (1 - e), 11, C[h < 0.3 ? 3 : 1], 2); chips(q, 0, 0, seg(h, 0, 0.7), 13, 62, ROCK, 3, 60, 4);
        const k = hold(h, 0.04, 0.16, 0.3, 0.56); if (k > 0.05) pyre(q, t, 2, -4, 22 * (0.5 + 0.5 * k), 104 * k, C, 1, 2); burst(q, 0, 0, seg(h, 0, 0.92) || 0.004, 58, C, o, { lean: 0.35, jets: 8 });
      });
    } },
  "fire-fissure": { pal: CRIMSON, d: 2, size: [328, 256], origin: [52, 198], hit: 0.2, aim: "aimed", desc: "A blow on the ground tears it open to the right; a wall of fire stands up out of the rift behind the split and blows out at its end.",
    paint(p, t, C, o) {
      const g = ease.outQuad(seg(t, 0.05, 0.4)), shut = ease.inQuad(seg(t, 0.78, 0.98)), wide = (v) => ease.outBack(seg(g, v * 0.94, v * 0.94 + 0.14)) * (1 - shut), at = (v) => { const [x, y, w] = rift(v); return [x, y, w * wide(v)]; }, slab = (v, i, side) => { const [x, y, w] = at(v), k = min(1, wide(v)), q = rand(i, side + 3, 5), W = (side ? 3 + 5 * q : 5 + 5 * q) * k, H = (side ? 2 + 4 * rand(i, 11, 5) : 3 + 6 * rand(i, 5, 5)) * k; if (k < 0.15 || w < 1) return; const Y = side ? y + w * 0.8 : y - w * 0.8, d = (q - 0.5) * 6;
        shape(p, side ? [[x - W, Y + 1], [x - W * 0.5 + d, Y - H * 0.8], [x + W * 0.6 + d, Y - H], [x + W, Y + 1], [x + W * 0.5, Y + 4], [x - W * 0.6, Y + 4]] : [[x - W, Y + 1], [x - W * 0.7 + d, Y - H * 0.9], [x + W * 0.3 + d, Y - H * 1.5], [x + W, Y]], (X, Z) => (Z < Y - H * 0.55 ? EARTH[4] : side && Z > Y ? EARTH[1] : X < x + d * 0.5 ? EARTH[3] : EARTH[2]), EARTH[0]); };
      floorRing(p, 4, 0, 34 * ease.outCubic(seg(t, 0.01, 0.2)), C, 1 - seg(t, 0.03, 0.22), K); if (t < 0.12) hitStar(p, 4, -4, 34, seg(t, 0, 0.12) || 0.01, C); chips(p, 4, 0, seg(t, 0.01, 0.3), 9, 26, EARTH, 2, 26, 3);
      // side cracks, then the far lip, then the rift: its far wall, and the melt below it
      for (let i = 0; i < 11; i++) { const v = 0.06 + i * 0.085, [x, y, w] = at(v), s = i % 2 ? 1 : -1, l = (9 + 9 * rand(i, 6, 3)) * min(1, wide(v)); if (l < 2) continue; p.polyline([[x, y + s * w * 0.8], [x + l * 0.4, y + s * (w + l * 0.3)], [x + l * 0.6, y + s * (w + l * 0.34)], [x + l, y + s * (w + l * 0.62)]], EARTH[0]); }
      for (let i = 0; i < 12; i++) slab(0.03 + i * 0.083, i, 0);
      for (let X = 2; X < 175; X++) { const v = (X - 2) / 172, [, y, w0] = at(v), w = w0 * (0.86 + 0.28 * rand(floor(X / 3), 9, 4)); if (w < 0.6) continue; for (let Y = floor(y - w); Y <= y + w; Y++) { const d = (Y + 0.5 - y) / w, n = noise2(X / 6 - t * 5, Y / 3.4, 3); p.px(X, Y, d < -0.78 || d > 0.86 ? INK : d < -0.3 ? (floor(X / 4) % 3 ? ROCK[1] : ROCK[2]) : d < -0.14 ? C[1] : n > 0.34 ? C[4] : n > -0.2 ? C[3] : C[2]); } }
      // one wall of fire rooted in the melt, tallest where the split has just passed
      const F = []; for (let i = 0; i < 17; i++) { const v = 0.03 + i * 0.058, [x, y, w] = at(v), late = seg(t, 0.5 + 0.2 * v, 0.74 + 0.18 * v), k = seg(g, v, v + 0.1) * (1 - ease.inQuad(late)); if (k < 0.05 || w < 1) continue; const peak = 66 * max(0, 1 - ((g - v - 0.08) / 0.2) ** 2) * (t < 0.42 ? 1 : 0), H = (38 + 36 * rand(i, 5, o.seed) + 10 * pulse(t, 7, i * 0.31) + peak) * k; F.push([x, y - w * 0.5, H, (7.4 + 5 * rand(i, 7, 2)) * (0.6 + 0.4 * k), i * 0.29, 0.12 * pulse(t, 3, i * 0.2)]); const q = (t * 4.5 + i * 0.37) % 1, z = sin(PI * q) * k; F.push([x + 4 * sin(q * 5 + i), y - H * (0.6 + 0.55 * q), 10 * z, 2.7 * z, i / 5]); }
      if (F.length) flames(p, F, C, t * 7); for (let v = 0.1; v < 1; v += 0.2) p.glow(at(v)[0], -14, 34, C[3], 0.42 * min(1, wide(v)) * (1 - seg(t, 0.55, 0.85)));
      for (let i = 0; i < 12; i++) if (rand(i, 8, 6) > 0.35) slab(0.07 + i * 0.081 + 0.03 * rand(i, 9, 2), i, 1);
      for (let i = 0; i < 6; i++) { const v = 0.1 + i * 0.16, [x, y] = rift(v), a = 0.06 + 0.32 * v; shift(p, x, y, (q) => chips(q, 0, 0, seg(t, a, a + 0.3), 4, 17, i % 2 ? ROCK : EARTH, i + 2, 34, 3)); }
      const h = seg(t, 0.38, 0.86); if (h > 0) burst(p, 172, 2, h, 46, C, o, { jets: 6 }); for (let i = 0; i < 16; i++) { const v = seg(t, 0.16 + i * 0.034, 0.42 + i * 0.034); if (v > 0 && v < 1) p.rect(round(10 + 160 * rand(i, 1, 3) + 5 * sin(v * 8 + i)), round(-24 - 66 * v), v < 0.4 ? 2 : 1, 1, C[v < 0.5 ? 4 : 2]); }
    } },
  "nine-palace-fire": { pal: CRIMSON, d: 2.6, size: [272, 320], origin: [136, 239], hit: 0.52, aim: "area", desc: "Nine squares of the magic square light up in its order on the ground, then all erupt, and their fires wind together into one great column.",
    paint(p, t, C, o) {
      const ord = [4, 9, 2, 3, 5, 7, 8, 1, 6], at = (i) => [((i % 3) - 1) * 62, (floor(i / 3) - 1) * 31], hit = seg(t, 0.52, 1), q = 1 - seg(t, 0.82, 0.98);
      for (let i = 0; i < 9; i++) { const [x, y] = at(i), a = (ord[i] - 1) * 0.044, k = seg(t, a, a + 0.06) * q; if (k <= 0) continue; const S = [[x - 27 * k, y], [x, y - 13.5 * k], [x + 27 * k, y], [x, y + 13.5 * k]]; p.each(x - 28, y - 15, x + 28, y + 15, (X, Y, sx, sy) => { const d = abs(X - x) / 27 + abs(Y - y) / 13.5; if (d < k) p.blendPx(sx, sy, d < 0.45 ? C[2] : C[1], (t < a + 0.12 ? 5 : 3) / 6); }); p.polyline([...S, S[0]], C[t < a + 0.12 ? 4 : 3]); if (hit <= 0) { flameLick(p, x, y + 1, 11 + 3 * pulse(t, 9, i / 3), pulse(t, 7, i * 0.2) * 2, C, C); } }
      const dragon = () => { const u = ease.outCubic(seg(hit, 0.06, 0.4)), g = 1 - ease.inQuad(seg(hit, 0.6, 0.92)); if (u < 0.05 || g < 0.05) return; const L = []; for (let i = 0; i < 9; i++) if (i !== 4) { const [x, y] = at(i); for (let j = 0; j < 16; j++) { const v = j / 15; if (v > u * 1.4) continue; const a = v * 2.6, q = 1 - v; L.push([(x * cos(a) - y / K * sin(a)) * q, (x * sin(a) + y / K * cos(a)) * q * K - 86 * v ** 1.6, (7 - 2 * v) * g, 1.1 - 0.3 * v]); } } for (let s = 0; s < 3; s++) for (let j = 0; j < 40; j++) { const v = j / 39, a = (s / 3 + v * 1.6 - t * 6) * TAU, r = (15 + 26 * v ** 1.5) * g; L.push([cos(a) * r, -10 - 170 * u * v + sin(a) * r * 0.36, (16 - 7 * v) * g, 1.3 - 0.65 * v]); } gas(p, L, C, { ph: t * 10, cell: 10, amp: 8 }); p.glow(0, -80, 110, C[2], 0.6 * g); embers(p, (t * 4) % 1, 18, 90, C, floor(t * 4), 0, -120); };
      if (hit > 0) for (const i of [0, 1, 2, 3, 5, 4, 6, 7, 8]) { const [x, y] = at(i), a = 0.02 * ((i * 5) % 9), k = hold(hit, a, a + 0.12, 0.5, 0.86); if (i === 6) dragon(); if (k < 0.04) continue; pyre(p, t, x, y, i === 4 ? 22 : 15, i === 4 ? 62 : 54, C, k, i); p.glow(x, y - 12, 30, C[3], 0.3 * k); }
      if (hit > 0) {  sparks(p, 0, -20, seg(hit, 0.02, 0.8), 26, 118, C, o.seed); }
    } },
  "flame-rain": { pal: SOLAR, d: 2.4, size: [368, 352], origin: [205, 295], hit: 0.14, aim: "area", desc: "The sky splits along a seam of fire, and fire falls out of it over the whole field like rain, splashing where it lands.",
    paint(p, t, C, o) {
      const g = hold(t, 0, 0.1, 0.8, 0.95);
      const N = 42, L = []; for (let i = 0; i < N; i++) L.push([(rand(i, 1, o.seed) - 0.5) * 200, (rand(i, 2, o.seed) - 0.5) * 70, 0.06 + (i / N) * 0.62 + 0.02 * rand(i, 3, 1), i]); L.sort((a, b) => a[1] - b[1]);
      for (const [x, y, a, i] of L) { const u = seg(t, a, a + 0.12), v = seg(t, a + 0.12, a + 0.32); if (u > 0 && u < 1) { const X = lerp(x * 1.15 + 34, x, u), Y = lerp(-190, y, u * (0.6 + 0.4 * u)), s = i % 4 ? 1.1 : 1.8; stain(p, x, y, 6 * u * s, INK, 0.33); comet(p, X, Y, 4.2 * s, 27 * s * min(1, u * 5), Math.atan2(y + 160, x - (x * 1.15 + 34)), C, t * 12 + i * 0.3); }
        else if (v > 0 && v < 1) { stain(p, x, y, 8 * (1 - v * v), INK, 0.5);  const s = (i % 4 ? 11 : 17) * sin(PI * min(1, v * 0.8 + 0.2)); i % 4 ? flames(p, [[x, y, s * 1.25, s * 0.34, i / 7, 0], [x - s * 0.36, y, s * 0.7, s * 0.24, i / 3, 0], [x + s * 0.36, y, s * 0.74, s * 0.24, i / 5, 0]], C, t * 10) : pyre(p, t, x, y, s * 0.6, s * 1.6, C, 1, i); if (v < 0.3) hitStar(p, x, y - 2, i % 4 ? 12 : 22, v / 0.3, C, 7); sparks(p, x, y - 2, v, 5, 13, C, i, 0.7); } }
      skyRift(p, 0, -196, 138, 15, C, SOOT, t, g, 0.9 + 0.12 * pulse(t, 9)); for (let i = 0; i < 9; i++) { const v = (t * 3 + i / 9) % 1; flames(p, [[(i - 4) * 27 + 9 * sin(i * 3), -190, 34 * sin(PI * v) * g, 6 * g, i * 0.3, PI + 0.2 * sin(i)]], C, t * 9); }
    } },
  "hellfire-meteor": { pal: CRIMSON, ...RITES["hellfire-meteor"] },
  "thousand-petal-blaze": { pal: ["#4c1030", "#b82028", "#f8601c", "#ffb828", "#fff8b8"], d: 2.4, size: [336, 312], origin: [168, 224], hit: 0.42, aim: "area", desc: "A lotus of fire opens petal by petal, blazes, and scatters a thousand burning petals.",
    paint(p, t, C, o) {
      const g = ease.outCubic(seg(t, 0.02, 0.42)), q = 1 - ease.inQuad(seg(t, 0.46, 0.62)); stain(p, 0, 2, 84 * hold(t, 0, 0.3, 0.6, 0.95), C[0], 0.34); sigil(p, 0, 0, 92 * g, C, t, seg(t, 0, 0.25) * (1 - seg(t, 0.6, 0.8)), 8, 3);
      if (q > 0.03) lotus(p, 0, -6, 1.24 * (0.55 + 0.45 * g) * min(1, t * 16) * (0.4 + 0.6 * q), g, C, t * 3, { k: q });
      // the heart goes up: a tall fire inside a ring of flame, and the petals ride out on it
      const k = hold(t, 0.42, 0.5, 0.66, 0.94); if (k > 0.03) { flames(p, Array.from({ length: 13 }, (_, i) => { const a = PI + PI * i / 12; return [cos(a) * 66 * k, sin(a) * 66 * K * k, (44 + 22 * rand(i, 2, 4) + 8 * pulse(t, 10, i * 0.37)) * k, 10 * k, i * 0.31, 0.3 * cos(a)]; }), C, t * 12); pyre(p, t, 0, 0, 42, 136 * (1 + 0.3 * (1 - seg(t, 0.46, 0.6))), C, k); flames(p, Array.from({ length: 13 }, (_, i) => { const a = PI * i / 12; return [cos(a) * 66 * k, sin(a) * 66 * K * k, (30 + 18 * rand(i, 5, 4) + 8 * pulse(t, 10, i * 0.29)) * k, 10 * k, i * 0.27, 0.34 * cos(a)]; }), C, t * 12); p.glow(0, -50, 110, C[2], 0.45 * k); hitStar(p, 0, -30, 100, seg(t, 0.42, 0.52), C, 12); }
      const N = 96; for (let i = 0; i < N; i++) { const a0 = 0.4 + 0.22 * rand(i, 1, o.seed), v = seg(t, a0, a0 + 0.36); if (v <= 0 || v >= 1) continue; const a = i * 2.4 + v * 1.6, r = (34 + 116 * rand(i, 2, o.seed)) * ease.outCubic(v), x = cos(a) * r, y = sin(a) * r * 0.55 - 24 - 88 * rand(i, 3, 2) * sin(PI * v) + 14 * v * v; petal(p, x, y, a + v * 9, (i % 3 ? 10 : 16) * (1 - v * v * 0.8), (i % 3 ? 3 : 4.6) * abs(cos(v * 11 + i)) + 0.5, C, 3); }  sparks(p, 0, -18, seg(t, 0.42, 0.8), 20, 90, C, 3, 0.7);
    } },
};
