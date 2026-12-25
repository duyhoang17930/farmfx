// The cast of the chaos spells: a harlequin whose two halves were never the same person, his mask and his scythe, an eye
// that learns, doors with a face over them, a funnel in the ground, and a small world to be turned upside down.
import { abs, atan2, cos, CREAM, floor, hypot, INK, K, lerp, max, min, PI, ramp, rand, shape, sin, soft, TAU, WHITE } from "./kit.js";
import { flat, limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { GOLD } from "./figures.js";

const both = [-1, 1], one = (c) => [c, c, c, c, c], taper = (P, r0, r1, C, o, n = 1) => limb(n ? soft(P, n, false) : P, (u) => max(0.4, lerp(r0, r1, u)), C, o);
export const PLUM = ramp(["#1c0e28", "#4c1c58", "#982c88", "#f060a8", "#ffd8e8"]), TEAL = ramp(["#0c2430", "#145058", "#20a090", "#70f0b8", "#f0ffe8"]), DUSK = ramp(["#0c0812", "#1c1226", "#30203c", "#5c4870", "#a890b8"]);

/** The harlequin's mask, 22 px wide at s = 1, two-horned cap and all: its parts. grin 0..1; ph shakes the bells. */
export function mask(x, y, s, a = 0, grin = 0.6, ph = 0) {
  const at = placer(x, y, s, a), M = at.all, T = [], c = cos(a), n = sin(a), side = (X, Y) => ((X - x) * c + (Y - y) * n < 0 ? 0 : 1), w = (o) => 1.8 * sin(ph * TAU + o);
  for (const [e, Q] of [[-1, PLUM], [1, TEAL]]) T.push(taper(M([[e * 1, -7], [e * 9, -17], [e * 17, -15 + w(e)], [e * 20, -5 + w(e)]]), 5.4 * s, 1.2 * s, Q, { tone: 2, tex: (t, d) => (floor(d / (5 * s)) % 2 ? t : min(4, t + 1)) }, 2), orb(...at(e * 20.4, -3 + w(e)), 2.4 * s, 2.4 * s, GOLD, { tone: 3 }));
  T.push(taper(M([[0, -8], [-1, -17], [3 + w(1), -24]]), 4.6 * s, 1 * s, DUSK, { tone: 3 }), orb(...at(3.4 + w(1), -25), 2.2 * s, 2.2 * s, GOLD, { tone: 3 }));
  T.push(mass(soft(M([[-9.6, -7], [0, -9], [9.6, -7], [10, 0], [6.6, 8], [0, 13], [-6.6, 8], [-10, 0]]), 1), CREAM, { tone: 3, w: 5 * s, tex: (t, X, Y) => (side(X, Y) ? TEAL[max(1, min(3, t))] : [PLUM[2], PLUM[3], PLUM[4], WHITE, WHITE][t]) }), limb(M([[-10, -7.4], [0, -9.8], [10, -7.4]]), 1.5 * s, GOLD, { tone: 3 }));
  T.push(flat(soft(M([[-7.6, -1], [-5, -4.6], [-1.8, -1.4], [-4.8, 0.4]]), 1), INK), flat(M([[4.6, -6.4], [7.4, -1.8], [4.6, 3.4], [1.9, -1.8]]), INK), orb(...at(-4.4, -1.7), 1.2 * s, 1.1 * s, one(TEAL[3]), { edge: 0 }), orb(...at(4.6, -1.8), 1.2 * s, 1.5 * s, one(PLUM[3]), { edge: 0 }), flat(M([[-5.4, 1.4], [-4, 1.4], [-4.7, 6.6]]), PLUM[2]));
  const g = 1.4 + 3 * grin; T.push(flat(soft(M([[-6.6, 3.4], [0, 5.6], [6.6, 3.4], [4, 5.4 + g], [0, 6.6 + g], [-4, 5.4 + g]]), 1), INK)); for (let i = -2; i <= 2; i++) T.push(flat(M([[i * 2 - 0.8, 5.2 - abs(i) * 0.4], [i * 2 + 0.8, 5.2 - abs(i) * 0.4], [i * 2, 6.6 + g * 0.5]]), WHITE)); return T;
}
/** The harlequin, head at (x, y), 90 px to the rags of his coat. hands in his px; tool: parts in his grip; flip mirrors. */
export function harlequin(p, x, y, s, { hands = [[-20, 26], [20, 26]], tool = [], a = 0, ph = 0, sway = 0, grin = 0.6, ink = DUSK[0], fade = 0 } = {}) {
  if (s < 0.15) return; const at = placer(x, y, s, a), M = at.all, T = [], w = (u, o, q = 4) => q * u * sin(u * 4.4 - ph * TAU + o), quilt = (t, X, Y) => { const m = (X - x) / s, n = (Y - y) / s, q = (floor((m + n * 0.55) / 5.4 + 40) + floor((m - n * 0.55) / 5.4 + 40)) % 2, Q = m - sway * max(0, n - 12) * 0.12 < 0 ? PLUM : TEAL; if (fade && rand(floor(X / 3), floor(Y / 3), 8) < fade) return DUSK[1]; return q ? Q[max(1, t)] : DUSK[max(0, min(3, t))]; };
  for (const [i, [o, l, r]] of [[-20, 46, 5], [20, 45, 5], [-13, 56, 6.4], [13, 54, 6.4], [-5, 62, 7], [5, 60, 7]].entries()) T.push(limb(Array.from({ length: 9 }, (_, j) => { const u = j / 8; return at(o * (0.5 + 0.7 * u) + sway * u * u * 26 + w(u, i), 22 + l * u); }), (u) => max(0.4, r * (0.8 + 0.6 * sin(PI * min(1, u + 0.1))) * (1 - u) ** 0.6 * s), o < 0 ? PLUM : TEAL, { tone: i < 2 ? 1 : 2, tex: (t, d, l2) => (floor(d / (7 * s)) % 2 ? t : max(0, t - 2)) }));
  const arm = (e, [m, n]) => { const A = [e * 9, 13], d = hypot(m - A[0], n - A[1]), B = [(A[0] + m) / 2 + e * max(1, 10 - d * 0.3), (A[1] + n) / 2 + max(1, 9 - d * 0.25)], Q = e < 0 ? PLUM : TEAL; T.push(limb(soft(M([A, B, [m, n]]), 1, false), (u) => (3.4 + 1.2 * u) * s, Q, { tone: 2, tex: (t, D) => (floor(D / (5 * s)) % 2 ? t : max(0, t - 1)) }), orb(...at(m, n), 3.8 * s, 3.4 * s, CREAM, { tone: 3 }), ...[-1, 0, 1].map((i) => limb(M([[m + i * 1.8, n + 1], [m + i * 2.4 + e, n + 4.4]]), 0.9 * s, CREAM, { tone: 3 }))); };
  arm(1, hands[1]); T.push(mass(soft(M([[-10, 11], [10, 11], [9, 24], [14 + sway * 3, 40], [0 + sway * 3, 46], [-14 + sway * 3, 40], [-9, 24]]), 1), DUSK, { tone: 2, w: 6 * s, tex: quilt }), limb(M([[-9, 25], [9, 25]]), 1.7 * s, GOLD, { tone: 3 }), orb(...at(0, 25), 2.8 * s, 2.8 * s, GOLD, { tone: 3 }));
  for (let i = 0; i < 9; i++) { const g = PI * (0.02 + 0.96 * i / 8), m = cos(g), n = sin(g); T.push(mass(M([[m * 4 - n * 3, 10 + n * 2 - m * 0], [m * 4 + n * 3, 10 + n * 2], [m * 15, 11 + n * 8]]), i % 2 ? CREAM : i < 4 ? TEAL : PLUM, { tone: 3, w: 2 * s })); } T.push(...mask(x, y, s, a, grin, ph), ...tool); arm(-1, hands[0]); sculpt(p, T, ink);
}
/** A prism of both colours, 32 px tall at s = 1, turning about its upright axis; ph in turns. */
export function prism(p, x, y, s, ph) {
  if (s < 0.15) return; const H = 16 * s, R = 9.5 * s, F = []; p.glow(x, y, 26 * s, PLUM[3], 0.45);
  for (let i = 0; i < 4; i++) { const a = (ph + i / 4) * TAU, b = a + PI / 2, m = a + PI / 4; if (sin(m) <= 0) continue; F.push([i, [x + cos(a) * R, y + sin(a) * R * 0.34], [x + cos(b) * R, y + sin(b) * R * 0.34], cos(m)]); }
  for (const [i, A, B, c] of F) for (const e of [-1, 1]) { const Q = (i + (e > 0 ? 1 : 0)) % 2 ? PLUM : TEAL; p.poly([A, B, [x, y + e * H]], Q[max(0, min(4, floor(2.6 - 1.4 * c - e * 0.7)))]); }
  for (const [, A, B] of F) { p.line(...A, ...B, WHITE); for (const q of [A, B]) for (const e of [-1, 1]) p.line(...q, x, y + e * H, PLUM[0]); }
}
/** A great scythe, 100 px of shaft with its middle at (x, y) along a (0 is up), blade at the top towards side e. */
export function scytheOf(x, y, s, a, e = 1) {
  const at = placer(x, y, s, a), M = (L) => at.all(L.map(([m, n]) => [m * e, n])); return [limb(soft(M([[0, 50], [2, 20], [-2, -14], [2, -50]]), 2, false), 1.9 * s, DUSK, { tone: 3, tex: (t, d) => (floor(d / (9 * s)) % 3 ? t : min(4, t + 1)) }), orb(...M([[0, 51]])[0], 3 * s, 3 * s, GOLD, { tone: 3 }), mass(soft(M([[-4, -46], [14, -58], [36, -58], [56, -44], [66, -24], [50, -38], [32, -45], [14, -44], [2, -38]]), 1), PLUM, { tone: 2, w: 6 * s, tex: (t, X, Y, d) => (d < 1.7 * s ? 4 : t) }), mass(soft(M([[-2, -44], [14, -51], [34, -51], [52, -41], [66, -24], [50, -38], [32, -45], [14, -44], [2, -38]]), 1), TEAL, { tone: 3, w: 3 * s }), orb(...M([[2, -46]])[0], 6 * s, 6 * s, GOLD, { tone: 2 }), orb(...M([[2, -46]])[0], 3 * s, 3 * s, PLUM, { tone: 3 })];
}
/** A thin sword, 60 px, from the hand at (x, y) along a (0 is up). */
export const sabre = (x, y, s, a, C) => { const at = placer(x, y, s, a), M = at.all; return [limb(M([[0, 8], [0, -2]]), 1.5 * s, DUSK, { tone: 2 }), mass(soft(M([[-1.8, -3], [-2.2, -30], [1, -60], [2.2, -30], [1.8, -3]]), 0), C, { tone: 3, w: 2 * s }), limb(M([[-5, -3], [5, -3]]), 1.5 * s, GOLD, { tone: 3 })]; };

/** An eye that reads: lids with weight, lashes that wave, an iris of two colours wound together. open 0..1; it looks at
 *  (lx, ly), -1..1. R is half its width. */
export function readingEye(p, x, y, R, open, lx, ly, ph, { lash = 9, lid = PLUM } = {}) {
  if (R < 4) return; const H = R * 0.56 * open, T = [], top = (u, q = 1) => [x + R * u, y - H * q * (1 - abs(u) ** 2.2) - 1], bot = (u, q = 1) => [x + R * u, y + H * 0.86 * q * (1 - abs(u) ** 2.2) + 1], L = 13; for (let i = 0; i < lash; i++) for (const [e, f] of [[-1, top], [1, bot]]) { if (e > 0 && i % 2) continue; const u = lerp(-0.86, 0.86, i / (lash - 1)), [a, b] = f(u, 1.1), l = R * (e < 0 ? 0.52 : 0.3) * (i % 2 ? 0.8 : 1), g = u * 1.1 + 0.16 * sin(ph * TAU * 2 + i); T.push(taper([[a, b], [a + sin(g) * l * 0.6, b + e * cos(g) * l * 0.6], [a + sin(g + 0.5 * u) * l, b + e * cos(g + 0.5 * u) * l * 0.9]], R * 0.07, 0.5, i % 2 ? TEAL : lid, { tone: 2 })); } sculpt(p, T, INK);
  if (H < 2) { sculpt(p, [limb([[x - R, y], [x, y + R * 0.12], [x + R, y]], R * 0.12, lid, { tone: 3 })], lid[0]); return; }
  const E = [], N = []; for (let i = 0; i <= L * 2; i++) { const u = i / L - 1; E.push(top(u)); N.unshift(bot(u)); } const ir = R * 0.4, X0 = x + lx * R * 0.3, Y0 = y + ly * H * 0.3; shape(p, [...E, ...N], (X, Y) => { const u = (X - x) / R, d = hypot(X - X0, Y - Y0), a = atan2(Y - Y0, X - X0), sh = (Y - (y - H * (1 - abs(u) ** 2.2))) / R; if (d < ir) { if (d > ir - 1.6) return INK; if (hypot(X - X0 + ir * 0.34, Y - Y0 + ir * 0.38) < ir * 0.2) return WHITE; const s = sin(a * 3 + d / ir * 5 - ph * TAU * 3); if (d < ir * (0.3 + 0.05 * sin(a * 3 - ph * TAU * 3))) return INK; if (d < ir * 0.42) return WHITE; const Q = s > 0 ? PLUM : TEAL; return Q[sh < 0.2 ? 1 : abs(s) > 0.8 ? 4 : d > ir * 0.8 ? 2 : 3]; } if (sh < 0.12) return CREAM[1]; if (sh < 0.24) return CREAM[2]; if (abs(sin(a * 5 + d * 0.06)) < 0.05 && d > ir * 1.5) return PLUM[3]; return abs(u) > 0.84 ? CREAM[2] : CREAM[4]; }, INK);
  sculpt(p, [limb(E.filter((_, i) => i % 2 === 0), (u) => R * (0.05 + 0.11 * sin(PI * u)), lid, { tone: 2 }), limb(N.filter((_, i) => i % 2 === 0), (u) => R * (0.04 + 0.06 * sin(PI * u)), lid, { tone: 2 })], lid[0]); p.glow(X0, Y0, R, TEAL[3], 0.25);
}
/** A door between two places, rx by ry: a frame of broken stone that will not stay together, a mask over it, and inside,
 *  squares going down for ever. s: which way it turns. */
export function maskedGate(p, x, y, k, Q, s, t) {
  if (k < 0.08) return; const rx = 25 * k, ry = 44 * k; p.glow(x, y, 66 * k, Q[2], 0.45); const T = []; for (let i = 0; i < 16; i++) { const a = (i + 0.5) * TAU / 16, h = 1.5 * sin(t * 24 + i * 2) + 1.5, c = cos(a), n = sin(a), r = 1.12 + 0.02 * h, z = (6.6 + 1.6 * (i % 2)) * k, X = x + c * rx * r, Y = y + n * ry * r, ta = atan2(cos(a) * ry, -sin(a) * rx), C = cos(ta), N = sin(ta); T.push(mass([[-1.1, -0.8], [1.1, -0.9], [1, 0.8], [-1, 0.9]].map(([m, q]) => [X + (m * C - q * N) * z, Y + (m * N + q * C) * z]), i % 3 ? DUSK : Q, { tone: 2 + (i % 2), w: 3 * k })); }
  p.each(x - rx * 1.1, y - ry * 1.1, x + rx * 1.1, y + ry * 1.1, (X, Y, sx, sy) => { const u = (X - x) / rx, v = (Y - y) / ry, d = hypot(u, v); if (d > 1.08) return; const a = atan2(v, u), l = Math.log(d + 0.02), q = (floor((a / TAU + 1) * 12 + l * 2 * s) + floor(l * 5 - t * 11 * s + 90)) % 2; p.put(sx, sy, d < 0.14 ? WHITE : d < 0.2 ? Q[4] : q ? Q[d > 0.6 ? 3 : d > 0.34 ? 2 : 1] : Q[0]); }); sculpt(p, T, INK); prism(p, x, y - ry * 1.32, 0.9 * k, t * 4);
}
/** The two colours wound together, going down into the ground in steps: a funnel rx across. */
export function funnel(p, x, y, rx, turn, C0 = PLUM, C1 = TEAL) {
  if (rx < 6) return; const N = 7; for (let j = 0; j < N; j++) { const q = 1 - j * 0.13, R = rx * q, Y = y + j * rx * 0.052, ry = R * K, tn = turn * (1 + j * 0.16); p.each(x - R * 1.06, Y - ry * 1.06, x + R * 1.06, Y + ry * 1.06, (X, Z, sx, sy) => { const u = (X - x) / R, v = (Z - Y) / ry, d = hypot(u, v), a = atan2(v, u), s = sin(2 * a - tn + j * 0.8), e = 1 + 0.05 * s; if (d > e || (j < N - 1 && d < 0.58)) return; const Q = s > 0 ? C0 : C1, z = abs(s); if (d > e - 2 / R) return p.put(sx, sy, v < 0 ? Q[1] : Q[4]); if (z < 0.14) return p.put(sx, sy, INK); if (j === N - 1 && d < 0.7) return p.put(sx, sy, INK); const f = (z > 0.8 ? 3 : z > 0.45 ? 2 : 1) - (v < -0.2 && j > 1 ? 1 : 0) - (j > 4 ? 1 : 0); p.put(sx, sy, Q[max(0, f)]); }); }
}
/** A small world as it ought to be, for wringing: the colour at (u, v), -1..1, v down. */
export function littleWorld(u, v) {
  const hill = -0.02 - 0.24 * max(0, 1 - abs(u + 0.42) * 2.4) - 0.34 * max(0, 1 - abs(u - 0.34) * 2), far = 0.16 + 0.05 * sin(u * 7); if (hypot(u + 0.46, v + 0.56) < 0.15) return CREAM[4]; if (hypot(u + 0.46, v + 0.56) < 0.2) return GOLD[3]; if (v < hill) return v < -0.62 ? TEAL[1] : v < -0.3 ? TEAL[2] : rand(floor(u * 9), floor(v * 16), 2) > 0.86 ? CREAM[4] : TEAL[3]; if (v < far) return v < hill + 0.09 ? CREAM[4] : u * 2.2 % 1 > 0.5 ? PLUM[1] : PLUM[2];
  const tr = (m, n, r) => { const d = hypot(u - m, (v - n) * 1.1); return d < r ? (u - m + v - n < 0 ? PLUM[4] : PLUM[3]) : abs(u - m) < 0.03 && v > n && v < n + r * 2 ? INK : 0; }; const T = tr(-0.62, 0.3, 0.14) || tr(0.62, 0.36, 0.17) || tr(0.12, 0.26, 0.1); if (T) return T; if (abs(u - 0.18 * sin(v * 6)) < 0.03 + 0.12 * (v - far)) return GOLD[3]; return (floor(u * 6 + 30) + floor(v * 10)) % 2 ? DUSK[3] : DUSK[2];
}
