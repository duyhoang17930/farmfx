import { fit, rand } from "../../core/index.js";
import { leafy, limb, stem } from "./foliage.js";
import { asset, LEAF, WOOD, wave } from "./art.js";
import { groundShadow } from "./sprite.js";

export function tree(name, desc, palette, paint, { bark = WOOD, duration = 3, still = false, shadow = true, options = {} } = {}) {
  return asset({
    name, desc, tags: ["tree", "nature", "wood"], size: [64, 64], origin: [32, 56],
    palette, duration: still ? 1 : duration, fps: still ? 1 : 12, options: { bark, ...options },
  }, (p, phase, C, o) => {
    if (shadow) groundShadow(p, 0, -1, 13, 3.6);
    paint(p, phase, C, fit(o.bark, 5), o.seed, o);
  });
}

export function trunk(p, C, { top = -32, bend = 0, width = 5 } = {}) {
  p.poly([[-width-3,1],[-width,-5],[-width+1,-15],[bend-3,top],[bend+2,top],
    [width-1,-17],[width,-5],[width+4,1],[width-1,0],[2,2],[-3,0]], C[0]);
  p.poly([[-width-1,0],[-width+1,-5],[-width+2,-15],[bend-2,top],[bend+1,top],
    [width-2,-16],[width-1,-5],[width+2,0],[2,-1],[0,1],[-2,-1]], C[2]);
  p.polyline([[-width+2,-3],[-width+3,-13],[bend-2,top+2]], C[3]);
  p.line(-2,-2,-1,-10,C[1]);
  p.line(width-2,-4,width-3,-13,C[1]);
  p.px(-width+1,-4,C[4]);
}

export function branch(p, points, width, C) {
  for (let i = 1; i < points.length; i++) {
    const [ax,ay] = points[i - 1], [bx,by] = points[i];
    const thickness = Math.max(2, width - (i-1)*2);
    p.beam(ax,ay,bx,by,thickness,C[0]);
    p.line(ax,ay,bx,by,C[2]);
    if (thickness >= 4) p.line(ax-1,ay,bx-1,by,C[3]);
  }
}

export const MAPLE = ["#4b2f39","#773b43","#ac4d43","#db7350","#f4a764"];

export function maple(p, C, bark, sway, seed) {
  stem(p, bark, { top: -30, w: 9 });
  limb(p, bark, -1, -14, -15 + sway, -28, 4);
  limb(p, bark, 2, -17, 16 + sway, -29, 4);
  leafy(p, [[-17,-30,10,8],[17,-30,10,8],[-11,-41,12,9],[12,-41,12,9],[0,-47,11,7],[-6,-32,11,8],[8,-33,11,8]], C, { seed, dx: sway });
}

/** n leaves let go of the crown one after another and rock down to the ground, each a whole number of times a loop. */
export function shed(p, phase, n, C, seed, { from = -30, wide = 40, tones = [3, 4, 2] } = {}) {
  for (let i = 0; i < n; i++) {
    const u = (phase + i / n + rand(i, 1, seed) * 0.2) % 1, a = u * 15 + i * 2;
    if (u > 0.94) continue;
    const x = (rand(i, 2, seed) - 0.5) * wide + 4 * Math.sin(a), y = from + u * (2 - from), c = C[tones[i % tones.length]];
    p.px(x, y, c); p.px(x + (Math.cos(a) > 0 ? 1 : -1), y + (Math.sin(a) > 0.4 ? 1 : 0), c); if (Math.cos(a) > 0.5) p.px(x, y - 1, C[1]);
  }
}

export function bare(p, C, { burnt = false } = {}) {
  branch(p, [[-1,-13],[-11,-22],[-18,-31],[-17,-37]], 6, C);
  branch(p, [[-12,-23],[-21,-24],[-24,-27]], 3, C);
  branch(p, [[1,-18],[12,-23],[19,-32],[23,-34]], 6, C);
  branch(p, [[11,-23],[13,-32],[11,-37]], 3, C);
  trunk(p, C, { top: burnt ? -36 : -43, bend: -4, width: 6 });
  p.poly(burnt ? [[-7,-32],[-7,-39],[-4,-36],[-1,-43],[0,-35],[2,-31]]
    : [[-7,-37],[-8,-46],[-5,-50],[-3,-43],[-1,-45],[1,-36]], C[0]);
  p.line(-6,-36,-5,burnt ? -37 : -46,C[3]);
  p.polyline([[1,-5],[2,-13],[0,-21],[1,-26]], C[0]);
  p.line(-3,-8,-3,-18,C[3]);
}

/** One pointed leaf from its stalk at (x, y): lit above the midrib, dark below, inked round. */
function blade(p, x, y, dx, dy, C) {
  const l = Math.hypot(dx, dy) || 1, w = l * 0.32, nx = -dy / l * w, ny = dx / l * w, mx = x + dx * 0.45, my = y + dy * 0.45, s = dx < 0 ? -1 : 1, e = [x + dx, y + dy];
  p.poly([[x, y], [mx + nx, my + ny], e, [mx - nx, my - ny]], C[2]);
  p.poly([[x, y], [mx - nx * s, my - ny * s], e], C[3]);
  p.polyline([[x, y], [mx + nx, my + ny], e, [mx - nx, my - ny], [x, y]], C[1]);
  p.poly([[x + dx * 0.1, y + dy * 0.1], [mx + nx * 0.5, my + ny * 0.5], [x + dx * 0.85, y + dy * 0.85], [mx - nx * 0.5, my - ny * 0.5]], C[3]);
  p.line(x + dx * 0.3, y + dy * 0.3 - 1, mx + dx * 0.1, my + dy * 0.1 - 1, C[4]);
}

/** A young shoot: pairs of real leaves up a thin stem, the top pair the freshest. */
export function sprout(p, phase, C = LEAF, bark = WOOD, size = 1) {
  const sway = wave(phase) * 1.2, top = -15 * size, at = (u) => sway * u * u;
  groundShadow(p, 0, 0, 6 * size, 2);
  for (let y = 0; y > top; y--) { const x = Math.round(at(y / top)); p.px(x - 1, y, bark[0]); p.px(x, y, bark[3]); p.px(x + 1, y, bark[1]); }
  for (const [u, dx, dy] of [[0.42, 8, -3], [0.5, -8, -4], [0.72, -9, -5], [0.78, 9, -5], [0.98, -5, -7], [0.98, 5, -7]]) {
    const flap = wave(phase, 1, u + (dx > 0 ? 0.1 : 0.3)) * 0.8;
    blade(p, at(u) + Math.sign(dx), top * u, dx * size, dy * size + flap, C);
  }
}
