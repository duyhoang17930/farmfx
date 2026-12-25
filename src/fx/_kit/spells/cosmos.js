// What space is made of in the spells: the deep sky seen through a hole, clear crystal, black holes, cubes that turn in
// more than one way, spheres of hexagons, rings of brass about an axis, and the ground when something pushes it.
import { abs, atan2, cos, EARTH, floor, hypot, INK, K, max, min, noise2, PI, rand, sin, sqrt, TAU, veil, WHITE } from "./kit.js";
import { limb, mass, orb, OUT, placer, sculpt } from "./sculpt.js";

const { asin } = Math;

/** The deep sky at (x, y): nebula in drifting banks, stars of two sizes. o slides the clouds, in px. */
export const deep = (C, x, y, o = 0) => { const a = floor(x), b = floor(y), r = rand(a, b, 9); if (r > 0.988) return WHITE; if (r > 0.974) return C[3]; const n = noise2((x + o) / 21, y / 14, 3) + 0.5 * noise2((x - o * 0.6) / 8, y / 7, 7); return n > 0.74 ? C[3] : n > 0.42 ? C[2] : n > 0.08 ? C[1] : n > -0.3 ? C[0] : INK; };
/** Parts of a figure cut out of the deep sky: the lit tones stay, the rest is nebula and stars. */
export const starry = (T, C, o = 0) => T.map((q) => ({ ...q, at: (x, y, f) => { const v = q.at(x, y, f); if (v === OUT || v > 4 || v < 0 || v >= 3) return v; const r = rand(floor(x), floor(y), 9); if (r > 0.985) return WHITE; const n = noise2((x + o) / 13, y / 11, 3); return n > 0.4 ? min(4, v + 1) : n < -0.45 ? max(0, v - 1) : v; } }));

/** A pane of clear crystal. front: it faces us; ph (whole turns) runs a gleam over it; a: how dense it is, in sixths. */
export function pane(p, P, C, { front = true, ph = 0, seed = 0, a = 2, sky = false, edge = true } = {}) {
  P = P.map((q) => [q[0], q[1]]);
  const cx = P.reduce((s, q) => s + q[0], 0) / P.length, cy = P.reduce((s, q) => s + q[1], 0) / P.length, z = max(6, ...P.map((q) => abs(q[0] - cx) + abs(q[1] - cy)));
  veil(p, P, (X, Y) => { const s = (X - cx + (Y - cy) * 0.75) / z, g = ((s * 0.5 + 0.5 - ph * 2 + seed * 0.37) % 1 + 1) % 1; if (front && g < 0.09) return [C[4], 5]; if (front && g > 0.14 && g < 0.18) return [C[4], 3]; if (sky) return [deep(C, X + seed * 40, Y), front ? a + 2 : a]; return [s < -0.35 ? C[front ? 4 : 2] : s < 0.25 ? C[front ? 3 : 1] : C[front ? 2 : 1], a]; });
  if (!edge) return; const n = P.length; for (let i = 0; i < n; i++) { const [q, r] = [P[i], P[(i + 1) % n]], up = q[1] + r[1] < cy * 2 || q[0] + r[0] < cx * 2 - 2; if (front) p.line(q[0] + (q[0] < cx ? 1 : -1), q[1] + (q[1] < cy ? 1 : -1), r[0] + (r[0] < cx ? 1 : -1), r[1] + (r[1] < cy ? 1 : -1), C[2]); p.line(...q, ...r, C[front ? (up ? 4 : 3) : 2]); }
}

/** A black hole, r px to its edge: the dark, the ring of light about it, its disc seen at a slant and bent up over the top.
 *  ph turns the disc (whole turns); wide: how far the disc reaches, in r. */
