// What haunts the darker schools, on the sculpt.js rig: clawed hands, wailing souls, great skulls, ghost steeds, the straw
// doll, the great spider, the hooded cobra, the venom brute. Drawn for a scale of 1 or so; the small versions that stand in
// icons are in creatures.js. Every one of them has something that never holds still: hair, breath, cloth or smoke.
import { abs, cos, floor, hex, lerp, max, min, PI, pulse, ramp, round, sin, soft, TAU, WHITE } from "./kit.js";
import { flat, limb, mass, orb, placer, sculpt } from "./sculpt.js";

const BONE = ramp(["#4a3a4a", "#937f7c", "#cbb99c", "#efe2bd", "#fffbe6"]), NIGHT = hex("#1a1426"), DARK = Array(5).fill(NIGHT), MAW = ramp(["#1c0c20", "#4c1838", "#a43c68", "#ec88a8", "#ffd8e0"]), both = [-1, 1], one = (c) => [c, c, c, c, c];
/** A limb that thins from r0 to r1. */
const taper = (P, r0, r1, C, o, n = 1) => limb(n ? soft(P, n, false) : P, (u) => max(0.5, lerp(r0, r1, u)), C, o);

/** A long-fingered hand growing from the wrist at (x, y), pointing along a (0 is up): bony, jointed, clawed. grip 0 open
 *  .. 1 fist: the fingers fold joint by joint over the palm. side -1 puts the thumb on the other side. */
export function claws(p, x, y, s, C, { a = 0, grip = 0, arm = 14, side = 1, nail = BONE, ink = C[0], tone = 2, clip = 1e9, dress } = {}) {
  if (s < 0.12) return; const q = placer(x, y, s, a), at = (m, n) => q(m * side, n), T = [], k = 1 - grip;
  if (arm) T.push(limb([at(0, arm), at(0, arm * 0.4), at(0, 0)], (u) => (5 - 1.6 * sin(PI * min(1, u * 0.7 + 0.25))) * s, C, { tone, tex: (t, d, l) => (abs(l - 0.1) < 0.1 || abs(l + 0.45) < 0.08 ? max(0, t - 1) : t) }));
  T.push(mass(soft([at(-4.4, 2), at(-7, -5), at(-6.8, -11.6), at(0, -13.4), at(6.8, -11.6), at(7, -5), at(4.4, 2)], 1), C, { tone, w: 4 * s }));
  const finger = (b, L, w, r) => { const A = w * (0.35 + 0.65 * k), dir = (g) => [sin(A) * abs(cos(g)) + w * 0.1, -cos(g)], g1 = 0.35 * grip, g2 = 2.3 * grip, g3 = 3 * grip, J = [b, [b[0] + dir(g1)[0] * L * 0.52, b[1] + dir(g1)[1] * L * 0.52]]; J.push([J[1][0] + dir(g2)[0] * L * 0.46, J[1][1] + dir(g2)[1] * L * 0.46]); J.push([J[2][0] + dir(g3)[0] * 7.4 - w * 2 * k, J[2][1] + dir(g3)[1] * 7.4]); const P = J.map(([m, n]) => at(m, n)); T.push(taper([P[0], P[1]], 2.5 * r * s, 2 * r * s, C, { tone }, 0), taper([P[1], P[2]], 2.1 * r * s, 1.7 * r * s, C, { tone: tone + (grip > 0.5 ? 1 : 0) }, 0), orb(...P[1], 2.5 * r * s, 2.5 * r * s, C, { tone: tone + 1 }), taper([P[2], [(P[2][0] + P[3][0]) / 2 + side * w * 1.4 * s, (P[2][1] + P[3][1]) / 2], P[3]], 1.8 * r * s, 0.3, nail, { tone: 3 })); };
  finger([-5.2, -10.6], 12, -0.5, 0.95); finger([-1.8, -12], 15, -0.16, 1); finger([1.9, -12], 14.4, 0.18, 1); finger([5.3, -10.4], 11, 0.52, 0.9);
  const th = [[-5, -2.6], [lerp(-12, -9.6, grip), lerp(-7, -8, grip)], [lerp(-14, -3.4, grip), lerp(-13.4, -11, grip)], [lerp(-12.4, 2.6, grip), lerp(-20, -12.6, grip)]].map(([m, n]) => at(m, n)); T.push(taper([th[0], th[1]], 2.9 * s, 2.3 * s, C, { tone }, 0), taper([th[1], th[2]], 2.2 * s, 1.7 * s, C, { tone: tone + 1 }, 0), taper([th[2], th[3]], 1.7 * s, 0.3, nail, { tone: 3 }, 0)); sculpt(p, dress ? dress(T) : T, ink, { clip });
}

