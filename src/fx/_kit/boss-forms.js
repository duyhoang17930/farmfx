// What the bosses are built from: a figure of sculpted parts that read as one body (spells/sculpt.js), a skeleton for the
// things that stand on two legs, and rock, crystal and horn to hang on it. Everything is laid out facing right; the
// figure mirrors itself. Light always comes from the top left.
import { hex, noise2, ramp, rand, TAU } from "../../core/index.js";
import { soft } from "./forge.js";
import { flat, limb, mass, orb, OUT, sculpt } from "./spells/sculpt.js";

export const { sin, cos, max, min, round, PI, floor, abs, hypot, atan2, sqrt } = Math;
export const R = (...c) => ramp(c), INK = hex("#160f1e");
export const FIRE = R("#5a1626", "#b02c30", "#f0622e", "#ffae48", "#fff2b0"), ICE = R("#243a72", "#3c80b8", "#6cc8e4", "#b4f2f4", "#ffffff"), GOLD = R("#5a3024", "#a4642a", "#dc9c36", "#ffd45c", "#fff6bc");
export const BONE = R("#3e3040", "#84706e", "#c0ac90", "#ecdfba", "#fffbea"), HORN = R("#22161e", "#4a3438", "#80625a", "#b89c80", "#ecdcb8"), STEEL = R("#262a3e", "#4c566e", "#7e8ca2", "#b4c2ca", "#f0f4ec");
export const MOSS = R("#1a3432", "#2f5e3a", "#4f8c42", "#86b84a", "#cce474"), BARK = R("#2c1c26", "#54342e", "#7c5038", "#a87648", "#d8ac70"), HIDE = R("#2c1a26", "#523234", "#7e5044", "#aa7a58", "#d8ac7c"), CRIMSON = R("#3a1230", "#701e3e", "#ac3244", "#dc5848", "#ff966a");
export const mix = (a, b, u) => a + (b - a) * u, mixP = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const LX = -0.55, LY = -0.72;

/** A boulder with broken faces. */
export function crag(x, y, rx, ry, C, { seed = 1, n = 9, tone = 2, edge = 1, tex, f = 1 } = {}) {
  const rad = Array.from({ length: n }, (_, i) => 0.9 + 0.2 * rand(i, seed, 5)), off = rand(3, seed, 9) * 0.6;
  return { C, edge, box: [x - rx * 1.1, y - ry * 1.1, x + rx * 1.1, y + ry * 1.1], at(X, Y) {
    const nx = (X - x) / rx, ny = (Y - y) / ry, a = ((atan2(ny, nx * f) / TAU + 1 + off) % 1) * n, i = floor(a) % n, u = a - floor(a), r0 = rad[i], r1 = rad[(i + 1) % n], w = TAU / n;
    // the straight side between two corners
    const edgeR = (r0 * r1 * sin(w)) / (r0 * sin(u * w) + r1 * sin((1 - u) * w)), d = hypot(nx, ny) / edgeR; if (d >= 1) return OUT;
    const m = ((i + 0.5) / n - off) * TAU, ex = cos(m) * f, ey = sin(m), top = d < 0.5 + 0.16 * rand(i, seed, 8), l = top ? 0.34 - nx * 0.34 - ny * 0.42 : ex * LX + ey * LY + 0.08;
    let t = tone + (l > 0.62 ? 2 : l > 0.26 ? 1 : l > -0.22 ? 0 : l > -0.7 ? -1 : -2); if (!top && u < 0.09 && rand(i, seed, 4) > 0.55) t -= 1; if (noise2(X * 0.5 * f + seed * 9, Y * 0.5) > 0.86) t -= 1;
    t = max(0, min(4, t)); return tex?.(t, nx * f, ny) ?? t; } };
}
/** A spear of crystal from its foot (x, y) to its point (tx, ty), w px to each side at its widest. */
export function spear(x, y, tx, ty, w, C, { tone = 2, edge = 1, at = 0.62 } = {}) {
  const L = hypot(tx - x, ty - y) || 1, ux = (tx - x) / L, uy = (ty - y) / L, side = -uy * LX + ux * LY > 0 ? 1 : -1;
  return { C, edge, box: [min(x, tx) - w, min(y, ty) - w, max(x, tx) + w, max(y, ty) + w], at(X, Y) {
    const s = ((X - x) * ux + (Y - y) * uy) / L, d = ((X - x) * -uy + (Y - y) * ux) * side; if (s < 0 || s > 1) return OUT; const r = s < at ? mix(w * 0.62, w, s / at) : w * (1 - (s - at) / (1 - at)); if (abs(d) > r) return OUT; const q = d / w;
    return max(0, min(4, tone + (s > at && q > -0.1 ? 1 : 0) + (q > 0.34 ? 1 : q > -0.12 ? 0 : -1) + (abs(q - 0.34) < 0.12 ? 1 : 0))); } };
}
/** The joint between S and H of two bones a and b long; bend picks the side it folds to. */
export function joint(S, H, a, b, bend = 1) {
  const dx = H[0] - S[0], dy = H[1] - S[1], D = max(1, hypot(dx, dy)), d = min(D, a + b - 0.1), k = (a * a - b * b + d * d) / (2 * d), h = sqrt(max(0, a * a - k * k)) * bend; return [S[0] + (dx * k - dy * h) / D, S[1] + (dy * k + dx * h) / D];
}

