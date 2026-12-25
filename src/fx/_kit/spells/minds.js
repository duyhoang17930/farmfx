// What the mind makes: the smile that waits in the dark, the mask of rage, the lion of courage, the tall ones who lurk, the
// moth of dreams, for the psychic spells.
import { cos, INK, lerp, max, PI, ramp, sin, soft, TAU, WHITE } from "./kit.js";
import { flat, limb, mass, orb, placer, sculpt } from "./sculpt.js";

const both = [-1, 1], one = (c) => [c, c, c, c, c], taper = (P, r0, r1, C, o, n = 1) => limb(n ? soft(P, n, false) : P, (u) => max(0.4, lerp(r0, r1, u)), C, o);
export const PALE = ramp(["#4a3a58", "#8a7c98", "#c4bcc8", "#ece8e4", "#ffffff"]), SHADE = ramp(["#0c0816", "#1a1030", "#30204c", "#503470", "#8458a0"]), RAGE = ramp(["#3c0c1c", "#8c1c28", "#d43c30", "#f8784c", "#ffc890"]), FLAME = ramp(["#6c1820", "#c83c24", "#f88430", "#ffd050", "#fffbd0"]), FUR = ramp(["#5a2c24", "#a05c30", "#dc9c48", "#ffd888", "#fff8d8"]);

/** The lion's head from the front, 60 px across its mane at s = 1. roar 0..1; ph moves the mane, which is half fire. */
export function lion(p, x, y, s, { roar = 0, ph = 0, C = FUR, E = FLAME } = {}) {
  if (s < 0.1) return; const at = placer(x, y, s), M = at.all, T = [], j = 9 * roar; for (const [n, r0, l, w, Q, o] of [[17, 15, 24, 5.6, E, 0], [15, 13, 17, 5.4, FLAME, 0.5], [13, 11, 11, 5, C, 0.2]]) for (let i = 0; i < n; i++) { const g = (i + o) * TAU / n - PI / 2, k = l * (1 + 0.16 * sin(ph * TAU * 2 + i * 2.3)) * (sin(g) > 0.5 ? 1.12 : 1), b = g + 0.26 * sin(ph * TAU + i * 1.7); T.push(taper(M([[cos(g) * r0, sin(g) * r0], [cos(g) * (r0 + k * 0.55), sin(g) * (r0 + k * 0.55)], [cos(b) * (r0 + k), sin(b) * (r0 + k)]]), w * s, 0.4 * s, Q, { tone: 1 + (i % 2) + (l < 12 ? 0 : l < 20 ? 1 : 0) })); }
  for (const e of both) T.push(orb(...at(e * 13, -13), 5 * s, 5 * s, C, { tone: 2 }), orb(...at(e * 13, -12.4), 2.8 * s, 2.8 * s, C, { tone: 0 }));
  T.push(mass(soft(M([[-14, -8], [-9, -17], [0, -19], [9, -17], [14, -8], [13, 4], [9, 13], [6, 19 + j], [0, 21 + j], [-6, 19 + j], [-9, 13], [-13, 4]]), 1), C, { tone: 3, w: 7 * s }), flat(soft(M([[-7.4, 9], [0, 7.6], [7.4, 9], [6, 15 + j], [0, 17 + j], [-6, 15 + j]]), 1), roar > 0.1 ? INK : C[1]));
  if (roar > 0.1) { T.push(orb(...at(0, 13 + j), 4 * s, 2.8 * s, RAGE, { tone: 3 })); for (const e of both) T.push(taper(M([[e * 5, 9], [e * 4.4, 9 + 5.4 * roar + 1]]), 1.5 * s, 0.3 * s, PALE, { tone: 4 }), taper(M([[e * 4.2, 15 + j], [e * 4, 15 + j - 4.4 * roar - 1]]), 1.3 * s, 0.3 * s, PALE, { tone: 4 })); }
  T.push(mass(soft(M([[-3.4, -12], [3.4, -12], [4.6, 2], [0, 5], [-4.6, 2]]), 1), C, { tone: 3, w: 4 * s })); for (const e of both) T.push(orb(...at(e * 4.4, 7 - roar), 5.4 * s, 4.4 * s, C, { tone: 4 }), limb(M([[e * 5, 7 - roar], [e * 17, 5 + 1.4 * sin(ph * TAU)]]), 0.4 * s, one(WHITE), { edge: 0 }), limb(M([[e * 5, 8 - roar], [e * 16, 10]]), 0.4 * s, one(WHITE), { edge: 0 }));
  T.push(mass(soft(M([[-4.2, 1], [4.2, 1], [2, 4.6], [0, 6], [-2, 4.6]]), 1), C, { tone: 0, w: 2 * s })); for (const e of both) T.push(mass(M([[e * 3.6, -3], [e * 7, -6.4], [e * 11.4, -6], [e * 8.4, -2.4]]), one(INK), { w: 0 }), orb(...at(e * 7.4, -4.4), 1.9 * s, 1.6 * s, one(E[3]), { edge: 0 }), orb(...at(e * 7.2, -4.4), 0.8 * s, 1.3 * s, one(INK), { edge: 0 }), taper(M([[e * 2.8, -4.4], [e * 7, -8.6], [e * 12.4, -8.8]]), 1.9 * s, 0.7 * s, C, { tone: 2 }));
  T.push(limb(M([[0, -17], [0, -12]]), 0.8 * s, C, { tone: 1, edge: 0 })); for (const e of both) T.push(limb(M([[e * 3.4, -17], [e * 2.6, -12.6]]), 0.7 * s, C, { tone: 1, edge: 0 })); sculpt(p, T, C[0]);
}

/** A moth of dreams, 30 px across at s = 1, open 0..1, with an eye on every wing. */
export function moth(p, x, y, s, open, C, D, a = 0) {
  const at = placer(x, y, s, a), k = 0.25 + 0.75 * open, T = []; for (const e of both) { const M = (L) => at.all(L.map(([m, n]) => [e * m * k, n])); T.push(mass(soft(M([[1, 1], [9, 3], [11, 9], [7, 14], [3, 9]]), 1), D, { tone: 2, w: 3 * s }), mass(soft(M([[1, 0], [5, -10], [14, -14], [17, -8], [12, 1], [4, 3]]), 1), C, { tone: 3, w: 3 * s }), orb(...M([[11, -7]])[0], 2.6 * s * k, 2.6 * s, D, { tone: 1 }), orb(...M([[11, -7]])[0], 1.2 * s * k, 1.2 * s, one(WHITE), { edge: 0 }), orb(...M([[7, 8]])[0], 1.6 * s * k, 1.8 * s, C, { tone: 4 }), limb(soft(M([[0.6, -5], [4, -11], [8, -13]]), 1, false), 0.5 * s, C, { tone: 1 })); } T.push(limb(at.all([[0, -5], [0, 9]]), (u) => (1.9 - u) * s, C, { tone: 1 })); sculpt(p, T, C[0]);
}
