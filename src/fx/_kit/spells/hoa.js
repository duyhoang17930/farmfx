// Hỏa, fire. Hỏa Tư burns orange, Liệt Quyền crimson, Thiên Diễm Táng Lễ from hell-red to white gold.
import { fireburst, plume } from "../blasts.js";
import { limb, mass, placer, sculpt } from "./sculpt.js";
import { abs, ball, burning, chips, cloud, comet, cos, cracks, dust, EARTH, ease, flameLick, flames, floor, floorRing, gather, glint, hitStar, hold, hypot, INK, K, lerp, max, min, motes, noise2, person, petal, PI, pulse, pyre, ramp, rand, round, seg, shape, shift, sigil, sin, soft, sparks, stain, TAU } from "./kit.js";

const CRIMSON = ["#4a1228", "#a01c34", "#ec4038", "#ff9040", "#ffe890"], SOLAR = ["#5c1a2c", "#c03a30", "#f88030", "#ffc84c", "#fffbd0"], ROCK = ramp(["#241a24", "#463038", "#6c4844", "#946450", "#c08c64"]);
const SMOKE = ramp(["#2c2531", "#4c414b", "#746669", "#a0918a", "#cdbfae"]);
/** An explosion of flame at (x, y): tongues thrown out from the ground that tear off, smoke rolling up through them. */
const burst = (p, x, y, u, r, C, o) => { if (u <= 0 || u >= 1) return; floorRing(p, x, y, r * 1.5 * ease.outCubic(seg(u, 0, 0.6)), C, 1 - seg(u, 0.05, 0.65), K); shift(p, x, y, (q) => { plume(q, seg(u, 0.16, 1), r * 0.42, r * 1.05, SMOKE, o.seed, max(6, round(r / 4)), r / 52); fireburst(q, seg(u, 0, 0.7), r * 0.9, C, o.seed); }); hitStar(p, x, y - r * 0.3, r * 1.1, seg(u, 0, 0.2), C); sparks(p, x, y - r * 0.3, seg(u, 0, 0.75), 14, r * 1.4, C, o.seed); };
/** A clenched fist of fire seen from the side, knuckles to the right, flames streaming off the wrist. */
const fist = (p, x, y, s, C, t) => {
  const M = placer(x, y, s).all, T = [], S = [C[0], C[1], C[2], C[3], C[4]]; flames(p, [[-12, 0, 74, 15, 0], [-10, -9, 52, 9, 0.3], [-10, 9, 48, 9, 0.6], [2, -15, 30, 6, 0.8], [0, 15, 26, 6, 0.1]].map(([a, b, l, w, o]) => [x + a * s, y + b * s, l * s * (0.92 + 0.12 * pulse(t, 7, o)), w * s, o, -PI / 2]), C, t * 9);
  T.push(limb(M([[-22, 1], [-6, 0]]), (u) => (9 + 3 * u) * s, S, { tone: 1 }), mass(soft(M([[-13, -11], [0, -17], [13, -16], [17, -4], [16, 10], [6, 16], [-9, 13], [-15, 2]]), 1), S, { w: 8 * s, tone: 2 }));
  for (let i = 3; i >= 0; i--) T.push(limb(M([[7 - abs(i - 1.2), -11.5 + i * 7.4], [17 - abs(i - 1.2) * 1.4, -11 + i * 7.2]]), 4.6 * s, S, { tone: 3 }), limb(M([[18 - abs(i - 1.2) * 1.4, -10 + i * 7.2], [12, -7.6 + i * 6.8]]), 3.4 * s, S, { tone: 2 }));
  T.push(limb(soft(M([[-7, 9], [2, 7], [11, 3], [16, 5]]), 1, false), (u) => (5 - 0.9 * u) * s, S, { tone: 3 })); sculpt(p, T, S[0]); p.polyline(M([[-8, -8], [-3, -4], [-6, 1], [-1, 4]]), C[4]); p.polyline(M([[1, -12], [3, -7], [0, -4]]), C[4]); p.glow(x, y, 44 * s, C[3], 0.4);
};