/** Collects parts from back to front; done() draws them as one body. */
export function figure(p, s) {
  const f = s.f, X = (P) => P.map(([x, y]) => [x * f, y]), T = [], turn = (o) => (o?.tex && f < 0 ? { ...o, tex: (t, x, y, d) => o.tex(t, -x, y, d) } : o);
  const g = { p, s, T, f,
    limb: (P, r, C, o) => T.push(limb(soft(X(P), 2, false), r, C, o)), rod: (P, r, C, o) => T.push(limb(X(P), r, C, o)),
    mass: (P, C, o) => T.push(mass(soft(X(P), o?.k ?? 2), C, turn(o))), plate: (P, C, o) => T.push(mass(X(P), C, turn(o))),
    orb: (x, y, rx, ry, C, o) => T.push(orb(x * f, y, rx, ry, C, turn(o))), flat: (P, c, e) => T.push(flat(X(P), c, e)), dot: (x, y, r, c, ry = r) => { const o = orb(x * f, y, r, ry, null, { edge: 0 }), at = o.at; o.at = (a, b, q) => (at(a, b, q) === OUT ? OUT : c); T.push(o); },
    crag: (x, y, rx, ry, C, o) => T.push(crag(x * f, y, rx, ry, C, { ...o, f })), spear: (x, y, tx, ty, w, C, o) => T.push(spear(x * f, y, tx * f, ty, w, C, o)),
    seam: (P, r, C, c = 4) => T.push(limb(X(P), (u) => max(0.6, r * (1 - 0.6 * u)), C, { edge: 0, tex: () => c })),
    done: (ink = INK) => { sculpt(p, T.splice(0), ink); }, light: (x, y, r, c, k) => s.lights?.push([x * f, y, r, c, k]), under: (fn) => fn(f) };
  return g;
}
/** Horn, claw, tusk or spike: a tapering curve. */
export const spike = (g, P, r, C = HORN, o) => g.limb(P, (u) => max(0.45, r * (1 - u) ** 0.8), C, o);
/** Claws from a paw at (x, y), pointing along a. */
export const talons = (g, x, y, a, n, spread, len, r = 1.6, C = BONE) => { for (let i = 0; i < n; i++) { const q = (i / max(1, n - 1) - 0.5) * 2, b = a + q * 0.35, X = x - sin(a) * q * spread, Y = y + cos(a) * q * spread; spike(g, [[X, Y], [X + cos(b) * len * 0.6, Y + sin(b) * len * 0.6], [X + cos(b + 0.4) * len, Y + sin(b + 0.4) * len]], r, C, { tone: 3 }); } };

/**
 * Where the joints of something on two legs are. o: sw half the shoulders, sh their height, hip, hw half the hips,
 * a1, a2 the bones of the arm, rest how high the hands hang, out how far out. s.k: a blow, -1 drawn back to 1 landed;
 * s.kind: "melee" (the near arm comes down), "heavy" (both do) or "ranged" (the near arm is thrust out).
 */
