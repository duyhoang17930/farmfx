// The powers themselves, for spells with nobody in them: a stream of water, wind or light along any path, a rock, a tear in
// the sky, a ball of plasma. With gas() and bolt() of kit.js they carry most of the combat spells.
import { abs, bolt, cos, floor, gas, hypot, K, lerp, max, min, noise2, PI, ramp, rand, round, sin, TAU, turb, WHITE } from "./kit.js";

export const WATER = ramp(["#123058", "#1c5c9c", "#3098d0", "#84dcec", "#f4ffff"]), AIR = ramp(["#2c5c60", "#58988c", "#98d0b8", "#d0f4dc", "#ffffff"]), DUST = ramp(["#5c5048", "#8c7c68", "#b8a888", "#dcd0b0", "#fbf4dc"]), VOID = ramp(["#08050e", "#140c20", "#241636", "#3c2858", "#64488c"]);

/** Something that flows along pts: long streaks that run with it, lit from above, its edge torn. r(u) its half width.
 *  ph how far it has flowed, in whole turns over a loop (negative: towards the first point). foam lights the edge, core the
 *  middle; tear how ragged; gap 0..1 opens holes between the streaks, so that what is behind shows. */
export function stream(p, pts, r, C, ph, { cell = 7, tear = 0.3, foam = 0, core = 0.5, gap = 0, tone = 0, long = 0.3 } = {}) {
  const R = typeof r === "function" ? r : () => r, n = pts.length - 1; let T = 0; const D = [0]; for (let i = 0; i < n; i++) D.push(T += hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])); if (T < 1) return;
  let ox = 0, oy = 0; for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = D[i + 1] - D[i]; if (l < 1e-3) continue; const nx = -(by - ay) / l, ny = (bx - ax) / l; if (!i) { ox = nx; oy = ny; } const m = max(1, Math.ceil(l / 0.6));
    for (let j = 0; j < m; j++) { const k = j / m, s = D[i] + l * k, w = R(s / T); if (w < 0.4) continue; const x = lerp(ax, bx, k), y = lerp(ay, by, k), qx = lerp(ox, nx, k), qy = lerp(oy, ny, k), h = max(1, Math.ceil(w / 0.6)); for (let q = -h; q <= h; q++) { const v = q / h, a = 0.62 * turb(v * w * 1.3 + 40, s * long, cell, -ph) + 0.38 * turb(v * w * 2.4, s * long * 2, cell, -ph * 2), e = abs(v) + tear * a; if (e > 1 || (gap && a < gap * 1.3 - 0.75)) continue; p.px(round(x + qx * v * w), round(y + qy * v * w), C[max(0, min(4, floor(2.3 + tone + 2 * a - 0.8 * v * qy + core * (1 - 2 * abs(v)) + (e > 0.8 ? foam : 0))))]); } }
    ox = nx; oy = ny;
  }
}
/** A stream wound round an upright axis; near picks the half in front of it. R(v), r(v) at the height v 0..1 of H. */
export function helix(p, x, y, H, R, r, C, ph, { turns = 2, n = 2, turn = 0, near, from = 0, to = 1, squash = K * 0.8, ...o } = {}) {
  const N = round(28 * turns), A = (s, v) => (s / n + v * turns - turn) * TAU, at = (s, v) => { const a = A(s, v); return [x + cos(a) * R(v), y - H * v + sin(a) * R(v) * squash]; };
  for (let s = 0; s < n; s++) { let run = [], v0 = from; const flush = (v1) => { if (run.length > 1) stream(p, run, (u) => { const v = lerp(v0, v1, u); return r(v) * max(0, min(1, (v - from) * 12 + 0.1, (to - v) * 9 + 0.1)); }, C, ph, o); run = []; };
    for (let j = 0; j <= N; j++) { const v = lerp(from, to, j / N), a = A(s, v), side = floor(a / PI), odd = side & 1; if (near === undefined) { run.push(at(s, v)); continue; }
      // where the band goes round the edge both halves are drawn right up to the turn, so that they meet
      if (j) { const b = floor(A(s, lerp(from, to, (j - 1) / N)) / PI); if (b !== side) { const w = (max(b, side) * PI / TAU - s / n + turn) / turns; if (run.length) { run.push(at(s, w)); flush(w); } if (!odd === near) { run = [at(s, w)]; v0 = w; } } } else v0 = from; if (!odd === near) run.push(at(s, v)); } flush(to); }
}
/** A boulder, r px, turned by a: lumps and cracks, lit from the top left. hot: a ramp for the light in its cracks. */
export function rock(p, x, y, r, a, C, hot) { if (r < 2) return; p.each(x - r * 1.2, y - r * 1.2, x + r * 1.2, y + r * 1.2, (X, Y, sx, sy) => { const u = (X - x) / r, v = (Y - y) / r, d = hypot(u, v), q = Math.atan2(v, u) - a, E = 1 + 0.1 * sin(q * 3) + 0.07 * sin(q * 5 + 1) + 0.03 * sin(q * 11); if (d > E) return; const c = cos(a), s = sin(a), z = Math.sqrt(max(0, 1 - (d / E) ** 2)), k = 1 / (0.6 + 0.4 * z), m = (u * c + v * s) * k * 2, n = (v * c - u * s) * k * 2, f = floor(noise2(m, n, 3) * 3.2) / 3, g = abs(noise2(m * 1.3, n * 1.3, 8)); if (g < 0.05) return p.put(sx, sy, hot ? hot[3] : C[0]); p.put(sx, sy, C[max(0, min(4, floor(2 + 1.5 * (0.5 * z - 0.55 * v - 0.4 * u) + 1.1 * f - (d > E * 0.93 && v > 0 ? 1 : 0))))]); }); }
/** A tear in the sky at (x, y), rx wide, ry high: smoke of the ramp S round an opening that burns with C. */
export function skyRift(p, x, y, rx, ry, C, S, t, k = 1, light = 1) { if (k < 0.04) return; const L = []; for (let i = 0; i < 26; i++) { const v = i / 25 * 2 - 1, w = Math.sqrt(1 - v * v * 0.94); for (const e of [-1, 1]) L.push([x + v * rx * k, y + e * ry * w * k * 0.9 + 3 * sin(i * 2.4 + t * TAU), (ry * 0.62 * w + 3) * k, 0.04]); L.push([x + v * rx * 0.86 * k, y + 2 * sin(i * 1.7), ry * 0.72 * w * k, light * (1.35 - 0.7 * abs(v))]); } gas(p, L, C, { S, ph: t * 2, cell: 12, amp: 8 }); p.glow(x, y, rx * k, C[2], 0.5 * light); }
/** A ball of plasma: a white heart in a boiling shell, arcs that leap off it. */
export function plasmaBall(p, x, y, r, C, t, b, { arcs = 5, reach = 2.4 } = {}) { if (r < 1.5) return; const L = [[x, y, r * 1.15, 1.45]]; for (let i = 0; i < 11; i++) { const a = i * TAU / 11 + t * TAU, q = r * (0.78 + 0.16 * sin(i * 3 + t * TAU * 3)); L.push([x + cos(a) * q, y + sin(a) * q, r * 0.5, 0.85]); } p.glow(x, y, r * 3.4, C[2], 0.65); gas(p, L, C, { ph: t * 4, cell: max(4, r * 0.5), amp: r * 0.35, full: 2.6 }); for (let i = 0; i < arcs; i++) { const a = (i + rand(i, b, 3)) * TAU / arcs, l = r * (1.3 + (reach - 1.3) * rand(i, b, 4)); bolt(p, x + cos(a) * r * 0.9, y + sin(a) * r * 0.9, x + cos(a + 0.3) * l, y + sin(a + 0.3) * l, C, b * 3 + i, { w: 1.6 + r * 0.08, jag: 5, fork: 0.9, end: 0.1 }); } }
/** A sharp cut through (x, y) along a, l px each way, w wide: it opens, and thins to nothing as k falls to 0. */
export function slash(p, x, y, a, l, w, C, k = 1, bend = 0) { if (k <= 0.03) return; const c = cos(a), s = sin(a); for (const [m, q] of [[1, 1], [0.7, 2], [0.45, 3], [0.2, 4]]) { const A = [], B = []; for (let i = 0; i <= 16; i++) { const v = i / 8 - 1, h = w * k * m * (1 - v * v) * 0.5, o = bend * (1 - v * v); A.push([x + c * l * v - s * (o + h), y + s * l * v + c * (o + h)]); B.unshift([x + c * l * v - s * (o - h * 0.6), y + s * l * v + c * (o - h * 0.6)]); } p.poly([...A, ...B], C[q]); } }
/** Puffs of a wave that rolls right: its crest at x, h high, w deep behind. For gas(). */
export const surge = (x, h, w, t, depth = 22) => { const L = []; for (let i = 0; i < 44; i++) { const z = (i % 4 - 1.5) / 1.5, v = floor(i / 4) / 10, y = z * depth; L.push([x - w * v + 5 * sin(i * 2.4 + t * TAU * 3), y - h * (1 - v) ** 1.6 * (0.4 + 0.6 * rand(i, 1, 2)), (h * 0.2 + 5) * (1 - 0.55 * v), 1.25 - 0.75 * v]); } for (let i = 0; i < 16; i++) { const u = i / 15, a = -PI * 0.5 + u * 2.2; L.push([x + 4 + cos(a) * h * 0.34, y0(h, a), h * (0.17 - 0.08 * u), 1.15 - 0.5 * u]); } return L; };
const y0 = (h, a) => -h * 0.66 + sin(a) * h * 0.36;
export { WHITE };
