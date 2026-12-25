// The four giants of rock, ice, lava and crystal.
import { noise2, TAU } from "../../core/index.js";
import { abs, bones, cos, floor, HIDE, HORN, ICE, INK, max, min, mix, MOSS, BARK, BONE, PI, R, sin, spike } from "./boss-forms.js";
import { blazeOn, tongues } from "./spells/forces.js";

const RUNE = R("#0e4a54", "#1c8c8c", "#48d4bc", "#a4fce0", "#ffffff"), SNOW = R("#54789c", "#8cb4d0", "#c8e2ee", "#f0fafc", "#ffffff"), EMBER = R("#7a1c24", "#e04c28", "#ff9838", "#ffdc70", "#fffbd8");

/** Two eyes under a brow. In profile only the near one shows. */
export function stare(g, x, y, gap, w, h, c, { slant = 0.35, core, r = 9, k = 0.32 } = {}) {
  if (g.s.back) return; for (const a of g.s.side ? [1] : [-1, 1]) { const X = x + a * gap, q = (m, n) => [X + m * w, y + n * h - m * a * slant * h]; g.flat([q(-1.35, -1.2), q(1.35, -1.2), q(1.2, 1.3), q(-1.2, 1.3)], INK); g.flat([q(-1, -0.7), q(1, -0.7), q(0.75, 0.9), q(-0.75, 0.9)], c); if (core) g.dot(X + a * 0.2, y, max(0.6, w * 0.4), core); g.light(X, y, r, c, k); }
}
const icicles = (g, x, y, n, gap, len, C = ICE) => { for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * gap; g.spear(X, y, X + 0.6, y + len * (1 - abs(i - (n - 1) / 2) / n) * (0.8 + 0.35 * sin(i * 5)), 1.8, C, { at: 0.15 }); } };

