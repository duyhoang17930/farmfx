// Roofs for the buildings of art.js box(): a wall block seen from the front and a little from the right, whose depth
// runs up and to the right. Every roof here is built over that same block: it overhangs the walls, covers their whole
// top, and shows its right hand side, so walls and roof read as one body.
import { rand, ramp } from "../../core/index.js";

export const TILE = ramp(["#46232f", "#7a3839", "#a84f40", "#c97350", "#eba676"]), SLATE = ramp(["#262d40", "#414f66", "#5f7288", "#879bab", "#bccbd2"]),
  MOSSY = ramp(["#26352f", "#415640", "#5f774b", "#86995c", "#bac686"]), PLUM = ramp(["#33253d", "#543c5c", "#775678", "#9f7b96", "#d0b0bd"]), STRAW = ramp(["#4e3a2c", "#806040", "#ae8850", "#d2b06c", "#f0d898"]),
  BARK = ramp(["#33222a", "#553a35", "#7a5342", "#a07353", "#cb9f74"]);
const { floor, hypot, max, min, abs } = Math;

/**
 * One slope: eave A to B, ridge D to C (C and D may be one point). Courses run along the eave, joints across it.
 * kind: tiles, seams (sheet metal), straw or glass. tone: 2 faces us and the light, 1 is turned away.
 */
export function slope(p, [A, B, c, D], C, { kind = "tiles", tone = 2, seed = 1 } = {}) {
  const L = hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, far = (q) => abs((q[0] - A[0]) * uy - (q[1] - A[1]) * ux), H = max(far(c), far(D)), step = kind === "straw" ? 5 : 4, at = (i) => C[max(0, min(4, i))];
  p.poly([A, B, c, D], (x, y) => {
    const v = far([x, y]), s = (x - A[0]) * ux + (y - A[1]) * uy, k = floor(v / step), r = v - k * step, lit = v / H > 0.72 ? 1 : 0;
    if (kind === "glass") return at(((s - v * 0.6) % 19 + 19) % 19 < 4 ? tone + 2 : tone + lit);
    if (kind === "seams") return at(floor(s) % 6 === 0 ? tone - 1 : floor(s) % 6 === 1 ? tone + 1 : tone);
    if (kind === "straw") return at(r < 1.1 ? tone - 1 : rand(floor(s), k, seed) > 0.7 ? tone + 1 : rand(floor(s), k + 9, seed) < 0.22 ? tone - 1 : tone);
    const u = floor(s + (k & 1) * 3), own = rand(floor(u / 6), k, seed);
    return at(r < 1 || (((u % 6) + 6) % 6 === 0 && r < 3) ? tone - 1 : own > 0.8 || r > step - 1 && own > 0.45 ? tone + 1 : tone);
  });
}
const edge = (p, pts, c) => p.polyline(pts, c);
/** The eave board: a dark lip with a lit upper edge under the lowest course. */
const lip = (p, a, b, C) => { p.line(a[0], a[1], b[0], b[1], C[0]); p.line(a[0], a[1] - 1, b[0], b[1] - 1, C[3]); };

/**
 * A roof over the block whose front runs x0..x1 with its wall top at y and its depth d. rise: height of the ridge above
 * the wall top; e: overhang; C: roof ramp; wall: ramp of the wall that shows in a gable.
 *  eaves  ridge along the front, a gable on the right     hip     four slopes; inset shortens the ridge
 *  front  a gable faces us, ridge running back            shed    one slope rising to the back
 *  spire  a pyramid                                       gambrel a barn gable with a broken slope
 */
