// Băng, ice. Creeping Ice freezes white and pale, Ice Lock binds in steel blue, Frozen Coffin is deep indigo ice.
import { abs, chain, chips, cos, cracks, cut, dust, ease, floor, floorRing, gather, ghost, glint, hitStar, hold, INK, K, lerp, max, min, noise2, PI, pulse, ramp, rand, round, seg, shape, shift, sigil, sin, soft, sparks, spike, stain, TAU, tube, veil, WHITE } from "./kit.js";

const LOCK = ["#1e2f58", "#3f68a0", "#6fa3cf", "#b2d9ea", "#f6ffff"], TOMB = ["#1c1f52", "#3a4c9c", "#5f8ad6", "#98d0f4", "#f0ffff"];
/** Frost lying on the ground: a ragged patch with a bright edge and fern veins; k grows it, gone eats it from the middle. */
const frost = (p, x, y, r, C, k, gone = 0, n = 9, seed = 3) => {
  const R = r * k; if (R < 3) return;
  p.each(x - R * 1.2, y - R * K * 1.2, x + R * 1.2, y + R * K * 1.2, (X, Y, sx, sy) => { const dx = (X - x) / R, dy = (Y - y) / (R * K), d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), e = 0.84 + 0.13 * noise2(cos(a) * 2.6 + seed, sin(a) * 2.6, 7) + 0.09 * sin(a * n); if (d > e || d < gone * 1.05 + 0.2 * gone * noise2(X / 6, Y / 4, seed)) return; e - d < 0.055 ? p.put(sx, sy, C[4]) : p.blendPx(sx, sy, d > e * 0.72 ? C[3] : C[2], 5 / 6); });
  for (let i = 0; i < n; i++) { const a = (i + 0.4 * rand(i, 1, seed)) * TAU / n, q = (d, s = 0) => [x + cos(a + s) * R * d, y + sin(a + s) * R * d * K]; const lo = max(0.12, gone); if (lo > 0.7) break; p.line(...q(lo), ...q(0.78), C[4]); for (const d of [0.38, 0.58]) if (d > lo) for (const s of [-1, 1]) p.line(...q(d), ...q(d + 0.17, s * 0.3), C[3]); }
};
/** A block of clear ice: faceted, with somebody or nothing inside. pts is its outline. */
const block = (p, pts, x, C, deep = 3) => { veil(p, pts, (X, Y) => { const q = X - x + (Y % 97) * 0.12, f = floor((X - x) * 0.13 + Y * 0.05 + 40); return [f % 3 === 0 ? C[4] : q < 0 ? C[3] : C[2], f % 3 === 0 ? 4 : q < 0 ? deep : deep + 1]; }); p.polyline([...pts, pts[0]].map(([a, b]) => [a + 1, b]), C[1]); p.polyline([...pts, pts[0]], C[4]); };
const COFFIN = [[-7, -46], [7, -46], [14, -33], [9, 0], [-9, 0], [-14, -33]];
/** A coffin of ice standing on its foot at (x, y): s its scale, lid 0 (off) .. 1 (shut), clear shows who is inside. */
const coffin = (p, x, y, s, C, { a = 0, lid = 1, clear = false, dx = 0 } = {}) => {
  const ca = cos(a), sa = sin(a), at = (X, Y) => [x + (X * ca - Y * sa) * s, y + (X * sa + Y * ca) * s], P = COFFIN.map((q) => at(...q));
  shape(p, [at(-7, -46), at(-4, -50), at(11, -50), at(18, -36), at(13, -3), at(9, 0)], (X) => (X > x ? C[1] : C[3]), C[0]);
  if (lid < 1) { shape(p, P, C[1], C[0]); if (!clear) return; }
  if (lid <= 0) return; const L = COFFIN.map(([X, Y]) => at(X * 0.98 + dx, Y)), face = (X, Y) => { const u = ((X - x) * ca + (Y - y) * sa) / s - dx, v = (-(X - x) * sa + (Y - y) * ca) / s, w = v < -33 ? 7 + (v + 46) * 0.54 : 14 + (v + 33) * -0.152, e = min(w - abs(u), v + 46, -v); return { u, v, e }; };
  const tone = (X, Y) => { const { u, v, e } = face(X, Y); if (e < 2.6) return u + v * 0.3 < -10 ? C[4] : u > 3 ? C[2] : C[3]; if (abs(u) < 1.3 && v < -9 && v > -41) return C[4]; if (abs(v + 31) < 1.3 && abs(u) < 7.5) return C[4]; if (e < 3.8) return C[1]; return (floor((u - v * 0.5 + 60) / 7) & 3) === 0 ? C[3] : C[2]; };
  if (clear) { veil(p, L, (X, Y) => { const q = face(X, Y); return [tone(X, Y), q.e < 3.8 ? 6 : 4]; }); p.polyline([...L, L[0]], C[0]); } else shape(p, L, tone, C[0]);
};
const shatter = (p, x, y, u, r, C, o, n = 13, h = 34) => { floorRing(p, x, 0, r * 1.2 * ease.outCubic(seg(u, 0, 0.6)), C, 1 - seg(u, 0.05, 0.65), K); chips(p, x, y, u, n, r, C, o.seed, h, 4.2); chips(p, x, y - 16, seg(u, 0, 0.85), n, r * 0.7, C, o.seed + 5, h * 0.7, 3.2); sparks(p, x, y - 14, seg(u, 0, 0.5), 12, r, C, o.seed); };

