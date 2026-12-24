// The solid parts machines are put together from, seen like the rest of the field: the front, and the top leaning
// back. (x, y) is always the middle of a part's foot. C is a five step ramp; ph a loop phase, 0 to 1.
import { rand, ramp, TAU } from "../../core/index.js";
import { CREAM, GOLD, RED, STEEL, wave } from "./art.js";
import { ball, shape, slab, solid, tube } from "./forge.js";
import { cloud } from "./fx-bits.js";

export const IRON = ramp(["#262433", "#403d4e", "#5f5b6b", "#86818c", "#bdb6b4"]);
export const BRICK = ramp(["#482f3b", "#75463f", "#a5634b", "#c98962", "#ebb98a"]);
const EMBER = ramp(["#4c293c", "#94424a", "#cf6551", "#eda257", "#ffe68c"]);

export const AMBER = ramp(["#50303a", "#8f5a3e", "#c08648", "#e2b562", "#fbe19a"]);

/** Faces: (u, v, C) => colour or 0, with u, v in px from the top left of the face. */
export const FACES = {
  plain: () => 0,
  // upright boards with a wandering grain
  planks: (u, v, C) => { const i = Math.floor(u / 5), k = Math.floor(u) % 5; return k === 4 ? C[1] : k === 0 && rand(i, Math.floor(v / 6), 3) > 0.35 ? C[3] : k === 2 && rand(i, Math.floor(v / 4), 7) > 0.72 ? C[1] : 0; },
  boards: (u, v, C) => { const i = Math.floor(v / 4), k = Math.floor(v) % 4; return k === 3 ? C[1] : k === 0 ? C[3] : Math.floor(u + i * 9) % 23 === 0 ? C[1] : 0; },
  brick: (u, v, C) => { const j = Math.floor(v / 4), a = u + (j % 2) * 4, i = Math.floor(a / 8), r = rand(i, j, 5); return Math.floor(v) % 4 === 3 || Math.floor(a) % 8 === 7 ? C[1] : Math.floor(v) % 4 === 0 && r > 0.3 ? C[3] : r < 0.14 ? C[1] : 0; },
  stone: (u, v, C) => { const j = Math.floor(v / 6), a = u + (j % 2) * 5, i = Math.floor(a / 10), r = rand(i, j, 9); return Math.floor(v) % 6 === 5 || Math.floor(a) % 10 === 9 ? C[1] : Math.floor(v) % 6 === 0 || Math.floor(a) % 10 === 0 ? C[3] : r < 0.12 ? C[3] : 0; },
  // rolled plate: a broad soft shine across it
  plate: (u, v, C) => { const d = (u + v * 0.6) % 34; return d > 6 && d < 11 ? C[3] : 0; },
};

