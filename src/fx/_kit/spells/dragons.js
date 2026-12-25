// The two great dragons of the spells, on the sculpt.js rig: the loong of the wind, long and maned, and the dragon of rock
// that breaks out of the ground. Both face right with f = 1. Heads are two jaws on one hinge, so they can really bite.
import { BONE } from "./creatures.js";
import { floor, hex, lerp, max, min, PI, ramp, sin, soft, TAU } from "./kit.js";
import { flat, limb, mass, orb, placer, sculpt } from "./sculpt.js";

const GOLD = ramp(["#6a3a24", "#b8742c", "#f0b838", "#ffe878", "#fffbe0"]), MAW = ramp(["#2c0c20", "#5c1830", "#b03850", "#f07880", "#ffd0c8"]);
/** placer() that can look left: f -1 mirrors the figure. */
const turnable = (x, y, s, a, f) => { const q = placer(0, 0, s, a), at = (m, n) => { const [u, v] = q(m, n); return [x + u * f, y + v]; }; at.all = (L) => L.map(([m, n]) => at(m, n)); return at; };

/** The head of a loong, hinge at (x, y), about 45 px from cheek to nose at s = 1: a long snout with a bulb of a nose, brows
 *  that blow back, forked antlers, a mane in long locks, a beard and two whiskers. a turns it, bite 0..1 opens it. */
