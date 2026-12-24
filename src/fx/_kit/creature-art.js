// The bodies of the world's creatures (enemies, bosses, wild and farm animals drawn by world-creatures.js), one
// anatomy per family. Shapes are drawn through a scaled painter (p.k = pixels per unit), so a boss gets real extra
// detail and every line stays 1 px. Light comes from the top-left: round parts are shaded as spheres in 4 ramp
// steps with a 1 px dark rim; limbs and panels get a lit side and a shadow side.
import { hex, rand } from "../../core/index.js";

const CACHE = new Map();
const c$ = (s) => CACHE.get(s) ?? (CACHE.set(s, hex(s)), CACHE.get(s));
import { CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, wave } from "./art.js";

const L = [-0.45, -0.62, 0.64];
const BONE = CREAM, CAPE = [c$("#3a2236"), c$("#5e2f45"), c$("#8c3f52"), c$("#b85a62"), c$("#e48a7c")];
const GLOW = { red: c$("#ff6a4d"), gold: c$("#ffd75e"), ice: c$("#bff6ff"), green: c$("#d6f56a"), violet: c$("#e7a4ff") };

/** The ramp step a point on a sphere gets: d 0 at the centre to 1 at the rim, a the angle round it. */
function lit(C, d, a, bias = 0) {
  const nx = Math.cos(a) * d, ny = Math.sin(a) * d, nz = Math.sqrt(Math.max(0, 1 - d * d));
  const l = nx * L[0] + ny * L[1] + nz * L[2] + bias;
  return l > 0.9 ? C[4] : l > 0.55 ? C[3] : l > 0.12 ? C[2] : C[1];
}
/** A shaded ellipse with a 1 px rim: heads, bellies, slimes, eggs. */
export function blob(p, x, y, rx, ry, C, bias = 0) {
  const k = p.k ?? 1, edge = 1 - 1.15 / Math.max(1.5, Math.min(rx, ry) * k);
  p.ellipse(x, y, rx, ry, (d, a) => (d > edge ? C[0] : lit(C, d, a, bias)));
}
/** A shaded limb: dark rim, a lit stripe toward the light. */
function limb(p, x0, y0, x1, y1, w, C, tone = 2) {
  const o = 2 / (p.k ?? 1);
  p.beam(x0, y0, x1, y1, w + o, C[0]);
  p.beam(x0, y0, x1, y1, w, (u, v) => (v < 0.35 ? C[Math.min(4, tone + 1)] : C[tone]));
}
/** A flat shape lit across its width: torsos, robes, wings. lo..hi are its x extent. */
function panel(p, pts, C, lo, hi, tone = 2) {
  const w = hi - lo || 1;
  p.poly(pts, (x) => { const u = (x - lo) / w; return u < 0.28 ? C[Math.min(4, tone + 1)] : u > 0.72 ? C[Math.max(1, tone - 1)] : C[tone]; });
  p.polyline([...pts, pts[0]], C[0]);
}
function glowEye(p, x, y, c) { p.px(x, y, c); p.glow?.(x, y, 3, c, 0.5); }
/** A pair of eyes (one when side-on): dark with a catch-light, or glowing. */
function eyes(p, x, y, side, C, glow, gap = 3) {
  for (const s of side ? [side] : [-1, 1]) {
    const ex = x + s * gap + side * 2;
    if (glow) { glowEye(p, ex, y, glow); glowEye(p, ex + (s < 0 ? -1 : 1) * 0.6, y, glow); continue; }
    p.rect(ex - 1, y - 1, 2, 2, c$("#1d1826"));
    p.px(ex - 1, y - 1, C[4] === undefined ? "#fff" : c$("#f4ecdc"));
  }
}
// the crown's own gold, a touch apart from the GOLD ramp, so a gold-bodied creature can be treated apart from it
const CROWN = [c$("#5e3a26"), c$("#9a6a2e"), c$("#cf9a3c"), c$("#f2c650"), c$("#fff0a0")];
function crown(p, x, y, w) {
  p.poly([[x - w, y], [x - w, y - 5], [x - w / 2, y - 2.5], [x, y - 7], [x + w / 2, y - 2.5], [x + w, y - 5], [x + w, y]], CROWN[1]);
  p.poly([[x - w + 1, y - 1], [x - w + 1, y - 3.5], [x - w / 2, y - 1.5], [x, y - 5.5], [x + w / 2, y - 1.5], [x + w - 1, y - 3.5], [x + w - 1, y - 1]], CROWN[3]);
  p.line(x - w, y, x + w, y, CROWN[0]);
  p.px(x, y - 3, RED[3]); p.px(x - w + 1, y - 2, WATER[4]); p.px(x + w - 1, y - 2, WATER[4]);
  p.px(x - 1, y - 5, CROWN[4]);
}


// ---------------------------------------------------------------- slimes, ghosts, elementals and other odd shapes
function slime(p, id, C, side, back, wind, beat) {
  // squash and stretch: wide and low as it settles, tall and narrow as it springs, volume kept
  const king = id === "slime-king", a = Math.round((king ? 3 : 1.7) * wind + 2 * beat), rx = (king ? 12 : 11.3) + a, ry = (king ? 12 : 11.4) - a * 0.75;
  // a gumdrop of jelly: round and flat-bottomed where it sits, drawn up to a soft point that leans as it wobbles
  const y = -1 - ry * 0.75, lean = (wind - 0.5) * 2.4;
  const shape = (R, H, grow) => {
    const right = [], left = [];
    for (let i = 0; i <= 16; i++) {
      const v = -1 + i * (1.75 / 16), w = v < 0 ? R * Math.pow(1 - Math.pow(-v, 1.7), 0.62) : R * Math.sqrt(Math.max(0, 1 - v * v));
      const x = v < 0 ? lean * v * v : 0, yy = y + v * H - (v < -0.95 ? grow : 0);
      right.push([x + w, yy]); left.unshift([x - w, yy]);
    }
    return [...right, ...left];
  };
  p.poly(shape(rx + 1.1, ry + 1.2, 0.6), C[0]);
  p.poly(shape(rx, ry, 0), (x, yy) => { const u = x / rx, v = (yy - y) / ry;
    if (king) { const l = -u * 0.55 - v * 0.7, d = Math.hypot(u, v); return d > 0.9 && l < 0 ? C[3] : l > 0.34 ? C[3] : l > -0.42 ? C[2] : C[1]; }
    return u < -0.42 && v < 0.35 ? C[3] : u > 0.48 || v > 0.5 ? C[1] : C[2]; });
  // the glossy shine: a big soft highlight high on the lit side with a sharp spark in it, a second small one
  p.ellipse(-rx * 0.42, y - ry * 0.28, rx * 0.2, ry * 0.3, C[4]); p.px(-rx * 0.48, y - ry * 0.42, c$("#ffffff")); p.px(-rx * 0.48, y - ry * 0.32, c$("#ffffff"));
  p.px(-rx * 0.22, y - ry * 0.62, C[4]);
  p.line(rx * 0.25, y + ry * 0.62, rx * 0.6, y + ry * 0.42, C[3]);
  // a darker core floating inside the jelly, bubbles rising through it, a soft inner glow
  p.ellipse(rx * 0.12, y + ry * 0.22, rx * 0.32, ry * 0.3, C[1]);
  for (const [dx, dy, r] of [[4, 2, 1.6], [-2, 4, 1], [7, -1, 1]]) { p.ellipse(dx, y + dy, r, r, C[3]); p.px(dx - r * 0.4, y + dy - r * 0.4, C[4]); }
  p.glow?.(0, y, rx * 0.9, C[3], 0.16);
  if (!back) {
    const ex = side * 3;
    for (const s of side ? [side] : [-1, 1]) { p.ellipse(ex + s * 3.3, y + 1, 1.7, 2.6, c$("#1d1826")); p.px(ex + s * 3.3 - 0.6, y - 0.4, c$("#ffffff")); p.px(ex + s * 3.3 + 0.5, y + 2.2, C[3]); }
    p.arc(ex, y + 3.4, 1.8, 1, 0.4, Math.PI - 0.4, c$("#1d1826"));
    for (const s of side ? [side] : [-1, 1]) p.px(ex + s * 5.6, y + 3.4, C[3]);
  }
  if (id.includes("crystal")) for (const [x, h] of [[-4, 7], [1, 10], [5, 6]]) { p.poly([[x - 2, y - ry + 2], [x, y - ry - h + 4], [x + 2, y - ry + 2]], WATER[4]); p.line(x, y - ry - h + 5, x, y - ry + 1, c$("#ffffff")); }
  if (id === "poison-slime") for (const [x, dy] of [[-6, -1], [3, -3], [8, 1]]) { p.ring(x, y - ry * 0.4 + dy, 1.6, 0.8, C[4]); }
  if (id === "red-slime") for (const a2 of [-1, 1]) p.line(a2 * 2 + side * 3, y - 3, a2 * 5 + side * 3, y - 4, c$("#1d1826"));
  if (king) {
    // goo pooling at the foot in drips, a royal sash of a highlight down one side
    for (const [dx, h] of [[-9, 2], [-4, 3], [5, 2.5], [9, 1.5]]) { p.ellipse(dx, -1.5 + h * 0.3, 2.2, h, C[2]); p.px(dx - 0.6, -2, C[3]); }
    p.arc(0, y, rx - 2, 1.2, Math.PI * 1.1, Math.PI * 1.45, C[4]);
    crown(p, 0, y - ry + 2, 6);
  }
}
/** A ghost: a pale dome tapering to a tail that curls and sways, stubby arms up, dark hollow eyes and a round
 *  wail of a mouth. A dark spirit: a hooded wraith in a tattered robe, a void for a face lit by two red eyes. */
