// What lives in fire and in blood: the phoenix, and the heart of a demon.
import { flat, limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { flames, floor, max, min, PI, pulse, ramp, sin, soft, TAU, WHITE } from "./kit.js";
import { wing } from "./hours.js";

export const PLUME = ramp(["#5c1428", "#b82c30", "#f07830", "#ffc84c", "#fffbd0"]), EMBER = ramp(["#7c2028", "#d85030", "#ffa040", "#ffe070", "#ffffff"]);
const both = [-1, 1], one = (c) => [c, c, c, c, c], BILL = ramp(["#3c2030", "#7c4430", "#c88038", "#f8c860", "#fff4c0"]);

/** The phoenix from the front, breast at (x, y): 46 px each wing at s = 1, tail plumes 70 px down. up -1..1 is the beat of
 *  its wings, cry 0..1 opens the bill, dive 0..1 folds the tail in behind. C the feathers, D the hot ends of them. */
export function phoenix(p, x, y, s, up, ph, { cry = 0, C = PLUME, D = EMBER, tail = 1, eye = WHITE } = {}) {
  if (s < 0.1) return; const at = placer(x, y, s), M = at.all, T = [], w = (o) => sin(ph * TAU + o);
  flames(p, [-2, -1, 0, 1, 2].map((i) => [x + i * 7 * s, y + 4 * s, (52 - 8 * Math.abs(i)) * s * (0.88 + 0.14 * pulse(ph, 2, i * 0.3)), 9 * s, i * 0.29, i * 0.42]), C, ph * 3);
  // five plumes, each with an eye at its end
  if (tail > 0.05) for (const [i, m] of [-2, 2, -1, 1, 0].entries()) { const L = (72 - 9 * Math.abs(m)) * tail, P = soft(M([[m * 2, 10], [m * 8 + 2 * w(i), 10 + L * 0.35], [m * 13 + 5 * w(i + 1.2), 10 + L * 0.7], [m * 15 + 8 * w(i + 2.2), 10 + L]]), 2, false), e = P.at(-1); T.push(limb(P, (u) => (1.4 + 3.4 * sin(PI * u ** 1.4)) * s, C, { tone: m ? 2 : 3, tex: (t, d, l) => (floor((d / s + Math.abs(l) * 5) / 4) % 2 ? t : max(0, t - 1)) }), orb(...e, 5 * s, 6 * s, D, { tone: 2 }), orb(...e, 2.6 * s, 3.4 * s, C, { tone: 0 }), orb(e[0], e[1] - 0.6 * s, 1.2 * s, 1.6 * s, D, { tone: 4 })); }
  for (const e of both) T.push(...wing(x + e * 5 * s, y - 5 * s, s, e, up, C, D));
  T.push(mass(soft(M([[-7, -12], [-10, -2], [-7, 10], [0, 17], [7, 10], [10, -2], [7, -12]]), 1), C, { tone: 2, w: 5 * s, tex: (t, X, Y) => ((floor((Y - y) / (3.4 * s)) + floor((X - x) / (3.4 * s) + (floor((Y - y) / (3.4 * s)) % 2) * 0.5)) % 3 === 0 ? min(4, t + 1) : t) }));
  // a long neck, the head to the right, a crest of flame blown back
  T.push(limb(soft(M([[0, -8], [-5, -19], [-2, -29], [4, -34]]), 2, false), (u) => (6.4 - 2.6 * u) * s, C, { tone: 3 }));
  for (const [i, a] of [-0.9, -0.45, 0].entries()) T.push(limb(soft(M([[2, -37], [-4 - 3 * i, -42 - 6 * a + w(i)], [-13 - 2 * i, -43 + 9 * (a + 0.5) + 2 * w(i + 1)]]), 2, false), (u) => max(0.5, 2.4 * (1 - u) + 0.5) * s, D, { tone: 2 + (i % 2) }));
  T.push(mass(M([[8, -34 + cry], [17, -32 + 4 * cry], [8, -30.4 + cry]]), BILL, { tone: 1, w: 2 * s }), orb(...at(4.6, -35), 5.4 * s, 4.8 * s, C, { tone: 3 }), mass(soft(M([[8, -38], [14, -36.4 - 1.6 * cry], [20, -31.4 - 2 * cry], [13, -33 - 1.4 * cry], [8, -32]]), 1), BILL, { tone: 3, w: 2 * s }), orb(...at(6, -36), 1.5 * s, 1.5 * s, one(C[0]), { edge: 0 }), orb(...at(6.2, -36.2), 0.9 * s, 0.9 * s, one(eye), { edge: 0 }));
  sculpt(p, T, C[0]); p.glow(x, y - 4 * s, 58 * s, C[3], 0.35);
}

/** A demon's heart, middle at (x, y), 40 px tall at s = 1: lobed muscle, cut vessels that drip, veins with fire in them,
 *  and an eye that opens in it. beat 0..1 squeezes it; open 0..1 is the eye. */
export function demonHeart(p, x, y, s, C, hot, beat, open = 0) {
  if (s < 0.1) return; const S = s * (1 + 0.1 * beat), at = placer(x, y, S, 0.16), M = at.all, T = [];
  for (const [P, r] of [[[[-4, -10], [-7, -20], [-14, -25], [-20, -22]], 4], [[[5, -11], [6, -21], [13, -27], [19, -25]], 4.4], [[[0, -12], [-1, -22], [-3, -30]], 3.6], [[[10, -6], [18, -10], [22, -16]], 2.8]]) { const Q = soft(M(P), 2, false); T.push(limb(Q, r * S, C, { tone: 2, tex: (t, d) => (floor(d / (3 * S)) % 3 === 0 ? max(0, t - 1) : t) }), orb(...Q.at(-1), r * 0.8 * S, r * 0.8 * S, one(C[0]), { edge: 0 })); }
  const vein = (t, X, Y) => { const u = (X - x) / S, v = (Y - y) / S; return Math.abs(sin(u * 0.3 + sin(v * 0.24) * 1.8)) < 0.12 + 0.08 * beat ? hot[beat > 0.5 ? 4 : 3] : t; };
  T.push(mass(soft(M([[-3, -13], [-13, -14], [-18, -4], [-14, 9], [-4, 19], [3, 22], [11, 12], [15, 0], [12, -11], [4, -14]]), 2), C, { tone: 2, w: 8 * S, tex: vein }), mass(soft(M([[2, -14], [12, -13], [17, -3], [12, 6], [4, 2], [-1, -6]]), 2), C, { tone: 3, w: 5 * S, tex: vein }));
  if (open > 0.05) T.push(mass(soft(M([[-12, 1], [-3, 1 - 8 * open], [7, 1], [-3, 1 + 7 * open]]), 1), hot, { tone: 3, w: 3 * S }), flat(M([[-3, 1 - 7 * open], [-0.8, 1], [-3, 1 + 6 * open], [-5.2, 1]]), C[0]), orb(...at(-4.6, -1.4), S, S, one(WHITE), { edge: 0 }));
  sculpt(p, T, C[0]); p.glow(x, y, 40 * S, hot[2], 0.3 + 0.3 * beat);
}
