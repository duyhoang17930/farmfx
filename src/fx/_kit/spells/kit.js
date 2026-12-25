// Shared parts of the spells (see ../spells.js): thick lightning, layered fire, magic circles,
// translucent panes, chains, petals, wings. Same ground plane, light and scale as the skills in ../skill-art.js.
import { ease, hex, noise2, ramp, rand, seg, TAU } from "../../../core/index.js";
import { CREAM } from "../art.js";
import { ball, gem, glint, shape, slab, soft, tube, WHITE } from "../forge.js";
import { drop, flameLick, nugget, shockRing as floorRing } from "../fx-bits.js";
import { chips, column, cut, hold, lerp, motes, slash, sparks, spike, stain } from "../skill-art.js";

export { CREAM, ball, chips, column, cut, drop, ease, flameLick, floorRing, gem, glint, hex, hold, lerp, motes, noise2, nugget, ramp, rand, seg, shape, slab, slash, soft, sparks, spike, stain, TAU, tube, WHITE };
export const K = 0.45, INK = hex("#1a1426"), { cos, sin, PI, floor, min, max, abs, hypot, round, sqrt, atan2 } = Math;
export const STONE = ramp(["#2e3040", "#565a6c", "#848a98", "#b4bab8", "#e4e6d6"]), EARTH = ramp(["#3b2c2c", "#6a4d3d", "#98714f", "#c49c69", "#ead09a"]);
export const pulse = (t, n = 1, o = 0) => sin((t * n + o) * TAU);

/** Whether a point is inside a polygon. */
export const within = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
/** A translucent pane: fn(x, y) returns [colour, sixths of opacity] or nothing. */
export function veil(p, pts, fn) {
  const X = pts.map((q) => q[0]), Y = pts.map((q) => q[1]);
  p.each(min(...X), min(...Y), max(...X), max(...Y), (x, y, sx, sy) => { if (!within(pts, x, y)) return; const q = fn(x, y); if (q) q[1] >= 6 ? p.put(sx, sy, q[0]) : p.blendPx(sx, sy, q[0], q[1] / 6); });
}
/** The path of a discharge, broken at every scale: halved again and again, each half thrown a little to one side. */
export function crooked(x0, y0, x1, y1, seed, jag) {
  let P = [[x0, y0], [x1, y1]], L = hypot(x1 - x0, y1 - y0), A = min(L * 0.2, jag * 1.5 + L * 0.03), n = 0;
  while (L > 4.5 && n < 7) { const Q = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = hypot(c - a, d - b) || 1, k = (rand(i, seed, 17 + n) - 0.5) * 2 * A, u = 0.5 + (rand(i, seed, 47 + n) - 0.5) * 0.3; Q.push([a + (c - a) * u - (d - b) / l * k, b + (d - b) * u + (c - a) / l * k], P[i]); } P = Q; L /= 2; A *= 0.56; n++; }
  return P;
}
/** Lightning: a white thread in a sheath of light, broken at every scale, that splits as it goes; branches leave it the way it
 *  is heading, split again and thin out to nothing. w is its strength at the root, `end` how much of it reaches the tip.
 *  gone 0..1: the channel cools, comes apart and is left as beads of light. */