function spook(p, id, C, side, back, phase, wind, beat) {
  const y = -19 + Math.round(2 * wind) - 3 * beat, sw = Math.sin(phase * Math.PI * 2) * 2.5, ink = c$("#1d1826");
  if (id.includes("dark")) {
    const R = [c$("#120c1a"), c$("#231a30"), c$("#3a2c4c"), c$("#56456c"), c$("#7c6898")];
    for (let i = 0; i < 4; i++) { const k = (phase + i / 4) % 1; p.dot((i - 1.5) * 5 + Math.sin(k * 6 + i) * 2, y - 12 - k * 10, R[3], (1 - k) * 0.6); }
    const hem = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10, x = -12 + u * 24; hem.push([x + Math.sin(phase * 6.3 + u * 4) * 1.5, y + 16 + (i % 2 ? -4 : 1) + Math.sin(phase * 6.3 + u * 7) * 1.2]); }
    const robe = [[-6, y - 4], [6, y - 4], [11, y + 6], ...hem.reverse(), [-11, y + 6]];
    p.poly(robe, (x) => (x < -4 ? R[3] : x > 4 ? R[1] : R[2]));
    p.polyline([...robe, robe[0]], R[0]);
    for (const k of [-5, 0, 5]) p.line(k * 0.4, y, k, y + 14, R[1]);
    for (const a of [-1, 1]) { p.beam(a * 7, y + 2, a * 13, y + 7 + Math.sin(phase * 6.3 + a) * 1.5, 3, R[2]); p.line(a * 13, y + 8, a * 15, y + 11, R[3]); p.line(a * 12, y + 8, a * 13, y + 12, R[3]); }
    p.poly([[0, y - 18], [8, y - 6], [7, y + 2], [-7, y + 2], [-8, y - 6]], R[2]);
    p.polyline([[0, y - 18], [8, y - 6], [7, y + 2]], R[1]); p.polyline([[0, y - 18], [-8, y - 6], [-7, y + 2]], R[4]);
    if (!back) {
      p.ellipse(side * 1.5, y - 4, 5, 5.5, R[0]);
      for (const a of side ? [side] : [-1, 1]) { const ex = side * 2.5 + (side ? 0 : a * 2.2); p.rect(ex - 0.5, y - 5, 2, 1, GLOW.red); p.glow?.(ex, y - 5, 3, GLOW.red, 0.6); }
    }
    p.glow?.(0, y, 16, VIOLET[1], 0.25);
    return;
  }
  const G = [c$("#3c3a58"), c$("#8a88b0"), c$("#c8cbe6"), c$("#e9edfa"), c$("#ffffff")];
  // the tail first, curling off behind
  const T = [[0, y + 4], [side ? -side * 2 : 1, y + 10], [(side ? -side * 6 : 4) + sw, y + 15], [(side ? -side * 10 : 8) + sw, y + 13]];
  for (let i = 1; i < T.length; i++) p.beam(...T[i - 1], ...T[i], 8 - i * 2.2 + 1.5, G[0]);
  for (let i = 1; i < T.length; i++) p.beam(...T[i - 1], ...T[i], 8 - i * 2.2, G[i > 1 ? 2 : 3]);
  p.poly([[-9.5, y], [9.5, y], [6, y + 9], [-6, y + 9]], (x) => (x < -2 ? G[3] : x > 4 ? G[2] : G[3]));
  for (const a of [-1, 1]) { p.line(a * 9.5, y, a * 6, y + 9, G[0]); }
  blob(p, 0, y, 9.5, 9, G, 0.15);
  for (const a of [-1, 1]) { const ay = y + 1 + Math.sin(phase * 6.3 + a) * 1.5; p.beam(a * 8, y + 3, a * 12, ay - 2, 3.6, G[0]); p.beam(a * 8, y + 3, a * 12, ay - 2, 2.2, G[3]); }
  if (!back) {
    for (const a of side ? [side] : [-1, 1]) { const ex = side * 3 + (side ? 0 : a * 3.2); p.rect(ex - 1, y - 3, 2, 4, ink); p.px(ex - 1, y - 3, G[2]); }
    p.rect(side * 3.5 - 1, y + 3, 2, 3, ink);
    p.px(-6 + side, y + 2, c$("#f2b8c8")); p.px(6 + side, y + 2, c$("#f2b8c8"));
  }
  p.glow?.(0, y, 16, GLOW.ice, 0.18);
}
function ghost(p, id, f, C, side, back, phase, wind, beat) {
  if (f === "ghost") return spook(p, id, C, side, back, phase, wind, beat);
  const elemental = f === "elemental", y = -17 + Math.round(2 * wind) - 3 * beat;
  const fire = id.includes("fire"), ice = id.includes("ice"), bolt = id.includes("lightning");
  const glow = fire ? GLOW.gold : ice ? GLOW.ice : bolt ? GLOW.gold : f === "ghost" && id.includes("dark") ? GLOW.red : GLOW.violet;
  // a tapering wisp of a tail that sways
  if (elemental) for (let i = 0; i < 9; i++) {
    const t = i / 8, x = Math.sin(phase * Math.PI * 2 + t * 3) * 3 * t, w = 9 * (1 - t * 0.85);
    p.ellipse(x, y + 4 + t * 12, w, 2.6, i === 8 ? C[1] : t > 0.5 ? C[1] : C[2]);
  } else {
    // a sheet that flares toward a scalloped hem, rippling as it drifts
    const hem = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12, x = -11 + u * 22; hem.push([x + Math.sin(phase * 6.3 + u * 3) * 1.2, y + 13 + (i & 1 ? -2.5 : 1) + Math.sin(phase * 6.3 + u * 6) * 1]); }
    const sheet = [[-9.5, y], [9.5, y], ...hem.reverse()];
    p.poly(sheet, (x) => (x < -3 ? C[3] : x > 5 ? C[1] : C[2]));
    p.polyline([...sheet.slice(1), sheet[0]], C[0]);
  }
  blob(p, 0, y, 9.5, 9, C, 0.05);
  if (fire) for (const [x, h] of [[-5, 8], [0, 12], [5, 9]]) { p.tri(x - 3, y - 6, x + 3, y - 6, x + Math.sin(phase * 12 + x) * 1.5, y - 6 - h, C[3]); p.tri(x - 1.5, y - 6, x + 1.5, y - 6, x, y - 6 - h * 0.55, GLOW.gold); }
  if (ice) for (const [x, h] of [[-6, 6], [-1, 10], [5, 7]]) { p.poly([[x - 2, y - 5], [x, y - 5 - h], [x + 2, y - 5]], WATER[4]); p.line(x, y - 4 - h, x, y - 6, c$("#ffffff")); }
  if (bolt) p.polyline([[-3, y - 12], [1, y - 7], [-1, y - 6], [3, y - 1]], GLOW.gold), p.polyline([[6, y - 10], [8, y - 6], [6, y - 5], [9, y - 1]], GLOW.gold);
  if (elemental) p.glow?.(0, y, 18, glow, 0.35);
  if (!back) {
    eyes(p, 0, y, side, C, elemental || id.includes("dark") ? glow : null, 3);
    if (!elemental) p.ellipse(side * 2, y + 4, 1.6, 2, c$("#1d1826"));
  }
  for (const a of [-1, 1]) blob(p, a * 10, y + 3 + Math.sin(phase * 6.3 + a) * 1.5, 2.4, 3, C);
}
function oddity(p, id, f, C, side, back, phase, wind, beat, bite) {
  const y = -16 + Math.round(2 * wind) - 3 * beat;
  if (f === "mimic") {
    const open = Math.round(2 + 4 * beat);
    panel(p, [[-13, -12], [13, -12], [13, 0], [-13, 0]], WOOD, -13, 13);
    p.rect(-13, -12, 26, 2, GOLD[1]);
    for (let x = -10; x <= 10; x += 4) p.tri(x - 1.5, -12, x + 1.5, -12, x, -9, CREAM[4]);
    p.rect(-12, -14 - open, 24, open + 2, c$("#2a1218"));
    p.ellipse(0, -14 - open + 1, 6, 1.6, RED[3]);
    panel(p, [[-13, -22 - open], [13, -22 - open], [14, -15 - open], [-14, -15 - open]], WOOD, -13, 13, 3);
    for (let x = -10; x <= 10; x += 4) p.tri(x - 1.5, -15 - open, x + 1.5, -15 - open, x, -12 - open, CREAM[4]);
    p.rect(-2, -17 - open, 4, 4, GOLD[3]); p.px(0, -15 - open, c$("#1d1826"));
    if (!back) eyes(p, 0, -19 - open, 0, C, GLOW.gold, 6);
  } else if (f === "snail") {
    blob(p, 6, -3, 9, 3.5, C, 0.1);
    blob(p, -3, -11, 9, 8.5, WOOD);
    p.arc(-3, -11, 5.5, 1.3, 0.3, 5.6, WOOD[0]); p.arc(-3, -11, 2.5, 1, 0.3, 5.6, WOOD[1]);
    for (const x of [10, 13]) { p.line(x, -5, x + 1, -10 + bite / 2, C[2]); p.px(x + 1, -11 + bite / 2, c$("#1d1826")); }
  } else if (f === "mushroom") {
    limb(p, -3, -1, -3 + Math.round(wind), -9, 4, CREAM); limb(p, 3, -1, 3 - Math.round(wind), -9, 4, CREAM);
    blob(p, 0, -10, 7, 6, CREAM);
    p.ellipse(0, y + 2, 15, 9, C[0]); blob(p, 0, y, 14, 8.5, C, 0.1);
    for (const [a, b, r] of [[-7, -3, 2], [1, -6, 2.4], [7, -2, 1.7], [-2, 1, 1.4]]) p.ellipse(a, y + b, r, r * 0.8, CREAM[4]);
    p.line(-13, y + 5, 13, y + 5, C[1]);
    if (!back) { eyes(p, 0, -10, side, CREAM, null, 2.5); p.arc(side * 2, -7, 2, 0.8, 0.2, Math.PI - 0.2, c$("#1d1826")); }
  } else if (f === "plant") {
    limb(p, 0, 0, Math.round(wind * 2), y + 4, 3.5, LEAF);
    for (const a of [-1, 1]) { p.poly([[0, -3], [a * 13, -8], [a * 9, -3]], LEAF[2]); p.line(0, -3, a * 12, -7, LEAF[4]); }
    const jaw = 3 + Math.round(3 * beat + bite);
    blob(p, wind * 2, y - jaw, 10, 6, C); blob(p, wind * 2, y + jaw, 10, 5.5, C, -0.1);
    p.rect(-8 + wind * 2, y - jaw + 3, 16, jaw * 2 - 4, c$("#3a1220"));
    for (let x = -7; x <= 7; x += 3) { p.tri(x - 1 + wind * 2, y - jaw + 3, x + 1 + wind * 2, y - jaw + 3, x + wind * 2, y - jaw + 6, CREAM[4]); p.tri(x - 1 + wind * 2, y + jaw - 1, x + 1 + wind * 2, y + jaw - 1, x + wind * 2, y + jaw - 4, CREAM[4]); }
    for (const [x, dy] of [[-6, -4], [0, -6], [6, -4]]) p.px(x + wind * 2, y - jaw + dy, C[4]);
  } else if (f === "worm" && id.includes("queen")) {
    // a worm queen rearing out of the sand: a mound and a ring of thrown sand at its foot, an S-curved body of
    // armoured rings thickening toward the head, and a round maw facing the way it looks, ringed with teeth
    const SAND = [c$("#6e5c4a"), c$("#9c8a70"), c$("#c4b494"), c$("#dfd3b6"), c$("#f6eedc")];
    p.ellipse(0, -1, 17, 4.5, SAND[1]); p.ellipse(-1, -2, 15, 3.4, SAND[2]); p.ellipse(-3, -2.6, 8, 1.6, SAND[3]);
    const lunge = beat * 4, n = 8, rear = side ? -side : 0;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, sway = Math.sin(u * 3.2 + phase * Math.PI * 2) * (1 - u) * 3;
      pts.push([rear * (1 - u) * 6 + sway + side * u * u * (5 + lunge), -2 - u * 26 + lunge * u * u * 0.4, 5.2 + u * 2.6]);
    }
    for (let i = 0; i < n; i++) { // rings, bottom up: each lit top-left, a dark seam and a pale plate along it
      const [x, yy, r] = pts[i];
      blob(p, x, yy, r, r * 0.8, C);
      p.arc(x, yy, r - 0.8, 0.9, -2.6, -0.5, C[4]);
      p.arc(x, yy + 0.5, r, 1, 0.3, 2.8, C[1]);
    }
    for (let i = 0; i < 4; i++) { const a2 = phase * 6.28 + i * 1.6; p.px(Math.cos(a2) * 15, -2 - Math.abs(Math.sin(a2)) * 3, SAND[4]); }
    const [hx2, hy2, hr] = pts[n];
    blob(p, hx2, hy2, hr + 1, hr, C);
    if (!back) {
      const mx = hx2 + side * 2.5, my = hy2 + 1, mr = side ? 3.5 : 4.8;
      p.ellipse(mx, my, mr + 1, mr + 0.6, C[0]);
      p.ellipse(mx, my, mr, mr - 0.4, c$("#2a1218"));
      p.ellipse(mx, my + 0.5, mr * 0.5, mr * 0.45, c$("#14080c"));
      for (let k = 0; k < 10; k++) { const a2 = k / 10 * 6.28; p.px(mx + Math.cos(a2) * (mr - 0.6), my + Math.sin(a2) * (mr - 1), CREAM[4]); }
      p.glow?.(mx, my, 6, RED[3], 0.2);
    } else for (let k = -1; k <= 1; k++) p.line(hx2 + k * 3, hy2 - 4, hx2 + k * 3.5, hy2 + 4, C[1]);
    crown(p, hx2 - side, hy2 - hr + 1, 5);
  } else if (f === "worm") {
    for (let n = 5; n >= 0; n--) {
      const x = -6 + n * 4.5, yy = -6 - n * 0.8 + Math.round(2 * wave(phase, 1, n / 7)), r = 7 - n * 0.6;
      blob(p, x, yy, r, r * 0.8, C);
      p.arc(x, yy, r - 1, 0.8, -2.4, -0.7, C[4]);
    }
    blob(p, -8, -8, 6, 5, C);
    p.ellipse(-12, -7, 3, 3.5, c$("#2a1218"));
    for (const a of [0, 1.2, 2.4, 3.6, 4.8]) p.px(-12 + Math.cos(a) * 2.5, -7 + Math.sin(a) * 2.8, CREAM[4]);
    if (id.includes("queen")) crown(p, -7, -13, 4);
  } else if (f === "jelly") {
    for (let i = 0; i < 5; i++) {
      const x = i * 3.5 - 7, end = y + 14 + Math.round(wave(phase, 1, i / 5) * 3);
      p.polyline([[x, y + 4], [x + 1.5, y + 9], [x - 0.5, end]], C[3]);
    }
    p.ellipse(0, y + 4, 10, 2.5, C[1], 0.8);
    blob(p, 0, y, 10, 8, C, 0.15); p.ellipse(-3, y - 3, 3, 2, C[4], 0.8);
    p.glow?.(0, y, 14, GLOW.violet, 0.3);
  }
}

