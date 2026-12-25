// Who lives in the wood, for the plant spells: the ent, the dryad with flowers in her hair, the great rose, the briar, the
// face in the knot of the roots, big leaves on a stalk.
import { abs, cloud, cos, floor, hypot, lerp, max, min, PI, ramp, rand, sin, soft, TAU, WHITE } from "./kit.js";
import { limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { GOLD, LEAF, PINK, WOOD } from "./figures.js";
import { muse } from "./music.js";

const both = [-1, 1], one = (c) => [c, c, c, c, c], taper = (P, r0, r1, C, o, n = 1) => limb(n ? soft(P, n, false) : P, (u) => max(0.4, lerp(r0, r1, u)), C, o);
export const MOSS = ramp(["#173828", "#22603c", "#3c9048", "#7cc458", "#d8f08c"]), OLDWOOD = ramp(["#2e1f26", "#54382e", "#7c5438", "#a8804c", "#dcc07c"]), ROSE = ramp(["#4c1030", "#98203c", "#dc3c50", "#ff8488", "#ffdcd0"]), ACID = ramp(["#2c5c20", "#6cb030", "#c0f050", "#f0ffa0", "#ffffff"]);
/** Bark as a texture: long wandering cracks, a mossy lit side. s: the figure's scale. */
export const bark = (s, moss = true) => (t, d, l) => { const q = sin(l * 7 + 1.7 * sin(d / s * 0.2)); return q > 0.8 ? max(0, t - 1) : moss && l > 0.5 && sin(d / s * 0.33) > 0.5 ? MOSS[3] : t; };
const rind = (x, y, s) => (t, X, Y) => { const m = (X - x) / s, n = (Y - y) / s, q = sin(m * 0.62 + 1.8 * sin(n * 0.13 + 1)); return q > 0.84 ? max(0, t - 1) : q < -0.95 ? min(4, t + 1) : t; };

/** The dryad, head at (x, y), 75 px: the muse in leaves, antlers of twig, a wreath of flowers. */
export function dryad(p, x, y, s, o = {}) {
  if (s < 0.15) return; const at = placer(x, y, s, o.lean ?? 0), M = at.all, T = []; for (const e of both) T.push(taper(M([[e * 4, -6], [e * 9, -15], [e * 8, -26]]), 1.5 * s, 0.6 * s, WOOD, { tone: 3 }), taper(M([[e * 8, -13], [e * 15, -19], [e * 17, -26]]), 1.2 * s, 0.5 * s, WOOD, { tone: 3 }), mass(soft(M([[e * 8, -24], [e * 5, -30], [e * 8, -35], [e * 11, -30]]), 1), LEAF, { tone: 3, w: 2 * s }), mass(soft(M([[e * 16, -24], [e * 16, -31], [e * 21, -34], [e * 20, -27]]), 1), LEAF, { tone: 2, w: 2 * s })); sculpt(p, T, WOOD[0]);
  muse(p, x, y, s, { D: LEAF, H: ramp(["#5a2024", "#a04028", "#dc7434", "#ffb45c", "#fff0b8"]), V: PINK, ...o }); const F = []; for (const [i, [m, n]] of [[-5.6, -4.4], [-3.2, -7], [0, -8.2], [3.2, -7], [5.6, -4.4]].entries()) { const C = i % 2 ? GOLD : PINK, [X, Y] = at(m, n); for (let j = 0; j < 5; j++) F.push(orb(X + cos(j * TAU / 5) * 1.7 * s, Y + sin(j * TAU / 5) * 1.7 * s, 1.3 * s, 1.3 * s, C, { tone: 3 })); F.push(orb(X, Y, 1 * s, 1 * s, i % 2 ? WOOD : GOLD, { tone: 3 })); } sculpt(p, F, PINK[0]);
}

/** The ent from the front, down to his roots at y; 104 px across at s = 1, 130 tall. fists in his own px; open 0..1 his mouth. */
export function ent(p, x, y, s, { hands = [[-46, -14], [46, -14]], ph = 0, open = 0, C = OLDWOOD, crown = LEAF, clip = 1e9, eye = ACID, grip = 1 } = {}) {
  if (s < 0.1) return; const at = placer(x, y, s), M = at.all, T = [], tx = rind(x, y, s), B = bark(s), j = open * 7, w = (o) => sin(ph * TAU + o);
  if (at(0, -112)[1] < clip) cloud(p, [[-34, -96, 15], [34, -98, 15], [-20, -110, 17], [20, -112, 17], [0, -118, 18], [-44, -84, 10], [44, -86, 10]].map(([m, n, r], i) => [...at(m + 1.2 * w(i), n), r * s]), crown);
  for (const e of both) { T.push(taper(M([[e * 14, -84], [e * 26, -98], [e * 30, -116], [e * 40, -126]]), 6 * s, 1.4 * s, C, { tone: 2, tex: B }), taper(M([[e * 26, -98], [e * 41, -102], [e * 50, -112]]), 3.6 * s, 1 * s, C, { tone: 2 })); for (const [m, n] of [[30, 3], [20, 7], [40, -2]]) T.push(taper(M([[e * 12, -16], [e * m * 0.7, -6], [e * m, n]]), 9 * s, 1.6 * s, C, { tone: 1, tex: B })); }
  T.push(mass(soft(M([[-17, -96], [0, -101], [17, -96], [22, -78], [25, -56], [21, -34], [23, -10], [10, 2], [-10, 2], [-23, -10], [-21, -34], [-25, -56], [-22, -78]]), 1), C, { tone: 2, w: 11 * s, tex: tx }));
  // the face: hollow eyes under a brow like a branch, a long nose, a beard of moss
  T.push(mass(soft(M([[-10, -56], [0, -58], [10, -56], [9, -50 + j], [0, -46 + j * 1.3], [-9, -50 + j]]), 1), one(C[0]), { w: 0 })); if (open > 0.2) { T.push(mass(soft(M([[-6, -51 + j * 0.6], [6, -51 + j * 0.6], [4, -48 + j], [-4, -48 + j]]), 1), eye, { tone: 1, w: 0 })); for (const m of [-6, -1.5, 4]) T.push(mass(M([[m - 1.5, -57], [m + 1.5, -57], [m, -53]]), C, { tone: 4, w: 0 })); }
  for (const [m, l] of [[-12, 20], [12, 21], [-8, 30], [8, 28], [-4, 25], [4, 32], [0, 38]]) T.push(taper(M([[m, -47 + j - abs(m) * 0.7], [m * 1.05 + 0.8 * w(m), -44 + l * 0.5 + j], [m * 0.9 + 1.6 * w(m), -44 + l + j]]), 3.6 * s, 0.6 * s, MOSS, { tone: abs(m) > 9 ? 1 : 2 + (m % 8 === 0 ? 1 : 0) })); for (const e of both) T.push(taper(M([[e * 1, -58], [e * 8, -59], [e * 15, -51 + j * 0.4]]), 3 * s, 1.2 * s, MOSS, { tone: 3 }), mass(soft(M([[e * 4, -74], [e * 15, -78], [e * 16, -69], [e * 8, -66]]), 1), one(C[0]), { w: 0 }), orb(...at(e * 10, -71.4), 3.2 * s, 2.5 * s, eye, { tone: 2, edge: 0 }), orb(...at(e * 10, -71.6), 1.3 * s, 1.3 * s, one(WHITE), { edge: 0 }), taper(M([[e * 1, -73], [e * 9, -79], [e * 21, -84]]), 4 * s, 2 * s, C, { tone: 3 }), mass(soft(M([[e * 17, -83], [e * 21, -91], [e * 28, -90], [e * 23, -83]]), 1), LEAF, { tone: 3, w: 2 * s })); T.push(mass(soft(M([[-2.6, -77], [2.6, -77], [5, -61], [0, -58], [-5, -61]]), 1), C, { tone: 3, w: 3 * s }));
  sculpt(p, T, C[0], { clip }); for (const e of both) if (at(0, -71)[1] < clip) p.glow(...at(e * 10, -71), 11 * s, eye[2], 0.7);
  for (const e of both) { const [m, n] = hands[e < 0 ? 0 : 1], A = [e * 21, -62], d = hypot(m - A[0], n - A[1]), b = [(A[0] + m) / 2 + e * max(3, 24 - d * 0.2), (A[1] + n) / 2 + max(-4, 10 - d * 0.14)], Q = [taper(M([[e * 17, -66], A, b]), 9 * s, 7 * s, C, { tone: 2, tex: B }), taper(M([b, [m, n]]), 7.4 * s, 6 * s, C, { tone: 2, tex: B }, 0), mass(soft(M([[b[0], b[1] - 5], [b[0] + e * 9, b[1] - 13], [b[0] + e * 12, b[1] - 4], [b[0] + e * 4, b[1] + 2]]), 1), LEAF, { tone: 3, w: 2 * s }), orb(...at(m, n), 9.4 * s, 8.6 * s, C, { tone: 2 })];
    for (const i of [-1.5, -0.5, 0.5, 1.5]) { const X = m + i * 5; Q.push(grip > 0.5 ? taper(M([[X, n - 3], [X * 1, n + 5], [X - i, n + 9]]), 3.2 * s, 2.6 * s, C, { tone: 3 }) : taper(M([[X, n + 2], [X + i * 2.4, n + 11], [X + i * 1.4, n + 19]]), 3 * s, 0.8 * s, C, { tone: 3 })); } sculpt(p, Q, C[0], { clip }); }
}

/** A great rose seen half from above, 40 px across at s = 1; open 0..1. */
export function rose(p, x, y, s, open, C = ROSE, ph = 0) {
  if (s < 0.12) return; const T = [], k = 0.35 + 0.65 * open; for (let i = 0; i < 5; i++) { const a = PI * 0.1 + i * PI * 0.2, at = placer(x, y, s, a - PI / 2 + PI); T.push(mass(soft(at.all([[0, -4], [6, 14], [0, 27], [-6, 14]]), 1), LEAF, { tone: 1 + (i % 2), w: 3 * s })); }
  for (const [n, R, r, o, tone] of [[7, 15, 9.4, 0, 1], [6, 10.4, 8.6, 0.4, 2], [5, 6.4, 7, 0.9, 2], [4, 3, 5, 0.2, 3]]) for (let i = 0; i < n; i++) { const a = -PI / 2 + (i % 2 ? 1 : -1) * ceilHalf(i) * TAU / n + o + ph, d = R * k * s, X = x + cos(a) * d, Y = y + sin(a) * d * 0.72 - (1 - k) * 6 * s; T.push(orb(X, Y, r * s * (0.7 + 0.3 * k), r * 0.86 * s * (0.7 + 0.3 * k), C, { tone, tex: (t, u, v) => { const q = u * cos(a) + v * sin(a); return q > 0.62 ? min(4, t + 1) : q < -0.3 ? max(0, t - 1) : t; } })); }
  T.push(orb(x, y - (1 - k) * 6 * s, 3.4 * s, 2.8 * s, C, { tone: 1 }), limb([[x - 2 * s, y - 0.6 * s], [x + 0.6 * s, y - 1.8 * s], [x + 2 * s, y + 0.6 * s], [x - 0.6 * s, y + 1.2 * s]], 0.7 * s, C, { tone: 3, edge: 0 })); sculpt(p, T, C[0]);
}
const ceilHalf = (i) => floor((i + 1) / 2);

/** A thick thorned stem along f(u) for u 0..k, r px at the foot; leaves along it. n: how finely it is drawn. */
export function briar(p, f, k, r, C = LEAF, { thorn = 9, leaves = 0, n = 14, tip = 0.25, D = C } = {}) {
  if (k < 0.04) return; const P = Array.from({ length: n + 1 }, (_, i) => f(k * i / n)), R = (u) => r * lerp(1, tip, u) * min(1, 0.4 + k), T = [], nr = (i) => { const a = P[max(0, i - 1)], b = P[min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  for (let i = 0; i < thorn * k; i++) { const v = (i + 0.7) / thorn / k; if (v > 0.95) break; const j = floor(v * n), q = v * n - j, x = lerp(P[j][0], P[min(n, j + 1)][0], q), y = lerp(P[j][1], P[min(n, j + 1)][1], q), [a, b] = nr(j), e = i % 2 ? 1 : -1, w = R(v), h = r * 1.1 + 1.4; T.push(mass([[x + e * a * w * 0.5 + b * 2, y + e * b * w * 0.5 - a * 2], [x + e * a * (w + h) - b * 2, y + e * b * (w + h) + a * 2], [x + e * a * w * 0.5 - b * 2, y + e * b * w * 0.5 + a * 2]], C, { tone: 3, w: 1 })); }
  T.push(limb(P, R, C, { tone: 2, tex: (t, d, l) => (sin(l * 5 + d * 0.3) > 0.93 ? max(0, t - 1) : t) })); for (let i = 0; i < leaves * k; i++) { const v = (i + 0.5) / leaves / k; if (v > 0.97) break; const j = floor(v * n), [x, y] = P[j], [a, b] = nr(j), e = i % 2 ? 1 : -1, g = min(1, (1 - v) * 8 * k), an = Math.atan2(e * b, e * a) - e * 0.4, l = (r * 2 + 7) * g, c = (d, q) => [x + cos(an) * d - sin(an) * q, y + sin(an) * d + cos(an) * q]; T.push(mass(soft([c(1, 0), c(l * 0.4, -l * 0.32), c(l, 0), c(l * 0.4, l * 0.32)], 1), D, { tone: e > 0 ? 3 : 2, w: 2.4 }), limb([c(3, 0), c(l * 0.8, 0)], 0.5, D, { tone: 1, edge: 0 })); } sculpt(p, T, C[0]); return P[n];
}

/** The face in the knot: a wooden mask, 40 px tall, middle at (x, y); lit 0..1 opens and lights its eyes. */
export function knot(p, x, y, s, C, lit, ph) {
  if (s < 0.12) return; const at = placer(x, y, s), M = at.all, T = []; for (let i = 0; i < 9; i++) { const a = PI + (i + 0.5) * PI / 9, l = 22 + 7 * (i % 2) + sin(ph * TAU + i); T.push(taper(M([[cos(a) * 9, sin(a) * 11 - 3], [cos(a + 0.2) * l * 0.7, sin(a + 0.2) * l * 0.75 - 3], [cos(a - 0.05) * l, sin(a - 0.05) * l - 3]]), 3.4 * s, 0.7 * s, C, { tone: 1 + (i % 2) })); }
  T.push(mass(soft(M([[-13, -14], [0, -19], [13, -14], [15, -2], [9, 13], [0, 21], [-9, 13], [-15, -2]]), 1), C, { tone: 2, w: 7 * s, tex: rind(x, y, s) })); for (const e of both) T.push(mass(soft(M([[e * 2.6, -1], [e * 11, -6], [e * 11, 0], [e * 6, 2.6]]), 1), one(C[0]), { w: 0 }), taper(M([[e * 1.4, -4], [e * 7, -8.6], [e * 13, -11]]), 2.4 * s, 1.4 * s, C, { tone: 3 })); if (lit > 0.1) for (const e of both) T.push(mass(soft(M([[e * 4, -0.6], [e * 10, -1.6 - 2.6 * lit], [e * 9.6, 0], [e * 6, 1.4]]), 1), ACID, { tone: 2, w: 0, edge: 0 }));
  T.push(mass(M([[-2, -5], [2, -5], [3.4, 6], [0, 7.6], [-3.4, 6]]), C, { tone: 3, w: 2 * s }), mass(soft(M([[-7, 10], [0, 9], [7, 10], [3, 14 + 3 * lit], [-3, 14 + 3 * lit]]), 1), one(C[0]), { w: 0 })); for (const m of [-4, 0, 4]) T.push(mass(M([[m - 1.3, 9.4], [m + 1.3, 9.4], [m, 13]]), C, { tone: 4, w: 0 })); sculpt(p, T, C[0]); if (lit > 0.1) for (const e of both) p.glow(...at(e * 7.4, -1.4), 9 * s, ACID[2], 0.7 * lit);
}