/** A great skull seen from the front, 20 units across and 28 high: heavy brow, sunken temples, burning sockets, long
 *  teeth. jaw 0..1 drops the jaw; glow is the colour of its eyes. */
export function direSkull(p, x, y, s, C, jaw = 0, glow = 0) {
  const at = placer(x, y, s), M = at.all, T = [], j = jaw * 6, ink = one(C[0]), D = [C[0], C[0], C[1], C[2], C[3]];
  T.push(mass(M([[-6.6, 2], [6.6, 2], [6, 10 + j], [-6, 10 + j]]), ink, { w: 0 }));
  for (const e of both) T.push(limb(soft(M([[e * 6.9, 1.8], [e * 6, 7 + j * 0.8], [e * 3.2, 12.6 + j]]), 1, false), (u) => (1.15 + 0.4 * sin(PI * u)) * s, C, { tone: 2 }));
  T.push(mass(soft(M([[-5.2, 9.4 + j], [0, 10 + j], [5.2, 9.4 + j], [4.6, 13 + j], [2, 15.4 + j], [0, 14.8 + j], [-2, 15.4 + j], [-4.6, 13 + j]]), 1), C, { tone: 2, w: 2.4 * s })); for (const m of [-3.9, -2.4, -0.8, 0.8, 2.4, 3.9]) T.push(mass(M([[m - 0.75, 10.8 + j], [m + 0.75, 10.8 + j], [m + 0.45, 7.8 + j - (abs(m) > 3 ? 0.9 : 0)], [m - 0.45, 7.8 + j - (abs(m) > 3 ? 0.9 : 0)]]), C, { tone: 3, w: 0.7 * s }));
  for (const m of [-4.2, -2.6, -0.87, 0.87, 2.6, 4.2]) T.push(mass(M([[m - 0.82, 4.4], [m + 0.82, 4.4], [m + 0.5, 8 + (abs(m) > 4 ? 1.6 : 0)], [m - 0.5, 8 + (abs(m) > 4 ? 1.6 : 0)]]), C, { tone: 4, w: 0.7 * s }));
  T.push(mass(soft(M([[-8.8, -3], [-9.8, -7.4], [-7.8, -12], [-3, -14.4], [3, -14.4], [7.8, -12], [9.8, -7.4], [8.8, -3], [7.6, -0.4], [8.6, 1.4], [7, 4], [4.8, 4.6], [4.4, 6.2], [0, 5.6], [-4.4, 6.2], [-4.8, 4.6], [-7, 4], [-8.6, 1.4], [-7.6, -0.4]]), 1), C, { tone: 3, w: 6 * s }));
  for (const e of both) T.push(mass(soft(M([[e * 9.4, -6], [e * 7.4, -7.6], [e * 7.2, -3], [e * 8.4, -1.6]]), 0), D, { tone: 2, w: 1.4 * s, edge: 0 }), mass(soft(M([[e * 1, 1.2], [e * 1.2, -1.4], [e * 4.2, -3.8], [e * 7.2, -3.6], [e * 7, 0], [e * 4.8, 2.2], [e * 2.6, 2.2]]), 1), ink, { w: 0 }), mass(soft(M([[e * 3.4, 3.2], [e * 7.4, 0.8], [e * 8.6, 2], [e * 6.4, 4.6], [e * 4.4, 4.8]]), 0), C, { tone: 4, w: 1.6 * s }), mass(M([[e * 0.3, 0.4], [e * 0.4, 3.2], [e * 1.9, 3.8], [e * 1.2, 1.4]]), ink, { w: 0, edge: 0 }), mass(M([[e * 0.5, -2.4], [e * 1.4, -4.6], [e * 5, -6.6], [e * 8.8, -7], [e * 8.2, -4.4], [e * 4.6, -4]]), C, { tone: 4, w: 1.6 * s }));
  T.push(taper(M([[3.6, -14], [2.2, -11.4], [4, -9.6], [3, -7.4]]), 0.55 * s, 0.4 * s, C, { tone: 0, edge: 0 }, 0), taper(M([[2.2, -11.4], [0.4, -10.4]]), 0.45 * s, 0.35 * s, C, { tone: 0, edge: 0 }, 0)); if (glow) for (const e of both) T.push(orb(...at(e * 4.2, -0.7), 1.7 * s, 1.5 * s, one(glow), { edge: 0 }), orb(...at(e * 4.1, -0.8), 0.8 * s, 0.7 * s, one(WHITE), { edge: 0 })); sculpt(p, T, C[0]); if (glow) for (const e of both) p.glow(...at(e * 4.2, -0.7), 6 * s, glow, 0.6);
}