function stoneTitan(g, C) {
  const { s } = g, { side, back, ph, wind } = s, J = bones(s, { sw: 30, sh: 58, hip: 24, hw: 15, a1: 24, a2: 28, rest: 14, out: 9, hunch: 3 }), lx = J.lean;
  const moss = (x, y, w, h, seed) => { g.mass([[x - w, y + 2], [x - w * 0.8, y - h * 0.7], [x - w * 0.2, y - h], [x + w * 0.5, y - h * 0.8], [x + w, y], [x + w * 0.75, y + 4], [x + w * 0.45, y + 1], [x + w * 0.15, y + 6], [x - w * 0.2, y + 1.5], [x - w * 0.55, y + 5]], MOSS, { tone: 3, w: 4, k: 1, tex: (t, X, Y) => (noise2(X * 0.45 + seed, Y * 0.45) > 0.62 ? min(4, t + 1) : noise2(X * 0.4, Y * 0.4 + seed) < 0.3 ? max(1, t - 1) : t) }); for (const [d, l] of [[-0.7, 10], [0.2, 13], [0.7, 8]]) g.limb([[x + d * w, y + 2], [x + d * w + sin((ph + d) * TAU), y + l * 0.6], [x + d * w + 2 * sin((ph + d - 0.15) * TAU), y + l]], 0.9, MOSS, { tone: 2 }); };
  const arm = (S, E, H, a, near) => { const t = near ? 2 : 1; g.crag((S[0] + E[0]) / 2, (S[1] + E[1]) / 2, 9.5, 12, C, { seed: a + 20, tone: 1 }); g.crag((E[0] * 0.45 + H[0] * 0.55), (E[1] * 0.45 + H[1] * 0.55), 11.5, 14, C, { seed: a + 24, tone: t }); g.crag(H[0], H[1] + 1, 13, 11, C, { seed: a + 28, n: 8, tone: t }); if (!back) for (const m of [-1, 0, 1]) g.seam([[H[0] + m * 5, H[1] + 4], [H[0] + m * 5.4, H[1] + 10]], 0.8, C, 0); g.crag(S[0], S[1] + 2, 16, 14, C, { seed: a + 31, tone: t, n: 10 }); };
  // slabs of some older wall ride on its back, and a tree has taken root there
  const bx = side ? -16 + lx * 0.6 : 0, by = J.sh - 12;
  for (const [x, y, w, h, a] of side ? [[-10, 6, 8, 26, -0.5], [2, -1, 8, 27, -0.2]] : [[-17, 2, 8, 24, -0.28], [15, 1, 8, 27, 0.22]]) { const q = (m, n) => [bx + x + m * cos(a) - n * sin(a), by + y + m * sin(a) + n * cos(a)]; g.plate([q(-w, 4), q(-w, -h), q(-w * 0.3, -h - 2), q(w * 0.2, -h + 4), q(w, -h + 1), q(w, 4)], C, { tone: 1, w: 2.5, tex: (t, X, Y) => (floor(Y / 7) % 2 === 0 && abs(((Y % 7) + 7) % 7) < 1 ? 0 : t) }); }
  if (!side) arm(J.F, J.eF, J.hF, 2, true); else arm(J.F, J.eF, J.hF, 2, false);
  for (const [K, F, a] of [[J.kF, J.fF, 3], [J.kN, J.fN, 5]]) { g.crag(K[0], K[1] - 2, 11, 13, C, { seed: a, tone: 1 }); g.crag(F[0] + (side ? 3 : 0), F[1] - 5, 13, 8, C, { seed: a + 4, n: 8, tone: side && a === 3 ? 1 : 2 }); }
  g.crag(lx * 0.4 + (side ? 1 : 0), -29 + J.dip * 0.6, side ? 17 : 20, 14, C, { seed: 7, tone: 1 });
  g.crag(lx * 0.8 + (side ? -2 : 0), J.sh + 9, side ? 27 : 31, 22, C, { seed: 41, n: 11 });
  g.crag(side ? -8 + lx : 0, J.sh - 7, side ? 23 : 25, 15, C, { seed: 13, n: 9, tone: 2 });
  if (!back) { const cx = side ? 13 + lx : 0, cy = J.sh + 13, b = 3 + round2(wind); for (const L of [[[-7, 0], [0, -8], [7, 0], [0, 8], [-7, 0]], [[0, 8], [0, 15]], [[-10, -8], [-7, 0]], [[10, -8], [7, 0]]]) g.seam(L.map(([m, n]) => [cx + m * (side ? 0.7 : 1), cy + n]), 1.5, RUNE, b); g.dot(cx, cy, 2, RUNE[4]); g.light(cx, cy, 22, RUNE[2], 0.22); }
  const hx = J.head[0] + (side ? 8 : 0), hy = J.head[1] - 7 + J.hit * 4;
  if (!back) { g.crag(hx, hy + 5, 14, 10, C, { seed: 52, n: 8, tone: 1 }); g.crag(hx, hy - 3, 14.5, 12, C, { seed: 55, n: 9 }); g.plate([[hx - 13, hy - 4], [hx - 4, hy - 7], [hx + 4, hy - 7], [hx + 14, hy - 4], [hx + 13, hy], [hx + 3, hy + 1], [hx - 3, hy + 1], [hx - 12, hy]], C, { tone: 3, w: 2 }); stare(g, hx + (side ? 5 : 0), hy + 3, side ? 0 : 5.5, 2.8, 1.8, RUNE[3], { core: RUNE[4], r: 14 }); g.seam([[hx - 7, hy + 10], [hx + 1, hy + 11.4], [hx + 9, hy + 10]], 1.4, C, 0); }
  moss(hx * (back ? 0 : 1), (back ? by - 1 : hy - 9), back ? 19 : 12, 7, 5);
  if (!side) moss(J.F[0], J.F[1] - 7, 14, 6, 9); arm(J.N, J.eN, J.hN, 11, true); moss(J.N[0], J.N[1] - 7, 14, 6, 2);
  // the sapling on its crown
  const tx = back ? 0 : hx - 2, ty = back ? by - 8 : hy - 15, w = 1.4 * sin((ph - 0.2) * TAU); g.limb([[tx, ty + 3], [tx + 1, ty - 5], [tx + 1 + w, ty - 11]], 1.4, BARK, { tone: 2 }); for (const [m, n, r] of [[-5, -11, 5], [6, -13, 5.4], [1, -17, 5.6]]) g.orb(tx + m + w, ty + n, r, r * 0.8, MOSS, { tone: 3, tex: (t, a, b) => (noise2(a * 3 + m, b * 3) > 0.6 ? min(4, t + 1) : t) });
  g.done();
}
const round2 = (w) => (w > 0.2 ? 1 : 0);