export const BANG = {
  "deep-freeze": { d: 2, size: [104, 104], origin: [52, 78], hit: 0.28, aim: "target", desc: "Frost creeps in under the target and shuts it in a block of clear ice, which holds, cracks and shatters.",
    paint(p, t, C, o) {
      const g = ease.outBack(seg(t, 0.16, 0.3)), h = seg(t, 0.74, 1); frost(p, 0, 0, 32, C, ease.outCubic(seg(t, 0, 0.24)), seg(t, 0.78, 0.98));
      if (t < 0.24) gather(p, 0, -14, max(0.01, seg(t, 0, 0.24)), 14, 40, C);
      if (g > 0.05 && h <= 0) { const j = t > 0.66 ? round(pulse(t, 22)) : 0, P = [[-15, 1], [-18, -14], [-13, -31], [-3, -41], [9, -35], [16, -20], [15, -1], [4, 5]].map(([x, y]) => [x * g + j, y * g]); block(p, P, j, C); p.line(-3 + j, -40 * g, -6 + j, -22 * g, C[4]); p.line(-6 + j, -22 * g, -14 + j, -13 * g, C[4]); p.line(-6 + j, -22 * g, 3 + j, 4 * g, C[3]);
        for (const [x, y, H, w, l] of [[-15, 3, 15, 4, -0.3], [15, 3, 18, 4.4, 0.3], [-5, 6, 10, 3.6, -0.15], [8, 6, 12, 3.6, 0.2]]) spike(p, x + j, y, H * g, w, l, C); const v = seg(t, 0.34, 0.5); if (v > 0 && v < 1) for (let i = 0; i < 3; i++) p.line(-14 + 30 * v + i, -6 - 24 * v, -8 + 30 * v + i, -22 - 12 * v, WHITE);
        if (t > 0.58) cracks(p, j, -20, 22 * seg(t, 0.58, 0.7), 7, WHITE, 4); for (let i = 0; i < 3; i++) if (sin((t * 5 + i / 3) * TAU) > 0.5) glint(p, -12 + i * 12, -32 + i * 7, 2, C[4]); }
      if (t > 0.26 && t < 0.4) { hitStar(p, 0, -18, 30, seg(t, 0.26, 0.4), C); } shatter(p, 0, 0, h, 36, C, o);
    } },
  "ice-shell": { d: 2, size: [120, 128], origin: [58, 82], hit: 0.34, aim: "target", desc: "Plates of ice fly in and close over the target one by one, a coat it cannot move in.",
    paint(p, t, C, o) {
      const out = seg(t, 0.78, 1), L = [[-6, -25, 8, 0], [6, -25, 8, 1], [0, -31, 8, 2], [-7, -15, 9, 3], [7, -15, 9, 4], [0, -18, 9, 5], [-5, -5, 8, 6], [5, -5, 8, 7], [0, -9, 8, 8]]; frost(p, 0, 0, 22, C, ease.outCubic(seg(t, 0.05, 0.4)), seg(t, 0.8, 1), 7);
      const f = ease.outQuad(seg(t, 0.06, 0.4)); if (out <= 0) ghost(p, 0, 0, (X, Y) => (Y > -32 * f ? [X < 0 ? C[3] : C[2], 4] : 0));
      for (const [x, y, r, i] of L) { const a = 0.03 + i * 0.03, u = ease.inQuad(seg(t, a, a + 0.14)); if (seg(t, a, a + 0.02) <= 0) continue; const b = Math.atan2(y + 16, x || (i % 2 ? 1 : -1)), d = 42 * (1 - u), v = seg(out, i * 0.03, 0.7 + i * 0.03), X = x + cos(b) * d + x * 1.7 * v, Y = y + sin(b) * d + 40 * v * v - 12 * v, s = r * (0.55 + 0.45 * u) * (1 - v); if (s < 1) continue; const q = (1 - u) * 4 + v * 5 + x * 0.03, e = x < 0 ? -1 : 1; shape(p, [[-0.75, -0.7], [0.1, -1.25], [0.85, -0.6], [0.7, 0.5], [0, 1.35], [-0.65, 0.6]].map(([m, n]) => [X + (m * e * cos(q) - n * sin(q)) * s, Y + (m * e * sin(q) + n * cos(q)) * s]), (m, n) => { const c = (m - X) * cos(q) + (n - Y) * sin(q), g = -(m - X) * sin(q) + (n - Y) * cos(q); return g < -s * 0.55 ? C[4] : c < -s * 0.05 ? (g < s * 0.3 ? C[4] : C[3]) : g < 0 ? C[3] : C[2]; }, C[1]); const z = seg(t, a + 0.14, a + 0.22); if (z > 0 && z < 1) sparks(p, X, Y, z, 6, 14, C, i, 1); }
      if (t > 0.4 && out <= 0) for (const [x, y, l] of [[-9, -12, 6], [-4, -1, 4], [9, -12, 7], [5, -2, 4], [0, -22, 4]]) { const k = l * seg(t, 0.4, 0.55); if (k > 1) p.poly([[x - 1.6, y], [x + 1.6, y], [x, y + k + 2]], C[4]); } hitStar(p, 0, -17, 28, seg(t, 0.42, 0.54), C); for (let i = 0; i < 4; i++) { const v = seg(t, 0.5 + i * 0.06, 0.62 + i * 0.06); if (v > 0 && v < 1) glint(p, -8 + 6 * i, -30 + ((i * 11) % 26), sin(PI * v) > 0.6 ? 3 : 1, C[4]); }
    } },
  "frost-field": { d: 2.2, size: [208, 120], origin: [104, 74], hit: 0.12, aim: "area", desc: "Ice races out across the ground from the caster's feet, crystals pushing up behind its edge.",
    paint(p, t, C, o) {
      const g = ease.outCubic(seg(t, 0.03, 0.42)), z = ease.inQuad(seg(t, 0.72, 0.97)); frost(p, 0, 0, 92, C, g, z, 13); if (t < 0.5) floorRing(p, 0, 0, 96 * g, C, 1 - seg(t, 0.2, 0.5), K);
      const S = Array.from({ length: 30 }, (_, i) => { const a = i * 2.4, r = 20 + 68 * Math.sqrt((i + 0.5) / 30); return [cos(a) * r, sin(a) * r * K, r, i]; }).sort((a, b) => a[1] - b[1]);
      for (const [x, y, r, i] of S) { const a = 0.05 + 0.0032 * r, b = 0.66 + 0.002 * r, k = ease.outBack(seg(t, a, a + 0.1)) * (1 - ease.inQuad(seg(t, b, b + 0.12))), H = 7 + 21 * rand(i, 2, 4) ** 2; spike(p, x, y, H * k, 1.9 + H * 0.09, 0.3 * x / 90, C); if (i % 2) spike(p, x + 5, y + 2, H * 0.55 * k, 2.4, 0.3, C); const v = seg(t, a, a + 0.16); if (i % 3 === 0) chips(p, x, y, v, 3, 9, C, i, 14, 1.8); }
      for (let i = 0; i < 9; i++) { const v = (t * 2.2 + i / 9) % 1, k = hold(t, 0.3, 0.45, 0.65, 0.8); if (k > 0.2) p.line(-80 + i * 20, 6 * sin(i * 2) - 22 * v, -80 + i * 20 + 3, 6 * sin(i * 2) - 22 * v, C[v < 0.6 ? 4 : 3]); }
    } },
  "ice-chains": { pal: LOCK, d: 2, size: [152, 112], origin: [76, 78], hit: 0.26, aim: "target", desc: "Four chains of ice leap out of rune points on the ground, wrap the target and pull tight.",
    paint(p, t, C, o) {
      const q = 1 - ease.inQuad(seg(t, 0.78, 0.96)), T = t > 0.3 ? 0 : 1, A = [[-56, -14], [56, -14], [-50, 16], [52, 16]], front = [];
      for (const [i, [x, y]] of A.entries()) { sigil(p, x, y, 13 * q, C, t * 6 + i, seg(t, 0, 0.12), 5, 2); const k = ease.outQuad(seg(t, 0.08 + i * 0.02, 0.24 + i * 0.02)) * q; if (k < 0.05) continue; const s = x < 0 ? -1 : 1, sag = 12 * (1 - seg(t, 0.26, 0.34)) + (t > 0.34 ? 1.4 * pulse(t, 14, i / 4) : 0), pts = []; for (let j = 0; j <= 8; j++) { const v = j / 8; pts.push([lerp(x, s * 6, v), lerp(y, -11 - i * 3, v) + sin(PI * v) * (sag - 14 * (1 - seg(t, 0.1, 0.3)))]); } (i < 2 ? chain(p, pts, C, k) : front.push([pts, k])); }
      const w = seg(t, 0.22, 0.36) * q; if (w > 0) for (const y of [-21, -14, -7]) { const pts = Array.from({ length: 13 }, (_, j) => { const a = PI - j * PI / 12; return [cos(a) * (9.5 + 0.7 * pulse(t, 9, y)), y + sin(a) * 4]; }); chain(p, pts, C, w); } for (const [pts, k] of front) chain(p, pts, C, k);
      hitStar(p, 0, -14, 28, seg(t, 0.32, 0.44), C); if (t > 0.34) sparks(p, 0, -14, seg(t, 0.34, 0.6), 10, 30, C, o.seed); const e = seg(t, 0.78, 1); chips(p, 0, -6, e, 12, 34, C, 3, 24, 2.4);
    } },
  "bone-crushing-chains": { pal: LOCK, d: 2, size: [144, 128], origin: [72, 92], hit: 0.56, aim: "target", desc: "A coil of heavy frozen chain winds up round the target, squeezes twice and grinds it to splinters.",
    back(p, t, C) { this.coil(p, t, C, false); },
    coil(p, t, C, front) {
      const u = ease.outQuad(seg(t, 0.04, 0.34)), sq = hold(t, 0.38, 0.42, 0.45, 0.5) * 0.35 + ease.inCubic(seg(t, 0.5, 0.56)) * 0.6, q = seg(t, 0.56, 0.6); if (u <= 0 || q >= 1) return; const R = lerp(34, 18, u) * (1 - sq), n = 4.2, N = 74;
      for (let i = 0; i < N * u; i++) { const a = i / N * n * TAU + t * 5 * (1 - seg(t, 0.34, 0.4)), s = sin(a), y = 3 - 34 * i / N, x = cos(a) * R; if (s > 0 !== front) continue; const D = front ? C : [C[0], C[0], C[1], C[2], C[3]]; if (i % 2) { p.ellipse(x, y + s * R * 0.32, 4, 3.4, D[0]); p.ellipse(x, y + s * R * 0.32, 3.2, 2.6, (d, b) => (d < 0.42 ? D[0] : sin(b) < 0 ? D[4] : D[3])); } else p.beam(x - 2, y + s * R * 0.32, x + 2, y + s * R * 0.32, 2.4, D[2]); }
    },
    paint(p, t, C, o) {
      const h = seg(t, 0.56, 1); stain(p, 0, 0, 30 * hold(t, 0, 0.2, 0.7, 0.98), C[0], 0.5); frost(p, 0, 0, 30, C, seg(t, 0, 0.3), seg(t, 0.7, 0.95), 8); this.coil(p, t, C, true);
      for (const [a, b] of [[0.38, 0.5], [0.5, 0.58]]) { const v = seg(t, a, b); if (v > 0 && v < 1) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.line(s * (40 - 16 * v), -6 - i * 11, s * (47 - 16 * v + 4 * (i === 1)), -6 - i * 11, C[4]); }
      if (h > 0) { hitStar(p, 0, -16, 48, seg(h, 0, 0.3), C, 10); shatter(p, 0, 0, h, 52, C, o, 16, 44); for (let i = 0; i < 6; i++) { const v = seg(h, 0, 0.75), a = i * TAU / 6 + 0.4, x = cos(a) * 48 * ease.outQuad(v), y = -12 + sin(a) * 22 * v - 60 * v * (1 - v); if (v < 1) chain(p, [[x - 5 * cos(v * 9 + i), y - 5 * sin(v * 9 + i)], [x + 5 * cos(v * 9 + i), y + 5 * sin(v * 9 + i)]], C, 1 - v); } }
    } },
  "piercing-icicle": { pal: LOCK, d: 1.4, size: [264, 96], origin: [68, 64], hit: 0.42, aim: "aimed", desc: "A lance of ice grows at the caster's side, flies to the right and runs its target through.",
    paint(p, t, C, o) {
      const g = ease.outBack(seg(t, 0.04, 0.24)), u = ease.inCubic(seg(t, 0.28, 0.42)), h = seg(t, 0.42, 1), x = lerp(lerp(22, 12, seg(t, 0.16, 0.28)), 146, u) + 10 * ease.outCubic(seg(h, 0, 0.12)), y = -17; if (t < 0.24) gather(p, 16, y, max(0.01, seg(t, 0, 0.24)), 14, 34, C);
      const q = 1 - seg(h, 0.42, 0.5); if (g > 0.05 && q > 0) { const L = 58 * g, W = 7 * g, j = h > 0 && h < 0.3 ? round(pulse(h, 14)) : 0; stain(p, x - 24, 0, 22 * g, INK, 0.33, 0.2); if (u > 0.05 && h < 0.1) for (let i = 0; i < 7; i++) p.line(x - L - 8 - 60 * u * rand(i, 1, 2), y - 9 + i * 3, x - L + 6, y - 9 + i * 3, C[i % 2 ? 3 : 4]);
        shape(p, [[x + 12, y + j], [x - 14, y - W + j], [x - L * 0.6, y - W * 0.8 + j], [x - L, y - W * 1.2 + j], [x - L * 0.86, y + j], [x - L, y + W * 1.1 + j], [x - L * 0.55, y + W * 0.8 + j], [x - 12, y + W + j]], (X, Y) => { const v = Y - y - j; return v < -W * 0.34 ? C[4] : v < W * 0.18 ? C[3] : (X * 0.2 + v) % 5 < 1 ? C[3] : C[2]; }, C[0]); p.line(x - 13, y - W + 1, x + 10, y, WHITE); for (const s of [-1, 1]) for (const d of [22, 38]) shape(p, [[x - d, y + s * W * 0.7], [x - d - 9 * g, y + s * (W + 6 * g)], [x - d - 6, y + s * W * 0.7]], s < 0 ? C[4] : C[2], C[0]); }
      if (h > 0) { hitStar(p, 142, y, 40, seg(h, 0, 0.26), C); cut(p, 150, y, 0, 74, 5, seg(h, 0, 0.35), C); for (let i = 0; i < 9; i++) { const v = seg(h, 0.02, 0.4 + 0.2 * rand(i, 1, 1)), a = (rand(i, 2, 3) - 0.5) * 1.1; if (v > 0 && v < 1) p.line(158 + cos(a) * 30 * v, y + sin(a) * 34 * v, 158 + cos(a) * (30 * v + 9 * (1 - v)), y + sin(a) * (34 * v + 9 * (1 - v)), C[i % 2 ? 3 : 4]); } for (let i = 0; i < 5; i++) shift(p, 104 + i * 12, y + 8, (s) => chips(s, 0, 0, seg(h, 0.44, 0.96), 4, 13, C, i + 2, 16, 3)); }
    } },
  "falling-ice-coffin": { pal: TOMB, d: 2.1, size: [184, 256], origin: [92, 205], hit: 0.38, aim: "target", desc: "A giant coffin of ice forms overhead, tips, and comes down on its foot with all its weight.",
    paint(p, t, C, o) {
      const g = ease.outBack(seg(t, 0.02, 0.18)), u = ease.inCubic(seg(t, 0.24, 0.38)), h = seg(t, 0.38, 1), q = 1 - ease.inQuad(seg(h, 0.58, 0.86)); stain(p, 0, 0, (12 + 24 * seg(t, 0, 0.38)) * (h > 0 ? 1 - seg(h, 0.75, 1) : 1), INK, 0.5);
      if (h > 0) { frost(p, 0, 0, 74, C, ease.outCubic(seg(h, 0, 0.25)), seg(h, 0.6, 0.95), 12); cracks(p, 0, 0, 50 * q, 9, C[0], 3); } else floorRing(p, 0, 0, 40 - 12 * u, C, 0.9, K);
      if (h > 0) for (const [x, y, H, l, i] of [[-32, -8, 26, -0.35, 0], [32, -8, 24, 0.35, 1], [-22, -12, 20, -0.2, 2], [20, -13, 22, 0.2, 3]]) spike(p, x, y, H * ease.outBack(seg(h, 0.02, 0.12)) * q, 5, l, C);
      if (g > 0.05 && q > 0.04) { const y = lerp(-100 - 5 * sin(t * 20) * (1 - u), 4, u), j = h > 0 && h < 0.12 ? round(pulse(h, 20) * 2) : 0; coffin(p, j, y, 1.55 * g * (0.3 + 0.7 * q), C, { a: 0.3 * sin(PI * seg(t, 0.1, 0.3)) }); if (u > 0.05 && h <= 0) for (let i = 0; i < 6; i++) p.line(-20 + i * 8, y - 86 - 30 * rand(i, 1, 1), -20 + i * 8, y - 78, C[i % 2 ? 3 : 4]); p.glow(0, y - 34, 50, C[2], 0.35 * q); }
      if (h > 0) { for (const [x, y, H, l] of [[-38, 5, 22, -0.4], [38, 6, 25, 0.4], [-17, 13, 15, -0.2], [19, 13, 17, 0.25]]) spike(p, x, y, H * ease.outBack(seg(h, 0.02, 0.12)) * q, 5, l, C); for (const r of [84, 62]) floorRing(p, 0, 0, r * ease.outCubic(seg(h, 0, 0.45)), C, 1 - seg(h, 0.03, 0.45), K); dust(p, 0, 0, seg(h, 0.02, 0.6), 66, C, 11, 6); hitStar(p, 0, -4, 62, seg(h, 0, 0.16), C, 12); chips(p, 0, 0, seg(h, 0, 0.55), 15, 70, C, o.seed, 50, 4.2); chips(p, 0, -20, seg(h, 0.62, 1), 12, 34, C, 4, 22, 3.4); }
    } },
  "ice-coffin": { pal: TOMB, d: 2.6, size: [136, 152], origin: [68, 118], hit: 0.34, aim: "target", desc: "A coffin rises behind the target, its lid slides shut over it, and chains lock it in the cold.",
    back(p, t, C) { const g = ease.outCubic(seg(t, 0.04, 0.2)) * (1 - ease.inQuad(seg(t, 0.84, 0.98))); frost(p, 0, 0, 44, C, seg(t, 0, 0.2), seg(t, 0.85, 1), 9); if (g > 0.05) coffin(p, -2, 5, 1.05 * g, C, { lid: 0 }); },
    paint(p, t, C, o) {
      const q = 1 - ease.inQuad(seg(t, 0.84, 0.98)), u = ease.inOutQuad(seg(t, 0.2, 0.34)), h = seg(t, 0.34, 1); if (t > 0.18 && q > 0.05) { const j = h > 0 && h < 0.05 ? 1 : 0; if (u > 0) coffin(p, lerp(38, -2, u) + j, 5 - 3 * sin(PI * u), 1.05 * q, C, { a: 0.3 * (1 - u), clear: true }); }
      for (const [i, [x0, y0, x1, y1]] of [[-46, 8, 44, -40], [46, 8, -46, -40], [-46, -12, 46, -14]].entries()) { const k = ease.outQuad(seg(t, 0.4 + i * 0.035, 0.5 + i * 0.035)) * q; if (k > 0.05) { chain(p, Array.from({ length: 7 }, (_, j) => [lerp(x0, x1, j / 6), lerp(y0, y1, j / 6) + 5 * sin(PI * j / 6)]), C, k); } }
      if (t > 0.54 && q > 0.1) { const s = ease.outBack(seg(t, 0.54, 0.6)) * q; shape(p, soft([[-7, -21], [7, -21], [7, -9], [0, -4], [-7, -9]].map(([x, y]) => [x * s - 1, -14 + (y + 14) * s]), 1), (X, Y) => (X + Y < -17 ? C[4] : X < 2 ? C[3] : C[2]), C[0]); p.rect(-2, -17, 3, 3, C[0]); p.rect(-1, -14, 1, 4, C[0]); }
      hitStar(p, 0, -24, 36, seg(h, 0, 0.12), C); hitStar(p, 0, -14, 24, seg(t, 0.58, 0.66), C); if (h > 0) for (let i = 0; i < 12; i++) { const v = (t * 2 + i / 12) % 1; if (q > 0.5) p.px(-30 + 60 * rand(i, 1, 2), 8 - 40 * v, C[v < 0.6 ? 4 : 3]); } chips(p, 0, 0, seg(t, 0.86, 1), 10, 30, C, o.seed, 14, 3);
    } },
  "frozen-seal": { pal: TOMB, d: 2.8, size: [208, 216], origin: [104, 152], hit: 0.46, aim: "area", desc: "Four steles rise at the corners of a great circle, a coffin freezes in the middle, and a seal of light is pressed down on it.",
    paint(p, t, C, o) {
      const q = 1 - ease.inQuad(seg(t, 0.82, 0.97)), h = seg(t, 0.46, 1), A = [[-58, -20], [58, -20], [-60, 22], [60, 22]]; stain(p, 0, 0, 84 * hold(t, 0, 0.2, 0.84, 0.99), C[0], 0.5); sigil(p, 0, 0, 86, C, t * 1.2, seg(t, 0, 0.24) * (q > 0.5 ? 1 : 0), 8, 3); sigil(p, 0, 0, 44, C, -t * 2, seg(t, 0.1, 0.3) * (q > 0.4 ? 1 : 0), 6, 2);
      const stele = (i) => { const [x, y] = A[i], k = ease.outBack(seg(t, 0.12 + i * 0.03, 0.24 + i * 0.03)) * q; if (k < 0.05) return; const H = 40 * k; shape(p, [[x - 7, y + 3], [x - 6, y - H], [x, y - H - 8 * k], [x + 6, y - H], [x + 7, y + 3]], (X, Y) => (X < x - 3 ? C[4] : X < x + 3 ? (abs(X - x + 0.5) < 1 && (y - Y) % 11 > 3 && Y > y - H ? C[4] : (y - Y) % 11 > 8 && Y > y - H ? C[3] : C[2]) : C[1]), C[0]); p.glow(x, y - 20, 18, C[3], 0.3 * k); };
      stele(0); stele(1); const g = ease.outBack(seg(t, 0.24, 0.36)) * q; if (g > 0.05) { coffin(p, 0, 6, 1.2 * g, C, { clear: true }); }
      if (h > 0 && q > 0.1) for (let i = 0; i < 4; i++) chain(p, Array.from({ length: 8 }, (_, j) => [lerp(A[i][0], 0, j / 7), lerp(A[i][1] - 26, -26, j / 7) + 8 * sin(PI * j / 7)]), C, ease.outQuad(seg(h, 0.04, 0.16)) * q);
      stele(2); stele(3); const u = ease.inCubic(seg(t, 0.38, 0.46)), y = lerp(-122, -58, u), k = ease.outBack(seg(t, 0.28, 0.38)) * q; if (k > 0.05) { const r = 40 * k; veil(p, Array.from({ length: 24 }, (_, i) => [cos(i * TAU / 24) * r, y + sin(i * TAU / 24) * r * 0.34]), () => [C[2], 3]); for (const s of [1, 0.72]) for (let i = 0; i < 48; i++) { const a = i * TAU / 48; p.line(cos(a) * r * s, y + sin(a) * r * s * 0.34, cos(a + 0.131) * r * s, y + sin(a + 0.131) * r * s * 0.34, C[s === 1 ? 4 : 3]); } for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 3; p.line(cos(a) * r * 0.72, y + sin(a) * r * 0.245, cos(a + 2.36) * r * 0.72, y + sin(a + 2.36) * r * 0.245, C[4]); }
        if (h > 0) veil(p, [[-r, y], [r, y], [r * 0.7, 4], [-r * 0.7, 4]], (X, Y) => ((X * 0.7 + 99) % 9 < 2 ? [C[4], 3] : [C[3], 1])); p.glow(0, y, 52, C[3], 0.4 * k); }
      if (h > 0) { floorRing(p, 0, 0, 96 * ease.outCubic(seg(h, 0, 0.35)), C, 1 - seg(h, 0.02, 0.35), K); dust(p, 0, 0, seg(h, 0.02, 0.5), 74, C, 11, 5); hitStar(p, 0, -34, 54, seg(h, 0, 0.14), C, 12); } chips(p, 0, 0, seg(t, 0.84, 1), 16, 66, C, o.seed, 26, 3.4);
    } },
};