// ---------------------------------------------------------------- winged things
function winged(p, id, f, C, side, back, phase, wind, bite) {
  const y = -14 + Math.round(3 * wind), flap = wave(phase, f === "bird" ? 1 : 3);
  const dragon = f === "dragon", bee = f === "bee", insect = f === "insect", bat = f === "bat";
  if (dragon) { // tail behind, curling up
    const sw = Math.sin(phase * Math.PI * 2) * 1.2;
    const T = [[0, y + 6], [-6, y + 9], [-12, y + 8 + sw * 0.5], [-17, y + 4 + sw], [-20, y - 1 + sw]];
    for (let i = 1; i < T.length; i++) limb(p, T[i - 1][0], T[i - 1][1], T[i][0], T[i][1], Math.max(1.2, 5 - i), C);
    // a spade at the tip
    p.poly([[-20, y - 4 + sw], [-24, y - 1 + sw], [-21, y + 1 + sw], [-18, y - 1 + sw]], C[3]); p.polyline([[-20, y - 4 + sw], [-24, y - 1 + sw], [-21, y + 1 + sw]], C[0]);
  }
  // wings: a bony leading edge and a membrane with ribs (dragon, bat), feathers (bird), film (insects)
  for (const a of [-1, 1]) {
    const lift = Math.round((dragon ? 6 : 8) * flap), span = dragon ? 24 : bat ? 16 : insect ? 11 : bee ? 9 : 14;
    const root = [a * 4, y - 2], tip = dragon ? [a * span, y - 13 + lift] : [a * span, y - 10 + lift], mid = dragon ? [a * span * 0.45, y - 23 + lift * 0.6] : [a * span * 0.55, y - 12 + lift * 0.6];
    // a smear behind a fast wingbeat: dithered ghost tips along the path the wing just swept (pixel-art motion blur)
    if (bat || f === "bird" || insect || bee) {
      const prev = Math.round((dragon ? 6 : 8) * wave(phase - 0.05, f === "bird" ? 1 : 3));
      if (Math.abs(prev - lift) >= 3) for (let k = 1; k <= 3; k++) {
        const ly = y - 10 + lift + (prev - lift) * k / 3;
        p.dot(a * span, ly, C[2], 0.55 - k * 0.13); p.dot(a * (span - 1), ly + 1, C[1], 0.45 - k * 0.12);
      }
    }
    if (insect || bee) {
      if (id === "firefly") { p.ellipse(a * 4, y - 5 + lift * 0.2, 3.4, 1.8, c$("#8fa3ae"), 0.5); } // small smoky wings: the lamp is what shows
      else for (const dy of insect && !id.includes("lady") ? [-2, 3] : [0]) { p.ellipse(a * span * 0.55, y - 4 + dy + lift * 0.3, span * 0.5, 3, c$("#dff5ff"), 0.55); p.ellipse(a * span * 0.55, y - 4 + dy + lift * 0.3, span * 0.5, 3, (d) => (d > 0.8 ? c$("#9ec7d8") : 0)); }
    } else if (f === "bird") {
      p.poly([root, [a * span, y - 3 + lift], [a * (span - 2), y + 3 + lift * 0.5], [a * 5, y + 4]], C[1]);
      for (let i = 1; i <= 3; i++) p.line(a * (5 + i * 2.5), y + 4 - i * 0.3, a * (span - 3 + i), y - 1 + lift * 0.8, C[i & 1 ? 0 : 3]);
      p.line(root[0], root[1], a * span, y - 3 + lift, C[3]);
    } else {
      // the membrane's trailing edge scallops between the finger bones
      const fingers = dragon ? [0.32, 0.55, 0.78, 1] : [0.45, 0.75, 1], m = [root, mid, tip];
      for (let k = fingers.length - 1; k >= 0; k--) {
        const u = fingers[k], fxp = a * span * (0.35 + u * 0.55), fyp = y + 2 + lift * 0.45 * u;
        m.push([fxp, fyp]);
        if (k > 0) { const v = (u + fingers[k - 1]) / 2; m.push([a * span * (0.35 + v * 0.55), y - 1.5 + lift * 0.4 * v]); }
      }
      m.push([a * 4, y + 4]);
      p.poly(m, C[1]);
      p.poly([root, mid, tip, [a * span * 0.7, y - 4 + lift * 0.6], [a * 5, y]], C[2]);
      p.polyline([root, mid, tip], C[0]);
      for (const u of fingers.slice(0, -1)) p.line(mid[0], mid[1], a * span * (0.35 + u * 0.55), y + 2 + lift * 0.45 * u, C[0]);
      p.line(root[0], root[1] - 1, mid[0], mid[1] - 1, C[3]);
      p.px(tip[0], tip[1] - 1, CREAM[4]);
      if (dragon) { p.tri(mid[0], mid[1] - 1, mid[0] + a * 2.5, mid[1] - 4, mid[0] + a, mid[1] + 0.5, CREAM[3]); } // wrist claw
    }
  }
  const hy = y + bite;
  if (dragon) {
    blob(p, 0, y + 2, 8, 7.5, C);
    // the belly: a column of overlapping plates, wide at the chest and narrowing down, each lit on top
    for (const [dy, w] of [[-1, 3.6], [1.6, 4], [4.2, 3.8], [6.8, 3.2], [9, 2.3]]) { p.ellipse(0, y + dy, w + 0.6, 1.7, C[1]); p.ellipse(0, y + dy - 0.2, w, 1.3, CREAM[3]); p.line(-w + 1, y + dy - 0.8, w - 1, y + dy - 0.8, CREAM[4]); }
    for (const a of [-1, 1]) { limb(p, a * 5, y + 7, a * 6, y + 11, 2.6, C); p.px(a * 6 - 1, y + 12, CREAM[4]); p.px(a * 6 + 1, y + 12, CREAM[4]); }
    // neck and head: facing us the snout sits low on the face; side-on it juts forward
    // the head bowed low on a curved neck, menacing rather than upright
    const hx = side * 7, hy2 = y - 8, sx = side ? side * 13 : 0, sy = side ? y - 6 : y - 4;
    limb(p, 0, y - 3, side * 3, y - 9, 5, C); limb(p, side * 3, y - 9, hx, y - 6, 4.6, C);
    // horns rooted on the bowed head, swept up and back
    for (const a of side ? [-side] : [-1, 1]) { const bx = hx + a * (side ? 1 : 3), by = hy2 - 3; p.poly([[bx - 1.2, by + 1], [bx + a * 4 - side * 3, by - 8], [bx + a * 5.5 - side * 3, by - 9.5], [bx + 1.5, by]], CREAM[3]); p.line(bx + a * 4 - side * 3, by - 8, bx + 0.5, by - 0.5, CREAM[1]); }
    if (!side && !back) {
      // facing us: a wedge of a head, broad across the brow and narrowing to the snout, frills flaring at the
      // cheeks, slit eyes burning under angry ridges, nostrils smoking and fangs over the lip
      const fire = id.includes("frost") ? GLOW.ice : GLOW.gold, h = hy2 - 1;
      for (const a of [-1, 1]) { p.poly([[a * 4.5, h - 1], [a * 10.5, h - 3.5], [a * 8.5, h], [a * 10, h + 2], [a * 5, h + 4]], C[0]); p.poly([[a * 5, h - 0.5], [a * 9.5, h - 2.5], [a * 7.5, h + 0.2], [a * 8.8, h + 1.8], [a * 5, h + 3]], C[1]); p.line(a * 5.5, h, a * 9, h - 2.2, C[3]); }
      panel(p, [[-5.5, h - 4.5], [-2, h - 5.5], [2, h - 5.5], [5.5, h - 4.5], [7, h - 1], [5, h + 3], [4, h + 8], [-4, h + 8], [-5, h + 3], [-7, h - 1]], C, -7, 7, 2);
      for (const dx of [-1.5, 1.5]) p.tri(dx - 1, h - 5.2, dx + 1, h - 5.2, dx * 1.4, h - 7.5, C[3]);
      p.poly([[-3.5, h + 2.5], [3.5, h + 2.5], [3, h + 7], [-3, h + 7]], C[3]); p.line(-3, h + 2.5, 3, h + 2.5, C[4]);
      for (const a of [-1, 1]) {
        p.line(a * 1, h - 2, a * 6, h - 4, C[0]); p.line(a * 1.5, h - 1.2, a * 6, h - 3, C[0]); p.line(a * 2, h - 3, a * 5.5, h - 4.6, C[4]);
        p.rect(a > 0 ? 2 : -5, h - 1.5, 3, 2, c$("#1d1826")); p.rect(a > 0 ? 2.5 : -4.5, h - 1, 2, 1, fire); p.px(a * 3.5, h - 1, c$("#1d1826"));
        p.glow?.(a * 3.5, h - 0.5, 4, fire, 0.45);
        p.px(a * 1.5, h + 4, c$("#1d1826")); p.glow?.(a * 1.5, h + 4.5, 3, fire, 0.35);
        p.tri(a * 2.2 - 0.8, h + 7.5, a * 2.2 + 0.8, h + 7.5, a * 2.2, h + 10, CREAM[4]);
      }
      p.line(-3.5, h + 7.6, 3.5, h + 7.6, C[0]); p.px(0, h + 8.5, fire); p.glow?.(0, h + 9, 6, fire, 0.4);
      for (let i = 0; i < 3; i++) p.tri(-1, y - 5 + i * 4, 1, y - 5 + i * 4, 0, y - 8 + i * 4, C[3]);
      return;
    }
    blob(p, hx, hy2, 5.4, 4.6, C);
    blob(p, side ? (hx + sx) / 2 + side * 2 : 0, sy, side ? 5 : 4.6, 2.8, C, -0.1);
    if (!back) {
      // a scowl: heavy brow ridges over the eyes, a row of teeth along the jaw
      for (const a of side ? [side] : [-1, 1]) p.line(hx + a * 1.5 + side, hy2 - 3.2, hx + a * 5 + side, hy2 - 2, C[0]);
      for (let i = -2; i <= 2; i++) if (!side || i * side > -1) p.px((side ? (hx + sx) / 2 + side * 2 : 0) + i * 1.3, sy + 2.4, CREAM[4]);
    }
    for (let i = 0; i < 3; i++) p.tri(-1, y - 5 + i * 4, 1, y - 5 + i * 4, 0, y - 8 + i * 4, C[3]);
    const nose = side ? hx + side * 8 : 0;
    if (!back) {
      eyes(p, hx, hy2 - 1, side, C, id.includes("frost") ? GLOW.ice : GLOW.gold, 3);
      if (side) p.px(nose, sy - 1, c$("#1d1826")); else { p.px(-1.5, sy, c$("#1d1826")); p.px(1.5, sy, c$("#1d1826")); }
      const breath = id.includes("frost") ? GLOW.ice : GLOW.gold;
      p.px(nose + side * 1.5, sy + 1, breath); p.glow?.(nose + side * 1.5, sy + 1, 6, breath, 0.4);
    }
    return;
  }
  if (bee) {
    blob(p, 0, hy + 2, 6.5, 5.5, GOLD);
    for (const dy of [0, 3]) p.line(-6, hy + dy, 6, hy + dy, c$("#2a2030"));
    p.tri(-1, hy + 7, 1, hy + 7, 0, hy + 10, c$("#2a2030"));
    blob(p, 0, hy - 5, 4, 3.6, [c$("#1d1826"), c$("#2a2030"), c$("#3c3245"), c$("#564a5d"), c$("#8a7c8e")]);
  } else if (insect) {
    const lady = id.includes("lady"), fly = id.includes("firefly");
    if (lady) { blob(p, 0, hy, 5, 4.5, RED); p.line(0, hy - 4, 0, hy + 4, c$("#1d1826")); for (const [x, yy] of [[-2.5, -1], [2.5, 1], [-2, 2], [2, -2]]) p.px(x, hy + yy, c$("#1d1826")); blob(p, 0, hy - 5, 2.6, 2, [c$("#141018"), c$("#1d1826"), c$("#2a2030"), c$("#3c3245"), c$("#6a5d70")]); }
    else if (fly) { blob(p, 0, hy - 2, 2.5, 3, [c$("#2a2030"), c$("#3c3245"), c$("#564a5d"), c$("#6a5d70"), c$("#8a7c8e")]); p.ellipse(0, hy + 3, 3.2, 3.4, GOLD[3]); p.ellipse(0, hy + 3, 2.2, 2.4, CREAM[4]); }
    else { for (let i = 0; i < 5; i++) p.ellipse(0, hy + 1 + i * 2.6, 1.8 - i * 0.2, 1.6, C[i & 1 ? 2 : 3]); blob(p, 0, hy - 3, 3.2, 3, C); for (const a of [-1, 1]) p.ellipse(a * 1.6, hy - 3.5, 1.2, 1.4, WATER[4]); }
  } else if (bat) {
    blob(p, 0, hy, 6.5, 6, C);
    for (const a of [-1, 1]) { p.tri(a * 2, hy - 4, a * 6, hy - 11, a * 6, hy - 3, C[1]); p.line(a * 5, hy - 9, a * 5, hy - 5, C[3]); }
    if (!back) { eyes(p, 0, hy - 1, side, C, id.includes("vampire") ? GLOW.red : null, 2.5); p.px(-1 + side * 2, hy + 3, CREAM[4]); p.px(1 + side * 2, hy + 3, CREAM[4]); }
  } else {
    // birds: body, folded tail, head with a beak; species details
    const owl = id === "owl", eagle = id === "eagle", penguin = id === "penguin", parrot = id === "parrot";
    const rooster = id === "rooster", water = /duck|goose/.test(id), turkey = id === "turkey";
    if (turkey) for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.32; p.beam(0, hy + 2, Math.cos(a) * 13, hy + 2 + Math.sin(a) * 11, 3.4, i & 1 ? WOOD[2] : RED[2]); p.px(Math.cos(a) * 12, hy + 2 + Math.sin(a) * 10, CREAM[4]); }
    if (rooster) for (let i = 0; i < 3; i++) p.arc(-5, hy - 2, 6 - i * 1.5, 1.2, Math.PI * 0.6, Math.PI * 1.4, [LEAF[1], c$("#2a3548"), RED[2]][i]);
    blob(p, 0, hy + 2, 6.5, 6, C);
    if (penguin) p.ellipse(side * 1, hy + 3, 4, 4.5, (d) => (d > 0.85 ? CREAM[2] : CREAM[4]));
    if (owl) for (let i = 0; i < 3; i++) p.line(-2 + i * 2, hy + 3, -1 + i * 2, hy + 5, C[1]);
    const hx = side * 3, headY = hy - (water ? 7 : 5);
    if (water) limb(p, side, hy - 1, hx, headY + 2, 3.2, C);
    blob(p, hx, headY, owl ? 6 : 4.8, owl ? 5 : 4.4, eagle ? CREAM : C);
    if (owl) for (const a of [-1, 1]) p.tri(hx + a * 3, headY - 3, hx + a * 6, headY - 8, hx + a * 5.5, headY - 2, C[1]);
    if (rooster) { p.poly([[hx - 2, headY - 3], [hx - 1, headY - 7], [hx + 1, headY - 5], [hx + 2, headY - 8], [hx + 3, headY - 3]], RED[3]); p.ellipse(hx + side * 2, headY + 3, 1, 1.6, RED[3]); }
    if (parrot) p.line(hx - 3, headY - 2, hx + 3, headY - 2, GOLD[3]);
    if (!back) {
      if (owl) for (const s of side ? [side] : [-1, 1]) { p.ellipse(hx + s * 2.5, headY, 2.3, 2.3, GOLD[4]); p.px(hx + s * 2.5, headY, c$("#1d1826")); }
      else eyes(p, hx, headY - 0.5, side, C, null, 2);
      const bk = water ? GOLD[3] : eagle || parrot ? GOLD[2] : GOLD[3];
      if (water) p.ellipse(hx + side * 3, headY + 2.5, 2.6, 1.4, bk);
      else p.tri(hx + side * 2 - 1.3, headY + 1, hx + side * 2 + 1.3, headY + 1, hx + side * 3.5, headY + (eagle || parrot ? 4 : 3), bk);
    }
    for (const a of [-1, 1]) { p.line(a * 2, hy + 7, a * 2, hy + 10, GOLD[2]); p.line(a * 2, hy + 10, a * 2 + a, hy + 10, GOLD[2]); }
  }
}

