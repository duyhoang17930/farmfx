// Spells and states redrawn on the ground plane of the skills, in place of the older side-on recipes and the plainest of
// the skills. Same entry format as skill-art.js. Three rules: one large shape carries the idea, a body is a mass in the
// steps of its ramp and never a cloud of dots, and white is kept for the moment of the hit.
import { noise2 } from "../../core/index.js";
import { embers, explode, rubble } from "./blasts.js";
import { effectOf } from "./skill-art.js";
import { archmage, grimoire, runeBand } from "./spells/arcana.js";
import { fragments } from "./spells/cosmos.js";
import { raven } from "./spells/giants.js";
import { wing } from "./spells/hours.js";
import { sculpt } from "./spells/sculpt.js";
import { abs, ball, bolt, burning, cloud, comet, cos, cracks, CREAM, dust, EARTH, ease, floor, flames, floorRing, gather, glint, hitStar, hold, hypot, INK, K, lerp, max, min, motes, petal, PI, pulse, pyre, ramp, rand, round, seg, shape, shift, sigil, sin, soft, sparks, spike, stain, TAU, tube, WHITE } from "./spells/kit.js";

const SMOKE = ramp(["#2c2531", "#4c414b", "#746669", "#a0918a", "#cdbfae"]), ROCK = ramp(["#2b1d24", "#50333a", "#7b5147", "#a87858", "#d8ab78"]), GOLD = ramp(["#6a3a24", "#b8742c", "#eab044", "#ffe08a", "#fffbe0"]), PINK = ramp(["#5a2444", "#a8406e", "#ec8ab0", "#ffc4d8", "#fff2f6"]);
const rnd = (i, k, o) => rand(i, k, o.seed ?? 1);

/** A long crystal with its point at (x, y), heading a: a lit upper face, a ridge and a dark lower one. */
function lance(p, x, y, l, w, a, C, shine = -1) {
  const c = cos(a), s = sin(a), at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  shape(p, [at(0, 0), at(-l * 0.26, -w), at(-l * 0.8, -w * 0.62), at(-l, -w * 0.1), at(-l * 0.84, w * 0.55), at(-l * 0.3, w)], (X, Y) => { const u = ((X - x) * c + (Y - y) * s) / -l, v = (-(X - x) * s + (Y - y) * c) / w; return shine >= 0 && abs(u + v * 0.12 - shine) < 0.07 ? C[4] : abs(v) < 0.14 ? C[4] : v < 0 ? (u < 0.27 ? C[4] : C[3]) : u < 0.3 ? C[2] : C[1]; }, C[0]);
}
/** A soul: a rounded head with two hollow eyes, its tail drawn along the points T. */
function wisp(p, T, k, C) {
  tube(p, T, (v) => (0.4 + 5 * v ** 1.3) * k, C, { tone: 3, ink: C[1], band: (d, l) => (l < -0.3 ? C[2] : 0) }); const [x, y] = T.at(-1);
  ball(p, x, y, 5.6 * k, 5.4 * k, C, { bias: 0.5, ink: C[1] }); if (k > 0.7) { for (const e of [-1, 1]) p.rect(round(x + e * 2) - 1, round(y) - 1, 2, 3, C[0]); p.px(x, y + 3, C[0]); } p.glow(x, y, 14, C[3], 0.4);
}
/** Half of a ribbon wound round the body: a band that swells in its middle. */
function ribbon(p, a0, len, rx, ry, y0, rise, w, C, front) {
  const n = 26; for (let i = 0; i < n; i++) { const u = i / n, a = a0 + u * len, b = a + len / n; if (sin(a) >= 0 !== front) continue; const W = w * sin(PI * (u * 0.96 + 0.04)) ** 0.8; if (W < 0.5) continue;
    const X = cos(a) * rx, Y = y0 - rise * u + sin(a) * ry, X1 = cos(b) * rx, Y1 = y0 - rise * (u + 1 / n) + sin(b) * ry; p.beam(X, Y + 1, X1, Y1 + 1, W, front ? C[2] : C[0]); p.beam(X, Y, X1, Y1, max(0.6, W - 1), front ? C[u > 0.55 ? 4 : 3] : C[1]); }
}