export function blackHole(p, x, y, r, C, ph, { wide = 3.1, tilt = 0.3 } = {}) {
  if (r < 1.5) return; p.glow(x, y, r * 4.4, C[2], 0.55); const W = r * wide;
  p.each(x - W, y - max(W * tilt, r * 1.8), x + W, y + max(W * tilt, r * 1.8), (X, Y, sx, sy) => { const u = (X - x) / r, v = (Y - y) / r, d = hypot(u, v), e = hypot(u, v / tilt), a = atan2(v / tilt, u), q = (e - 1.35) / (wide - 1.35), s = sin(a * 2 + e * 3.2 - ph * TAU * 2) + 0.6 * sin(a * 5 - e * 5 - ph * TAU * 5), lit = 1 - q + 0.28 * s - 0.2 * u / wide;
    const disc = q > 0 && q < 1 - 0.12 * (1 + s) ? (lit > 0.82 ? WHITE : lit > 0.56 ? C[4] : lit > 0.32 ? C[3] : lit > 0.1 ? C[2] : C[1]) : 0; if (disc && v > 0) return p.put(sx, sy, disc); if (d < 1) return p.put(sx, sy, INK); if (d < 1.13) return p.put(sx, sy, WHITE); const h = 1.62 + 0.1 * sin(atan2(v, u) * 7 - ph * TAU * 3) - 0.24 * max(0, v); if (d < h) return p.put(sx, sy, d < 1.28 ? C[4] : d < 1.44 ? C[3] : C[2]); if (disc) p.put(sx, sy, disc); });
}
/** Streaks and stones that wind down into (x, y) from r px out. t runs them; k how many are there. */
export function infall(p, x, y, r, C, t, n = 26, k = 1, squash = K) { for (let i = 0; i < n; i++) { const v = (t + rand(i, 1, 4)) % 1, a = i * 2.4 + v * v * 7, R = r * (1 - v) ** 0.8, b = a - 0.22 - 0.2 * v, Q = r * min(1, 1 - v + 0.07) ** 0.8; if (rand(i, 3, 4) > k || v < 0.04) continue; p.line(x + cos(a) * R, y + sin(a) * R * squash, x + cos(b) * Q, y + sin(b) * Q * squash, C[v > 0.6 ? 4 : v > 0.25 ? 3 : 2]); } }

/** Corners of a cube of half-side S about (x, y), turned by a, seen from a little above: [X, Y, depth]. */
export const corners = (x, y, S, a, tip = 0.36, tall = 1) => [-1, 1].flatMap((n) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([m, l]) => { const X = m * cos(a) - l * sin(a), Z = m * sin(a) + l * cos(a); return [x + X * S, y + n * S * tall * 0.94 + Z * S * tip, Z]; }));
const FACES = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
/** A cube of crystal; its far walls when front is false, near walls and lid when true. o goes to pane(); up 0..1 raises it. */
export function cube(p, x, y, S, a, C, front, { tip = 0.36, tall = 1, frame = 0, ...o } = {}) {
  if (S < 2) return; const V = corners(x, y, S, a, tip, tall), Z = (f) => f.reduce((s, i) => s + V[i][2], 0); if (!front) pane(p, [4, 5, 6, 7].map((i) => V[i]), C, { ...o, front: false, a: 3 }); for (const [i, f] of FACES.entries()) if (Z(f) > 0 === front) pane(p, f.map((j) => V[j]), C, { ...o, front, seed: i + 1 }); if (front) pane(p, [0, 1, 2, 3].map((i) => V[i]), C, { ...o, front: true, seed: 6 });
  if (frame) { const E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]], T = []; for (const [i, j] of E) { const z = V[i][2] + V[j][2]; if ((i < 4 && j < 4 ? 1 : z) > 0 !== front) continue; T.push(limb([V[i], V[j]], frame, C, { tone: 2 })); } for (const [i, v] of V.entries()) if ((i < 4 ? 1 : v[2]) > 0 === front) T.push(orb(v[0], v[1], frame * 1.9, frame * 1.9, C, { tone: 3 })); sculpt(p, T, C[0]); }
}
/** The cube inside the cube, and the eight lines that join them: q 0..1 is how small the inner one is. */
export function tesseract(p, x, y, S, a, C, q, tip = 0.36) { if (S < 3) return; const A = corners(x, y, S, a, tip), B = corners(x, y, S * q, -a * 1.6, tip); for (let i = 0; i < 8; i++) p.line(A[i][0], A[i][1], B[i][0], B[i][1], C[2]); for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) p.beam(B[i][0], B[i][1], B[j][0], B[j][1], 1.4, C[B[i][2] + B[j][2] > 0 ? 4 : 3]); p.glow(x, y, S * 0.8, C[3], 0.4); }