export function bolt(p, x0, y0, x1, y1, C, seed, { w = 2.4, jag = 6, fork = 1, end = 0.55, gone = 0 } = {}) {
  const main = crooked(x0, y0, x1, y1, seed, jag), L = hypot(x1 - x0, y1 - y0), h = w * 0.27 + 0.35, arms = [[main, h, h * end]];
  const grow = (P, r, len, depth, sd) => { const n = P.length - 1, m = min(6, max(1, round(len / 34))); for (let i = 0; i < m; i++) { if (rand(i, sd, 7) > 0.72 * fork) continue; const j = max(1, min(n - 1, round(n * (0.1 + 0.75 * (i + rand(i, sd, 8)) / m)))), k = max(0, j - 5), [a, b] = P[k], [c, d] = P[j], l = len * (0.2 + 0.28 * rand(i, sd, 10)) * (1 - 0.35 * j / n); if (l < 7) continue; const A = atan2(d - b, c - a) + ((i + sd) % 2 ? 1 : -1) * (0.35 + 0.6 * rand(i, sd, 9)), Q = crooked(c, d, c + cos(A) * l, d + sin(A) * l, sd * 3 + i * 13 + 5, jag * 0.8), z = r * (0.5 + 0.2 * rand(i, sd, 12)); arms.push([Q, z, 0.1]); if (depth) grow(Q, z, l, depth - 1, sd * 5 + i * 7 + 1); } };
  if (fork) grow(main, h, L, L > 60 ? 2 : 1, seed);
  const live = arms.map(([P, r0, r1], q) => P.map(([x, y], i) => { const u = i / (P.length - 1); return [x, y, lerp(r0, r1, u) * (0.75 + 0.5 * rand(floor(i / 2), seed + q, 23)) * (1 - 0.6 * gone), gone > 0 && rand(floor(i / (gone > 0.6 ? 1 : 2)), seed + q, 29) < gone * 1.15]; }));
  for (const [m, add, c] of [[1.25, 1, C[2]], [1, 0.1, C[3]], [0.62, -0.1, C[4]]]) for (const P of live) for (let i = 1; i < P.length; i++) { const [x, y, r, off] = P[i], [a, b] = P[i - 1], z = r * m + add; if (off || (c === C[4] && (gone > 0.45 || z < 0.22))) continue; if (add === 1 && r < 0.45) continue; z < 0.8 ? p.line(a, b, x, y, c) : p.beam(a, b, x, y, z * 2, c); }
  for (const [q, P] of live.entries()) { const st = q ? 6 : 4; for (let i = 0; i + 1 < P.length; i += st) { const j = min(P.length - 1, i + st); if (P[i][3]) continue; const R = 5 + P[i][2] * (q ? 4 : 5); p.glowLine(P[i][0], P[i][1], P[j][0], P[j][1], R, C[2], (q ? 0.3 : 0.5) * (1 - gone)); if (!q && w > 5) p.glowLine(P[i][0], P[i][1], P[j][0], P[j][1], R * 2.4, C[1], 0.45 * (1 - gone)); } }
  return main;
}
/** A ring of current running over the ground, or upright with squash 1: a few crackling arcs that chase each other round it,
 *  each thick in the middle and drawn out to points. k 0..1 is how much of the ring is alight. */
export function arcRing(p, x, y, r, C, seed, { w = 2, squash = K, k = 1, jag = 0.09 } = {}) {
  if (r < 4 || k <= 0) return; const N = r < 24 ? 3 : r < 60 ? 5 : 7, h = w * 0.32 + 0.35, all = Array.from({ length: N }, (_, i) => { const a0 = (i + 0.5 * rand(i, seed, 3)) * TAU / N, len = TAU / N * min(1.05, k) * (0.6 + 0.4 * rand(i, seed, 4)), n = max(4, round(len * r / 4)); return Array.from({ length: n + 1 }, (_, j) => { const a = a0 + len * j / n, q = r * (1 + jag * 1.5 * ((rand(j, seed + i, 5) - 0.5) + 1.2 * (rand(floor(j / 3), seed + i, 6) - 0.5))); return [x + cos(a) * q, y + sin(a) * q * squash, h * sin(PI * (j + 0.3) / (n + 0.6))]; }); });
  for (const [m, add, c] of [[1.2, 0.9, C[2]], [1, 0, C[3]], [0.5, 0, C[4]]]) for (const P of all) for (let i = 1; i < P.length; i++) { const z = P[i][2] * m + add; z < 0.8 ? z > 0.25 && p.line(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], c) : p.beam(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], z * 2, c); }
  for (const P of all) p.glowLine(P[0][0], P[0][1], P[P.length - 1][0], P[P.length - 1][1], 6 + w * 2, C[2], 0.35);
}
/** Where the small lobes of a puff sit: [heading, distance, size], heading and size in the puff's own radius. */
const LOBES = [[-1.9, 0.6, 0.52], [-0.75, 0.66, 0.46], [-2.95, 0.64, 0.48], [0.35, 0.66, 0.42], [2.2, 0.6, 0.44], [1.25, 0.56, 0.4]];
/** Puffs as one bank of smoke. Every puff is a billow, a body with smaller lobes round its edge, never a bare ball: light
 *  comes from the lobe, its puff and the height in the bank together, so tones run on across the lumps.
 *  Same arguments as cloud() of fx-bits. */