const YOLK = ["#8a5526", "#c98a2e", "#f2bb3f", "#fbd865", "#fff2a8"].map(c$), INK = c$("#1d1826"), SHINE = c$("#ffffff");
const PLUME = {
  duckling: YOLK, chick: YOLK, goose: ["#5f6379", "#99a0ae", "#d3d8d6", "#eff0e6", "#ffffff"].map(c$), penguin: ["#1f2438", "#303a56", "#46557a", "#6a7ea0", "#9db1c6"].map(c$),
  owl: ["#3f2a2a", "#6b4736", "#94684a", "#bd9064", "#e6c491"].map(c$), eagle: ["#2f2228", "#533a35", "#7a5643", "#a17b57", "#cda979"].map(c$),
  parrot: ["#1f4a3a", "#2f7a4a", "#4aa856", "#86cf62", "#d2ee8c"].map(c$), rooster: ["#57262f", "#963b36", "#cc5f3d", "#ee924c", "#ffcb77"].map(c$),
};
/** Whether a bird is drawn on its feet, wings folded; the ones that fly spread them only to travel. */
export const perched = (id, state) => id in PLUME && !(state === "walk" && ["eagle", "owl", "parrot"].includes(id));
/** A bird on its feet: an egg of a body with the wings folded along it, a big head, what sets its kind apart on top. */
function perchedBird(p, id, C0, own, side, back, phase, step, bite, state) {
  // its natural plumage unless the caller recolored it
  const C = own ? PLUME[id] : C0, baby = id === "chick" || id === "duckling", water = id === "duckling" || id === "goose";
  const owl = id === "owl", eagle = id === "eagle", penguin = id === "penguin", parrot = id === "parrot", rooster = id === "rooster", goose = id === "goose";
  const asleep = state === "sleep", breath = wave(phase) * 0.35, hop = Math.abs(step) * 0.5, up = penguin || owl ? 2 : 0;
  const by = -7.5 - up * 0.6 - hop, bw = side ? 8.2 : baby ? 7 : 7.2, bh = (penguin || owl ? 8.2 : 6.6) + breath * 0.5;
  const neck = goose ? 7 : rooster || eagle ? 2 : 0, hx = side * (penguin || owl ? 1.5 : 5.2), hy = by - (penguin || owl ? 9.5 : baby ? 7.6 : 7.4) - neck + bite * 1.3 + (asleep ? 3 : 0);
  const leg = penguin || water ? c$("#e8963a") : GOLD[2], legD = penguin || water ? c$("#a85a2a") : GOLD[1];
  // feet, stepping one after the other
  for (const a of [-1, 1]) {
    const fx = a * (side ? 1.8 : 2.6) + side * 0.5, lift = step * a > 0 ? 1.5 : 0;
    p.line(fx, by + bh - 1.5, fx, -lift - 0.6, legD);
    p.line(fx - (side ? 0 : 1.4), -lift, fx + (side ? side * 2.6 : 1.4), -lift, leg);
  }
  // the tail: a rooster's sickle plumes, a fan from behind, a wedge from the side
  if (rooster) {
    const s = side ? -side : 0;
    for (const [i, c] of [c$("#1f3a40"), c$("#2f6a62"), c$("#45958a"), c$("#25495a")].entries()) {
      const x0 = s * 6, a = s || (i % 2 ? 1 : -1), r = 4 + i * 1.6;
      if (side || back || true) p.arc(x0 + a * (side ? 2.5 : 3 + i), by - 1, r + 2, 2.2, side ? (s < 0 ? Math.PI * 0.95 : Math.PI * 1.25) : (a < 0 ? Math.PI * 1.05 : Math.PI * 1.45), side ? (s < 0 ? Math.PI * 1.75 : Math.PI * 2.05) : (a < 0 ? Math.PI * 1.55 : Math.PI * 1.95), c);
    }
  } else if (side) {
    const s = -side, L = parrot ? 9 : eagle ? 6 : baby ? 2.5 : 4;
    p.poly([[s * 5, by - 2.5], [s * (7.5 + L), by + (parrot ? 5 : -2.5)], [s * (7 + L), by + (parrot ? 7 : 0.5)], [s * 4.5, by + 4]], parrot ? RED[2] : C[1]);
    p.line(s * 5, by - 2.5, s * (7.5 + L), by + (parrot ? 5 : -2.5), parrot ? RED[3] : C[3]);
  } else if (back) p.poly([[-3, by + 1], [3, by + 1], [4, by + bh + (parrot ? 4 : 1.5)], [-4, by + bh + (parrot ? 4 : 1.5)]], parrot ? RED[2] : C[1]);
  if (goose) { limb(p, side * 3, by - 3, hx, hy + 2, 3.4, C, 3); }
  blob(p, side * -0.5, by, bw, bh, C);
  // the front of it: a paler breast, barred or spotted
  if (!back) {
    const B = penguin ? [0, "#b9c4cc", "#e9ece2", "#fbfaf0"] : owl ? [0, "#b08a62", "#dcbd8c", "#f0dcb0"] : eagle ? [0, "#6b4a3c", "#94694c", "#b58a5e"] : parrot ? [0, "#b9b04a", "#eadb68", "#fbf0a0"] : rooster ? [0, "#6b2f33", "#a5483a", "#cf6a40"] : null;
    if (B) { const cx = side * 3.4, w = side ? 4 : 4.8; p.ellipse(cx, by + 1.2, w, bh - 1.6, (d, a) => (d > 0.84 && a > 0 ? c$(B[1]) : a < -0.6 && a > -2.6 ? c$(B[3]) : c$(B[2]))); }
    if (owl) for (const [x, y] of [[-2, 0], [1, 0], [-1, 2.4], [2, 2.4], [-2.4, 4.6], [0.6, 4.6]]) p.line(x + side * 3, by + y, x + side * 3 + 0.8, by + y, C[1]);
  }
  // wings folded at the sides, a ruffle now and then; from the side one wing lies along the flank
  const ruffle = !asleep && phase > 0.55 && phase < 0.8 ? 1.1 : 0, W = parrot ? [C[0], WATER[1], WATER[2], C[3], GOLD[3]] : rooster ? [C[0], c$("#2a4350"), c$("#7a3436"), C[2], C[4]] : C;
  if (side) {
    const s = -side, y = by - 0.5 - ruffle;
    p.poly([[side * 4, y - 3], [s * 3, y - 3.6], [s * 9, y + 2], [s * 4, y + 4], [side * 2, y + 3.4]], W[0]);
    p.poly([[side * 3.2, y - 2.2], [s * 3, y - 2.7], [s * 7.4, y + 1.8], [s * 3.6, y + 3], [side * 1.6, y + 2.5]], W[2]);
    p.line(side * 3, y - 2.2, s * 3, y - 2.8, W[4]); p.line(side * 1, y + 0.6, s * 6, y + 1.8, W[1]); p.line(side * 2, y - 0.8, s * 4.5, y - 0.6, W[3]);
  } else for (const a of [-1, 1]) {
    const x = a * (bw - 0.6 + ruffle), y = by - 0.4 - ruffle, long = penguin ? 6.4 : baby ? 3 : 5.4, wide = penguin ? 1.7 : baby ? 1.7 : 2.3;
    p.ellipse(x, y + 0.6, wide + 0.7, long + 0.5, W[0]); p.ellipse(x, y + 0.4, wide, long - 0.3, W[a < 0 ? 3 : 2]);
    if (!baby) { p.line(x, y + 1, x, y + long - 1.4, W[1]); p.line(x - 0.8, y - long + 1.6, x - 0.8, y - 1, W[a < 0 ? 4 : 3]); }
  }
  if (back && !baby) { p.line(0, by - 3, 0, by + 2, C[1]); for (const a of [-1, 1]) p.line(a * 4.6, by + 3.6, a * 1, by + 5.4, C[1]); }
  // the head
  const H = eagle ? ["#8a7f86", "#c3bcb4", "#ece6d6", "#faf6e8", "#ffffff"].map(c$) : C, hr = owl ? 7.2 : baby ? 5.8 : goose ? 4.2 : 5.2;
  blob(p, hx, hy, hr, owl ? 5.8 : hr * 0.93, H);
  if (eagle && !back) for (const [x, y] of [[-3, 4], [0, 5], [3, 4]]) p.tri(hx + x - 1.4, hy + y - 1, hx + x + 1.4, hy + y - 1, hx + x, hy + y + 2, H[3]);
  if (rooster) { // comb and wattles
    const f = side || 1; for (const [x, r] of [[-2.4, 1.5], [0, 2], [2.5, 1.6]]) p.circle(hx + x * f, hy - 4.8 - (x === 0 ? 0.8 : 0), r + 0.5, RED[0]);
    for (const [x, r] of [[-2.4, 1.5], [0, 2], [2.5, 1.6]]) p.circle(hx + x * f, hy - 4.8 - (x === 0 ? 0.8 : 0), r - 0.1, RED[2]); p.px(hx - 0.5, hy - 6.6, RED[4]);
  }
  if (owl) for (const a of [-1, 1]) { p.poly([[hx + a * 2.5, hy - 4.4], [hx + a * 6.6, hy - 8.6], [hx + a * 6.6, hy - 2.5]], C[0]); p.poly([[hx + a * 3.4, hy - 4.2], [hx + a * 6, hy - 7], [hx + a * 6, hy - 3]], C[a < 0 ? 3 : 2]); }
  if (id === "chick") for (const x of [-1, 0.6]) p.line(hx + x * 0.5, hy - 5, hx + x * 2, hy - 7, C[3]);
  if (parrot) { p.poly([[hx - side * 1 - 1.5, hy - 4], [hx - side * 3 - 2, hy - 8], [hx + 0.6 - side, hy - 5.6], [hx - side * 1 + 1.6, hy - 8.6], [hx + 2, hy - 4]], RED[2]); p.line(hx - 1.5, hy - 4.6, hx + 1.6, hy - 4.6, GOLD[3]); }
  if (back) return;
  if (penguin) { for (const a of side ? [side] : [-1, 1]) p.ellipse(hx + a * 2.3, hy + 1.2, 2.5, 3, c$("#f3f1e6")); p.poly([[hx - 1, hy - 4], [hx + 1, hy - 4], [hx, hy + 0.5]], C[1]); }
  // eyes: round, wide apart, with a shine; shut to a line in sleep and in the blink
  const shut = asleep || (phase > 0.9 && phase < 0.97), ey = hy - (owl ? 0.2 : 0.4), gap = owl ? 3 : goose ? 2.1 : 2.8;
  for (const a of side ? [side] : [-1, 1]) {
    const x = hx + (side ? side * (owl ? 2.6 : 1.7) : a * gap);
    if (owl) { p.ellipse(x, ey, 2.9, 3, c$("#f2ddb2")); p.ellipse(x, ey, 2, 2.1, shut ? C[2] : GOLD[3]); }
    if (eagle && !shut) p.line(x - a * 1.6, ey - 0.8, x + a * 1.4, ey - 1.9, C[1]);
    if (shut) p.line(x - 1, ey + 0.5, x + 1, ey + 0.5, owl ? C[0] : INK);
    else { p.rect(x - 0.7, ey - 0.7, owl ? 1.8 : 1.5, owl ? 2 : 2.1, INK); p.px(x - 0.6, ey - 0.7, SHINE); }
  }
  if (baby && !side) for (const a of [-1, 1]) p.px(hx + a * 4.4, hy + 1.6, c$("#f59a6a"));
  // the beak: a flat bill, a hook, or a short wedge
  const bx = hx + side * (hr - 0.3), y = hy + 1.4;
  if (water) { const w = side ? 2.6 : 2.4; p.ellipse(bx + side * 1.2, y + 0.7, w + 0.5, 1.8, legD); p.ellipse(bx + side * 1.2, y + 0.3, w, 1.2, leg); p.px(bx + side * 1.2 - 0.8, y - 0.2, GOLD[4]); }
  else if (side) { const hook = eagle || parrot ? 3.4 : 1; p.poly([[bx - side, y - 1.6], [bx + side * 3.6, y], [bx + side * 3, y + hook], [bx - side, y + 1.4]], GOLD[1]); p.poly([[bx - side, y - 1.2], [bx + side * 2.8, y], [bx - side, y + 0.7]], GOLD[3]); }
  else { const h = eagle || parrot ? 4.2 : owl ? 3 : 2.6, w = owl ? 1.2 : 1.8; p.poly([[bx - w - 0.5, y - 0.6], [bx + w + 0.5, y - 0.6], [bx, y + h]], GOLD[1]); p.poly([[bx - w, y - 0.5], [bx + w, y - 0.5], [bx, y + h - 1]], GOLD[3]); p.px(bx - 0.6, y - 0.4, GOLD[4]); }
  if (rooster) for (const a of side ? [side] : [-1, 1]) p.ellipse(hx + (side ? side * 3.6 : a * 1.5), hy + 5, 1.1, 1.9, RED[2]);
}

