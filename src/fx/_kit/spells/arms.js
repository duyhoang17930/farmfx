// Weapons as parts for sculpt(): each is laid along a (0 is up) with the hand that holds it at (x, y).
import { limb, mass, orb, placer } from "./sculpt.js";
import { cos, floor, max, min, PI, ramp, sin, soft } from "./kit.js";

export const STEEL = ramp(["#2c3450", "#5c6f94", "#9cb4cc", "#d8e8f0", "#ffffff"]), BRONZE = ramp(["#4a2430", "#8c4c34", "#d08c40", "#ffd070", "#fff8d8"]), HAFT = ramp(["#2e1f26", "#5a3a30", "#86583c", "#b48350", "#e0b878"]), CLOTH = ramp(["#4a1428", "#902438", "#d8443c", "#ff8450", "#ffd898"]);
const both = [-1, 1], one = (c) => [c, c, c, c, c], wrap = (s) => (t, d) => (floor(d / (2.4 * s)) % 2 ? t : max(0, t - 1));

/** A broad sword, 70 px from guard to point: a fuller, swept guard, a stone in the pommel. */
export function sword(x, y, s, a, C = STEEL, G = BRONZE, J = CLOTH) {
  const at = placer(x, y, s, a), M = at.all; return [limb(M([[0, 15], [0, -1]]), 2 * s, HAFT, { tone: 2, tex: wrap(s) }), orb(...at(0, 17), 3.4 * s, 3.4 * s, G, { tone: 3 }), orb(...at(0, 17), 1.6 * s, 1.6 * s, J, { tone: 3, edge: 0 }),
    mass(M([[-5, -2], [-4.6, -30], [-5.6, -52], [0, -70], [5.6, -52], [4.6, -30], [5, -2]]), C, { tone: 3, w: 3.4 * s, tex: (t, X, Y) => { const m = ((X - x) * cos(a) + (Y - y) * sin(a)) / s, n = ((X - x) * -sin(a) + (Y - y) * cos(a)) / s; return n > -46 && Math.abs(m) < 1.1 ? 1 : m > 0 ? max(0, t - 1) : min(4, t + 1); } }),
    limb(soft(M([[-14, -7], [-7, -1], [0, -3], [7, -1], [14, -7]]), 1, false), 2.6 * s, G, { tone: 2 }), orb(...at(0, -2), 3 * s, 3 * s, J, { tone: 3 })];
}
/** A spear, 116 px, held at its middle: a leaf blade, a collar with a red tail that streams (0..1 how hard). */
export function spear(x, y, s, a, C = STEEL, stream = 1) {
  const at = placer(x, y, s, a), M = at.all; return [limb(M([[0, 56], [0, -40]]), 2 * s, HAFT, { tone: 2, tex: (t, d) => (floor(d / (11 * s)) % 3 ? t : BRONZE[t]) }), ...both.map((e) => limb(soft(M([[0, -38], [e * 7, -32 + 8 * stream], [e * 5, -16 + 12 * stream]]), 2, false), (u) => (3 * (1 - u) + 0.6) * s, CLOTH, { tone: 2 + (e > 0 ? 1 : 0) })),
    mass(soft(M([[-3, -40], [-8, -50], [-3.4, -62], [0, -76], [3.4, -62], [8, -50], [3, -40]]), 1), C, { tone: 3, w: 3.6 * s, tex: (t, X, Y) => { const m = (X - x) * cos(a) + (Y - y) * sin(a); return Math.abs(m) < s ? 4 : m > 0 ? max(0, t - 1) : t; } }), limb(M([[-4, -40], [4, -40]]), 2.6 * s, BRONZE, { tone: 3 })];
}
/** A great axe, 80 px, held low on the haft: one deep bearded blade on side e, a spike behind. */
export function axe(x, y, s, a, C = STEEL, e = 1) {
  const at = placer(x, y, s, a), M = (L) => at.all(L.map(([m, n]) => [m * e, n])); return [limb(M([[0, 20], [0, -58]]), 2.4 * s, HAFT, { tone: 2, tex: (t, d) => (d < 30 * s && floor(d / (3 * s)) % 2 ? max(0, t - 1) : t) }), orb(...at(0, 21), 3 * s, 3 * s, BRONZE, { tone: 2 }),
    mass(M([[-3, -52], [-19, -47], [-3, -41]]), C, { tone: 2, w: 2 * s }), mass(soft(M([[2, -53], [10, -56], [22, -68], [32, -50], [30, -30], [20, -20], [16, -34], [8, -40], [2, -40]]), 1), C, { tone: 2, w: 5 * s }), limb(soft(M([[22, -68], [31, -52], [30, -34], [20, -20]]), 2, false), 1.6 * s, C, { tone: 4, edge: 0 }),
    limb(soft(M([[8, -47], [16, -50], [20, -44], [15, -41]]), 1, false), s, BRONZE, { tone: 3, edge: 0 }), limb(M([[0, -56], [0, -37]]), 4.2 * s, BRONZE, { tone: 2, tex: (t, d) => (floor(d / (5 * s)) % 2 ? t : min(4, t + 1)) })];
}
/** A war bow 92 px tall, grip at (x, y), aimed along a (0 is up); pull 0..1 draws it. Returns its parts; nock gives where
 *  the string is held. */