export function cloud(p, list, C, a = 1, { rim = true, tone = 0 } = {}) {
  const live = []; if (a <= 0) return;
  for (const [x, y, r] of list) { if (r <= 0.6) continue; live.push([x, y, r < 3 ? r : r * 0.84, x, y, r]); if (r >= 3) for (const [h, d, z] of LOBES) { const w = h + 0.5 * sin(r * 0.9 + h * 3); live.push([x + cos(w) * r * d, y + sin(w) * r * d * 0.92, r * z, x, y, r]); } }
  if (!live.length) return; live.sort((q, r) => q[4] + q[5] * 0.4 - r[4] - r[5] * 0.4 || q[1] - r[1]);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y, r] of live) { x0 = min(x0, x - r); y0 = min(y0, y - r); x1 = max(x1, x + r); y1 = max(y1, y + r); } x0 = floor(x0); y0 = floor(y0);
  const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(y1) - y0 + 1, at = (i) => C[max(0, min(4, i + tone))], own = new Int16Array(w * h).fill(-1), f = p.fx < 0 ? -1 : 1;
  for (const [n, [cx, cy, r]] of live.entries()) for (let j = max(0, floor(cy - r) - y0), e = min(h - 1, Math.ceil(cy + r) - y0); j <= e; j++) for (let i = max(0, floor(cx - r) - x0), g = min(w - 1, Math.ceil(cx + r) - x0); i <= g; i++) { const dx = i + x0 + 0.5 - cx, dy = j + y0 + 0.5 - cy; if (dx * dx + dy * dy < r * r) own[j * w + i] = n; }
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) { if (own[k] < 0) continue; const [cx, cy, r, X, Y, R] = live[own[k]], x = i + x0 + 0.5, y = j + y0 + 0.5;
    const near = (X, Y, R) => { const u = (x - X) * f / R + 0.32, v = (y - Y) / R + 0.44; return sqrt(u * u + v * v); }, l = 1.12 - 0.62 * near(cx, cy, r) - 0.52 * near(X, Y, R) + 0.16 * (1 - 2 * j / h), edge = rim && (j === h - 1 || own[k + w] < 0 || (f > 0 ? i === w - 1 || own[k + 1] < 0 : !i || own[k - 1] < 0));
    const c = edge && l < 0.2 ? at(1) : l > 0.62 ? at(4) : l > 0.12 ? at(3) : l > -0.3 || r < 2.4 ? at(2) : at(1); if (a >= 1) p.px(i + x0, j + y0, c); else p.blend(i + x0, j + y0, c, a); }
}
// Turbulence that repeats: 32 cells across, 4 (and 8 at half the size) down, so a fire may run up through it for ever.
const TURB = Array.from({ length: 12 }, (_, j) => Float32Array.from({ length: 32 }, (_, i) => rand(i, j, 77) * 2 - 1));
const turb1 = (x, y, o, n) => { const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), A = TURB[o + (((j % n) + n) % n)], B = TURB[o + (((j + 1) % n + n) % n)], q = i & 31, r = (i + 1) & 31; return (A[q] + (A[r] - A[q]) * a) * (1 - b) + (B[q] + (B[r] - B[q]) * a) * b; };
/** -1..1. cell: its size in px; ph in whole turns, each turn carries it up by four cells. */
export const turb = (x, y, cell, ph = 0) => 0.66 * turb1(x / cell, y / cell + ph * 4, 0, 4) + 0.34 * turb1(x / cell * 2 + 7, y / cell * 2 + ph * 8, 4, 8);
/** Fire as a body of hot gas, no outline and no parts: puffs [x, y, r, heat] melt into one another, turbulence tears their
 *  edge, and the heat at each place picks its tone. heat 1.2 is white, 0.7 orange, 0.35 dark red; below 0.2 it is smoke of
 *  the ramp S, if there is one. ph turns the turbulence, cell is its size, amp how far it tears, eat 0..1 opens holes. */