// ---------------------------------------------------------------- things on legs (or fins)
function crawler(p, id, f, C, side, back, phase, step, wind, beat, bite, tails) {
  const fish = f === "fish", arach = f === "spider" || id === "scorpion", crab = f === "crab", octo = f === "octopus";
  const y = fish ? -12 : arach || crab ? -8 + step * 0.3 : -10 + step * 0.4;
  if (fish) {
    const sw = Math.round(2 * wave(phase, 2));
    p.poly([[-9, y], [-17, y - 6 + sw], [-15, y], [-17, y + 6 + sw]], C[1]); p.line(-16, y - 4 + sw, -11, y, C[3]);
    p.tri(-2, y - 5, 4, y - 5, -4, y - 10, C[1]);
    blob(p, 0, y, 11, 6, C, 0.05);
    for (let x = -5; x <= 5; x += 3) p.arc(x, y, 3, 0.8, -1, 1, C[1]);
    p.ellipse(1, y + 3, 7, 1.6, C[3]);
    p.ellipse(7, y - 1.5, 1.4, 1.4, c$("#1d1826")); p.px(6.6, y - 2.2, c$("#ffffff"));
    p.line(10, y + 1, 11, y + 1, C[0]);
    if (id.includes("puffer")) for (let a = 0; a < 7; a++) { const t = -2.6 + a * 0.75; p.line(Math.cos(t) * 10, y + Math.sin(t) * 6, Math.cos(t) * 13, y + Math.sin(t) * 8.5, C[3]); }
    if (id.includes("koi")) for (const [x, yy] of [[-4, -2], [2, 1], [-1, -3]]) p.ellipse(x, y + yy, 2, 1.4, CREAM[4]);
    if (id.includes("salmon")) p.line(-8, y + 1, 8, y + 1, RED[4]);
    return;
  }
  if (octo) {
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.15 + i * 0.14), sw = wave(phase, 1, i / 6) * 2, x0 = Math.cos(a) * 6, x1 = Math.cos(a) * 14 + sw;
      p.polyline([[x0, y + 2], [x1, y + 6], [x1 + Math.sign(x1) * 2, y + 9]], C[1]); for (let j = 0; j < 3; j++) p.px(x0 + (x1 - x0) * j / 3, y + 3 + j * 1.3, C[4]);
    }
    blob(p, 0, y - 4, 8.5, 9, C);
    if (!back) eyes(p, 0, y - 1, side, C, null, 3);
    return;
  }
  // legs: arachnids and crabs sprawl, beasts stand
  const legs = arach ? 4 : crab ? 3 : 2;
  // a spider: the head end (cephalothorax) nearest the way it faces, the abdomen behind it
  const spider = f === "spider" && id !== "scorpion", ce = back ? [0, y - 6] : side ? [side * 4, y + 1] : [0, y + 1], ab = back ? [0, y + 1] : side ? [-side * 6, y - 4] : [0, y - 6];
  const nearLegs = [];
  if (spider) for (let n = 3; n >= 0; n--) for (const a of [-1, 1]) {
    // arched legs: up from the body to a knee held high, then down to a pointed foot; back pairs darker
    const twitch = step ? 0 : Math.round(wave(phase, 2, n * 0.27 + (a > 0 ? 0.5 : 0)) * 0.9);
    const lift = (n + (a > 0 ? 1 : 0)) % 2 * step;
    // each pair placed apart: facing us, the back pairs kneel higher and reach wider; side-on they splay fore and
    // aft along the body, the far side darker and a little higher
    let sx, sy, kx, ky, fx, fy;
    if (side) {
      const near = a === side, d = side, along = 1.5 - n; // +1.5 front pair .. -1.5 back pair
      sx = ce[0] - d * n * 0.8; sy = ce[1] - (near ? 0 : 1);
      kx = sx + d * along * 5; ky = sy - 9 + Math.abs(along) * 1.2 + twitch - lift;
      fx = sx + d * along * 10 + d * 0.5; fy = (near ? 0 : -2) - lift;
    } else {
      sx = ce[0] + a * 2.2; sy = ce[1] + (back ? 1 - n : n - 1) * 0.7;
      kx = sx + a * (4.5 + n * 2.6); ky = sy - (back ? 3 + n * 1.1 : 5 + n * 1.9) + twitch - lift;
      fx = sx + a * (7.5 + n * 3.6); fy = (back ? -(3 - n) : -n) * 1.3 - lift;
    }
    const tone = side ? (a === side ? 2 : 1) : n > 1 ? 1 : 2;
    if (side && a === side) { nearLegs.push([sx, sy, kx, ky, fx, fy, tone]); continue; }
    limb(p, sx, sy, kx, ky, 1.7, C, tone); limb(p, kx, ky, fx, fy, 1.1, C, tone);
    p.px(kx, ky - 1, C[4]);
  }
  for (const a of [-1, 1]) for (let n = 0; n < legs; n++) {
    if (spider) break;
    if (arach || crab) {
      // at rest the legs still twitch, each on its own beat; walking they step in alternate pairs
      const twitch = step ? 0 : Math.round(wave(phase, 2, n * 0.27 + (a > 0 ? 0.5 : 0)) * 0.9);
      const sx = a * (3 + n * 1.4), kx = a * (10 + n * 2.2), ky = y - 6 + n * 2 + (n + (a > 0 ? 1 : 0)) % 2 * step + twitch, fx = a * (13 + n * 2.5);
      p.polyline([[sx, y + n * 1.2], [kx, ky], [fx, 0]], C[0]); p.polyline([[sx, y - 1 + n * 1.2], [kx, ky - 1]], C[3]);
    } else {
      const lx = a * (n ? 5 : 3.5), front = n === 0, sx = lx + (front ? 1 : -1) * step * a * 0.4;
      const lean = /wolf/.test(id); limb(p, a * (n ? 5.5 : 4) * (lean ? 0.8 : 1), y + 2, sx * (lean ? 0.8 : 1), -1, lean ? 2.2 : 3, C, lean ? 2 : 1);
      p.rect(sx * (lean ? 0.8 : 1) - (lean ? 1.1 : 1.4), -1.6, lean ? 2.2 : 2.8, 1.6, id.includes("deer") || id.includes("donkey") || id.includes("boar") ? c$("#2a2030") : C[0]);
    }
  }
  if (crab) for (const a of [-1, 1]) { const ex = a * 13, ey = y - 4 - beat * 3; limb(p, a * 6, y - 1, ex, ey, 2.4, C); blob(p, ex + a, ey - 2, 3.5, 3, C); p.line(ex + a * 2, ey - 4, ex + a * 0.5, ey - 1, C[0]); }
  if (id === "scorpion") {
    for (const a of [-1, 1]) { limb(p, a * 5, y - 2, a * 10, y - 8 - beat * 3, 2.2, C); blob(p, a * 11, y - 11 - beat * 3, 3, 2.6, C); p.line(a * 11, y - 13 - beat * 3, a * 11, y - 9 - beat * 3, C[0]); }
    const T = [[0, y + 4], [2, y + 7], [6, y + 4], [7, y - 3], [4, y - 9 - beat * 2]];
    for (let i = 1; i < T.length; i++) blob(p, T[i][0], T[i][1], 2.8 - i * 0.25, 2.6 - i * 0.25, C);
    p.tri(3, y - 11 - beat * 2, 5, y - 11 - beat * 2, 1, y - 14 - beat * 2, CREAM[4]);
  }
  // tail behind the body
  if (tails.has(id) && !/wolf/.test(id)) {
    const fox = id === "fox", sq = id === "squirrel", rac = id === "raccoon", bushy = fox || sq || rac || /wolf/.test(id);
    const tx = -side * 9 || -9, sw = Math.round(wave(phase) * 2);
    if (sq) { blob(p, tx * 0.9, y - 8 + sw, 5, 8, C); p.arc(tx * 0.9, y - 8 + sw, 4, 1, -2, 1, C[4]); }
    else if (bushy) { p.ellipse(tx, y - 2 + sw, 7, 3.4, C[0]); blob(p, tx, y - 2 + sw, 6.4, 3, C); if (fox) p.ellipse(tx - 4.5 * Math.sign(tx), y - 2 + sw, 2.2, 2, CREAM[4]); if (rac) for (const k of [-2, 1, 4]) p.line(tx + k * Math.sign(tx), y - 4 + sw, tx + k * Math.sign(tx), y + sw, c$("#2a2030")); }
    else p.line(0, y, tx * 0.7, y - 3 + sw, C[1]);
  }
  // body
  if (spider) {
    const venom = id.includes("poison"), mark = venom ? GLOW.green : id.includes("giant") ? RED[3] : C[4];
    // the abdomen: big, furred at the rim, an hourglass (or chevrons) on its back
    blob(p, ab[0], ab[1], 8.5, 7.5, C);
    for (let i = 0; i < 9; i++) { const t = Math.PI * (1.05 + i * 0.1); p.line(ab[0] + Math.cos(t) * 8.5, ab[1] + Math.sin(t) * 7.5, ab[0] + Math.cos(t) * 9.6, ab[1] + Math.sin(t) * 8.6, C[0]); }
    if (!back || true) {
      const mx = ab[0], my = ab[1] - (back ? 0 : 0.5);
      if (id.includes("giant")) { p.tri(mx - 2.5, my - 3, mx + 2.5, my - 3, mx, my, mark); p.tri(mx - 2.5, my + 3, mx + 2.5, my + 3, mx, my, mark); }
      else for (const k of [-2, 0.5, 3]) p.polyline([[mx - 3, my + k - 1], [mx, my + k + 1], [mx + 3, my + k - 1]], mark);
    }
    // the head end, with a cluster of eyes and curved fangs
    blob(p, ce[0], ce[1], 5.5, 4.5, C, 0.1);
    for (const [sx, sy, kx, ky, fx, fy, tone] of nearLegs) { limb(p, sx, sy, kx, ky, 1.7, C, tone); limb(p, kx, ky, fx, fy, 1.1, C, tone); p.px(kx, ky - 1, C[4]); }
    if (!back) {
      const ex = ce[0] + side * 2.5, g2 = venom ? GLOW.green : GLOW.red;
      for (const [dx, dy] of side ? [[0, -1.5], [1.5, -0.5], [-1, -2.5], [1, -2.8]] : [[-1.4, -1], [1.4, -1], [-3, -2.2], [3, -2.2], [-1, -3], [1, -3]]) glowEye(p, ex + dx, ce[1] + dy, g2);
      for (const a of side ? [side] : [-1, 1]) {
        const fx0 = ce[0] + (side ? side * 4 : a * 1.6), fy0 = ce[1] + 2.5;
        p.polyline([[fx0, fy0], [fx0 + a * 0.5, fy0 + 2], [fx0 - a * 0.6, fy0 + 3.5]], CREAM[4]); p.px(fx0, fy0, C[0]);
      }
    }
    return;
  }
  if (arach) {
    blob(p, -side * 2, y + 3, 8, 7, C); p.ellipse(-side * 2, y + 4, 3, 3.5, id.includes("poison") ? GLOW.green : C[4]);
    blob(p, side * 2, y - 4, 5.5, 4.5, C);
    if (!back) { for (const [ex, ey] of [[-2, -5], [2, -5], [-1, -3], [1, -3]]) glowEye(p, side * 3 + ex, y + ey, id.includes("poison") ? GLOW.green : GLOW.red); p.line(side * 3 - 1.5, y - 1, side * 3 - 1.5, y + 1, CREAM[4]); p.line(side * 3 + 1.5, y - 1, side * 3 + 1.5, y + 1, CREAM[4]); }
    if (id.includes("giant")) for (let a = 0; a < 5; a++) p.px(-side * 2 - 4 + a * 2, y - 1, C[4]);
    return;
  }
  if (crab) {
    p.ellipse(0, y + 1, 11, 6.5, C[0]); blob(p, 0, y, 10, 5.8, C);
    for (const x of [-5, 0, 5]) p.px(x, y - 3, C[4]);
    if (!back) for (const a of side ? [side] : [-1, 1]) { p.line(a * 3, y - 5, a * 3.5, y - 8, C[0]); p.ellipse(a * 3.5, y - 9, 1.4, 1.4, c$("#1d1826")); p.px(a * 3.5 - 0.5, y - 9.6, c$("#ffffff")); }
    if (id === "lobster") { for (let i = 1; i < 4; i++) blob(p, 0, y + 4 + i * 2.5, 5 - i, 2, C); }
    return;
  }
  const turtle = id === "turtle", boar = id.includes("boar"), deer = id === "deer", donkey = id === "donkey";
  const wool = id === "lamb", wolf = id.includes("wolf"), fox = id === "fox";
  if (turtle) {
    blob(p, 0, y - 2, 10, 7, WOOD);
    for (const [x, yy] of [[-4, -4], [3, -4], [-1, 0], [6, 0], [-6, 0]]) { p.ellipse(x, y + yy, 2.6, 2, LEAF[3]); p.ellipse(x, y + yy, 2.6, 2, (d) => (d > 0.7 ? LEAF[1] : 0)); }
    blob(p, side * 9, y + 1, 4, 3.4, C);
    if (!back) eyes(p, side * 9, y, side, C, null, 1.5);
    return;
  }
  blob(p, -side * 2, y, 10, 7, C);
  if (wool) for (const [x, yy] of [[-6, -4], [0, -6], [6, -4], [-7, 1], [7, 1], [-3, 2], [3, 2]]) blob(p, x - side * 2, y + yy, 3.6, 3.2, CREAM);
  if (boar) for (let x = -5; x <= 5; x += 2) p.line(x - side * 2, y - 7, x - side * 2 + 1, y - 10, C[0]);
  if (wolf) for (let x = -4; x <= 4; x += 2) p.line(x, y - 6, x + 1, y - 8, C[1]);
  // head
  const hx = side * 8, hy = y - 6 + bite;
  for (const a of side ? [-side] : [-1, 1]) {
    const ear = donkey ? 9 : deer ? 6 : wolf || fox ? 7 : id === "rabbit" ? 10 : 5;
    p.tri(hx + a * 2.5, hy - 3, hx + a * 4.5, hy - 3 - ear, hx + a * 6, hy - 1, C[1]); p.line(hx + a * 4, hy - 3, hx + a * 4.5, hy - 1 - ear, C[3]);
  }
  if (deer) for (const a of [-1, 1]) { p.polyline([[hx + a * 2, hy - 5], [hx + a * 4, hy - 12], [hx + a * 7, hy - 15]], WOOD[3]); p.line(hx + a * 4, hy - 10, hx + a * 7, hy - 11, WOOD[3]); p.line(hx + a * 3, hy - 8, hx + a * 1, hy - 12, WOOD[3]); }
  blob(p, hx, hy, 6, 5.4, C);
  if (id === "raccoon" && !back) p.rect(hx - 4.5, hy - 1.5, 9, 2.6, c$("#2a2030"));
  if (fox || wolf) p.tri(hx - 2.5 + side * 2, hy + 2, hx + 2.5 + side * 2, hy + 2, hx + side * 5, hy + 6, fox ? CREAM[4] : C[3]);
  if (!back) {
    eyes(p, hx, hy - 0.5, side, C, wolf && id.includes("snow") ? null : null, 2.5);
    const sx = hx + side * 3;
    if (boar) { blob(p, sx, hy + 3, 3, 2.2, RED); for (const a of [-1, 1]) p.polyline([[sx + a * 2.5, hy + 4], [sx + a * 3.5, hy + 1]], CREAM[4]); }
    else p.px(sx, hy + 2.5, c$("#1d1826"));
  }
  if (id === "angry-boar" && !back) p.line(hx - 4 + side * 2, hy - 3, hx - 1 + side * 2, hy - 2, c$("#1d1826")), p.line(hx + 4 + side * 2, hy - 3, hx + 1 + side * 2, hy - 2, c$("#1d1826"));
}