/** A soul that wails: a gaunt pale face with hollow eyes and a mouth too long for it, dark hair and a torn shroud that
 *  stream along (dx, dy), thin arms reaching the way it flies. ph runs its waver. */
export function banshee(p, x, y, s, C, ph, { dx = -1, dy = 0.4, arms = true, eyes = NIGHT, tail = 26 } = {}) {
  const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, L = tail * l * 1.12, T = [], q = dx < -0.3 ? 1 : dx > 0.3 ? -1 : 0, at = (d, k) => [x + (ux * d - uy * k) * s, y + (uy * d + ux * k) * s], F = (P) => P.map(([m, n]) => [x + (m + q * 1.2) * s, y + n * s]), wv = (u, o) => 4.4 * u * sin(u * 5.4 - ph * TAU + o);
  const strand = (off, len, r, o, tone, from = 0) => T.push(limb(Array.from({ length: 9 }, (_, i) => { const u = i / 8; return at(from + (len - from) * u, off * (1 + 0.5 * u) + wv(u, o)); }), (u) => max(0.4, r * (0.5 + 0.9 * sin(PI * min(1, u * 0.9 + 0.12))) * (1 - u) ** 0.5) * s, C, { tone, edge: tone > 1 ? 1 : 0 }));
  // the torn shroud, longest in the middle; the hair over it
  for (const [i, [o, m, r]] of [[-7, 0.66, 2.5], [7, 0.72, 2.5], [-3.6, 0.9, 3.4], [4, 0.82, 3.4], [0, 1.04, 4.4]].entries()) strand(o, L * m, r, i * 0.8, i < 2 ? 1 : 2, 5); T.push(limb([at(6, -5.6), at(5, 0), at(6, 5.6)], 3.6 * s, C, { tone: 2 }));
  if (arms) for (const e of both) { const g = 1.6 * sin(ph * TAU + e), A = at(6, e * 5.4), H = q ? [x + (q * 17 + e * 1) * s, y + (4 + e * 4.6 + g) * s] : [x + e * 13.4 * s, y + (0 + g) * s], E = q ? [x + (q * 7.6) * s, y + (9 + e * 4) * s] : [x + e * 12.4 * s, y + (10 + g * 0.5) * s]; T.push(taper([A, E, H], 2.5 * s, 1.3 * s, C, { tone: e * (q || 1) > 0 ? 3 : 2 })); for (const k of [-1, 0, 1]) { const w = q ? k * 0.5 + 0.25 : k * 0.45 - PI / 2 + e * 0.3, c = q ? cos(w) * q : cos(w), d = sin(w); T.push(taper([H, [H[0] + c * 3.4 * s - (q ? 0 : 0), H[1] + d * 3.4 * s], [H[0] + c * 5.8 * s, H[1] + (d * 5.8 + 1.4) * s]], 0.95 * s, 0.4, C, { tone: 4, edge: 0 })); } }
  for (const [i, o] of [-4.6, 4.6, -2, 2.4].entries()) strand(o, L * 0.62, 2.1, i * 1.3 + 0.6, 1, -4);
  T.push(mass(soft(F([[-5.2, -2.4], [-4.6, -7], [0, -9.2], [4.6, -7], [5.2, -2.4], [4.2, 1.8], [2.8, 7.4], [0, 9.6], [-2.8, 7.4], [-4.2, 1.8]]), 1), C, { w: 4 * s, tone: 3 })); const mo = 1 * sin(ph * TAU);
  for (const e of both) { T.push(mass(soft(F([[e * 0.9, 0.2], [e * 1.3, -2.8], [e * 3.4, -4], [e * 4.6, -2.2], [e * 3.8, 0.8], [e * 2.2, 1.8]]), 1), one(eyes), { w: 0 })); if (s > 0.75) { const [a, b] = F([[e * 2.6, -1.2]])[0], z = max(1, round(s * 0.9)); T.push(flat([[round(a), round(b)], [round(a) + z, round(b)], [round(a) + z, round(b) + z], [round(a), round(b) + z]], C[4])); } }
  T.push(mass(soft(F([[-1.4, 2.8], [1.4, 2.8], [2, 5.4], [1, 8 + mo], [-1, 8 + mo], [-2, 5.4]]), 1), one(eyes), { w: 0 })); for (const e of both) T.push(taper([...F([[0, -9.4], [e * 4.6, -7.4], [e * 5.8, -1]]), at(9, e * 6 * (ux < -0.3 ? -1 : 1) * (uy < 0 && !q ? -1 : 1))], 1.6 * s, 0.4, C, { tone: 1 })); sculpt(p, T, C[0]);
}