export function loongHead(p, x, y, s, f, C, ph, { bite = 0.5, a = 0, mane = [C[1], C[2], C[3], C[4], C[4]] } = {}) {
  if (s < 0.12) return; const nk = turnable(x, y, s, a, f), up = turnable(x, y, s, a - 0.3 * bite, f), lo = turnable(x, y, s, a + 0.42 * bite, f), N = nk.all, U = up.all, D = lo.all, T = [], w = (o) => sin(ph * TAU + o), ink = Array(5).fill(C[0]);
  const lock = (at, P, r, tone) => T.push(limb(soft(at(P), 2, false), (u) => max(0.5, r * sin(PI * min(1, 0.26 + 0.74 * u)) ** 0.8 * s), mane, { tone }));
  for (const [i, [m, n, l, d]] of [[-4, -9, 34, -9], [-7, -5, 40, -3], [-6, 10, 26, 13], [-8, 0, 42, 3], [-7, 6, 34, 9]].entries()) lock(N, [[m + 4, n], [m - l * 0.32, n + d * 0.3 - 3 * w(i)], [m - l * 0.66, n + d * 0.7 + 3 * w(i + 0.9)], [m - l, n + d - 1 + 4 * w(i + 1.8)]], 4.4, 2 + (i % 2));
  for (const q of [0, 1]) for (const L of [[[1, -11], [-4, -20], [-13, -25], [-20, -34]], [[-6, -21.6], [-4, -29], [-8, -36]], [[-13, -25], [-22, -25], [-27, -29]]]) T.push(limb(soft(U(L.map(([m, n]) => [m + (1 - q) * 6, n + (1 - q) * 1.6])), 1, false), (u) => max(0.6, (2.3 - 1.6 * u) * s), BONE, { tone: 2 + q }));
  // the mouth between the jaws, its tongue, the lower teeth
  T.push(mass([up(0, 1), up(29, 0), lo(25, 3), lo(0, 6)], MAW, { tone: 0, w: 0 }), limb(soft([lo(4, 4), lo(14, 1), lo(22, 1.4), lo(29, -3 + 1.6 * w(0))], 1, false), (u) => max(0.6, (2.5 - 1.5 * u) * s), MAW, { tone: 3 })); for (const [m, l] of [[24.6, 6], [19, 3], [14, 3]]) T.push(mass(D([[m - 1.3, 3.4], [m + 1.3, 3.4], [m + 0.6, 3.4 - l]]), BONE, { tone: 4, w: 0 }));
  for (const [m, l, o] of [[4, 13, 0], [10, 15, 1], [16, 11, 2]]) lock(D, [[m, 8], [m - 2 + w(o), 8 + l * 0.5], [m + 3 + 2 * w(o + 0.8), 8 + l]], 2.4, 3);
  T.push(mass(soft(D([[-8, 2], [4, 4], [16, 3.4], [26, 2.4], [29.6, 4.4], [27, 8.4], [15, 10.6], [2, 13], [-8, 11]]), 1), C, { tone: 2, w: 4 * s }));
  for (const [m, l] of [[29.4, 7.4], [23, 3.6], [18.4, 3.6], [13.8, 3]]) T.push(mass(U([[m - 1.6, -0.6], [m + 1.5, -0.8], [m - 0.4, -0.6 + l]]), BONE, { tone: 4, w: 0 }));
  T.push(mass(soft(U([[-11, 8], [-13, -3], [-8, -11], [1, -14], [9, -12.6], [14, -8.6], [21, -7.6], [26, -10.6], [32, -10], [36, -6], [35, -1.4], [29, 0.8], [19, -0.6], [9, 1.6], [3, 7]]), 1), C, { tone: 2, w: 6 * s }));
  // nose, wrinkles of the snout, lip, cheek, ear
  T.push(mass(soft(U([[25, -9], [30, -11.4], [35.4, -8], [34.6, -4], [28.6, -4.6]]), 1), C, { tone: 3, w: 2.4 * s }), orb(...up(32, -5.4), 1.5 * s, 1.1 * s, ink, { edge: 0 })); for (const m of [17, 21]) T.push(limb(soft(U([[m, -7.6], [m + 1.6, -5], [m + 0.6, -2.6]]), 1, false), 0.6 * s, C, { tone: 1, edge: 0 }));
  T.push(limb(soft(U([[34, -0.8], [28, 0.4], [19, -1], [9, 1.2]]), 1, false), 1 * s, C, { tone: 4, edge: 0 }), mass(soft(U([[-9, 8], [-9, 0], [-3, -3], [4, 0], [4, 5], [-2, 9]]), 1), C, { tone: 3, w: 3 * s }), mass(soft(U([[-3, -7], [-10, -14], [-20, -14], [-13, -8], [-7, -4]]), 0), C, { tone: 3, w: 2 * s }));
  // the eye deep under a brow that ends in a long tuft
  T.push(mass(soft(U([[4, -4], [6, -9], [13, -8.4], [16, -4.6], [11, -2.6]]), 1), ink, { w: 0 }), orb(...up(10.6, -5.6), 3.1 * s, 2.3 * s, GOLD, { tone: 3, edge: 0 }), orb(...up(11.6, -5.4), 1 * s, 2 * s, ink, { edge: 0 })); lock(U, [[17, -7], [10, -10.4], [2, -13], [-8, -19 + 2 * w(1)]], 2.5, 4);
  for (const q of [0, 1]) T.push(limb(soft(U(q ? [[31, -2.4], [38, 3 + w(1)], [36, 13 + 2 * w(2)], [43, 21 + 3 * w(3)]] : [[32, -3], [41, -6 + w(0)], [43, -16 + 2 * w(1)], [52, -21 + 3 * w(2)]]), 2, false), (u) => max(0.5, (1.1 - 0.6 * u) * s), mane, { tone: 4 })); sculpt(p, T, C[0]); p.glow(...up(10.6, -5.6), 9 * s, GOLD[3], 0.5);
}

/** A length of a loong's body along pts, from u0 to u1 of the whole beast (0 the tail). r(u): its radius. Scales on the back,
 *  plates on the belly, a crest of locks, and a clawed leg where legs says so. belly 1: the belly is below. */
