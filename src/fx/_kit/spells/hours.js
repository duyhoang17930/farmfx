// The keeper of the hours and his works, for the time spells: Father Time himself, the great clock with its wheels showing,
// the clock that lies on the ground, a longcase hood with its pendulum, wings of beaten brass, a horse made of sand.
import { abs, atan2, cos, floor, hypot, INK, K, lerp, max, min, PI, ramp, round, sin, soft, TAU, WHITE } from "./kit.js";
import { flat, limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { SKIN } from "./music.js";

const both = [-1, 1], one = (c) => [c, c, c, c, c], taper = (P, r0, r1, C, o, n = 1) => limb(n ? soft(P, n, false) : P, (u) => max(0.4, lerp(r0, r1, u)), C, o);
export const BRASS = ramp(["#4a2438", "#8c4a3c", "#d08c40", "#ffcc68", "#fff6d0"]), ICY = ramp(["#1c2648", "#2c5c8c", "#48a8c8", "#a0e8ec", "#f8ffff"]), SAND = ramp(["#6a3a30", "#b87840", "#e8b058", "#ffdc88", "#fff8d8"]), SLATE = ramp(["#1e2440", "#3c4870", "#62749c", "#94a8c0", "#d0dcdc"]);
export const ROBE = ramp(["#17142e", "#2c2a58", "#46508c", "#7488c0", "#b8d0ec"]), HOAR = ramp(["#4c4c6c", "#8088a4", "#b8c4d0", "#e4ecec", "#ffffff"]);
export const NUMERALS = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

/** A Roman numeral 7 px tall about (x, y). */
export function roman(p, x, y, s, c, w = 1.2) { let X = x - s.length * 2.5; for (const q of s) { if (q === "I") p.beam(X + 1, y - 3, X + 1, y + 3, w, c); else if (q === "V") { p.line(X - 0.5, y - 3, X + 1.5, y + 3, c); p.line(X + 3.5, y - 3, X + 1.5, y + 3, c); X += 1; } else { p.line(X - 0.5, y - 3, X + 3.5, y + 3, c); p.line(X + 3.5, y - 3, X - 0.5, y + 3, c); X += 1; } X += q === "I" ? 3.4 : 5; } }

/** The clock that lies on the ground, r px across its half: a rim of minutes, a band of numerals, a star of twelve rays that
 *  turns the other way. h, m: its hands in turns (null leaves one out). k draws it on; sweep: the light behind the hand. */
export function floorClock(p, r, C, h, m, k = 1, { star = 0, sweep = 0.22, G = C, solid = 5 } = {}) {
  const R = r * k; if (R < 5) return; const line = 1.3 / R, big = R > 58, w = (a) => a - floor(a);
  p.each(-R, -R * K, R, R * K, (X, Y, sx, sy) => {
    const u = X / R, v = Y / R / K, d = hypot(u, v); if (d > 1) return; const a = w(atan2(u, -v) / TAU), put = (c, q = solid) => (q >= 6 ? p.put(sx, sy, c) : p.blendPx(sx, sy, c, q / 6));
    if (d > 1 - line * 1.6) return put(G[4], 6); if (d > 0.93) return put(w(a * 30) < 0.5 ? G[2] : G[1], 6); if (d > 0.93 - line * 1.4) return put(G[3], 6);
    const lit = m === null ? 0 : 1 - w(m - a) / sweep; if (d > 0.7) { if (!big && abs(w(a * 12 + 0.5) - 0.5) < 0.09 && d > 0.76) return put(G[a * 12 % 3 < 0.5 || a * 12 % 3 > 2.5 ? 4 : 3], 6); return put(lit > 0.6 ? C[2] : lit > 0 ? C[1] : C[0]); } if (d > 0.7 - line * 1.4) return put(G[3], 6);
    const s = abs(w((a - star) * 12) - 0.5) * 2, e = 0.36 + 0.3 * s, f = 0.3 + 0.24 * (1 - s); if (d > 0.3 && abs(d - e) < line * 0.9) return put(G[3], 6); if (d > 0.3 && d < e) return put(d < f ? C[2] : C[1]); if (d < 0.3 && d > 0.3 - line * 1.2) return put(G[4], 6); return put(lit > 0.5 ? C[1] : C[0]);
  });
  const at = (a, q) => [sin(a * TAU) * R * q, -cos(a * TAU) * R * q * K]; if (big) for (let i = 0; i < 12; i++) roman(p, ...at(i / 12, 0.815).map(round), NUMERALS[i], G[i % 3 ? 3 : 4]);
  const hand = (a, l, q) => { p.poly([at(a + 0.5, 0.13), at(a + 0.25, q * 1.5), at(a, l + 0.03), at(a - 0.25, q * 1.5)], C[0]); p.poly([at(a + 0.5, 0.1), at(a + 0.25, q), at(a, l), at(a - 0.25, q)], G[4]); p.poly([at(a + 0.5, 0.1), at(a + 0.25, q), at(a, l)], G[3]); }; if (h !== null) hand(h, 0.46, 0.06); if (m !== null) hand(m, 0.7, 0.045); p.ellipse(0, 0, max(2, R * 0.05), max(1, R * 0.03), G[4]);
}

/** A toothed wheel cut through with spokes, upright, its light always from the top left: cheap enough for a dozen. */
export function wheel(p, x, y, r, n, a, C, spokes = 5, dim = 0) {
  if (r < 3) return; const edge = 1.2 / r; p.each(x - r, y - r, x + r, y + r, (X, Y, sx, sy) => { const u = (X - x) / r, v = (Y - y) / r, d = hypot(u, v); if (d > 1) return; const g = atan2(v, u) / TAU - a, q = g * n - floor(g * n), tooth = 0.82 + (q > 0.2 && q < 0.72 ? 0.18 : 0); if (d > tooth || d < 0.1) return; const s = g * spokes - floor(g * spokes), z = abs(s - 0.5) * TAU / spokes * d; if (d > 0.32 && d < 0.6 && z > 0.12) return; const l = -(u * 0.6 + v * 0.8) / d; let t = d > 0.6 ? (d > 0.76 ? (l > 0.2 ? 3 : l < -0.5 ? 1 : 2) : l > 0.4 ? 2 : 3) : d < 0.32 ? (l > 0.2 ? 3 : 2) : 2; if (d > tooth - edge || d < 0.1 + edge || (d > 0.32 && d < 0.6 && z > 0.12 - edge) || abs(d - 0.6) < edge * 0.5) t = 0; else if (d > tooth - edge * 2.2 && l > 0.3) t = 4; p.put(sx, sy, C[max(0, t - dim)]); });
}

/** The great clock, r px: a crown of rays, a studded rim, a band of numerals, its wheels turning behind the open face.
 *  hour, minute in turns; run turns the wheels; F: the ramp of the enamel. */
export function greatClock(p, x, y, r, { hour = 0, minute = 0, run = 0, F = ICY, G = BRASS, rays = 1, deep = SLATE } = {}) {
  if (r < 6) return; const T = [], at = (a, q) => [x + sin(a * TAU) * q, y - cos(a * TAU) * q], R = r * 0.8;
  if (rays) for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24, l = r * (i % 2 ? 1.3 : 1.17) * (0.5 + 0.5 * rays); T.push(mass([at(a - 0.017, r * 0.9), at(a, l), at(a + 0.017, r * 0.9)], G, { tone: i % 2 ? 3 : 2, w: r * 0.04 })); }
  T.push(orb(x, y, r, r, G, { tone: 2, tex: (t, u, v) => { const d = hypot(u, v); return d < 0.8 ? 0 : d > 0.95 || d < 0.84 ? t : u + v < -0.2 ? min(4, t + 1) : max(1, t - 1); } })); if (r > 16) for (let i = 0; i < 12; i++) T.push(orb(...at((i + 0.5) / 12, r * 0.895), r * 0.045, r * 0.045, i % 2 ? G : F, { tone: 3 })); sculpt(p, T, G[0]);
  const at2 = (q) => q * R; p.each(x - R, y - R, x + R, y + R, (X, Y, sx, sy) => { const u = (X - x) / R, v = (Y - y) / R, d = hypot(u, v); if (d > 0.985) return; const s = u + v; if (d > 0.58) { const c = d > 0.95 ? F[1] : d < 0.615 ? G[3] : s < -0.75 ? F[4] : s > 0.85 ? F[2] : F[3]; return p.put(sx, sy, c); } p.put(sx, sy, d > 0.54 ? G[1] : (floor(X) + floor(Y)) % 7 === 0 ? deep[1] : deep[0]); });
  if (r > 20) { const q = at2(0.56); wheel(p, x - q * 0.34, y + q * 0.3, q * 0.56, 12, run, G, 5, 1); wheel(p, x + q * 0.42, y - q * 0.26, q * 0.46, 10, -run * 1.2 + 0.03, deep, 4); wheel(p, x + q * 0.36, y + q * 0.5, q * 0.32, 8, run * 1.5, G, 4, 1); }
  for (let i = 0; i < 12; i++) { const [m, n] = at(i / 12, R * 0.78); if (r > 38) roman(p, round(m), round(n), NUMERALS[i], INK, 1.4); else p.beam(...at(i / 12, R * 0.68), ...at(i / 12, R * 0.9), i % 3 ? 1.2 : 2.4, INK); }
  const hand = (a, l, w, C) => { const M = (L) => L.map(([m, n]) => { const c = cos(a * TAU), s = sin(a * TAU); return [x + m * c - n * s, y + m * s + n * c]; }); return [limb(M([[0, l * 0.24], [0, -l * 0.62]]), w, C, { tone: 3 }), orb(...M([[0, l * 0.24]])[0], w * 1.8, w * 1.8, C, { tone: 3 }), mass(M([[0, -l], [w * 2.6, -l * 0.7], [w * 0.9, -l * 0.56], [0, -l * 0.62], [-w * 0.9, -l * 0.56], [-w * 2.6, -l * 0.7]]), C, { tone: 3, w: w * 1.2 })]; }, w = max(0.8, r * 0.03);
  sculpt(p, [...hand(hour, R * 0.56, w * 1.2, G), ...hand(minute, R * 0.9, w, G), orb(x, y, r * 0.09, r * 0.09, G, { tone: 3 }), orb(x, y, r * 0.045, r * 0.045, F, { tone: 3 })], INK);
}