function lavaTitan(g, C) {
  const { p, s, f } = g, { side, back, ph, wind } = s, J = bones(s, { sw: 27, sh: 62, hip: 28, hw: 14, a1: 24, a2: 27, rest: 18, out: 10, hunch: 4 }), lx = J.lean, hot = J.up + J.hit > 0.2 ? 1 : 0;
  // it is molten inside: plates of crust ride on a glowing body, and the light shows between them
  const melt = { tone: 2 + hot, edge: 0, tex: (t, a, b) => { const q = noise2(a * 3 + 7, b * 3 - ph * 4); return q > 0.58 ? 4 : q > 0.36 ? 3 : 2; } }, limbMelt = (P, r) => g.limb(P, r, EMBER, { edge: 0, tex: (t, d, l) => (abs(l) < 0.3 ? 4 : abs(l) < 0.66 ? 3 : 2) });
  const mane = []; for (const [x, y, h, a] of side ? [[-22, 4, 26, -0.8], [-17, -6, 32, -0.55], [-8, -12, 36, -0.35], [2, -12, 30, -0.2]] : [[-22, -6, 28, -0.45], [22, -6, 28, 0.45], [-11, -12, 34, -0.2], [11, -12, 34, 0.2], [0, -14, 38, 0]]) tongues(mane, (x + lx) * f, J.sh + y, h * (1 + 0.25 * J.up), 8, ph * 2, { a: a * f, curl: (a || 0.2) * f, phase: ((x * 0.13 % 1) + 1) % 1, tone: 0 }); blazeOn(p, mane, EMBER, ph * 2);
  const arm = (S, E, H, a, near) => { const t = near ? 2 : 1; limbMelt([S, E, H], 6.5); g.crag((S[0] + E[0]) / 2, (S[1] + E[1]) / 2 + 1, 8.6, 8, C, { seed: a, tone: t }); const m = (u) => [mix(E[0], H[0], u), mix(E[1], H[1], u)]; g.crag(...m(0.12), 8, 7, C, { seed: a + 2, tone: 1 }); g.crag(...m(0.62), 11, 10, C, { seed: a + 3, tone: t }); g.crag(H[0], H[1] + 2, 12.5, 10, C, { seed: a + 6, n: 8, tone: t }); g.seam([[H[0] - 9, H[1] - 1], [H[0] - 3, H[1] + 2], [H[0] + 2, H[1] - 2], [H[0] + 8, H[1] + 1]], 1.7, EMBER, 3 + hot); g.light(...H, 20, EMBER[1], 0.3);
    g.crag(S[0], S[1] - 1, 14.5, 12, C, { seed: a + 9, tone: t, n: 9 }); for (const [m2, n2, h] of [[-6, -8, 12], [4, -10, 14]]) g.spear(S[0] + m2, S[1] + n2 + 3, S[0] + m2 * 1.6, S[1] + n2 - h, 3.6, C, { tone: 1, at: 0.2 }); g.seam([[S[0] - 9, S[1] + 3], [S[0] - 2, S[1] - 1], [S[0] + 5, S[1] + 5]], 1.4, EMBER, 3); };
  arm(J.F, J.eF, J.hF, 61, !side);
  for (const [H, K, F, a] of [[J.HF, J.kF, J.fF, 3], [J.HN, J.kN, J.fN, 5]]) { limbMelt([H, K, [F[0], F[1] - 8]], 6.5); g.crag((H[0] + K[0]) / 2, (H[1] + K[1]) / 2, 9.5, 8.5, C, { seed: a, tone: 1 }); g.crag(F[0] + (side ? 3 : 0), F[1] - 6, 12, 8, C, { seed: a + 4, n: 8, tone: side && a === 3 ? 1 : 2 }); }
  g.orb(lx * 0.6, J.sh + 16, side ? 17 : 21, 23, EMBER, melt); g.crag(lx * 0.4, -30 + J.dip * 0.6, side ? 13 : 16, 8, C, { seed: 71, tone: 1 });
  if (!back) { for (const [x, y, rx, ry, a] of side ? [[-12, 4, 14, 13, 1], [-9, 20, 10, 8, 3], [12, 0, 10, 8, 4]] : [[-15, 3, 14, 11, 1], [15, 3, 14, 11, 2], [-12, 20, 8, 7, 3], [12, 20, 8, 7, 4]]) g.crag(x + lx * 0.8, J.sh + y, rx, ry, C, { seed: 80 + a, tone: 2 }); g.light(lx + (side ? 6 : 0), J.sh + 14, 30, EMBER[2], 0.3); }
  else { g.crag(lx * 0.8, J.sh + 8, 24, 16, C, { seed: 91, n: 11 }); g.crag(0, J.sh + 25, 14, 9, C, { seed: 92, tone: 1 }); g.seam([[-18, J.sh + 16], [-6, J.sh + 10], [0, J.sh + 20], [9, J.sh + 12], [19, J.sh + 17]], 1.8, EMBER, 3); }
  arm(J.N, J.eN, J.hN, 41, true);
  const hx = J.head[0] + (side ? 7 : 0), hy = J.head[1] - 9 + J.hit * 5, gape = 2 + 4 * max(J.up, J.hit) + wind * 0.6; g.orb(hx, hy + 5, 11, 9, EMBER, melt);
  if (!back) { g.crag(hx + (side ? 1 : 0), hy + 11 + gape, 10.5, 5.5, C, { seed: 97, n: 8 }); for (const m of [-6, -2, 2, 6]) g.plate([[hx + m - 1.6, hy + 8 + gape], [hx + m + 1.6, hy + 8 + gape], [hx + m, hy + 4.5 + gape * 0.6]], C, { tone: 1, w: 0 }); }
  g.crag(hx, hy - 3, 13.5, 10, C, { seed: 95, n: 9 }); for (const a of side ? [-1, 0.2] : [-1, 1]) spike(g, [[hx + a * 9, hy - 7], [hx + a * 17, hy - 11], [hx + a * 17 + (side ? -4 : 0), hy - 23]], 4.4, HORN, { tone: 2 });
  if (!back) { stare(g, hx + (side ? 5 : 0), hy + 1, side ? 0 : 5.4, 3, 1.9, EMBER[3], { core: EMBER[4], slant: 0.7, r: 14 }); g.seam([[hx - 3, hy - 12], [hx, hy - 7], [hx - 2, hy - 4]], 1.2, EMBER, 3); } g.done(INK);
}

