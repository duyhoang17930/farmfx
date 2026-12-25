// What the cold is made of, for the ice spells: clear prisms and the clusters they grow in, the great snowflake, a lotus of
// ice that can shut, the casket with somebody asleep on its lid, the snow queen, the frost giant, the lance.
import { abs, cos, floor, hypot, K, lerp, max, min, PI, ramp, rand, shape, sin, soft, TAU, veil, WHITE } from "./kit.js";
import { limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { muse } from "./music.js";

const both = [-1, 1], one = (c) => [c, c, c, c, c], taper = (P, r0, r1, C, o, n = 1) => limb(n ? soft(P, n, false) : P, (u) => max(0.4, lerp(r0, r1, u)), C, o);
export const RIME = ramp(["#24386c", "#4c80b8", "#8cc4e4", "#d0f0f8", "#ffffff"]), DEEPICE = ramp(["#1a2050", "#2c4c94", "#4c88cc", "#94d4f0", "#f0ffff"]), GOWN = ramp(["#2c3c78", "#5c88c4", "#a0d0ec", "#e0f6fc", "#ffffff"]), FAIR = ramp(["#5c6090", "#a4b0d4", "#dce4f4", "#f8faff", "#ffffff"]);

/** A clear crystal, foot at (x, y), h px long and w to each side, leaning by a: three faces and a slanted point. */
export function prism(p, x, y, h, w, a, C) {
  if (h < 3) return; w = min(w, h * 0.4); const at = placer(x, y, 1, a), T = h - w * 2.1, L = at(-w, 0), M = at(-w * 0.2, w * 0.3), R = at(w, 0), L1 = at(-w, -T), M1 = at(-w * 0.2, -T + w * 0.7), R1 = at(w, -T * 0.96), P = at(w * 0.12, -h);
  shape(p, [L, L1, P, R1, R, M], C[2], C[0]); p.poly([L, L1, M1, M], C[3]); p.poly([M, M1, R1, R], C[1]); p.poly([L1, P, M1], C[4]); p.poly([M1, P, R1], C[2]); p.line(...M, ...M1, C[4]); p.line(...M1, ...P, C[4]);
  if (h > 16) { const g = at(-w * 0.62, -T * 0.3), g1 = at(-w * 0.62, -T * 0.72), q = at(w * 0.44, -T * 0.2), q1 = at(w * 0.44, -T * 0.55); p.line(...g, ...g1, WHITE); p.line(...q, ...q1, C[2]); }
}
/** Crystals standing out from a ring round (x, y), the far half or the near one. k 0..1 grows them. */
export function cluster(p, x, y, r, h, C, k, front, { n = 7, seed = 1, lean = 0.7, w = 0.15 } = {}) {
  const L = []; for (let i = 0; i < n; i++) { const a = (front ? 0 : PI) + (i + 0.2 + 0.6 * rand(i, 1, seed)) * PI / n, H = h * (0.55 + 0.45 * rand(i, 2, seed)) * max(0, min(1.12, k * 1.5 - 0.5 * rand(i, 3, seed))); L.push([x + cos(a) * r, y + sin(a) * r * K, H, cos(a) * lean]); }
  for (const [X, Y, H, a] of L.sort((a, b) => a[1] - b[1])) prism(p, X, Y, H, h * w * (0.8 + 0.4 * rand(floor(X), 1, 3)), a, C);
}
/** A snowflake of r px: six arms with their barbs, a star in the middle; k 0..1 grows it out. w: how thick. */
export function flake(p, x, y, r, a, C, { squash = 1, k = 1, w = 2 } = {}) {
  const R = r * k; if (R < 3) return; const q = (g, d) => [x + cos(g) * d * R, y + sin(g) * d * R * squash];
  for (const [W, c] of [[w + 1.8, C[1]], [w, C[4]]]) for (let i = 0; i < 6; i++) { const g = a + i * TAU / 6; p.beam(...q(g, 0.08), ...q(g, 0.94), W, c); for (const [d, l] of [[0.32, 0.17], [0.52, 0.25], [0.74, 0.17]]) for (const e of both) { const [bx, by] = [cos(g) * d + cos(g + e * 0.95) * l, sin(g) * d + sin(g + e * 0.95) * l]; p.beam(...q(g, d), x + bx * R, y + by * R * squash, max(1, W * 0.75), c); } if (R > 18) { const [X, Y] = q(g, 0.97); p.poly([[X, Y - w - 1], [X + w + 1, Y], [X, Y + w + 1], [X - w - 1, Y]], c); } p.beam(...q(g, 0.2), ...q(g + TAU / 6, 0.2), max(1, W * 0.75), c === C[4] ? C[3] : c); }
}

/** A lotus of ice round (x, y), s = 1 is 34 px to a petal. open 1 lies wide, 0 is shut in a bud. half: the far or near petals. */
export function lotus(p, x, y, s, open, C, front, turn = 0) {
  if (s < 0.1) return; for (const [n, o, R, H, W] of front ? [[6, 0.5, 13, 36, 9], [8, 0, 17, 30, 10]] : [[8, 0, 17, 30, 10], [6, 0.5, 13, 36, 9]]) { const L = []; for (let i = 0; i < n; i++) { const a = (i + o) * TAU / n + turn; if (sin(a) >= -0.01 === front) L.push(a); }
    L.sort((a, b) => (front ? 1 : 1) * (sin(a) - sin(b))); for (const a of L) { const c = cos(a), z = sin(a), g = 1.18 * open - 0.24 * (1 - open), pt = (u, v) => { const e = R * (0.55 + 0.25 * open) + sin(g) * H * u + (1 - open) * 9 * sin(PI * u) , h = cos(g) * H * u * (1.1 + 0.25 * (1 - open)) + open * 7 * u * u, m = v * W * sin(PI * min(1, 0.2 + u * 0.8)) ** 0.8; return [x + (c * e - z * m) * s, y + (z * e + c * m) * K * s - h * s]; }, E = [0, 0.2, 0.45, 0.7, 0.9, 1], A = E.map((u) => pt(u, -1)), B = E.map((u) => pt(u, 1)), tip = pt(1, 0), base = pt(0, 0), lit = c < 0.1;
      const P = [...A, ...B.reverse()]; shape(p, P, front ? (lit ? C[3] : C[2]) : C[1], C[0]); p.poly([...E.map((u) => pt(u, 0)), ...[...E].reverse().map((u) => pt(u, -0.86))], front ? (lit ? C[4] : C[3]) : C[2]); p.line(...base, ...tip, front ? WHITE : C[3]); for (const v of [-0.5, 0.5]) p.line(...pt(0.3, v * 0.3), ...pt(0.8, v), front ? C[lit ? 3 : 4] : C[2]); p.px(...tip, WHITE); } }
}

/** The casket, foot at (x, y), 74 px tall at s = 1: a carved frame, a sleeper of ice on the lid, a crown of prisms.
 *  a tips it; lid false shows it empty; clear lets who is inside be seen. */
export function casket(p, x, y, s, C, { a = 0, lid = true, clear = false, dx = 0, bare = false } = {}) {
  if (s < 0.1) return; const at = placer(x, y, s, a), M = at.all, O = [[-11, -70], [11, -70], [21, -51], [14, 0], [-14, 0], [-21, -51]], Q = (k, d = 0) => M(O.map(([m, n]) => [m * k + d, (n + 38) * (k * 0.5 + 0.5) - 38 + (k < 1 ? 0 : 0)]));
  if (!dx || !lid) { for (const [m, h, g] of [[-10, 15, -0.5], [10, 14, 0.5], [-4, 22, -0.18], [5, 20, 0.2]]) prism(p, ...at(m, -68), h * s, 3.6 * s, a + g, C); sculpt(p, [mass(M([[-11, -70], [-4, -75], [18, -75], [28, -54], [21, -3], [14, 0], [14, -10]]), C, { tone: 1, w: 3 * s }), mass(Q(1), C, { tone: 2, w: 4 * s })], C[0]); if (!clear || !lid) p.poly(Q(0.78), C[0]); }
  if (!lid) return; const face = Q(0.98, dx); if (clear) { veil(p, face, (X, Y) => { const m = floor((X - x) * 0.16 + (Y - y) * 0.09 + 60) % 4; return [m === 0 ? C[4] : m < 2 ? C[3] : C[2], m === 0 ? 5 : 3]; }); p.polyline([...face, face[0]], C[0]); for (const k of [0.94, 0.8]) { const f = Q(k, dx); p.polyline([...f, f[0]], k > 0.9 ? C[4] : C[3]); } for (const [m, n] of [[-19, -51], [19, -51], [0, -68], [-12, -2], [12, -2]]) p.circle(...at(m * 0.96 + dx, n), 2 * s, C[4]); return; }
  const D = M.length ? (L) => at.all(L.map(([m, n]) => [m + dx, n])) : 0, T = [mass(face, C, { tone: 2, w: 3.4 * s }), mass(Q(0.8, dx), C, { tone: 1, w: 0 })], d = (m, n) => at(m + dx, n);
  // bare: only a great snowflake cut into the lid
  if (bare) { sculpt(p, T, C[0]); flake(p, ...d(0, -42), 16 * s, a + 0.52, C, { w: 1.4 }); for (const m of [-22, -16, -10]) p.line(...d(-9, m), ...d(9, m), C[3]); for (const [m, n] of [[-18, -51], [18, -51], [0, -67], [-12, -3], [12, -3]]) p.circle(...d(m, n), 2.2 * s, C[4]); return; }
  // the sleeper: hair, gown, folded arms
  for (const e of both) T.push(taper(D([[e * 3, -58], [e * 8, -48], [e * 7, -34]]), 3.4 * s, 1 * s, C, { tone: 2 })); T.push(mass(soft(D([[-6, -46], [6, -46], [6, -30], [9, -6], [-9, -6], [-6, -30]]), 1), C, { tone: 3, w: 4 * s, tex: (t, X, Y) => ((Y - y) / s > -26 && floor((X - x) / s / 3 + 30) % 2 ? max(0, t - 1) : t) }), orb(...d(0, -53.4), 5 * s, 6 * s, C, { tone: 3 })); for (const e of both) T.push(limb(D([[e * 4.4, -54], [e * 1.6, -53.6]]), 0.55 * s, one(C[0]), { edge: 0 }), taper(D([[e * 7, -44], [e * 8, -36], [-e * 1.5, -37]]), 2.4 * s, 1.7 * s, C, { tone: 3 })); T.push(limb(D([[-1.2, -49.6], [1.2, -49.6]]), 0.5 * s, one(C[1]), { edge: 0 }), limb(D([[-5, -58], [0, -60.6], [5, -58]]), 1 * s, C, { tone: 4 })); for (const [m, n] of [[-18, -51], [18, -51], [0, -67], [-12, -3], [12, -3]]) T.push(orb(...d(m, n), 2.2 * s, 2.2 * s, C, { tone: 4 })); sculpt(p, T, C[0]);
}

/** The snow queen, head at (x, y), 75 px: the muse's body in a gown of rime, a crown of long prisms, a cape of cold. */
export function snowQueen(p, x, y, s, o = {}) {
  if (s < 0.15) return; const ph = o.ph ?? 0, at = placer(x, y, s, o.lean ?? 0), M = at.all, T = []; for (const e of both) for (const [i, [m, n]] of [[34, 66], [26, 72], [17, 76]].entries()) T.push(limb(Array.from({ length: 8 }, (_, j) => { const u = j / 7; return at(e * (7 + (m - 7) * u ** 1.3) + 3 * u * sin(u * 4 - ph * TAU + i), 9 + (n - 9) * u); }), (u) => max(0.5, (4 + 8 * u) * (1 - u ** 6) * s), DEEPICE, { tone: 1 + i, tex: (t, d) => (d > 58 * s ? min(4, t + 1) : t) })); sculpt(p, T, DEEPICE[0]);
  for (const [m, h, g] of [[-6, 13, -0.95], [6, 13, 0.95], [-5, 19, -0.55], [5, 19, 0.55], [-2.4, 24, -0.2], [2.4, 24, 0.2], [0, 29, 0]]) prism(p, ...at(m, -5), h * s, 2.2 * s, (o.lean ?? 0) + g, RIME);
  muse(p, x, y, s, { D: GOWN, H: FAIR, V: DEEPICE, F: FAIR, ...o }); sculpt(p, [limb(M([[-5.4, -5.6], [0, -8.4], [5.4, -5.6]]), 1.3 * s, RIME, { tone: 4 }), orb(...at(0, -7.6), 1.7 * s, 1.9 * s, DEEPICE, { tone: 3 })], RIME[0]);
}

/** The frost giant from the front, down to his chest at y; 100 px across the shoulders at s = 1. fists in his own px. */
export function jotun(p, x, y, s, { hands = [[-40, 0], [40, 0]], ph = 0, roar = 0, C = DEEPICE, clip = 1e9 } = {}) {
  if (s < 0.1) return; const at = placer(x, y, s), M = at.all, T = [], j = roar * 6, ink = one(C[0]);
  for (const e of both) for (const [m, n, h, g] of [[40, -50, 24, 0.7], [31, -57, 30, 0.42], [22, -58, 22, 0.2]]) prism(p, ...at(e * m, n), h * s, 5 * s, e * g, RIME);
  const crag = (t, X, Y) => { const m = (X - x) / s, n = (Y - y) / s; return abs(sin(m * 0.19 + 1.6 * sin(n * 0.17))) < 0.07 ? max(0, t - 1) : t; };
  T.push(mass(soft(M([[-44, -50], [-22, -60], [0, -56], [22, -60], [44, -50], [40, -20], [28, 8], [-28, 8], [-40, -20]]), 1), C, { tone: 2, w: 13 * s, tex: crag })); for (const e of both) T.push(mass(soft(M([[e * 2, -44], [e * 27, -46], [e * 25, -28], [e * 3, -25]]), 1), C, { tone: 2, w: 7 * s })); for (const n of [-19, -9]) for (const e of both) T.push(mass(soft(M([[e * 1.6, n], [e * 13, n - 1], [e * 12, n + 7], [e * 1.6, n + 8]]), 1), C, { tone: 2, w: 3 * s }));
  // horns, head, brow, beard of icicles
  for (const e of both) T.push(limb(soft(M([[e * 9, -84], [e * 22, -88], [e * 29, -99], [e * 25, -112]]), 2, false), (u) => max(0.6, 5.4 * (1 - u) ** 0.8 * s), RIME, { tone: 2, tex: (t, d) => (floor(d / (3.4 * s)) % 3 ? t : max(0, t - 1)) }));
  T.push(mass(soft(M([[-12, -88], [0, -95], [12, -88], [14, -74], [9, -60 + j], [-9, -60 + j], [-14, -74]]), 1), C, { tone: 2, w: 6 * s }), mass(M([[-6.4, -68], [6.4, -68], [5, -62 + j], [-5, -62 + j]]), ink, { w: 0 })); for (const m of [-4, 0, 4]) T.push(mass(M([[m - 1.5, -68], [m + 1.5, -68], [m, -64]]), RIME, { tone: 4, w: 0 }));
  for (const [m, l] of [[-12, 17], [12, 17], [-8, 27], [8, 27], [-4, 21], [4, 23], [0, 34]]) T.push(taper(M([[m, -65 + j + abs(m) * -0.5], [m * 1.05 + sin(ph * TAU + m) * 0.8, -60 + l + j]]), 3.4 * s, 0.5 * s, RIME, { tone: abs(m) > 9 ? 2 : 3 })); for (const e of both) T.push(taper(M([[e * 1, -70], [e * 7, -70.6], [e * 12, -65]]), 2.4 * s, 1 * s, RIME, { tone: 3 }), mass(M([[e * 2.2, -78], [e * 10, -81], [e * 9.6, -76], [e * 3.4, -74.6]]), ink, { w: 0 }), orb(...at(e * 6.2, -77.4), 2 * s, 1.4 * s, one(WHITE), { edge: 0 }), mass(M([[e * 0.4, -77], [e * 12.6, -86], [e * 14, -81], [e * 9, -80.4], [e * 1, -75]]), RIME, { tone: 3, w: 2 * s })); T.push(mass(M([[-1.6, -80], [1.6, -80], [3, -71], [0, -69.6], [-3, -71]]), C, { tone: 3, w: 2 * s }));
  sculpt(p, T, C[0], { clip }); for (const e of both) p.glow(...at(e * 6.2, -77.4), 9 * s, C[4], 0.6);
  for (const e of both) { const [m, n] = hands[e < 0 ? 0 : 1], A = [e * 42, -42], d = hypot(m - A[0], n - A[1]), b = [(A[0] + m) / 2 + e * max(3, 22 - d * 0.2), (A[1] + n) / 2 + max(0, 14 - d * 0.16)], Q = [taper(M([A, b]), 11 * s, 9 * s, C, { tone: 2, tex: crag }, 0), taper(M([b, [m, n]]), 10 * s, 7 * s, C, { tone: 2 }, 0), limb(M([[lerp(b[0], m, 0.5), lerp(b[1], n, 0.5)], [lerp(b[0], m, 0.82), lerp(b[1], n, 0.82)]]), 9.4 * s, RIME, { tone: 2 }), orb(...at(e * 43, -45), 14 * s, 12 * s, C, { tone: 2 }), mass(soft(M([[m - 9, n - 8], [m + 9, n - 8], [m + 10, n + 6], [m - 10, n + 6]]), 1), C, { tone: 2, w: 4 * s })]; for (const i of [-1.5, -0.5, 0.5, 1.5]) Q.push(orb(...at(m + i * 4.8, n + 2), 3 * s, 5.4 * s, C, { tone: 3 })); sculpt(p, Q, C[0], { clip }); }
}

/** A lance of ice pointing right, its point at (x, y), 104 px long at s = 1: a twisted blade, a flake for a guard, a tail of prisms. */
export function iceLance(p, x, y, s, C, ph) {
  if (s < 0.1) return; const at = (m, n) => [x + m * s, y + n * s]; for (const e of both) for (const [m, l, g] of [[-88, 24, 0.5], [-80, 20, 0.85]]) prism(p, ...at(m, e * 2), l * s, 3.6 * s, -PI / 2 + e * g, C);
  const M = (L) => L.map(([m, n]) => at(m, n)); sculpt(p, [limb(M([[-100, 0], [-62, 0]]), 2.6 * s, C, { tone: 2, tex: (t, d) => (floor(d / 3) % 3 ? t : max(0, t - 1)) }), mass(M([[0, 0], [-18, -5.6], [-60, -9], [-66, 0], [-60, 9], [-18, 5.6]]), C, { tone: 3, w: 4 * s, tex: (t, X, Y) => { const m = (X - x) / s, n = (Y - y) / s, q = sin(m * 0.26 + n * 0.32 + ph * TAU); return q > 0.72 ? 4 : q > 0.45 ? 1 : n > 1 ? max(1, t - 1) : t; } })], C[0]);
  for (const e of both) { prism(p, ...at(-58, e * 6), 22 * s, 4 * s, PI / 2 + e * 1.0, C); prism(p, ...at(-60, e * 6), 28 * s, 5 * s, e < 0 ? -0.5 : PI + 0.5, C); prism(p, ...at(-36, e * 6), 14 * s, 2.8 * s, PI / 2 + e * 0.7, C); } sculpt(p, [orb(...at(-60, 0), 6 * s, 7 * s, C, { tone: 3 })], C[0]);
}

/** Curtains of light in the sky, w px to each side, their hems along y; k 0..1. */
export function aurora(p, x, y, w, h, C, t, k = 1) { if (k < 0.05) return; for (const i of [2, 1, 0]) { const g = i * 2.2, hem = (X) => y - i * 13 + 8 * sin(X / 24 + t * TAU + g) + 3 * sin(X / 10 - t * TAU + g); for (let X = floor(-w); X < w; X++) { const e = (1 - (X / w) ** 2) * k, fold = 0.5 + 0.5 * sin(X / 5 + 2 * sin(X / 17 + t * TAU) + i), B = hem(X), H = h * e * (0.5 + 0.5 * fold); if (H < 2) continue; for (let j = 0; j < H; j++) { const v = j / H; p.blend(x + X, B - j, C[v < 0.16 ? 4 : v < 0.5 ? 3 : 2], floor((1 - v) * (3 + 2 * fold) * min(1, e * 2) + 0.5) / 6); } } } }