/** Father Time, head at (x, y), 82 px to his hem at s = 1: hood, a beard to the waist, wide sleeves. hands in his px;
 *  held: parts of what he carries, before the robe and behind his near sleeve. */
export function chronos(p, x, y, s, { hands = [[-24, 24], [24, 24]], held = [], a = 0, ph = 0, sway = 0, D = ROBE, G = BRASS, ink = D[0], eye = ICY[3], brow = 0 } = {}) {
  if (s < 0.15) return; const at = placer(x, y, s, a), M = at.all, T = [], w = (u, o, q = 4) => q * u * sin(u * 4.4 - ph * TAU + o);
  for (const [i, [o, l, r]] of [[-24, 52, 6], [24, 50, 6], [-16, 60, 7], [16, 59, 7], [-7, 66, 7], [7, 65, 7]].entries()) T.push(limb(Array.from({ length: 9 }, (_, j) => { const u = j / 8; return at(o * (0.45 + 0.55 * u ** 0.8) + sway * u * u * 20 + w(u, i * 0.9), 16 + l * u); }), (u) => max(0.4, r * (0.9 + 0.5 * sin(PI * min(1, u * 1.1))) * (1 - u) ** 0.5 * s), D, { tone: i < 2 ? 1 : 2, tex: (t, d, k) => (abs(k) > 0.7 ? min(4, t + 1) : t) }));
  T.push(mass(soft(M([[-15, 14], [-6, 7], [6, 7], [15, 14], [12, 26], [10, 42], [0, 47], [-10, 42], [-12, 26]]), 1), D, { tone: 2, w: 6 * s }));
  for (const e of both) T.push(limb(M([[e * 7, 9], [e * 6.4, 28], [e * 7 + w(1, 1, 1.4), 58]]), 2.3 * s, G, { tone: 2, tex: (t, d) => (floor(d / (5 * s)) % 2 ? t : max(1, t - 1)) })); T.push(limb(M([[-10.6, 33], [0, 35], [10.6, 33]]), 2 * s, G, { tone: 2 }), orb(...at(0, 35), 3.4 * s, 3.4 * s, ICY, { tone: 3 }));
  T.push(mass(soft(M([[-13, 12], [-11.6, -4], [-7, -13], [1, -19], [7, -13], [11.6, -4], [13, 12], [0, 17]]), 1), D, { tone: 2, w: 5 * s }), flat(soft(M([[-8, 8], [-8, -4], [-4.6, -10], [0, -11.6], [4.6, -10], [8, -4], [8, 8]]), 1), D[0]));
  T.push(mass(soft(M([[-5.8, -2], [-5, -7.4], [0, -8.8], [5, -7.4], [5.8, -2], [4.6, 3], [0, 6], [-4.6, 3]]), 1), SKIN, { tone: 2, w: 3 * s }), limb(M([[0, -4], [0.4, 0.6]]), 1.2 * s, SKIN, { tone: 3 }));
  for (const e of both) T.push(orb(...at(e * 2.9, -1.8), 1.5 * s, 1.1 * s, one(D[0]), { edge: 0 }), orb(...at(e * 2.8, -1.8), 0.9 * s, 0.8 * s, one(eye), { edge: 0 }), taper(M([[e * 0.9, -3.4 + brow], [e * 3.4, -4.6], [e * 6.4, -3.2]]), 1.3 * s, 0.5 * s, HOAR, { tone: 3 }));
  for (const i of [-3, 3, -2, 2, -1, 1, 0]) { const l = 34 - abs(i) * 5; T.push(limb(Array.from({ length: 7 }, (_, j) => { const u = j / 6; return at(i * (1.6 + 1.2 * sin(u * 2.6)) + sway * u * u * 8 + w(u, i * 0.7, 2.6), 2.6 - abs(i) * 0.7 + l * u); }), (u) => max(0.4, 2.7 * (1 - u) ** 0.6 * s), HOAR, { tone: abs(i) % 2 ? 2 : 3 })); }
  for (const e of both) T.push(taper(M([[e * 0.4, 1.6], [e * 3.4, 2.4], [e * 6, 6 + w(1, e, 0.8)]]), 1.6 * s, 0.4 * s, HOAR, { tone: 4 })); T.push(limb(soft(M([[-9.4, 10], [-9.6, -4], [-5.6, -11.4], [0, -14], [5.6, -11.4], [9.6, -4], [9.4, 10]]), 1, false), 2 * s, D, { tone: 3 }), limb(soft(M([[-8.2, 9], [-8.2, -4], [-4.8, -10.2], [0, -12.2], [4.8, -10.2], [8.2, -4], [8.2, 9]]), 1, false), 0.7 * s, G, { tone: 3 }));
  const arm = (e, [m, n]) => { const A = [e * 11, 13], d = hypot(m - A[0], n - A[1]), b = [(A[0] + m) / 2 + e * max(1, 10 - d * 0.25), (A[1] + n) / 2 + max(1, 9 - d * 0.2)], q = [lerp(b[0], m, 0.74), lerp(b[1], n, 0.74)]; T.push(limb(soft(M([A, b, q]), 1, false), (u) => (4 + 2.2 * u) * s, D, { tone: 2 }), mass(soft(M([[q[0] - 5, q[1] - 4], [q[0] + 5, q[1] - 4], [q[0] + 6, q[1] + 8], [q[0] + e * 4 + w(1, e, 2), q[1] + 23], [q[0] - 4, q[1] + 10]]), 1), D, { tone: 2, w: 3 * s, tex: (t, X, Y, k) => (k < 1.3 * s ? G[2] : t) }), limb(M([q, [m, n]]), 1.9 * s, SKIN, { tone: 2 }), orb(...at(m, n), 2.6 * s, 2.4 * s, SKIN, { tone: 2 })); for (const g of [-1.6, 0, 1.6]) T.push(limb(M([[m + g * 0.8, n - 1], [m + g * 1.3 + e * 0.6, n - 4.6]]), 0.8 * s, SKIN, { tone: 3 })); };
  arm(1, hands[1]); T.push(...held); arm(-1, hands[0]); sculpt(p, T, ink);
}
/** The staff he keeps time with, 104 px, middle at (x, y) along a: a ring at the top with a little glass hung in it. */
export function hourStaff(x, y, s, a, G = BRASS) { const at = placer(x, y, s, a), M = at.all, T = [limb(M([[0, 52], [0, -36]]), 1.7 * s, G, { tone: 2, tex: (t, d) => (floor(d / (8 * s)) % 4 ? t : min(4, t + 1)) }), orb(...at(0, 53), 2.6 * s, 3 * s, G, { tone: 3 })], ring = Array.from({ length: 17 }, (_, i) => at(sin(i * TAU / 16) * 11, -47 + cos(i * TAU / 16) * 11)); T.push(limb(ring, 1.8 * s, G, { tone: 3 })); for (let i = 0; i < 8; i++) { const g = (i + 0.5) * TAU / 8; if (abs(cos(g) - 1) > 0.1) T.push(mass(M([[sin(g - 0.16) * 12, -47 + cos(g - 0.16) * 12], [sin(g) * 18, -47 + cos(g) * 18], [sin(g + 0.16) * 12, -47 + cos(g + 0.16) * 12]]), G, { tone: 3, w: s })); } T.push(mass(M([[-5, -54], [5, -54], [0.8, -47], [5, -40], [-5, -40], [-0.8, -47]]), ICY, { tone: 3, w: 2 * s }), mass(M([[-3.6, -41], [3.6, -41], [0, -44.6]]), SAND, { tone: 3, w: 0 }), limb(M([[-5.6, -54.6], [5.6, -54.6]]), 1.1 * s, G, { tone: 3 }), limb(M([[-5.6, -39.4], [5.6, -39.4]]), 1.1 * s, G, { tone: 3 }), orb(...at(0, -35), 2.6 * s, 2 * s, G, { tone: 3 })); return T; }