export function bones(s, o) {
  const { side, back, ph, wind, go, k, kind } = s, up = max(0, -k), hit = max(0, k), w = sin(ph * TAU) * go, lift = cos(ph * TAU) * go;
  const lean = side ? hit * 9 - up * 6 : 0, dip = wind * 1.3 + hit * 5 - up * 3 + abs(w) * 1.6, sh = -o.sh + dip, d = o.deep ?? 0.42;
  const N = side ? [-o.sw * d + lean, sh] : [o.sw, sh], F = side ? [o.sw * d * 1.25 + lean, sh - 1] : [-o.sw, sh], out = o.out ?? 5, rest = o.rest ?? 24;
  const goTo = (S, a, live) => {
    const r = side ? [S[0] + out + (a > 0 ? -6 : 6) * w * 1.2, -rest + wind * 1.5] : [S[0] + a * out, -rest + wind * 1.5 - a * w * 4]; if (!live) return side ? r : [r[0] + a * hit * 3, r[1] - hit * 3 - up * 3];
    const U = kind === "ranged" ? (side ? [S[0] - 10, sh + 8] : [S[0] + a * 8, sh + 4]) : side ? [S[0] - 14, sh - 28] : [S[0] + a * 9, sh - 28], H = kind === "ranged" ? (side ? [S[0] + 44, sh + 2] : back ? [S[0] - a * 4, sh - 22] : [S[0] - a * 10, sh + 24]) : side ? [S[0] + 42, -8] : back ? [S[0] - a * 12, sh - 10] : [S[0] - a * 14, -3];
    return k < 0 ? mixP(r, U, up) : mixP(r, H, hit); };
  const hN = goTo(N, 1, true), hF = goTo(F, -1, kind === "heavy"), eN = joint(N, hN, o.a1, o.a2, side ? 1 : -1), eF = joint(F, hF, o.a1, o.a2, side ? 1 : 1);
  const hipY = -o.hip + dip * 0.6, HN = side ? [-3 + lean * 0.4, hipY] : [o.hw * 0.7, hipY], HF = side ? [5 + lean * 0.4, hipY] : [-o.hw * 0.7, hipY], fN = side ? [-11 + 12 * w - hit * 5, -max(0, lift) * 5] : [o.hw, -max(0, w) * 5], fF = side ? [13 - 12 * w + hit * 6, -max(0, -lift) * 5] : [-o.hw, -max(0, -w) * 5];
  return { N, F, hN, hF, eN, eF, HN, HF, fN, fF, kN: joint(HN, fN, o.hip * 0.56, o.hip * 0.56, side ? -1 : -0.5), kF: joint(HF, fF, o.hip * 0.56, o.hip * 0.56, side ? -1 : 0.5), lean, dip, sh, up, hit, head: side ? [o.sw * 0.42 + lean * 1.3 + (o.hunch ?? 0), sh] : [0, sh + (o.hunch ?? 0) * 0.4] };
}

/** A wing of skin on the arm root - elbow - wrist, its fingers running out to tips; M is the skin. */
export function skinWing(g, root, elbow, wrist, tips, C, M, { tone = 2, foot = [root[0], root[1] + 16], r = 3.6 } = {}) {
  const E = [root, elbow, wrist]; tips.forEach((q, i) => { if (i) { const o = tips[i - 1]; E.push([mix((o[0] + q[0]) / 2, wrist[0], 0.24), mix((o[1] + q[1]) / 2, wrist[1], 0.24)]); } E.push(q); }); const last = tips.at(-1); E.push([mix((last[0] + foot[0]) / 2, wrist[0], 0.16), mix((last[1] + foot[1]) / 2, wrist[1], 0.16)], foot);
  const ray = (X, Y) => { let b = 1e9; for (const q of [...tips, foot]) { const dx = q[0] - wrist[0], dy = q[1] - wrist[1], k = max(0, min(1, ((X - wrist[0]) * dx + (Y - wrist[1]) * dy) / (dx * dx + dy * dy || 1))); b = min(b, hypot(X - wrist[0] - dx * k, Y - wrist[1] - dy * k)); } return b; };
  g.plate(E, M, { w: 0, tone, tex: (t, X, Y, e) => { const d = ray(X, Y), q = d + 1.4 * sin(X * 0.3 + Y * 0.2); return max(0, min(4, tone + (e < 1.4 ? -1 : d < 2.4 ? -1 : q > 9 ? 1 : q > 5 ? 0 : 0) - (hypot(X - root[0], Y - root[1]) < 14 ? 1 : 0))); } });
  for (const q of tips.slice(1)) g.rod([wrist, [(wrist[0] + q[0]) / 2, (wrist[1] + q[1]) / 2 - 2], q], (u) => max(0.6, r * 0.55 * (1 - 0.7 * u)), C, { tone, edge: 0 });
  g.rod([wrist, tips[0]], (u) => max(0.7, r * 0.72 * (1 - 0.75 * u)), C, { tone: tone + 1 }); g.limb([root, elbow, wrist], (u) => r * (1.25 - 0.55 * u), C, { tone: tone + 1 }); spike(g, [wrist, [wrist[0] + 1, wrist[1] - 5], [wrist[0] + 5, wrist[1] - 10]], r * 0.62, BONE, { tone: 3 });
}
/** Turned coordinates about (x, y): at(m, n) with a the angle, clockwise. */
export const turned = (x, y, a, k = 1) => { const c = cos(a) * k, d = sin(a) * k, at = (m, n) => [x + m * c - n * d, y + m * d + n * c]; at.all = (L) => L.map(([m, n]) => at(m, n)); return at; };
