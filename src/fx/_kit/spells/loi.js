// Lôi, lightning. Lôi Ấn strikes blue, Phích Lịch gold out of the sky, Tịch Lôi Tử Quang violet.
import { BONE } from "./creatures.js";
import { blastPuffs, embers, inferno } from "../blasts.js";
import { flat, limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { abs, arcRing, ball, CREAM, beat, bolt, chips, cloud, cos, cracks, dust, ease, EARTH, floor, flames, floorRing, gather, glint, hex, hitStar, hold, hoop, hypot, INK, K, lerp, max, min, noise2, PI, pulse, ramp, rand, round, seg, shape, shift, sigil, sin, soft, sparks, stain, STONE, TAU, tube, WHITE } from "./kit.js";

const GOLD = ["#5a3a2a", "#c07a28", "#f8c038", "#ffec80", "#ffffff"], TU = ["#2c1a54", "#5e30b0", "#9c5cf0", "#d4a8ff", "#ffffff"], CLOUD = ramp(["#23263f", "#3c4468", "#5d6a90", "#8fa0c4", "#c9d6ec"]);
const RAGE = ramp(["#3c1018", "#8c1f28", "#d8402c", "#ff8a48", "#ffe0a0"]);
const VSMOKE = ramp(["#20183c", "#3a2c60", "#5c4a88", "#8a78b4", "#c0b0dc"]);
/** Where a bolt lands: a flash, current running out over the ground in a ring and in crooked arms, sparks. */
const boom = (p, x, y, u, r, C, o) => {
  if (u <= 0 || u >= 1) return; const b = floor(u * 14), v = ease.outCubic(seg(u, 0, 0.55)); floorRing(p, x, y, r * v, C, 1 - seg(u, 0.05, 0.5), K); arcRing(p, x, y, r * 0.74 * v, C, b + 3, { w: 2.2 * (1 - u), k: 1.15 - 1.5 * u });
  if (u < 0.42) for (let i = 0; i < 6; i++) { const a = (i + 0.7 * rand(i, b, 2)) * TAU / 6, l = r * (0.55 + 0.4 * rand(i, b, 3)) * min(1, u * 9); bolt(p, x, y - 4, x + cos(a) * l, y + sin(a) * l * K - 2, C, b * 7 + i, { w: 2.6 * (1 - u * 1.8), jag: 5, fork: 0.7, end: 0.2 }); }
  hitStar(p, x, y - 10, r * 0.72, seg(u, 0, 0.2), C); embers(p, u * 1.1, round(r / 4), r * 0.8, C, o.seed, x, y - 10);
};
/** Violet or blue plasma bursting at (0, 0): the body of the big strikes. */
const plasma = (p, u, r, C, seed, more = {}) => { if (u <= 0 || u >= 1) return; inferno(p, blastPuffs(u, r, seed, { skirt: 1, lift: 0.5, ...more }), C, VSMOKE, { cy: -r * 0.35, eat: ease.inQuad(seg(u, 0.4, 0.95)), seed }); p.glow(0, -r * 0.4, r * 1.8, C[2], 0.6 * (1 - seg(u, 0.05, 0.6))); };

const SERPENT = ramp(["#0c1030", "#1c2c6c", "#2f5cc0", "#6cc4f8", "#f0feff"]), MAW = ramp(["#1c0c30", "#4c1c5c", "#9c3c8c", "#e888b8", "#ffd8e8"]);
/** The head of the storm python, its hinge at (x, y), facing right: a deep blunt wedge with heavy cheeks, a dark stripe
 *  through a round gold eye, a pale lip. No horns, no spines. bite 0..1 swings the jaws apart. */
const serpentHead = (p, x, y, s, a, bite, C, t) => {
  const up = placer(x, y, s, a - 0.5 * bite), lo = placer(x, y, s, a + 0.55 * bite), nk = placer(x, y, s, a), U = up.all, D = lo.all, S = SERPENT, T = [], EYE = ramp(["#7a3a14", "#e08a20", "#ffd040", "#fff080", "#ffffff"]), ink = [S[0], S[0], S[0], S[0], S[0]], f = 1.2 * pulse(t, 9);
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

const SKIN = ramp(["#120f30", "#26266c", "#4148a8", "#7390e4", "#c8e0ff"]), GILT = ramp(["#4a2418", "#a05a20", "#e8a830", "#ffe068", "#fffbd8"]), SASH = ramp(["#3c0c1c", "#7c1a2c", "#c83838", "#f47c50", "#ffd498"]);
/** A yaksha, guardian of thunder, from the waist up, its chest at (x, y): broad shoulders, a small fierce
 *  head with burning eyes, tusks and a mane of flame before a gold halo. hand: where its right fist is, from the chest; the
 *  other hand reaches down. held() draws what the fist holds. roar 0..1 drops the jaw. About 110 px across at s = 1. */
const yaksha = (p, x, y, s, C, t, roar, hand, held) => {
  const at = placer(x, y, s), M = at.all, T = [], o = 5 * roar, both = [-1, 1], ink = [SKIN[0], SKIN[0], SKIN[0], SKIN[0], SKIN[0]], hot = [GILT[3], GILT[3], CREAM[4], WHITE, WHITE], halo = Array.from({ length: 25 }, (_, i) => [sin(i / 24 * TAU) * 29, -38 - cos(i / 24 * TAU) * 29]);
  // storm cloud it rises from, the halo and the mane
  sculpt(p, [limb(M(halo), 1.9 * s, GILT, { tone: 2, tex: (n, d) => (floor(d / s / 7.6 + t * 12) % 6 ? n : 4) }), ...[-2, -1, 0, 1, 2].map((i) => { const a = i * 0.62, c = (r, w) => [sin(a) * r + cos(a) * w, -38 - cos(a) * r + sin(a) * w]; return mass(M([c(29, -4), c(39, 0), c(29, 4)]), GILT, { tone: 3, w: 2 * s }); })], GILT[0]);
  flames(p, [[0, -38, 40, 11, 0, 0], [-8, -36, 36, 9, 0.3, -0.45], [8, -36, 36, 9, 0.7, 0.45], [-12, -30, 30, 8, 0.5, -0.95], [12, -30, 30, 8, 0.1, 0.95]].map(([a, b, l, w, q, h]) => [x + a * s, y + b * s, l * s * (0.92 + 0.1 * pulse(t, 6, q)), w * s, q, h]), [C[0], C[1], C[2], C[2], C[3]], t * 7);
  // trunk: back muscle, belly, chest
  T.push(mass(soft(M([[-23, -13], [23, -13], [25, 2], [16, 18], [14, 34], [-14, 34], [-16, 18], [-25, 2]]), 1), SKIN, { tone: 1, w: 7 * s })); for (const [n, w] of [[13, 6.4], [21, 5.8]]) for (const e of both) T.push(orb(...at(e * 5.4, n), w * s, 4.6 * s, SKIN, { tone: 2 }));
  for (const e of both) T.push(mass(soft(M([[e * 0.6, -10], [e * 20, -12], [e * 23, -2], [e * 14, 8], [e * 2, 6.6]]), 1), SKIN, { tone: 2, w: 5 * s }));
  T.push(mass(soft(M([[-18, 26], [0, 31], [18, 26], [17, 33], [0, 38], [-17, 33]]), 0), GILT, { tone: 2, w: 3 * s }), limb(soft(M([[-9, -18], [-19, -13], [19, -13], [9, -18]]), 1, false), 4 * s, SKIN, { tone: 2 }), mass(soft(M([[-16, -14], [-8, -5], [0, -2], [8, -5], [16, -14], [9, -14], [0, -9], [-9, -14]]), 0), GILT, { tone: 2, w: 2.4 * s }), orb(...at(0, -4), 3 * s, 3.4 * s, SASH, { tone: 3 }));
  // arms: shoulder, elbow thrown out to the side, a clawed hand
  const arms = []; for (const e of both) { const A = [e * 27, -8], H = e > 0 ? hand : [-41 - 2 * roar, 21 + 1.6 * pulse(t, 3)], dx = H[0] - A[0], dy = H[1] - A[1], L = hypot(dx, dy) || 1, h = Math.sqrt(max(4, 23 * 23 - L * L / 4)), v = -dy * e < 0 ? -1 : 1, El = [(A[0] + H[0]) / 2 - v * dy / L * h, (A[1] + H[1]) / 2 + v * dx / L * h];
    arms.push(limb(M([A, El]), (u) => (7 + 1.4 * sin(PI * u)) * s, SKIN, { tone: 2, tex: (n, d, l, u) => (u > 0.62 && u < 0.76 ? GILT[max(1, n)] : n) }), limb(M([El, H]), (u) => (6.8 - 2.4 * u + 1.2 * sin(PI * min(1, u * 1.6))) * s, SKIN, { tone: 2, tex: (n, d, l, u) => (u > 0.46 && u < 0.78 ? (abs(u - 0.62) < 0.03 ? GILT[1] : GILT[n]) : n) }), orb(...at(...A), 10 * s, 9.4 * s, SKIN, { tone: 2 }));
    if (e > 0) { arms.push(orb(...at(...H), 5.8 * s, 5.4 * s, SKIN, { tone: 3 })); for (const m of [-2.6, 0.2, 3]) arms.push(limb(M([[H[0] - 4, H[1] + m], [H[0] + 1.6, H[1] + m + 0.6]]), 1.5 * s, SKIN, { tone: 3 })); }
    else { for (const a of [0.5, 1.05, 1.6, 2.15]) { const c = (r) => [H[0] + cos(a) * r - 1, H[1] + sin(a) * r]; arms.push(limb(M([c(2), c(9)]), 1.9 * s, SKIN, { tone: 2 }), limb(M([c(9), [c(14)[0] + 1.6, c(14)[1]]]), (u) => max(0.5, 1.5 * (1 - u) * s), BONE, { tone: 4 })); } arms.push(orb(...at(...H), 5.2 * s, 5 * s, SKIN, { tone: 3 })); } }
  // head: ears, jaw, face, all under one heavy brow
  for (const e of both) T.push(mass(soft(M([[e * 11, -36], [e * 25, -43], [e * 19, -33], [e * 12, -29]]), 0), SKIN, { tone: 2, w: 2.4 * s }), orb(...at(e * 15, -27.6), 2 * s, 2.6 * s, GILT, { tone: 3 }));
  T.push(mass(soft(M([[-11, -30], [11, -30], [10, -20 + o], [5, -14.6 + o], [-5, -14.6 + o], [-10, -20 + o]]), 1), SKIN, { tone: 2, w: 4 * s }), flat(soft(M([[-8, -28], [8, -28], [6.6, -20.6 + o], [-6.6, -20.6 + o]]), 1), hex("#2a0618")));
  for (const m of [-4, 0, 4]) T.push(mass(M([[m - 1.5, -19.8 + o], [m + 1.5, -19.8 + o], [m, -22 + o]]), BONE, { tone: 3, w: 0, edge: 0 }));
  T.push(mass(soft(M([[-13, -38], [-10, -47], [0, -50], [10, -47], [13, -38], [12, -30], [7, -26.4], [0, -27.4], [-7, -26.4], [-12, -30]]), 1), SKIN, { tone: 2, w: 6 * s }));
  for (const e of both) { T.push(mass(soft(M([[e * 2, -33], [e * 4, -38], [e * 12, -40], [e * 11, -33], [e * 6, -31]]), 0), ink, { w: 0, edge: 0 }), mass(M([[e * 3, -33.6], [e * 10.6, -37.6], [e * 9.4, -33.4], [e * 5.4, -32.2]]), hot, { tone: 3, w: 0, edge: 0 }), mass(soft(M([[e * 0.4, -34.4], [e * 1.4, -39], [e * 8, -41], [e * 14, -44.6], [e * 12.6, -38.6], [e * 6, -36.4]]), 0), SKIN, { tone: 3, w: 2 * s })); }
  T.push(mass(soft(M([[-1.8, -37], [1.8, -37], [4.6, -29.6], [0, -28], [-4.6, -29.6]]), 0), SKIN, { tone: 3, w: 2 * s })); for (const e of both) T.push(orb(...at(e * 2.2, -29.2), 1.1 * s, 0.8 * s, ink, { edge: 0 }), mass(M([[e * 3.6, -27.4], [e * 6.6, -27.8], [e * 5, -22.4]]), BONE, { tone: 4, w: 0 }), limb(soft(M([[e * 8, -18.6 + o], [e * 10.6, -23 + o * 0.7], [e * 10, -30 + o * 0.4]]), 1, false), (u) => max(0.6, (2.2 - 1.8 * u) * s), BONE, { tone: 4 }));
  // a low gold circlet with a stone
  T.push(mass(soft(M([[-13.4, -41], [-14, -47], [-6, -48.6], [0, -57], [6, -48.6], [14, -47], [13.4, -41], [0, -44.6]]), 0), GILT, { tone: 2, w: 3 * s }), orb(...at(0, -48.8), 2.1 * s, 2.9 * s, SASH, { tone: 3 }));
  sculpt(p, T, SKIN[0]); held?.(); sculpt(p, arms, SKIN[0]); for (const e of both) p.glow(...at(e * 7, -35), 9 * s, GILT[3], 0.7); p.glow(x, y - 12 * s, 56 * s, C[2], 0.22);
  cloud(p, [[-26, 38, 9], [26, 38, 9], [-14, 41, 11], [14, 41, 11], [0, 43, 10], [-37, 41, 5], [37, 41, 5]].map(([m, n, r], i) => [x + m * s, y + (n + 1.2 * pulse(t, 3, i * 0.3)) * s, r * s]), CLOUD);
};
/** The yaksha's trident, point down at (x, y); a leans its shaft to the right. */
const trident = (p, x, y, s, C, a = 0, len = 88) => {
  const M = placer(x, y, s, a).all, T = [], HOT = [C[1], C[2], C[3], C[4], WHITE]; T.push(limb(M([[0, -len], [0, -26]]), 2.4 * s, GILT, { tone: 2, tex: (n, d) => (floor(d / 4) % 4 === 0 ? min(4, n + 1) : n) }), orb(...M([[0, -len - 2]])[0], 4 * s, 4 * s, GILT, { tone: 3 }));
  for (const e of [-1, 1]) T.push(limb(soft(M([[0, -30], [e * 11, -34], [e * 19, -27], [e * 17, -14], [e * 14, 1]]), 2, false), (u) => max(0.6, (u < 0.72 ? 3 + 1.2 * u : 13 * (1 - u)) * s), HOT, { tone: 2 }), mass(M([[e * 16, -22], [e * 26, -30], [e * 20, -15]]), HOT, { tone: 2, w: 1.6 * s }));
  T.push(mass(M([[-3, -28], [3, -28], [3.4, -13], [8, -14], [0, 7], [-8, -14], [-3.4, -13]]), HOT, { tone: 3, w: 2.6 * s }), mass(soft(M([[-8, -30], [0, -36], [8, -30], [0, -24]]), 0), GILT, { tone: 3, w: 2.4 * s }), orb(...M([[0, -30]])[0], 2.4 * s, 2.4 * s, RAGE, { tone: 3 })); sculpt(p, T, GILT[0]); p.glow(x + 16 * sin(a) * s, y - 16 * s, 34 * s, C[3], 0.4);
};
const STEEL = ramp(["#171230", "#36295e", "#5f4a96", "#9a86cc", "#e6dcff"]);
/** The hammer of judgment, the middle of its head at (x, y), handle up along -a: dark steel bound in gold, a storm locked
 *  in the round window of its head, horns of crystal. */
const hammer = (p, x, y, s, a, C, b) => {
  const at = placer(x, y, s, a), M = at.all, T = [], CR = [C[1], C[2], C[3], C[4], WHITE];
  T.push(limb(M([[0, -14], [0, -70]]), 3.2 * s, STEEL, { tone: 2, tex: (n, d, l) => (floor((d + l * 3) / (4.4 * s)) % 2 ? max(0, n - 1) : n) }), mass(M([[-5, -68], [5, -68], [6.4, -74], [0, -84], [-6.4, -74]]), CR, { tone: 2, w: 3 * s }), limb(M([[-6, -68], [6, -68]]), 2 * s, GILT, { tone: 3 }));
  for (const e of [-1, 1]) T.push(mass(M([[e * 9, -14], [e * 17, -15], [e * 19, -31], [e * 12, -23]]), CR, { tone: 2, w: 2.6 * s }), mass(M([[e * 9, 14], [e * 17, 15], [e * 17, 26], [e * 12, 21]]), CR, { tone: 2, w: 2.6 * s }));
  T.push(mass(M([[-7, -13], [7, -13], [5, -24], [-5, -24]]), GILT, { tone: 2, w: 2.6 * s }), mass(M([[-22, -15], [22, -15], [22, 15], [-22, 15]]), STEEL, { tone: 2, w: 6 * s }));
  for (const e of [-1, 1]) {
    T.push(mass(M([[e * 20, -14], [e * 27, -20], [e * 37, -18], [e * 41, -11], [e * 41, 11], [e * 37, 18], [e * 27, 20], [e * 20, 14]]), STEEL, { tone: 3, w: 5.4 * s }), mass(M([[e * 36, -14], [e * 41, -11], [e * 41, 11], [e * 36, 14]]), STEEL, { tone: 4, w: 2 * s }), limb(M([[e * 21, -17], [e * 21, 17]]), 2.3 * s, GILT, { tone: 2 }));
    for (const [m, n] of [[21, -13], [21, 13]]) T.push(orb(...at(e * m, n), 2 * s, 2 * s, GILT, { tone: 4 })); T.push(limb(M([[e * 26, -8], [e * 32, -3], [e * 28, 2], [e * 33, 8]]), 0.95 * s, C, { tone: 4, edge: 0 }));
  }
  T.push(orb(...at(0, 0), 13.4 * s, 13.4 * s, GILT, { tone: 2 }), orb(...at(0, 0), 10.4 * s, 10.4 * s, C, { tone: 1, tex: (n, u, v) => { const q = sin(Math.atan2(v, u) * 2 + hypot(u, v) * 7 - b * 0.5); return q > 0.72 ? 3 : q > 0.2 ? min(4, n + 1) : n; } }));
  T.push(mass(M([[3, -11], [-6, 2], [-1, 2], [-4, 11], [7, -2.4], [1.4, -2.4], [6, -11]]), [WHITE, WHITE, WHITE, WHITE, WHITE], { w: 0 })); sculpt(p, T, STEEL[0]); p.glow(x, y, 50 * s, C[2], 0.5);
};
const ARM = ramp(["#170e36", "#38207c", "#6a40cc", "#ac80f8", "#f0e0ff"]);

export const LOI = {
  "thunder-python": { d: 1.5, size: [280, 144], origin: [62, 104], hit: 0.5, aim: "aimed", desc: "A python of lightning, its blotches alight, winds through the air to the right, gapes and snaps shut on its target.",
    paint(p, t, C, o) {
      const X = 138, u = seg(t, 0.06, 0.5), e = ease.inQuad(u) * 0.75 + u * 0.25, hit = seg(t, 0.5, 1), head = lerp(2, X - 24, e), gone = ease.inQuad(seg(hit, 0.12, 0.42)), L = 146 * min(1, u * 3.2), b = beat(t, 1.5, 16), y0 = -34, wave = (x, calm = 1) => y0 + 14 * sin(x / 15 - t * 13) * calm * (0.35 + 0.65 * min(1, (head - x) / 34));
      if (t < 0.2) { gather(p, 0, y0, max(0.01, seg(t, 0, 0.2) * 0.99), 14, 34, C); arcRing(p, 0, y0, 17 * sin(PI * seg(t, 0, 0.2)), C, b, { w: 1.6, squash: 1 }); }
      if (u > 0.02 && gone < 1) {
        const from = max(-14, head - L), N = 34, pts = []; for (let i = 0; i <= N; i++) { const x = lerp(lerp(from, head, gone), head, i / N); pts.push([x, wave(x)]); } stain(p, (from + head) / 2, 2, (head - from) * 0.42, INK, 0.25, 0.16);
        const R = (v) => (1 + 9.6 * min(1, v * 1.7) ** 0.8 - 2.4 * max(0, v - 0.6)) * min(1, u * 5), T = [];
        // smooth and heavy: ringed blotches along the back, as on a python, that carry the light; pale plates below
        T.push(limb(pts, R, SERPENT, { tone: 2, tex: (n, d, l) => { if (l < -0.45) return floor(d) % 4 === 0 ? 2 : 4; if (l < -0.3) return 1; const q = ((d % 19) - 9.5) / 7.4, m = (l - 0.34) / 0.52, e = q * q + m * m; return e < 0.42 ? 1 : e < 1 ? (floor(d / 19 + t * 14) % 4 ? 3 : 4) : min(n, 3); } })); sculpt(p, T, SERPENT[0]);
        for (let i = 4; i < N - 3; i += 6) { const [x, y] = pts[i], q = rand(b, i, 3), a = (i % 12 < 6 ? -1 : 1) * (0.9 + q); bolt(p, x, y, x - 8 + cos(a) * 16, y + sin(a) * 21, C, b + i, { w: 1.4, jag: 4, fork: 0.6, end: 0.2 }); }
        const [x, y] = pts[N], bite = hit > 0 ? 0.35 * (1 - seg(hit, 0, 0.05)) : 0.3 + 0.1 * pulse(t, 3) + 0.65 * ease.inOutQuad(seg(u, 0.62, 0.92)); if (gone < 0.5) serpentHead(p, x + 4, y, 1.12 * min(1, u * 5) * (1 - gone), 0.1 * cos(x / 15 - t * 13), min(1, bite), C, t);
      }
      if (hit > 0) { stain(p, X, 0, 26 * (1 - hit), INK, 0.4); boom(p, X, -2, hit, 48, C, o); if (hit < 0.6) for (let i = 0; i < 5; i++) { const a = (i + rand(b, i, 4)) * TAU / 5; bolt(p, X + cos(a) * 6, y0 + 8 + sin(a) * 6, X + cos(a) * 32, y0 + 8 + sin(a) * 25, C, b + i * 7, { w: 2.2 * (1 - hit), jag: 6, end: 0.2 }); } }
    } },
  "chasing-lightning": { d: 1.5, size: [232, 128], origin: [32, 90], hit: 0.62, aim: "aimed", desc: "A spark hunts its prey: it doubles back from point to point, leaving its path hanging in the air, and catches up.",
    paint(p, t, C, o) {
      const P = [[8, -18], [48, -44], [40, -8], [86, -34], [78, -4], [122, -46], [142, -12]], u = seg(t, 0.05, 0.62) * 6, i0 = min(5, floor(u)), hit = seg(t, 0.62, 1);
      for (let i = 0; i <= i0 && t > 0.05; i++) { const a = P[i], b = P[i + 1], k = min(1, (u - i) * 1.6), age = u - i - 1 + hit * 4, w = 3.4 * (1 - max(0, age) / 3.4); if (w < 0.7) continue; bolt(p, ...a, lerp(a[0], b[0], k), lerp(a[1], b[1], k), age > 0.3 ? [C[0], C[0], C[1], C[2], C[3]] : C, i * 5 + beat(t, 1.5, 10), { w, jag: 4 + 2 * age, fork: age < 1 ? 1 : 0 }); }
      for (let i = 1; i <= i0; i++) { const v = seg(t, 0.05 + i * 0.095, 0.16 + i * 0.095); if (v > 0 && v < 1) { p.ring(P[i][0], P[i][1], 3 + 10 * v, 1.6, C[v < 0.5 ? 4 : 3]); sparks(p, ...P[i], v, 6, 16, C, i, 1); } }
      if (t < 0.62 && t > 0.05) { const k = min(1, (u - i0) * 1.6), x = lerp(P[i0][0], P[i0 + 1][0], k), y = lerp(P[i0][1], P[i0 + 1][1], k); const n = beat(t, 1.5, 24); for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + rand(j, n, 2) * 1.2, r = 11 + 7 * rand(j, n, 3); bolt(p, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, C, n + j, { w: 1.1, jag: 4, fork: 0 }); } p.poly(Array.from({ length: 12 }, (_, j) => { const a = j * TAU / 12 + n, r = j & 1 ? 4.4 : 8.4; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), C[3]); p.circle(x, y, 4.6, C[4]); p.glow(x, y, 26, C[3], 0.6); stain(p, x, 0, 9, INK, 0.33); }
      if (hit > 0) boom(p, 142, -2, hit, 46, C, o);
    } },
  "lightning-fury": { d: 1.4, size: [272, 136], origin: [40, 96], hit: 0.34, aim: "aimed", desc: "Power is wound up in the palm, then one furious discharge tears across to the right, strands of current whipping round it.",
    paint(p, t, C, o) {
      const X = 176, Y = -26, pre = seg(t, 0, 0.31), k = ease.outBack(seg(t, 0.31, 0.35)) * (1 - ease.inQuad(seg(t, 0.56, 0.74))), far = lerp(24, X, ease.outQuart(seg(t, 0.31, 0.37))), b = beat(t, 1.4, 22), x0 = 18;
      if (t < 0.34) { const g = ease.inOutQuad(pre); sigil(p, 0, 0, 24, C, pre * 2, pre); gather(p, x0, Y, max(0.01, pre * 0.98), 20, 44, C); for (let i = 0; i < 3; i++) { const a = b * 0.8 + i * TAU / 3, r = 26 - 10 * g; bolt(p, x0 + cos(a) * r, Y + sin(a) * r, x0, Y, C, b + i, { w: 1.6, jag: 5, fork: 0.5 }); } arcRing(p, x0, Y, 7 + 6 * g, C, b, { w: 1.5, squash: 1, jag: 0.16 }); ball(p, x0, Y, 2 + 7 * g, 2 + 7 * g, C, { bias: 0.5 }); p.glow(x0, Y, 34 * g, C[3], 0.7); }
      if (k > 0.04) {
        stain(p, (x0 + far) / 2, 2, (far - x0) * 0.52, C[2], 0.2, 0.09); const strand = (q, front) => { let P = null; for (let x = x0; x <= far; x += 4) { const a = (x - x0) / 15 - t * 34 + q * PI, y = Y + sin(a) * (11 + 3 * rand(floor(x / 4), b, 2)) * k * min(1, (x - x0) / 22 + 0.2, (far - x) / 20 + 0.3); if (P && cos(a) > 0 === front) for (const [w, c] of [[3, C[1]], [1.5, front ? C[4] : C[2]]]) p.beam(...P, x, y, w, c); P = [x, y]; } }; strand(0, false); strand(1, false);
        // the discharge: a ragged stream, white down the middle, that streams past
        p.each(x0 - 8, Y - 18, far + 6, Y + 18, (x, y, sx, sy) => { const u = (x - x0) / 26, h = 11 * k * min(1, sqrt1(u + 0.32), (far + 6 - x) / 16) * (0.72 + 0.5 * noise2(x / 11 - t * 60, y > Y ? 3 : 8, 4)), d = abs(y - Y - 1.5 * noise2(x / 24 - t * 40, 1, 7)) / max(0.1, h); if (d >= 1) return; const n = noise2(x / 16 - t * 70, y / 2.6, 2) * 0.2; p.put(sx, sy, d + n > 0.86 ? C[1] : d + n > 0.62 ? C[2] : d + n > 0.36 ? C[3] : C[4]); });
        strand(0, true); strand(1, true); for (let i = 0; i < 6; i++) { const x = x0 + 14 + (i + rand(i, b, 5)) * (far - x0 - 20) / 6, e = i % 2 ? 1 : -1; bolt(p, x, Y + e * 5, x + 22, Y + e * (17 + 9 * rand(i, b, 6)), C, b * 3 + i, { w: 2 * min(1, k), jag: 5, fork: 0.6, end: 0.15 }); }
        const f = seg(t, 0.31, 0.45); for (const [q, z] of [[0, 0], [0.24, 34]]) { const v = seg(f, q, 0.75 + q); if (v > 0 && v < 1) for (const F of [false, true]) hoop(p, x0 + 6 + z + 10 * v, Y, 4 + 6 * v, 12 + 20 * ease.outCubic(v), 5 * (1 - v), C, F); } p.glow((x0 + far) / 2, Y, 74, C[2], 0.4 * min(1, k)); hitStar(p, x0, Y, 24, 0.2 + 0.2 * (b % 2), C, 7);
      }
      const hit = seg(t, 0.35, 1); if (hit > 0) { stain(p, X, 0, 24 * (1 - hit), INK, 0.4); shift(p, X + 4, -8, (q) => plasma(q, seg(hit, 0, 0.8), 27, C, o.seed, { skirt: 0, lean: 0.5 })); boom(p, X, -2, hit, 52, C, o); if (hit < 0.55) for (let i = 0; i < 4; i++) { const a = -1.1 + i * 0.7 + 0.4 * rand(i, b, 3); bolt(p, X, Y, X + cos(a) * 40, Y + sin(a) * 34, C, b + i * 9, { w: 3 * (1 - hit * 1.7), jag: 6, end: 0.15 }); } }
    } },
  "heaven-bolt": { pal: GOLD, d: 1.5, size: [152, 216], origin: [76, 180], hit: 0.36, aim: "target", desc: "A seal burns on the ground, then the whole sky comes down on it in one colossal bolt.",
    paint(p, t, C, o) {
      const pre = seg(t, 0, 0.34), hit = seg(t, 0.36, 1), b = beat(t, 1.5, 20); sigil(p, 0, 0, 30, C, t * 3, pre * (1 - seg(t, 0.6, 0.8)), 8, 3);
      if (t < 0.36) { for (let i = 0; i < 3; i++) { const v = (pre * 3 + i / 3) % 1; p.line((i - 1) * 9, -150 + 60 * v, (i - 1) * 9, -138 + 60 * v, C[2]); } floorRing(p, 0, 0, 38 - 30 * pre, C, 0.9, K); return; }
      const w = 11 * hold(t, 0.36, 0.39, 0.5, 0.74);
      stain(p, 0, 0, 26 * (1 - seg(hit, 0.6, 1)), INK, 0.5); cracks(p, 0, 0, 34 * (1 - seg(hit, 0.6, 0.95)), 9, C[hit < 0.4 ? 3 : 1], 3);
      if (w > 0.8) { for (const s of [-1, 1]) bolt(p, s * 26, -160, s * 6, -30, C, b + s + 4, { w: w * 0.2, jag: 9 }); bolt(p, 4, -166, 0, -2, C, 7 + floor(b / 2), { w, jag: 12, fork: 1.6 }); p.glow(0, -20, 60, C[3], 0.5); }
      boom(p, 0, 0, hit, 58, C, o); dust(p, 0, 0, seg(hit, 0.04, 0.8), 46); chips(p, 0, 0, seg(hit, 0, 0.7), 11, 48, EARTH, o.seed, 44, 3.4);
    } },
  "yaksha-thunder": { pal: GOLD, d: 1.8, size: [184, 244], origin: [92, 206], hit: 0.46, aim: "target", desc: "A yaksha rises from a storm cloud over the target, roars, and hurls a trident of lightning into the ground.",
    paint(p, t, C, o) {
      const k = hold(t, 0.02, 0.16, 0.68, 0.86), roar = hold(t, 0.24, 0.38, 0.56, 0.68), hit = seg(t, 0.46, 1), b = beat(t, 1.8, 16); sigil(p, 0, 0, 34, C, t * 3, seg(t, 0.02, 0.24) * (1 - seg(t, 0.52, 0.64)), 8, 3); if (hit <= 0) stain(p, 0, 0, 12 + 12 * t, INK, 0.35);
      if (k > 0.08) {
        // the fist draws the trident back; at the throw it flies down its own line to the target, and the arm follows through
        const lift = ease.inOutQuad(seg(t, 0.22, 0.36)), thr = ease.outCubic(seg(t, 0.39, 0.45)), u = ease.inQuad(seg(t, 0.4, 0.46)), S = 0.6 + 0.4 * k, Y = -112 - 5 * lift + 7 * thr + 1.6 * pulse(t, 2) * (1 - thr), fist = [lerp(lerp(46, 52, lift), 40, thr), lerp(lerp(-24, -40, lift), 18, thr)], hx = lerp(46, 52, lift) * S, hy = Y + lerp(-24, -40, lift) * S, A = Math.atan2(hx, -hy), q = min(1, seg(t, 0.1, 0.22)) * (1 - seg(t, 0.68, 0.78)), x = lerp(hx - sin(A) * 52, 0, u), z = lerp(hy + cos(A) * 52, 0, u);
        for (const e of [-1, 1]) for (const [i, r] of [[0, -0.5], [1, 0.1]]) if (rand(i + e, b, 8) < 0.25 + 0.6 * roar) bolt(p, e * 34 * S, Y - 10 + i * 14, e * (62 + 18 * rand(i, b, 2)) * S, Y + sin(r) * 60 - 6, C, b * 5 + i + e * 3 + 9, { w: 2, jag: 6, end: 0.2 });
        const spear = () => { if (q > 0.06) trident(p, x, z, q, C, A); }; yaksha(p, 0, Y, S, C, t, roar, fist, u > 0 ? null : spear); if (u > 0) spear();
        if (lift > 0.3 && u < 1) for (let i = 0; i < 3; i++) { const v = rand(b, i, 4) * TAU; bolt(p, x, z - 12, x + cos(v) * 24, z - 12 + sin(v) * 22, C, b * 3 + i, { w: 1.8, jag: 4, fork: 0.6, end: 0.2 }); }
        if (u > 0 && hit < 0.2) bolt(p, hx * 0.9, hy + 6, x, z - 8, C, b, { w: 5 * (1 - hit * 4), jag: 7, fork: 0.9, end: 0.8 });
      }
      if (hit > 0) { stain(p, 0, 0, 34 * (1 - seg(hit, 0.6, 1)), INK, 0.45); for (const a of [-1, 0, 1]) cracks(p, a * 15, 0, 26 * ease.outCubic(seg(hit, 0, 0.1)) * (1 - seg(hit, 0.6, 0.95)), 6, C[hit < 0.4 ? 3 : 1], a + 3); boom(p, 0, 0, hit, 66, C, o); dust(p, 0, 0, seg(hit, 0.04, 0.7), 50, undefined, 10, 4.4); chips(p, 0, 0, seg(hit, 0, 0.65), 11, 50, EARTH, 4, 42, 3.4); }
    } },
  "lightning-dance": { pal: GOLD, d: 1.8, size: [240, 160], origin: [124, 122], hit: 0.12, aim: "area", desc: "Streams of lightning dance across the field, each strike chasing the last from edge to edge.",
    paint(p, t, C, o) {
      for (let i = 0; i < 11; i++) { const a = 0.06 + i * 0.062, u = seg(t, a, a + 0.24), x = -82 + i * 16.4, y = 20 * sin(i * 2.1); if (u <= 0) { continue; } const z = seg(t, a, a + 0.3); if (z >= 1) continue;
        stain(p, x, y, 12 * (1 - z), INK, 0.5); const w = 4.6 * (1 - seg(u, 0.25, 0.85)); if (w > 0.7) { const lean = 30 * sin(i * 1.7); bolt(p, x + lean, -108, x, y, C, i * 3 + floor(u * 5), { w, jag: 8, fork: 1.2 }); if (i && u < 0.5) bolt(p, x - 16.4, 20 * sin((i - 1) * 2.1) - 3, x, y - 3, C, i + 40 + floor(u * 6), { w: 1.6, jag: 5, fork: 0 }); p.glow(x, y - 10, 34, C[3], 0.4); }
        floorRing(p, x, y, 4 + 18 * ease.outCubic(z), C, 1 - z, K); sparks(p, x, y - 4, z, 8, 24, C, i, 0.8); chips(p, x, y, z, 4, 16, EARTH, i, 20, 2); }
    } },
  "thunder-arm": { pal: TU, d: 1.6, size: [152, 144], origin: [52, 112], loop: true, aim: "self", desc: "Violet lightning sets into a giant gauntleted arm at the caster's side, its claws closing on a caged storm.",
    paint(p, t, C) {
      const f = pulse(t), g = 0.5 - 0.5 * cos(TAU * t), b = floor(t * 20), Sh = [8, -26], E = [35, -13 + f], W = [50, -40 + 1.6 * f], a = 0.2 + 0.05 * f, at = placer(...W, 1.18, a), M = at.all, T = [], CR = [C[1], C[2], C[3], C[4], C[4]], core = at(0.5, -29);
      stain(p, 34, 1, 26 + 2 * f, C[1], 0.33); p.glow(48, -46, 52, C[2], 0.4 + 0.15 * g);
      // a talon in three joints: P open, Q closed; the last joint is the nail
      const claw = (P, Q, r, tone) => { const J = P.map(([m, n], i) => [lerp(m, Q[i][0], g), lerp(n, Q[i][1], g)]), [q, z] = [J[2], J[3]], l = hypot(z[0] - q[0], z[1] - q[1]) || 1, nx = -(z[1] - q[1]) / l * r * 0.95, ny = (z[0] - q[0]) / l * r * 0.95, e = Math.sign(q[0]) * 1.6; return [limb(M([J[0], J[1]]), (u) => (r + 0.5 - 0.5 * u) * 1.18, ARM, { tone }), limb(M([J[1], q]), (u) => (r - 0.7 * u) * 1.18, ARM, { tone }), orb(...at(...J[1]), (r + 0.5) * 1.18, (r + 0.5) * 1.18, ARM, { tone: tone + 1 }), mass(M([[q[0] + nx, q[1] + ny], [(q[0] + z[0]) / 2 + nx * 0.7 + e, (q[1] + z[1]) / 2 + ny * 0.7], z, [q[0] - nx, q[1] - ny]]), CR, { tone: 3, w: 1.8 })]; };
      // two talons behind the caged storm, one at each side of it, so that it shows through the hand
      sculpt(p, [...claw([[-4, -12], [-7, -27], [-8, -40], [-4, -52]], [[-4, -12], [-7, -25], [-6, -37], [-1, -46]], 2.9, 1), ...claw([[5, -12], [8, -27], [10, -39], [8, -50]], [[5, -12], [8, -25], [7, -36], [3, -44]], 2.9, 1)], ARM[0]);
      const R = 8.6 - 1.4 * g + 0.5 * pulse(t, 6); ball(p, ...core, R, R, C, { bias: 0.5 }); for (let i = 0; i < 3; i++) { const q = -PI / 2 + (i - 1) * 1.3 + 0.9 * (rand(b, i, 5) - 0.5); bolt(p, core[0] + cos(q) * R * 0.8, core[1] + sin(q) * R * 0.8, core[0] + cos(q) * (24 - 5 * g), core[1] + sin(q) * (24 - 5 * g), C, b * 3 + i, { w: 1.9, jag: 4, fork: 0.7, end: 0.2 }); } p.glow(...core, 28, C[3], 0.3 + 0.15 * g);
      T.push(limb([Sh, E], (u) => 7.4 + 1.8 * sin(PI * u), ARM, { tone: 1 }), limb(soft([E, [44, -26 + f], W], 1, false), (u) => 8 + 4 * sin(PI * min(1, u * 1.25)) - 1.5 * u, ARM, { tone: 2, tex: (n, d) => (floor(d) % 9 < 1 ? max(0, n - 1) : n) }));
      T.push(mass([[E[0] + 5, E[1] - 5], [E[0] + 8, E[1] + 5], [E[0] - 2, E[1] + 15], [E[0] - 6, E[1] + 3]], CR, { tone: 3, w: 3 }), orb(E[0], E[1], 7, 6.4, ARM, { tone: 2 }));
      for (const [x, y, l, q] of [[-3, -7, 15, -2.3], [3, -9, 18, -1.75], [-7, -1, 12, -2.9]]) { const m = Sh[0] + x, n = Sh[1] + y; T.push(mass([[m - sin(q) * 4, n + cos(q) * 4], [m + cos(q) * l, n + sin(q) * l], [m + sin(q) * 4, n - cos(q) * 4]], CR, { tone: 3, w: 2.4 })); } T.push(orb(...Sh, 11.4, 10.4, ARM, { tone: 2 }), limb(soft([[Sh[0] - 10, Sh[1] + 4], [Sh[0], Sh[1] + 8.6], [Sh[0] + 10, Sh[1] + 4]], 1, false), 1.7, GILT, { tone: 3 }));
      for (const e of [-1, 1]) T.push(mass(M([[e * 6, 6], [e * 10, 5], [e * 19, -9], [e * 11, -4]]), CR, { tone: 3, w: 2.2 })); T.push(mass(soft(M([[-11, -5], [-8, 8], [8, 8], [11, -5], [0, -2]]), 0), ARM, { tone: 3, w: 4 }), limb(soft(M([[-10.6, -4], [0, -1], [10.6, -4]]), 1, false), 1.8, GILT, { tone: 3 }), mass(soft(M([[-9, -3], [-10.4, -11], [-7, -17], [7, -17], [10.4, -11], [9, -3], [0, 0]]), 1), ARM, { tone: 2, w: 5 }), orb(...at(0, -9.6), 4.2, 4.2, CR, { tone: 3 }));
      T.push(...claw([[-8, -10], [-17, -20], [-18, -34], [-9, -45]], [[-8, -10], [-15, -20], [-14, -32], [-4, -39]], 3.5, 2), ...claw([[8, -8], [18, -15], [20, -28], [13, -39]], [[8, -8], [16, -16], [15, -28], [6, -36]], 3.8, 2)); const seam = (P) => { for (let i = 1; i < P.length; i++) T.push(limb([P[i - 1], P[i]], 0.8, C, { tone: 4, edge: 0, tex: () => (floor(t * 12 + i) % 3 ? 4 : 3) })); }; seam([[17, -25], [21, -19], [25, -22], [30, -15]]); seam([[37, -21 + f], [42, -23 + f], [41, -28 + f], [47, -31 + f]]); sculpt(p, T, ARM[0]);
      // current that crawls round the forearm and falls off the elbow
      for (const e of [-1, 1]) if (rand(b, e + 2, 7) < 0.7) { const q = 0.25 + 0.2 * rand(b, e, 4), x = lerp(E[0], W[0], q), y = lerp(E[1], W[1], q); bolt(p, x + e * 9, y + e * 4, W[0] + e * 11, W[1] + 2 + e * 4, C, b * 2 + e + 5, { w: 1.8, jag: 5, fork: 0.7, end: 0.4 }); } if (b % 3) bolt(p, E[0], E[1] + 13, E[0] + 16 * (rand(b, 1, 3) - 0.5), 0, C, b, { w: 1.5, jag: 4, fork: 0.8, end: 0.3 }); for (let i = 0; i < 8; i++) { const v = (t + i / 8) % 1; p.rect(round(14 + 56 * rand(i, 3, 1)), round(-4 - 62 * v), 1, v < 0.6 ? 2 : 1, C[v < 0.5 ? 4 : 3]); }
    } },
  "thunder-burst": { pal: TU, d: 1.8, size: [256, 192], origin: [128, 128], hit: 0.36, aim: "area", desc: "Charge is sucked in to a point and shudders there, then breaks out in every direction: arms of lightning, rolling plasma, rings of current.",
    paint(p, t, C, o) {
      const pre = seg(t, 0, 0.35), hit = seg(t, 0.36, 1), b = beat(t, 1.8, 18), Y = -24;
      if (t < 0.36) { const g = ease.inQuad(pre), r = 74 * (1 - g) + 10; stain(p, 0, 0, 30 + 20 * pre, INK, 0.3 * pre); arcRing(p, 0, 0, r, C, b, { w: 1.2 + g, k: 1, jag: 0.06 }); gather(p, 0, Y, max(0.01, pre * 0.99), 24, 84 - 34 * pre, C, 3); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + b * 0.5 + rand(b, i, 3), q = 18 + 30 * (1 - g); bolt(p, cos(a) * q, Y + sin(a) * q * 0.8, 0, Y, C, b * 3 + i, { w: 1 + 1.6 * g, jag: 5, fork: 0.6 }); } const z = (3 + 9 * ease.outBack(seg(pre, 0.1, 0.8))) * (1 - 0.55 * seg(pre, 0.86, 1)) + 0.8 * pulse(t, 30); arcRing(p, 0, Y, z + 5, C, b + 7, { w: 1.4, squash: 1, jag: 0.18, k: 0.8 }); ball(p, 0, Y, z, z, C, { bias: 0.4 }); p.glow(0, Y, 24 + 30 * pre, C[2], 0.6 * pre); return; }
      const q = 1 - seg(hit, 0.3, 0.72), go = ease.outCubic(seg(hit, 0, 0.16)); stain(p, 0, 0, 70 * go * (1 - seg(hit, 0.6, 0.98)), INK, 0.42); cracks(p, 0, 0, 62 * go * (1 - seg(hit, 0.6, 0.95)), 13, C[hit < 0.4 ? 2 : 1], 4);
      for (const [r, a, w] of [[112, 0, 3.4], [84, 0.1, 2.4]]) { const v = seg(hit, a, a + 0.5); if (v > 0 && v < 1) arcRing(p, 0, 0, r * ease.outCubic(v), C, b + r, { w: w * (1 - v) + 0.4, k: 1.2 - v, jag: 0.05 }); } floorRing(p, 0, 0, 100 * ease.outCubic(seg(hit, 0, 0.45)), C, 1 - seg(hit, 0.05, 0.45), K);
      // arms of lightning: far ones behind the plasma, near ones in front; each jumps to a new path as it dies
      const arm = (near) => { if (q > 0.03) for (let i = 0; i < 13; i++) { const c = floor((hit * 1.15 * 14 + i) / 2), a = (i + 0.5 * rand(i, c, 2)) * TAU / 13, s = sin(a); if (s > 0.12 !== near) continue; const l = (s < 0 ? 78 + 28 * rand(i, 4, 2) : 96) * go * (0.75 + 0.25 * rand(i, c, 5)); if (rand(i, c, 9) > 0.35 + q) continue; bolt(p, cos(a) * 8, Y + 6 + s * 6, cos(a) * l, s < 0 ? Y + s * l * 0.86 : s * l * K, C, c * 17 + i, { w: 1 + (i % 3 ? 3.4 : 5.4) * q, jag: 8, fork: 1.1, end: 0.16 }); } };
      arm(false); shift(p, 0, -6, (z) => plasma(z, seg(hit, 0, 0.86) || 0.004, 40, C, o.seed, { lift: 0.55 })); arm(true); hitStar(p, 0, Y, 74, seg(hit, 0, 0.12) || 0.01, C, 9); embers(p, hit * 1.2, 26, 74, C, o.seed, 0, Y); chips(p, 0, 0, seg(hit, 0, 0.7), 12, 74, STONE, 4, 48, 3);
      if (hit > 0.35 && hit < 0.9) for (let i = 0; i < 5; i++) { if (rand(i, b, 4) < hit) continue; const a = rand(i, b, 5) * TAU, r = 24 + 36 * rand(i, b, 6); bolt(p, cos(a) * r, sin(a) * r * K, cos(a + 0.5) * (r + 12), sin(a + 0.5) * (r + 12) * K - 5, C, b + i, { w: 1.4, jag: 4, fork: 0.5, end: 0.2 }); }
    } },
  "thunder-judgment": { pal: TU, d: 2.1, size: [240, 288], origin: [120, 220], hit: 0.46, aim: "target", desc: "Judgment: a hammer bound in gold forms over the target, the sky charges it with one bolt, and it is brought down.",
    paint(p, t, C, o) {
      const form = ease.outBack(seg(t, 0.03, 0.18)), charge = seg(t, 0.2, 0.32), u = ease.inCubic(seg(t, 0.37, 0.46)), hit = seg(t, 0.46, 1), q = 1 - ease.inQuad(seg(hit, 0.42, 0.66)), b = beat(t, 2.1, 16), done = 1 - seg(hit, 0.66, 0.97);
      sigil(p, 0, 0, 46, C, -t * 3, seg(t, 0, 0.22) * (1 - seg(t, 0.5, 0.6)), 7, 3); if (hit <= 0) stain(p, 0, 0, 20 + 20 * t, INK, 0.4);
      if (hit > 0) { stain(p, 0, 0, 58 * done, INK, 0.5); cracks(p, 0, 0, 84 * ease.outCubic(seg(hit, 0, 0.08)) * done, 14, C[hit < 0.4 ? 3 : 1], 5); dust(p, 0, 0, seg(hit, 0.03, 0.75), 88, undefined, 15, 6); shift(p, 0, 0, (z) => plasma(z, seg(hit, 0, 0.62) || 0.004, 50, C, o.seed, { lift: 0.3 })); }
      if (form > 0.05 && q > 0.05) {
        const lift = ease.inOutQuad(seg(t, 0.26, 0.37)), a = lerp(lerp(-0.32, -0.62, lift), 0, u), y = lerp(-118 - 10 * lift, -20, u) + (t < 0.26 ? 2 * pulse(t, 6) : 0), s = form * (0.35 + 0.65 * q) * 1.06, top = [sin(a) * 78 * s, y - cos(a) * 78 * s];
        if (charge > 0 && charge < 1) { bolt(p, top[0] + 14, -204, ...top, C, b, { w: 7 * (1 - charge) + 1, jag: 9, fork: 1.1, end: 0.6 }); hitStar(p, ...top, 26, charge, C, 7); }
        if (u > 0.05 && hit < 0.12) for (const m of [-30, 0, 30]) bolt(p, m, -196, m * 0.8, y - 24, C, b + m, { w: m ? 2.4 : 5, jag: 8, fork: 0.7, end: 0.7 });
        hammer(p, 0, y, s, a, C, b); const n = t < 0.32 ? 3 : 6; for (let i = 0; i < n; i++) { const z = (i + rand(b, i, 8)) * TAU / n, c = cos(z), d = sin(z); bolt(p, c * 32 * s, y + d * 16 * s, c * 62 * s, y + d * 42 * s, C, b * 3 + i, { w: 2, jag: 5, fork: 0.8, end: 0.2 }); }
      }
      if (hit > 0) { boom(p, 0, 0, hit, 98, C, o); for (const [r, a] of [[112, 0.04], [78, 0.14]]) { const v = seg(hit, a, a + 0.5); if (v > 0 && v < 1) arcRing(p, 0, 0, r * ease.outCubic(v), C, b + r, { w: 3 * (1 - v) + 0.4, k: 1.2 - v, jag: 0.05 }); } if (hit < 0.4) for (let i = 0; i < 9; i++) { const a = (i + 0.4 * rand(i, b, 2)) * TAU / 9, l = 98 * ease.outCubic(seg(hit, 0, 0.1)); bolt(p, cos(a) * 22, sin(a) * 22 * K, cos(a) * l, sin(a) * l * K - 3, C, b * 5 + i, { w: 4 * (1 - hit * 2.2) + 0.6, jag: 7, fork: 1, end: 0.15 }); } chips(p, 0, 0, seg(hit, 0, 0.7), 18, 92, STONE, 3, 70, 5); }
    } },
};
const sqrt1 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : Math.sqrt(v));