export function bow(x, y, s, a, pull, C = HAFT) {
  const at = placer(x, y, s, a), M = at.all, w = 44 - 7 * pull, b = 13 + 9 * pull, N = [0, 13 + 27 * pull], T = [];
  T.push(limb(M([[-w - 1, b + 4], N, [w + 1, b + 4]]), 0.8 * s, STEEL, { tone: 4 })); for (const e of both) T.push(limb(soft(M([[0, 0], [e * 17, -5], [e * 34, 1 + 3 * pull], [e * w, b], [e * (w + 5), b - 2]]), 2, false), (u) => (4.2 - 2.4 * u) * s, C, { tone: 3, tex: (t, d) => (d > 12 * s && floor(d / (4 * s)) % 5 === 0 ? BRONZE[3] : t) }));
  T.push(limb(M([[-7, -1], [7, -1]]), 4 * s, CLOTH, { tone: 2, tex: wrap(s) })); return { parts: T, nock: at(...N) };
}
/** An arrow, its point at (x, y), flying along a (0 is up), 52 px. */
export function shaftOf(x, y, s, a, F = CLOTH) {
  const at = placer(x, y, s, a), M = at.all; return [limb(M([[0, 50], [0, 6]]), 1.1 * s, HAFT, { tone: 3 }), ...both.map((e) => mass(M([[0, 36], [e * 5, 42], [e * 5, 54], [0, 49]]), F, { tone: e < 0 ? 3 : 2, w: 1.4 * s })), mass(M([[0, 0], [4.4, 12], [0, 9], [-4.4, 12]]), STEEL, { tone: 3, w: 1.8 * s })];
}
/** A throwing star of n hooked blades, r px, turned by a. */
export function star4(x, y, r, a, C = STEEL, n = 4) {
  const T = []; for (let i = 0; i < n; i++) { const b = a + i * 2 * PI / n, c = (d, q) => [x + cos(b + d) * r * q, y + sin(b + d) * r * q]; T.push(mass(soft([c(-0.5, 0.3), c(-0.16, 0.66), c(0.14, 1), c(0.3, 0.62), c(0.62, 0.3), c(0, 0.1)], 0), C, { tone: 2 + (i % 2), w: r * 0.16 })); }
  return [...T, orb(x, y, r * 0.3, r * 0.3, BRONZE, { tone: 2 }), orb(x, y, r * 0.13, r * 0.13, one(C[0]), { edge: 0 })];
}
/** The fangs of something huge, shutting on (x, y): two gums with a row of teeth each. shut 0..1; w px across. */
export function maw(x, y, w, shut, C, G) {
  const T = [], n = 7; for (const e of both) { const g = y + e * w * (0.66 - 0.42 * shut), arc = (u) => [x + (u - 0.5) * w, g + e * w * 0.12 * (1 - 4 * (u - 0.5) ** 2)]; T.push(limb(Array.from({ length: 11 }, (_, i) => arc(i / 10)), (u) => w * (0.05 + 0.07 * sin(PI * u)), G, { tone: e < 0 ? 2 : 1 })); for (let i = 0; i < n; i++) { const u = (i + 0.5 + (e > 0 ? 0.32 : 0)) / (n + 0.3), [X, Y] = arc(u), big = i === 1 || i === n - 2 ? 1.5 : 1, l = w * 0.27 * big * (0.7 + 0.5 * sin(PI * u)), k = w * 0.066 * (big > 1 ? 1.2 : 1); T.push(mass(soft([[X - k, Y], [X + k, Y], [X + k * 0.5, Y - e * l * 0.6], [X + (0.5 - u) * w * 0.06, Y - e * l]], 0), C, { tone: 3, w: k * 1.2 })); } }
  return T;
}