/** A wing of beaten feathers from the shoulder (x, y) out to side e, 46 px at s = 1. up -1..1 lifts it: its parts. */
export function wing(x, y, s, e, up, C = BRASS, D = ICY) {
  const T = [], root = -0.5 - 0.55 * up, q = (a, r) => [x + e * cos(a) * r * s, y + sin(a) * r * s], el = q(root - 0.35, 17), tip = [el[0] + e * cos(root + 0.1) * 13 * s, el[1] + sin(root + 0.1) * 13 * s], on = (u) => (u < 0.5 ? [lerp(x, el[0], u * 2), lerp(y, el[1], u * 2)] : [lerp(el[0], tip[0], u * 2 - 1), lerp(el[1], tip[1], u * 2 - 1)]), fan = (u) => root + 1.75 - 1.75 * u ** 0.8;
  for (const [n, l, r, Q, tn] of [[9, 30, 3.2, C, 2], [7, 17, 3, D, 2], [5, 9, 2.8, C, 3]]) for (let i = 0; i < n; i++) { const u = i / (n - 1), [m, k] = on(u), a = fan(u), L = l * (0.5 + 0.6 * u) * s, b = a - 0.18; T.push(limb([[m, k], [m + e * cos(a) * L * 0.55, k + sin(a) * L * 0.55], [m + e * (cos(a) * 0.55 + cos(b) * 0.45) * L, k + (sin(a) * 0.55 + sin(b) * 0.45) * L]], (v) => max(0.5, r * s * (0.55 + 0.6 * sin(PI * min(1, v * 0.9 + 0.1))) * (1 - v * v * 0.55)), Q, { tone: tn, tex: (t, d, g) => (abs(g) < 0.16 ? min(4, t + 1) : t) })); }
  T.push(limb(soft([[x, y], el, tip], 1, false), (u) => (3.4 - 1.6 * u) * s, C, { tone: 3 })); return T;
}