export function roof(p, form, { x0, x1, y, d, rise, e = 3, C, wall, inset = 12, kind = "tiles", seed = 1, gable } = {}) {
  const o = { kind, seed }, ey = y + 3, h2 = d / 2, m = (x0 + x1) / 2, top = y - rise;
  if (form === "eaves") {
    const A = [x0 - e, ey], B = [x1 + e, ey], R = [x1 + e + h2, top - h2], L = [x0 - e + h2, top - h2], back = [x1 + d + e, ey - d + 1];
    p.poly([[x1 - 1, y + 1], [x1 + d, y - d], [x1 + d, y - d - 2], [x1 + h2, top - h2 + 2]], wall[1]); p.line(x1 + d, y - d, x1 + d, y - d + 3, wall[0]);
    p.poly([R, back, [back[0] - 2, back[1] + 2], [R[0] - 2, R[1] + 3]], C[1]); edge(p, [R, back, [back[0] - 2, back[1] + 2]], C[0]);
    slope(p, [A, B, R, L], C, o); edge(p, [A, L, R, B], C[0]); lip(p, A, B, C); p.line(L[0] + 1, L[1] + 1, R[0] - 1, R[1] + 1, C[4]);
  } else if (form === "hip") {
    const A = [x0 - e, ey], B = [x1 + e, ey], K = [x1 + e + d, ey - d], i = min(inset, m - x0 + e - 1), R = [x1 + e - i + h2, top - h2], L = [x0 - e + i + h2, top - h2];
    slope(p, [B, K, R, R], C, { ...o, tone: 1 }); edge(p, [B, K, R], C[0]); slope(p, [A, B, R, L], C, o); edge(p, [A, L, R], C[0]); lip(p, A, B, C); p.line(B[0], B[1] - 1, K[0], K[1] - 1, C[2]);
    p.line(L[0], L[1] + 1, R[0], R[1] + 1, C[4]); p.line(B[0] - 1, B[1] - 2, R[0], R[1] + 1, C[3]); p.line(A[0] + 1, A[1] - 2, L[0], L[1] + 1, C[3]);
  } else if (form === "spire") {
    const A = [x0 - e, ey], B = [x1 + e, ey], K = [x1 + e + d, ey - d], T = [m + h2, top - h2];
    slope(p, [B, K, T, T], C, { ...o, tone: 1 }); edge(p, [B, K, T], C[0]); slope(p, [A, B, T, T], C, o); edge(p, [A, T], C[0]); lip(p, A, B, C); p.line(B[0], B[1] - 1, K[0], K[1] - 1, C[2]); p.line(B[0] - 1, B[1] - 2, T[0], T[1] + 1, C[3]); p.line(A[0] + 2, A[1] - 2, T[0], T[1] + 2, C[3]);
  } else if (form === "shed") {
    const A = [x0 - e, ey], B = [x1 + e, ey], R = [x1 + e + d, top - d], L = [x0 - e + d, top - d];
    p.poly([[x1 - 1, y + 1], [x1 + d, y - d], [x1 + d, top - d + 2]], wall[1]); p.line(x1 + d, y - d, x1 + d, top - d + 2, wall[0]);
    slope(p, [A, B, R, L], C, o); edge(p, [A, L, R, B], C[0]); lip(p, A, B, C); p.line(L[0] + 1, L[1] + 1, R[0] - 1, R[1] + 1, C[4]);
  } else {
    // front and gambrel: the outline of the gable from the left eave over the top to the right eave
    const G = form === "gambrel" ? [[x0 - e, ey], [x0 + (m - x0) * 0.2, y - rise * 0.6], [m - (m - x0) * 0.34, top], [m + (x1 - m) * 0.34, top], [x1 - (x1 - m) * 0.2, y - rise * 0.6], [x1 + e, ey]] : [[x0 - e, ey], [m, top], [x1 + e, ey]], b = ([x, q]) => [x + d, q - d];
    for (let i = floor(G.length / 2) - (form === "gambrel" ? 1 : 0); i < G.length - 1; i++) { const P = G[i], Q = G[i + 1], flat = P[1] === Q[1]; slope(p, [Q, b(Q), b(P), P], C, { ...o, tone: flat ? 3 : i === G.length - 2 && form === "gambrel" ? 1 : 2 }); edge(p, [P, b(P), b(Q), Q], C[0]); if (flat || form === "front") p.line(P[0] + 1, P[1], b(P)[0], b(P)[1] + 1, C[4]); }
    const inner = [[x0, y + 2], ...G.slice(1, -1), [x1, y + 2]]; p.poly(inner, (x, q) => gable ? gable(x, q) : floor(x - x0) % 4 === 0 ? wall[1] : wall[2]);
    p.line(x0, y + 2, x1 - 1, y + 2, wall[1]); for (let i = 1; i < G.length; i++) for (const [j, c] of [[-1, C[0]], [0, C[4]], [1, C[3]], [2, C[0]]]) p.line(G[i - 1][0], G[i - 1][1] + j, G[i][0], G[i][1] + j, i > G.length / 2 && c === C[4] ? C[3] : c);
  }
}