// ---------------------------------------------------------------- a few animals drawn on their own
/** A lobster: a segmented tail ending in a fan, a smooth carapace, two heavy claws held forward and long
 *  antennae sweeping back. Side-on it lies along the ground; facing us the tail rises behind it. */
function lobster(p, C, side, back, phase, step) {
  const y = -6 + step * 0.3, dark = c$("#1d1826"), snap = Math.max(0, wave(phase, 2)) * 1.2;
  const dir = back ? -1 : 1;
  const at = (t) => side ? [side * t * 9, y] : [0, y + dir * t * 6];
  const claw = (near) => {
    if (side) {
      const s = side, dy = near ? 0 : -2, tone = near ? 2 : 1;
      limb(p, s * 4, y + 1 + dy, s * 9, y + 2 + dy, 1.2, C, tone);
      blob(p, s * 12, y + 1.5 + dy, 3.4, 2.2, C, near ? 0 : -0.3);
      p.poly([[s * 14, y + 0.5 + dy - snap], [s * 17.5, y + dy - snap], [s * 14.5, y + 1.6 + dy]], C[0]);
      p.poly([[s * 14, y + 2 + dy], [s * 17, y + 2.6 + dy + snap], [s * 14.5, y + 3 + dy]], C[0]);
      p.line(s * 14.2, y + 0.8 + dy - snap, s * 16.5, y + 0.6 + dy - snap, C[3]);
      return;
    }
    for (const a of [-1, 1]) {
      const cy = back ? y - 7 : y + 6;
      limb(p, a * 3, y + dir * 2, a * 7, cy - dir * 1, 1.2, C, back ? 1 : 2);
      blob(p, a * 9, cy, 2.6, 3.2, C, back ? -0.3 : 0);
      p.poly([[a * 8.4, cy + dir * 2], [a * (7.6 + snap), cy + dir * 5.5], [a * 9.4, cy + dir * 2.6]], C[0]);
      p.poly([[a * 10, cy + dir * 2], [a * (11 - snap * 0.2), cy + dir * 5], [a * 9.2, cy + dir * 2.4]], C[0]);
    }
  };
  // antennae: long and thin, flicking back over the shell
  const flick = wave(phase, 1) * 1.5;
  for (const a of side ? [1] : [-1, 1]) {
    if (side) p.polyline([[side * 8, y - 1], [side * 6, y - 8], [-side * 2, y - 12 + flick], [-side * 9, y - 11 + flick]], C[3]);
    else { const h = at(0.9); p.polyline([[a, h[1]], [a * 5, h[1] - dir * 6], [a * 11, h[1] - dir * 12 + flick]], back ? C[1] : C[3]); }
  }
  if (back || side) claw(false);
  // walking legs: three thin pairs under the carapace
  for (let n = 0; n < 3; n++) for (const a of [-1, 1]) {
    if (side) { const lx = side * (n * 2 - 1); p.polyline([[lx, y + 1], [lx + side * 1.5, y + 3], [lx + side * 2, 0]], a > 0 ? C[1] : C[2]); }
    else p.polyline([[a * 3, y + dir * (1 + n * 1.4)], [a * 6.5, y + dir * (n * 1.4) + 1], [a * 7.5, 0]], C[1]);
  }
  // the tail: a fan of five plates, then four shrinking segments
  const fanAt = at(-1.3), segs = [-1.05, -0.8, -0.55, -0.3];
  if (side) {
    const [fx] = fanAt;
    p.poly([[fx + side * 2, y], [fx - side * 3, y - 4], [fx - side * 4.5, y], [fx - side * 3, y + 4]], C[1]);
    p.polyline([[fx - side * 3, y - 4], [fx - side * 4.5, y], [fx - side * 3, y + 4]], C[0]);
    p.line(fx + side, y, fx - side * 3.5, y, C[3]);
  } else {
    const [, fy] = fanAt;
    for (let i = -2; i <= 2; i++) p.poly([[i * 0.6, fy + dir], [i * 2.3 - 1, fy - dir * (3.6 - Math.abs(i) * 0.5)], [i * 2.3 + 1, fy - dir * (3.6 - Math.abs(i) * 0.5)]], C[i % 2 ? 2 : 3]);
    p.polyline([[-5.6, fy - dir * 2.4], [0, fy - dir * 3.8], [5.6, fy - dir * 2.4]], C[0]);
  }
  for (const [k, t] of segs.entries()) {
    const [sx, sy] = at(t);
    if (side) blob(p, sx, sy - 0.3, 2.3, 2.5 + k * 0.25, C);
    else blob(p, sx, sy, 2.6 + k * 0.4, 2.1, C, 0.15);
  }
  // the carapace, a seam down its middle, the rostrum pointing ahead
  const [cx, cy] = at(0.3);
  if (side) {
    blob(p, cx, cy - 0.5, 5.4, 3.4, C, 0.05);
    p.line(cx - side * 4, cy - 1, cx + side * 3, cy - 1, C[3]);
    p.tri(side * 8, y - 2, side * 8, y + 0.5, side * 11, y - 1, C[2]);
    p.rect(side * 7.5 - 0.5, y - 3, 1, 1, dark); p.px(side * 7.5, y - 3.5, C[4]);
  } else {
    blob(p, cx, cy, 4.2, 4.2, C, 0.05);
    p.line(cx, cy - 3, cx, cy + 3, C[back ? 1 : 3]);
    if (!back) {
      const [hx, hy] = at(0.9);
      p.tri(hx - 1, hy - 0.5, hx + 1, hy - 0.5, hx, hy + 2, C[3]);
      for (const a of [-1, 1]) { p.rect(hx + a * 2 - 0.5, hy - 1, 1, 1, dark); p.px(hx + a * 2, hy - 1.5, C[4]); }
    }
  }
  if (side) claw(true); else if (!back) claw(true);
}