function iceGiant(g, C) {
  const { s } = g, { side, back, ph, wind } = s, J = bones(s, { sw: 24, sh: 62, hip: 27, hw: 12, a1: 23, a2: 24, rest: 26, out: 10, hunch: 2 }), lx = J.lean, FUR = R("#3c3448", "#6c5c68", "#a08c8c", "#d4c4b4", "#f8f0dc");
  const muscle = { tone: 2, tex: (t, d, l) => (noise2(d * 0.3, l * 2) > 0.8 ? min(4, t + 1) : t) };
  const arm = (S, E, H, near) => { const t = near ? 2 : 1; g.limb([S, E], (u) => 10.5 - 2.5 * u, C, { ...muscle, tone: t }); g.limb([E, H], (u) => 7.5 + 4 * sin(PI * min(1, u + 0.2)), C, { ...muscle, tone: t }); const m = (u) => [mix(E[0], H[0], u), mix(E[1], H[1], u)]; g.limb([m(0.34), m(0.82)], 10.6, HIDE, { tone: t, tex: (q, d) => (floor(d / 3) % 2 ? max(0, q - 1) : q) }); g.orb(H[0], H[1] + 1, 9.5, 8.6, C, { tone: t }); if (!back) for (const k of [-1, 0, 1]) g.seam([[H[0] + k * 4, H[1] + 3], [H[0] + k * 4, H[1] + 8]], 0.7, C, 1); };
  const pelt = (x, y, rx, ry) => { for (let i = 0; i < 9; i++) { const a = PI * (i / 8), X = x + cos(a) * rx * 0.8, Y = y + sin(a) * ry * 0.4; spike(g, [[X, Y - 2], [X + cos(a) * 4, Y + ry * 0.5], [X + cos(a) * 7 + sin((ph + i * 0.1) * TAU) * 0.8, Y + ry * 0.95]], 4.2, FUR, { tone: 2 + (i % 2) }); } g.orb(x, y - 1, rx, ry * 0.8, FUR, { tone: 3 }); g.mass([[x - rx, y - 2], [x - rx * 0.7, y - ry], [x, y - ry * 1.25], [x + rx * 0.7, y - ry], [x + rx, y - 2], [x + rx * 0.4, y - 4], [x - rx * 0.3, y - 3]], SNOW, { tone: 3, w: 4 }); };
  arm(J.F, J.eF, J.hF, !side); if (!side) { for (const [m, h] of [[-6, 15], [1, 20], [7, 13]]) g.spear(J.F[0] + m, J.F[1] - 6, J.F[0] + m * 1.5 - 3, J.F[1] - 8 - h, 3.6, ICE); pelt(J.F[0], J.F[1] - 3, 15, 10); }
  for (const [H, K, F, t] of [[J.HF, J.kF, J.fF, side ? 1 : 2], [J.HN, J.kN, J.fN, 2]]) { g.limb([H, K, F], (u) => 10 - 2 * u, C, { tone: t }); g.limb([K, [F[0], F[1] - 4]], 10, HIDE, { tone: t, tex: (q, d) => (floor(d / 3) % 2 ? max(0, q - 1) : q) }); g.orb(F[0] + (side ? 4 : 0), F[1] - 4, 11, 6.5, HIDE, { tone: t }); }
  // a barrel of a torso, the plates of the belly showing
  const X = (m) => (side ? m * 0.72 + 1 : m) + lx * 0.7, sh = J.sh; g.mass([[X(-26), sh], [X(-14), sh - 9], [X(14), sh - 9], [X(26), sh], [X(23), sh + 18], [X(18), -24 + J.dip * 0.6], [X(-18), -24 + J.dip * 0.6], [X(-23), sh + 18]], C, { w: 13, tone: 2, tex: (t, x, y) => (noise2(x * 0.16, y * 0.3) > 0.78 ? min(4, t + 1) : t) });
  if (!back) { for (const a of side ? [1] : [-1, 1]) g.mass([[X(a * 1), sh + 2], [X(a * 12), sh - 1], [X(a * 21), sh + 6], [X(a * 16), sh + 14], [X(a * 2), sh + 13]], C, { w: 6, tone: 3 }); for (const n of [18, 25]) g.seam([[X(-8), sh + n], [X(0), sh + n + 1.4], [X(8), sh + n]], 0.9, C, 1); }
  else g.seam([[0, sh + 2], [0, sh + 26]], 1.4, C, 1);
  g.mass([[X(-20), -30 + J.dip * 0.6], [X(20), -30 + J.dip * 0.6], [X(21), -18], [X(12), -11], [X(5), -15], [X(0), -7], [X(-6), -14], [X(-13), -10], [X(-21), -18]], FUR, { w: 5, tone: 2, k: 1 }); g.limb([[X(-20), -29 + J.dip * 0.6], [X(0), -27 + J.dip * 0.6], [X(20), -29 + J.dip * 0.6]], 2.6, HIDE, { tone: 2 }); if (!back) { g.orb(X(0), -27 + J.dip * 0.6, 5.4, 5, BONE, { tone: 3 }); for (const k of [-1.9, 1.9]) g.dot(X(0) + k, -27 + J.dip * 0.6, 1.2, INK); }
  // the head: snow for hair, a beard of icicles, ram's horns
  const hx = J.head[0] + (side ? 6 : 0), hy = J.head[1] - 13 + J.hit * 5; if (back) pelt(0, sh - 4, 20, 9);
  g.orb(hx, hy, 11.5, 12, C, { tone: 2 });
  if (!back) { const fx = hx + (side ? 4 : 0); icicles(g, fx, hy + 6, side ? 6 : 8, 2.8, 19, SNOW); g.mass([[fx - 10, hy + 5], [fx - 3, hy + 3], [fx + 3, hy + 3], [fx + 10, hy + 5], [fx + 6, hy + 10], [fx - 6, hy + 10]], SNOW, { tone: 3, w: 2 }); g.orb(fx + (side ? 4 : 0), hy + 2, 3, 3.4, C, { tone: 3 }); g.mass([[fx - 11, hy - 5], [fx, hy - 2], [fx + 11, hy - 5], [fx + 9, hy - 1], [fx, hy + 1], [fx - 9, hy - 1]], SNOW, { tone: 3, w: 2 }); stare(g, fx + (side ? 1 : 0), hy + 0.8, side ? 0 : 5, 2.4, 1.5, ICE[3], { core: ICE[4], slant: 0.6, r: 12 }); }
  g.mass([[hx - 12.5, hy], [hx - 11, hy - 10], [hx - 3, hy - 15], [hx + 5, hy - 14], [hx + 12, hy - 8], [hx + 12.5, hy - 3], [hx + 5, hy - 6], [hx - 4, hy - 5]], SNOW, { tone: 3, w: 4, k: 1 });
  for (const a of side ? [-0.35] : [-1, 1]) g.limb([[hx + a * 10, hy - 6], [hx + a * 19, hy - 13], [hx + a * 27, hy - 8], [hx + a * 25, hy + 1], [hx + a * 19, hy + 1]], (u) => max(0.8, 5 * (1 - u) ** 0.7), HORN, { tone: 3, tex: (t, d) => (floor(d / 3) % 2 ? t : max(0, t - 1)) });
  // a club of glacier ice, held low
  const [mx, my] = J.hN, th = side ? mix(mix(1.25, -0.9, J.up), 1.75, J.hit) : mix(mix(0.5, 0.25, J.up), back ? -0.4 : 1.95, J.hit), at = (a, b) => [mx + a * sin(th) + b * cos(th), my - a * cos(th) + b * sin(th)], club = () => { g.rod([at(-10, 0), at(14, 0)], 2.4, BARK, { tone: 2 }); g.spear(...at(8, 0), ...at(47, 0), 8.5, ICE, { at: 0.7 }); for (const [a, b, l] of [[20, 5, 12], [30, 6, 10], [24, -5, 12], [34, -5, 9]]) g.spear(...at(a, b * 0.6), ...at(a + 6, b + Math.sign(b) * l), 3, ICE, { at: 0.3 }); };
  if (back) club(); if (!back) club(); arm(J.N, J.eN, J.hN, true); for (const [m, h] of [[-6, 13], [0, 20], [7, 15]]) g.spear(J.N[0] + m, J.N[1] - 6, J.N[0] + m * 1.4 + (side ? -4 : 3), J.N[1] - 8 - h, 3.6, ICE); pelt(J.N[0], J.N[1] - 3, 15, 10); g.done();
}

