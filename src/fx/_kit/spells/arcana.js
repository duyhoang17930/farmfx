// The archmage and his book.
import { flat, limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { floor, min, PI, ramp, sin, soft, TAU } from "./kit.js";
import { chronos } from "./hours.js";

export const MAGE = ramp(["#1c1448", "#3a2888", "#6446c8", "#9c80f0", "#dccaff"]), LEATHER = ramp(["#2a1230", "#5a2450", "#8c3c68", "#c06c88", "#f0b0b8"]), PAGE = ramp(["#7c6480", "#b8a0a8", "#e4d4c4", "#fbf2dc", "#ffffff"]), GILD = ramp(["#6a3a24", "#b8742c", "#eab044", "#ffe08a", "#fffbe0"]);

/** The staff of the archmage: 100 px, middle at (x, y) along a, a cut star held in claws of gold at its head. */
export function magestaff(x, y, s, a, C) {
  const at = placer(x, y, s, a), M = at.all, T = [limb(M([[0, 50], [0, -34]]), 1.8 * s, LEATHER, { tone: 2, tex: (t, d) => (floor(d / (7 * s)) % 3 ? t : min(4, t + 1)) }), orb(...at(0, 50), 2.8 * s, 3 * s, GILD, { tone: 3 })];
  for (const e of [-1, 1]) T.push(limb(soft(M([[0, -33], [e * 9, -39], [e * 10, -50], [e * 4, -58]]), 2, false), (u) => (2.6 - 1.7 * u) * s, GILD, { tone: 2 }));
  T.push(mass(M([[0, -60], [3, -50], [8, -47], [3, -44], [0, -36], [-3, -44], [-8, -47], [-3, -50]]), C, { tone: 3, w: 3 * s })); return T;
}
/** The archmage, face at (x, y), 82 px to his hem at s = 1; staff [m, n, angle] where he holds it, in his px. */
export function archmage(p, x, y, s, C, ph, { staff = [26, 18, 0.1], hand = [-26, 16], sway = 0, a = 0 } = {}) {
  if (s < 0.15) return; const at = placer(x, y, s, a), [m, n, b] = staff, [X, Y] = at(m, n); chronos(p, x, y, s, { D: MAGE, G: GILD, hands: [hand, [m, n]], held: magestaff(X, Y, s, a + b, C), ph, sway, a, eye: C[4] });
  const u = X + sin(a + b) * 47 * s, v = Y - Math.cos(a + b) * 47 * s; p.glow(u, v, 26 * s, C[3], 0.7);
}
/** The great book, lying open in the air, 84 px across at s = 1; ph turns its leaves, C the light of its writing. */
export function grimoire(p, x, y, s, C, ph) {
  if (s < 0.1) return; const at = placer(x, y, s), M = at.all, T = [];
  for (const e of [-1, 1]) { T.push(mass(soft(M([[0, 14], [e * 20, 9], [e * 44, 13], [e * 40, -21], [e * 20, -26], [0, -19]]), 1), LEATHER, { tone: 2, w: 3 * s })); for (const n of [-19, 11]) T.push(mass(M([[e * 44, n + 3], [e * 36, n + 2], [e * 40 - e * (n < 0 ? 2 : 0), n - 5], [e * 42, n - 4]]), GILD, { tone: 3, w: 1.6 * s })); }
  for (const e of [-1, 1]) {
    for (const k of [2, 1, 0]) T.push(mass(soft(M([[0, 9 - k], [e * 18, 3 - k * 1.4], [e * 39, 8 - k * 1.4], [e * 36, -20 - k], [e * 18, -26 - k], [0, -20 - k]]), 1), PAGE, { tone: k ? 2 : 3, w: 5 * s }));
    const g = (X, Y) => { const u = Math.abs(X - x) / s, v = (Y - y) / s; return [u, v + 3.4 * sin(PI * min(1, u / 38)) ]; };
    T.push({ ...flat(M([[e * 5, 5], [e * 34, 5], [e * 32, -25], [e * 5, -25]]), C[2]), at: (X, Y) => { const [u, v] = g(X, Y); if (u < 6 || u > 32 || v < -17 || v > 6) return -9; const row = floor((v + 17) / 4); if (e < 0 && u > 11 && u < 27 && row < 4) { const d = Math.hypot((u - 19) * 0.9, v + 9.4); return Math.abs(d - 7) < 0.8 || Math.abs(Math.abs(u - 19) * 1.5 + (v + 9) - 4) < 0.9 ? C[2] : -9; } return (v + 17) % 4 < 1.3 && ((floor(u / 2) * 7 + row * 5) % 9) > 1 ? C[(row + floor(ph * 12)) % 5 ? 1 : 3] : -9; } });
  }
  // a leaf on its way over
  for (const o of [0, 0.5]) { const v = (ph + o) % 1, c = Math.cos(PI * v), h = sin(PI * v); T.push(mass(soft(M([[0, 7], [c * 20, 2 - 15 * h], [c * 37, 6 - 20 * h], [c * 35, -20 - 21 * h], [c * 19, -25 - 15 * h], [0, -21]]), 1), PAGE, { tone: 4, w: 3 * s })); }
  T.push(limb(M([[0, 12], [0, -20]]), 1.6 * s, GILD, { tone: 2 })); sculpt(p, T, LEATHER[0]); p.glow(x, y - 12 * s, 54 * s, C[3], 0.4);
}
/** A band of runes lying level round (x, y), rx by ry, h px high; the near half when front. turn in radians, n runes. */
export function runeBand(p, x, y, rx, ry, C, turn, front, { n = 16, h = 7 } = {}) {
  const N = 72; if (rx < 6) return;
  for (let i = 0; i < N; i++) { const a = i * TAU / N; if (sin(a) >= 0 !== front) continue; const b = a + TAU / N, X = x + Math.cos(a) * rx, Y = y + sin(a) * ry, X1 = x + Math.cos(b) * rx, Y1 = y + sin(b) * ry; for (const [o, c] of [[0, front ? 3 : 2], [-h, front ? 4 : 2]]) p.line(X, Y + o, X1, Y1 + o, C[c]); }
  for (let i = 0; i < n; i++) { const a = turn + i * TAU / n; if (sin(a) >= 0 !== front) continue; const X = x + Math.cos(a) * rx, Y = y + sin(a) * ry - h / 2, w = 2.2 * Math.abs(sin(a)) + 0.4, c = C[front ? 4 : 2], m = i % 4; p.line(X - w, Y - 2, X - w, Y + 2, c); if (m) p.line(X - w, Y - 2 + m, X + w, Y - 2, c); if (m !== 2) p.line(X + w, Y - 1, X + w, Y + 2, c); if (m > 1) p.line(X - w, Y + 1, X + w, Y + 1, c); }
}