/** A cabinet: front w by h, its top d px deep and drawn in a little at the back. face: a name from FACES or a function. */
export function cab(p, x, y, w, h, d, C, face = "plain", T = C) {
  const f = typeof face === "function" ? face : FACES[face], L = x - w / 2, t = y - h;
  // patterns and edges are counted in pixels of the canvas, whatever size the machine is drawn at
  const k = p.k || 1, e = 1 / k;
  solid(p, L, t - d, L + w, y, (X, Y) => {
    const u = X - L, v = Y - t;
    if (u < 0 || u >= w || Y >= y || v < -d) return 0;
    if (v < 0) {
      const inset = Math.min(2, (-v / d) * 2.4);
      if (u < inset || u >= w - inset) return 0;
      return v > -e ? T[4] : v < -d + e ? T[2] : T[3];
    }
    if (v >= h - e && (u < e || u >= w - e)) return 0;
    if (v < e) return C[1];
    if (u < e) return C[3];
    if (u >= w - 2 * e) return C[1];
    return v >= h - e ? C[1] : (typeof face === "function" ? f(u, v, C) : f(u * k, v * k, C)) || C[2];
  }, C[0]);
}
/** A standing cylinder, r across and h high. rings: heights of the hoops, in ramp M. lid(nx, ny): colours its top. */
export function drum(p, x, y, r, h, C, { rings = [], M = STEEL, lid, taper = 0, wood = false } = {}) {
  const q = r * 0.36, t = y - h;
  const wide = r * Math.max(1, 1 - taper);
  solid(p, x - wide, t - q * Math.max(1, 1 - taper), x + wide, y + q, (X, Y) => {
    const v = (y - Y) / h, R = r * (1 - taper * Math.max(0, Math.min(1, v))), nx = (X - x) / R, qt = q * (1 - taper), ny = (Y - t) / qt;
    if (nx * nx + ny * ny < 1) return lid?.(nx, ny) || (nx * nx + ny * ny > 0.72 ? (ny < 0 ? C[2] : C[4]) : C[3]);
    if (Math.abs(nx) >= 1 || Y < t) return 0;
    const curve = Math.sqrt(1 - nx * nx) * q;
    if (Y > y + curve) return 0;
    const s = y + curve - Y, k = nx < -0.82 ? 2 : nx < -0.62 ? 3 : nx < -0.38 ? 4 : nx < -0.05 ? 3 : nx < 0.5 ? 2 : 1;
    for (const a of rings) if (s >= a && s < a + 2) return M[Math.max(1, s < a + 1 ? k - 1 : k)];
    if (wood && Math.floor((Math.asin(nx) / Math.PI + 0.5) * 9.99 * 3) % 3 === 0) return C[Math.max(1, k - 1)];
    return C[Math.min(k, wood ? 3 : 4)];
  }, C[0]);
}
/** A domed oven: courses of brick that follow the curve, or smooth daub. */
export function dome(p, x, y, rx, h, C, brick = true) {
  solid(p, x - rx, y - h, x + rx, y, (X, Y) => {
    const nx = (X - x) / rx, ny = (y - Y) / h;
    if (Y >= y || Math.abs(nx) ** 2.5 + ny ** 2.5 >= 1) return 0;
    const l = -nx * 0.6 + ny * 0.75, k = l > 0.86 ? 4 : l > 0.42 ? 3 : l > -0.18 ? 2 : 1;
    if (brick) {
      const z = p.k || 1, v = (y - Y + nx * nx * 3) * z, j = Math.floor(v / 5), a = Math.asin(Math.max(-1, Math.min(1, nx * 0.96))) * rx * 0.9 * z + 60 + (j % 2) * 4;
      if (Math.floor(v) % 5 === 0 || Math.floor(a) % 8 === 0) return C[Math.max(1, k - 1)];
      return C[Math.max(1, Math.min(4, k + (rand(Math.floor(a / 8), j, 4) < 0.16 ? -1 : 0)))];
    }
    return C[rand(Math.floor(X / 2) + 40, Math.floor(Y / 2) + 60, 6) < 0.05 ? Math.max(1, k - 1) : k];
  }, C[0]);
}
/** A firebox: a stone arch round a dark mouth, with flames when it is lit. */
export function mouth(p, x, y, w, h, ph, lit, C = STEEL, seed = 0) {
  const arch = (r, a) => (X, Y) => Math.abs(X - x) < r && (Y > a + r ? Y < y : Math.hypot(X - x, Y - a - r) < r);
  const out = arch(w / 2 + 2, y - h - 2), into = arch(w / 2, y - h);
  solid(p, x - w / 2 - 2, y - h - 2, x + w / 2 + 2, y, (X, Y) => {
    if (!out(X, Y)) return 0;
    if (into(X, Y)) return lit && Y > y - h * 0.45 ? EMBER[0] : IRON[0];
    const a = Math.floor((Math.atan2(Y - y + h * 0.5, X - x) / TAU + 1) * 16);
    return a % 2 ? C[2] : X < x ? C[4] : C[3];
  }, C[0]);
  p.rect(x - w / 2, y - 1, w, 1, IRON[1]);
  if (lit) fire(p, x, y - 1, w * 0.42, h * 0.82, ph, seed);
}
export function fire(p, x, y, r, h, ph, seed = 0) {
  for (const [c, k] of [[EMBER[2], 1], [EMBER[3], 0.74], [EMBER[4], 0.44]]) {
    const pts = [[x - r * k, y]];
    for (const [i, u] of [-0.72, -0.4, 0, 0.38, 0.72].entries()) pts.push([x + r * k * u, y - h * k * (i % 2 ? 0.42 : 0.72 + (i === 2 ? 0.2 : 0)) * (1 + 0.22 * wave(ph, 3 + (i % 2), rand(i, seed, 2)))]);
    pts.push([x + r * k, y]);
    shape(p, pts, c, 0);
  }
  p.glow(x, y - h * 0.4, r * 2 + 3, EMBER[3], 0.4);
}
/** Smoke or steam rising off (x, y). */
export function smoke(p, x, y, ph, seed = 1, C = CREAM, n = 4, far = 13) {
  const L = [];
  for (let i = 0; i < n; i++) { const u = (ph + i / n) % 1; L.push([x + Math.sin(u * 4 + seed) * 2.4 * u, y - u * far, 3.1 * Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.08)) ** 0.7]); }
  cloud(p, L, C, 0.72);
}
/** A chimney with a collar at its lip. */
export function stack(p, x, y, r, h, C = IRON) {
  drum(p, x, y, r, h, C);
  drum(p, x, y - h + 1, r + 1.4, 2, C, { lid: (nx, ny) => (nx * nx + ny * ny < 0.62 ? IRON[0] : 0) });
}
/** A toothed wheel turning. */
export function cog(p, x, y, r, C, ph, teeth = 8, dir = 1) {
  solid(p, x - r - 2, y - r - 2, x + r + 2, y + r + 2, (X, Y) => {
    const dx = X - x, dy = Y - y, d = Math.hypot(dx, dy), a = (((Math.atan2(dy, dx) / TAU - ph * dir) * teeth) % 1 + 1) % 1;
    if (d > r + (a < 0.5 ? 1.8 : 0)) return 0;
    if (d < r * 0.22) return IRON[0];
    const l = (-dx - dy) / (d || 1);
    if (d < r * 0.45) return C[l > 0 ? 4 : 2];
    if (d < r * 0.62) return C[1];
    return C[l > 0.6 ? 4 : l > -0.5 ? 3 : 2];
  }, C[0]);
}
/** A spoked wheel: tyre, spokes, hub. */
export function spoked(p, x, y, r, C, ph, n = 6, thick = 2) {
  solid(p, x - r, y - r, x + r, y + r, (X, Y) => {
    const dx = X - x, dy = Y - y, d = Math.hypot(dx, dy);
    if (d >= r) return 0;
    const l = (-dx - dy) / (d || 1);
    if (d > r - thick) return C[l > 0.5 ? 4 : l > -0.7 ? 3 : 2];
    if (d < Math.max(1.6, r * 0.2)) return C[l > 0 ? 4 : 2];
    const a = (((Math.atan2(dy, dx) / TAU - ph) * n + 0.5) % 1 + 1) % 1 - 0.5;
    return Math.abs(a / n) * TAU * d < 0.8 ? C[2] : 0;
  }, C[0]);
}
/** A round saw blade. */
export function blade(p, x, y, r, ph, cut = 99) {
  solid(p, x - r - 1, y - r - 1, x + r + 1, y + r + 1, (X, Y) => {
    const dx = X - x, dy = Y - y, d = Math.hypot(dx, dy), a = (((Math.atan2(dy, dx) / TAU - ph) * 12) % 1 + 1) % 1;
    if (Y > cut || d > r - 1 + a * 2) return 0;
    if (d < 1.2) return IRON[0];
    if (d < 3) return RED[dx + dy < 0 ? 3 : 2];
    const s = Math.atan2(dy, dx) + 2.4;
    return d > r - 2 ? STEEL[4] : Math.abs(Math.sin(s)) < 0.32 ? STEEL[4] : dx + dy < 0 ? STEEL[3] : STEEL[2];
  }, STEEL[0]);
}
/** A dial with a needle, v from -1 to 1. */
export function gauge(p, x, y, r, v, M = GOLD) {
  ball(p, x, y, r + 1.2, r + 1.2, M);
  p.circle(x, y, r, CREAM[4]);
  const a = -Math.PI / 2 + v * 1.9;
  p.line(x, y, x + Math.cos(a) * (r - 0.6), y + Math.sin(a) * (r - 0.6), RED[2]);
}
export function bulb(p, x, y, lit, C = GOLD) {
  ball(p, x, y, 2.2, 2.2, lit ? C : IRON, { bias: lit ? 0.3 : 0 });
  if (lit) p.glow(x, y, 6, C[3], 0.4);
}
export function rivets(p, pts, C = STEEL) { for (const [x, y] of pts) { p.px(x, y, C[4]); p.px(x + 1, y + 1, C[0]); } }
/** A table: a thick top in planks on square legs with a stretcher. */
export function table(p, w, h, C, d = 8) {
  for (const a of [-1, 1]) slab(p, [[a * (w / 2 - 4) - 2, -h + 2], [a * (w / 2 - 4) + 2, -h + 2], [a * (w / 2 - 4) + 2, 1], [a * (w / 2 - 4) - 2, 1]], C, { w: 1, tone: 1 });
  p.rect(-w / 2 + 6, -4, w - 12, 2, C[1]);
  cab(p, 0, -h + 4, w, 4, d, C, "boards");
}
/** A low stone or iron footing. */
export function footing(p, w, C = STEEL, h = 5, d = 5) { cab(p, 0, 2, w, h, d, C, C === IRON ? "plain" : "stone"); }
/** The sawn end of a log. */
export function logEnd(p, x, y, r, C) { ball(p, x, y, r, r, C, { mark: (nx, ny) => { const d = Math.hypot(nx, ny); return d > 0.78 ? C[1] : d < 0.2 || (d > 0.42 && d < 0.56) ? C[2] : C[4]; } }); }
export function ingot(p, x, y, C, w = 8) { slab(p, [[x - w / 2, y], [x - w / 2 + 2, y - 4], [x + w / 2 - 2, y - 4], [x + w / 2, y]], C, { w: 1, tone: 3 }); }
/** A pipe with flanges at its ends. */
export function pipe(p, pts, r = 2, C = STEEL) {
  tube(p, pts, r, C);
  for (const [a, b] of [[pts[0], pts[1]], [pts[pts.length - 1], pts[pts.length - 2]]]) { const n = Math.hypot(b[0] - a[0], b[1] - a[1]); tube(p, [a, [a[0] + ((b[0] - a[0]) / n) * 2, a[1] + ((b[1] - a[1]) / n) * 2]], r + 1, C); }
}