function crystalGolem(g, C) {
  const { s } = g, { side, back, ph } = s, J = bones(s, { sw: 26, sh: 60, hip: 26, hw: 13, a1: 23, a2: 27, rest: 20, out: 11, hunch: 3 }), lx = J.lean, hov = (o) => 1.6 * sin((ph + o) * TAU), S2 = ICE, PINK = R("#6a2468", "#b044a0", "#f07cc8", "#ffc0e8", "#ffffff");
  // nothing holds it together but the light in its heart: every piece hangs a little free of the next
  const fan = side ? [[-10, -0.95, 34], [-8, -0.62, 44], [-3, -0.3, 42], [5, -0.05, 34]] : [[-15, -0.75, 34], [-9, -0.4, 44], [0, 0, 52], [9, 0.4, 44], [15, 0.75, 34]]; for (const [i, [x, a, l]] of fan.entries()) { const X = x + lx * 0.6, Y = J.sh + 6 + hov(i * 0.17); g.spear(X, Y, X + sin(a) * l, Y - cos(a) * l, 6, i % 2 ? S2 : C, { tone: 2, at: 0.7 }); }
  const arm = (Sh, E, H, near, a) => { const t = near ? 2 : 1, m = (P, Q, u) => [mix(P[0], Q[0], u), mix(P[1], Q[1], u)]; g.spear(...m(Sh, E, 0.15), ...m(Sh, E, 1.15), 6.5, C, { tone: t, at: 0.4 }); const Y = hov(a); g.spear(...m(E, H, -0.05), ...m(E, H, 0.95), 9.5, C, { tone: t, at: 0.68 }); for (const [d, l] of [[-7, 17], [0, 22], [7, 17]]) { const u = Math.atan2(H[1] - E[1], H[0] - E[0]), q = u + d * 0.05; g.spear(H[0] - sin(u) * d, H[1] + cos(u) * d + Y * 0.4, H[0] - sin(u) * d * 1.3 + cos(q) * l, H[1] + cos(u) * d * 1.3 + sin(q) * l, 3.8, S2, { tone: t, at: 0.35 }); }
    g.crag(Sh[0], Sh[1] + Y * 0.5, 14.5, 12.5, C, { seed: a * 9 + 3, n: 7, tone: t }); for (const [m2, l] of [[-7, 14], [0, 20], [7, 13]]) g.spear(Sh[0] + m2, Sh[1] - 5, Sh[0] + m2 * 1.7, Sh[1] - 7 - l, 3.8, m2 ? C : S2, { tone: t + (t < 2 ? 0 : 0) }); };
  arm(J.F, J.eF, J.hF, !side, 0.3);
  for (const [H, K, F, t] of [[J.HF, J.kF, J.fF, side ? 1 : 2], [J.HN, J.kN, J.fN, 2]]) { g.spear(H[0], H[1] - 4, K[0], K[1] + 5, 7.5, C, { tone: 1, at: 0.4 }); g.spear(F[0], F[1], K[0], K[1] - 7, 8.5, C, { tone: t, at: 0.6 }); g.crag(F[0] + (side ? 3 : 0), F[1] - 4, 11, 6, C, { seed: 5, n: 7, tone: t }); }
  const X = lx * 0.7; g.crag(X, -31 + J.dip * 0.6, side ? 12 : 15, 9, C, { seed: 21, n: 7, tone: 1 }); g.crag(X, J.sh + 10, side ? 21 : 26, 19, C, { seed: 27, n: 8 });
  if (!back) { const cx = X + (side ? 8 : 0), cy = J.sh + 10 + hov(0.1) * 0.6; g.crag(cx, cy, 11, 13, C, { seed: 30, n: 6, tone: 0 }); g.spear(cx, cy + 12, cx, cy - 12, 7, PINK, { tone: 3, at: 0.5 }); g.light(cx, cy, 26, PINK[2], 0.4); for (const [a, b] of [[-15, -8], [15, -8], [-13, 8], [13, 8]]) g.seam([[cx + a * 0.6, cy + b * 0.6], [cx + a, cy + b], [cx + a * 1.3, cy + b * 1.1]], 1.2, PINK, 3); }
  const hx = J.head[0] + (side ? 5 : 0), hy = J.sh - 13 + J.hit * 5 + hov(0.5) * 0.6; for (const [m, l] of side ? [[-8, 17], [-3, 23], [3, 17]] : [[-8, 16], [8, 16], [-3.5, 21], [3.5, 21], [0, 26]]) g.spear(hx + m, hy - 3, hx + m * 1.7 - (side ? 5 : 0), hy - 5 - l, 3.6, S2, { tone: 2 }); g.crag(hx, hy, 11.5, 12, C, { seed: 33, n: 7 });
  if (!back) { g.plate([[hx - 11, hy - 3], [hx, hy - 0.5], [hx + 11, hy - 3], [hx + 9, hy + 4], [hx, hy + 6.5], [hx - 9, hy + 4]], C, { tone: 0, w: 0 }); stare(g, hx + (side ? 4 : 0), hy + 1.6, side ? 0 : 4.8, 2.7, 1.7, PINK[3], { core: PINK[4], slant: 0.7, r: 13 }); }
  arm(J.N, J.eN, J.hN, true, 0.8); g.done(C[0]);
}
export const GIANTS = { "stone-titan": stoneTitan, "lava-titan": lavaTitan, "ice-giant": iceGiant, "crystal-golem": crystalGolem };