export function gas(p, puffs, C, { S = null, ph = 0, cell = 9, amp = 4, eat = 0, thin = 0.16, mx = 0, my = 0, zoom = 1, full = 2.2 } = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const L = puffs.filter((q) => q[2] > 0.7); if (!L.length || eat >= 1) return;
  for (const [x, y, r] of L) { x0 = min(x0, x - r); y0 = min(y0, y - r); x1 = max(x1, x + r); y1 = max(y1, y + r); } const A = Math.ceil(amp) + 2; x0 = floor(x0) - A; y0 = floor(y0) - A;
  const w = min(520, Math.ceil(x1) + A - x0), h = min(520, Math.ceil(y1) + A - y0), D = new Float32Array(w * h), H = new Float32Array(w * h);
  for (const [x, y, r, e] of L) { const r2 = r * r; for (let j = max(0, floor(y - r - y0)), J = min(h - 1, Math.ceil(y + r - y0)); j <= J; j++) { const dy = j + y0 + 0.5 - y, q0 = r2 - dy * dy; if (q0 <= 0) continue; const m = sqrt(q0); for (let i = max(0, Math.ceil(x - m - x0 - 0.5)), I = min(w - 1, floor(x + m - x0 - 0.5)), k = j * w + i; i <= I; i++, k++) { const dx = i + x0 + 0.5 - x, q = (q0 - dx * dx) / r2, z = q * q; D[k] += z; H[k] += z * e; } } }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = (i + x0 - mx) / zoom, Y = (j + y0 - my) / zoom, n = turb(X, Y, cell, ph), m = turb(X + 91, Y + 37, cell, ph), a = round(i + n * amp), b = round(j + m * amp * 0.8); if (a < 1 || b < 1 || a >= w || b >= h) continue; const k = b * w + a, d = D[k]; if (d < thin) continue;
    if (eat > 0 && (!S || H[k] >= 0.3 * d) && 0.5 + 0.5 * m - 0.28 * min(1, d) < eat * 1.2 - 0.25) continue; const e = H[k] / d, v = e * (0.3 + 0.7 * sqrt(min(1, d / full))) + (0.15 * n + 0.17 * turb(X + 13, Y + 5, cell * 0.42, ph * 2)) * min(1, e * 2);
    if (S && e < 0.36 + 0.1 * n) { const q = k - 4 * w - 3, g = q > 0 ? d - D[q] : d, l = 0.42 + 0.34 * g + 0.16 * m - 0.12 * j / h - (e > 0.16 ? 0.3 : 0); p.blend(i + x0, j + y0, S[max(0, min(4, floor(l * 4.4)))], min(0.92, 0.2 + d * 0.8) * (1 - eat) ** 0.7); continue; }
    p.px(i + x0, j + y0, v > 1.04 ? WHITE : v > 0.78 ? C[4] : v > 0.54 ? C[3] : v > 0.3 ? C[2] : v > 0.16 || !S ? C[1] : C[0]);
  }
}
/** Tongues of flame as one body of gas. list: [x, y, length, half width, phase, heading (0 up, PI / 2 right)].
 *  ph runs in whole turns over a loop. */
