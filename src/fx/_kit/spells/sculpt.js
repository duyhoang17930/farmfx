// Figures made of several parts that read as one body. Each part (a limb, a plate, an orb) is lit as a round thing from
// the top left; where one lies over another the lower one is darkened along the seam; only the whole gets an outline.
// So a wolf is a wolf and not a jointed doll. Parts are listed from the back to the front.
import { abs, floor, hypot, max, min, round, sqrt, turb } from "./kit.js";

/** What at() of a part gives where the part is not. Not -1: that is plain white. */
export const OUT = -9;
const CAP = 280, tones = new Int8Array(CAP * CAP), ids = new Uint8Array(CAP * CAP), raw = new Uint32Array(CAP * CAP);
/** Steps up or down the ramp for a light of -1..1; a face turned to the viewer gets about 0.35, which is no step. */
const step = (l) => (l > 0.8 ? 2 : l > 0.52 ? 1 : l > -0.05 ? 0 : l > -0.62 ? -1 : -2);
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const box = (P, m = 0) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { a = min(a, x); b = min(b, y); c = max(c, x); d = max(d, y); } return [a - m, b - m, c + m, d + m]; };

// tex(tone, ...) of a part may return another tone 0..4, or a whole colour. edge: how much it darkens what it lies on.
/** A limb through pts, r px thick (or r(u)). tex(tone, s px along, l -1..1 across to the light, u). */
export function limb(pts, r, C, { tone = 2, tex, edge = 1 } = {}) {
  const R = typeof r === "function" ? r : () => r, N = pts.length - 1, S = new Float64Array(N * 6); let T = 0, m = 0;
  for (let i = 0; i < N; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = hypot(bx - ax, by - ay) || 1e-6; S.set([ax, ay, bx - ax, by - ay, T, n], i * 6); T += n; }
  for (let i = 0; i <= 8; i++) m = max(m, R(i / 8)); const far = (m * 1.4 + 1) ** 2; // beyond this no radius reaches
  return { C, edge, box: box(pts, m), at(x, y, f) {
    let b = 1, L = 0, D = 0;
    for (let i = 0; i < S.length; i += 6) { const px = x - S[i], py = y - S[i + 1], dx = S[i + 2], dy = S[i + 3], n = S[i + 5]; let k = (px * dx + py * dy) / (n * n); k = k < 0 ? 0 : k > 1 ? 1 : k; const ex = px - dx * k, ey = py - dy * k, e = ex * ex + ey * ey; if (e > far) continue; const s = S[i + 4] + k * n, q = max(0.3, R(s / T)), d = sqrt(e) / q; if (d < b) { b = d; D = s; L = -(ex * f * 0.6 + ey * 0.8) / q; } }
    if (b >= 1) return OUT; const t = max(0, min(4, tone + step(L * 0.95 + sqrt(1 - b * b) * 0.35))); return tex ? tex(t, D, L, D / T) ?? t : t;
  } };
}
/** A plate or a mass: a polygon that rounds off over w px at its sides. tex(tone, x, y, px from the side). */
export function mass(pts, C, { tone = 2, w = 4, tex, edge = 1 } = {}) {
  const N = pts.length, S = new Float64Array(N * 5); for (let i = 0, j = N - 1; i < N; j = i++) { const [ax, ay] = pts[j], dx = pts[i][0] - ax, dy = pts[i][1] - ay; S.set([ax, ay, dx, dy, dx * dx + dy * dy || 1], i * 5); }
  return { C, edge, box: box(pts), at(x, y, f) {
    if (!inside(pts, x, y)) return OUT; let b = 1e9, nx = 0, ny = 0;
    for (let i = 0; i < S.length; i += 5) { const px = x - S[i], py = y - S[i + 1], dx = S[i + 2], dy = S[i + 3]; let u = (px * dx + py * dy) / S[i + 4]; u = u < 0 ? 0 : u > 1 ? 1 : u; const ex = px - dx * u, ey = py - dy * u, d = ex * ex + ey * ey; if (d < b) { b = d; nx = ex; ny = ey; } }
    b = sqrt(b); const h = max(0, 1 - b / w), l = b ? (nx * f * 0.6 + ny * 0.8) / b : 0, t = max(0, min(4, tone + (w ? step(l * h * 0.95 + sqrt(1 - h * h) * 0.35) : 0))); return tex ? tex(t, x, y, b) ?? t : t;
  } };
}
/** An egg. tex(tone, nx, ny). */
export function orb(x, y, rx, ry, C, { tone = 2, tex, edge = 1 } = {}) {
  return { C, edge, box: [x - rx, y - ry, x + rx, y + ry], at(X, Y, f) { const a = (X - x) / rx, b = (Y - y) / ry, q = a * a + b * b; if (q >= 1) return OUT; const t = max(0, min(4, tone + step(-(a * f * 0.6 + b * 0.8) * 0.95 + sqrt(1 - q) * 0.35))); return tex?.(t, a, b) ?? t; } };
}
/** One flat colour, for eyes, mouths, teeth. */
export const flat = (pts, c, edge = 0) => ({ C: null, edge, box: box(pts), at: (x, y) => (inside(pts, x, y) ? c : OUT) });

