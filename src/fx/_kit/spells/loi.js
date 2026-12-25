// Lôi, lightning. Lôi Ấn strikes blue, Phích Lịch gold out of the sky, Tịch Lôi Tử Quang violet.
import { RITES } from "./rites.js";

import { turned } from "./figures.js";
import { muse } from "./music.js";

import { serpentHead } from "./haunts.js";
import { blastPuffs, embers, inferno } from "../blasts.js";
import { longArm } from "./risen.js";
import { DUSK, loong, stormGiant, stormWolf } from "./spirits.js";
import { aglow, limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { abs, arcRing, ball, beat, bolt, chips, cloud, cos, cracks, dust, ease, EARTH, floor, floorRing, gather, hitStar, hold, hoop, hypot, INK, K, lerp, max, min, PI, pulse, ramp, rand, round, seg, shift, sigil, sin, soft, sparks, stain, STONE, TAU, WHITE, gas } from "./kit.js";

const GOLD = ["#5a3a2a", "#c07a28", "#f8c038", "#ffec80", "#ffffff"], TU = ["#2c1a54", "#5e30b0", "#9c5cf0", "#d4a8ff", "#ffffff"], CLOUD = ramp(["#23263f", "#3c4468", "#5d6a90", "#8fa0c4", "#c9d6ec"]);
const RAGE = ramp(["#3c1018", "#8c1f28", "#d8402c", "#ff8a48", "#ffe0a0"]);
const VSMOKE = ramp(["#20183c", "#3a2c60", "#5c4a88", "#8a78b4", "#c0b0dc"]);
/** Where a bolt lands: a flash, current running out over the ground in a ring and in crooked arms, sparks. */
const boom = (p, x, y, u, r, C, o) => {
  if (u <= 0 || u >= 1) return; const b = floor(u * 14), v = ease.outCubic(seg(u, 0, 0.55)); arcRing(p, x, y, r * 0.74 * v, C, b + 3, { w: 2.2 * (1 - u), k: 1.15 - 1.5 * u });
  if (u < 0.42) for (let i = 0; i < 6; i++) { const a = (i + 0.7 * rand(i, b, 2)) * TAU / 6, l = r * (0.55 + 0.4 * rand(i, b, 3)) * min(1, u * 9); bolt(p, x, y - 4, x + cos(a) * l, y + sin(a) * l * K - 2, C, b * 7 + i, { w: 2.6 * (1 - u * 1.8), jag: 5, fork: 0.7, end: 0.2 }); }
  hitStar(p, x, y - 10, r * 0.72, seg(u, 0, 0.2), C); embers(p, u * 1.1, round(r / 4), r * 0.8, C, o.seed, x, y - 10);
};
/** Violet or blue plasma bursting at (0, 0): the body of the big strikes. */
const plasma = (p, u, r, C, seed, more = {}) => { if (u <= 0 || u >= 1) return; inferno(p, blastPuffs(u, r, seed, { skirt: 1, lift: 0.5, ...more }), C, VSMOKE, { cy: -r * 0.35, eat: ease.inQuad(seg(u, 0.4, 0.95)), seed }); p.glow(0, -r * 0.4, r * 1.8, C[2], 0.6 * (1 - seg(u, 0.05, 0.6))); };

const SERPENT = ramp(["#080a24", "#131c50", "#20408c", "#3a78cc", "#a0e8ff"]);
const GILT = ramp(["#4a2418", "#a05a20", "#e8a830", "#ffe068", "#fffbd8"]), SASH = ramp(["#3c0c1c", "#7c1a2c", "#c83838", "#f47c50", "#ffd498"]);
/** The yaksha's trident, point down at (x, y); a leans its shaft to the right. */
const trident = (p, x, y, s, C, a = 0, len = 88) => {
  const M = placer(x, y, s, a).all, T = [], HOT = [C[1], C[2], C[3], C[4], WHITE]; T.push(limb(M([[0, -len], [0, -26]]), 2.4 * s, GILT, { tone: 2, tex: (n, d) => (floor(d / 4) % 4 === 0 ? min(4, n + 1) : n) }), orb(...M([[0, -len - 2]])[0], 4 * s, 4 * s, GILT, { tone: 3 }));
  for (const e of [-1, 1]) T.push(limb(soft(M([[0, -30], [e * 11, -34], [e * 19, -27], [e * 17, -14], [e * 14, 1]]), 2, false), (u) => max(0.6, (u < 0.72 ? 3 + 1.2 * u : 13 * (1 - u)) * s), HOT, { tone: 2 }), mass(M([[e * 16, -22], [e * 26, -30], [e * 20, -15]]), HOT, { tone: 2, w: 1.6 * s }));
  T.push(mass(M([[-3, -28], [3, -28], [3.4, -13], [8, -14], [0, 7], [-8, -14], [-3.4, -13]]), HOT, { tone: 3, w: 2.6 * s }), mass(soft(M([[-8, -30], [0, -36], [8, -30], [0, -24]]), 0), GILT, { tone: 3, w: 2.4 * s }), orb(...M([[0, -30]])[0], 2.4 * s, 2.4 * s, RAGE, { tone: 3 })); sculpt(p, T, GILT[0]); p.glow(x + 16 * sin(a) * s, y - 16 * s, 34 * s, C[3], 0.4);
};
const STEEL = ramp(["#171230", "#36295e", "#5f4a96", "#9a86cc", "#e6dcff"]);
/** The hammer of judgment, the middle of its head at (x, y), handle up along -a: dark steel bound in gold, a storm locked
 *  in the round window of its head, horns of crystal. */
const hammer = (p, x, y, s, a, C, b) => {
  const at = placer(x, y, s, a), M = at.all, T = [], CR = [C[1], C[2], C[3], C[4], WHITE];
  T.push(limb(M([[0, -14], [0, -70]]), 3.2 * s, STEEL, { tone: 2, tex: (n, d, l) => (floor((d + l * 3) / (4.4 * s)) % 2 ? max(0, n - 1) : n) }), mass(M([[-5, -68], [5, -68], [6.4, -74], [0, -84], [-6.4, -74]]), CR, { tone: 2, w: 3 * s }), limb(M([[-6, -68], [6, -68]]), 2 * s, GILT, { tone: 3 }));
  for (const e of [-1, 1]) T.push(mass(M([[e * 9, -14], [e * 17, -15], [e * 19, -31], [e * 12, -23]]), CR, { tone: 2, w: 2.6 * s }), mass(M([[e * 9, 14], [e * 17, 15], [e * 17, 26], [e * 12, 21]]), CR, { tone: 2, w: 2.6 * s }));
  T.push(mass(M([[-7, -13], [7, -13], [5, -24], [-5, -24]]), GILT, { tone: 2, w: 2.6 * s }), mass(M([[-22, -15], [22, -15], [22, 15], [-22, 15]]), STEEL, { tone: 2, w: 6 * s }));
  for (const e of [-1, 1]) {
    T.push(mass(M([[e * 20, -14], [e * 27, -20], [e * 37, -18], [e * 41, -11], [e * 41, 11], [e * 37, 18], [e * 27, 20], [e * 20, 14]]), STEEL, { tone: 3, w: 5.4 * s }), mass(M([[e * 36, -14], [e * 41, -11], [e * 41, 11], [e * 36, 14]]), STEEL, { tone: 4, w: 2 * s }), limb(M([[e * 21, -17], [e * 21, 17]]), 2.3 * s, GILT, { tone: 2 }));
    for (const [m, n] of [[21, -13], [21, 13]]) T.push(orb(...at(e * m, n), 2 * s, 2 * s, GILT, { tone: 4 })); T.push(limb(M([[e * 26, -8], [e * 32, -3], [e * 28, 2], [e * 33, 8]]), 0.95 * s, C, { tone: 4, edge: 0 }));
  }
  T.push(orb(...at(0, 0), 13.4 * s, 13.4 * s, GILT, { tone: 2 }), orb(...at(0, 0), 10.4 * s, 10.4 * s, C, { tone: 1, tex: (n, u, v) => { const q = sin(Math.atan2(v, u) * 2 + hypot(u, v) * 7 - b * 0.5); return q > 0.72 ? 3 : q > 0.2 ? min(4, n + 1) : n; } }));
  T.push(mass(M([[3, -11], [-6, 2], [-1, 2], [-4, 11], [7, -2.4], [1.4, -2.4], [6, -11]]), [WHITE, WHITE, WHITE, WHITE, WHITE], { w: 0 })); sculpt(p, T, STEEL[0]); p.glow(x, y, 50 * s, C[2], 0.5);
};

export const LOI = {
  "thunder-python": { d: 1.5, size: [400, 224], origin: [84, 164], hit: 0.5, aim: "aimed", desc: "A python of lightning, its blotches alight, winds through the air to the right, gapes and snaps shut on its target.",
    paint(p, t, C, o) {
      const X = 226, u = seg(t, 0.06, 0.5), e = ease.inQuad(u) * 0.75 + u * 0.25, hit = seg(t, 0.5, 1), head = lerp(2, X - 38, e), gone = ease.inQuad(seg(hit, 0.12, 0.42)), L = 244 * min(1, u * 3.2), b = beat(t, 1.5, 16), y0 = -56, wave = (x, calm = 1) => y0 + 24 * sin(x / 25 - t * 13) * calm * (0.35 + 0.65 * min(1, (head - x) / 56));
      if (t < 0.2) { gather(p, 0, y0, max(0.01, seg(t, 0, 0.2) * 0.99), 22, 56, C); arcRing(p, 0, y0, 30 * sin(PI * seg(t, 0, 0.2)), C, b, { w: 1.6, squash: 1 }); }
      if (u > 0.02 && gone < 1) {
        const from = max(-22, head - L), N = 46, pts = []; for (let i = 0; i <= N; i++) { const x = lerp(lerp(from, head, gone), head, i / N); pts.push([x, wave(x)]); } stain(p, (from + head) / 2, 2, (head - from) * 0.42, INK, 0.25, 0.16);
        const R = (v) => (1.6 + 16 * min(1, v * 1.7) ** 0.8 - 4 * max(0, v - 0.6)) * min(1, u * 5), T = [];
        // smooth and heavy: ringed blotches along the back, as on a python, that carry the light; pale plates below
        gas(p, pts.filter((_, i) => i % 2 === 0).map(([x, y], i) => [x - 3, y - 2, R(i * 2 / N) * 1.25, 0.5]), C, { ph: t * 9, cell: 7, amp: 6 });
        T.push(limb(pts, R, SERPENT, { tone: 2, tex: (n, d, l) => { if (l < -0.5) return floor(d / 2) % 3 === 0 ? 1 : 3; const q = abs(((d / 21) % 1) - 0.5) * 2, m = abs(l - 0.3) / 0.62, e = q + m; if (e > 0.86 && e < 1.06) return floor(d / 21 + t * 16) % 3 ? C[2] : C[4]; if (e < 0.34) return C[3]; return (floor(d / 2.4) + floor(l * 5 + 9)) % 2 ? n : max(0, n - 1); } })); aglow({ C, ph: t * 8, amp: 1.1, up: 2.6, vein: 0 }, () => sculpt(p, T, SERPENT[0]));
        for (let i = 4; i < N - 3; i += 9) { if (rand(b, i, 8) < 0.3) continue; const [x, y] = pts[i], q = rand(b, i, 3), a = (i % 12 < 6 ? -1 : 1) * (0.9 + q); bolt(p, x, y, x - 14 + cos(a) * 26, y + sin(a) * 38, C, b + i, { w: 3, jag: 7, fork: 0.6, end: 0.1 }); }
        const [x, y] = pts[N], bite = hit > 0 ? 0.35 * (1 - seg(hit, 0, 0.05)) : 0.3 + 0.1 * pulse(t, 3) + 0.65 * ease.inOutQuad(seg(u, 0.62, 0.92)); if (gone < 0.5) aglow({ C, ph: t * 8, amp: 1, up: 2.4, vein: 0.04 }, () => serpentHead(p, x + 7, y, 1.85 * min(1, u * 5) * (1 - gone), 0.1 * cos(x / 25 - t * 13), min(1, bite), SERPENT, t));
      }
      if (hit > 0) { stain(p, X, 0, 48 * (1 - hit), INK, 0.4); cracks(p, X, 0, 52 * (1 - seg(hit, 0.6, 0.95)), 10, C[hit < 0.4 ? 3 : 1], 3); boom(p, X, -2, hit, 78, C, o); if (hit < 0.6) for (let i = 0; i < 7; i++) { const a = (i + rand(b, i, 4)) * TAU / 7; bolt(p, X + cos(a) * 8, y0 + 14 + sin(a) * 8, X + cos(a) * 62, y0 + 14 + sin(a) * 46, C, b + i * 7, { w: 7 * (1 - hit * 1.5), jag: 9, fork: 0.7, end: 0.1 }); } }
    } },
  "chasing-lightning": { d: 1.8, size: [356, 200], origin: [53, 152], hit: 0.62, aim: "aimed", desc: "A wolf made of lightning runs the prey down: it doubles back from point to point, leaving its path hanging in the air, and leaps.",
    paint(p, t, C, o) {
      const P = [[-6, -4], [64, -52], [40, -2], [128, -66], [104, -4], [178, -78], [212, -6]], u = seg(t, 0.04, 0.62) * 6, i0 = min(5, floor(u)), hit = seg(t, 0.62, 1), D = [C[0], C[1], C[2], C[3], WHITE];
      for (let i = 0; i <= i0 && t > 0.04; i++) { const a = P[i], b = P[i + 1], k = min(1, u - i), age = u - i - 1 + hit * 4, w = 5 * (1 - max(0, age) / 3.4); if (w < 0.7) continue; bolt(p, a[0], a[1] - 14, lerp(a[0], b[0], k), lerp(a[1], b[1], k) - 14, age > 0.3 ? [C[0], C[0], C[1], C[2], C[3]] : C, i * 5 + beat(t, 1.8, 10), { w, jag: 7 + 2 * age, fork: age < 1 ? 1.2 : 0.4 }); }
      for (let i = 1; i <= i0; i++) { const v = seg(t, 0.04 + i * 0.097, 0.2 + i * 0.097); if (v > 0 && v < 1) { arcRing(p, P[i][0], P[i][1] > -20 ? 0 : P[i][1] - 14, 6 + 26 * ease.outCubic(v), C, i + floor(v * 6), { w: 2 * (1 - v), k: 1 - v }); hitStar(p, P[i][0], P[i][1] - 12, 24, v * 2, C, 7); sparks(p, P[i][0], P[i][1] - 12, v, 9, 28, C, i, 1); } }
      if (t < 0.63 && t > 0.03) {
        const v = min(1, u - i0), a = P[i0], b = P[i0 + 1], x = lerp(a[0], b[0], v), y = lerp(a[1], b[1], v) - 8 * sin(PI * v), f = b[0] < a[0], n = beat(t, 1.8, 24), g = min(1, 0.3 + (t - 0.03) * 14); stain(p, x, 2, 24, INK, 0.36);
        { const T = []; for (let i = 0; i < 22; i++) { const w = v - i * 0.03; if (w < 0) break; T.push([lerp(a[0], b[0], w), lerp(a[1], b[1], w) - 8 * sin(PI * w) - 22 * g, (17 - 0.66 * i) * g, 0.8 - 0.026 * i]); } gas(p, T, C, { ph: t * 9, cell: 8, amp: 7 }); } turned(p, f, () => stormWolf(p, (f ? -1 : 1) * x, y, 1.75 * g, C, v * 0.6 + 0.15, t * 9, n, i0 > 4 ? 1.1 : 0.4)); p.glow(x, y - 16, 54, C[3], 0.6);
      }
      if (hit > 0) { shift(p, 212, -6, (q) => plasma(q, seg(hit, 0, 0.85), 34, C, o.seed, { skirt: 0.6 })); boom(p, 212, -2, hit, 72, C, o); const w = 5 * (1 - seg(hit, 0.1, 0.5)); if (w > 0.7) for (const e of [-1, 0, 1]) bolt(p, 212 + e * 40, -120, 212 + e * 5, -6, C, e + 5 + beat(t, 1.8, 14), { w: e ? w * 0.5 : w, jag: 10, fork: 1.2 }); }
    } },
  "lightning-fury": { d: 1.7, size: [372, 200], origin: [52, 148], hit: 0.34, aim: "aimed", desc: "Power is wound up in the palm, then let go: a dragon of raw current tears across to the right and takes the target in its jaws.",
    paint(p, t, C, o) {
      const X = 236, Y = -34, pre = seg(t, 0, 0.31), k = ease.outBack(seg(t, 0.31, 0.35)) * (1 - ease.inQuad(seg(t, 0.56, 0.74))), far = lerp(24, X, ease.outQuart(seg(t, 0.31, 0.37))), b = beat(t, 1.7, 22), x0 = 18;
      if (t < 0.34) { const g = ease.inOutQuad(pre); sigil(p, 0, 0, 24, C, pre * 2, pre); gather(p, x0, Y, max(0.01, pre * 0.98), 20, 44, C); for (let i = 0; i < 3; i++) { const a = b * 0.8 + i * TAU / 3, r = 26 - 10 * g; bolt(p, x0 + cos(a) * r, Y + sin(a) * r, x0, Y, C, b + i, { w: 1.6, jag: 5, fork: 0.5 }); } arcRing(p, x0, Y, 7 + 6 * g, C, b, { w: 1.5, squash: 1, jag: 0.16 }); ball(p, x0, Y, 2 + 7 * g, 2 + 7 * g, C, { bias: 0.5 }); p.glow(x0, Y, 34 * g, C[3], 0.7); }
      if (k > 0.04) {
        stain(p, (x0 + far) / 2, 2, (far - x0) * 0.52, C[2], 0.2, 0.09); const strand = (q, front) => { let P = null; for (let x = x0; x <= far; x += 4) { const a = (x - x0) / 15 - t * 34 + q * PI, y = Y + sin(a) * (17 + 4 * rand(floor(x / 4), b, 2)) * k * min(1, (x - x0) / 22 + 0.2, (far - x) / 20 + 0.3); if (P && cos(a) > 0 === front) for (const [w, c] of [[3, C[1]], [1.5, front ? C[4] : C[2]]]) p.beam(...P, x, y, w, c); P = [x, y]; } }; strand(0, false); strand(1, false);
        // the dragon itself, in a sheath of plasma
        const W = Array.from({ length: 40 }, (_, i) => { const v = i / 39, x = lerp(x0 - 6, far - 26, v); return [x, Y + 15 * sin(v * 9 - t * 40) * k * min(1, (1 - v) * 3 + 0.12)]; }), z = min(1.15, k); gas(p, W.map(([x, y], i) => [x, y, (9 + 7 * sin(PI * i / 39)) * z, 0.75]), C, { ph: t * 12, cell: 9, amp: 9 }); loong(p, W, 11 * z, SERPENT, C, t * 6, { bite: 0.35 + 0.65 * seg(t, 0.36, 0.44), legs: [0.4, 0.74], vein: 0.09, head: 1.75 * z });
        strand(0, true); strand(1, true); for (let i = 0; i < 6; i++) { const x = x0 + 14 + (i + rand(i, b, 5)) * (far - x0 - 20) / 6, e = i % 2 ? 1 : -1; bolt(p, x, Y + e * 5, x + 22, Y + e * (17 + 9 * rand(i, b, 6)), C, b * 3 + i, { w: 2 * min(1, k), jag: 5, fork: 0.6, end: 0.15 }); }
        const f = seg(t, 0.31, 0.45); for (const [q, z] of [[0, 0], [0.24, 34]]) { const v = seg(f, q, 0.75 + q); if (v > 0 && v < 1) for (const F of [false, true]) hoop(p, x0 + 6 + z + 10 * v, Y, 4 + 6 * v, 12 + 20 * ease.outCubic(v), 5 * (1 - v), C, F); } p.glow((x0 + far) / 2, Y, 74, C[2], 0.4 * min(1, k)); hitStar(p, x0, Y, 24, 0.2 + 0.2 * (b % 2), C, 7);
      }
      if (k > 0.04) { const m = far - 6; for (const [j, e] of [[0, -1], [1, 1], [2, -1], [3, 1]]) bolt(p, m - 26, Y + e * 10, m - 62 - 9 * j, Y + e * (22 + 6 * j), C, b * 3 + j, { w: 2.2, jag: 6, fork: 0.5, end: 0.2 }); } const hit = seg(t, 0.41, 1); if (hit > 0) { stain(p, X, 0, 40 * (1 - hit), INK, 0.4); shift(p, X + 4, -8, (q) => plasma(q, seg(hit, 0, 0.8), 40, C, o.seed, { skirt: 0, lean: 0.5 })); boom(p, X, -2, hit, 82, C, o); if (hit < 0.55) for (let i = 0; i < 4; i++) { const a = -1.1 + i * 0.7 + 0.4 * rand(i, b, 3); bolt(p, X, Y, X + cos(a) * 58, Y + sin(a) * 48, C, b + i * 9, { w: 3 * (1 - hit * 1.7), jag: 6, end: 0.15 }); } }
    } },
  "heaven-bolt": { pal: GOLD, ...RITES["heaven-bolt"] },
  "yaksha-thunder": { pal: GOLD, d: 1.8, size: [232, 272], origin: [116, 232], hit: 0.46, aim: "target", desc: "Storm cloud heaps up into a yaksha, horned, lightning running under its skin; it roars and hurls its trident into the ground.",
    paint(p, t, C, o) {
      const k = hold(t, 0.02, 0.16, 0.68, 0.86), roar = hold(t, 0.24, 0.38, 0.56, 0.68), hit = seg(t, 0.46, 1), b = beat(t, 1.8, 16); sigil(p, 0, 0, 34, C, t * 3, seg(t, 0.02, 0.24) * (1 - seg(t, 0.52, 0.64)), 8, 3); if (hit <= 0) stain(p, 0, 0, 12 + 12 * t, INK, 0.35);
      if (k > 0.08) {
        // the fist draws the trident back; at the throw it flies down its own line to the target, and the arm follows through
        const lift = ease.inOutQuad(seg(t, 0.22, 0.36)), thr = ease.outCubic(seg(t, 0.39, 0.45)), u = ease.inQuad(seg(t, 0.4, 0.46)), S = 0.6 + 0.4 * k, Y = -112 - 5 * lift + 7 * thr + 1.6 * pulse(t, 2) * (1 - thr), fist = [lerp(lerp(46, 52, lift), 40, thr), lerp(lerp(-24, -40, lift), 18, thr)], hx = lerp(46, 52, lift) * S, hy = Y + lerp(-24, -40, lift) * S, A = Math.atan2(hx, -hy), q = min(1, seg(t, 0.1, 0.22)) * (1 - seg(t, 0.68, 0.78)), x = lerp(hx - sin(A) * 52, 0, u), z = lerp(hy + cos(A) * 52, 0, u);
        for (const e of [-1, 1]) for (const [i, r] of [[0, -0.5], [1, 0.1]]) if (rand(i + e, b, 8) < 0.25 + 0.6 * roar) bolt(p, e * 34 * S, Y - 10 + i * 14, e * (62 + 18 * rand(i, b, 2)) * S, Y + sin(r) * 60 - 6, C, b * 5 + i + e * 3 + 9, { w: 2, jag: 6, end: 0.2 });
        const spear = () => { if (q > 0.06) trident(p, x, z, q, C, A); }; stormGiant(p, 0, Y, S * 1.12, C, t, b, max(roar, lift * 0.6), fist.map((q) => q / 1.12), u > 0 ? null : spear); if (u > 0) spear();
        if (lift > 0.3 && u < 1) for (let i = 0; i < 3; i++) { const v = rand(b, i, 4) * TAU; bolt(p, x, z - 12, x + cos(v) * 24, z - 12 + sin(v) * 22, C, b * 3 + i, { w: 1.8, jag: 4, fork: 0.6, end: 0.2 }); }
        if (u > 0 && hit < 0.2) bolt(p, hx * 0.9, hy + 6, x, z - 8, C, b, { w: 5 * (1 - hit * 4), jag: 7, fork: 0.9, end: 0.8 });
      }
      if (hit > 0) { stain(p, 0, 0, 34 * (1 - seg(hit, 0.6, 1)), INK, 0.45); for (const a of [-1, 0, 1]) cracks(p, a * 15, 0, 26 * ease.outCubic(seg(hit, 0, 0.1)) * (1 - seg(hit, 0.6, 0.95)), 6, C[hit < 0.4 ? 3 : 1], a + 3); boom(p, 0, 0, hit, 66, C, o); dust(p, 0, 0, seg(hit, 0.04, 0.7), 50, undefined, 10, 4.4); chips(p, 0, 0, seg(hit, 0, 0.65), 11, 50, EARTH, 4, 42, 3.4); }
    } },
  "lightning-dance": { pal: GOLD, d: 2.6, size: [328, 312], origin: [164, 226], hit: 0.12, aim: "area", desc: "The lady of thunder dances over the field in a ring of drums; each drum that sounds sends a bolt down, one chasing the last from edge to edge.",
    paint(p, t, C, o) {
      const W = (i) => 0.12 + i * 0.056, B = (i) => [-116 + i * 23.2, 34 * sin(i * 2.1)], g = ease.outBack(seg(t, 0.01, 0.12)) * (1 - ease.inQuad(seg(t, 0.84, 0.97))), sw = pulse(t, 5), cy = -136 + 4 * pulse(t, 3), DR = (i) => { const a = -PI / 2 + (i - 3.5) * TAU / 8; return [cos(a) * 62 * g, cy + 22 + sin(a) * 50 * g]; };
      if (g > 0.05) {
        p.glow(0, cy + 20, 100, C[2], 0.4 * g); cloud(p, Array.from({ length: 13 }, (_, i) => [(i - 6) * 12 * g + 3 * pulse(t, 2, i / 5), cy + 70 + 7 * sin(i * 2.3) - 0.6 * abs(i - 6), (13 + 3 * sin(i * 1.7)) * g]), CLOUD);
        const Q = Array.from({ length: 33 }, (_, i) => { const a = i * TAU / 32; return [cos(a) * 62 * g, cy + 22 + sin(a) * 50 * g]; }); sculpt(p, [limb(Q, 2.2, GILT, { tone: 2, tex: (n, d) => (floor(d / 7 + t * 20) % 5 ? n : 4) })], GILT[0]);
        for (let i = 0; i < 8; i++) { const [x, y] = DR(i), h = max(0, ...[0, 8].map((n) => { const v = seg(t, W(i + n) - 0.01, W(i + n) + 0.1); return v > 0 && v < 1 && i + n < 11 ? 1 - v : 0; })), r = (11 + 4 * h) * g; sculpt(p, [orb(x, y, r, r, SASH, { tone: 2 }), orb(x, y, r * 0.78, r * 0.78, GILT, { tone: h > 0.5 ? 4 : 3 }), limb(Array.from({ length: 13 }, (_, n) => { const q = n / 12 * 9; return [x + cos(q + i) * r * 0.55 * n / 12, y + sin(q + i) * r * 0.55 * n / 12]; }), 0.9, SASH, { tone: 1, edge: 0 })], SASH[0]); if (h > 0.05) p.ring(x, y, r + 14 * (1 - h), 1.4, C[4]); }
        const hands = [[-24 - 8 * sw, -4 + 18 * sw], [24 - 8 * sw, -4 - 18 * sw]], silk = (near) => { for (const [i, e] of [-1, 1].entries()) { const h = hands[i], X = 6 * sw + h[0] * 1.35 * g, Y = cy + h[1] * 1.35 * g, T = []; for (let j = 0; j < 90; j++) { const v = j / 89, a = e * (1.2 + v * 7.4) - t * TAU * 2.5, z = sin(a), R = 78 * v ** 0.7; if (z > 0 !== near) continue; T.push([lerp(X, cos(a) * R, min(1, v * 2.2)), lerp(Y, cy + 34 + z * R * 0.36 + 9 * sin(v * 9 - t * TAU * 4), min(1, v * 2.2)), (1.8 + 2.8 * sin(PI * v)) * g, 1 - 0.55 * v]); } gas(p, T, C, { ph: t * 5, cell: 6, amp: 1.4 }); } }; silk(false);
        aglow({ C, ph: t * 5, amp: 0.7, up: 1.3, vein: 0 }, () => muse(p, 6 * sw, cy, 1.35 * g, { D: SASH, H: ramp(["#1c1430", "#34245c", "#584094", "#8c70cc", "#d0bcf8"]), V: GILT, hands, lean: 0.16 * sw, sway: -1.6 * pulse(t, 5, 0.12), ph: t * 5 })); silk(true);
      }
      for (let i = 0; i < 11; i++) { const a = W(i), u = seg(t, a, a + 0.2), [x, y] = B(i); if (u <= 0) continue; const z = seg(t, a, a + 0.26); if (z >= 1) continue; const [dx, dy] = DR(i % 8), [px, py] = B(max(0, i - 1));
        stain(p, x, y, 20 * (1 - z), INK, 0.5); cracks(p, x, y, 26 * (1 - z), 7, C[2], i); const w = 6.4 * (1 - seg(u, 0.25, 0.85)); if (w > 0.7) { bolt(p, dx, dy, x, y, C, i * 3 + floor(u * 5), { w, jag: 11, fork: 1.3 }); if (i && u < 0.5) bolt(p, px, py - 3, x, y - 3, C, i + 40 + floor(u * 6), { w: 2.2, jag: 6, fork: 0.4 }); p.glow(x, y - 12, 48, C[3], 0.45); }
        arcRing(p, x, y, 6 + 32 * ease.outCubic(z), C, i + floor(z * 7), { w: 2.4 * (1 - z), k: 1.1 - z }); hitStar(p, x, y - 4, 30, u * 1.6, C, 9); sparks(p, x, y - 4, z, 12, 38, C, i, 0.9); chips(p, x, y, z, 6, 28, EARTH, i, 34, 3); }
    } },
  "thunder-arm": { pal: TU, d: 1.6, size: [184, 192], origin: [60, 150], loop: true, aim: "self", desc: "Violet lightning sets into a giant clawed arm at the caster's side, plasma streaming off it, its fingers closing on a caged storm.",
    paint(p, t, C) {
      const f = pulse(t), g = 0.5 - 0.5 * cos(TAU * t), b = floor(t * 20), P = [[6, -20], [22, -11 + f], [38, -20 + f], [47, -42 + 1.6 * f]], core = [55, -84 + 3 * g + 1.6 * f], R = 12 - 2 * g + 0.6 * pulse(t, 6);
      stain(p, 34, 1, 28 + 2 * f, C[1], 0.33); p.glow(...core, 60, C[2], 0.4 + 0.2 * g);
      // plasma that streams up the arm, and the storm the hand closes on
      const Q = soft(P, 2, false); gas(p, [...Q.map(([x, y], i) => [x - 2, y - 2, 13 - 4 * i / Q.length + 1.4 * sin(i + t * TAU * 2), 0.62]), ...Array.from({ length: 9 }, (_, i) => { const v = (t * 2 + i / 9) % 1; return [2 - 15 * v, -24 - 26 * v + 5 * sin(i * 2.4), 9 * (1 - v), 0.8 - 0.5 * v]; })], C, { ph: t * 4, cell: 8, amp: 7 });
      gas(p, [[...core, R * 1.3, 1.5], ...Array.from({ length: 9 }, (_, i) => { const a = i * TAU / 9 + t * TAU; return [core[0] + cos(a) * R, core[1] + sin(a) * R, R * 0.6, 0.9]; })], C, { ph: t * 6, cell: 7, amp: 4 }); for (let i = 0; i < 4; i++) { const q = -PI / 2 + (i - 1.5) * 1.1 + 0.9 * (rand(b, i, 5) - 0.5), l = 24 + 24 * g * rand(b, i, 8); bolt(p, core[0] + cos(q) * R, core[1] + sin(q) * R, core[0] + cos(q) * l, core[1] + sin(q) * l, C, b * 3 + i, { w: 2 + 2.4 * g, jag: 6, fork: 1, end: 0.1 }); }
      aglow({ C, ph: t * 4, amp: 1.2, up: 2.4, vein: 0.03 }, () => longArm(p, P, 1.7, DUSK, { r: 8.4, grip: 0.16 + 0.24 * g, side: 1 }));
      for (let i = 0; i < 3; i++) { const q = floor(rand(b, i, 4) * (Q.length - 4)), [x, y] = Q[q], [m, n] = Q[q + 3]; bolt(p, x + 9 * (i % 2 ? 1 : -1), y, m + 9 * (i % 2 ? -1 : 1), n - 6, C, b * 2 + i, { w: 2, jag: 5, fork: 0.8, end: 0.4 }); } if (b % 3) bolt(p, 24, -4, 24 + 20 * (rand(b, 1, 3) - 0.5), 0, C, b, { w: 1.6, jag: 4, fork: 0.8, end: 0.3 });
      for (let i = 0; i < 12; i++) { const v = (t + i / 12) % 1; p.px(10 + 62 * rand(i, 3, 1), -4 - 80 * v, C[v < 0.5 ? 4 : 3]); }
    } },
  "thunder-burst": { pal: TU, d: 1.8, size: [256, 192], origin: [128, 128], hit: 0.36, aim: "area", desc: "Charge is sucked in to a point and shudders there, then breaks out in every direction: arms of lightning, rolling plasma, rings of current.",
    paint(p, t, C, o) {
      const pre = seg(t, 0, 0.35), hit = seg(t, 0.36, 1), b = beat(t, 1.8, 18), Y = -24;
      if (t < 0.36) { const g = ease.inQuad(pre), r = 74 * (1 - g) + 10; stain(p, 0, 0, 30 + 20 * pre, INK, 0.3 * pre); arcRing(p, 0, 0, r, C, b, { w: 1.2 + g, k: 1, jag: 0.06 }); gather(p, 0, Y, max(0.01, pre * 0.99), 24, 84 - 34 * pre, C, 3); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + b * 0.5 + rand(b, i, 3), q = 18 + 30 * (1 - g); bolt(p, cos(a) * q, Y + sin(a) * q * 0.8, 0, Y, C, b * 3 + i, { w: 1 + 1.6 * g, jag: 5, fork: 0.6 }); } const z = (3 + 9 * ease.outBack(seg(pre, 0.1, 0.8))) * (1 - 0.55 * seg(pre, 0.86, 1)) + 0.8 * pulse(t, 30); arcRing(p, 0, Y, z + 5, C, b + 7, { w: 1.4, squash: 1, jag: 0.18, k: 0.8 }); ball(p, 0, Y, z, z, C, { bias: 0.4 }); p.glow(0, Y, 24 + 30 * pre, C[2], 0.6 * pre); return; }
      const q = 1 - seg(hit, 0.3, 0.72), go = ease.outCubic(seg(hit, 0, 0.16)); stain(p, 0, 0, 70 * go * (1 - seg(hit, 0.6, 0.98)), INK, 0.42); cracks(p, 0, 0, 62 * go * (1 - seg(hit, 0.6, 0.95)), 13, C[hit < 0.4 ? 2 : 1], 4);
      for (const [r, a, w] of [[112, 0, 3.4], [84, 0.1, 2.4]]) { const v = seg(hit, a, a + 0.5); if (v > 0 && v < 1) arcRing(p, 0, 0, r * ease.outCubic(v), C, b + r, { w: w * (1 - v) + 0.4, k: 1.2 - v, jag: 0.05 }); } floorRing(p, 0, 0, 100 * ease.outCubic(seg(hit, 0, 0.45)), C, 1 - seg(hit, 0.05, 0.45), K);
      // arms of lightning: far ones behind the plasma, near ones in front; each jumps to a new path as it dies
      const arm = (near) => { if (q > 0.03) for (let i = 0; i < 9; i++) { const c = floor((hit * 1.15 * 14 + i) / 2), a = (i + 0.5 * rand(i, c, 2)) * TAU / 9, s = sin(a); if (s > 0.12 !== near) continue; const l = (s < 0 ? 78 + 28 * rand(i, 4, 2) : 96) * go * (0.75 + 0.25 * rand(i, c, 5)); if (q < 0.16 || rand(i, c, 9) > 0.35 + q) continue; bolt(p, cos(a) * 8, Y + 6 + s * 6, cos(a) * l, s < 0 ? Y + s * l * 0.86 : s * l * K, C, c * 17 + i, { w: 1 + (i % 3 ? 6 : 10) * q, jag: 11, fork: 0.7, end: 0.1 }); } };
      arm(false); shift(p, 0, -6, (z) => plasma(z, seg(hit, 0, 0.86) || 0.004, 40, C, o.seed, { lift: 0.55 })); arm(true); hitStar(p, 0, Y, 74, seg(hit, 0, 0.12) || 0.01, C, 9); embers(p, hit * 1.2, 26, 74, C, o.seed, 0, Y); chips(p, 0, 0, seg(hit, 0, 0.7), 12, 74, STONE, 4, 48, 3);
      if (hit > 0.35 && hit < 0.9) for (let i = 0; i < 5; i++) { if (rand(i, b, 4) < hit) continue; const a = rand(i, b, 5) * TAU, r = 24 + 36 * rand(i, b, 6); bolt(p, cos(a) * r, sin(a) * r * K, cos(a + 0.5) * (r + 12), sin(a + 0.5) * (r + 12) * K - 5, C, b + i, { w: 1.4, jag: 4, fork: 0.5, end: 0.2 }); }
    } },
  "thunder-judgment": { pal: TU, d: 2.1, size: [240, 288], origin: [120, 220], hit: 0.46, aim: "target", desc: "Judgment: a hammer bound in gold forms over the target, the sky charges it with one bolt, and it is brought down.",
    paint(p, t, C, o) {
      const form = ease.outBack(seg(t, 0.03, 0.18)), charge = seg(t, 0.2, 0.32), u = ease.inCubic(seg(t, 0.37, 0.46)), hit = seg(t, 0.46, 1), q = 1 - ease.inQuad(seg(hit, 0.42, 0.66)), b = beat(t, 2.1, 16), done = 1 - seg(hit, 0.66, 0.97);
      sigil(p, 0, 0, 46, C, -t * 3, seg(t, 0, 0.22) * (1 - seg(t, 0.5, 0.6)), 7, 3); if (hit <= 0) stain(p, 0, 0, 20 + 20 * t, INK, 0.4);
      if (hit > 0) { stain(p, 0, 0, 58 * done, INK, 0.5); cracks(p, 0, 0, 84 * ease.outCubic(seg(hit, 0, 0.08)) * done, 14, C[hit < 0.4 ? 3 : 1], 5); dust(p, 0, 0, seg(hit, 0.03, 0.75), 88, undefined, 15, 6); shift(p, 0, 0, (z) => plasma(z, seg(hit, 0, 0.62) || 0.004, 50, C, o.seed, { lift: 0.3 })); }
      if (form > 0.05 && q > 0.05) {
        const lift = ease.inOutQuad(seg(t, 0.26, 0.37)), a = lerp(lerp(-0.32, -0.62, lift), 0, u), y = lerp(-118 - 10 * lift, -20, u) + (t < 0.26 ? 2 * pulse(t, 6) : 0), s = form * (0.35 + 0.65 * q) * 1.06, top = [sin(a) * 78 * s, y - cos(a) * 78 * s];
        if (charge > 0 && charge < 1) { bolt(p, top[0] + 14, -204, ...top, C, b, { w: 7 * (1 - charge) + 1, jag: 9, fork: 1.1, end: 0.6 }); hitStar(p, ...top, 26, charge, C, 7); }
        if (u > 0.05 && hit < 0.12) for (const m of [-30, 0, 30]) bolt(p, m, -196, m * 0.8, y - 24, C, b + m, { w: m ? 2.4 : 5, jag: 8, fork: 0.7, end: 0.7 });
        hammer(p, 0, y, s, a, C, b); const n = t < 0.32 ? 3 : 6; for (let i = 0; i < n; i++) { const z = (i + rand(b, i, 8)) * TAU / n, c = cos(z), d = sin(z); bolt(p, c * 32 * s, y + d * 16 * s, c * 62 * s, y + d * 42 * s, C, b * 3 + i, { w: 2, jag: 5, fork: 0.8, end: 0.2 }); }
      }
      if (hit > 0) { boom(p, 0, 0, hit, 98, C, o); for (const [r, a] of [[112, 0.04], [78, 0.14]]) { const v = seg(hit, a, a + 0.5); if (v > 0 && v < 1) arcRing(p, 0, 0, r * ease.outCubic(v), C, b + r, { w: 3 * (1 - v) + 0.4, k: 1.2 - v, jag: 0.05 }); } if (hit < 0.4) for (let i = 0; i < 9; i++) { const a = (i + 0.4 * rand(i, b, 2)) * TAU / 9, l = 98 * ease.outCubic(seg(hit, 0, 0.1)); bolt(p, cos(a) * 22, sin(a) * 22 * K, cos(a) * l, sin(a) * l * K - 3, C, b * 5 + i, { w: 4 * (1 - hit * 2.2) + 0.6, jag: 7, fork: 1, end: 0.15 }); } chips(p, 0, 0, seg(hit, 0, 0.7), 18, 92, STONE, 3, 70, 5); }
    } },
};
