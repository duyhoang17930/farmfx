// Solid shapes for gear and big creatures. Every part is worked out pixel by pixel from its own geometry, so it gets
// clean light from the top left and exactly one pixel of coloured outline, at whatever angle or size it is drawn.
import { hex } from "../../core/index.js";

const CAP = 160;
/** While on, outlines carry a mark (alpha 254) so that fuse() can tell them from the paint. */
let marking = false;
export function marked(fn) { marking = true; try { return fn(); } finally { marking = false; } }
const channel = (c, s) => (c >>> s) & 255;
/**
 * Make one body of the parts in a layer: an outline that lies inside the figure, between two of its parts, turns into a
 * soft crease in the colour of the part it lies on; only the silhouette keeps its line, lighter where the light falls.
 */
export function fuse(f, soften = 0.6) {
  const { w, h, color } = f, src = color.slice(), ink = (k) => src[k] >>> 24 === 254, seam = (k) => (src[k] | 0xff000000) >>> 0;
  const mix = (a, b, u) => { let o = 0xff000000; for (const s of [0, 8, 16]) o |= Math.round(channel(a, s) + (channel(b, s) - channel(a, s)) * u) << s; return o >>> 0; };
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) {
    if (!ink(k)) continue; const c = seam(k);
    const L = i ? src[k - 1] : 0, Rt = i < w - 1 ? src[k + 1] : 0, U = j ? src[k - w] : 0, D = j < h - 1 ? src[k + w] : 0;
    if (!L || !Rt || !U || !D) { // the silhouette
      const lit = (!U || !L) && D && Rt, q = lit ? [k + w, k + 1].find((n) => !ink(n) && src[n]) : 0; color[k] = q ? mix(c, src[q], 0.28) : c; continue;
    }
    let best = 0, lum = 1e9; for (const n of [k - 1, k + 1, k - w, k + w]) if (!ink(n)) { const v = channel(src[n], 0) * 0.3 + channel(src[n], 8) * 0.59 + channel(src[n], 16) * 0.11; if (v < lum) { lum = v; best = src[n]; } }
    color[k] = best ? mix(c, best, soften) : mix(c, 0xff808080, 0.12);
  }
}
const cells = new Uint32Array(CAP * CAP);

/**
 * Paint the box x0..x1, y0..y1: paint(x, y) gives the colour at a pixel centre, or 0 for nothing. Empty pixels that
 * touch the shape take the ink colour (none if ink is 0).
 */
export function solid(p, x0, y0, x1, y1, paint, ink) {
  // through a Scaled painter the shape itself is worked out at the new size, so its outline is still one pixel
  if (p.k) { const k = p.k; return solid(p.p, x0 * k, y0 * k, x1 * k, y1 * k, (x, y) => paint(x / k, y / k), ink); }
  if (marking && ink) ink = ((ink & 0xffffff) | 0xfe000000) >>> 0;
  const ax = Math.floor(x0) - 1, ay = Math.floor(y0) - 1;
  const w = Math.min(CAP, Math.ceil(x1) + 1 - ax), h = Math.min(CAP, Math.ceil(y1) + 1 - ay);
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) cells[k] = paint(ax + i + 0.5, ay + j + 0.5) >>> 0;
  p.shade(ax, ay, ax + w, ay + h, (x, y) => {
    const i = Math.floor(x) - ax, j = Math.floor(y) - ay, k = j * w + i;
    if (i < 0 || j < 0 || i >= w || j >= h) return 0;
    if (cells[k] || !ink) return cells[k];
    return (i && cells[k - 1]) || (i < w - 1 && cells[k + 1]) || (j && cells[k - w]) || (j < h - 1 && cells[k + w]) ? ink : 0;
  });
}

const inside = (pts, x, y) => {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
};
/** How far (x, y) is from the nearest side of a polygon, and whether that side faces the light: [distance, lit]. */
export function toEdge(pts, x, y) {
  let best = 1e9, lit = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, ay] = pts[j], [bx, by] = pts[i], dx = bx - ax, dy = by - ay;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    const ex = ax + dx * u - x, ey = ay + dy * u - y, d = Math.hypot(ex, ey);
    if (d < best) { best = d; lit = d ? (-ex * 0.55 - ey * 0.83) / d : 0; }
  }
  return [best, lit];
}
/** A polygon with an outline. c: a colour, or (x, y) => colour. */
export function shape(p, pts, c, ink) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const f = typeof c === "function" ? c : () => c;
  solid(p, x0, y0, x1, y1, (x, y) => (inside(pts, x, y) ? f(x, y) : 0), ink);
}
/** A slab with a bevel w px wide: sides facing the light a step up, the others a step down. face: a colour or fn. */
export function slab(p, pts, C, { w = 1.5, tone = 2, face, ink = C[0] } = {}) {
  shape(p, pts, (x, y) => {
    const [d, lit] = toEdge(pts, x, y);
    // toEdge measures from the pixel toward the side, so a side up and to the left has a positive lit
    if (d < w) return lit > 0.2 ? C[Math.min(4, tone + 2)] : lit < -0.35 ? C[Math.max(1, tone - 1)] : C[tone];
    return face ? (typeof face === "function" ? face(x, y) : face) : C[tone];
  }, ink);
}
/**
 * A rounded rod or a bent tube through pts. r: radius, or (u) => radius with u 0..1 along it.
 * band(s, l, u): overrides the colour, s px along the rod, l -1..1 from its shaded to its lit side.
 */