export function flames(p, list, C, ph) {
  const L = [], Q = list.filter((q) => q[2] > 2 && q[3] > 0.6); if (!Q.length) return; let W = 0;
  for (const [x, y, l, w, o = 0, a = 0] of Q) { W += w; const n = max(6, min(18, Math.ceil(l / (w * 0.42)))), c = cos(a), s = sin(a), f = (o - ph) * TAU, reach = l * (1.2 + 0.16 * sin(f + o * 9)); for (let j = 0; j < n; j++) { const u = j / (n - 1), m = w * (1.15 * sin(u * 4.4 + f) + 0.45 * sin(u * 8.5 + f * 2)) * u ** 0.9, d = reach * u, r = w * 1.12 * (1 - u) ** 0.8 * (0.82 + 0.4 * sin(PI * min(1, u * 1.9))) * (u > 0.45 ? 1 + 0.35 * sin(u * 17 + f * 2) : 1); L.push([x + s * d + c * m, y - c * d + s * m, max(1.3, r), 1.12 - 0.7 * u]); } }
  W /= Q.length; gas(p, L, C, { ph, cell: max(3.4, min(11, W * 0.85)), amp: min(8, 0.5 + W * 0.44), full: 3.4, thin: 0.15 });
}
/** One small lick of fire, h px high, its tip pushed sway px aside: flameLick of fx-bits as gas, without an outline. */
export const lick = (p, x, y, h, sway, C) => flames(p, [[x, y, h * 1.4, h * 0.36, x * 0.137, sway * 0.06]], C, sway * 0.14);
/** A comet: a hot head with tongues of its own ramp streaming away behind it. a is where it is heading; ph in whole turns. */
export function comet(p, x, y, r, len, a, C, ph) {
  if (r < 0.8) return; const b = a - PI / 2, c = cos(a), s = sin(a);
  flames(p, [[0, 0, 1, 1, 0], [-0.1, -0.55, 0.62, 0.62, 0.35], [-0.1, 0.55, 0.68, 0.62, 0.7]].map(([u, v, l, w, o]) => [x + (u * c - v * s) * r, y + (u * s + v * c) * r, len * l * (0.93 + 0.09 * sin((ph + o) * TAU)), r * w, o, b]), C, ph);
  p.glow(x, y, r * 3, C[3], 0.5);
}
/** Fire as one body in three nested tones. list: [[x, y, r], ...]. */
export function blaze(p, list, C, up = 0) {
  for (const [tone, s] of [[-1, 1], [0, 0.72], [1, 0.42]]) cloud(p, list.map(([x, y, r]) => [x, y + (1 - s) * up, r * s]).filter((q) => q[2] > 0.6), C, 1, { tone, rim: tone < 1 });
}
/** A fire standing on the ground: a tall tongue among shorter ones, whose tips tear off and fly up. */
export function pyre(p, t, x, y, w, h, C, k = 1, seed = 1) {
  if (k <= 0.05) return; const L = [], o = seed * 0.37;
  for (const [m, l, r, q] of [[0, 1, 0.62, 0], [-0.5, 0.66, 0.44, 0.35], [0.52, 0.72, 0.44, 0.7], [-0.86, 0.36, 0.3, 0.15], [0.88, 0.4, 0.3, 0.55]]) L.push([x + m * w * k, y - (abs(m) < 0.3 ? 0 : 1), h * l * k * (0.88 + 0.16 * pulse(t, 6, q + o)), w * r * k, q + o]);
  for (let i = 0; i < 3; i++) { const v = (t * 5 + i / 3 + o) % 1, z = sin(PI * v); L.push([x + (i - 1) * w * 0.42 * k + 3 * sin(v * 5 + i), y - h * k * (0.55 + 0.55 * v), 9 * z * k, 2.6 * z * k, i / 3]); } flames(p, L, C, t * 6);
}
/** Dust that rolls out from a blow in a few torn clumps, each going at its own time. */
export function dust(p, x, y, u, r, C = CREAM, n = 9, s = 5) {
  if (u <= 0 || u >= 1) return; const L = [];
  for (let i = 0; i < n; i++) { const a = (i + 0.6 * rand(i, 9, 2)) * TAU / n, v = min(1, u / (0.55 + 0.45 * rand(i, 6, 2))), R = r * ease.outCubic(v) * (0.7 + 0.35 * rand(i, 5, 2)), z = s * min(1, v * 9) * (1 - v) ** 0.8 * 1.5;
    for (const [q, dy, m] of [[0, 0, 1], [0.13, 1, 0.72], [-0.14, 0.5, 0.8], [0.04, -0.7, 0.62]]) L.push([x + cos(a + q) * R, y + sin(a + q) * R * K + dy * s * 0.5 - 5 * v, z * m]); }
  cloud(p, L, C, 5 / 6);
}
/** Half of an upright ring of fire or air seen nearly edge on; front: the half nearer to us. */
export const hoop = (p, x, y, rx, ry, w, C, front) => { if (w < 0.6 || rx < 2) return; p.each(x - rx, y - ry, x + rx, y + ry, (X, Y, sx, sy) => { const u = (X - x) / rx, v = (Y - y) / ry; if (u < 0 !== front || u * u + v * v > 1) return; const q = w * (1 - v * v) ** 0.5 + 0.6, e = sqrt(1 - v * v) * rx - abs(X - x); if (e > q) return; p.put(sx, sy, e < q * 0.3 ? C[front ? 2 : 1] : e < q * 0.7 ? C[front ? 4 : 2] : C[front ? 3 : 1]); }); };
/** A patch of flames burning on the ground or on somebody. */
export function burning(p, t, n, w, h, C, k = 1, y = 0) { for (let i = 0; i < n; i++) { const a = i * 2.4, r = w * sqrt((i + 0.5) / n), s = h * k * (0.65 + 0.35 * rand(i, 3, 4)) * (0.85 + 0.15 * pulse(t, 5, i * 0.37)); if (s > 1.5) flames(p, [[cos(a) * r, y + sin(a) * r * K, s * 1.7, s * 0.42, i * 0.37, 0.14 * pulse(t, 4, i * 0.29)]], C, t * 6); } }
/** A magic circle on the ground: two rings and a star polygon between them. k draws it on; skip is the star's step. */
export function sigil(p, x, y, r, C, turn, k = 1, n = 6, skip = 2) {
  if (r < 3 || k <= 0) return; const at = (a, q) => [x + cos(a) * r * q, y + sin(a) * r * q * K], N = 40;
  for (const [q, c] of [[1, C[3]], [0.8, C[2]]]) for (let i = 0; i < N * k; i++) p.line(...at(turn + (i / N) * TAU, q), ...at(turn + ((i + 1) / N) * TAU, q), c);
  for (let i = 0; i < n; i++) { if (i / n > k) break; const a = -turn + (i / n) * TAU; p.line(...at(a, 0.8), ...at(a + (skip / n) * TAU, 0.8), C[2]); const [u, v] = at(a, 0.9); p.rect(round(u) - 1, round(v), 2, 1, C[4]); }
  p.glow(x, y, r * 0.9, C[2], 0.22 * k);
}
/** The shape of a person about the hero's size, feet at (0, 0): for frost, stone and after-images. */
const MAN = (() => {
  const seg2 = (x, y, a, b, c, d, r) => { const u = max(0, min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return hypot(x - a - (c - a) * u, y - b - (d - b) * u) < r; }, m = new Uint8Array(22 * 36);
  for (let j = 0; j < 36; j++) for (let i = 0; i < 22; i++) { const x = i - 10.5, y = j - 34.5, a = abs(x); m[j * 22 + i] = +((x / 6.5) ** 2 + ((y + 24) / 6) ** 2 < 1 || within([[-7, -24], [-7.6, -29], [-4, -30.6], [-3, -33], [0, -31], [4, -32.6], [4.4, -30], [7.6, -28.6], [6.6, -23]], x, y) || (y > -19 && y < -9 && a < 4.4 + (y > -11.4 ? (y + 11.4) * 0.5 : 0)) || [-1, 1].some((e) => seg2(x, y, e * 4.6, -16.4, e * 7.4, -12, 1.9) || seg2(x, y, e * 7.4, -12, e * 7.2, -8.2, 1.6) || seg2(x, y, e * 2.7, -9, e * 3, -2, 1.9) || seg2(x, y, e * 3, -1, e * 4.6, -0.9, 1.2))); }
  return m;
})();
export const person = (x, y) => { const i = floor(x + 11), j = floor(y + 35); return i >= 0 && i < 22 && j >= 0 && j < 36 && !!MAN[j * 22 + i]; };
export function ghost(p, x, y, fn) { p.each(x - 10, y - 34, x + 10, y + 1, (X, Y, sx, sy) => { if (!person(X - x, Y - y)) return; const q = fn(X - x, Y - y); if (q) q[1] >= 6 ? p.put(sx, sy, q[0]) : p.blendPx(sx, sy, q[0], q[1] / 6); }); }
/** A chain along a path; k shows the first part of it. */
export function chain(p, pts, C, k = 1) {
  const seg2 = []; let L = 0; for (let i = 1; i < pts.length; i++) { const l = hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg2.push([L, l, pts[i - 1], pts[i]]); L += l; }
  for (let d = 2, i = 0; d < L * k; d += 4.4, i++) { const s = seg2.find((q) => d <= q[0] + q[1]) ?? seg2.at(-1), u = (d - s[0]) / (s[1] || 1), x = lerp(s[2][0], s[3][0], u), y = lerp(s[2][1], s[3][1], u), a = atan2(s[3][1] - s[2][1], s[3][0] - s[2][0]);
    if (i % 2) tube(p, [[x - cos(a) * 2.2, y - sin(a) * 2.2], [x + cos(a) * 2.2, y + sin(a) * 2.2]], 0.9, C, { tone: 3 }); else { p.ellipse(x, y, 3.2, 2.8, C[0]); p.ellipse(x, y, 2.4, 2, (q, b) => (q < 0.45 ? C[0] : sin(b) < 0 ? C[4] : C[3])); } }
}
/** A pointed petal from (x, y) along a, l long, w half wide. */
export function petal(p, x, y, a, l, w, C, tone = 3) {
  if (l < 1.5) return p.px(x, y, C[tone]); const u = cos(a), v = sin(a), at = (s, q) => [x + u * s - v * q, y + v * s + u * q];
  shape(p, soft([at(0, 0), at(l * 0.35, -w), at(l * 0.75, -w * 0.7), at(l, 0), at(l * 0.75, w * 0.7), at(l * 0.35, w)], 1), (X, Y) => { const s = (X - x) * u + (Y - y) * v, q = -(X - x) * v + (Y - y) * u; return s > l * 0.72 ? C[min(4, tone + 1)] : q < 0 ? C[tone] : C[max(1, tone - 1)]; }, C[max(0, tone - 2)]);
}
/** One wing of side s: a bone that arches out from the shoulder with two rows of feathers hanging from it.
 *  lift -1 (down) .. 1 (up); fold 0 spread .. 1 closed in front of the body. */
export function windWing(p, s, x, y, size, lift, fold, C) {
  const up = 0.5 + lift * 0.28, B = soft([[0, 0], [size * lerp(0.3, 0.3, fold), -size * lerp(up * 0.75, 0.24, fold)], [size * lerp(0.66, 0.42, fold), -size * lerp(up, 0.16, fold)], [size * lerp(0.94, 0.34, fold), -size * lerp(up * 0.82, 0.02, fold)]], 2, false);
  const at = (v) => { const q = v * (B.length - 1), i = min(B.length - 2, floor(q)), u = q - i; return [lerp(B[i][0], B[i + 1][0], u), lerp(B[i][1], B[i + 1][1], u)]; };
  const row = (n, long, w, tone, v0) => { for (let i = 0; i < n; i++) { const v = lerp(v0, 1, i / (n - 1)), [bx, by] = at(v), a = lerp(lerp(1.75, 0.12 - lift * 0.35, v ** 1.3), lerp(1.5, 1.95, v), fold), l = size * long * lerp(lerp(0.5, 1, v), lerp(0.75, 1.25, v), fold), W = w * size / 56, bend = lerp(0.22, -0.12, fold) * l, tx = bx + cos(a) * l, ty = by + sin(a) * l, mx = bx + cos(a) * l * 0.5 + sin(a) * bend * 0.6, my = by + sin(a) * l * 0.5 - cos(a) * bend * 0.6;
    tube(p, soft([[bx, by], [mx, my], [tx, ty]], 1, false).map(([X, Y]) => [x + s * X, y + Y]), (q) => W * (q < 0.75 ? 0.75 + 0.35 * q : (1 - q) * 4 + 0.12), C, { tone, ink: C[1] }); } };
  row(9, 0.62, 4.1, 2, 0.1); row(7, 0.34, 3.6, 3, 0.08); tube(p, B.map(([X, Y]) => [x + s * X, y + Y]), (v) => (3.4 - 1.6 * v) * size / 56, C, { tone: 3, ink: C[1] });
}
/** The flash of a hit: a jagged star with a white heart and long thin spikes, k 0 to 1. */
export function hitStar(p, x, y, r, k, C, points = 8) {
  if (k <= 0 || k >= 1) return; const out = r * ease.outCubic(min(1, k * 1.4)), body = 0.42 * (1 - ease.inQuad(k)), n = points * 2;
  for (let i = 0; i < points; i++) { const a = i * TAU / points + 0.2, l = (i % 2 ? 0.66 : 1) * out, m = out * ease.inQuad(k) * (i % 2 ? 0.66 : 1); p.beam(x + cos(a) * m, y + sin(a) * m * 0.85, x + cos(a) * l, y + sin(a) * l * 0.85, k < 0.35 ? 2 : 1, C[i % 2 ? 3 : 4]); }
  for (const [q, c] of [[1.25, C[2]], [1, C[3]], [0.7, C[4]]]) { const R = r * body * q; if (R > 2) p.poly(Array.from({ length: n }, (_, i) => { const a = i * PI / points + 0.2, w = R * (i % 2 ? 0.52 : 1.25 + 0.3 * sin(i * 2.6)); return [x + cos(a) * w, y + sin(a) * w * 0.85]; }), c); }
  if (k < 0.5) p.glow(x, y, r, C[3], 0.5);
}
/** A dome or bubble of something clear: a thin fill, a bright rim, flowing bands; front only or the whole of it. */
export function bubble(p, x, y, rx, ry, C, t, k = 1, bands = 3) {
  if (rx < 3) return; p.each(x - rx, y - ry, x + rx, y + ry, (X, Y, sx, sy) => { const u = (X - x) / rx, v = (Y - y) / ry, q = u * u + v * v; if (q > 1) return; const e = (1 - sqrt(q)) * min(rx, ry);
    if (e < 1.3) return p.put(sx, sy, u + v < 0.3 ? C[4] : C[3]); if (e < 3) return p.blendPx(sx, sy, C[3], 4 / 6);
    const b = bands ? sin((v * bands + u * 0.6 + sin(u * 3 + t * TAU) * 0.18 - t * 2) * PI) : 0; p.blendPx(sx, sy, b > 0.86 ? C[4] : C[2], (b > 0.86 ? 4 : q > 0.6 ? 2 : 1) / 6 * k); });
  p.arc(x, y, min(rx, ry) * 0.72, 1.6, PI * 1.08, PI * 1.38, C[4]);
}
/** A scar scorched or cracked into the ground: n crooked rays. */
export function cracks(p, x, y, r, n, c, seed = 1) { if (r < 3) return; for (let i = 0; i < n; i++) { const a = (i + rand(i, 1, seed) * 0.6) * TAU / n, R = r * (0.6 + 0.4 * rand(i, 2, seed)); p.polyline([[x, y], [x + cos(a + 0.35) * R * 0.4, y + sin(a + 0.35) * R * 0.4 * K], [x + cos(a - 0.2) * R * 0.7, y + sin(a - 0.2) * R * 0.7 * K], [x + cos(a) * R, y + sin(a) * R * K]], c); } }
/** Bits drawn in toward a point while power gathers. */
export function gather(p, x, y, u, n, r, C, seed = 1) { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const v = (u * 1.6 + rand(i, 1, seed)) % 1, a = rand(i, 2, seed) * TAU + v, q = r * (1 - v), l = 5 * sin(PI * v); if (l > 0.8) p.line(x + cos(a) * q, y + sin(a) * q * 0.8, x + cos(a) * (q + l), y + sin(a) * (q + l) * 0.8, C[v > 0.5 ? 4 : 3]); } }
/** The frame of a flickering thing: a whole number that changes about n times a second. */
export const beat = (t, d, n = 15) => floor(t * d * n);
/** Draw with the origin moved to (x, y). */
export function shift(p, x, y, fn) { const { tx, ty } = p, X = p.toX(x, y), Y = p.toY(x, y); p.tx = X; p.ty = Y; fn(p); p.tx = tx; p.ty = ty; }