/** A pufferfish, puffed up round: spines all over, a pale belly, big worried eyes, little fins sculling. */
function pufferfish(p, C, side, back, phase) {
  const puff = wave(phase, 1), r = 7.5 + puff * 0.6, y = -11 + Math.round(wave(phase, 1, 0.25)), dark = c$("#1d1826");
  const fin = Math.round(wave(phase, 3) * 1.5);
  if (side) p.poly([[-side * (r - 1), y], [-side * (r + 4), y - 3 + fin], [-side * (r + 3), y], [-side * (r + 4), y + 3 - fin]], C[1]);
  // spines first, so the body's rim crops their roots
  for (let k = 0; k < 18; k++) {
    const a = k / 18 * Math.PI * 2 + 0.1, l = r + 2.2 + puff * 0.4;
    p.line(Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1), Math.cos(a) * l, y + Math.sin(a) * l, k % 2 ? C[0] : C[1]);
  }
  blob(p, 0, y, r, r, C, 0.05);
  p.ellipse(side * 1, y + r * 0.45, r * 0.75, r * 0.42, CREAM[4], 0.9);
  for (const [dx, dy] of [[-3, -4], [1, -5], [4, -3], [-5, -1], [-1, -2]]) if (!side || dx * side < 2) p.px(dx + side, y + dy, C[1]);
  if (back) { p.line(-1, y - r + 1, 1, y - r + 1, C[4]); return; }
  // pectoral fins
  for (const a of side ? [side] : [-1, 1]) p.poly([[a * (side ? 2 : r - 1), y + 1], [a * (side ? 4 : r + 3), y - 1 + fin], [a * (side ? 4.5 : r + 3), y + 3 - fin]], GOLD[3], 0.85);
  for (const a of side ? [side] : [-1, 1]) {
    const ex = side ? side * 3.5 : a * 3.2, ey = y - 2;
    p.ellipse(ex, ey, 2, 2, CREAM[4]); p.rect(ex - (side ? 0 : a > 0 ? 0 : 1) + side * 0.5 - 0.5, ey - 0.5, 1.5, 1.5, dark); p.px(ex - 0.5, ey - 1, c$("#ffffff"));
  }
  const mx = side ? side * (r - 0.5) : 0, my = y + (side ? 1 : 2.5);
  p.ellipse(mx, my, 1.2, 1, RED[2]); p.px(mx, my, RED[0]);
}

