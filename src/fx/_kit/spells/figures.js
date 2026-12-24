// Things that turn up in many spells: skulls, wraiths, great hands, vines, beasts, dragons, portals, rifts, medals,
// notes, wavering rings, wire boxes. Each is drawn at scale s for a hero 30 px tall and faces right; the rig passes a
// mirrored painter for the other side.
export { beast, BONE, dead, drake, drakeMouth, skull, spider, wraith } from "./creatures.js";
import { abs, ball, cloud, cos, ease, floor, INK, lerp, max, min, noise2, petal, PI, ramp, rand, round, shape, sin, soft, TAU, tube, veil, WHITE } from "./kit.js";

export const WOOD = ramp(["#2e1f26", "#5a3a30", "#86583c", "#b48350", "#e0b878"]), LEAF = ramp(["#1f3d2c", "#357039", "#5da53f", "#a5d84f", "#f0ffa0"]), GOLD = ramp(["#6a3a24", "#b8742c", "#eab044", "#ffe08a", "#fffbe0"]);
/** The same painter seen in a mirror at x = 0. */
export const turned = (p, on, fn) => { if (!on) return fn(p); const f = p.fx; p.fx = -f; fn(p); p.fx = f; };

/** A great hand growing from the wrist at (x, y), pointing along a (0 is up); grip 0 open .. 1 fist. */
export function hand(p, x, y, s, C, { a = 0, grip = 0, arm = 14, tone = 2, ink = C[0], claw = 0, side = 1 } = {}) {
  const at = (m, n) => [x + (side * m * cos(a) - n * sin(a)) * s, y + (side * m * sin(a) + n * cos(a)) * s]; if (arm) tube(p, [at(0, arm), at(0, 0)], (v) => (6 - 1.4 * v) * s, C, { tone, ink });
  const finger = (i) => { const u = i - 1.5, bx = u * 4.6, L = [12, 14.5, 14, 11][i], k = 1 - grip, e = L * (0.45 + 0.55 * k), P = [at(bx, -12), at(bx + u * 1.6 * k, -12 - e * 0.55), at(bx + u * 2.4 * k - u * grip * 1.4, -12 - e * (0.55 + 0.45 * k) + grip * 5)]; tube(p, soft(P, 1, false), (v) => (2.7 - 0.8 * v) * s, C, { tone: tone + (i % 2 ? 0 : 1), ink }); if (claw) { const [m, n] = P[2], [o, q] = P[1], l = Math.hypot(m - o, n - q) || 1, ux = (m - o) / l, uy = (n - q) / l; shape(p, [[m - uy * 1.8 * s, n + ux * 1.8 * s], [m + uy * 1.8 * s, n - ux * 1.8 * s], [m + ux * 6 * s, n + uy * 6 * s]], C[4], ink); } };
  shape(p, soft([at(-6, 1), at(-8.4, -8), at(-7, -14), at(7, -14), at(8.4, -8), at(6, 1)], 1), (X, Y) => { const q = (X - x) * 0.6 + (Y - y) * 0.7; return q < -9 * s ? C[min(4, tone + 1)] : q < -1 * s ? C[tone] : C[max(1, tone - 1)]; }, ink); for (let i = 0; i < 4; i++) finger(i);
  tube(p, soft([at(-6, -4), at(-12 + grip * 3, -9), at(-12 + grip * 9, -15 + grip * 4)], 1, false), (v) => (3 - 0.8 * v) * s, C, { tone: tone + 1, ink });
}
/** A living vine along f(u): grown to k, with thorns, leaves or flowers. */
export function vine(p, f, k, w, C = LEAF, { thorns = 0, leaves = 0, bloom = 0, from = 0, n = 16, tip = true } = {}) {
  if (k - from < 0.04) return; const P = Array.from({ length: n + 1 }, (_, i) => f(lerp(from, k, i / n))); tube(p, P, (v) => max(0.7, w * (tip ? 1 - 0.75 * v : 1)), C, { tone: 2 });
  for (let i = 1; i < thorns; i++) { const u = lerp(from, k, i / thorns), [x, y] = f(u), [x2, y2] = f(u + 0.02), a = Math.atan2(y2 - y, x2 - x) + (i % 2 ? 1.2 : -1.2), l = w + 3; p.poly([[x + sin(a) * 1.4, y - cos(a) * 1.4], [x - sin(a) * 1.4, y + cos(a) * 1.4], [x + cos(a) * l, y + sin(a) * l]], C[4]); }
  for (let i = 1; i <= leaves; i++) { const u = lerp(from, k, i / (leaves + 0.6)), g = min(1, (k - u) * 6), [x, y] = f(u), [x2, y2] = f(u + 0.02), a = Math.atan2(y2 - y, x2 - x) + (i % 2 ? 0.95 : -0.95); if (g > 0.2) petal(p, x, y, a, (6 + w) * g, 2.4 * g, C, i % 2 ? 3 : 2); }
  if (bloom) for (let i = 1; i <= bloom; i++) { const u = lerp(from, k, i / (bloom + 0.4)), g = min(1, (k - u) * 5); if (g > 0.3) { const [x, y] = f(u); flower(p, x, y, 3.4 * g, PINK, i); } }
}
export const PINK = ramp(["#6a2450", "#b84078", "#f078a0", "#ffb8c0", "#fff4e8"]);
export function flower(p, x, y, r, C, turn = 0, n = 5, heart = GOLD) { if (r < 1) return p.px(x, y, C[3]); for (let i = 0; i < n; i++) petal(p, x, y, turn + i * TAU / n, r * 1.3, r * 0.5, C, 3); p.circle(x, y, max(1, r * 0.36), heart[3]); }
/** An upright gate: a bright turning rim round a dark throat. */
export function portal(p, x, y, rx, ry, C, t, { arms = 3, deep = C[0], stars = true, spin = 1 } = {}) {
  if (rx < 2) return; p.each(x - rx - 2, y - ry - 2, x + rx + 2, y + ry + 2, (X, Y, sx, sy) => { const u = (X - x) / rx, v = (Y - y) / ry, d = Math.sqrt(u * u + v * v), a = Math.atan2(v, u), e = 1 + 0.05 * sin(a * 7 + t * TAU * 2 * spin); if (d > e) return; if (d > e - 0.09) return p.put(sx, sy, C[4]); if (d > e - 0.2) return p.put(sx, sy, C[3]); const s = sin(arms * a + 9 * d - t * TAU * 3 * spin); if (d > 0.62) return p.put(sx, sy, s > 0.2 ? C[2] : C[1]); if (s > 0.72 && d > 0.25) return p.put(sx, sy, C[1]); p.put(sx, sy, stars && rand(floor(X), floor(Y), 9) > 0.975 ? C[4] : deep); }); p.glow(x, y, max(rx, ry) * 1.4, C[2], 0.35);
}
/** A tear in the air along pts: black inside, a hard bright lip. k opens it. */
export function rift(p, pts, w, C, k, { deep = INK, stars = true } = {}) {
  if (k < 0.05) return; const n = pts.length, A = [], B = []; pts.forEach(([x, y], i) => { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, W = w * k * sin(PI * i / (n - 1)) * (0.7 + 0.5 * rand(i, 3, n)); A.push([x + nx * W, y + ny * W]); B.unshift([x - nx * W, y - ny * W]); }); const P = [...A, ...B];
  p.polyline([...P, P[0]].map(([x, y]) => [x + 1, y + 1]), C[1]); p.poly(P, (x, y) => (stars && rand(floor(x), floor(y), 5) > 0.95 ? C[3] : noise2(x / 6, y / 6, 3) > 0.25 ? C[0] : deep)); p.polyline([...P, P[0]], C[4]);
}
/** A closed wavering ring: sound, pressure, a disturbed mind. */
export function waver(p, x, y, r, C, { amp = 2, freq = 12, ph = 0, squash = 1, w = 2, c = 4, a0 = 0, a1 = TAU } = {}) {
  if (r < 2) return; const n = max(12, round(r * (a1 - a0) / 2.4)), at = (i) => { const a = lerp(a0, a1, i / n), q = r + amp * sin(a * freq + ph * TAU); return [x + cos(a) * q, y + sin(a) * q * squash]; }; let l = at(0); for (let i = 1; i <= n; i++) { const q = at(i); if (w > 1.2) p.line(l[0], l[1] + 1, q[0], q[1] + 1, C[c - 2]); p.line(...l, ...q, C[c]); l = q; }
}
export function note(p, x, y, s, C, kind = 0) { const h = 9 * s; if (kind % 3 === 1) { for (const d of [0, 6 * s]) { ball(p, x + d, y, 2.4 * s, 1.9 * s, C, { bias: 0.4 }); p.beam(x + d + 1.8 * s, y, x + d + 1.8 * s, y - h, max(1, 1.2 * s), C[4]); } p.beam(x + 1.8 * s, y - h, x + 7.8 * s, y - h, max(1.4, 2.6 * s), C[3]); return; } ball(p, x, y, 2.6 * s, 2 * s, C, { bias: 0.4 }); p.beam(x + 2 * s, y, x + 2 * s, y - h, max(1, 1.2 * s), C[4]); if (kind % 3 === 0) p.poly([[x + 2 * s, y - h], [x + 6 * s, y - h + 4 * s], [x + 5 * s, y - h + 7 * s], [x + 4 * s, y - h + 4.6 * s], [x + 2 * s, y - h + 3 * s]], C[3]); }
/** Five lines of music along f(u) -> [x, y]. */
export const staves = (p, f, a, b, C, gap = 3, n = 24) => { for (let j = -2; j <= 2; j++) for (let i = 0; i < n; i++) { const [x, y] = f(lerp(a, b, i / n)), [x1, y1] = f(lerp(a, b, (i + 1) / n)); p.line(x, y + j * gap, x1, y1 + j * gap, C[j ? 3 : 4]); } };
/** A medal of blessing with its ribbon; icon draws on its face. */
export function medal(p, x, y, s, C, icon) { if (s < 0.1) return; for (const e of [-1, 1]) shape(p, [[x + e * 2 * s, y + 6 * s], [x + e * 9 * s, y + 9 * s], [x + e * 9 * s, y + 23 * s], [x + e * 5.6 * s, y + 19 * s], [x + e * 2 * s, y + 22 * s]], (X) => ((X - x) * e < 5 * s ? C[2] : C[1]), C[0]); const n = 12; shape(p, Array.from({ length: n * 2 }, (_, i) => { const a = i * PI / n, r = (i % 2 ? 12.4 : 15) * s; return [x + cos(a) * r, y + sin(a) * r]; }), (X, Y) => (X - x + Y - y < -6 * s ? GOLD[4] : X - x + Y - y < 7 * s ? GOLD[3] : GOLD[2]), GOLD[0]); ball(p, x, y, 10.4 * s, 10.4 * s, C, { ink: GOLD[1], bias: -0.1 }); icon?.(x, y, s); }
/** A box of light wires; its near edges bright, its far ones dim. back or front half only. */
export function box(p, x, y, w, h, d, C, front, fill = 1) { const f = [[x - w, y], [x + w, y], [x + w, y - h], [x - w, y - h]], o = f.map(([a, b]) => [a + d, b - d * 0.6]); if (!front) { veil(p, o, () => [C[1], fill + 1]); p.polyline([...o, o[0]], C[2]); p.line(...f[0], ...o[0], C[2]); return; } veil(p, f, (X, Y) => ((X + Y + 200) % 23 < 5 ? [C[4], fill + 1] : [C[3], fill])); veil(p, [f[3], f[2], o[2], o[3]], () => [C[3], fill + 1]); veil(p, [f[1], o[1], o[2], f[2]], () => [C[2], fill + 1]); for (const i of [1, 2, 3]) p.line(...f[i], ...o[i], C[3]); p.line(...o[1], ...o[2], C[3]); p.line(...o[2], ...o[3], C[3]); p.polyline([...f, f[0]].map(([a, b]) => [a + 1, b + 1]), C[1]); p.polyline([...f, f[0]], C[4]); }
/** Squares that a broken space falls into. */
export function shards(p, x, y, u, n, r, C, seed = 1, squash = 0.8) { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, q = r * (0.3 + 0.7 * rand(i, 1, seed)), d = q * (0.35 + 0.65 * ease.outCubic(u)), s = (2 + 5 * rand(i, 2, seed)) * (1 - u), z = a + u * 4 * (i % 2 ? 1 : -1); if (s < 0.8) continue; const X = x + cos(a) * d, Y = y + sin(a) * d * squash; p.poly([[-1, -0.7], [0.9, -1], [1, 0.8], [-0.7, 1]].map(([m, k]) => [X + (m * cos(z) - k * sin(z)) * s, Y + (m * sin(z) + k * cos(z)) * s]), C[2 + (i % 3)]); p.line(X - s, Y - s, X + s * 0.5, Y - s, C[4]); } }
/** Smoke that hugs the ground or a body: soft-edged lumps in one mass, always moving. */
export const murk = (p, x, y, rx, ry, C, t, k = 1, n = 14, r = 8, a = 1, seed = 1) => cloud(p, Array.from({ length: n }, (_, i) => { const w = i * 2.4 + t * TAU * (i % 2 ? 1 : -1), q = Math.sqrt((i + 0.5) / n); return [x + cos(w) * rx * q * k, y + sin(w) * ry * q * k, r * (0.6 + 0.5 * rand(i, 1, seed)) * k * (0.9 + 0.1 * sin(t * TAU * 2 + i))]; }), C, a);
/** The skeleton of a hero, feet at (x, y). */
export function bones(p, x, y, c, d, s = 1) { const X = (v) => x + v * s, Y = (v) => y + v * s; p.ellipse(X(0), Y(-25), 5 * s, 4.6 * s, c); p.rect(X(-3), Y(-22), 6 * s, 3 * s, c); for (const e of [-1, 1]) p.rect(X(e * 2.4) - 1, Y(-26), 2, 2, d); for (const i of [-2, 0, 2]) p.px(X(i), Y(-20), d); p.line(X(0), Y(-18), X(0), Y(-8), c); for (const v of [-17, -15, -13, -11]) p.line(X(-4), Y(v), X(4), Y(v), c); p.line(X(-3), Y(-8), X(3), Y(-8), c); for (const e of [-1, 1]) { p.line(X(e * 5), Y(-17), X(e * 7), Y(-9), c); p.line(X(e * 2), Y(-7), X(e * 3), Y(-1), c); p.line(X(e * 3), Y(-1), X(e * 5), Y(-1), c); } }