export const HOA = {
  "searing-flame": { d: 1.6, size: [192, 104], origin: [30, 76], hit: 0.32, aim: "aimed", desc: "A gout of fire is thrown to the right and clings to its target, burning on.",
    paint(p, t, C, o) {
      const u = seg(t, 0.03, 0.32), x = lerp(10, 122, u), y = -17 - 12 * sin(PI * u); if (t < 0.32) { stain(p, x, 0, 9, INK, 0.33); const A = -PI / 2 + 0.36 * cos(PI * u), z = min(1, u * 6); flames(p, [[0, 0, 46, 9, 0], [-1, -4, 30, 5.4, 0.35], [-1, 4, 32, 5.4, 0.7]].map(([a, b, l, w, o]) => [x + a, -17 - 12 * sin(PI * u) + b, l * z, w * z, o, A]), C, t * 9); p.glow(x, y, 26, C[3], 0.5); }
      for (let i = 0; i < 12; i++) { const v = seg(t, 0.08 + i * 0.02, 0.3 + i * 0.025); if (v > 0 && v < 1) p.rect(round(14 + i * 9), round(-20 + 14 * v), v < 0.5 ? 2 : 1, 1, C[v < 0.5 ? 4 : 2]); }
      const k = hold(t, 0.3, 0.4, 0.68, 0.97); if (k > 0) shift(p, 122, 0, (q) => { stain(q, 0, 1, 20 * k, C[0], 0.5); pyre(q, t, 0, 1, 16, 40, C, k); q.glow(0, -14, 34, C[3], 0.45 * k); }); sparks(p, 122, -14, seg(t, 0.32, 0.6), 12, 32, C, o.seed);
      for (let i = 0; i < 10; i++) { const v = seg(t, 0.4 + i * 0.03, 0.62 + i * 0.03); if (v > 0 && v < 1) p.px(108 + 28 * rand(i, 2, 1) + 3 * sin(v * 9), -10 - 46 * v, C[v < 0.6 ? 4 : 2]); }
    } },
  "bone-burner": { d: 1.9, size: [104, 112], origin: [52, 84], hit: 0.3, aim: "target", desc: "Fire sinks into the target until its very bones glow through.",
    paint(p, t, C, o) {
      const k = hold(t, 0.04, 0.24, 0.76, 0.97), x = hold(t, 0.28, 0.36, 0.62, 0.74); stain(p, 0, 1, 24 * k, C[0], 0.5); for (let i = 0; i < 9; i++) { const a = i * TAU / 9, v = ease.inQuad(seg(t, 0.02, 0.26)); if (v < 1) flameLick(p, cos(a) * lerp(38, 7, v), sin(a) * lerp(38, 7, v) * K, 9, 3 * cos(a), C, C); }
      pyre(p, t, 0, 0, 19, 52, C, k);
      if (x > 0.05) { p.each(-9, -32, 9, 1, (X, Y, sx, sy) => { if (person(X, Y)) p.blendPx(sx, sy, C[0], x > 0.5 ? 5 / 6 : 0.5); }); const b = x > 0.5 ? C[4] : C[3]; p.glow(0, -16, 26, C[3], 0.6 * x);
        p.ellipse(0, -25, 5, 4.6, b); p.rect(-3, -22, 6, 3, b); for (const s of [-1, 1]) p.rect(s * 2 - 1, -26, 2, 2, C[0]); for (const i of [-2, 0, 2]) p.px(i - 0.5, -20, C[1]); p.line(0, -18, 0, -8, b); for (const y of [-17, -15, -13]) { p.line(-4, y, 4, y, b); } p.line(-3, -8, 3, -8, b); for (const s of [-1, 1]) { p.line(s * 5, -17, s * 6, -11, b); p.line(s * 2, -7, s * 3, -1, b); } }
      for (let i = 0; i < 5; i++) { const a = 0.4 + i * PI / 7; flameLick(p, cos(a) * 15 * k, 2 + sin(a) * 4, (11 + 4 * pulse(t, 6, i * 0.37)) * k, 2 * pulse(t, 4, i / 3), C, C); } const h = seg(t, 0.62, 0.98); chips(p, 0, -6, h, 9, 26, ramp(["#4a3a4a", "#937f7c", "#cbb99c", "#efe2bd", "#fffbe6"]), 2, 26, 2); motes(p, t * 2, 8, 18, 40, C, 3, k);
    } },
  "flame-burst": { d: 1.4, size: [232, 136], origin: [32, 100], hit: 0.36, aim: "aimed", desc: "A seed of fire streaks to the right, swells, and blows up in rings of flame.",
    paint(p, t, C, o) {
      const u = ease.inQuad(seg(t, 0.03, 0.3)), x = lerp(10, 130, u), sw = seg(t, 0.28, 0.36); if (t < 0.36) { comet(p, x, -17, 7 + 8 * sw, 34 * min(1, u * 6) * (1 - 0.4 * sw), 0, C, t * 9); const Z = (5 + 7 * sw) * (0.88 + 0.12 * pulse(t, 20)); p.ellipse(x, -17, Z, Z, C[4]); if (sw) gather(p, 130, -17, min(0.99, sw), 12, 34, C); p.glow(x, -17, 26 + 14 * sw, C[3], 0.6); stain(p, x, 0, 8 + 8 * sw, INK, 0.33); return; }
      const h = seg(t, 0.36, 1); stain(p, 130, 1, 34 * (1 - h), INK, 0.5); burst(p, 130, -4, h, 44, C, o); burst(p, 112, 4, seg(h, 0.14, 0.75), 22, C, o); burst(p, 150, -14, seg(h, 0.2, 0.85), 24, C, { seed: 5 }); chips(p, 130, 0, seg(h, 0, 0.7), 10, 56, EARTH, 3, 44, 3); const s = seg(h, 0.35, 1); if (s > 0 && s < 1) cloud(p, Array.from({ length: 7 }, (_, i) => [130 + (i - 3) * 9 * (0.6 + s), -24 - 26 * s - 8 * rand(i, 1, 2), 9 * (1 - s) * (0.7 + 0.5 * rand(i, 3, 3))]), ROCK, 4 / 6);
    } },
  "blazing-fist": { pal: CRIMSON, d: 1.4, size: [336, 144], origin: [102, 98], hit: 0.5, aim: "aimed", desc: "A giant fist of flame forms at the caster's shoulder and drives across to the right.",
    paint(p, t, C, o) {
      const f = ease.outBack(seg(t, 0.02, 0.22)), u = ease.inCubic(seg(t, 0.26, 0.5)), h = seg(t, 0.5, 1), x = lerp(lerp(14, 2, seg(t, 0.12, 0.26)), 138, u); if (t < 0.24) gather(p, 14, -30, seg(t, 0, 0.24), 14, 44, C);
      if (t < 0.56) { const k = f * (1 - seg(t, 0.51, 0.56)); if (k > 0.1) { stain(p, x, 2, 26 * k, INK, 0.33); fist(p, x, -28, 1.15 * k, C, t); if (u > 0.2) for (let i = 0; i < 7; i++) p.line(x - 60 - i * 7, -48 + i * 7, x - 36 - i * 3, -48 + i * 7, C[i % 2 ? 3 : 2]); } }
      if (h > 0) { shift(p, 156, 0, (q) => { cracks(q, 0, 0, 40 * (1 - seg(h, 0.55, 0.95)), 9, C[h < 0.5 ? 3 : 1], 2); burst(q, 0, -14, h, 46, C, o); dust(q, 0, 0, seg(h, 0.05, 0.8), 50); }); }
    } },
  "fire-fissure": { pal: CRIMSON, d: 1.7, size: [208, 128], origin: [28, 98], hit: 0.22, aim: "aimed", desc: "A blow on the ground splits it open to the right, and fire jets out of the crack.",
    paint(p, t, C, o) {
      const g = ease.outQuad(seg(t, 0.06, 0.4)), q = 1 - ease.inQuad(seg(t, 0.74, 0.98)), P = Array.from({ length: 13 }, (_, i) => [8 + i * 12 + 5 * (rand(i, 1, 7) - 0.5), (rand(i, 2, 7) - 0.5) * 15]), n = P.length * g; floorRing(p, 4, 0, 30 * ease.outCubic(seg(t, 0.02, 0.22)), C, 1 - seg(t, 0.03, 0.22), K); chips(p, 4, 0, seg(t, 0.02, 0.3), 7, 20, EARTH, 2, 20, 2.4);
      for (const [w, c] of [[8, INK], [5, C[1]], [2.6, C[3]], [1, C[4]]]) for (let i = 1; i < n; i++) p.beam(...P[i - 1], ...P[i], max(0.5, w * q), c);
      for (let i = 1; i < 12; i += 2) { const a = 0.1 + i * 0.028, k = hold(t, a, a + 0.08, 0.5 + i * 0.012, 0.72 + i * 0.016); if (k < 0.04) continue; const [x, y] = P[i], H = (42 + 22 * rand(i, 5, o.seed) + 7 * pulse(t, 7, i * 0.3)) * k; pyre(p, t, x, y, 8.5 * (0.6 + 0.4 * k), H * 1.15, C, k, i); p.glow(x, y - 14, 24, C[3], 0.4 * k); chips(p, x, y, seg(t, a, a + 0.3), 3, 14, ROCK, i, 26, 2.2); }
      for (let i = 0; i < 14; i++) { const v = seg(t, 0.2 + i * 0.03, 0.44 + i * 0.03); if (v > 0 && v < 1) p.px(16 + 140 * rand(i, 1, 3) + 4 * sin(v * 8 + i), -20 - 60 * v, C[v < 0.5 ? 4 : 2]); }
    } },
  "nine-palace-fire": { pal: CRIMSON, d: 2, size: [184, 144], origin: [92, 92], hit: 0.52, aim: "area", desc: "Nine squares of the magic square light up in its order on the ground, then all erupt at once.",
    paint(p, t, C, o) {
      const ord = [4, 9, 2, 3, 5, 7, 8, 1, 6], at = (i) => [((i % 3) - 1) * 42, (floor(i / 3) - 1) * 21], hit = seg(t, 0.52, 1), q = 1 - seg(t, 0.82, 0.98);
      for (let i = 0; i < 9; i++) { const [x, y] = at(i), a = (ord[i] - 1) * 0.044, k = seg(t, a, a + 0.06) * q; if (k <= 0) continue; const S = [[x - 18 * k, y], [x, y - 9 * k], [x + 18 * k, y], [x, y + 9 * k]]; p.each(x - 19, y - 10, x + 19, y + 10, (X, Y, sx, sy) => { const d = abs(X - x) / 18 + abs(Y - y) / 9; if (d < k) p.blendPx(sx, sy, d < 0.45 ? C[2] : C[1], (t < a + 0.12 ? 5 : 3) / 6); }); p.polyline([...S, S[0]], C[t < a + 0.12 ? 4 : 3]); if (hit <= 0) { flameLick(p, x, y + 1, 7 + 2 * pulse(t, 9, i / 3), pulse(t, 7, i * 0.2) * 2, C, C); } }
      if (hit > 0) for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8]) { const [x, y] = at(i), a = 0.02 * ((i * 5) % 9), k = hold(hit, a, a + 0.12, 0.42, 0.8), H = (i === 4 ? 66 : 44) * k; if (k < 0.04) continue; pyre(p, t, x, y, i === 4 ? 15 : 11, i === 4 ? 78 : 40, C, k, i); p.glow(x, y - 12, 26, C[3], 0.35 * k); }
      if (hit > 0) { floorRing(p, 0, 0, 88 * ease.outCubic(seg(hit, 0, 0.5)), C, 1 - seg(hit, 0.05, 0.5), K); sparks(p, 0, -20, seg(hit, 0.02, 0.8), 18, 84, C, o.seed); }
    } },
  "flame-rain": { pal: SOLAR, d: 2, size: [256, 232], origin: [112, 184], hit: 0.14, aim: "area", desc: "Fire pours down over the battlefield like rain, splashing where each drop lands.",
    paint(p, t, C, o) {
      const N = 34, L = []; for (let i = 0; i < N; i++) L.push([(rand(i, 1, o.seed) - 0.5) * 176, (rand(i, 2, o.seed) - 0.5) * 60, 0.02 + (i / N) * 0.66 + 0.02 * rand(i, 3, 1), i]); L.sort((a, b) => a[1] - b[1]);
      for (const [x, y, a, i] of L) { const u = seg(t, a, a + 0.12), v = seg(t, a + 0.12, a + 0.32); if (u > 0 && u < 1) { const X = x + 34 * (1 - u), Y = y - 128 * (1 - u), s = i % 4 ? 1 : 1.6; stain(p, x, y, 6 * u * s, INK, 0.33); comet(p, X, Y, 4.2 * s, 27 * s * min(1, u * 5), 1.83, C, t * 12 + i * 0.3); }
        else if (v > 0 && v < 1) { stain(p, x, y, 8 * (1 - v * v), INK, 0.5); floorRing(p, x, y, 3 + 12 * v, C, 1 - v, K); const s = (i % 4 ? 11 : 17) * sin(PI * min(1, v * 0.8 + 0.2)); i % 4 ? flames(p, [[x, y, s * 1.25, s * 0.34, i / 7, 0], [x - s * 0.36, y, s * 0.7, s * 0.24, i / 3, 0], [x + s * 0.36, y, s * 0.74, s * 0.24, i / 5, 0]], C, t * 10) : pyre(p, t, x, y, s * 0.6, s * 1.6, C, 1, i); if (v < 0.3) hitStar(p, x, y - 2, i % 4 ? 12 : 22, v / 0.3, C, 7); sparks(p, x, y - 2, v, 5, 13, C, i, 0.7); } }
    } },
  "hellfire-meteor": { pal: CRIMSON, d: 2.4, size: [240, 296], origin: [120, 229], hit: 0.46, aim: "target", desc: "A huge rock out of hell, cracked with lava, bears down slowly and flattens everything under it.",
    paint(p, t, C, o) {
      const u = seg(t, 0, 0.46), h = seg(t, 0.46, 1), k = u ** 3, R = 31, y = lerp(-152, -20, k), x = lerp(26, 0, k); sigil(p, 0, 0, 66, C, t * 2, seg(t, 0, 0.2) * (1 - seg(t, 0.5, 0.6)), 8, 3); stain(p, 0, 0, 14 + 34 * u, INK, 0.5 * (h > 0 ? 1 - seg(h, 0.6, 1) : 1));
      if (h > 0) { const m = 1 - seg(h, 0.6, 0.96); p.ellipse(0, 1, 46 * m, 46 * m * K, (d) => (d > 0.86 ? C[0] : d > 0.7 ? C[1] : d > 0.42 + 0.1 * pulse(t, 6) ? C[2] : C[3])); cracks(p, 0, 0, 92 * m, 14, C[h < 0.4 ? 3 : 2], 6); }
      if (h < 0.12) { const s = ease.outBack(seg(t, 0, 0.12)) * (1 - seg(h, 0.05, 0.12)); if (h <= 0) { const A = 0.42, l = (58 + 50 * k) * s; flames(p, [[0, 0, 1, 25, 0], [-16, -8, 0.62, 13, 0.3], [17, 4, 0.66, 13, 0.6], [-24, 6, 0.36, 9, 0.8], [25, 14, 0.4, 9, 0.1]].map(([a, b, m, w, o]) => [x + a * s, y + b * s, 18 + l * m * (0.92 + 0.14 * pulse(t, 9, o)), w * s, o, A]), C, t * 9); } const pts = Array.from({ length: 13 }, (_, i) => { const a = i * TAU / 13; return [x + cos(a) * R * (0.88 + 0.2 * rand(i, 3, 5)) * s, y + sin(a) * R * (0.88 + 0.2 * rand(i, 4, 5)) * s]; });
        shape(p, pts, (X, Y) => { const n = noise2((X - x) / 9, (Y - y) / 9, 4), l = -(X - x) * 0.4 - (Y - y); return abs(n) < 0.09 ? C[4] : abs(n) < 0.17 ? C[3] : l < -25 ? C[2] : l > 16 ? ROCK[3] : l > 0 ? ROCK[2] : ROCK[1]; }, ROCK[0]); for (const a of [-1, 1]) shape(p, [[x + a * 4, y + 3], [x + a * 17, y - 5], [x + a * 14, y + 6]], C[4], ROCK[0]); shape(p, [[x - 13, y + 12], [x - 6, y + 10], [x, y + 13], [x + 6, y + 10], [x + 13, y + 12], [x + 6, y + 20], [x - 6, y + 20]], C[4], ROCK[0]); p.glow(x, y, 62, C[2], 0.5); }
      if (h > 0) { for (const [r, a] of [[112, 0], [84, 0.1]]) floorRing(p, 0, 0, r * ease.outCubic(seg(h, a, a + 0.45)), C, 1 - seg(h, a, a + 0.45), K); const b = seg(h, 0, 0.62); plume(p, seg(h, 0.12, 0.9), 34, 88, SMOKE, 3, 18, 1.3); fireburst(p, b, 74, C, 3, 15); hitStar(p, 0, -10, 86, seg(h, 0, 0.18), C, 12); chips(p, 0, 0, seg(h, 0, 0.7), 18, 98, ROCK, 3, 86, 6); dust(p, 0, 0, seg(h, 0.05, 0.85), 92, undefined, 18, 8); if (h > 0.3) burning(p, t, 12, 40, 13, C, 1 - seg(h, 0.55, 0.92)); p.glow(0, -10, 96, C[3], 0.55 * (1 - h)); }
    } },
  "thousand-petal-blaze": { pal: SOLAR, d: 2.4, size: [216, 184], origin: [108, 128], hit: 0.42, aim: "area", desc: "A lotus of fire opens petal by petal, blazes, and scatters a thousand burning petals.",
    paint(p, t, C, o) {
      const g = ease.outCubic(seg(t, 0.02, 0.42)), q = 1 - ease.inQuad(seg(t, 0.52, 0.72)); stain(p, 0, 2, 52 * hold(t, 0, 0.3, 0.6, 0.95), C[0], 0.34); sigil(p, 0, 0, 58 * g, C, t, seg(t, 0, 0.25) * (1 - seg(t, 0.6, 0.8)), 8, 3);
      if (q > 0.03) { p.glow(0, -18, 70, C[3], 0.5 * g * q); for (const [n, l, w, a0, tone, open, y0] of [[9, 54, 9.5, 0, 2, 0.18, -4], [8, 45, 9, 0.35, 3, 0.55, -7], [6, 36, 8, 0, 3, 0.95, -9], [4, 26, 6.5, 0.4, 4, 1.35, -10]]) { const P = []; for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, up = lerp(1.5, open, g); P.push([cos(a) * cos(up), sin(a) * cos(up) * K - sin(up), sin(a)]); } P.sort((a, b) => a[2] - b[2]); for (const [dx, dy] of P) { const m = hypot(dx, dy); petal(p, 0, y0, atan(dy, dx), l * m * min(1, g * 1.4) * q, w * min(1, g * 1.6) * q, C, tone); } } ball(p, 0, -15, 6.5 * g * q, 5.5 * g * q, C, { bias: 0.6 }); glint(p, 0, -16, round(8 * g * q), C[4]); }
      const N = 64; for (let i = 0; i < N; i++) { const a0 = 0.4 + 0.22 * rand(i, 1, o.seed), v = seg(t, a0, a0 + 0.36); if (v <= 0 || v >= 1) continue; const a = i * 2.4 + v * 1.6, r = (20 + 78 * rand(i, 2, o.seed)) * ease.outCubic(v), x = cos(a) * r, y = sin(a) * r * 0.55 - 16 - 40 * rand(i, 3, 2) * sin(PI * v) + 14 * v * v; petal(p, x, y, a + v * 9, (i % 3 ? 7 : 11) * (1 - v * v * 0.8), (i % 3 ? 2 : 3.2) * abs(cos(v * 11 + i)) + 0.5, C, 3); } floorRing(p, 0, 0, 92 * ease.outCubic(seg(t, 0.42, 0.72)), C, 1 - seg(t, 0.45, 0.72), K); sparks(p, 0, -18, seg(t, 0.42, 0.8), 20, 90, C, 3, 0.7);
    } },
};
function atan(y, x) { return Math.atan2(y, x); }
