// The small drawn things effects are made of: puffs that merge into one lit cloud, stones with facets, leaves that
// turn as they fall, drops, coins, flames, floor rings. Each is a few hand-placed clusters in 3 or 4 steps of a
// ramp with a colored rim, and each goes away by shrinking, not by dithering out, so it stays clean at 1x and
// reads on grass, sand and stone alike.
import { ease, rand, seg, TAU } from "../../core/index.js";
import { CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD } from "./art.js";
import { twinkle } from "./sprite.js";

const round = Math.round;

/**
 * Puffs drawn as one volume: the union of the circles gets a single outline, a shadow side at the bottom right and a
 * lit cap on every lump. list is [[x, y, r], ...]; C a 5 step ramp; a the flat alpha of the whole cloud; tone lifts or
 * lowers it on the ramp.
 */
export function cloud(p, list, C, a = 1, { rim = true, tone = 0 } = {}) {
  // nearer lumps (lower on the screen) overlap the ones behind, so they meet in arcs, not straight seams
  const live = list.filter((q) => q[2] > 0.6).sort((q, r) => q[1] + q[2] * 0.4 - r[1] - r[2] * 0.4);
  if (!live.length || a <= 0) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y, r] of live) { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); }
  x0 = Math.floor(x0); y0 = Math.floor(y0);
  const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(y1) - y0 + 1, at = (i) => C[Math.max(0, Math.min(4, i + tone))];
  // the front lump a pixel is in decides its light; the depth into the whole cloud, whether it is the rim
  const depth = new Float32Array(w * h), light = new Float32Array(w * h);
  for (const [cx, cy, r] of live) {
    const ax = Math.max(0, Math.floor(cx - r) - x0), bx = Math.min(w - 1, Math.ceil(cx + r) - x0);
    for (let j = Math.max(0, Math.floor(cy - r) - y0), e = Math.min(h - 1, Math.ceil(cy + r) - y0); j <= e; j++) {
      const dy = j + y0 + 0.5 - cy;
      for (let i = ax; i <= bx; i++) {
        const dx = i + x0 + 0.5 - cx, q = dx * dx + dy * dy;
        if (q >= r * r) continue;
        const k = j * w + i, d = r - Math.sqrt(q);
        if (d > depth[k]) depth[k] = d;
        light[k] = -(dx * 0.55 + dy * 0.84) / r;
      }
    }
  }
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) {
    const d = depth[k], l = light[k];
    if (d <= 0) continue;
    const c = rim && d < 0.9 && l < -0.2 ? at(1) : l > 0.42 ? at(4) : l > -0.36 ? at(3) : at(2);
    if (a >= 1) p.px(i + x0, j + y0, c); else p.blend(i + x0, j + y0, c, a);
  }
}

/** The same painter, able to draw only inside the local box x0..x1, y0..y1: for scenes that run off their canvas. */
export function clipped(p, x0, y0, x1, y1) {
  const q = Object.create(p), out = (sx, sy) => { const x = p.fromX(sx + 0.5, sy + 0.5), y = p.fromY(sx + 0.5, sy + 0.5); return x < x0 || x >= x1 || y < y0 || y >= y1; };
  for (const k of ["put", "add", "blendPx"]) q[k] = function (sx, sy, c, a) { if (!out(sx, sy)) p[k].call(this, sx, sy, c, a); };
  return q;
}

/** A stone, clod or splinter of ore: dark rim, lit top left facet, shaded underside. s is its half size, 1 to 4. */
export function nugget(p, x, y, s, C, turn = 0) {
  x = round(x); y = round(y);
  if (s < 0.8) { p.px(x, y, C[2]); return; }
  if (s < 1.6) { p.px(x, y, C[3]); p.px(x + 1, y, C[2]); p.px(x, y + 1, C[1]); p.px(x + 1, y + 1, C[0]); return; }
  const n = 6, pts = [];
  for (let i = 0; i < n; i++) { const a = turn + i * TAU / n, r = s * (i % 2 ? 1 : 0.8); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.86]); }
  p.poly(pts, (px, py) => { const l = -(px - x) * 0.6 - (py - y); return l > s * 0.45 ? C[4] : l > -s * 0.25 ? C[3] : C[2]; });
  p.polyline([...pts, pts[0]], C[0]);
}