export const MAGIC = {
  "fireball": { el: "fire", d: 1.2, size: [136, 56], origin: [112, 28], loop: true, options: { radius: 7 }, desc: "A fireball flying right: a white-hot heart in a body of flame, its tail tearing into tongues, smoke and embers.",
    paint(p, t, C, o) {
      const r = o.radius, S = []; for (let i = 0; i < 5; i++) { const v = (t * 2 + i / 5) % 1; S.push([-r * 6 - 40 * v, -2 + 3 * sin(i * 2.4) - 5 * v, r * 0.62 * sin(PI * v)]); } cloud(p, S, SMOKE);
      for (let i = 0; i < 3; i++) { const v = (t * 3 + i / 3) % 1; flames(p, [[-r * 5 - 34 * v, 4 * sin(i * 2.6 + 1), 15 * (1 - v), r * 0.5 * (1 - v), i / 3, -PI / 2]], C, t * 6); }
      comet(p, 0, 0, r * 1.25, r * 8, 0, C, t * 6); for (const [q, c] of [[0.9, C[4]], [0.5, WHITE]]) p.ellipse(r * 0.1, 0, r * q, r * q * 0.86, c);
      for (let i = 0; i < 9; i++) { const v = (t * 3 + rnd(i, 1, o)) % 1, x = -r - 74 * v, y = (rnd(i, 2, o) - 0.5) * 20 * (0.5 + v); p.line(x, y, x + 4 * (1 - v), y, C[v < 0.45 ? 4 : v < 0.75 ? 3 : 2]); }
    } },
  "burning": { el: "fire", d: 1.2, size: [128, 148], origin: [64, 122], loop: true, desc: "Set alight: a tall fire climbs the body from behind, lower flames lick across its front, and tips tear off and fly up as embers.",
    back(p, t, C) { stain(p, 0, 1, 28, INK, 0.45); p.glow(0, -30, 52, C[2], 0.4); pyre(p, t, 0, 0, 24, 84, C); },
    paint(p, t, C, o) {
      flames(p, [[-21, 1, 32, 7.4, 0], [19, 2, 36, 7.4, 0.4], [-10, 5, 22, 7, 0.7], [6, 6, 25, 7.4, 0.15], [-17, -20, 20, 4.6, 0.2], [18, -25, 18, 4.2, 0.8]].map(([x, y, l, w, q]) => [x, y, l * (0.84 + 0.24 * pulse(t, 4, q)), w * (0.94 + 0.08 * pulse(t, 3, q)), q, -x * 0.006]), C, t * 5);
      for (let i = 0; i < 6; i++) { const v = (t * 2 + i / 6) % 1, x = (rnd(i, 3, o) - 0.5) * 30 + 5 * sin(v * 6 + i), y = -58 - 40 * v; flames(p, [[x, y, 13 * (1 - v), 3.4 * (1 - v), v, 0.2 * sin(i)]], C, t * 5); }
      for (let i = 0; i < 14; i++) { const v = (t * 2 + i / 14) % 1; p.rect(round((rnd(i, 1, o) - 0.5) * 60 + 6 * sin(v * 8 + i)), round(-14 - 92 * v), v < 0.4 ? 2 : 1, 2, C[v < 0.35 ? 4 : v < 0.7 ? 3 : 2]); }
    } },
  "fire-arrow-impact": { el: "fire", d: 1.2, size: [136, 128], origin: [68, 88], hit: 0.02, options: { reach: 26 }, desc: "A fire arrow strikes: tongues of flame leap from the point and burn down round the shaft.",
    paint(p, t, C, o) {
      const R = o.reach, k = 1 - ease.inQuad(seg(t, 0.62, 0.97)); stain(p, 0, 0, R * 0.8 * k, INK, 0.5); floorRing(p, 0, 0, R * 1.5 * ease.outCubic(seg(t, 0, 0.42)), C, 1 - seg(t, 0.03, 0.42), K);
      explode(p, seg(t, 0, 0.8) || 0.005, R * 0.92, C, o.seed, { jets: 5, lift: 0.8 }); pyre(p, t, 0, 1, 11, 26, C, hold(t, 0.24, 0.42, 0.62, 0.97), 2);
    } },
  "meteor-strike": { el: "fire", d: 1.9, size: [344, 376], origin: [162, 283], hit: 0.4, desc: "A burning boulder as big as a cart falls out of the sky, bursts in a crown of fire and leaves a glowing crater.",
    paint(p, t, C, o) {
      const u = seg(t, 0, 0.4), h = seg(t, 0.4, 1);
      if (t < 0.4) {
        const k = u * u, x = lerp(92, 0, k), y = lerp(-176, -14, k), g = ease.outBack(min(1, u * 4)), a = 2.08; stain(p, 0, 0, 14 + 38 * u, INK, 0.2 + 0.35 * u); floorRing(p, 0, 0, 62 - 14 * u, C, 0.4 + 0.5 * u, K); p.glow(0, 0, 60 * k, C[2], 0.5 * k);
        const B = Array.from({ length: 11 }, (_, i) => { const e = ((t * 9 + i / 11) % 1), s = (i - 5) / 5; return [x + 20 * g * -s * 0.86, y - 6 + 20 * g * -s * 0.5 - 10 * (1 - s * s), (58 + 62 * k) * g * (1 - 0.45 * s * s) * (0.8 + 0.3 * sin(PI * e)), 12 * g, i * 0.37, 0.52 + 0.24 * -s]; }); flames(p, B, C, t * 9);
        comet(p, x, y, 27 * g, (66 + 46 * k) * g, a, C, t * 9); const r0 = 22 * g; shape(p, Array.from({ length: 12 }, (_, i) => { const b = i * TAU / 12 + t * 7, r = r0 * (0.84 + 0.26 * rand(i, 3, 5)); return [x + cos(b) * r, y + sin(b) * r]; }), (X, Y) => { const m = X - x, z = Y - y, c = cos(t * 7), s = sin(t * 7), n = noise2((m * c + z * s) / 8 + 3, (z * c - m * s) / 8, 4), l = -m * 0.5 + z; return abs(n) < 0.09 ? C[4] : abs(n) < 0.15 ? C[2] : l > r0 * 0.62 ? C[3] : l > r0 * 0.3 ? ROCK[4] : l > -r0 * 0.15 ? ROCK[3] : l > -r0 * 0.6 ? ROCK[2] : ROCK[1]; }, ROCK[0]); embers(p, 0.12 + 0.5 * ((t * 4) % 1), 12, 60, C, floor(t * 4), x + 10, y - 16); return;
      }
      const c = 1 - ease.inQuad(seg(h, 0.7, 0.97)); stain(p, 0, 0, 62 * c, INK, 0.5); cracks(p, 0, 0, 84 * c * ease.outCubic(seg(h, 0, 0.08)), 13, C[h < 0.45 ? 3 : 1], 4); if (c > 0.1) p.ellipse(0, 1, 34 * c, 34 * c * K, (d) => (d > 0.82 ? ROCK[0] : d > 0.6 ? C[1] : d > 0.32 + 0.1 * pulse(t, 5) ? C[2] : C[3]));
      
      rubble(p, seg(h, 0, 0.7), 17, 96, 74, 5.6, ROCK, o.seed, seg(h, 0.8, 0.97)); explode(p, seg(h, 0, 0.96) || 0.004, 78, C, o.seed, { jets: 9, lean: -0.25 }); burning(p, t, 9, 36, 19, C, hold(h, 0.24, 0.4, 0.62, 0.94));
    } },
  "ice-shard": { el: "ice", d: 0.8, size: [176, 64], origin: [146, 32], loop: true, options: { length: 44 }, desc: "A lance of ice flying right, splinters riding beside it, cold air peeling off into a wake of frost.",
    paint(p, t, C, o) {
      const L = o.length, M = []; for (let i = 0; i < 8; i++) { const v = (t * 2 + i / 8) % 1; M.push([-L * 0.9 - 74 * v, 5 * sin(i * 2.4) * (0.5 + v), 6 * sin(PI * min(1, v + 0.15))]); } cloud(p, M, [C[1], C[2], C[3], C[3], C[4]], 4 / 6);
      for (let i = 0; i < 7; i++) { const y = (i - 3) * 3.4, v = (t * 3 + i * 0.37) % 1, l = 26 * sin(PI * v); p.beam(-L * 0.7 - 60 * v - l, y, -L * 0.7 - 60 * v, y, i % 3 ? 1 : 1.8, C[v < 0.5 ? 4 : 3]); }
      for (const [x, y, l, w, q] of [[-15, -13, 17, 2.9, 0], [-21, 12, 20, 3.2, 0.4], [-34, -9, 11, 2, 0.7]]) lance(p, x + 2 * pulse(t, 1, q), y + 1.5 * pulse(t, 1, q + 0.3), l, w, y * 0.004, C);
      lance(p, 0, 0, L, 7.4, 0, C, t * 1.4 % 1.4); glint(p, 0, 0, 3 + (floor(t * 12) & 1), C[4]); p.glow(-L * 0.4, 0, L * 0.6, C[3], 0.35);
      for (let i = 0; i < 7; i++) { const v = (t * 2 + rnd(i, 1, o)) % 1, s = 2.8 * (1 - v), x = -L * 0.6 - 74 * v, y = (rnd(i, 2, o) - 0.5) * 34 * (0.4 + v); if (s > 1) shape(p, [[x + s, y], [x, y - s], [x - s, y], [x, y + s]], C[3 + (i & 1)], C[1]); }
    } },
  "ice-ball": { el: "ice", d: 3, size: [100, 116], origin: [50, 100], loop: true, options: { radius: 17 }, desc: "A cut ball of ice hangs in the air, light walking over its facets, splinters circling it and cold rolling off below.",
    orbit(p, t, C, o, front) { const r = o.radius; for (let i = 0; i < 6; i++) { const a = (t + i / 6) * TAU; if (sin(a) > 0 !== front) continue; const x = cos(a) * r * 1.75, y = -48 + 2 * pulse(t) + sin(a) * r * 0.6 + x * 0.22, l = 9 + 3 * (i & 1); lance(p, x, y - l / 2, l, 2.6, -PI / 2, front ? C : [C[0], C[0], C[1], C[2], C[3]]); } },
    back(p, t, C, o) { stain(p, 0, 0, o.radius * 1.3, C[0], 0.4); for (let i = 0; i < 2; i++) { const v = (t * 2 + i / 2) % 1; floorRing(p, 0, 0, 8 + 24 * v, C, 0.8 * (1 - v), K); } this.orbit(p, t, C, o, false); },
    paint(p, t, C, o) {
      const r = o.radius, y = -48 + 2 * pulse(t), n = 7, P = (q, m, tw) => Array.from({ length: m }, (_, i) => { const a = i * TAU / m + tw; return [cos(a) * r * q, y + sin(a) * r * q]; }), A = P(1, n * 2, 0.1), B = P(0.5, n, 0.32);
      p.glow(0, y, r * 2.1, C[3], 0.4); const face = (Q, s) => { const X = Q.reduce((m, q) => m + q[0], 0) / Q.length, Y = Q.reduce((m, q) => m + q[1], 0) / Q.length, l = (-X * 0.55 - (Y - y) * 0.84) / r + 0.24 * sin(t * TAU + s * 1.9); p.poly(Q, C[l > 0.5 ? 4 : l > 0 ? 3 : l > -0.5 ? 2 : 1]); };
      shape(p, A, C[1], C[0]); for (let i = 0; i < n; i++) { const a = A[i * 2], b = A[i * 2 + 1], c = A[(i * 2 + 2) % (n * 2)], d = B[i], e = B[(i + 1) % n]; face([a, b, d], i); face([b, c, e, d], i + 3); } shape(p, B, (X, Y) => (X + Y - y < -r * 0.1 ? C[4] : C[3]), C[2]); p.polyline([...A, A[0]], C[0]); glint(p, -r * 0.45, y - r * 0.5, 3 + 2 * abs(pulse(t, 1)), C[4]);
      this.orbit(p, t, C, o, true); const M = []; for (let i = 0; i < 6; i++) { const v = (t * 2 + i / 6) % 1; M.push([(rnd(i, 1, o) - 0.5) * r * 1.4, y + r + 24 * v, 3.6 * sin(PI * v)]); } cloud(p, M, C, 4 / 6);
    } },
  "ice-explosion": { el: "ice", d: 2.2, size: [288, 210], origin: [144, 150], hit: 0.19, options: { reach: 104 }, desc: "Cold is drawn in to a point, then three rings of great crystals burst outward from it, hang, and shatter.",
    paint(p, t, C, o) {
      const R = o.reach, pre = seg(t, 0, 0.19), h = seg(t, 0.19, 1), end = seg(h, 0.68, 0.9);
      if (h <= 0) { sigil(p, 0, 0, 38 * ease.outBack(pre), C, t * 4, 1, 6, 1); gather(p, 0, -16, pre, 20, 66, C, o.seed); lance(p, 0, -6 - 20 * pre, 22 * pre + 2, 6 * pre, -PI / 2, C); p.glow(0, -16, 34, C[3], 0.6 * pre); return; }
      const G = R * ease.outCubic(seg(h, 0, 0.26)) * (1 - end * 0.4); stain(p, 0, 0, G, C[2], 0.5 * (1 - end)); stain(p, 0, 0, G * 0.6, C[3], 0.4 * (1 - end)); cracks(p, 0, 0, G * 0.95 * (1 - end), 12, C[4], 5);
      for (const d of [0, 0.08]) floorRing(p, 0, 0, R * 1.25 * ease.outCubic(seg(h, d, d + 0.34)), C, h > d ? 1 - seg(h, d, d + 0.36) : 0, K);
      const S = []; for (const [n, q, H] of [[6, 0.16, 62], [10, 0.45, 46], [16, 0.78, 32]]) for (let i = 0; i < n; i++) { const a = (i + 0.5 * rnd(i, n, o)) * TAU / n + q * 5, d = R * q * (0.9 + 0.2 * rnd(i, n + 1, o)), a0 = q * 0.16, k = ease.outBack(seg(h, a0, a0 + 0.1)) * (1 - ease.inQuad(seg(h, 0.66 + 0.12 * (1 - q), 0.8 + 0.12 * (1 - q)))); if (k > 0.05) S.push([cos(a) * d, sin(a) * d * K, H * (0.66 + 0.5 * rnd(i, n + 2, o)) * k, cos(a) * (0.25 + 0.4 * q), (3.4 + H * 0.055) * min(1, k * 1.5)]); }
      for (const [x, y, H, l, w] of S.sort((a, b) => a[1] - b[1])) spike(p, x, y, H, w, l, C);
      dust(p, 0, 0, seg(h, 0.02, 0.6), R * 0.95, [C[1], C[2], C[3], C[4], C[4]], 14, 6.5); hitStar(p, 0, -20, 74, seg(h, 0, 0.13) || 0.01, C, 12); rubble(p, seg(h, 0, 0.5), 14, R, 46, 3, C, o.seed, seg(h, 0.6, 0.8)); rubble(p, seg(h, 0.68, 1), 24, R * 0.8, 24, 3.2, C, 9, seg(h, 0.84, 1));
      if (h < 0.8) for (let i = 0; i < 10; i++) glint(p, cos(i * 2.4) * R * 0.8 * Math.sqrt(i / 10), -14 - 40 * rnd(i, 8, o), (i + floor(h * 24)) % 4 === 0 ? 3 : 0, C[4]);
    } },
  "frozen": { el: "ice", d: 2, size: [72, 66], origin: [36, 54], loop: true, desc: "Frozen stiff: clear ice stands round the body in one block, crystals crowd its foot and cold spills off it.",
    back(p, t, C) { stain(p, 0, 1, 23, C[2], 0.5); for (const [x, h, l] of [[-13, 20, -0.35], [12, 24, 0.3], [-5, 13, -0.2]]) spike(p, x, -3, h, 3.6, l, C); },
    paint(p, t, C, o) {
      const P = [[-13, 1], [-15, -18], [-9, -34], [2, -39], [11, -33], [15, -16], [12, 2], [0, 5]], sh = ((t * 1.6) % 1.6) * 70 - 30; p.each(-16, -40, 16, 6, (x, y, sx, sy) => { let inn = false; for (let i = 0, j = 7; i < 8; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inn = !inn; } if (!inn) return; const s = x * 0.5 - y; if (abs(s - sh) < 3.4 || abs(s - sh - 7) < 1) return p.blendPx(sx, sy, C[4], 5 / 6); p.blendPx(sx, sy, x < -6 ? C[4] : x > 7 ? C[2] : C[3], x < -6 || x > 7 ? 4 / 6 : 2 / 6); });
      p.polyline([...P, P[0]], C[1]); for (const L of [[[-9, -34], [-6, -20], [-13, 1]], [[11, -33], [7, -18], [12, 2]], [[-6, -20], [2, -39], [7, -18]]]) p.polyline(L, C[4]);
      for (const [x, y, h, l] of [[-14, 4, 13, -0.4], [-6, 6, 9, -0.15], [4, 7, 11, 0.12], [13, 4, 15, 0.4]]) spike(p, x, y, h, 3, l, C); const M = []; for (let i = 0; i < 6; i++) { const v = (t + i / 6) % 1, e = i & 1 ? 1 : -1; M.push([e * (10 + 14 * v), 4 + (i % 3), 3.4 * sin(PI * v)]); } cloud(p, M, C, 4 / 6);
      for (let i = 0; i < 4; i++) glint(p, (rnd(i, 1, o) - 0.5) * 26, -6 - 30 * rnd(i, 2, o), 3 * max(0, pulse(t, 2, i / 4)), C[4]); p.glow(0, -18, 24, C[3], 0.25);
    } },
  "chain-lightning": { el: "storm", d: 1.7, size: [388, 212], origin: [44, 160], hit: 0.14, desc: "A charge is wound up in the palm and let go: it vaults from target to target, earths itself through each, and leaves them twitching with current.",
    paint(p, t, C, o) {
      const T = [[8, -28], [96, -24], [186, -24], [276, -24]], n = floor(t * 1.7 * 20), HIT = [0.13, 0.2, 0.27], sd = o.seed + 3;
      if (t < 0.14) { const u = t / 0.14; gather(p, 8, -28, max(0.01, u * 0.98), 22, 46, C, o.seed); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + n * 1.3; bolt(p, 8 + cos(a) * 20 * u, -28 + sin(a) * 20 * u, 8, -28, C, n + i, { w: 1.6, jag: 4, fork: 0.6 }); } p.circle(8, -28, 5 * u, C[4]); p.glow(8, -28, 40, C[3], 0.8 * u); }
      for (let i = 0; i < 3; i++) { const [x] = T[i + 1], h = seg(t, HIT[i], HIT[i] + 0.62), g = 1 - seg(t, 0.78, 0.96); if (h <= 0) continue; stain(p, x, 0, 30 * g, INK, 0.45); cracks(p, x, 0, 38 * g * ease.outCubic(seg(h, 0, 0.1)), 9, C[h < 0.35 ? 4 : h < 0.6 ? 2 : 1], x); p.glow(x, 0, 46, C[2], 0.5 * (1 - h)); }
      // the chain: one path that lasts, flickers on three beats and comes apart from the hand outward
      const k = t < 0.36 ? 1 : 0.75 - 0.5 * seg(t, 0.36, 0.6), flick = [1, 0.7, 0.45, 0.9, 0.6, 1, 0.4, 0.8][n % 8]; for (let i = 0; i < 3; i++) { const a = HIT[i] - 0.06, on = seg(t, a, a + 0.06), gone = seg(t, 0.5 + i * 0.05, 0.74 + i * 0.05); if (on <= 0 || gone >= 1) continue; const [x0, y0] = T[i], [x1, y1] = T[i + 1], mx = (x0 + x1) / 2, my = -78 - 10 * (i % 2), s = sd + i * 7 + (t > 0.36 ? 50 : 0) + (t > 0.46 ? 50 : 0), w = 3 + 8 * k * flick, u = min(1, on * 2), v = on * 2 - 1;
        bolt(p, x0, y0, lerp(x0, mx, u), lerp(y0, my, u), C, s, { w, jag: 9, fork: 1.1, end: 0.95, gone }); if (v > 0) bolt(p, mx, my, lerp(mx, x1, v), lerp(my, y1, v), C, s + 40, { w, jag: 9, fork: 1.1, end: 0.8, gone }); if (on < 1) p.glow(lerp(x0, x1, on), v > 0 ? lerp(my, y1, v) : lerp(y0, my, u), 26, C[4], 0.8); }
      for (let i = 0; i < 3; i++) { const [x, y] = T[i + 1], h = seg(t, HIT[i], HIT[i] + 0.62); if (h <= 0 || h >= 1) continue; const q = 1 - h;
        // earthed: a stroke through the target into the ground and out over it, then short arcs that jump round where it stands
        if (h < 0.5) for (let j = 0; j < 6; j++) { const a = (j + 0.5 * rand(j, i, 3)) * TAU / 6, r = 46 * ease.outCubic(seg(h, 0, 0.12)); bolt(p, x, -2, x + cos(a) * r, sin(a) * r * K, C, j + i * 9 + floor(h * 9) * 3, { w: 1 + 5 * (1 - h * 2), jag: 6, fork: 0.8, end: 0.1 }); }
        if (h < 0.4) bolt(p, x, y - 8, x, 0, C, n + i, { w: 6 * (1 - h * 2), jag: 7, fork: 0.8, end: 0.9 }); hitStar(p, x, y, 48, seg(h, 0, 0.26) || 0.02, C, 9); p.glow(x, y, 50, C[3], 0.6 * q * q);
        for (let j = 0; j < 3; j++) { if (rand(j, n + i * 9, 3) > 0.25 + 0.6 * q) continue; const a = rand(j, n, 7 + i) * TAU, b = a + 1 + rand(j, n, 8), R = 17; bolt(p, x + cos(a) * R, y + sin(a) * R * 1.25, x + cos(b) * R, y + sin(b) * R * 1.25, C, n * 3 + j + i, { w: 1.2 + 1.6 * q, jag: 7, fork: 0.7, end: 0.5 }); } embers(p, h * 1.1, 18, 52, C, o.seed + i, x, y); }
    } },
  "magic-missile": { el: "arcane", d: 1.7, size: [352, 216], origin: [44, 160], hit: 0.5, options: { height: 40, reach: 210 }, desc: "Magic is drawn in to a star at the hand; the star spreads wings and flies as a bird of light, weaves to its target, and shatters.",
    paint(p, t, C, o) {
      const Y = -o.height, X = o.reach, x0 = 16, pre = seg(t, 0, 0.18), u = seg(t, 0.18, 0.5), h = seg(t, 0.5, 1), at = (v) => { const e = ease.inQuad(max(0, v)) * 0.6 + max(0, v) * 0.4; return [lerp(x0, X, e), Y - 34 * sin(e * TAU) * (1 - e * 0.35)]; }, D = [C[0], C[1], C[2], C[3], WHITE];
      if (pre < 1) sigil(p, 0, 0, 34 * ease.outBack(pre), C, t * 5, pre, 7, 3);
      if (h <= 0) {
        const [x, y] = at(u), k = pre < 1 ? ease.outBack(pre) : 1; if (pre < 1) { gather(p, x0, Y, max(0.01, pre), 22, 54, C, o.seed); p.ring(x0, Y, 34 * (1 - pre) + 6, 1.6, C[3]); }
        if (u > 0) for (const s of [-1, 0, 1]) tube(p, Array.from({ length: 18 }, (_, j) => { const v = u - 0.42 * (1 - j / 17), [a, b] = at(v); return [a, b + s * 13 * sin(v * 24 + 1) * (1 - j / 19)]; }), (v) => 0.3 + (s ? 3.6 : 5) * v ** 1.4, C, { tone: s ? 2 : 3, ink: C[1] });
        const [xb, yb] = at(u - 0.04); stain(p, x, 0, 20 * k, INK, 0.3); p.glow(x, y, 48, C[3], 0.6); if (u > 0) raven(p, x, y, 1.55 * min(1, 0.3 + u * 6), D, Math.atan2(y - yb, x - xb) * 0.8, cos(t * TAU * 6), { eye: WHITE, ink: C[1], fold: max(0, seg(u, 0.8, 1)) }); else shape(p, Array.from({ length: 16 }, (_, i) => { const a = i * PI / 8 + t * 14, r = [15, 3.6, 9, 3.6][i % 4] * k; return [x + cos(a) * r, y + sin(a) * r]; }), C[4], C[2]);
        for (let i = 0; i < 12; i++) { const b = 0.2 + i * 0.024, v = seg(t, b, b + 0.2), [m, n] = at(seg(b, 0.18, 0.5)); if (v > 0 && v < 1) glint(p, m, n + 10 * sin(i * 2.3) + 16 * v, 4.4 * (1 - v), C[3], C[4]); } return;
      }
      const [x, y] = at(1), L = []; floorRing(p, x, 0, 78 * ease.outCubic(seg(h, 0, 0.5)), C, 1 - seg(h, 0.05, 0.55), K); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, k = ease.outCubic(seg(h, 0, 0.12)) * (1 - ease.inQuad(seg(h, 0.12 + 0.12 * rnd(i, 1, o), 0.5))), d = 8 + 30 * ease.outQuad(seg(h, 0, 0.5)); L.push([x + cos(a) * d, y + sin(a) * d, 40 * k * (0.65 + 0.6 * rnd(i, 2, o)), 8 * k, i / 7, a + PI / 2]); } flames(p, L, C, h * 3);
      fragments(p, x, y, 78, C, seg(h, 0.04, 0.8), 16, 3, { fall: 40, size: 1.2 }); hitStar(p, x, y, 78, seg(h, 0, 0.24) || 0.01, C, 12); for (const e of [-1, 1]) { const w = ease.outBack(seg(h, 0.02, 0.2)) * (1 - ease.inQuad(seg(h, 0.3, 0.6))); if (w > 0.1) sculpt(p, wing(x + e * 6, y, 1.3 * w, e, lerp(-0.4, 0.9, ease.outQuad(seg(h, 0.04, 0.4))), D, D), C[1]); }
      for (let i = 0; i < 18; i++) { const v = seg(h, 0.05, 0.6 + 0.35 * rnd(i, 4, o)), a = i * 2.4, d = 84 * (0.4 + 0.6 * rnd(i, 5, o)) * ease.outCubic(v); if (v > 0 && v < 1) glint(p, x + cos(a) * d, y + sin(a) * d * 0.8 + 20 * v * v, 4.6 * (1 - v), C[3], C[4]); } p.glow(x, y, 80, C[3], 0.6 * (1 - seg(h, 0, 0.6)));
    } },
  "arcane-barrage": { el: "arcane", d: 2.2, size: [352, 256], origin: [92, 200], hit: 0.42, desc: "The archmage stands up out of the seal behind the caster and swings his staff; nine comets fan out from it, curve, and come down together on the right.",
    st: (t) => { const g = ease.outBack(seg(t, 0.01, 0.14)) * (1 - ease.inQuad(seg(t, 0.76, 0.94))), a = lerp(lerp(0.05, -0.5, ease.inOutQuad(seg(t, 0.06, 0.16))), 0.62, ease.outCubic(seg(t, 0.17, 0.26))); return { g, a, y: -106 + 2 * sin(t * 14) }; },
    back(p, t, C) { const { g, a, y } = this.st(t); sigil(p, 0, 0, 58 * g, C, t * 4, 1, 7, 3); p.glow(-6, y + 40, 90, C[2], 0.35 * g); archmage(p, -10, y, 1.34 * g, C, t * 3, { staff: [28 + 10 * a, 12, a], hand: [-28, 14 - 10 * a], a: 0.06 * a, sway: -a }); },
    paint(p, t, C, o) {
      const X = 170, Y = -22, Q = this.st(0.26), sx = 74, sy = Q.y - 28; stain(p, X, 0, 48 * hold(t, 0.34, 0.5, 0.75, 0.95), C[0], 0.5);
      for (let i = 0; i < 9; i++) {
        const a = 0.14 + i * 0.034, u = seg(t, a, a + 0.28), h = seg(t, a + 0.28, a + 0.5), q = -2.5 + i * 0.42, cx = sx + cos(q) * 118, cy = sy + sin(q) * 92, at = (v) => { const e = ease.inQuad(max(0, v)) * 0.6 + max(0, v) * 0.4, m = 1 - e; return [m * m * sx + 2 * m * e * cx + e * e * X, m * m * sy + 2 * m * e * cy + e * e * Y]; };
        if (u > 0 && u < 1) { const k = min(1, u * 7), T = Array.from({ length: 12 }, (_, j) => at(u - 0.32 + j * 0.029)); tube(p, T, (v) => (0.3 + 6.4 * v ** 1.5) * k, C, { tone: 2, ink: C[1], band: (d, l) => (abs(l) < 0.34 ? C[3] : 0) }); const [x, y] = at(u), r = 10 * k, w = t * 16 + i; shape(p, Array.from({ length: 8 }, (_, j) => { const b = j * PI / 4 + w, z = j & 1 ? r * 0.42 : r; return [x + cos(b) * z, y + sin(b) * z]; }), C[4], C[2]); p.glow(x, y, 24, C[3], 0.5); }
        if (h > 0 && h < 1) { const x = X + (rnd(i, 1, o) - 0.5) * 54, y = Y + (rnd(i, 2, o) - 0.5) * 40, big = i === 8; shift(p, x, y + 6, (z) => explode(z, seg(h, 0, 0.9), big ? 36 : 17, C, i + 3, { jets: big ? 7 : 4, lift: 0.4 })); hitStar(p, x, y, big ? 70 : 34, seg(h, 0, 0.5), C, big ? 12 : 8); sparks(p, x, y, h, 9, 46, C, i + 2); floorRing(p, X, 0, (26 + i * 7) * ease.outCubic(h), C, 1 - h, K); }
      }
      hitStar(p, sx, sy, 34, seg(t, 0.15, 0.25), C, 9); for (let i = 0; i < 16; i++) { const v = seg(t, 0.55 + 0.014 * i, 0.82 + 0.011 * i), a = i * 2.4; if (v > 0 && v < 1) glint(p, X + cos(a) * 62 * ease.outQuad(v), Y + sin(a) * 40 * ease.outQuad(v) - 24 * v, 4.4 * (1 - v), C[3], C[4]); }
    } },
  "magic-circle": { el: "arcane", d: 4, size: [216, 232], origin: [108, 184], loop: true, desc: "A great seal turning on the ground; rings of runes stand up out of it, and over it hangs an open book whose leaves turn themselves.",
    back(p, t, C) {
      const R = 88; p.each(-R, -R * K, R, R * K, (x, y, sx, sy) => { const Y = y / K, d = hypot(x, Y) / R; if (d > 1) return; const a = Math.atan2(Y, x) / TAU, run = ((a - t * 2) % 1 + 2) % 1; if (d > 0.975 || abs(d - 0.79) < 0.011 || abs(d - 0.5) < 0.008) return p.put(sx, sy, run > 0.82 ? C[4] : C[3]); p.blendPx(sx, sy, d > 0.79 ? C[1] : d > 0.5 ? C[0] : C[1], d > 0.79 ? 4 / 6 : 3 / 6); });
      for (const turn of [t * TAU / 4, -t * TAU / 4 + PI / 4]) for (let i = 0; i < 4; i++) { const a = turn + i * PI / 2, b = a + PI / 2; p.beam(cos(a) * R * 0.78, sin(a) * R * 0.78 * K, cos(b) * R * 0.78, sin(b) * R * 0.78 * K, 1.4, C[2]); const x = cos(a) * R * 0.78, y = sin(a) * R * 0.78 * K; p.ellipse(x, y, 5, 3, C[1]); p.ellipse(x, y, 3, 1.6, C[4]); } floorRing(p, 0, 0, 30 + 1.6 * pulse(t, 2), C, 0.6, K);
      for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + t * TAU / 16, x = cos(a) * R * 0.885, y = sin(a) * R * 0.885 * K, hot = ((i / 16 + 1 / 16 * t - t * 2) % 1 + 2) % 1 > 0.8, c = hot ? C[4] : C[3], m = i % 4; p.rect(round(x) - 3, round(y) - 1, 7, 1, c); if (m !== 1) p.rect(round(x) - 2 + m, round(y) - 3, 1, 6, c); if (m > 1) p.rect(round(x) - 1, round(y) + 1, 4, 1, c); if (hot) p.glow(x, y, 12, C[3], 0.6); }
      runeBand(p, 0, -22, 76, 76 * K, C, t * TAU / 2, false); runeBand(p, 0, -52, 52, 52 * K, C, -t * TAU / 2, false); const y = -112 + 3 * pulse(t, 2); p.each(-34, y, 34, 0, (x, Y, sx, sy) => { const v = (Y - y) / -y, w = 10 + 24 * v; if (abs(x) < w) p.blendPx(sx, sy, C[2], (abs(x) < w * 0.5 ? 2 : 1) / 6); }); grimoire(p, 0, y, 1.12, C, t * 2 % 1);
    },
    paint(p, t, C, o) {
      runeBand(p, 0, -52, 52, 52 * K, C, -t * TAU / 2, true); runeBand(p, 0, -22, 76, 76 * K, C, t * TAU / 2, true); motes(p, (t * 3) % 1, 22, 78, 90, C, o.seed, 1.7); for (let i = 0; i < 10; i++) { const v = (t * 2 + i / 10) % 1, a = i * 2.4 + v; glint(p, cos(a) * 62, sin(a) * 62 * K - 84 * v, 4 * sin(PI * v), C[3], C[4]); } p.glow(0, -10, 70, C[2], 0.25);
    } },
  "soul-drain": { el: "dark", d: 1.9, size: [152, 96], origin: [34, 74], hit: 0.14, desc: "Wailing souls are torn out of a target on the right and stream back into the caster.",
    paint(p, t, C, o) {
      const X = 88, k = hold(t, 0, 0.14, 0.62, 0.85); stain(p, X, 0, 24 * k, C[0], 0.5); if (k > 0.05) { sigil(p, X, 0, 24 * k, C, -t * 5, 1, 5, 2); flames(p, [[-15, 0, 22, 4, 0], [15, 0, 24, 4, 0.4], [-8, -5, 30, 4, 0.7], [9, -5, 27, 4, 0.2]].map(([x, y, l, w, q]) => [X + x, y, l * k, w * k, q, 0]), [C[0], C[0], C[1], C[2], C[3]], t * 8); hitStar(p, X, -16, 30, seg(t, 0.1, 0.2), C); }
      for (let i = 0; i < 8; i++) { const a = 0.08 + i * 0.062, u = seg(t, a, a + 0.38); if (u <= 0 || u >= 1) continue; const at = (v) => { const e = ease.inOutQuad(max(0, v)), b = (i % 3 - 1) * 25 - 9; return [lerp(X, 0, e), -15 + b * sin(PI * e) + 3 * sin(v * 12 + i)]; }; wisp(p, Array.from({ length: 9 }, (_, j) => at(lerp(max(0, u - 0.2), u, j / 8))), min(1, u * 6, (1 - u) * 7) * (0.8 + 0.3 * rnd(i, 1, o)), C); }
      const h = hold(t, 0.4, 0.55, 0.86, 0.98); if (h > 0.03) { floorRing(p, 0, 0, 20 * h, C, 0.8, K); flames(p, [[-9, 2, 26, 4, 0], [9, 2, 28, 4, 0.4], [-14, 0, 17, 3.4, 0.7], [14, 0, 16, 3.4, 0.2]].map(([x, y, l, w, q]) => [x, y, l * h, w * h, q, 0]), C, t * 9); p.glow(0, -15, 30 * h, C[3], 0.45); }
    } },
  "invulnerability": { el: "holy", d: 2.4, size: [88, 84], origin: [44, 68], loop: true, options: { radius: 29 }, desc: "A globe of golden plates turns slowly round the body, light sliding over its curve.",
    globe(p, t, C, o, front) {
      const r = o.radius, y0 = -r + 8, s = front ? 1 : -1, sweep = ((t * 1.5) % 1.5) * 3 - 1.6; p.each(-r, y0 - r, r, y0 + r, (x, y, sx, sy) => { const u = x / r, v = (y - y0) / r, q = u * u + v * v; if (q > 1) return; const z = Math.sqrt(1 - q), e = (1 - Math.sqrt(q)) * r; if (front && e < 1.2) return p.put(sx, sy, u + v < 0.2 ? C[4] : C[2]); if (front && e < 2.4) return p.put(sx, sy, u + v < -0.4 ? C[4] : C[3]);
        const lat = Math.asin(max(-1, min(1, v * 0.94 - z * s * 0.34))) / PI * 5, lon = (Math.atan2(u, z * s * 0.94 + v * 0.34) / TAU + 1) * 9 + t, d1 = lon + lat, d2 = lon - lat, e1 = abs(d1 - round(d1)), e2 = abs(d2 - round(d2)), line = min(e1, e2) < 0.075; if (!front) { if (line) p.blendPx(sx, sy, C[1], 3 / 6); return; } const sl = abs(u + v * 0.5 - sweep); if (line) p.blendPx(sx, sy, sl < 0.3 ? C[4] : C[3], 5 / 6); else p.blendPx(sx, sy, sl < 0.2 ? C[4] : C[2], (sl < 0.2 ? 4 : q > 0.62 ? 2 : 1) / 6); });
    },
    back(p, t, C, o) { stain(p, 0, 0, o.radius * 0.95, C[1], 0.4); this.globe(p, t, C, o, false); },
    paint(p, t, C, o) { const r = o.radius; this.globe(p, t, C, o, true); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.4, k = max(0, pulse(t, 2, i / 5)); glint(p, cos(a) * r, -r + 8 + sin(a) * r, 5 * k, C[3], C[4]); } p.glow(0, -r + 8, r * 1.15, C[2], 0.25); } },
  "strength-aura": { el: "blood", d: 1.2, size: [80, 84], origin: [40, 70], loop: true, desc: "Strength burns off the body in red flame; the ground cracks underfoot and grit lifts from it.",
    back(p, t, C) { stain(p, 0, 0, 23, INK, 0.4); cracks(p, 0, 0, 24, 8, C[pulse(t, 2) > 0 ? 3 : 2], 3); flames(p, [[0, -2, 54, 11, 0], [-9, 0, 42, 7, 0.35], [9, 0, 44, 7, 0.7], [-15, 1, 26, 5, 0.15], [15, 1, 27, 5, 0.55]].map(([x, y, l, w, q]) => [x, y, l * (0.9 + 0.1 * pulse(t, 4, q)), w, q, 0]), [C[0], C[0], C[1], C[2], C[3]], t * 4); },
    paint(p, t, C, o) { const u = (t * 2) % 1; floorRing(p, 0, 0, 10 + 20 * ease.outQuad(u), C, 1 - u, K); flames(p, [[-14, 3, 20, 3.8, 0], [13, 3, 23, 3.8, 0.4], [-6, 6, 12, 3.2, 0.7], [7, 6, 11, 3, 0.2]].map(([x, y, l, w, q]) => [x, y, l * (0.85 + 0.18 * pulse(t, 5, q)), w, q, 0]), C, t * 5); for (let i = 0; i < 7; i++) { const v = (t * 2 + i / 7) % 1, x = (rnd(i, 1, o) - 0.5) * 46, s = 2.2 * sin(PI * v); if (s > 0.8) shape(p, [[x - s, 4 - 40 * v], [x, 4 - 40 * v - s], [x + s, 4 - 40 * v], [x, 4 - 40 * v + s]], EARTH[3], EARTH[0]); } p.glow(0, -18, 30, C[2], 0.35); } },
  "regeneration-aura": { el: "heal", d: 2.4, size: [124, 136], origin: [62, 108], hit: 0.4, desc: "A bud pushes up through leaves and opens into a flower of light; warmth rolls out and its petals lift away.",
    paint(p, t, C, o) {
      const g = ease.outBack(seg(t, 0.03, 0.3)), op = ease.outBack(seg(t, 0.32, 0.5)), q = 1 - ease.inQuad(seg(t, 0.76, 0.96)), k = min(1, g) * q, y = -44 * g * q; stain(p, 0, 0, 40 * k, C[1], 0.4); if (k > 0.05) sigil(p, 0, 0, 40 * k, C, t * 2, 1, 8, 3);
      for (const d of [0.4, 0.52]) floorRing(p, 0, 0, 56 * ease.outCubic(seg(t, d, d + 0.3)), C, t > d ? 1 - seg(t, d, d + 0.32) : 0, K); if (k < 0.05) return;
      for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8, x = cos(a) * 24, Y = sin(a) * 24 * K - 7; petal(p, 0, 0, Math.atan2(Y, x), hypot(x, Y) * k, 5 * k, C, 1 + (i & 1)); }
      if (y < -4) { tube(p, soft([[0, 0], [3 * k, y * 0.4], [-1, y * 0.75], [0, y]], 2, false), 1.8 * k, C, { tone: 2 }); for (const [s, v] of [[-1, 0.42], [1, 0.62]]) petal(p, 1, y * v, s > 0 ? -0.55 : PI + 0.55, 15 * k, 4.4 * k, C, 3); }
      const w = max(0.12, op), z = k * (0.7 + 0.3 * w); for (const [n, l, c] of [[7, 21, 2], [6, 15, 3]]) for (let i = 0; i < n; i++) { const a = -PI / 2 + ((i + 0.5) / n - 0.5) * lerp(0.9, n === 7 ? 4.2 : 3.4, w); petal(p, 0, y, a, l * z, 5 * z, PINK, c); } ball(p, 0, y - 2, 5 * z * w, 4.4 * z * w, GOLD, { bias: 0.5 }); p.glow(0, y, 40, GOLD[3], 0.5 * op * q); hitStar(p, 0, y, 38, seg(t, 0.4, 0.5), GOLD, 10);
      for (let i = 0; i < 14; i++) { const v = seg(t, 0.44 + i * 0.018, 0.72 + i * 0.018); if (v <= 0 || v >= 1) continue; const a = i * 2.4, r = 14 + 34 * v, x = cos(a) * r, Y = y + sin(a) * 14 - 22 * v; i % 3 ? petal(p, x, Y, v * 8 + i, 7 * (1 - v), 2.2, PINK, 3) : glint(p, x, Y, 4 * (1 - v), C[3], C[4]); }
    } },
  "earth-shield": { el: "earth", d: 2.4, size: [88, 80], origin: [44, 62], loop: true, desc: "Slabs of cut rock wheel round the caster shoulder to shoulder, amber light in the runes on them.",
    ring(p, t, C, front) { const S = []; for (let i = 0; i < 6; i++) { const a = (t + i) * TAU / 6; if (sin(a) >= 0 === front) S.push([cos(a), sin(a), i]); } for (const [c, s, i] of S.sort((a, b) => a[1] - b[1])) { const x = c * 28, y = s * 28 * K, z = -8 + 1.8 * pulse(t, 2, i / 6), w = 3.4 + 5.4 * abs(s), h = 21, d = c * 3.4; stain(p, x, y + 1, w + 2, INK, 0.35); const Y = y + z; shape(p, [[x - w, Y - 2], [x - w * 0.9, Y - h * 0.8], [x - w * 0.2 + d * 0.3, Y - h], [x + w * 0.86, Y - h * 0.84], [x + w, Y - 4], [x + w * 0.2, Y + 2]], (X, V) => (V < Y - h * 0.8 ? C[4] : (X - x) / w < -0.35 ? C[3] : (X - x) / w > 0.5 ? C[1] : front ? C[2] : C[1]), C[0]); if (front && s > 0.3) { const g = pulse(t, 2, i / 6) > -0.3 ? GOLD[3] : GOLD[2]; p.line(x, Y - 15, x, Y - 5, g); p.line(x - 2, Y - 12, x, Y - 15, g); p.line(x + 2, Y - 12, x, Y - 15, g); p.line(x - 2, Y - 8, x + 2, Y - 8, g); p.glow(x, Y - 10, 8, GOLD[3], 0.35); } } },
    back(p, t, C, o) { stain(p, 0, 0, 33, C[0], 0.3); floorRing(p, 0, 0, 34, GOLD, 0.5, K); motes(p, (t * 2) % 1, 9, 26, 18, GOLD, o.seed); this.ring(p, t, C, false); }, paint(p, t, C) { this.ring(p, t, C, true); } },
  "speed-aura": { el: "wind", d: 1, size: [96, 72], origin: [56, 58], loop: true, desc: "Wind wraps a quick runner in broad ribbons that stream away behind, dust kicked up at the heels. Faces right.",
    back(p, t, C) { stain(p, 0, 0, 14, INK, 0.3); for (let i = 0; i < 5; i++) { const v = (t * 2 + i * 0.4) % 1, y = -31 + i * 7, x = -8 - 20 * v, l = 26 * sin(PI * v); tube(p, [[x - l, y + 2 * sin(i * 2 + v * 4)], [x - l * 0.5, y - 1], [x, y]], (q) => 0.4 + 2 * q * sin(PI * v), C, { tone: 3, ink: C[1] }); } for (let i = 0; i < 3; i++) ribbon(p, t * TAU + i * TAU / 3, 3.6, 16 - i, 5, -5 - i * 10, 5, 4.4, C, false); cloud(p, Array.from({ length: 6 }, (_, i) => { const v = (t * 2 + i / 6) % 1; return [-6 - 27 * v, -1 - 8 * v * (i % 2), 5 * sin(PI * min(1, v + 0.12))]; }), CREAM); },
    paint(p, t, C) { for (let i = 0; i < 3; i++) ribbon(p, t * TAU + i * TAU / 3, 3.6, 16 - i, 5, -5 - i * 10, 5, 4.4, C, true); } },
};
/** The module of one of these: { meta, draw, drawBack }. */
export const magic = (id) => effectOf(MAGIC[id], id.replaceAll("-", " "), [id]);