/** The hood of a longcase clock, 76 px wide, the foot of it at (x, y): scrolls, pillars, a dial, and a bed of wheels. */
export function clockHood(p, x, y, s, hour, minute, run, C = BRASS, W = ramp(["#2a1428", "#5a2c38", "#8c4c40", "#bc7c50", "#e8bc80"])) {
  const at = placer(x, y, s), M = at.all, T = [mass(M([[-31, 0], [-31, -47], [31, -47], [31, 0]]), W, { tone: 1, w: 3 * s, tex: (t, X, Y) => (floor((X - x) / s * 0.4 + sin((Y - y) * 0.2)) % 3 ? t : max(0, t - 1)) })];
  for (const e of both) T.push(limb(soft(M([[e * 37, -51], [e * 28, -53], [e * 17, -61], [e * 9, -70], [e * 5, -66], [e * 9, -62]]), 2, false), (u) => (3.6 - 1.2 * u) * s, W, { tone: 3 }), orb(...at(e * 8, -65.5), 2.8 * s, 2.8 * s, C, { tone: 3 }), limb(M([[e * 33, -5], [e * 33, -46]]), 3.4 * s, W, { tone: 2, tex: (t, d) => (floor(d / (3 * s)) % 3 ? t : max(0, t - 1)) }), limb(M([[e * 29, -5], [e * 37, -5]]), 2.4 * s, C, { tone: 2 }), limb(M([[e * 29, -45], [e * 37, -45]]), 2.4 * s, C, { tone: 2 }), orb(...at(e * 36, -56), 3 * s, 3.4 * s, C, { tone: 3 }), limb(M([[e * 36, -58], [e * 36, -65]]), 0.9 * s, C, { tone: 3 }));
  T.push(mass(M([[-39, -52], [39, -52], [36, -47], [-36, -47]]), W, { tone: 3, w: 2 * s }), mass(M([[-36, -1], [36, -1], [40, 5], [-40, 5]]), W, { tone: 3, w: 2 * s }), mass(soft(M([[-4, -52], [-3, -66], [0, -76], [3, -66], [4, -52]]), 1), C, { tone: 3, w: 2 * s }), orb(...at(0, -64), 4 * s, 4 * s, ICY, { tone: 3 })); sculpt(p, T, W[0]); greatClock(p, x, y - 24 * s, 21 * s, { hour, minute, run, rays: 0 });
}
/** A pendulum of L px hung from (x, y), swung by a: a lyre of rods, a bob as broad as a shield. */
export function pendulum(p, x, y, L, s, a, C = BRASS) {
  const at = placer(x, y, 1, a), M = at.all, T = []; for (const m of [-3.6, 0, 3.6]) T.push(limb(M([[m * s, m ? 12 : 0], [m * s, L - 14 * s]]), 1.1 * s, m ? C : SLATE, { tone: 3 })); for (const n of [0.14, 0.42, 0.7]) T.push(limb(M([[-6 * s, L * n], [6 * s, L * n]]), 1.7 * s, C, { tone: 3 })); for (const e of both) T.push(limb(soft(M([[e * 3.6 * s, L * 0.44], [e * 11 * s, L * 0.5], [e * 9 * s, L * 0.6], [e * 3 * s, L * 0.68]]), 2, false), 1.3 * s, C, { tone: 2 }));
  const [X, Y] = at(0, L); T.push(mass(M([[-4 * s, L + 15 * s], [4 * s, L + 15 * s], [0, L + 28 * s]]), C, { tone: 3, w: 2 * s }), orb(X, Y, 18 * s, 18 * s, C, { tone: 2 }), orb(X, Y, 15.4 * s, 15.4 * s, C, { tone: 1, tex: (t, u, v) => { const g = atan2(v, u) - a, d = hypot(u, v); return d > 0.6 ? (sin(g * 12) > 0 ? 3 : 1) : t; } }), orb(X, Y, 9.6 * s, 9.6 * s, C, { tone: 3 }), orb(X, Y, 7 * s, 7 * s, ICY, { tone: 2, tex: (t, u, v) => (hypot(u + 0.3, v + 0.35) < 0.24 ? WHITE : t) })); sculpt(p, T, C[0]);
}