/** A sphere of hexagonal panes, R px, turning; front or back half. show(i, lat) 0..1 is how much of each pane is there. */
export function hexSphere(p, x, y, R, C, turn, front, { show = () => 1, ph = 0, a = 1, tilt = 0.32, struck = () => 0 } = {}) {
  if (R < 6) return; const c = cos(tilt), s = sin(tilt); let n = 0; for (const [r, lat] of [-1.18, -0.72, -0.24, 0.24, 0.72, 1.18].entries()) { const N = [5, 9, 12, 12, 9, 5][r]; for (let i = 0; i < N; i++, n++) { const lon = (turn.call ? turn(N, r) : turn) + (i + (r % 2) * 0.5) * TAU / N, k = show(n, lat); if (k < 0.05) continue; const at = (la, lo) => { const X = cos(la) * cos(lo), Y = sin(la), Z = cos(la) * sin(lo); return [x + R * X, y + R * (Y * c + Z * s), Z * c - Y * s]; }, m = at(lat, lon); if (m[2] > 0 !== front) continue; const P = []; for (let j = 0; j < 6; j++) { const g = j * TAU / 6 + PI / 6, w = 0.268 * k; P.push(at(lat + sin(g) * w, lon + cos(g) * w / cos(lat * 0.93))); }
    const u = struck((m[0] - x) / R, (m[1] - y) / R, m[2]), lit = u > 0.5 || sin(ph * TAU + lat * 2.4 + lon * 0.5) > 0.86; veil(p, P, (X, Y) => { const e = (X - m[0] + (Y - m[1]) * 0.8) / R; return front ? (lit ? [C[4], 4] : e < -0.1 ? [C[4], a + 2] : [C[3], a]) : [C[1], a + 1]; }); p.polyline([...P, P[0]], C[front ? (lit || m[2] < 0.45 ? 4 : 3) : 2]); } }
}
/** A ring about (x, y), R px, tipped by a (about the line of sight) and b (towards us): the near or the far half. */
export function ring3(p, x, y, R, a, b, w, C, front, marks = 0) {
  if (R < 3) return; const N = 52, at = (g, q = 1) => { const u = cos(g) * R * q, v = sin(g) * R * q, Y = v * sin(b), Z = v * cos(b); return [x + u * cos(a) - Y * sin(a), y + u * sin(a) + Y * cos(a), Z]; }; for (let i = 0; i < N; i++) { const g = i * TAU / N, A = at(g), B = at(g + TAU / N); if (sin(g + 0.03) > 0 !== front) continue; if (w > 1.4) p.beam(A[0], A[1] + 1, B[0], B[1] + 1, w, C[front ? 1 : 0]); p.beam(A[0], A[1], B[0], B[1], w, C[front ? (i % 13 < 4 ? 4 : 3) : 2]); if (marks && i % marks === 0) { const Q = at(g, 0.88); p.line(A[0], A[1], Q[0], Q[1], C[front ? 4 : 2]); } }
}
/** A toothed wheel of n teeth, turned by a; squash < 1 lays it down. */
export function gear(p, x, y, r, n, a, C, squash = 1, alpha = 6) {
  if (r < 4) return; const P = []; for (let i = 0; i < n; i++) for (const [d, q] of [[-0.32, 0.84], [-0.2, 1], [0.2, 1], [0.32, 0.84]]) { const g = a + (i + d) * TAU / n; P.push([x + cos(g) * r * q, y + sin(g) * r * q * squash]); } veil(p, P, (X, Y) => { const u = (X - x) / r, v = (Y - y) / r / squash, d = hypot(u, v), g = atan2(v, u) - a, sp = abs(((g / TAU * 5 + 10) % 1) - 0.5) * d; if (d < 0.12) return 0; if (d > 0.34 && d < 0.62 && sp < 0.36 * d) return 0; return [u + v < -0.3 && d > 0.6 ? C[4] : d > 0.78 ? C[3] : C[2], alpha]; }); p.polyline([...P, P[0]], C[alpha > 4 ? 1 : 3]);
}
/** A ring of runes standing upright, seen from the side: rx by ry about (x, y); near half in front. */
export function runeRing(p, x, y, rx, ry, C, turn, front, w = 3) {
  if (ry < 4) return; const at = (g, q = 1) => [x + cos(g) * rx * q, y + sin(g) * ry * q], N = 44; for (let i = 0; i < N; i++) { const g = i * TAU / N; if (cos(g + 0.07) > 0 !== front) continue; const c = C[front ? 4 : 2]; p.beam(...at(g), ...at(g + TAU / N), w, C[front ? 3 : 1]); p.line(...at(g), ...at(g + TAU / N), c); p.line(...at(g, 0.76), ...at(g + TAU / N, 0.76), C[front ? 3 : 1]); } for (let i = 0; i < 14; i++) { const g = turn + i * TAU / 14; if (cos(g) > 0 !== front) continue; const A = at(g, 0.82), B = at(g, 0.94), z = rand(i, 2, 2); p.line(...A, ...B, C[front ? 4 : 2]); if (z > 0.3) p.line(...at(g + 0.09, z > 0.6 ? 0.82 : 0.94), ...(z > 0.6 ? A : B), C[front ? 4 : 2]); }
}