export function loongBody(p, pts, u0, u1, r, C, ph, { plate = C, mane = C, legs = [] } = {}) {
  const n = pts.length - 1; if (n < 1) return; const T = [], dir = (i) => { const a = pts[max(0, i - 1)], b = pts[min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let i = 1; i < n; i += 2) { const [ux, uy] = dir(i), g = ux >= 0 ? 1 : -1, [x, y] = pts[i], R = r(lerp(u0, u1, i / n)), h = R * (1.1 + 0.2 * sin(ph * TAU + i)); T.push(mass([[x + g * uy * R * 0.5 + ux * R * 0.7, y - g * ux * R * 0.5 + uy * R * 0.7], [x + g * uy * (R + h) - ux * R * 1.1, y - g * ux * (R + h) - uy * R * 1.1], [x + g * uy * R * 0.5 - ux * R * 0.8, y - g * ux * R * 0.5 - uy * R * 0.8]], mane, { tone: 3, w: 1.4 })); }
  T.push(limb(pts, (u) => r(lerp(u0, u1, u)), C, { tone: 2, tex: (t, d, l) => (l < -0.36 ? plate[floor(d / 2.4) % 2 ? 4 : 3] : l < -0.24 ? C[1] : (floor(d / 2.6) + (l > 0.3 ? 1 : 0)) % 2 && t > 0 && t < 4 && l < 0.72 ? t - (floor(d) % 5 < 2 ? 1 : 0) : t) }));
  for (const v of legs) { const q = (v - u0) / (u1 - u0); if (q < 0.04 || q > 0.96) continue; const i = floor(q * n), [ux] = dir(i), [x, y] = pts[i], R = r(v), g = ux >= 0 ? 1 : -1, k = R / 7, K2 = [x + g * 7 * k, y + 11 * k], F = [x + g * 1 * k + 2 * k * sin(ph * TAU + v * 9), y + 17 * k]; T.push(limb(soft([[x, y + 1], K2, F], 1, false), (u) => (4.6 - 2.4 * u) * k, C, { tone: 2 })); for (const a of [-0.9, 0, 0.9]) T.push(limb(soft([F, [F[0] + sin(a) * 4 * k + g * 2 * k, F[1] + 3 * k], [F[0] + sin(a) * 6 * k + g * 2 * k, F[1] + 7 * k]], 1, false), (u) => max(0.5, (1.7 - 1.3 * u) * k), BONE, { tone: 3 })); }
  sculpt(p, T, C[0]);
}

/** The dragon of rock from the neck up, breaking out of the ground at (x, y): 95 px tall at s = 1. rise 0..1 brings it up
 *  (nothing shows below y), a bows its head, bite 0..1 opens it; heat: the ramp of the fire in its throat and cracks. */
export function rockDragon(p, x, y, s, C, heat, ph, { rise = 1, a = 0, bite = 0.5 } = {}) {
  if (rise < 0.03) return; const oy = y + (1 - rise) * 100 * s, B = placer(x, oy, s), hx = 14 + 26 * max(0, a), hy = -66 + 44 * max(0, a), [X0, Y0] = B(hx, hy), nk = placer(X0, Y0, s, a * 0.7), up = placer(X0, Y0, s, a * 0.7 - 0.34 * bite), lo = placer(X0, Y0, s, a * 0.7 + 0.46 * bite), U = up.all, D = lo.all, T = [], ink = Array(5).fill(C[0]);
  const crack = (t, X, Y) => { const m = (X - X0) / s, n = (Y - Y0) / s, q = sin(m * 0.23 + 1.7 * sin(n * 0.31)); return Math.abs(q) < 0.06 ? max(0, t - 1) : t; }, neck = soft([[-22, 26], [-26, -8], [-22, -38], [-8, -58], [hx - 2, hy + 4]], 2, false), n = neck.length - 1;
  // plates of the crest down the back of the neck, large to small
  for (let i = 1; i < n; i += max(1, floor(n / 7))) { const [m, q] = neck[i], b = neck[min(n, i + 1)], l = Math.hypot(b[0] - m, b[1] - q) || 1, ux = (b[0] - m) / l, uy = (b[1] - q) / l, h = 19 - 6 * i / n; T.push(mass(B.all([[m + uy * 9 + ux * 8, q - ux * 9 + uy * 8], [m + uy * (15 + h) - ux * 7, q - ux * (15 + h) - uy * 7], [m + uy * 9 - ux * 8, q - ux * 9 - uy * 8]]), C, { tone: 3, w: 4 * s })); }
  T.push(limb(B.all(neck), (u) => (20 - 6 * u) * s, C, { tone: 2, tex: (t, d, l) => (l < -0.34 ? (floor(d / (5.4 * s)) % 2 ? min(4, t + 2) : min(4, t + 1)) : sin(d / s * 0.24 + 2 * sin(l * 4)) > 0.93 ? max(0, t - 1) : t) }));
  for (const [m, q, l, e] of [[-10, -4, 26, -0.42], [-9, 5, 21, 0.05], [-6, 12, 16, 0.5]]) T.push(mass([nk(m + 5, q - 5), nk(m - l, q + sin(e) * l), nk(m + 4, q + 5)], C, { tone: 3, w: 3 * s })); T.push(limb(soft(U([[2, -14], [-8, -24], [-24, -28], [-36, -22]]), 2, false), (u) => max(0.7, 5 * (1 - u) ** 0.8 * s), BONE, { tone: 1, tex: (t, d) => (floor(d / (3 * s)) % 3 ? t : max(0, t - 1)) }));
  T.push(mass([up(0, 3), up(42, 0), lo(39, 4), lo(0, 8)], heat, { tone: 0, w: 0 }), mass(soft([nk(-2, 2), up(16, 3), nk(14, 5), lo(16, 6), nk(-2, 10)], 1), heat, { tone: 1, w: 5 * s }), limb(soft([lo(6, 6), lo(18, 2.4), lo(30, 3)], 1, false), (u) => max(0.7, (3.4 - 2 * u) * s), heat, { tone: 2 }));
  for (const [m, l] of [[37.6, 10], [30, 5.4], [23.4, 5], [17, 4]]) T.push(mass(D([[m - 2, 5.4], [m + 2, 5.2], [m + 0.8, 5 - l]]), BONE, { tone: 3, w: 1.2 * s })); T.push(mass(D([[-12, 4], [6, 7], [22, 5.6], [36, 3.6], [43, 5], [42, 11], [31, 14], [22, 20], [14, 16.6], [2, 20], [-12, 16]]), C, { tone: 2, w: 6 * s, tex: crack }));
  for (const [m, l] of [[42, 11.4], [34.6, 6], [28, 6.4], [21, 5]]) T.push(mass(U([[m - 2.3, -0.4], [m + 2.2, -0.6], [m - 0.6, l - 0.4]]), BONE, { tone: 3, w: 1.2 * s }));
  T.push(mass(U([[-17, 9], [-19, -6], [-10, -17], [4, -20], [15, -15], [27, -12], [38, -14], [47, -9.6], [49, -3], [42, 1.6], [26, -0.2], [12, 2.6], [2, 10]]), C, { tone: 2, w: 8 * s, tex: crack }), mass(U([[-14, 8], [-13, -4], [-3, -7], [6, -1], [4, 7], [-4, 12]]), C, { tone: 3, w: 4 * s }), mass(U([[34, -12.6], [42, -23], [46, -9]]), C, { tone: 3, w: 3 * s }), limb(U([[48, -2], [41, 0.6], [26, -1.2], [13, 1.4]]), 1.3 * s, C, { tone: 4, edge: 0 }), orb(...up(43.6, -6), 1.8 * s, 1.3 * s, ink, { edge: 0 }));
  T.push(mass(U([[5, -5], [8, -12.4], [21, -9], [18, -4], [11, -3]]), ink, { w: 0 }), mass(U([[8, -5.6], [9.6, -9.6], [18.6, -7.6], [15.6, -4.6]]), heat, { tone: 3, w: 1.4 * s, edge: 0 }), limb(U([[13.4, -9], [13, -4.8]]), 0.8 * s, ink, { edge: 0 }), mass(U([[-2, -12], [8, -18.6], [20, -13.4], [26, -8.6], [17, -9.6], [8, -11.6]]), C, { tone: 3, w: 3 * s }));
  T.push(limb(soft(U([[-1, -15], [-9, -28], [-24, -37], [-42, -35]]), 2, false), (u) => max(0.7, 6 * (1 - u) ** 0.8 * s), BONE, { tone: 2, tex: (t, d) => (floor(d / (3.4 * s)) % 3 ? t : max(0, t - 1)) })); sculpt(p, T, C[0], { clip: y }); const e = up(13, -7); if (e[1] < y) { p.glow(...e, 14 * s, heat[3], 0.7); if (bite > 0.2) p.glow(...nk(18, 5), 22 * s, heat[2], 0.5 * bite); }
}