/** A horse of blown sand at full gallop, chest at (x, y), 46 px from chest to nose at s = 1; behind the shoulder it is only
 *  sand. ph is its stride. */
export function sandHorse(p, x, y, s, C, ph, a = 0) {
  const at = placer(x, y, s, a), M = at.all, T = [], g = (o, q = 3) => q * sin(ph * TAU + o), grain = (t, d, l) => (sin(d * 0.35 - ph * TAU + l * 3) > 0.72 ? min(4, t + 1) : t);
  for (const [i, o] of [[0, 0], [1, 2.2]]) { const q = sin(ph * TAU + o), kn = [14 + 5 * q, 8 - 5 * q], f = [17 + 13 * q, 20 - 9 * max(0, q) - 2 * i]; T.push(taper(M([[0, 3], kn]), 5.4 * s, 3 * s, C, { tone: 1 + i }, 0), taper(M([kn, f]), 2.8 * s, 1.7 * s, C, { tone: 1 + i }, 0), mass(M([[f[0] - 2.4, f[1] - 1], [f[0] + 2, f[1] - 2], [f[0] + 4, f[1] + 3], [f[0] - 2.4, f[1] + 3]]), C, { tone: i, w: s })); }
  T.push(limb(soft(M([[-52, 12], [-34, 4 + g(1, 2)], [-16, 0], [0, -1]]), 1, false), (u) => (3 + 9 * u ** 0.7) * s, C, { tone: 2, tex: grain }), mass(soft(M([[-12, -8], [-4, -20], [5, -31], [14, -35], [21, -29], [17, -18], [13, -5], [8, 7], [-4, 9]]), 1), C, { tone: 2, w: 8 * s }));
  for (let i = 0; i < 8; i++) { const u = i / 7, b = [lerp(14, -10, u), lerp(-38, -12, u)], l = 20 + 7 * sin(i * 2); T.push(taper(M([b, [b[0] - l * 0.5, b[1] - 6 + g(i, 2)], [b[0] - l, b[1] - 1 + g(i + 1.2, 4)]]), 3.6 * s, 0.4 * s, C, { tone: 3 + (i % 2) })); }
  T.push(mass(M([[11, -35], [9, -46], [17, -38]]), C, { tone: 1, w: 1.5 * s }), mass(soft(M([[10, -34], [16, -39.6], [22, -38], [29, -30], [38, -21], [42, -16], [41, -11.4], [36, -9.6], [31, -11.4], [26, -16], [20, -18], [13, -22]]), 1), C, { tone: 3, w: 6 * s }), orb(...at(19, -26), 6.4 * s, 6.8 * s, C, { tone: 3 }), mass(M([[15, -37], [15, -48], [21, -38]]), C, { tone: 3, w: 1.5 * s }));
  T.push(limb(M([[40, -11.6], [35, -12.4], [31, -14.4]]), 0.7 * s, one(C[0]), { edge: 0 }), orb(...at(39.4, -16.4), 1.5 * s, 1.1 * s, one(C[0]), { edge: 0 }), limb(M([[20, -34.6], [25.6, -31.4]]), 1.5 * s, C, { tone: 4 }), orb(...at(23, -31.4), 1.9 * s, 1.5 * s, one(C[0]), { edge: 0 }), orb(...at(23.5, -31.8), 0.8 * s, 0.7 * s, one(WHITE), { edge: 0 }), taper(M([[16, -39], [22, -40 + g(0, 1)], [24, -34]]), 2.4 * s, 0.5 * s, C, { tone: 4 })); sculpt(p, T, C[0]);
}