/** Slabs of ground tipped up in a ring r px out, k 0..1 of their height h, leaning away from the middle. half: 0 all, 1 the
 *  near ones, -1 the far ones. */
export function upheaval(p, x, y, r, h, k, C = EARTH, n = 14, half = 0, seed = 1) {
  if (k < 0.04) return; const L = []; for (let i = 0; i < n; i++) L.push([sin(i * TAU / n + 0.4 * rand(i, 1, seed)), i * TAU / n + 0.4 * rand(i, 1, seed), i]); L.sort((a, b) => a[0] - b[0]); for (const [z, a, i] of L) { if (half && z > 0 !== half > 0) continue; const c = cos(a), H = h * k * (0.55 + 0.75 * rand(i, 2, seed)), w = r * 2.5 / n * (0.8 + 0.5 * rand(i, 3, seed)), X = x + c * r, Y = y + z * r * K, tx = X + c * H * 0.65, ty = Y - H * (0.9 - 0.25 * z), b = w * (0.3 + 0.5 * min(1, k * 1.4)), P = [[X - b, Y + 2], [tx - b * 0.95, ty + H * 0.34], [tx - b * 0.3, ty], [tx + b * 0.5, ty + H * 0.1], [tx + b * 0.9, ty + H * 0.42], [X + b, Y + 3]]; sculpt(p, [mass(P, C, { tone: z > 0 ? 2 : 1, w: 5, tex: (t, m, q) => ((q + m * 0.3 * (c < 0 ? 1 : -1) + 400) % 9 < 1.6 ? max(0, t - 1) : t) }), mass([P[1], P[2], P[3], P[4], [tx + b * 0.1, ty + H * 0.52]], C, { tone: c < 0 ? 3 : 2, w: 2 })], C[0]); }
}
/** A dent in the ground drawn as a net: r px across, dip px deep, pinched to the middle. */
export function sag(p, x, y, r, dip, C, turn, k = 1) {
  if (r * k < 6) return; const at = (a, q) => [x + cos(a) * r * q, y + sin(a) * r * q * K + dip * (1 - q) ** 2.4]; p.each(x - r * k, y - r * K * k, x + r * k, y + r * K * k, (X, Y, sx, sy) => { const d = hypot(X - x, (Y - y) / K) / r; if (d < k) p.blendPx(sx, sy, d < 0.34 ? INK : d < 0.62 ? C[0] : C[1], d > 0.86 ? 3 / 6 : 5 / 6); }); if (dip > 1) p.ellipse(x, y + dip * 0.62, r * 0.17, r * 0.17 * K + dip * 0.2, INK);
  for (const q of [0.08, 0.17, 0.28, 0.42, 0.58, 0.77, 0.97]) if (q <= k) for (let i = 0; i < 44; i++) { const a = i * TAU / 44; p.line(...at(a, q), ...at(a + TAU / 44, q), C[q < 0.3 ? 4 : q < 0.6 ? 3 : 2]); } for (let i = 0; i < 18; i++) for (let j = 0; j < 9; j++) { const u = 0.08 + j * 0.099, v = u + 0.099; if (v > k) break; const a = turn + i * TAU / 18, w = (q) => a + 0.9 * (1 - q) ** 2; p.line(...at(w(u), u), ...at(w(v), v), C[u < 0.3 ? 4 : u < 0.55 ? 3 : 2]); }
}
/** Broken panes hanging in the air about (x, y): v 0..1 flings them out; each has a slice of somewhere else in it. */
export function fragments(p, x, y, r, C, v, n = 16, seed = 1, { squash = 0.8, fall = 24, size = 1 } = {}) {
  if (v <= 0 || v >= 1) return; for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, q = r * (0.25 + 0.75 * rand(i, 1, seed)) * (0.2 + 0.8 * (1 - (1 - v) ** 3)), X = x + cos(a) * q, Y = y + sin(a) * q * squash + fall * v * v, z = (4 + 8 * rand(i, 2, seed)) * size * min(1, (1 - v) * 1.7), g = a + v * 5 * (rand(i, 3, seed) - 0.5), f = 0.45 + 0.55 * abs(sin(v * 6 + i)); if (z < 1.4) continue; const P = [[-1, -0.3], [-0.1, -1], [0.9, -0.5], [0.6, 0.7], [-0.5, 0.8]].slice(0, 3 + (i % 3)).map(([m, k]) => [X + (m * cos(g) - k * sin(g)) * z * f, Y + (m * sin(g) + k * cos(g)) * z]); p.poly(P, (m, k) => (m + k < X + Y - z * 0.5 ? C[4] : i % 3 ? C[2 + (i % 2)] : deep(C, m, k))); p.polyline([...P, P[0]], i % 2 ? WHITE : C[3]); }
}

