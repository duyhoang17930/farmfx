// Who lives in the water, for the water spells: the sea maiden with her shell crown, the old turtle, koi seen from above,
// dolphins, the arms of the kraken, and a loong whose whole body is a river.
import { abs, cos, floor, lerp, max, min, PI, ramp, sin, soft, TAU, WHITE } from "./kit.js";
import { flat, limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { loongBody, loongHead } from "./dragons.js";
import { muse } from "./music.js";

const both = [-1, 1], one = (c) => [c, c, c, c, c], taper = (P, r0, r1, C, o, n = 1) => limb(n ? soft(P, n, false) : P, (u) => max(0.4, lerp(r0, r1, u)), C, o);
export const BRINE = ramp(["#14305c", "#1f64a0", "#38a0d0", "#8ce0e8", "#f4fffa"]), PEARL = ramp(["#6c5c84", "#b89cb8", "#ecd4dc", "#fff4f0", "#ffffff"]), CORAL = ramp(["#6c2040", "#c04058", "#f47c70", "#ffbc98", "#fff0d8"]), JADE = ramp(["#143c40", "#20705c", "#40a878", "#98dc90", "#f0ffd0"]), SQUID = ramp(["#2c1440", "#64286c", "#a84888", "#e88ca4", "#ffdcd0"]);

/** The sea maiden, head at (x, y), 75 px: the muse in a gown of waves, a crown of coral and one shell, pearls. */
export function maiden(p, x, y, s, o = {}) {
  if (s < 0.15) return; const a = o.lean ?? 0, at = placer(x, y, s, a), M = at.all, T = []; for (const e of both) for (const [m, n, g] of [[5, 11, 0.8], [3.4, 15, 0.36]]) T.push(taper(M([[e * m, -6], [e * (m + g * 6), -6 - n * 0.6], [e * (m + g * 7), -6 - n]]), 1.5 * s, 0.7 * s, CORAL, { tone: 2 }), taper(M([[e * (m + g * 5), -5 - n * 0.55], [e * (m + g * 11), -8 - n * 0.62]]), 1.1 * s, 0.6 * s, CORAL, { tone: 3 }));
  sculpt(p, T, CORAL[0]); muse(p, x, y, s, { D: BRINE, H: JADE, V: PEARL, ...o }); const F = []; for (const g of [-0.9, -0.45, 0, 0.45, 0.9]) F.push(taper(M([[0, -5.4], [sin(g) * 9, -5.4 - cos(g) * 9]]), 0.9 * s, 2 * s, PEARL, { tone: g ? 2 : 3 }, 0)); F.push(orb(...at(0, -6), 1.7 * s, 1.5 * s, CORAL, { tone: 3 })); sculpt(p, F, PEARL[0]);
}

/** The old turtle from the front, standing over somebody: shell 72 px across round (x, y - 26 s). part "shell" or "front". */
export function turtle(p, x, y, s, C, ph, part) {
  const at = placer(x, y, s), M = at.all, T = [], w = sin(ph * TAU); if (part === "shell") {
    for (const e of both) T.push(taper(M([[e * 24, -20], [e * 42, -26 - 5 * w], [e * 56, -14 - 9 * w]]), 9 * s, 2.4 * s, C, { tone: 2, tex: (t, d, l) => (sin(d / s * 0.9) * cos(l * 5) > 0.55 ? min(4, t + 1) : t) }), taper(M([[e * 20, -4], [e * 32, 2 + 2 * w], [e * 37, 5 + 2 * w]]), 7 * s, 3 * s, C, { tone: 1 }));
    const L = Array.from({ length: 28 }, (_, i) => { const a = i * TAU / 28; return [cos(a) * 37, -28 + sin(a) * 33]; }); T.push(mass(M(L), BRINE, { tone: 2, w: 9 * s, tex: (t, X, Y) => { const m = (X - x) / s, n = (Y - y) / s + 28, d = Math.hypot(m / 37, n / 33), g = Math.atan2(n, m); if (d > 0.86) return floor(g * 14 / TAU + 14) % 2 ? 3 : 2; if (d > 0.82) return 0; let best = 1e9, second = 1e9; for (const [r, k, o] of [[0, 1, 0], [18, 6, 0.5]]) for (let i = 0; i < k; i++) { const q = Math.hypot(m - cos((i + o) * TAU / 6) * r * 1.05, n - sin((i + o) * TAU / 6) * r); if (q < best) { second = best; best = q; } else if (q < second) second = q; } return second - best < 1.8 ? 0 : best < 3.4 ? min(4, t + 1) : t; } })); sculpt(p, T, C[0]); return; }
  const h = 1.6 * sin(ph * TAU + 1); T.push(taper(M([[0, -58], [0, -66 + h]]), 8 * s, 7 * s, C, { tone: 2 }), mass(soft(M([[-10, -70 + h], [-8, -80 + h], [0, -84 + h], [8, -80 + h], [10, -70 + h], [6, -61 + h], [0, -58 + h], [-6, -61 + h]]), 1), C, { tone: 2, w: 6 * s, tex: (t, X, Y) => ((Y - y) / s < -75 + h && sin((X - x) / s * 1.3) * sin((Y - y) / s * 1.4) > 0.5 ? min(4, t + 1) : t) }));
  for (const e of both) T.push(limb(M([[e * 1, -66 + h], [e * 5, -64.6 + h], [e * 8.4, -66.6 + h]]), 0.5 * s, one(C[0]), { edge: 0 }), orb(...at(e * 5.4, -72 + h), 2.5 * s, 2.7 * s, one(C[0]), { edge: 0 }), orb(...at(e * 5, -72.6 + h), 1.1 * s, 1.2 * s, one(WHITE), { edge: 0 }), limb(M([[e * 2.6, -75.4 + h], [e * 8.4, -74.4 + h]]), 1 * s, C, { tone: 3 }), taper(M([[e * 6, -60 + h], [e * 8, -52 + h], [e * 5 + 2 * w, -45 + h]]), 1.5 * s, 0.4 * s, PEARL, { tone: 3 }), orb(...at(e * 1.6, -68.6 + h), 0.6 * s, 0.5 * s, one(C[0]), { edge: 0 })); sculpt(p, T, C[0]);
}

/** A koi from above, nose at (x, y), heading a, 46 px long at s = 1; squash flattens it onto the ground plane. */
export function koi(p, x, y, s, a, C, D, ph, squash = 0.62) {
  if (s < 0.1) return; const ca = cos(a), sa = sin(a), wav = (m) => (m < -4 ? 5 * ((-m - 4) / 42) ** 1.3 * sin(ph * TAU + m * 0.12) : 0), at = (m, n) => { const N = n + wav(m); return [x + (m * ca - N * sa) * s, y + (m * sa + N * ca) * s * squash]; }, M = (L) => L.map(([m, n]) => at(m, n)), T = [], fin = sin(ph * TAU) * 2;
  for (const e of both) T.push(mass(soft(M([[-11, e * 5], [-16, e * (15 + fin)], [-24, e * (17 + fin)], [-19, e * 5]]), 1), D, { tone: 3, w: 2 * s, tex: (t, X, Y) => (floor(X + Y) % 3 ? t : max(1, t - 1)) }), mass(soft(M([[-37, e * 1], [-46, e * 6], [-56, e * 9], [-50, e * 1]]), 1), D, { tone: 3, w: 2 * s }));
  T.push(limb(Array.from({ length: 12 }, (_, i) => at(-2 - i * 3.5, 0)), (u) => max(0.6, 7.4 * sin(PI * min(1, 0.3 + u * 0.72)) ** 0.75 * s), C, { tone: 3, tex: (t, d, l) => { const q = d / s, blot = sin(q * 0.42 + 1) + 0.6 * sin(l * 3 + q * 0.2); return blot > 0.55 ? D[max(1, t - 1)] : t; } }), limb(M([[-12, 0], [-28, 0]]), (u) => 1.4 * sin(PI * u) * s + 0.3, D, { tone: 3 })); for (const e of both) T.push(orb(...at(-4.4, e * 4), 1 * s, 0.9 * s, one(C[0]), { edge: 0 }), taper(M([[-1, e * 2], [3, e * 5]]), 0.7 * s, 0.4 * s, C, { tone: 4 }, 0)); sculpt(p, T, D[0]);
}

/** A dolphin side on, its middle at (x, y), heading a (0 is right, f -1 mirrors), 62 px long at s = 1. */
export function dolphin(p, x, y, s, f, a, C, ph = 0) {
  if (s < 0.1) return; const q = placer(0, 0, s, a), at = (m, n) => { const [u, v] = q(m, n); return [x + u * f, y + v]; }, M = (L) => L.map(([m, n]) => at(m, n)), b = 3 * sin(ph * TAU), T = [];
  T.push(mass(soft(M([[-25, 7 + b], [-36, 2 + b * 2], [-42, 3 + b * 2], [-36, 9 + b * 2], [-40, 17 + b * 2], [-32, 14 + b * 2]]), 1), C, { tone: 2, w: 2 * s }), mass(soft(M([[-6, -8], [-10, -21], [-3, -18], [6, -8]]), 1), C, { tone: 2, w: 2 * s }));
  T.push(limb(soft(M([[19, 1], [8, -1.4], [-6, -0.4], [-18, 4 + b * 0.4], [-30, 9 + b]]), 2, false), (u) => max(0.8, (9.4 * sin(PI * min(1, 0.36 + u * 0.62)) ** 0.8 + 0.6) * s), C, { tone: 2, tex: (t, d, l) => (l < -0.42 ? 4 : l < -0.28 ? 3 : t) }), taper(M([[22, 1.6], [28, 4], [34, 5]]), 3.4 * s, 1.5 * s, C, { tone: 2 }), limb(M([[24, 5], [31, 5.6]]), 0.45 * s, one(C[0]), { edge: 0 }), orb(...at(19.4, -0.6), 1.3 * s, 1.4 * s, one(C[0]), { edge: 0 }), orb(...at(19.9, -1.2), 0.5 * s, 0.6 * s, one(WHITE), { edge: 0 }), mass(soft(M([[9, 6], [2, 18], [-4, 19], [0, 7]]), 1), C, { tone: 1, w: 2 * s })); sculpt(p, T, C[0]);
}

/** An arm of the kraken: foot at (x, y), h px up, leaning e, curled 0..1 at its tip; suckers on the inner side. */
export function tentacle(p, x, y, h, e, curl, ph, C = SQUID, r = 9, clip = 1e9) {
  if (h < 5) return; const P = [[x, y]], N = 18; let a = -PI / 2 - e * 0.3; for (let i = 1; i <= N; i++) { const u = i / N; a += e * (0.043 + 0.13 * sin(ph * TAU - u * 4) + curl * 0.6 * u ** 2.4); const [X, Y] = P[i - 1], l = h * 1.25 / N * (1 - 0.35 * u); P.push([X + cos(a) * l, Y + sin(a) * l]); }
  const R = (u) => max(0.8, r * (1 - u) ** 0.75 + 0.6), T = [limb(P, R, C, { tone: 2, tex: (t, d, l) => (sin(d * 0.5) * cos(l * 6) > 0.7 ? max(0, t - 1) : t) })]; for (let i = 1; i < N - 2; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, q = R(i / N); T.push(orb(ax - (by - ay) / l * e * q * 0.62, ay + (bx - ax) / l * e * q * 0.62, max(0.8, q * 0.3), max(0.8, q * 0.3), C, { tone: 4 })); } sculpt(p, T, C[0], { clip }); return P[N];
}

/** A loong of running water along pts (tail first), its head at the last one. show 0..1: how much of it has come. */
export function river(p, pts, r, C, ph, { show = 1, bite = 0.6, s = r / 9, legs = [0.35, 0.7] } = {}) {
  const n = floor((pts.length - 1) * show); if (n < 2) return; const L = pts.slice(0, n + 1), [x, y] = L[n], [u, v] = L[max(0, n - 2)], f = x >= u ? 1 : -1, a = max(-1.35, min(1.35, Math.atan2(y - v, abs(x - u)))), R = (q) => max(1, r * min(1, q * 4.5 + 0.12)); loongBody(p, L, 0, 1, R, C, ph, { plate: PEARL, mane: [C[1], C[2], C[3], C[4], C[4]], legs }); loongHead(p, x, y, s * 1.25, f, C, ph, { bite, a });
}