export const GLASS = ramp(["#34545f", "#5a8c94", "#86bab8", "#b4dcd0", "#effbf0"]), FRAME = ramp(["#4d5a62", "#8b9a9a", "#c3cdc4", "#e6ebdc", "#ffffff"]), BRICKS = ramp(["#3d2a2e", "#6b3a36", "#9a5045", "#c06e58", "#e3a07e"]);
/** A glasshouse on a brick footing: panes between pale bars, green things standing behind them, a pitched glass roof. */
export function glasshouse(p, { W, h, d, rise, G = GLASS, leaves, glint = 0, door = 6, open = false, bay = 8 }) {
  const foot = 6, base = (x, y) => { const r = floor((y + foot) / 3), q = (y + foot) % 3; return q < 1 || (floor(x) + (r & 1) * 3 + 60) % 6 === 0 ? BRICKS[1] : BRICKS[r ? 2 : 3]; };
  p.poly([[W, 0], [W + d, -d], [W + d, -d - h], [W, -h]], G[1]); p.poly([[W, 0], [W + d, -d], [W + d, -d - foot], [W, -foot]], BRICKS[1]);
  p.shade(-W, -h, W, -foot, (x, y) => G[((x - y * 0.7 + glint) % 23 + 23) % 23 < 3 ? 4 : y < -h * 0.7 ? 3 : 2]);
  // staging: two rows of plants, dimmed by the glass
  for (let x = -W + 5, i = 0; x < W - 3; x += bay / 2 + 1, i++) { const q = 5 + 5 * rand(i, 2, 5); p.ellipse(x, -foot - q * 0.45, 2.6, q * 0.5, leaves[1]); p.ellipse(x - 0.5, -foot - q * 0.6, 1.8, q * 0.34, leaves[i % 3 ? 2 : 3]); if (i % 4 === 1) p.px(x, -foot - q + 1, BRICKS[4]); }
  p.shade(-W, -foot, W, 0, base);
  for (let x = -W; x <= W; x += bay) { p.line(x, -h, x, -foot, FRAME[3]); if (x < W) p.line(x + 1, -h, x + 1, -foot, G[1]); } p.line(-W, -foot, W, -foot, FRAME[4]); p.line(-W, -h * 0.58, W, -h * 0.58, FRAME[2]);
  for (const q of [0.5, 1]) p.line(W + d * q, -d * q - foot, W + d * q, -d * q - h, FRAME[1]); p.line(W, -foot, W + d, -foot - d, FRAME[2]); p.line(W, -h * 0.58, W + d, -h * 0.58 - d, FRAME[1]);
  // the gable end and the slope
  const e = 2, ey = -h + 1, T = -h - rise - d / 2; p.poly([[W, -h], [W + d, -h - d], [W + d / 2, T + 1]], G[1]); p.line(W + d / 2, T, W + d / 2, -h - d / 2, FRAME[1]); p.line(W + d / 2 + e, T, W + d + e, -h - d + 1, FRAME[2]); p.line(W, -h, W + d, -h - d, FRAME[2]);
  const Q = [[-W - e, ey], [W + e, ey], [W + e + d / 2, T], [-W - e + d / 2, T]]; slope(p, Q, G, { kind: "glass", tone: 2 });
  for (let x = -W - e; x <= W + e; x += bay * (W + e) / W) p.line(x, ey, x + d / 2, T, FRAME[3]); const mid = (ey + T) / 2; p.line(-W - e + d / 4, mid, W + e + d / 4, mid, FRAME[2]);
  p.polyline([Q[0], Q[3], Q[2], Q[1]], FRAME[0]); p.line(Q[3][0] + 1, T + 1, Q[2][0] - 1, T + 1, FRAME[4]); p.line(Q[0][0], ey, Q[1][0], ey, FRAME[4]); p.line(Q[0][0], ey + 1, Q[1][0], ey + 1, FRAME[0]);
  if (door) { const H = h - 4; p.rect(-door, -H, door * 2, H, FRAME[0]); p.rect(-door + 1, -H + 1, door * 2 - 2, H - 1, open ? leaves[0] : G[3]); if (!open) { p.line(0, -H + 1, 0, -1, FRAME[2]); p.rect(-door + 1, -5, door * 2 - 2, 5, FRAME[2]); p.line(-door + 1, -H * 0.55, door - 2, -H * 0.55, FRAME[2]); p.px(2, -H * 0.4, FRAME[0]); } p.polyline([[-door, 0], [-door, -H], [door - 1, -H], [door - 1, 0]], FRAME[3]); }
}