/** The great spider from in front and above: high-kneed legs down to needles, a skull in the marking of its back, a
 *  bristling head with a double row of eyes and two hooked fangs. ph walks it; reach spreads it. */
export function widow(p, x, y, s, C, ph = 0, reach = 1) {
  const T = [], M = placer(x, y, s), hot = ramp(["#5c1024", "#b0203c", "#ff4c58", "#ffa08c", "#fff0d8"]);
  for (const near of [0, 1]) for (const e of both) for (let i = 0; i < 4; i++) { if ((i > 1) !== !!near) continue; const l = sin((ph + i / 4 + (e > 0 ? 0.5 : 0)) * TAU), up = max(0, l) * 3.4, kx = e * [10, 17, 18, 11][i] * reach, ky = [-27, -20, -9, -1][i] - up, fx = e * [19, 29, 27, 15][i] * reach, fy = [-13, 0, 14, 21][i] - up * 1.4 + 0.6 * l, A = M(e * 3.4, -1 + i * 1.2), K = M(kx, ky), J = M(lerp(kx, fx, 0.55) + e * 2.4, lerp(ky, fy, 0.42)), F = M(fx, fy); T.push(taper([A, K], 2.7 * s, 1.9 * s, C, { tone: 1 + near }, 0), taper([K, J, F], 1.9 * s, 0.35, C, { tone: 1 + near, tex: (t, d) => (floor(d / (3.4 * s)) % 3 === 0 ? min(4, t + 1) : t) }), orb(...K, 2.3 * s, 2.3 * s, C, { tone: 2 + near })); }
  T.push(orb(...M(0, -10.4), 10.4 * s, 11.4 * s, C, { tone: 2, tex: (t, a, b) => { const m = abs(a), n = b + 0.12, q = (m / 0.4) ** 2 + ((n + 0.06) / 0.4) ** 2; if (q < 1) return (m - 0.17) ** 2 + (n + 0.04) ** 2 < 0.0135 || (m < 0.05 && n > 0.13 && n < 0.24) ? 0 : 4; if (m < 0.22 && n > 0.28 && n < 0.5) return floor((a + 1) * 14) % 2 ? 4 : 0; return sin(n * 13 + m * 7) > 0.62 ? max(0, t - 1) : t; } })); for (let i = 0; i < 9; i++) { const a = PI * (1.06 + i * 0.11), [m, n] = [cos(a) * 10, -10.4 + sin(a) * 11]; T.push(taper([M(m, n), M(m * 1.28, -10.4 + (n + 10.4) * 1.24)], 0.7 * s, 0.35, C, { tone: 3 }, 0)); }
  T.push(orb(...M(0, 3), 6.6 * s, 5.8 * s, C, { tone: 2 })); for (const e of both) T.push(taper([M(e * 2.4, 6.4), M(e * 4.6, 10), M(e * 3.6, 13.6)], 2.4 * s, 1.5 * s, C, { tone: 2 }), taper([M(e * 3.9, 12.6), M(e * 3.4, 16), M(e * 1, 18.6)], 1.4 * s, 0.35, BONE, { tone: 3 }), taper([M(e * 5, 5), M(e * 9.4, 8), M(e * 9 + sin(ph * TAU * 2) * 0.8, 14)], 1.3 * s, 0.7 * s, C, { tone: 3 }));
  for (const [a, b, r] of [[2.1, 3.6, 1.7], [4.8, 1.6, 1.2], [1.3, 0, 0.8], [3.4, -0.8, 0.8]]) for (const e of both) T.push(orb(...M(e * a, b), max(0.8, r * s), max(0.8, r * s), hot, { tone: 2 })); sculpt(p, T, C[0]); for (const e of both) p.glow(...M(e * 2.4, 3), 5 * s, hot[2], 0.5);
}