/** A splinter of wood: a short stick, lit along one side. */
export function splinter(p, x, y, len, a, C) {
  const dx = Math.cos(a) * len / 2, dy = Math.sin(a) * len / 2;
  p.line(x - dx, y - dy + 1, x + dx, y + dy + 1, C[1]);
  p.line(x - dx, y - dy, x + dx, y + dy, C[3]);
  p.px(x - dx, y - dy, C[4]);
}

const LEAVES = [
  ["..34", ".342", "142.", "0..."], ["....", "3443", "0221", "...."], ["43..", "243.", ".241", "...0"], [".4..", ".31.", ".31.", ".0.."],
];
/** A leaf turning over as it falls: f counts quarter turns. small draws the 2 px version. */
export function leaf(p, x, y, f, C, small = false) {
  x = round(x); y = round(y);
  const k = ((Math.floor(f) % 4) + 4) % 4;
  if (small) { p.px(x, y, C[3]); p.px(x + (k % 2 ? 1 : 0), y + (k % 2 ? 0 : 1), C[2]); return; }
  LEAVES[k].forEach((row, j) => { for (let i = 0; i < 4; i++) if (row[i] !== ".") p.px(x - 2 + i, y - 2 + j, C[Math.min(4, +row[i] + 1)]); });
}

/** A drop of water, tail towards where it came from. */
export function drop(p, x, y, s, C) {
  x = round(x); y = round(y);
  if (s < 1.2) { p.px(x, y, C[4]); if (s > 0.7) p.px(x, y + 1, C[3]); return; }
  if (s < 2.4) { p.px(x, y - 2, C[3]); p.rect(x - 1, y - 1, 3, 2, C[2]); p.px(x - 1, y - 1, C[4]); p.px(x, y + 1, C[1]); return; }
  const w = round(s);
  p.poly([[x, y - w * 1.7], [x + w, y], [x + w * 0.6, y + w], [x - w * 0.6, y + w], [x - w, y]], C[2]);
  p.ellipse(x, y + 0.3, w, w, (d, a) => (d > 0.72 ? C[1] : C[2]));
  p.line(x - w * 0.4, y - w * 0.3, x - w * 0.4, y + w * 0.3, C[4]); p.px(x + w * 0.4, y + w * 0.4, C[3]);
}

const HEART = [".11.11.", "1343321", "1433221", "1332221", ".13221.", "..121..", "...1..."];
const HEART_S = ["34.32", "43332", ".332.", "..2.."];
/** A heart with a rim and a shine; small is 5 px wide, for the ones that drift up. */
export function heart(p, x, y, C, small = false) {
  const rows = small ? HEART_S : HEART, h = small ? 2 : 3;
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") p.px(round(x) - h + i, round(y) - h + j, C[+row[i]]); });
}

