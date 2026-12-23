// Leaf masses and trunks drawn the way pixel artists paint trees, not as stacked outlined balls: the clumps merge
// into one silhouette with a single rim (softer on the lit side), each clump is lit like a sphere from the top
// left, the four tones break along little leaf clusters instead of smooth bands, a clump in front throws a shade
// on the one behind it, and the rim is bumpy with leaf tips. Trunks taper from a flared root and are lit from the
// left. Everything is per pixel and seeded, so a canopy is the same every frame and only its offset sways.
import { rand } from "../../core/index.js";

const cell = (x, y, seed) => rand(Math.floor((x + (Math.floor(y / 3) % 2) * 1.5) / 3) * 7 + 3, Math.floor(y / 3) * 13 + 5, seed); // staggered 3x3 leaf clusters

/**
 * A leafy canopy from blobs [[x, y, rx, ry], ...] (later blobs sit in front). C is a 5-step ramp, darkest first.
 * opts: { seed, dx (sway offset), dots: [[x, y], ...] painted in dotColor on top (fruit, blossoms) }.
 */
export function leafy(p, blobs, C, { seed = 1, dx = 0, dots = null, dotColor = null, dotLight = null } = {}) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y, rx, ry] of blobs) { x0 = Math.min(x0, x - rx - 2); x1 = Math.max(x1, x + rx + 2); y0 = Math.min(y0, y - ry - 2); y1 = Math.max(y1, y + ry + 2); }
  x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
  const W = x1 - x0 + 1, H = y1 - y0 + 1, tone = new Int8Array(W * H).fill(-1);
  // which blob owns each pixel (the front-most one), with a bumpy rim of leaf clumps
  const owner = (x, y) => {
    for (let i = blobs.length - 1; i >= 0; i--) {
      const [bx, by, rx, ry] = blobs[i], u = (x + 0.5 - bx) / rx, v = (y + 0.5 - by) / ry, d = u * u + v * v;
      const bump = (cell(x + i * 5, y, seed) - 0.5) * 0.34 + (v > 0.55 ? 0.08 : 0);
      if (d < 1 - bump) return [i, u, v, d];
    }
    return null;
  };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const o = owner(x, y);
    if (!o) continue;
    const [i, u, v, d] = o, z = Math.sqrt(Math.max(0, 1 - d));
    let lit = -0.55 * u - 0.7 * v + 0.45 * z + (cell(x, y + i * 3, seed + 9) - 0.5) * 0.36;
    // a clump in front shades the edge of the one behind it
    for (let j = i + 1; j < blobs.length; j++) {
      const [bx, by, rx, ry] = blobs[j], uu = (x + 0.5 - bx) / (rx + 1.6), vv = (y + 0.5 - by) / (ry + 1.6);
      if (uu * uu + vv * vv < 1 && y + 0.5 > by - ry * 0.2) { lit -= 0.55; break; }
    }
    tone[(y - y0) * W + (x - x0)] = lit > 0.62 ? 4 : lit > 0.18 ? 3 : lit > -0.32 ? 2 : 1;
  }
  const at = (x, y) => (x < x0 || y < y0 || x > x1 || y > y1 ? -1 : tone[(y - y0) * W + (x - x0)]);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const t = at(x, y);
    if (t >= 0) {
      // highlight tips: a brightest pixel on top of a lit cluster
      const tip = t === 3 && at(x, y - 1) === 2 && at(x, y + 1) === 4 && rand(x, y, seed + 4) > 0.5;
      p.px(x + dx, y, C[t]);
      if (tip) p.px(x + dx, y - 1, C[4]);
      continue;
    }
    // the rim: one pixel round the whole mass, a step lighter where the light falls
    const l = at(x - 1, y), r = at(x + 1, y), u = at(x, y - 1), dn = at(x, y + 1);
    if (l < 0 && r < 0 && u < 0 && dn < 0) continue;
    const litSide = (r >= 3 || dn >= 3) && u < 0 && x < (x0 + x1) / 2;
    p.px(x + dx, y, litSide ? C[1] : C[0]);
  }
  if (dots) for (const [x, y] of dots) {
    if (at(x, y) < 0) continue;
    p.px(x + dx, y, dotColor); p.px(x + dx + 1, y, dotColor); p.px(x + dx, y + 1, dotColor); p.px(x + dx + 1, y + 1, C[0]);
    if (dotLight) p.px(x + dx, y, dotLight);
  }
}

/** A trunk from the root (0, 0) up to (top x, top y), w px wide at the base, tapering, lit from the left. */
export function stem(p, B, { top = -26, bend = 0, w = 6, bands = null } = {}) {
  const h = -top;
  for (let y = 0; y <= h; y++) {
    const u = y / h, half = (w / 2) * (1 - u * 0.45) + Math.max(0, 2.2 - y) * 1.1, cx = bend * u * u + 0.5;
    const a = Math.round(cx - half), b = Math.round(cx + half) - 1;
    for (let x = a; x <= b; x++) {
      const k = (x - a) / Math.max(1, b - a);
      p.px(x, -y, x === a || x === b ? B[0] : k < 0.3 ? B[3] : k < 0.68 ? B[2] : B[1]);
    }
    if (bands && y > 2 && y % 4 === 1) { const sx = (y >> 2) % 2 ? a + 1 : b - 2; p.px(sx, -y, B[0]); p.px(sx + 1, -y, B[1]); } // birch marks
    else if (!bands && y % 5 === 2 && y > 2) p.px(Math.round(cx), -y, B[1]); // bark grain
  }
}

/** A tapering limb from (ax, ay) to (bx, by), w px thick at its root. */
export function limb(p, B, ax, ay, bx, by, w = 3) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay));
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = ax + (bx - ax) * u, y = ay + (by - ay) * u, r = Math.max(1, w * (1 - u * 0.5));
    for (let k = 0; k < r; k++) p.px(Math.round(x - r / 2 + k), Math.round(y), k === 0 ? B[3] : B[1]);
  }
}

/** Evergreen tiers [[top, bottom, half], ...] centred on x = 0: each flares at its scalloped hem, lit from the left, shade under each tier. */
export function tiers(p, list, C, { dx = 0, seed = 1, flare = 1.5 } = {}) {
  const m = new Map(), put = (x, y, t) => { if (!m.has(`${x},${y}`)) m.set(`${x},${y}`, t); }; // upper tiers stay in front
  list.forEach(([top, bottom, half], t) => {
    const hem = (x) => (x + 64 + t * 2) % 5;
    for (let y = top; y <= bottom; y++) {
      const w = Math.round(1 + (half - 1) * Math.pow((y - top) / (bottom - top), flare));
      for (let x = -w; x <= w; x++) {
        const rel = x / Math.max(1, w);
        if ((y === bottom && hem(x) > 2) || (y === bottom - 1 && hem(x) > 3 && Math.abs(rel) > 0.2)) continue;
        let k = y >= bottom - 1 ? (rel < -0.3 ? 3 : 2) : rel < -0.45 ? 4 : rel < 0.25 ? 3 : 2;
        if (t && y < top + 3 && Math.abs(x) < list[t - 1][2] - 1) k = 1;
        if (k > 1 && (x * 3 + y * 5) % 13 === 0) k -= 1; // needle ticks
        put(x, y, k);
      }
    }
  });
  const at = (x, y) => m.get(`${x},${y}`) ?? -1;
  for (const [key, k] of m) {
    const [x, y] = key.split(",").map(Number);
    p.px(x + dx, y, C[k]);
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(x + ox, y + oy) < 0) p.px(x + ox + dx, y + oy, C[0]);
  }
}