let glow = null; const near = new Uint8Array(CAP * CAP), above = new Uint8Array(CAP * CAP);
/** Everything sculpted inside fn is alive with light: no outline, an edge that wavers, and light of the ramp C breaking out
 *  along it, `up` px deep where it faces the sky and thin below; vein: how much of the body shows seams of it. */
export function aglow(o, fn) { const old = glow; glow = { ph: 0, amp: 1.2, up: 3, vein: 0.05, ...o }; try { fn(); } finally { glow = old; } }
function lightUp(p, parts, ax, ay, w, h, { C, ph, amp, up, vein }) {
  for (let j = 0, n = 0; j < h; j++) for (let i = 0; i < w; i++, n++) { if (!ids[n]) { near[n] = above[n] = 0; continue; } above[n] = j ? min(200, above[n - w] + 1) : 1; near[n] = min(200, 1 + min(i ? near[n - 1] : 0, j ? near[n - w] : 0)); }
  for (let n = w * h - 1; n >= 0; n--) if (ids[n]) near[n] = min(near[n], 1 + min((n + 1) % w ? near[n + 1] : 0, n + w < w * h ? near[n + w] : 0));
  p.shade(ax - 2, ay - 2, ax + w + 2, ay + h + 2, (x, y) => {
    const q = turb(x, y, 7, ph), a0 = floor(x) - ax, b0 = floor(y) - ay, deep = a0 >= 0 && b0 >= 0 && a0 < w && b0 < h && near[b0 * w + a0] > 4, i = deep ? a0 : a0 + round(q * amp), j = deep ? b0 : b0 + round(turb(x + 60, y, 7, ph) * amp); if (i < 0 || j < 0 || i >= w || j >= h) return 0; const n = j * w + i, id = ids[n]; if (!id) return 0; if (tones[n] < 0) return raw[n];
    const u = above[n] / (up * (0.85 + 0.9 * q)), part = parts[id - 1]; if (near[n] < 2) return u <= 1.1 ? C[4] : C[2]; if (u > 0 && u < 0.55) return C[3]; if (u > 0 && u < 1.1) return C[2]; if (vein && near[n] > 2 && part.edge && abs(turb(x + 17, y + 5, 11, ph * 0.5)) < vein) return C[3];
    let e = 0; for (const m of [i ? ids[n - 1] : 0, i < w - 1 ? ids[n + 1] : 0, j ? ids[n - w] : 0, j < h - 1 ? ids[n + w] : 0]) if (m > id) e = max(e, parts[m - 1].edge); return part.C[max(0, min(4, tones[n] - e))];
  });
}
/** Draw the parts as one figure. ink: its outline (0 for none). clip: nothing is drawn below this y. */
export function sculpt(p, parts, ink, { clip = 1e9 } = {}) {
  parts = parts.filter(Boolean); if (!parts.length) return; const f = p.fx < 0 ? -1 : 1; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const { box: [a, b, c, d] } of parts) { x0 = min(x0, a); y0 = min(y0, b); x1 = max(x1, c); y1 = max(y1, d); } y1 = min(y1, clip);
  const ax = floor(x0) - 1, ay = floor(y0) - 1, w = min(CAP, Math.ceil(x1) + 1 - ax), h = min(CAP, Math.ceil(y1) + 1 - ay); if (h < 2 || w < 2) return; ids.fill(0, 0, w * h);
  // front to back, so a covered pixel is never worked out
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i], [a, b, c, d] = q.box, i0 = max(0, floor(a) - ax), i1 = min(w - 1, Math.ceil(c) - ax), j0 = max(0, floor(b) - ay), j1 = min(h - 1, Math.ceil(min(d, clip)) - ay); for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) { const n = j * w + k, Y = ay + j + 0.5; if (ids[n] || Y > clip) continue; const v = q.at(ax + k + 0.5, Y, f); if (v === OUT) continue; ids[n] = i + 1; if (v > 4 || v < 0) { raw[n] = v; tones[n] = -1; } else tones[n] = v; } }
  if (glow) return lightUp(p, parts, ax, ay, w, h, glow);
  p.shade(ax, ay, ax + w, ay + h, (x, y) => {
    const i = floor(x) - ax, j = floor(y) - ay, n = j * w + i; if (i < 0 || j < 0 || i >= w || j >= h) return 0; const id = ids[n], L = i ? ids[n - 1] : 0, R = i < w - 1 ? ids[n + 1] : 0, U = j ? ids[n - w] : 0, D = j < h - 1 ? ids[n + w] : 0;
    if (!id) return ink && (L || R || U || D) ? ink : 0; if (tones[n] < 0) return raw[n]; let e = 0; for (const m of [L, R, U, D]) if (m > id) e = max(e, parts[m - 1].edge); return parts[id - 1].C[max(0, min(4, tones[n] - e))];
  });
}
/** A placer: at(m, n) puts figure coordinates on the canvas; at.all does a whole list. */
export const placer = (x, y, s, a = 0) => { const c = Math.cos(a) * s, d = Math.sin(a) * s, at = (m, n) => [x + m * c - n * d, y + m * d + n * c]; at.all = (L) => L.map(([m, n]) => at(m, n)); return at; };