/** A plus sign, for healing and growth: 5 px, lit top left. */
export function plus(p, x, y, C, small = false) {
  x = round(x); y = round(y);
  if (small) { p.px(x, y, C[4]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(x + dx, y + dy, C[3]); return; }
  p.rect(x - 3, y - 1, 7, 3, C[1]); p.rect(x - 1, y - 3, 3, 7, C[1]);
  p.rect(x - 2, y, 5, 1, C[4]); p.rect(x, y - 2, 1, 5, C[4]);
}

/** A coin turning on its edge: a is the turn, s the radius. */
export function coinSpin(p, x, y, a, s, C) {
  const w = Math.abs(Math.cos(a)) * s;
  if (w < 0.9) { p.beam(x, y - s + 0.5, x, y + s - 0.5, 1.6, C[2]); p.line(x, y - s + 1, x, y + s - 2, C[4]); return; }
  p.ellipse(x, y, w + 0.4, s + 0.4, C[1]);
  p.ellipse(x, y, Math.max(0.7, w - 0.6), s - 0.6, C[3]);
  if (w > 2) p.line(x, y - s * 0.35, x, y + s * 0.35, C[2]);
  p.px(x - w * 0.5, y - s * 0.5, C[4]);
}

/** A tongue of flame, s high, licking to one side by sway. */
export function flameLick(p, x, y, s, sway, C = RED, hot = GOLD) {
  if (s < 1.4) { p.px(x, y, hot[3]); return; }
  const tongue = (k, c) => p.poly([[x - s * 0.42 * k, y - s * 0.2], [x - s * 0.2 * k, y + s * 0.18 * k], [x + s * 0.2 * k, y + s * 0.18 * k], [x + s * 0.42 * k, y - s * 0.2],
    [x + s * 0.2 * k + sway * 0.4, y - s * 0.6 * k], [x + sway, y - s * 1.15 * k]], c);
  tongue(1, C[2]); tongue(0.72, hot[2]); tongue(0.46, hot[4]);
}

/** A ring lying on the ground, r wide: a bright leading edge on a darker inner one, thinning as it opens (k 1 to 0). */
export function floorRing(p, x, y, r, C, k = 1, squash = 0.42) {
  if (r < 1 || k <= 0) return;
  const n = Math.ceil(r * 5), w = k > 0.55 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n, ca = Math.cos(a), sa = Math.sin(a);
    // as it dies it breaks into arcs, the way ripples do
    if (k < 0.4 && Math.sin(a * 3 + 0.7) > k * 3.4 - 0.4) continue;
    if (w > 1) p.px(x + ca * (r - 1), y + sa * (r - 1) * squash, C[2]);
    p.px(x + ca * r, y + sa * r * squash, sa < 0.35 ? C[4] : C[3]);
  }
}

/** The ring of a spell: a crest that is thick towards the viewer and thin at the back, dragging a clear wake behind it.
 *  As k runs out it thins into a few tapering arcs. Same arguments as floorRing. */
export function shockRing(p, x, y, r, C, k = 1, squash = 0.42) {
  if (r < 1 || k <= 0) return;
  const W = Math.min(r * 0.3, 1.2 + 3 * k), wake = Math.min(r * 0.5, 3 + r * 0.16 * k);
  p.each(x - r - 1, y - (r + 1) * squash, x + r + 1, y + (r + 1) * squash, (X, Y, sx, sy) => {
    const dx = X - x, dy = (Y - y) / squash, e = r - Math.hypot(dx, dy); if (e < 0 || e > wake + 2) return;
    const a = Math.atan2(dy, dx), body = (0.62 + 0.38 * Math.sin(a)) * Math.min(1, Math.max(0, k * 2.6 - 0.75 * (0.5 + 0.5 * Math.sin(a * 3 + 0.7)))); if (body < 0.06) return;
    const thin = 1 + (1 / squash - 1) * Math.abs(Math.sin(a)), w = Math.max(thin, W * body * (0.55 + 0.45 * thin));
    if (e < w) p.put(sx, sy, e < w * 0.6 ? C[4] : C[3]); else if (k > 0.3 && e < w + wake * body) p.blendPx(sx, sy, C[2], 2 / 6);
  });
}

/** The pop at the moment of a hit: a hard white and colored star, k 0 to 1 through its short life. */
export function hitStar(p, x, y, r, k, C, points = 8) {
  if (k <= 0 || k >= 1) return;
  const out = r * ease.outCubic(k), inn = r * ease.inQuad(k);
  for (let i = 0; i < points; i++) {
    const a = i * TAU / points + 0.2, len = i % 2 ? 0.62 : 1, ca = Math.cos(a), sa = Math.sin(a) * 0.85;
    p.beam(x + ca * inn * len, y + sa * inn * len, x + ca * out * len, y + sa * out * len, k < 0.4 ? 2.2 : 1, i % 2 ? C[3] : C[4]);
  }
  if (k < 0.42) { p.circle(x, y, r * 0.34, C[4]); p.glow(x, y, r, C[3], 0.5); }
}