/** A snake's head, hinge at (x, y), about 45 px at s = 1, facing right: a deep blunt wedge with heavy cheeks, a dark stripe
 *  through a round gold eye, a pale lip. No horns, no spines. bite 0..1 swings the jaws apart. */
export const serpentHead = (p, x, y, s, a, bite, S, t) => {
  const up = placer(x, y, s, a - 0.5 * bite), lo = placer(x, y, s, a + 0.55 * bite), nk = placer(x, y, s, a), U = up.all, D = lo.all, T = [], EYE = ramp(["#7a3a14", "#e08a20", "#ffd040", "#fff080", "#ffffff"]), ink = one(S[0]), f = 1.2 * pulse(t, 9);
  // the inside of the mouth, with the skin stretched at its corner, and the tongue
  if (bite > 0.08) { T.push(mass(soft([up(0, 0), up(26, 0.6), lo(24, 1), lo(0, 2)], 0), MAW, { tone: 1, w: 3 * s }), mass(soft([up(-2, 0), up(11, 0.6), nk(6.5, 1), lo(10, 1.6), lo(-2, 2)], 1), MAW, { tone: 2, w: 2.4 * s })); }
  const A = bite > 0.08 ? lo(12, 0) : up(28, 1.4), B = bite > 0.08 ? nk(27, 6 + f) : nk(37, 2 + f), E = bite > 0.08 ? nk(37, 5 - f) : nk(41, 1 - f); T.push(limb(soft([A, B, E], 1, false), 0.8 * s, MAW, { tone: 3, edge: 0 })); for (const e of [-1, 1]) T.push(limb([E, [E[0] + 5 * s, E[1] + e * 2.6 * s]], 0.55 * s, MAW, { tone: 3, edge: 0 }));
  // lower jaw: deep at the hinge, pale below
  if (bite > 0.08) T.push(limb(soft(D([[25, 2], [25.6, -2], [23.4, -5.4]]), 1, false), (u) => max(0.5, 1.4 * (1 - u) * s + 0.2), BONE, { tone: 4 }));
  T.push(mass(soft(D([[-12, 0], [0, 1], [13, 1.8], [26, 0.6], [30, 2], [28, 5.4], [15, 8.4], [2, 10.4], [-12, 10]]), 1), S, { tone: 2, w: 4 * s, tex: (n, X, Y, d) => (d < 1.4 * s ? n : Y - y > (X - x) * Math.tan(a + 0.55 * bite) + 5.2 * s ? 4 : 3) }));
  if (bite > 0.08) for (const [m, k] of [[25.4, 1], [18.6, 0.5]]) { const F = 4 + 8 * bite; T.push(limb(soft(U([[m, 0], [m + 1.2, F * k * 0.5], [m - 2, F * k]]), 1, false), (u) => max(0.5, (k === 1 ? 2 : 1.3) * (1 - u) * s + 0.2), BONE, { tone: 4 })); }
  T.push(mass(soft(U([[-15, 7], [-16, -4], [-11, -10], [-2, -13], [8, -12.6], [17, -10], [26, -8.4], [31.6, -5], [32, -0.6], [25, 1.6], [13, 0.8], [3, 3], [-5, 8]]), 1), S, { tone: 2, w: 6 * s }));
  // cheek, lip with its pits, the stripe, the brow plate, eye and nostril
  T.push(mass(soft(U([[-15, 6], [-13, -1], [-6, -4], [1, -2], [3, 2.4], [-4, 7.6]]), 1), S, { tone: 2, w: 4 * s, edge: 0 }), mass(soft(U([[31.4, -2.6], [22, -2.4], [12, -2.4], [3, 0], [4, 2.8], [13, 0.8], [25, 1.6], [31.6, -0.4]]), 0), S, { tone: 3, w: 0, edge: 0 }));
  for (const m of [27.6, 23.4, 19.2, 15]) T.push(limb(U([[m, -1.8], [m - 0.6, 0]]), 0.5 * s, ink, { edge: 0 })); T.push(mass(soft(U([[29, -4.6], [20, -6], [12, -8], [4, -6.4], [-6, -4.6], [-16, -3.6], [-16, 0.4], [-6, -0.8], [5, -2.6], [13, -3.2], [21, -3.2]]), 0), ink, { w: 0, edge: 0 }));
  T.push(orb(...up(12.4, -5.6), 3.5 * s, 3.3 * s, EYE, { tone: 2, edge: 0 }), limb(U([[13, -8], [12.8, -3.4]]), 0.75 * s, ink, { edge: 0 }), mass(soft(U([[4, -10], [10, -12], [17, -9.6], [20, -6.6], [15, -8], [9, -8.8]]), 0), S, { tone: 3, w: 1.6 * s }), orb(...up(28.6, -5.4), 1 * s, 0.9 * s, ink, { edge: 0 }));
  T.push(limb(soft(U([[-13, -6.4], [-7, -9], [0, -8.4]]), 1, false), 0.9 * s, S, { tone: 4, edge: 0 })); sculpt(p, T, S[0]); p.glow(...up(12.4, -5.6), 10 * s, EYE[2], 0.45);
};
/** A cobra reared up from (x, y) with its head at (hx, hy), hood spread; a turns the head, bite opens it. */
export function cobra(p, x, y, hx, hy, s, a, bite, C, t, hood = 1) {
  if (s < 0.1) return; const nx = hx - x, P = soft([[x, y], [x - 16 * s, lerp(y, hy, 0.3)], [x + nx * 0.1 - 14 * s, lerp(y, hy, 0.62)], [lerp(x, hx, 0.45) - 10 * s, hy + 13 * s], [hx - 4 * s, hy + 1 * s]], 2, false), n = P.length - 1, T = [], belly = ramp(["#5a5a34", "#98984c", "#d4cc78", "#f4ecac", "#fffce0"]);
  const at = (d) => { const q = max(0, n - d), i = min(n - 1, floor(q)), f = q - i, A = P[i], B = P[i + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; return [lerp(A[0], B[0], f), lerp(A[1], B[1], f), (B[0] - A[0]) / l, (B[1] - A[1]) / l]; }, L = [], R = []; for (let i = 0; i <= 10; i++) { const u = i / 10, [X, Y, ux, uy] = at(1 + u * n * 0.62), w = (8 + 15 * hood * sin(PI * u ** 0.75) ** 0.8) * s * (1 - 0.3 * u); L.push([X + uy * w, Y - ux * w]); R.unshift([X - uy * w * 0.82, Y + ux * w * 0.82]); }
  T.push(limb(P, (u) => (12.5 - 4 * u) * s, C, { tone: 2, tex: (q, d, l) => (l < -0.3 ? belly[floor(d / (3.4 * s)) % 3 ? 3 : 2] : (floor(d / (3 * s)) + floor(l * 4)) % 3 === 0 ? max(0, q - 1) : q) }), mass(soft([...L, ...R], 0), C, { tone: 2, w: 5 * s, tex: (q, X, Y, d) => { let b = 1e9, bi = 0; for (let i = 0, g = 0; i < n; i++) { const dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], l = dx * dx + dy * dy || 1, v = max(0, min(1, ((X - P[i][0]) * dx + (Y - P[i][1]) * dy) / l)), e = (X - P[i][0] - dx * v) ** 2 + (Y - P[i][1] - dy * v) ** 2; if (e < b) { b = e; bi = g + v * Math.sqrt(l); } g += Math.sqrt(l); } const r = Math.sqrt(b) / s, band = floor(bi / (3.6 * s)); return r < 6.4 ? belly[band % 3 ? 3 : 2] : d < 1.6 * s ? min(4, q + 1) : r > 9 && r < 11 ? 0 : band % 2 ? q : max(0, q - 1); } })); sculpt(p, T, C[0]); serpentHead(p, hx, hy, s, a, bite, C, t);
}