/** A swelling dome of pushed air, R px at the foot and h high; k 0..1 is how thick its shell still is. */
export function dome(p, x, y, R, h, C, k) {
  if (R < 4 || k <= 0) return; p.each(x - R, y - h, x + R, y + R * K, (X, Y, sx, sy) => { const u = (X - x) / R, v = (Y - y) / (Y < y ? h : R * K), d = hypot(u, v); if (d > 1) return; const e = 1 - d, w = 0.05 + 0.1 * k; if (e < w * 0.5) return p.put(sx, sy, C[4]); if (e < w) return p.put(sx, sy, C[3]); const m = asin(max(-1, min(1, u / sqrt(max(0.01, 1 - v * v))))) / PI * 9 + 20, n = abs(v) * 5; if (e < 0.32 + 0.4 * k && (m % 1 < 0.1 || (Y < y && n % 1 < 0.1))) return p.blendPx(sx, sy, C[4], 0.3 + 0.5 * k); if (e < w * 4) p.blendPx(sx, sy, u + v < -0.6 ? C[4] : C[3], 0.5 * k + 0.17); else if (u + v < -0.75 && u + v > -0.95) p.blendPx(sx, sy, C[4], 0.5 * k); });
}
/** A polygon of many corners, its crossings worked out once a row: fn(x, y) is the colour. */
export function fill(p, L, fn) {
  let row = NaN, cuts = []; const X = L.map((q) => q[0]), Y = L.map((q) => q[1]), n = L.length; p.each(min(...X), min(...Y), max(...X), max(...Y), (x, y, sx, sy) => { if (y !== row) { row = y; cuts = []; for (let i = 0, j = n - 1; i < n; j = i++) if (Y[i] > y !== Y[j] > y) cuts.push(X[i] + (y - Y[i]) / (Y[j] - Y[i]) * (X[j] - X[i])); } let c = 0; for (const v of cuts) if (v > x) c++; if (c & 1) p.put(sx, sy, fn(x, y)); });
}
/** The air slit open along the path P, w px at its widest, k 0..1 of it: a torn white lip, and view(x, y) behind it. */
export function gash(p, P, w, C, k, view) {
  if (k < 0.03) return; const n = 34, L = [], A = (u) => { const f = min(P.length - 1.001, u * (P.length - 1)), i = floor(f), q = f - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * q, P[i][1] + (P[i + 1][1] - P[i][1]) * q]; }, side = (o, e) => { const R = []; for (let i = 0; i <= n; i++) { const u = i / n, [a, b] = A(max(0, u - 0.03)), [c, d] = A(min(1, u + 0.03)), l = hypot(c - a, d - b) || 1, z = (w * sin(PI * u) ** 0.7 * (0.72 + 0.56 * rand(i, e + 2, 3)) + (sin(PI * u) > 0.1 ? o : o * 0.4)) * k, [X, Y] = A(u); R.push([X - (d - b) / l * z * e, Y + (c - a) / l * z * e]); } return R; }; for (const [o, c] of [[4, C[2]], [2.4, C[3]], [1.2, C[4]], [0, 0]]) { L.length = 0; L.push(...side(o, 1), ...side(o, -1).reverse()); fill(p, L, c ? () => c : view); }
}
/** An hourglass 40 px tall at s = 1, turned by a. q 0..1 of the sand is still in the upper bulb. */
export function hourglass(p, x, y, s, a, q, C, G) {
  const at = placer(x, y, s, a), c = cos(a), n = sin(a), up = c >= 0 ? 1 : -1, S = [[-9, -16], [9, -16], [9, -10], [6, -5], [1.4, 0], [6, 5], [9, 10], [9, 16], [-9, 16], [-9, 10], [-6, 5], [-1.4, 0], [-6, -5], [-9, -10]]; sculpt(p, [-12, 12].map((m) => limb([at(m, -17), at(m, 17)], 1.5 * s, G, { tone: 1 })), G[0]);
  veil(p, at.all(S), (X, Y) => { const u = ((X - x) * c + (Y - y) * n) / s, v = (-(X - x) * n + (Y - y) * c) / s, w = abs(u); if (v < 0 ? v > -15 * q - 0.5 * (1 - w / 9) && v < -0.4 : v > 15.5 - 13 * (1 - q) + w * 0.5 * (1 - q)) return [u < -3 ? G[3] : u > 4 ? G[1] : G[2], 6]; if (q > 0 && v > 0 && w < 0.8 && up > 0) return [G[3], 6]; return u < -4 && u > -6.4 ? [C[4], 6] : [u > 5 ? C[2] : C[3], 4]; }); p.polyline([...at.all(S), at(...S[0])], C[4]);
  sculpt(p, [-1, 1].flatMap((e) => [limb([at(-14, e * 18), at(14, e * 18)], 2.6 * s, G, { tone: 2 }), limb([at(-10, e * 21), at(10, e * 21)], 1.8 * s, G, { tone: 3 }), orb(...at(0, e * 24), 2.6 * s, 2.6 * s, C, { tone: 3 }), ...[-14, 14].map((m) => orb(...at(m, e * 18), 2.8 * s, 2.8 * s, G, { tone: 3 }))]), G[0]);
}
/** A great jaw of star-filled stone standing at (x, y), H px tall, its teeth towards side e. */
export function slabJaw(p, x, y, H, e, C, G, ph) {
  if (H < 6) return; const at = (m, n) => [x - e * m, y - n * H], T = [mass([at(8, -0.02), at(9, 0.16), at(5, 0.3), at(9, 0.42), at(4, 0.58), at(8, 0.72), at(5, 0.86), at(14, 1.02), at(26, 0.94), at(34, 0.7), at(36, 0.3), at(40, 0), at(38, -0.04)], C, { tone: 1, w: 9, tex: (t, X, Y) => { const v = deep(C, X - x + 300, Y + ph * 20, 0); return rand(floor(X), floor(Y), 9) > 0.98 ? WHITE : v === C[3] || v === C[2] ? min(4, t + 1) : t; } })];
  for (const n of [0.12, 0.8]) T.push(limb([at(6, n), at(22, n + 0.03), at(37, n - 0.03)], 2.6, G, { tone: 2 })); for (const n of [0.23, 0.5, 0.72]) T.push(mass([at(9, n - 0.09), at(-5, n), at(9, n + 0.09), at(15, n)], G, { tone: 3, w: 4 })); T.push(orb(...at(23, 0.48), 6, 7, G, { tone: 2 }), orb(...at(23, 0.48), 3.6, 4.4, C, { tone: 4 })); sculpt(p, T, C[0]);
}
