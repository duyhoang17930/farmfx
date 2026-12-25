// Hỏa, fire. Hỏa Tư burns orange, Liệt Quyền crimson, Thiên Diễm Táng Lễ from hell-red to white gold.
import { embers, explode } from "../blasts.js";
import { beast } from "./creatures.js";
import { claws, direSkull } from "./haunts.js";
import { oni } from "./minds.js";
import { phoenix } from "./pyres.js";
import { river } from "./tide.js";
import { flat, limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { abs, ball, burning, chips, comet, cos, CREAM, cracks, dust, EARTH, ease, flameLick, flames, floor, floorRing, gather, glint, hitStar, hold, hoop, hypot, INK, K, lerp, max, min, motes, noise2, person, petal, PI, pulse, pyre, ramp, rand, round, seg, shape, shift, sigil, sin, soft, sparks, stain, TAU, WHITE } from "./kit.js";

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
/** The face of the hellfire meteor, about 80 px across its horns: a scorched horned skull, lit from inside, that opens its
 *  jaw (roar 0..1) as it comes down. */
const hellFace = (p, x, y, s, a, C, t, roar) => {
  const at = placer(x, y, s, a), M = at.all, T = [], both = [-1, 1], j = 15 * roar, HOT = [C[1], C[2], C[3], C[4], C[4]], INK5 = [ROCK[0], ROCK[0], ROCK[0], ROCK[0], ROCK[0]];
  for (const e of both) T.push(limb(soft(M([[e * 18, -17], [e * 31, -20], [e * 41, -30], [e * 39, -45], [e * 30, -53]]), 2, false), (u) => max(0.8, 7.4 * (1 - u) ** 0.75 * s), HORN, { tone: 2, tex: (n, d, l, u) => (u > 0.78 ? min(4, n + 1) : floor(d / (4.4 * s)) % 2 ? max(0, n - 1) : n) }));
  T.push(flat(soft(M([[-17, 8], [17, 8], [14, 24 + j], [0, 30 + j], [-14, 24 + j]]), 1), C[0]), mass(soft(M([[-12, 12], [12, 12], [10, 22 + j], [0, 26 + j], [-10, 22 + j]]), 1), HOT, { tone: 2, w: 7 * s }));
  for (const e of both) T.push(limb(M([[e * 20, 6], [e * 17, 18 + j * 0.8]]), (u) => (4.4 - u) * s, ROCK, { tone: 1 }));
  T.push(mass(soft(M([[-19, 13 + j * 0.8], [-13, 19 + j], [-6, 21.6 + j], [6, 21.6 + j], [13, 19 + j], [19, 13 + j * 0.8], [17, 25 + j], [8, 35 + j], [0, 37 + j], [-8, 35 + j], [-17, 25 + j]]), 1), ROCK, { tone: 2, w: 7 * s }));
  for (const [m, l] of [[-12, 9], [-7, 5], [-2.4, 6], [2.6, 5], [7.4, 6], [12, 9.6]]) T.push(mass(soft(M([[m - 2.3, 21.5 + j - abs(m) * 0.16], [m + 2.3, 21.5 + j - abs(m) * 0.16], [m * 0.96, 21.5 + j - l - abs(m) * 0.16]]), 0), HORN, { tone: 3, w: 1.6 * s }));
  // the skull: a broad brow, hollow temples, cheekbones that jut, a narrow upper jaw
  T.push(mass(soft(M([[-25, -8], [-24, -21], [-14, -31], [0, -34], [14, -31], [24, -21], [25, -8], [22, -1], [25, 5], [21, 12], [14, 13], [12, 18], [0, 19], [-12, 18], [-14, 13], [-21, 12], [-25, 5], [-22, -1]]), 1), ROCK, { tone: 2, w: 12 * s, tex: (n, X, Y) => { const q = noise2((X - x) / (7 * s) + 2, (Y - y) / (7 * s), 6); return q > 0.42 ? max(0, n - 1) : q < -0.5 ? min(4, n + 1) : n; } }));
  for (const [m, l] of [[-10.5, 11], [-6, 5.5], [-2, 7], [2.2, 5.5], [6.4, 7], [10.8, 12]]) T.push(mass(M([[m - 2.5, 16.4], [m + 2.5, 16.4], [m * 1.04, 16.4 + l]]), HORN, { tone: 3, w: 1.8 * s }));
  for (const e of both) {
    T.push(mass(soft(M([[e * 3, 3], [e * 4.4, -5], [e * 12, -10], [e * 20.4, -11], [e * 20, -1], [e * 14, 6], [e * 7, 6.4]]), 2), INK5, { w: 0 }), mass(soft(M([[e * 5, 1.6], [e * 8, -3.6], [e * 18.4, -8], [e * 17, -0.4], [e * 11, 3.8]]), 1), HOT, { tone: 2, w: 3.6 * s }), orb(...at(e * 11, -1.4), 2.3 * s, 2.5 * s, [WHITE, WHITE, WHITE, WHITE, WHITE], { edge: 0 }));
    T.push(mass(soft(M([[e * 1, -3], [e * 3, -10], [e * 12, -15], [e * 24, -20], [e * 25, -13], [e * 15, -8.6], [e * 6, -3]]), 1), ROCK, { tone: 3, w: 4 * s }), limb(soft(M([[e * 9, 9], [e * 17, 8.4], [e * 24, 3]]), 1, false), (u) => (2.4 + 1.2 * sin(PI * u)) * s, ROCK, { tone: 3 }), mass(M([[e * 0.8, 3.4], [e * 4.4, 9.6], [e * 1.2, 10.4]]), INK5, { w: 0 }));
  }
  const vein = (P, w = 1) => { for (const [k, i] of [[w + 1, 1], [w, 3]]) T.push(limb(M(P), k * s, C, { tone: i, edge: 0, tex: () => i })); }; vein([[2, -33], [-1, -27], [3, -22], [0, -15], [1, -9]], 0.9); vein([[-1, -27], [-8, -24], [-13, -27]], 0.7); vein([[3, -22], [10, -21], [13, -25], [18, -23]], 0.7); vein([[-22, 6], [-18, 11], [-19, 14]], 0.7); vein([[21, 5], [18, 10]], 0.7); vein([[-3, 36 + j], [-1, 30 + j], [-5, 26 + j]], 0.8);
  sculpt(p, T, ROCK[0]);
  flames(p, both.map((e) => { const [m, n] = at(e * 16, -6); return [m, n, (20 + 4 * pulse(t, 11, e * 0.2)) * s, 3 * s, 0.3 * e, a + e * 0.75]; }), [C[1], C[2], C[3], C[4], C[4]], t * 11);
  p.glow(x, y, 60 * s, C[2], 0.45);
};
/** The mouth of the fissure over its length v 0..1: [x, y of the middle, half width]. */
const rift = (v) => { const i = v * 15, n = floor(i), u = i - n, j = (k) => lerp(rand(n, k, 7), rand(n + 1, k, 7), u) - 0.5; return [2 + 172 * v, 5 * sin(v * 7 + 0.6) + 9 * j(2), (2.4 + 6 * sin(PI * min(1, v * 0.86 + 0.1)) ** 0.7) * (1 + 0.7 * j(4))]; };
export const HOA = {
  "searing-flame": { d: 1.7, size: [424, 288], origin: [112, 224], hit: 0.36, aim: "aimed", desc: "A hound of flame springs from the hand, takes the ground in one bound and pounces; it wraps round its target and burns there.",
    paint(p, t, C, o) {
      const X = 186, u = ease.inOutQuad(seg(t, 0.02, 0.36)), D = [C[0], C[1], C[2], C[3], C[4]], f = (v) => [lerp(-10, X - 8, v), -5 - 46 * abs(sin(PI * 2 * v * 0.9 + 0.1)) * (1 - 0.3 * v)];
      if (t < 0.37) { const [x, y] = f(u), z = min(1, 0.3 + u * 8); stain(p, x, 2, 26 * z, INK, 0.4); flames(p, Array.from({ length: 11 }, (_, i) => { const v = seg(t, 0.03 + i * 0.03, 0.34 + i * 0.03), k = v > 0 && i / 11 < u ? 1 - v : 0; return [f(i / 11)[0], 2, 30 * k, 7 * k, i * 0.3, -0.25]; }), C, t * 8); flames(p, [[-15, -17, 64, 11, 0], [-17, -14, 52, 8, 0.4], [-12, -21, 46, 7, 0.7], [2, -22, 26, 6, 0.2]].map(([a, b, l, w, q], i) => [x + a * 1.45 * z, y + b * 1.45 * z, l * 1.5 * z, w * 1.5 * z, q, -1.25 + 0.16 * (i - 1)]), C, t * 9); beast(p, x, y, 2.25 * z, D, (t * 5.4) % 1, { mane: true, eye: WHITE, jaw: 0.2 + 0.8 * seg(u, 0.7, 1) }); p.glow(x, y - 24, 60, C[2], 0.5); }
      // where it lands the hound comes apart into a great fire that leans round the target and burns down
      const h = seg(t, 0.36, 1), k = hold(t, 0.35, 0.47, 0.66, 0.97); if (h > 0) shift(p, X, 0, (q) => { stain(q, 0, 1, 56 * k, C[0], 0.5); cracks(q, 0, 0, 60 * k, 9, C[2], 5); for (const d of [0, 0.1]) floorRing(q, 0, 0, 92 * ease.outCubic(seg(h, d, d + 0.4)), C, h > d ? 1 - seg(h, d, d + 0.4) : 0, K);
        pyre(q, t, 0, 0, 38, 128 * (1 + 0.25 * (1 - seg(h, 0.1, 0.4))), C, k); flames(q, Array.from({ length: 11 }, (_, i) => { const a = PI * i / 10; return [cos(a) * 48 * k, sin(a) * 48 * K * k, (34 + 20 * rand(i, 2, 4) + 8 * pulse(t, 6, i * 0.37)) * k, 9 * k, i * 0.31, 0.34 * cos(a)]; }), C, t * 8);
        embers(q, h * 1.1, 46, 100, C, o.seed); q.glow(0, -46, 92, C[2], 0.5 * k); hitStar(q, 0, -26, 78, seg(h, 0, 0.18), C, 10); });
    } },
  "bone-burner": { d: 2.2, size: [232, 224], origin: [116, 168], hit: 0.34, aim: "target", desc: "Two hands of fire close on the target, a skull of flame leans in and breathes on it, and nothing is left but the bones, which fall.",
    paint(p, t, C, o) {
      const k = hold(t, 0.04, 0.24, 0.78, 0.97), g = ease.outBack(seg(t, 0.12, 0.3)) * (1 - ease.inQuad(seg(t, 0.68, 0.84))), grip = ease.inOutQuad(seg(t, 0.24, 0.36)), x = hold(t, 0.32, 0.4, 0.62, 0.72), hot = [C[1], C[2], C[3], C[4], WHITE]; stain(p, 0, 2, 54 * k, C[0], 0.5); cracks(p, 0, 2, 58 * k, 9, C[2], 4);
      for (let i = 0; i < 11; i++) { const a = PI + i * PI / 10; flames(p, [[cos(a) * 46 * k, sin(a) * 46 * K * k + 2, (32 + 9 * pulse(t, 6, i * 0.37)) * k, 8 * k, i * 0.31, 0.3 * cos(a)]], C, t * 8); }
      if (g > 0.05) { p.glow(0, -96, 74, C[2], 0.5 * g); flames(p, [-3, -2, -1, 0, 1, 2, 3].map((i) => [i * 8 * g, -84 - 4 * (3 - abs(i)), (58 - 8 * abs(i)) * g * (0.9 + 0.12 * pulse(t, 7, i * 0.3)), 11 * g, i * 0.27, i * 0.27]), C, t * 8); direSkull(p, 1.2 * pulse(t, 18) * x, -88 + 14 * x, 2.5 * g, [C[0], C[1], C[2], C[3], C[4]], 0.15 + 0.85 * x, WHITE); for (const e of [-1, 1]) flames(p, [0, 1, 2].map((i) => [e * (lerp(74, 46, grip) + i * 5), 8 - i * 3, (34 - 6 * i) * g, 8 * g, i * 0.3, e * 0.4]), C, t * 8); }
      pyre(p, t, 0, 0, 23, 56 + 10 * x, C, k);
      if (x > 0.05) { p.glow(0, -18, 40, C[3], 0.6 * x); p.each(-9, -32, 9, 1, (X, Y, sx, sy) => { if (person(X, Y)) p.blendPx(sx, sy, C[0], x > 0.5 ? 5 / 6 : 0.5); }); const b = x > 0.5 ? CREAM[4] : C[3]; p.ellipse(0, -25, 5, 4.6, b); p.rect(-3, -22, 6, 3, b); for (const s of [-1, 1]) p.rect(s * 2 - 1, -26, 2, 2, C[0]); for (const i of [-2, 0, 2]) p.px(i - 0.5, -20, C[1]); p.line(0, -18, 0, -8, b); for (const y of [-17, -15, -13]) p.line(-4, y, 4, y, b); p.line(-3, -8, 3, -8, b); for (const s of [-1, 1]) { p.line(s * 5, -17, s * 6, -11, b); p.line(s * 2, -7, s * 3, -1, b); } }
      if (g > 0.05) for (const e of [-1, 1]) claws(p, e * lerp(78, 50, grip), 6, 1.75 * g, hot.map((_, i) => C[i]), { a: e * lerp(0.1, -0.62, grip), grip: 0.62 * grip, arm: 10, side: -e, nail: hot, ink: C[0] });
      for (let i = 0; i < 7; i++) { const a = 0.3 + i * PI / 8; flameLick(p, cos(a) * 40 * k, 5 + sin(a) * 16, (18 + 6 * pulse(t, 6, i * 0.37)) * k, 3 * pulse(t, 4, i / 3), C, C); } const h = seg(t, 0.6, 0.98); chips(p, 0, -10, h, 16, 48, ramp(["#4a3a4a", "#937f7c", "#cbb99c", "#efe2bd", "#fffbe6"]), 2, 44, 3); motes(p, t * 2, 16, 40, 96, C, 3, k); hitStar(p, 0, -20, 58, seg(t, 0.34, 0.45), C, 10);
    } },
  "flame-burst": { d: 1.7, size: [320, 224], origin: [36, 170], hit: 0.36, aim: "aimed", desc: "A seed of fire streaks to the right, swells, and blows open; a mask of rage comes roaring out of the blast.",
    paint(p, t, C, o) {
      const u = ease.inQuad(seg(t, 0.03, 0.3)), x = lerp(10, 170, u), sw = seg(t, 0.28, 0.36); if (t < 0.36) { comet(p, x, -17, 9 + 11 * sw, 48 * min(1, u * 6) * (1 - 0.4 * sw), 0, C, t * 9); const Z = (6 + 10 * sw) * (0.88 + 0.12 * pulse(t, 20)); p.ellipse(x, -17, Z, Z, C[4]); if (sw) gather(p, 170, -17, min(0.99, sw), 18, 54, C); p.glow(x, -17, 26 + 14 * sw, C[3], 0.6); stain(p, x, 0, 8 + 8 * sw, INK, 0.33); return; }
      const h = seg(t, 0.36, 1); stain(p, 170, 1, 52 * (1 - h), INK, 0.5); burst(p, 170, -6, h, 62, C, o); burst(p, 138, 6, seg(h, 0.12, 0.7), 28, C, o); burst(p, 206, 2, seg(h, 0.18, 0.76), 30, C, { seed: 5 });
      const g = ease.outBack(seg(h, 0.06, 0.24)) * (1 - ease.inQuad(seg(h, 0.52, 0.76))); if (g > 0.05) { p.glow(170, -66, 80, C[3], 0.5 * g); oni(p, 170 + 1.4 * pulse(t, 20) * g, -58 - 22 * seg(h, 0.06, 0.7), 2.1 * g, { ph: t * 5, bite: 0.2 + 0.8 * hold(h, 0.16, 0.26, 0.46, 0.6), C: [C[0], C[1], C[2], C[3], C[4]] }); }
      chips(p, 170, 0, seg(h, 0, 0.7), 16, 84, EARTH, 3, 60, 4); sparks(p, 170, -40, seg(h, 0.02, 0.6), 22, 92, C, o.seed);
    } },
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
  "fire-fissure": { pal: CRIMSON, d: 2, size: [304, 224], origin: [40, 180], hit: 0.2, aim: "aimed", desc: "A blow on the ground tears it open to the right; a wall of fire stands up out of the rift behind the split and blows out at its end.",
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
  "nine-palace-fire": { pal: CRIMSON, d: 2.6, size: [272, 304], origin: [136, 224], hit: 0.52, aim: "area", desc: "Nine squares of the magic square light up in its order on the ground, then all erupt, and a dragon of fire climbs out of the middle one.",
    paint(p, t, C, o) {
      const ord = [4, 9, 2, 3, 5, 7, 8, 1, 6], at = (i) => [((i % 3) - 1) * 62, (floor(i / 3) - 1) * 31], hit = seg(t, 0.52, 1), q = 1 - seg(t, 0.82, 0.98);
      for (let i = 0; i < 9; i++) { const [x, y] = at(i), a = (ord[i] - 1) * 0.044, k = seg(t, a, a + 0.06) * q; if (k <= 0) continue; const S = [[x - 27 * k, y], [x, y - 13.5 * k], [x + 27 * k, y], [x, y + 13.5 * k]]; p.each(x - 28, y - 15, x + 28, y + 15, (X, Y, sx, sy) => { const d = abs(X - x) / 27 + abs(Y - y) / 13.5; if (d < k) p.blendPx(sx, sy, d < 0.45 ? C[2] : C[1], (t < a + 0.12 ? 5 : 3) / 6); }); p.polyline([...S, S[0]], C[t < a + 0.12 ? 4 : 3]); if (hit <= 0) { flameLick(p, x, y + 1, 11 + 3 * pulse(t, 9, i / 3), pulse(t, 7, i * 0.2) * 2, C, C); } }
      const dragon = () => { const u = ease.outCubic(seg(hit, 0.06, 0.5)), g = 1 - ease.inQuad(seg(hit, 0.62, 0.9)); if (u < 0.05 || g < 0.05) return; const N = 44, P = Array.from({ length: N }, (_, n) => { const w = n / (N - 1), a = w * 10 - t * 9; return [cos(a) * 44 * (1 - w * 0.45) * g, 4 - w * 150 * u - 26 * (1 - g) + sin(a) * 10 * (1 - w)]; }); river(p, P, 9.6 * (0.35 + 0.65 * g), [C[0], C[1], C[2], C[3], C[4]], t * 5, { bite: 0.4 + 0.6 * abs(pulse(t, 3)), legs: [0.4, 0.72] }); p.glow(0, -80, 90, C[2], 0.4 * g); };
      if (hit > 0) for (const i of [0, 1, 2, 3, 5, 4, 6, 7, 8]) { const [x, y] = at(i), a = 0.02 * ((i * 5) % 9), k = hold(hit, a, a + 0.12, 0.5, 0.86); if (i === 6) dragon(); if (k < 0.04) continue; pyre(p, t, x, y, i === 4 ? 22 : 15, i === 4 ? 62 : 54, C, k, i); p.glow(x, y - 12, 30, C[3], 0.3 * k); }
      if (hit > 0) { floorRing(p, 0, 0, 126 * ease.outCubic(seg(hit, 0, 0.5)), C, 1 - seg(hit, 0.05, 0.5), K); sparks(p, 0, -20, seg(hit, 0.02, 0.8), 26, 118, C, o.seed); }
    } },
  "flame-rain": { pal: SOLAR, d: 2.4, size: [312, 324], origin: [151, 269], hit: 0.14, aim: "area", desc: "A phoenix crosses the sky and shakes its wings; fire falls from them over the whole field like rain, splashing where it lands.",
    paint(p, t, C, o) {
      const B = seg(t, 0, 0.92), bx = lerp(-96, 96, B), by = -178 - 14 * sin(PI * B), g = hold(t, 0, 0.1, 0.8, 0.95);
      const N = 42, L = []; for (let i = 0; i < N; i++) L.push([(rand(i, 1, o.seed) - 0.5) * 200, (rand(i, 2, o.seed) - 0.5) * 70, 0.06 + (i / N) * 0.62 + 0.02 * rand(i, 3, 1), i]); L.sort((a, b) => a[1] - b[1]);
      for (const [x, y, a, i] of L) { const u = seg(t, a, a + 0.12), v = seg(t, a + 0.12, a + 0.32); if (u > 0 && u < 1) { const X = lerp(lerp(-96, 96, a / 0.92) + (rand(i, 5, 2) - 0.5) * 80, x, u), Y = lerp(-160, y, u * (0.6 + 0.4 * u)), s = i % 4 ? 1.1 : 1.8; stain(p, x, y, 6 * u * s, INK, 0.33); comet(p, X, Y, 4.2 * s, 27 * s * min(1, u * 5), Math.atan2(y + 160, x - (lerp(-96, 96, a / 0.92) + (rand(i, 5, 2) - 0.5) * 80)), C, t * 12 + i * 0.3); }
        else if (v > 0 && v < 1) { stain(p, x, y, 8 * (1 - v * v), INK, 0.5); floorRing(p, x, y, 3 + 12 * v, C, 1 - v, K); const s = (i % 4 ? 11 : 17) * sin(PI * min(1, v * 0.8 + 0.2)); i % 4 ? flames(p, [[x, y, s * 1.25, s * 0.34, i / 7, 0], [x - s * 0.36, y, s * 0.7, s * 0.24, i / 3, 0], [x + s * 0.36, y, s * 0.74, s * 0.24, i / 5, 0]], C, t * 10) : pyre(p, t, x, y, s * 0.6, s * 1.6, C, 1, i); if (v < 0.3) hitStar(p, x, y - 2, i % 4 ? 12 : 22, v / 0.3, C, 7); sparks(p, x, y - 2, v, 5, 13, C, i, 0.7); } }
      phoenix(p, bx, by, 1.16 * g, sin(t * TAU * 5), t * 4, { C: [C[0], C[1], C[2], C[3], C[4]], cry: seg(t, 0.1, 0.2) * (1 - seg(t, 0.5, 0.7)), tail: 0.8 });
    } },
  "hellfire-meteor": { pal: CRIMSON, d: 2.4, size: [256, 296], origin: [128, 229], hit: 0.46, aim: "target", desc: "A huge rock out of hell, cracked with lava, bears down slowly and flattens everything under it.",
    paint(p, t, C, o) {
      const u = seg(t, 0, 0.46), h = seg(t, 0.46, 1), k = u ** 3, R = 31, y = lerp(-152, -20, k), x = lerp(26, 0, k); sigil(p, 0, 0, 66, C, t * 2, seg(t, 0, 0.2) * (1 - seg(t, 0.5, 0.6)), 8, 3); stain(p, 0, 0, 14 + 34 * u, INK, 0.5 * (h > 0 ? 1 - seg(h, 0.6, 1) : 1));
      if (h > 0) { const m = 1 - seg(h, 0.6, 0.96); p.ellipse(0, 1, 46 * m, 46 * m * K, (d) => (d > 0.86 ? C[0] : d > 0.7 ? C[1] : d > 0.42 + 0.1 * pulse(t, 6) ? C[2] : C[3])); cracks(p, 0, 0, 92 * m, 14, C[h < 0.4 ? 3 : 2], 6); }
      if (h < 0.12) { const s = ease.outBack(seg(t, 0, 0.12)) * (1 - seg(h, 0.05, 0.12)); if (h <= 0) { const A = 0.42, l = (58 + 50 * k) * s; flames(p, [[0, 0, 1, 25, 0], [-16, -8, 0.62, 13, 0.3], [17, 4, 0.66, 13, 0.6], [-24, 6, 0.36, 9, 0.8], [25, 14, 0.4, 9, 0.1]].map(([a, b, m, w, o]) => [x + a * s, y + b * s, 18 + l * m * (0.92 + 0.14 * pulse(t, 9, o)), w * s, o, A]), C, t * 9); } hellFace(p, x, y, 0.94 * s, 0.1 + 0.05 * pulse(t, 5), C, t, seg(t, 0.12, 0.42)); }
      if (h > 0) { for (const [r, a] of [[112, 0], [84, 0.1]]) floorRing(p, 0, 0, r * ease.outCubic(seg(h, a, a + 0.45)), C, 1 - seg(h, a, a + 0.45), K); dust(p, 0, 0, seg(h, 0.03, 0.8), 100, undefined, 18, 7); explode(p, seg(h, 0, 0.9) || 0.004, 78, C, 3, { jets: 10, lift: 0.9 }); chips(p, 0, 0, seg(h, 0, 0.7), 18, 98, ROCK, 3, 86, 6); if (h > 0.3) burning(p, t, 12, 40, 13, C, 1 - seg(h, 0.55, 0.92)); p.glow(0, -10, 96, C[3], 0.55 * (1 - h)); }
    } },
  "thousand-petal-blaze": { pal: ["#4c1030", "#b82028", "#f8601c", "#ffb828", "#fff8b8"], d: 2.4, size: [336, 312], origin: [168, 224], hit: 0.42, aim: "area", desc: "A lotus of fire opens petal by petal, blazes, and scatters a thousand burning petals.",
    paint(p, t, C, o) {
      const g = ease.outCubic(seg(t, 0.02, 0.42)), q = 1 - ease.inQuad(seg(t, 0.46, 0.62)); stain(p, 0, 2, 84 * hold(t, 0, 0.3, 0.6, 0.95), C[0], 0.34); sigil(p, 0, 0, 92 * g, C, t, seg(t, 0, 0.25) * (1 - seg(t, 0.6, 0.8)), 8, 3);
      if (q > 0.03) { p.glow(0, -28, 100, C[2], 0.5 * g * q); for (const [n, l, w, a0, tone, open, y0] of [[11, 88, 14, 0, 1, 0.12, -6], [10, 77, 14, 0.3, 2, 0.42, -10], [8, 64, 13, 0, 2, 0.75, -13], [6, 50, 11, 0.4, 3, 1.08, -15], [4, 36, 9, 0, 4, 1.4, -16]]) { const P = []; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, up = lerp(1.5, open, g); P.push([cos(a) * cos(up), sin(a) * cos(up) * K - sin(up), sin(a)]); } P.sort((a, b) => a[2] - b[2]); for (const [dx, dy] of P) { const m = hypot(dx, dy); petal(p, 0, y0, atan(dy, dx), l * m * min(1, g * 1.4) * q, w * min(1, g * 1.6) * q, C, tone); } } ball(p, 0, -26, 10 * g * q, 9 * g * q, C, { bias: 0.6 }); glint(p, 0, -27, round(13 * g * q), C[4]); }
      // the heart goes up: a tall fire inside a ring of flame, and the petals ride out on it
      const k = hold(t, 0.42, 0.5, 0.66, 0.94); if (k > 0.03) { flames(p, Array.from({ length: 13 }, (_, i) => { const a = PI + PI * i / 12; return [cos(a) * 66 * k, sin(a) * 66 * K * k, (44 + 22 * rand(i, 2, 4) + 8 * pulse(t, 10, i * 0.37)) * k, 10 * k, i * 0.31, 0.3 * cos(a)]; }), C, t * 12); pyre(p, t, 0, 0, 42, 136 * (1 + 0.3 * (1 - seg(t, 0.46, 0.6))), C, k); flames(p, Array.from({ length: 13 }, (_, i) => { const a = PI * i / 12; return [cos(a) * 66 * k, sin(a) * 66 * K * k, (30 + 18 * rand(i, 5, 4) + 8 * pulse(t, 10, i * 0.29)) * k, 10 * k, i * 0.27, 0.34 * cos(a)]; }), C, t * 12); p.glow(0, -50, 110, C[2], 0.45 * k); hitStar(p, 0, -30, 100, seg(t, 0.42, 0.52), C, 12); }
      const N = 96; for (let i = 0; i < N; i++) { const a0 = 0.4 + 0.22 * rand(i, 1, o.seed), v = seg(t, a0, a0 + 0.36); if (v <= 0 || v >= 1) continue; const a = i * 2.4 + v * 1.6, r = (34 + 116 * rand(i, 2, o.seed)) * ease.outCubic(v), x = cos(a) * r, y = sin(a) * r * 0.55 - 24 - 88 * rand(i, 3, 2) * sin(PI * v) + 14 * v * v; petal(p, x, y, a + v * 9, (i % 3 ? 10 : 16) * (1 - v * v * 0.8), (i % 3 ? 3 : 4.6) * abs(cos(v * 11 + i)) + 0.5, C, 3); } floorRing(p, 0, 0, 146 * ease.outCubic(seg(t, 0.42, 0.72)), C, 1 - seg(t, 0.45, 0.72), K); sparks(p, 0, -18, seg(t, 0.42, 0.8), 20, 90, C, 3, 0.7);
    } },
};
function atan(y, x) { return Math.atan2(y, x); }