/** A moon jellyfish: a see-through bell with a frilled rim and four pale rings inside, frilly mouth arms and
 *  fine trailing tentacles; the bell squeezes and relaxes as it swims. */
function jellyfish(p, C, phase) {
  const pulse = wave(phase, 1), y = -16 + Math.round(pulse * 1.5), rx = 9.5 - pulse * 0.8, ry = 7 + pulse * 0.6;
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * rx / 3.4, sw = wave(phase, 1, i / 7) * 2;
    p.polyline([[x, y + 3], [x + sw * 0.5, y + 8], [x - sw * 0.4, y + 12], [x + sw, y + 16]], C[3], 0.7);
  }
  for (const a of [-1, 1]) {
    const sw = wave(phase, 1, a * 0.2) * 1.5;
    p.beam(a * 1.5, y + 3, a * 2.5 + sw, y + 14, 1.6, C[4], 0.75);
    p.polyline([[a * 2.5, y + 4], [a * 3.5 + sw, y + 9], [a * 2 + sw, y + 13]], C[2], 0.8);
  }
  const edge = 1 - 1.15 / Math.max(1.5, ry * (p.k ?? 1));
  p.ellipse(0, y, rx, ry, (d, a) => (d > edge ? C[1] : lit(C, d, a, 0.2)));
  p.ellipse(0, y + ry * 0.55, rx * 0.95, ry * 0.32, C[1]);
  for (let x = -rx + 1; x <= rx - 1; x += 2.2) p.ellipse(x, y + ry * 0.62, 1.1, 0.9, C[3], 0.9);
  for (const [dx, dy] of [[-2.6, -1.4], [2.6, -1.4], [-2.6, 1.6], [2.6, 1.6]]) p.arc(dx, y + dy, 1.5, 0.8, 0, 6.28, C[4], 0.85);
  p.ellipse(-rx * 0.4, y - ry * 0.5, 2.4, 1.3, c$("#ffffff"), 0.7);
  p.glow?.(0, y, 14, GLOW.violet, 0.25);
}

/** A tom turkey, displaying: a full fan of banded tail feathers behind a round bronze body, drooping wings,
 *  a chest beard, and a pale blue head with a red wattle and snood that wobble as he gobbles. */
function turkey(p, C, side, back, phase, wind, step) {
  const y = -9, gob = Math.round(wave(phase, 2) * 1), fan = wind * 0.06, dark = c$("#1d1826");
  const F = [WOOD[0], WOOD[1], WOOD[2], WOOD[3], CREAM[3]];
  const BODY = [c$("#2a1c1e"), c$("#4a3030"), c$("#6e4836"), c$("#93683e"), c$("#c69a52")];
  const HEAD = c$("#a9c6e6"), HEADL = c$("#dfeeff");
  const tailFan = (cx, cy, r, plain) => {
    const n = 11, a0 = -Math.PI + 0.15 + fan, a1 = -0.15 - fan;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * (i + 0.5) / n, h = (a1 - a0) / n * 0.62;
      p.poly([[cx, cy], [cx + Math.cos(a - h) * r, cy + Math.sin(a - h) * r], [cx + Math.cos(a) * (r + 1), cy + Math.sin(a) * (r + 1)], [cx + Math.cos(a + h) * r, cy + Math.sin(a + h) * r]], F[i % 2 ? 1 : 2]);
      p.line(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), F[0]);
    }
    if (!plain) {
      p.arc(cx, cy, r - 0.5, 1.4, a0 - 0.05, a1 + 0.05, F[4]);
      p.arc(cx, cy, r - 2.5, 1.2, a0, a1, dark);
      p.arc(cx, cy, r - 5.5, 1, a0, a1, F[3]);
    } else p.arc(cx, cy, r - 1, 1, a0, a1, F[1]);
  };
  const legs = () => {
    for (const a of side ? [-1, 1] : [-1, 1]) {
      const lx = side ? a * 1.5 : a * 2.5, sh = a > 0 ? step : -step;
      p.line(lx, y + 4, lx + sh * 0.5, -1, RED[3]); p.line(lx - 1 + sh * 0.5, 0, lx + 1.5 + sh * 0.5, 0, RED[3]);
    }
  };
  const head = (hx, hy) => {
    p.ellipse(hx, hy, 2.2, 2.4, HEAD); p.px(hx - 1, hy - 1.5, HEADL);
    const s = side || 1;
    if (side) {
      p.tri(hx + s * 1.5, hy - 0.5, hx + s * 1.5, hy + 0.8, hx + s * 3.3, hy + 0.3, GOLD[3]);
      p.line(hx + s * 1.2, hy - 1.5, hx + s * 3 + gob * s * 0.5, hy + 2.5, RED[2]);
      p.ellipse(hx + s * 0.6, hy + 2.6 + gob * 0.5, 1.3, 1.8, RED[2]); p.px(hx + s * 0.6, hy + 3.2, RED[1]);
      p.px(hx + s * 0.6, hy - 0.6, dark);
    } else {
      p.tri(hx - 0.8, hy + 0.5, hx + 0.8, hy + 0.5, hx, hy + 2, GOLD[3]);
      p.line(hx + 0.5, hy - 1, hx + 1 + gob * 0.5, hy + 4, RED[2]);
      p.ellipse(hx - 0.5, hy + 3 + gob * 0.5, 1.4, 1.8, RED[2]); p.px(hx - 0.5, hy + 3.6, RED[1]);
      for (const a of [-1, 1]) p.px(hx + a * 1.2, hy - 0.6, dark);
    }
  };
  if (side) {
    const s = side;
    // the fan seen edge-on: a tall banded oval behind the body
    p.ellipse(-s * 4.5, y - 5, 3.2, 10, F[1]); p.ellipse(-s * 5.2, y - 5, 1.8, 9, F[2]);
    p.ellipse(-s * 4.5, y - 14.2, 2.6, 1.2, F[4]); p.line(-s * 6, y - 12.5, -s * 3, y - 12.5, dark);
    legs();
    blob(p, s * 0.5, y, 7, 5.5, BODY);
    p.ellipse(-s * 1, y + 1.5, 4.5, 2.6, BODY[1]); for (let i = 0; i < 3; i++) p.line(-s * (3 - i * 2), y + 0.5 + i, -s * (1 - i * 2), y + 2.5, CREAM[3]);
    for (const [dx, dy] of [[2, -2], [4, 0], [0, -3]]) p.px(s * dx, y + dy, BODY[4]);
    p.line(s * 5, y + 1, s * 5.5, y + 4, dark);
    limb(p, s * 4.5, y - 3, s * 6.5, y - 10, 1, [dark, HEAD, HEAD, HEADL, HEADL]);
    head(s * 6.5, y - 11 + gob);
    return;
  }
  tailFan(0, y - 2, 14, back);
  legs();
  if (back) {
    blob(p, 0, y, 7, 5.8, BODY, -0.2);
    p.ellipse(0, y - 6.5, 1.8, 2, HEAD);
    return;
  }
  // drooping wings at the sides, barred in white
  for (const a of [-1, 1]) {
    p.ellipse(a * 6, y + 1.5, 2.6, 4, BODY[1]);
    for (let i = 0; i < 3; i++) p.line(a * 5, y + 1 + i * 1.5, a * 7, y + 1.5 + i * 1.5, CREAM[3]);
  }
  blob(p, 0, y, 6.6, 6, BODY, 0.05);
  for (const [dx, dy] of [[-3, -2], [3, -2], [-1, 1], [2, 2], [-3, 2], [0, -3]]) p.px(dx, y + dy, BODY[4]);
  p.line(0, y + 1, 0, y + 4, dark); p.px(-0.5, y + 4, dark);
  p.line(0, y - 4, 0, y - 8, HEAD); p.line(1, y - 4, 1, y - 7, HEAD);
  head(0, y - 10 + gob);
}

/** Draw one creature, feet at (0, 0). spec: { family, palette }, C its ramp, the rest its pose this frame. */
export function drawCreature(p, spec, id, C, { phase, state, facing, tails, natural = true }) {
  const side = facing === "left" ? -1 : facing === "right" ? 1 : 0, back = facing === "up", wind = wave(phase);
  const step = ["move", "walk"].includes(state) ? Math.round(2 * wave(phase, 2)) : 0;
  const beat = state.startsWith("attack") ? Math.sin(Math.PI * phase) : 0;
  const bite = state === "eat" ? Math.round(5 * Math.max(0, wave(phase, 2))) : 0;
  const f = spec.family;
  if (bite > 3 && !back) { p.px(side * 10, -2, GOLD[3]); p.px(side * 10 + 2, -1, LEAF[4]); }
  if (id === "lobster") return lobster(p, C, side, back, phase, step);
  if (id === "pufferfish") return pufferfish(p, C, side, back, phase);
  if (id === "jellyfish") return jellyfish(p, C, phase);
  if (id === "turkey") return turkey(p, C, side, back, phase, wind, step);
  if (f === "bird" && natural && id in PLUME) C = PLUME[id];
  if (f === "bird" && perched(id, state)) return perchedBird(p, id, C, natural, side, back, phase, step, bite, state);
  if (f === "slime") slime(p, id, C, side, back, wind, beat);
  else if (f === "ghost" || f === "elemental") ghost(p, id, f, C, side, back, phase, wind, beat);
  else if (["jelly", "snail", "plant", "mimic", "mushroom", "worm"].includes(f)) oddity(p, id, f, C, side, back, phase, wind, beat, bite);
  else if (["bird", "bat", "bee", "dragon", "insect"].includes(f)) winged(p, id, f, C, side, back, phase, wind, bite);
  else crawler(p, id, f, C, side, back, phase, step, wind, beat, bite, tails);
  void rand; void STEEL; void LEAF;
}