export function tube(p, pts, r, C, { tone = 2, ink = C[0], band } = {}) {
  const rad = typeof r === "function" ? r : () => r, segs = [];
  let total = 0, m = 0;
  for (let i = 1; i < pts.length; i++) { const n = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) || 1e-6; segs.push([...pts[i - 1], ...pts[i], total, n]); total += n; }
  for (let i = 0; i <= 8; i++) m = Math.max(m, rad(i / 8));
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  solid(p, x0 - m, y0 - m, x1 + m, y1 + m, (x, y) => {
    let best = 1, L = 0, S = 0;
    for (const [ax, ay, bx, by, s0, n] of segs) {
      const k = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (n * n)));
      const s = s0 + k * n, q = rad(s / total), nx = x - ax - (bx - ax) * k, ny = y - ay - (by - ay) * k, d = Math.hypot(nx, ny) / Math.max(0.3, q);
      if (d < best) { best = d; S = s; L = -(nx * 0.6 + ny * 0.8) / Math.max(0.3, q); }
    }
    if (best >= 1) return 0;
    const b = band?.(S, L, S / total);
    return b || C[Math.max(1, Math.min(4, tone + (L > 0.72 && m > 2.4 ? 2 : L > 0.22 ? 1 : L < -0.42 ? -1 : 0)))];
  }, ink);
}
/** A ball or egg lit as a sphere. bias lifts or lowers the light; mark(nx, ny, tone): override a pixel. */
export function ball(p, x, y, rx, ry, C, { ink = C[0], bias = 0, mark, tone = 0 } = {}) {
  solid(p, x - rx, y - ry, x + rx, y + ry, (px, py) => {
    const nx = (px - x) / rx, ny = (py - y) / ry, q = nx * nx + ny * ny;
    if (q >= 1) return 0;
    const l = -nx * 0.5 - ny * 0.66 + Math.sqrt(1 - q) * 0.56 + bias, k = l > 0.93 ? 4 : l > 0.6 ? 3 : l > 0.12 ? 2 : 1;
    return mark?.(nx, ny, k) || C[Math.max(1, Math.min(4, k + tone))];
  }, ink);
}
/** A cut stone: lit crown, dark pavilion, one bright facet. */
export function gem(p, x, y, r, C) {
  const pts = [[x, y - r], [x + r, y], [x, y + r], [x - r, y]];
  shape(p, pts, (px, py) => (px < x ? (py < y ? C[4] : C[2]) : py < y ? C[3] : C[1]), C[0]);
  p.px(x - r * 0.4, y - r * 0.4, WHITE);
}
export const WHITE = hex("#ffffff");
/** Round a polygon's corners off (or an open line's, closed false): each pass cuts every corner at a quarter. */
export function soft(pts, passes = 2, closed = true) {
  for (let k = 0; k < passes; k++) {
    const out = closed ? [] : [pts[0]], n = pts.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n];
      out.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    if (!closed) out.push(pts[n - 1]);
    pts = out;
  }
  return pts;
}
const S = Math.SQRT1_2;
/** Points along a 45 degree axis from (ox, oy) up and right: a runs along it, b across it (minus: the lit side). */
export function axis(ox, oy) {
  const at = (a, b) => [ox + (a + b) * S, oy + (b - a) * S];
  return { at, all: (pts) => pts.map(([a, b]) => at(a, b)), ab: (x, y) => [(x - ox - (y - oy)) * S, (x - ox + y - oy) * S] };
}
/** A four-pointed glint. */
export function glint(p, x, y, r, c, core = WHITE) {
  if (p.k) return glint(p.p, Math.round(x * p.k), Math.round(y * p.k), r, c, core);
  for (let i = 1; i <= r; i++) for (const [dx, dy] of [[i, 0], [-i, 0], [0, i], [0, -i]]) p.px(x + dx, y + dy, c);
  p.px(x, y, core);
}