/** A chevron pointing up (dir -1) or down (dir 1), for things that rise and fall in level. */
export function chevron(p, x, y, w, C, dir = -1) {
  x = round(x); y = round(y);
  for (let i = -w; i <= w; i++) {
    const yy = y - dir * Math.abs(i);
    p.px(x + i, yy - 1, C[4]); p.px(x + i, yy, C[3]); p.px(x + i, yy + 1, C[1]);
  }
}

/** Rays turning behind something precious: long and short wedges, drawn as light and thin bright lines. */
export function rays(p, x, y, r, turn, C, k = 1, n = 8) {
  for (let i = 0; i < n; i++) {
    const a = turn + i * TAU / n, len = r * (i % 2 ? 0.68 : 1) * k;
    if (len < 4) continue;
    p.tri(x + Math.cos(a - 0.09) * 4, y + Math.sin(a - 0.09) * 4, x + Math.cos(a + 0.09) * 4, y + Math.sin(a + 0.09) * 4, x + Math.cos(a) * len, y + Math.sin(a) * len, C[i % 2 ? 3 : 4]);
  }
  p.glow(x, y, r * 0.8, C[3], 0.35 * k);
}

/** A zigzag of electricity from one point to another, jumping to a new path each beat. */
export function zap(p, x0, y0, x1, y1, C, seed, jag = 4) {
  const n = 5, pts = [[x0, y0]], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  for (let i = 1; i < n; i++) { const u = i / n, d = (rand(i, seed, 17) - 0.5) * 2 * jag; pts.push([x0 + (x1 - x0) * u + nx * d, y0 + (y1 - y0) * u + ny * d]); }
  pts.push([x1, y1]);
  p.polyline(pts.map(([x, y]) => [x + 1, y]), C[2]); p.polyline(pts, C[4]);
  p.glowLine(x0, y0, x1, y1, 4, C[3], 0.35);
}

const PAPERS = [RED, GOLD, LEAF, WATER, VIOLET];
/** One square of confetti turning over as it flutters down. */
export function paper(p, x, y, i, turn) {
  const C = PAPERS[i % PAPERS.length], k = Math.floor(turn) & 3;
  x = round(x); y = round(y);
  if (k === 0) { p.rect(x, y, 2, 3, C[3]); p.px(x, y, C[4]); }
  else if (k === 1) { p.px(x, y, C[4]); p.px(x + 1, y + 1, C[3]); p.px(x + 2, y + 1, C[2]); }
  else if (k === 2) { p.rect(x, y, 3, 2, C[2]); p.px(x, y, C[3]); }
  else { p.px(x, y, C[3]); p.px(x, y + 1, C[2]); }
}

/** Life of particle i of a burst: 0 to 1, with its own start and length, or -1 when it isn't alive. */
export function age(u, i, seed, late = 0.15, end = 0.95) {
  const t0 = rand(i, 41, seed) * late, t1 = end - rand(i, 43, seed) * 0.18;
  return u <= t0 || u >= t1 ? -1 : seg(u, t0, t1);
}

/** Stars that burst from (x, y), hang and wink out one after another. */
export function starburst(p, x, y, u, C, seed, n, r, squash = 0.8) {
  for (let i = 0; i < n; i++) {
    const k = age(u, i, seed);
    if (k < 0) continue;
    const a = i * 2.399 + seed, d = r * (0.45 + 0.55 * rand(i, 7, seed)) * ease.outCubic(k);
    twinkle(p, round(x + Math.cos(a) * d), round(y + Math.sin(a) * d * squash - 3 * k), (i % 3 ? 2.4 : 4) * Math.sin(Math.PI * Math.min(1, k * 0.85 + 0.15)), C[2], C[4]);
  }
}

export { CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD };
