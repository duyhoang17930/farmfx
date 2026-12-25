// Creatures that are made of what they bring: beasts of ember and of storm, a bird of flame, a lotus that burns, a giant of
// cloud. A dark body with light breaking out along its upper edge (aglow() of sculpt.js), and fire or current coming off it
// as gas() and bolt(), so nothing of them has a drawn outline.
import { beast, BONE } from "./creatures.js";
import { loongBody, loongHead } from "./dragons.js";
import { aglow, limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { bolt, cos, ease, floor, flames, gas, hypot, K, lerp, max, min, PI, pulse, ramp, rand, sin, soft, TAU, turb, WHITE } from "./kit.js";

export const COAL = ramp(["#1c0a16", "#43101e", "#7c1c22", "#c03c20", "#f07c28"]), NIGHTBLUE = ramp(["#090a26", "#141b52", "#213a92", "#3a70d0", "#90dcff"]), DUSK = ramp(["#130a2c", "#2a1560", "#4c2a9c", "#7c4cd4", "#c49cff"]);
const STORM = ramp(["#171a34", "#2b3258", "#475282", "#7484b0", "#b4c4e0"]);

/** A wolf of fire, feet at (x, y): coal under a coat of flame that streams off neck, back and tail. C the fire. */
export function emberWolf(p, x, y, s, C, ph, t, jaw = 0.4) {
  const w = ph * TAU, r = 2 * sin(w), at = (m, n) => [x + m * s, y + n * s], back = (k, seed) => flames(p, [[13, -27, 26, 5.4, 0.1, -1.0], [9, -24, 30, 6, 0.5, -1.15], [4, -21, 27, 5.6, 0.8, -1.2], [-2, -19, 24, 5, 0.25, -1.3], [-8, -19, 24, 4.6, 0.6, -1.35], [-14, -17, 46, 6.4, 0.35, -1.45 + 0.1 * sin(w - 0.8)]].map(([m, n, l, h, o, a]) => [...at(m, n + (m > 5 ? r * 0.4 : 0)), l * s * k, h * s * k, o + seed, a]), C, t);
  back(1, 0); aglow({ C, ph: t, amp: 1.6, up: 3.6, vein: 0.025 }, () => beast(p, x, y, s, COAL, ph, { mane: false, eye: WHITE, jaw })); back(0.42, 0.3);
}
/** The same wolf as a storm: night blue, its veins and its edge alight, current for a coat. b picks the state of the sparks. */
export function stormWolf(p, x, y, s, C, ph, t, b, jaw = 0.4) {
  const at = (m, n) => [x + m * s, y + n * s], fur = [[13, -28], [8, -24], [2, -20], [-5, -19], [-12, -18]]; gas(p, Array.from({ length: 16 }, (_, i) => { const v = i / 15; return [...at(12 - 46 * v, -20 + 3 * sin(v * 6 - t * TAU) + 4 * v), (9 - 7 * v) * s, 0.85 - 0.5 * v]; }), C, { ph: t, cell: 7, amp: 5 });
  aglow({ C, ph: t, amp: 1.2, up: 2.4, vein: 0.09 }, () => beast(p, x, y, s, NIGHTBLUE, ph, { eye: C[4], jaw }));
  for (const [i, [m, n]] of fur.entries()) { const a = PI + 0.55 + 0.5 * (rand(i, b, 3) - 0.5), l = (13 + 15 * rand(i, b, 4)) * s; bolt(p, ...at(m, n), x + m * s + cos(a) * l, y + n * s + sin(a) * l, C, b * 5 + i, { w: 2.2, jag: 4, fork: 0.6, end: 0.1 }); } for (let i = 0; i < 2; i++) { const m = -9 + 18 * i + 9 * (rand(i, b, 6) - 0.5); bolt(p, ...at(m, -8), ...at(m - 6 + 12 * rand(i, b, 7), 2), C, b + i * 9, { w: 1.6, jag: 3, fork: 0.7, end: 0.2 }); }
}

/** A loong along pts, tail first, alive with fire or current. body its own dark ramp, C the light of it. coat(p, k) 0 draws
 *  what streams off behind it, 1 what plays in front. */
export function loong(p, pts, r, body, C, ph, { bite = 0.6, legs = [0.35, 0.68], up = 2.6, vein = 0.05, head = r / 7.4, coat } = {}) {
  const n = pts.length - 1, [x, y] = pts[n], [u, v] = pts[max(0, n - 2)], f = x >= u ? 1 : -1, a = max(-1.35, min(1.35, Math.atan2(y - v, Math.abs(x - u)))), R = (q) => max(1, r * min(1, q * 3.4 + 0.1) * (1 - 0.18 * max(0, q - 0.7)));
  coat?.(0); aglow({ C, ph, amp: 1.1, up, vein }, () => { loongBody(p, pts, 0, 1, R, body, ph, { plate: [body[1], body[2], body[3], body[3], C[3]], mane: [body[1], body[2], C[2], C[3], C[4]], legs }); coat?.(1); loongHead(p, x, y, head, f, body, ph, { bite, a, mane: [body[1], C[1], C[2], C[3], C[4]] }); });
}

/** A bird of fire flying right, its breast at (x, y): about 130 px from bill to tail and as much across the wings at s = 1.
 *  up -1..1 the beat, ph the wind in its feathers in whole turns. */
export function firebird(p, x, y, s, up, ph, C, { cry = 0 } = {}) {
  if (s < 0.1) return; const at = placer(x, y, s, -0.12 - 0.06 * up), w = (o) => sin(ph * TAU + o), bob = -3 * up;
  const wing = (near) => {
    const L = [], root = at(near ? 3 : 8, -5 + bob), e = near ? 1 : 0.84, A = lerp(2.15, 4.42, (up + 1) / 2) + (near ? 0 : 0.3), len = 66 * (0.62 + 0.38 * Math.abs(up)) * s * e, arm = (v) => { const a = A + (0.5 - v) * 0.7 * (up > 0 ? 1 : -1); return [root[0] + cos(a) * len * v, root[1] + sin(a) * len * v]; };
    // long feathers first, each its own tongue of fire, then a row of short ones over their roots, then the arm
    for (const [n, l0, r, h] of [[10, 58, 4.3, 0.98], [8, 26, 4, 1.12]]) for (let f = 0; f < n; f++) { const v = 0.1 + 0.9 * f / (n - 1), [X, Y] = arm(v), d = lerp(PI, A, 0.06 + 0.5 * v ** 1.6) + 0.07 * w(f * 0.7), q = l0 * (0.62 + 0.5 * sin(PI * (0.12 + 0.7 * v))) * s * e; for (let j = 0; j < 14; j++) { const u = j / 13, c = 0.3 * u * (up > 0 ? -1 : 1) * v; L.push([X + cos(d + c) * q * u, Y + sin(d + c) * q * u + 2 * s * u * w(f * 0.9 + u * 4), (r * sin(PI * min(1, 0.3 + 0.7 * u)) ** 0.7 + 0.7) * s * e, (near ? h : h - 0.3) - 0.62 * u - (f % 2) * 0.13]); } }
    for (let j = 0; j < 14; j++) { const v = j / 13; L.push([...arm(v), (5.6 - 3.2 * v) * s * e, near ? 1.2 : 0.85]); }
    gas(p, L, C, { ph: ph * 2, cell: 5, amp: 2, full: 2.2 }); };
  wing(false);
  // five long plumes that lie on the wind, a coal at the end of each
  const T = []; for (let i = 0; i < 5; i++) { const l = (92 - 10 * Math.abs(i - 2)) * s, a = PI + (i - 2) * 0.15 - 0.1; for (let j = 0; j < 24; j++) { const u = j / 23, q = (9 * sin(u * 5 - ph * TAU + i * 1.1) * u + (i - 2) * 5 * u) * s, [X, Y] = at(-12, 4 + bob); T.push([X + cos(a) * l * u - sin(a) * q, Y + sin(a) * l * u + cos(a) * q, (1.4 + 3.2 * sin(PI * min(1, u * 1.1)) + (u > 0.92 ? 1.6 : 0)) * s, u > 0.92 ? 1.15 : 1 - 0.55 * u]); } } gas(p, T, C, { ph: ph * 2, cell: 6, amp: 3 });
  // breast, a neck like a swan's, a small fierce head
  const M = (L) => at.all(L.map(([m, n]) => [m, n + bob])), P = [], G = ramp(["#8c2418", "#e0581c", "#ffa02c", "#ffd858", "#fffbd8"]), ink = Array(5).fill(COAL[0]);
  flames(p, [[24, -27, 22, 3.2, 0.2, -1.1], [22, -26, 26, 3.4, 0.6, -1.35], [20, -24, 20, 3, 0.9, -1.6]].map(([m, n, l, h, o, a]) => [...M([[m, n]])[0], l * s, h * s, o, a]), C, ph * 3);
  P.push(mass(soft(M([[-17, 3], [-9, -6], [2, -9], [11, -7], [14, 0], [10, 7], [0, 10], [-10, 8]]), 2), G, { tone: 2, w: 7 * s, tex: (t, X, Y) => (turb(X - x, (Y - y) * 2, 7 * s) > 0.42 ? min(4, t + 1) : t) }), limb(soft(M([[8, -3], [16, -8], [16, -17], [21, -24]]), 2, false), (u) => (7.4 - 3.4 * u) * s, G, { tone: 2 }));
  P.push(mass(M([[25, -23.4 + cry], [34, -20.4 + 3 * cry], [25, -20.6 + cry]]), COAL, { tone: 3, w: s }), orb(...M([[22.4, -24.6]])[0], 4.8 * s, 4.2 * s, G, { tone: 3 }), mass(soft(M([[25, -26.6], [31, -25.4 - cry], [37, -20.6 - cry], [30, -22.4], [25, -22.4]]), 1), COAL, { tone: 4, w: 1.6 * s }), orb(...M([[23.8, -25.4]])[0], 1.2 * s, 1.1 * s, ink, { edge: 0 }));
  aglow({ C, ph, amp: 0.8, up: 2, vein: 0 }, () => sculpt(p, P, 0)); wing(true); p.glow(x, y, 70 * s, C[2], 0.45);
}

const PETAL = ramp(["#3a0c22", "#641426", "#98202a", "#cc3426", "#ee5a20", "#ff8c2a", "#ffbc44", "#ffe27c", "#fffbdc"]);
/** A lotus of fire, its heart at (x, y): 75 px to the tip of a petal at s = 1. open 0 (a bud) .. 1; ph in whole turns.
 *  Every petal is a bowl in space: it leaves the heart, swells, and bends up to its tip; the inner face is lit by the heart. */
export function lotus(p, x, y, s, open, C, ph, { k = 1 } = {}) {
  if (s < 0.08 || k <= 0) return; const all = [], tips = [];
  for (const [r, [n, l, w, a0, up]] of [[10, 72, 19, 0, 0.2], [10, 66, 18.5, 0.314, 0.5], [8, 57, 17, 0, 0.82], [7, 46, 14, 0.2, 1.1], [5, 33, 10, 0.94, 1.36]].entries()) for (let i = 0; i < n; i++) {
    const a = a0 + i * TAU / n, g = ease.outCubic(max(0, min(1, open * 1.5 - 0.12 * (4 - r) * (1 - open)))), e = lerp(1.5, up, g) + 0.05 * sin(ph * TAU + i * 2.1 + r), N = 12, mid = [], ca = cos(a), sa = sin(a), L = l * s * (0.93 + 0.12 * rand(i, r, 4)); let q = 2 * s, z = 0;
    for (let j = 0; j <= N; j++) { const u = j / N, b = e - 0.3 + 0.95 * u ** 1.3 * (0.4 + 0.6 * g); mid.push([ca * q, sa * q * K - z]); q += cos(b) * L / N; z += sin(b) * L / N; }
    const side = (d) => mid.map(([X, Y], j) => { const u = j / N, h = w * s * (sin(PI * u ** 0.72) ** 0.75 * (1 - 0.25 * u) + 0.1 * (1 - u)); return [x + X - sa * h * d, y + Y + ca * h * K * d - 0.16 * h]; }), A = side(1), B = side(-1); A[N] = B[N] = [x + mid[N][0], y + mid[N][1]];
    const [ax, ay] = [x + mid[0][0], y + mid[0][1]], dx = mid[N][0] - mid[0][0], dy = mid[N][1] - mid[0][1], m = dx * dx + dy * dy || 1, inner = sa < 0.25, o = i * 7 + r * 31;
    all.push([sa * (1 + 0.2 * (4 - r)) + (sa > 0 ? (4 - r) * 0.3 : -(4 - r) * 0.3), mass([...A, ...B.reverse().slice(1)], PETAL, { w: 0, tex: (t, X, Y, d) => { const u = max(0, min(1, ((X - ax) * dx + (Y - ay) * dy) / m)), c = ((X - ax) * dy - (Y - ay) * dx) / Math.sqrt(m) / (w * s), rib = sin(c * 11 + sin(u * 3)) > 0.72 ? -0.7 : 0, n2 = 0.8 * turb(X - x + o, Y - y, 9 * s, ph); let v = inner ? 7.4 - 4.6 * u ** 0.8 + 0.5 * r * 0.4 : 1.4 + 4.2 * u ** 1.5 + 0.35 * r; v += rib + n2 - (c > 0.35 ? 0.8 : 0); if (d < 0.95) v = 3.6 + 4.4 * u ** 1.5 + n2; return PETAL[max(0, min(8, floor(v + 0.5)))]; } })]);
    if ((i + r) % 2 === 0) tips.push([x + mid[N][0], y + mid[N][1] + 2 * s, (9 + 9 * rand(i, r, 5)) * s * g * k, 2.6 * s * g * k, rand(i, r, 6), 0.35 * ca]);
  }
  all.sort((a, b) => a[0] - b[0]); const cut = all.findIndex((q) => q[0] > 0), back = all.slice(0, cut), front = all.slice(cut); flames(p, tips.filter((q) => q[1] < y - 26 * s), C, ph * 2); sculpt(p, back.map((q) => q[1]), 0);
  // the heart: a small sun with its own fire
  const H = 12 * s * (0.5 + 0.5 * open) * k; gas(p, [[x, y - 14 * s, H, 1.5], [x - H * 0.7, y - 11 * s, H * 0.7, 1.1], [x + H * 0.7, y - 11 * s, H * 0.7, 1.1]], C, { ph: ph * 2, cell: 6, amp: 3 }); flames(p, [[x, y - 16 * s, 40 * s * open * k, 7 * s * open * k, 0.2], [x - 7 * s, y - 13 * s, 26 * s * open * k, 5 * s * open * k, 0.6, -0.2], [x + 7 * s, y - 13 * s, 28 * s * open * k, 5 * s * open * k, 0.9, 0.2]], C, ph * 3);
  sculpt(p, front.map((q) => q[1]), 0); flames(p, tips.filter((q) => q[1] >= y - 26 * s), C, ph * 2); p.glow(x, y - 16 * s, 80 * s, C[3], 0.45 * open * k);
}

/** A giant of storm cloud from the waist up, its chest at (x, y), 130 px across at s = 1. lit 0..1: lightning in its body.
 *  hand: its right fist from the chest; the other hand hangs open. held() draws what the fist holds. */
export function stormGiant(p, x, y, s, C, t, b, lit, hand, held) {
  const at = (m, n) => [x + m * s, y + n * s], br = 1.4 * pulse(t, 2), G = (L, seed = 0, amp = 5) => gas(p, L.map(([m, n, r, e = 0]) => [...at(m, n), r * s, e]), [STORM[0], STORM[2], C[2], C[3], C[4]], { S: STORM, ph: t * 2 + seed, cell: 10 * s, amp: amp * s, thin: 0.14, mx: x, my: y }), flick = (i) => (rand(i, b, 4) < 0.25 + 0.5 * lit ? 0.24 : 0), chain = (P, r0, r1, n) => { const Q = soft(P, 2, false); return Array.from({ length: n }, (_, i) => { const v = i / (n - 1), q = Q[Math.round(v * (Q.length - 1))]; return [q[0], q[1], lerp(r0, r1, v) * (1 + 0.24 * sin(PI * ((v * 2) % 1)))]; }); };
  p.glow(x, y, 90 * s, C[1], 0.3 + 0.3 * lit);
  // the cloud it stands in, streaming round below the waist
  G(Array.from({ length: 22 }, (_, i) => { const a = i * 2.4 + t * 3, d = 14 + 44 * Math.sqrt((i + 0.5) / 22); return [cos(a) * d, 50 + sin(a) * d * 0.24, 17 - d * 0.1]; }), 0.2, 7);
  const L = [-46 - 2 * br, 26 + 2 * br], arm = (e, H) => { const A = [e * 34, -12 - br], dx = H[0] - A[0], dy = H[1] - A[1], l = hypot(dx, dy) || 1, h = Math.sqrt(max(16, 26 * 26 - l * l / 4)), v = -dy * e < 0 ? -1 : 1, E = [(A[0] + H[0]) / 2 - v * dy / l * h, (A[1] + H[1]) / 2 + v * dx / l * h]; return [A, E]; };
  // far arm hangs; then trunk, neck and head, then the arm that throws
  { const [A, E] = arm(-1, L); G([...chain([A, [(A[0] + E[0]) / 2, (A[1] + E[1]) / 2], E], 13, 10, 8), ...chain([E, L], 11.5, 8, 8), [L[0], L[1] + 3, 9], ...[-5, 0, 5].map((q) => [L[0] + q, L[1] + 12, 4.4])], 0.5, 3); }
  G([[0, 34, 19], [-10, 30, 15], [10, 30, 15], [0, 20, 20, flick(3)], [-12, 12, 16], [12, 12, 16], [-15, -4 - br, 19, flick(1)], [15, -4 - br, 19, flick(2)], [0, -4, 17], [-32, -12 - br, 15], [32, -12 - br, 15], [-18, -22 - br, 12], [18, -22 - br, 12], [-8, -28 - br, 11], [8, -28 - br, 11], [0, -24, 13]], 0, 3.4);
  const hy = -44 - br; for (const e of [-1, 1]) { const Q = soft([at(e * 7, hy - 9), at(e * 19, hy - 12), at(e * 23, hy - 25), at(e * 16, hy - 34)], 2, false); sculpt(p, [limb(Q, (u) => max(0.6, 4 * (1 - u) ** 0.8 * s), ramp(["#5a3a2a", "#b06c28", "#f0b838", "#ffe878", "#fffbe0"]), { tone: 2, tex: (n, d) => (floor(d / (3 * s)) % 3 ? n : max(0, n - 1)) })], STORM[0]); }
  G([[0, hy - 5, 14], [0, hy + 4, 12.6], [-6, hy + 10, 8], [6, hy + 10, 8], [0, hy + 16, 6.4], [0, hy + 23, 4.4], [-9, hy - 7, 8], [9, hy - 7, 8]], 0.7, 2.4);
  for (const e of [-1, 1]) { p.poly([at(e * 2, hy + 0.6), at(e * 9, hy - 3.6), at(e * 8, hy + 0.4), at(e * 4, hy + 2.4)], C[4]); p.glow(...at(e * 5.6, hy - 1), 10 * s, C[3], 0.8); } if (lit > 0.2) p.beam(...at(-3.4, hy + 7.4), ...at(3.4, hy + 7.4), 2.6 * lit * s, C[3]);
  // lightning under its skin
  for (let i = 0; i < 4; i++) if (rand(i, b, 9) < 0.25 + 0.6 * lit) { const e = i % 2 ? 1 : -1; bolt(p, ...at(e * (30 - 12 * rand(i, b, 1)), -18 + 10 * rand(i, b, 5)), ...at(-e * 16 * rand(i, b, 2), 8 + 26 * rand(i, b, 6)), C, b * 3 + i, { w: 1.2 + 1.3 * lit, jag: 8, fork: 1, end: 0.1 }); }
  held?.(); const [A, E] = arm(1, hand); G([...chain([A, [(A[0] + E[0]) / 2, (A[1] + E[1]) / 2], E], 14, 11, 8), ...chain([E, hand], 12.5, 8.6, 8), [...hand, 10.5, flick(5)], [hand[0] - 5, hand[1] + 1, 6], [hand[0] + 5, hand[1] + 1, 6]], 0.35, 3); if (lit > 0.3) bolt(p, ...at(...E), ...at(...hand), C, b, { w: 3 * lit, jag: 6, fork: 0.9, end: 0.7 });
}
export { BONE };
