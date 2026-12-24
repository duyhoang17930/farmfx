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
const ZSHIRT = [c$("#22283a"), c$("#33405a"), c$("#4a5c78"), c$("#687c96"), c$("#90a2b8")];
const MOSS = [c$("#1e2a1c"), c$("#2f4228"), c$("#465c34"), c$("#627842"), c$("#8a9a5a")];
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
/** A limb with a bend in it: upper and lower part, the lower a little thinner, and a knob at the joint for bony or
 *  stony bodies, so arms and legs read as jointed instead of one stiff bar. */
function jointed(p, x0, y0, x1, y1, w, C, tone, bend, knob) {
  const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2;
  limb(p, x0, y0, mx, my, w, C, tone);
  limb(p, mx, my, x1, y1, Math.max(1, w * 0.85), C, tone);
  if (knob) blob(p, mx, my, w * 0.62 + 0.4, w * 0.58 + 0.4, C);
}
/** A cape that hangs from the shoulders and flares to a hem that ripples in the wind: folds catch the light,
 *  the lining shows at the turned-back edges, a fur collar sits on top. */
function flowingCape(p, W, top, back, phase) {
  const hem = [], n = 9, x0 = -W - 6, x1 = W + 6;
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = x0 + (x1 - x0) * u;
    hem.push([x, -1 + Math.sin(phase * Math.PI * 2 + u * 7) * 1.1 + (i % 2) * 0.8]);
  }
  const outline = [[-W - 1, top + 1], [W + 1, top + 1], ...hem.slice().reverse()];
  p.poly(outline, (x) => { const u = (x - x0) / (x1 - x0), f = Math.sin(u * Math.PI * 4 + 0.6); return f > 0.55 ? CAPE[back ? 3 : 3] : f < -0.55 ? CAPE[1] : CAPE[2]; });
  for (let i = 1; i < n; i += 2) { const [hx, hy] = hem[i]; p.line(hx * 0.45, top + 4, hx, hy - 1, CAPE[1]); }
  // the lining turned back at the edges, then the hem line
  for (const a of [-1, 1]) p.poly([[a * (W + 1), top + 2], [a * (W + 6), -1.5], [a * (W + 3.5), -1.5]], GOLD[2]);
  p.polyline(hem, CAPE[0]);
  p.polyline([[-W - 1, top + 1], hem[0]], CAPE[0]); p.polyline([[W + 1, top + 1], hem[n]], CAPE[0]);
  // fur collar
  for (let x = -W - 1; x <= W + 1; x += 2) blob(p, x, top + 1, 1.8, 1.5, CREAM);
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

// ---------------------------------------------------------------- people and things shaped like them
function humanoid(p, id, f, C, side, back, step, beat, phase = 0, wind = 0) {
  const golem = f === "golem", bone = f === "bone", treant = f === "treant", demon = f === "demon", mummy = f === "mummy";
  const wizard = f === "wizard", lava = id.includes("lava"), crystal = id.includes("crystal"), ice = id.includes("ice");
  const knight = id.includes("knight"), king = /king|pharaoh/.test(id), archer = id.includes("archer");
  const big = golem || treant ? 1.25 : demon ? 1.12 : 1;
  const body = lava ? [c$("#2a2731"), c$("#433c49"), c$("#5e5161"), c$("#836e78"), c$("#b8958f")] : C;
  const skin = bone ? BONE : C;
  // at rest the body breathes: the chest rises and settles half a step over the loop
  const breath = step || beat ? 0 : wind * 0.7;
  const W = 7 * big, top = -21 * big + step - 2 * beat + breath, hy = top - (golem ? 3 : demon ? 3.5 : treant ? 1 : 5.5), hx = side * 2;
  // the dark wizard stands in a slowly turning circle of runes
  if (id === "dark-wizard") {
    p.ellipse(0, -1, 15, 4.2, VIOLET[2]); p.ellipse(0, -1, 13.5, 3.4, c$("#241a30")); p.ellipse(0, -1, 9, 2.2, c$("#2e2240"));
    for (let i = 0; i < 8; i++) { const a = (i / 8 + phase * 0.25) * Math.PI * 2, x = Math.cos(a) * 13.8, y = -1 + Math.sin(a) * 3.7; p.px(x, y, i % 2 ? GLOW.violet : VIOLET[4]); }
    p.glow?.(0, -2, 14, GLOW.violet, 0.3);
  }
  // a cape or a robe hangs behind everything
  if (king && !mummy && !golem) flowingCape(p, W, top, back, phase);
  // a treant stands on roots that spread over the ground
  if (treant) for (const a of [-1, 1]) for (let k = 0; k < 3; k++) {
    const fx0 = a * 4.5 * big, ex = fx0 + a * (5 + k * 3.5), ey = 1.5 + k * 0.6 - (k === 1 ? 1.5 : 0);
    p.beam(fx0, -2, (fx0 + ex) / 2, ey - 1.2, 2.6 - k * 0.4, WOOD[1]); p.beam((fx0 + ex) / 2, ey - 1.2, ex, ey, 1.6 - k * 0.3, WOOD[1]);
    p.line(fx0, -3, (fx0 + ex) / 2, ey - 2.2, WOOD[3]);
  }
  if (demon) for (const a of [-1, 1]) {
    // bat-like wings: an arm bone to a clawed wrist, finger bones fanning down, the membrane scalloped between them
    const wx = a * (W + 1), wy = top + 2, lift = Math.round(wind * 1.5), wr = [wx + a * 9, wy - 10 + lift], tipw = [wx + a * 18, wy - 6 + lift];
    const fingers = [[wx + a * 18, wy - 6 + lift], [wx + a * 17, wy + 3 + lift], [wx + a * 12, wy + 9], [wx + a * 6, wy + 10]];
    const mem = [[wx, wy], wr, tipw];
    for (let k = 1; k < fingers.length; k++) { const [px0, py0] = fingers[k - 1], [px1, py1] = fingers[k]; mem.push([(px0 + px1) / 2 - a * 1.5, (py0 + py1) / 2 - 1.5], [px1, py1]); }
    mem.push([wx, wy + 8]);
    p.poly(mem, C[1]);
    for (const [fx2, fy2] of fingers) p.line(wr[0], wr[1], fx2, fy2, C[0]);
    p.polyline([[wx, wy], wr, tipw], C[0]); p.line(wx, wy - 1, wr[0], wr[1] - 1, C[3]);
    p.tri(wr[0], wr[1] - 1, wr[0] + a * 2, wr[1] - 4, wr[0] - a * 0.5, wr[1] - 2, CREAM[3]);
  }
  if (demon && !back) p.polyline([[3, -6], [10, -3], [13, -9], [15, -10]], C[1]), p.tri(13, -12, 17, -10, 14, -8, C[2]);
  // legs and feet
  if (wizard) {
    panel(p, [[-W + 1, top + 4], [W - 1, top + 4], [W + 3, 0], [-W - 3, 0]], body, -W - 3, W + 3);
    p.line(-W - 2.5, -1, W + 2.5, -1, GOLD[2]); // gold trim at the hem
    for (let x = -W; x <= W; x += 3) p.px(x, -2, body[0]);
    p.poly([[0, top + 6], [1.5, -1], [-1.5, -1]], body[0]);
    p.line(0, top + 7, -1, -1.5, GOLD[3]);
  } else for (const a of [-1, 1]) {
    const lx = a * (golem ? 4.5 : 3) * big, fx = lx + a * step * 0.6, legW = golem ? 5.5 : bone ? 2 : treant ? 4.5 : 3.2;
    const legC = bone ? BONE : treant ? WOOD : golem ? body : mummy ? BONE : body;
    jointed(p, lx, top + 12, fx, -2, legW, legC, bone ? 2 : 1, a * (golem ? 0.4 : 0.8), bone);
    if (bone || treant) blob(p, lx, top + 12, legW * 0.6 + 0.6, legW * 0.5 + 0.5, legC); // hip
    if (treant) { p.line(fx, -1, fx + a * 3, 0, WOOD[1]); p.line(fx, -1, fx - a * 2, 0, WOOD[1]); }
    else blob(p, fx + a * 0.5, -1.2, legW * 0.75 + 0.6, 1.6, golem ? body : knight ? STEEL : WOOD);
  }
  // torso
  const tb = top + 13 * big;
  // the torso: a flared trunk for a treant, a chipped block for a golem, a tapering chest for the rest
  const torso = treant ? [[-W, top], [W, top], [W + 0.5, tb - 3], [W + 3, tb + 1], [W - 2, tb], [-W + 2, tb], [-W - 3, tb + 1], [-W - 0.5, tb - 3]]
    : golem ? [[-W, top + 1], [-W + 2, top - 0.5], [-1, top], [1, top - 0.8], [W - 1.5, top], [W, top + 2], [W - 0.5, top + 5], [W - 1.8, tb - 4], [W - 1, tb - 2], [W - 3.5, tb], [1, tb - 0.6], [-W + 3, tb], [-W + 0.8, tb - 2.5], [-W + 1.5, tb - 5], [-W - 0.5, top + 4]]
    : demon ? [[-W - 3, top + 2], [-3, top - 1], [3, top - 1], [W + 3, top + 2], [W + 1.5, top + 5], [W - 3, tb - 2], [W - 3.5, tb], [-W + 3.5, tb], [-W + 3, tb - 2], [-W - 1.5, top + 5]]
    : [[-W, top], [W, top], [W - 1.5, tb - 3], [W - 3, tb], [-W + 3, tb], [-W + 1.5, tb - 3]];
  if (!wizard) panel(p, torso,
    treant ? WOOD : golem ? body : knight ? STEEL : mummy ? BONE : bone ? [c$("#2b2532"), c$("#3f3646"), c$("#5b4e5a"), c$("#7a6a73"), c$("#a3929a")] : demon ? C : id === "zombie" ? ZSHIRT : id === "swamp-monster" ? MOSS : [c$("#2c2433"), c$("#4a3a44"), c$("#6a5150"), c$("#8c6c5c"), c$("#b2917a")], -W, W);
  else panel(p, [[-W, top], [W, top], [W + 1, top + 8], [-W - 1, top + 8]], body, -W, W, 3);
  if (id === "zombie" && !back) {
    // a shirt gone to rags: torn into tongues at the hem, a rip showing the grey skin, a row of stitches
    for (let x = -W + 2.5; x < W - 2; x += 2.6) p.tri(x - 1, tb, x + 1, tb, x, tb - 2.4, skin[2]);
    p.poly([[2, top + 3], [4.5, top + 4], [3.5, top + 7], [1.5, top + 6]], skin[2]); p.px(2.5, top + 5, skin[1]);
    p.line(-4, top + 6, -1.5, top + 9, ZSHIRT[0]); for (let k = 0; k < 3; k++) p.line(-4.2 + k, top + 7.4 + k, -2.8 + k, top + 6.6 + k, CREAM[3]);
    p.line(0, top, 0, top + 2, ZSHIRT[4]);
  }
  if (id === "swamp-monster") {
    // a hulk of mud and moss: clumps on the shoulders, weed hanging in strands, a drip of water
    for (const [mx, my, r] of [[-W + 1, top + 0.5, 3], [W - 1, top + 0.5, 3], [-2, top + 8, 2.2], [3, tb - 3, 2.4]]) blob(p, mx, my, r, r * 0.75, LEAF);
    for (const x of [-W + 2, -1, 4, W - 2]) p.polyline([[x, top + 1], [x + 0.5, top + 6], [x - 0.5, tb + 2]], LEAF[1]);
    p.px(-3, tb, WATER[4]); p.px(5, tb + 2, WATER[3]);
  }
  if (bone && !back) {
    // a ribcage: curved ribs either side of the breastbone with dark gaps between, a spine, a pelvis
    for (let r = 0; r < 4; r++) for (const a of [-1, 1]) p.polyline([[a * 1, top + 2.5 + r * 2.2], [a * (W - 2), top + 2 + r * 2.4], [a * (W - 2.5), top + 3.5 + r * 2.4]], BONE[r & 1 ? 2 : 3]);
    p.line(0, top + 1, 0, tb - 1, BONE[4]); p.line(0.6, top + 1, 0.6, tb - 1, BONE[2]);
    p.poly([[-4, tb - 2], [4, tb - 2], [3, tb + 1], [0, tb + 2], [-3, tb + 1]], BONE[2]); p.line(-4, tb - 2, 4, tb - 2, BONE[4]);
  }
  if (demon && !back) {
    // chest and belly: a V of muscle, not a box
    p.polyline([[-W + 1, top + 2], [-1, top + 5], [0, top + 4.5], [1, top + 5], [W - 1, top + 2]], C[1]);
    for (let r = 0; r < 3; r++) { p.line(-2, top + 7 + r * 2, -0.5, top + 7 + r * 2, C[1]); p.line(0.5, top + 7 + r * 2, 2, top + 7 + r * 2, C[1]); }
    p.line(-W + 1, top + 1, -2, top + 3.5, C[3]);
  }
  if (demon) { // a ragged loincloth on a bone-studded belt
    panel(p, [[-W + 3, tb - 1], [W - 3, tb - 1], [W - 3.5, tb + 5], [1.5, tb + 3.5], [0, tb + 6], [-1.5, tb + 3.5], [-W + 3.5, tb + 5]], WOOD, -W + 3, W - 3, 1);
    p.line(-W + 3, tb - 1, W - 3, tb - 1, c$("#2a1a24"));
    for (const x of [-3, 0, 3]) p.px(x, tb - 1, CREAM[4]);
  }
  if (treant) {
    for (const [kx, ky] of [[-2.5, top + 6], [3, top + 9]]) { p.ellipse(kx, ky, 1.8, 1.4, WOOD[0]); p.px(kx, ky, WOOD[2]); }
    for (const [mx, my] of [[-W + 1, top + 1], [W - 2, top + 2], [-W + 3, top]]) blob(p, mx, my, 1.8, 1.2, LEAF);
  }
  if (golem && !lava && !crystal && !ice) for (const [mx, my] of [[-W + 2, top + 0.5], [W - 3, top + 1]]) blob(p, mx, my, 2, 1.1, LEAF);
  if (golem) { p.polyline([[W - 2, top + 2], [W - 4, top + 5], [W - 3, top + 8]], body[0]); p.px(W - 3, top + 4, body[3]); }
  if (mummy) for (let r = 0; r < 4; r++) p.line(-W + 1, top + 2 + r * 3, W - 1, top + 3.5 + r * 3, BONE[r & 1 ? 1 : 4]);
  if (treant) for (let r = 0; r < 4; r++) p.line(-W + 2 + r * 3, top + 2, -W + 3 + r * 3, tb - 2, WOOD[r & 1 ? 1 : 3]);
  if (golem) {
    p.polyline([[-W + 2, top + 3], [-1, top + 6], [1, top + 9], [-2, tb - 2]], lava ? GLOW.gold : body[0]);
    if (lava) { // molten veins running through the whole body, embers lifting off it
      for (const L of [[[W - 2, top + 3], [W - 4, top + 7], [W - 2.5, tb - 3]], [[-W + 1, tb - 5], [-W + 4, tb - 7], [-2, tb - 4]], [[2, top + 1], [4, top + 3]]]) p.polyline(L, GLOW.gold);
      for (let i = 0; i < 4; i++) { const k = (phase * 1.5 + i / 4) % 1; p.px((i - 1.5) * 6 + Math.sin(k * 7 + i) * 1.5, top - 4 - k * 14, k < 0.5 ? GLOW.gold : RED[3]); }
      p.glow?.(0, top + 8, 18, GLOW.red, 0.18);
    }
    if (!lava && !crystal && !ice) { // a carved rune on the chest, glowing, and a creeper of ivy over the shoulder
      const c = c$("#8ff0d0");
      p.polyline([[-3.5, top + 5], [0, top + 1.5], [3.5, top + 5], [0, top + 8.5], [-3.5, top + 5]], c); p.px(0, top + 5, c); p.line(0, top + 8.5, 0, top + 12, c); p.line(-2, top + 10.5, 2, top + 10.5, c);
      p.glow?.(0, top + 5, 8, c, 0.35 + 0.15 * wind);
      p.polyline([[-W + 1, top], [-W + 2, top + 4], [-W + 1, top + 8], [-W + 2.5, top + 12]], LEAF[2]);
      for (const y of [top + 3, top + 7, top + 11]) p.px(-W + 3, y, LEAF[3]);
    }
    if (lava || crystal) { const c = lava ? GLOW.gold : GLOW.ice; p.poly([[0, top + 4], [2.5, top + 6.5], [0, top + 9], [-2.5, top + 6.5]], c); p.glow?.(0, top + 6.5, 9, c, 0.45); }
  }
  if (knight) { p.line(-W + 1, top + 5, W - 1, top + 5, STEEL[4]); p.rect(-1, top + 1, 2, 10, STEEL[1]); }
  if (id === "desert-pharaoh" && !back) {
    // a broad usekh collar in bands of gold, lapis and carnelian; a gold belt over a pleated white kilt
    for (const [r, c] of [[W - 0.5, GOLD[3]], [W - 2, WATER[2]], [W - 3.4, GOLD[2]], [W - 4.6, RED[3]]]) p.arc(0, top - 0.5, r, 1.3, 0.25, Math.PI - 0.25, c);
    p.poly([[-W + 1, tb - 1], [W - 1, tb - 1], [W + 0.5, tb + 5], [-W - 0.5, tb + 5]], CREAM[4]);
    for (let x = -W + 2; x < W - 1; x += 2) p.line(x, tb, x + 0.5, tb + 4, CREAM[2]);
    p.rect(-W + 1, tb - 2, W * 2 - 2, 2, GOLD[3]); p.poly([[-1.5, tb], [1.5, tb], [1, tb + 5], [-1, tb + 5]], GOLD[2]);
  }
  if (id === "goblin-king" && !back) {
    // a pot belly bulging out of the vest, leather straps crossed over it, a skull for a buckle
    blob(p, 0, tb - 4, W - 2, 4.6, skin, 0.15);
    p.line(-W + 1, top + 1, W - 2, tb - 2, WOOD[1]); p.line(-W + 1.5, top + 1, W - 1.5, tb - 2, WOOD[3]); p.px(0.5, tb - 5, skin[1]);
    blob(p, 0, tb - 1.5, 1.8, 1.6, BONE); p.px(-0.6, tb - 1.8, c$("#1d1826")); p.px(0.6, tb - 1.8, c$("#1d1826"));
  }
  if (!bone && !golem && !mummy && !treant && !wizard && !knight && id !== "swamp-monster") { p.line(-W + 1, tb - 3, W - 1, tb - 3, WOOD[1]); p.px(0, tb - 3, GOLD[3]); }
  // arms, held things
  for (const a of [-1, 1]) {
    const sx = a * (W + (demon ? 1.5 : -0.5)), reach = a === 1 ? beat * 5 : 0, hx2 = a * (W + (golem ? 4.5 : 3) + reach), hy2 = top + (golem ? 17 : 11) - beat * (golem ? 4 : 2) + step * a * 0.5;
    const zombie = id === "zombie" || id === "swamp-monster";
    const ex = zombie && !back ? a * (W - 1) : hx2, ey = zombie && !back ? top + 6 : hy2;
    const armC = golem ? body : bone ? BONE : treant ? WOOD : wizard ? body : skin, armW = golem ? 5 : bone ? 1.8 : treant ? 3.4 : 3;
    if (bone || treant) blob(p, sx, top + 2, armW * 0.7 + 0.6, armW * 0.62 + 0.6, armC); // shoulder
    if (wizard) { // a bell sleeve, the hand peeking from the cuff
      panel(p, [[sx - a * 1.5, top + 0.5], [sx + a * 2, top + 1], [hx2 + a * 3, hy2 + 1.5], [hx2 - a * 2.5, hy2 + 2.5]], body, Math.min(sx, hx2) - 3, Math.max(sx, hx2) + 3, 2);
      p.line(hx2 - a * 2.5, hy2 + 2.5, hx2 + a * 3, hy2 + 1.5, GOLD[2]);
      blob(p, hx2, hy2 + 3, 1.6, 1.4, [c$("#2a2030"), c$("#5a4a68"), c$("#8a7c98"), c$("#b0a2bc"), c$("#d4c8dc")]);
    } else if (zombie && !back) limb(p, sx, top + 2, ex, ey, armW, armC, 2);
    else jointed(p, sx, top + 2, ex, ey, armW, armC, 2, a * (golem ? 1 : 1.6), bone);
    if (zombie && !back) { limb(p, ex, ey, a * (W - 2.5), top + 9.5, 3, skin); blob(p, a * (W - 2.5), top + 10.5, 2, 1.8, skin); for (const d of [-1, 0, 1]) p.px(a * (W - 2.5) + d, top + 12.2, skin[1]); }
    else if (golem) {
      blob(p, hx2, hy2, 4.6, 4.2, body);
      for (let k = -1; k <= 1; k++) p.line(hx2 + k * 1.6 - 0.5, hy2 + 1.5, hx2 + k * 1.6 + 0.5, hy2 + 3.2, body[0]); // knuckles
    }
    if (golem) { // a boulder of a shoulder over the arm, a crack across it
      blob(p, sx + a * 0.5, top + 1, 5, 4.4, armC, 0.1);
      if (ice) p.ellipse(sx + a * 0.5, top - 2.2, 4, 1.4, CREAM[4]);
      p.polyline([[sx + a * 1.5, top - 2], [sx + a * 0.3, top + 0.5], [sx + a * 1.8, top + 2.5]], armC[0]);
    }
    else if (treant) { for (const d of [-1, 0, 1]) p.line(hx2, hy2, hx2 + a * 2 + d * 2, hy2 + 3, WOOD[2]); blob(p, hx2 + a * 2, hy2 - 1, 2.2, 1.8, id.includes("corrupted") ? VIOLET : LEAF); }
    else if (!wizard && !(zombie && !back)) blob(p, hx2, hy2, demon ? 2.4 : 1.8, demon ? 2.2 : 1.8, skin);
    if (demon) for (const d of [-1, 0, 1]) p.line(hx2 + d * 1.2, hy2 + 1.5, hx2 + d * 1.6 + a * 0.4, hy2 + 3.5, CREAM[4]);
    if (golem && (crystal || ice)) {
      const x = sx, y = top - 1;
      p.poly([[x - a * 3, y + 3], [x + a * 1, y - 8], [x + a * 5, y - 2], [x + a * 4, y + 3]], crystal ? C[1] : WATER[2]);
      p.poly([[x - a * 1.5, y + 2], [x + a * 1, y - 6], [x + a * 3, y - 2], [x + a * 2.5, y + 2]], crystal ? C[3] : WATER[4]);
    }
    if (lava && a === 1) p.polyline([[sx, top + 2], [sx + 2, top + 5], [sx + 1, top + 8]], GLOW.gold);
  }
  const hand = W + 3 + beat * 5;
  if (wizard) {
    p.line(hand + 1, -1, hand + 1, top - 10, WOOD[1]); p.line(hand + 2, -1, hand + 2, top - 10, WOOD[3]);
    blob(p, hand + 1.5, top - 12, 3, 3, VIOLET); p.glow?.(hand + 1.5, top - 12, 10, GLOW.violet, 0.6); p.px(hand + 0.5, top - 13, c$("#ffffff"));
  }
  if (archer) { p.arc(hand + 2, top + 9, 8, 1.4, -1.3, 1.3, WOOD[3]); p.arc(hand + 2, top + 9, 8, 0.6, -1.3, 1.3, WOOD[1]); p.line(hand + 4.2, top + 1.5, hand + 4.2, top + 16.5, CREAM[4]); }
  if (id === "goblin-warrior" || id === "goblin-king") { limb(p, hand, top + 10, hand + 4, top - 2, 2, WOOD); blob(p, hand + 5, top - 4, 3.2, 3.6, WOOD); for (const [dx, dy] of [[3, -7], [8, -5], [7, -1]]) p.px(hand + dx, top + dy, STEEL[4]); }
  if (knight || id === "dark-knight") {
    p.line(hand, top + 10, hand + 1, top - 8, STEEL[3]); p.line(hand + 1, top + 10, hand + 2, top - 8, STEEL[1]); p.px(hand + 1, top - 9, STEEL[4]);
    p.line(hand - 2, top + 9, hand + 4, top + 9, GOLD[2]);
    if (!back) { panel(p, [[-W - 5, top + 3], [-W + 1, top + 3], [-W + 1, top + 11], [-W - 2, top + 14], [-W - 5, top + 11]], STEEL, -W - 5, -W + 1, 2); p.line(-W - 2, top + 5, -W - 2, top + 12, GOLD[3]); }
  }
  if (id === "desert-pharaoh") { p.line(hand + 1, top + 12, hand + 1, top - 6, GOLD[2]); p.arc(hand - 1, top - 6, 2.5, 1, Math.PI, Math.PI * 2, GOLD[3]); }
  // head
  if (golem) {
    // a heavy head hunched down between the shoulder boulders: a shadow where it sinks in, a brow ledge jutting
    // over two deep sockets with the eyes burning in them, and a seam for the jaw
    const t2 = hy - (ice ? 7.5 : crystal ? 7 : 5.5), eg = lava ? GLOW.gold : crystal || ice ? GLOW.ice : id === "dark-knight" ? GLOW.red : c$("#8ff0d0");
    p.ellipse(hx, hy + 5.5, 7, 2.2, body[0]);
    panel(p, [[hx - 5, hy + 5], [hx - 6, hy + 1], [hx - 6, t2 + 2.5], [hx - 3.5, t2], [hx - 0.5, t2 + 0.8], [hx + 3, t2], [hx + 5.5, t2 + 2], [hx + 6, hy + 1], [hx + 5, hy + 5], [hx + 2, hy + 6], [hx - 2, hy + 6]], body, hx - 6, hx + 6, 2);
    p.polyline([[hx - 3, t2 + 1], [hx - 1.5, t2 + 3.5], [hx - 3, t2 + 5]], body[0]); p.px(hx + 3, t2 + 1.5, body[4]);
    if (!back) {
      p.line(hx - 5.5 + side, hy - 2.5, hx + 5.5 + side, hy - 2.5, body[4]); p.line(hx - 5.5 + side, hy - 1.5, hx + 5.5 + side, hy - 1.5, body[3]);
      p.line(hx - 5 + side, hy - 0.5, hx + 5 + side, hy - 0.5, body[0]);
      for (const sd of side ? [side] : [-1, 1]) {
        const ex = hx + sd * 2.7 + side * 1.5;
        p.rect(ex - 1.5, hy - 0.5, 3, 2.5, c$("#16121c")); p.rect(ex - 1, hy, 2, 1.2, eg); p.px(ex - 1 + (sd > 0 ? 1 : 0), hy, c$("#ffffff"));
        p.glow?.(ex, hy + 0.5, 4.5, eg, 0.5);
      }
      p.line(hx - 3.5 + side, hy + 3.8, hx + 3.5 + side, hy + 3.8, body[0]); p.line(hx - 3 + side, hy + 4.6, hx + 3 + side, hy + 4.6, body[3]);
      if (lava) { p.line(hx - 2.5 + side, hy + 3.8, hx + 2.5 + side, hy + 3.8, GLOW.gold); p.glow?.(hx + side, hy + 4, 5, GLOW.red, 0.4); }
    }
    if (ice) { // a cap of snow on the crown and a beard of icicles under the jaw
      p.ellipse(hx, t2 + 0.8, 5, 1.6, CREAM[4]); p.px(hx - 2, t2 + 2, CREAM[4]); p.px(hx + 3, t2 + 2.2, CREAM[4]);
      if (!back) for (const k of [-3, -1.5, 0, 1.5, 3]) p.tri(hx + side + k - 0.8, hy + 5, hx + side + k + 0.8, hy + 5, hx + side + k, hy + 7.5 + (Math.abs(k) < 1 ? 2.5 : Math.abs(k) < 2 ? 1.5 : 0), WATER[4]);
    }
    if (crystal) for (const [dx, h] of [[-3, 4], [0.5, 6], [3.5, 3.5]]) { p.poly([[hx + dx - 1.4, t2 + 1.5], [hx + dx, t2 - h], [hx + dx + 1.4, t2 + 1.5]], C[3]); p.line(hx + dx - 0.4, t2, hx + dx, t2 - h + 1, C[4]); }
  } else if (treant) {
    // no head of its own: a crown of foliage over the trunk and shoulders, the face carved into the bark below it
    const leaves = id.includes("corrupted") ? VIOLET : LEAF, glow = id.includes("corrupted") ? GLOW.violet : GLOW.green;
    for (const [x, y, r] of [[-12, -1, 4.5], [12, -2, 4.5], [-8, -7, 6], [8, -8, 6.5], [0, -11, 7], [-4, -4, 5], [5, -4, 5]]) blob(p, hx + x * 0.5 + x * 0.5 * big, hy - 1 + y * 0.85, r * big, r * 0.8 * big, leaves);
    if (!back) {
      for (const a of side ? [side] : [-1, 1]) { const ex = hx + a * 2.6 + side * 1.5; p.ellipse(ex, hy + 3, 1.9, 1.5, c$("#1a1210")); glowEye(p, ex, hy + 3, glow); }
      p.ellipse(hx + side * 1.5, hy + 7.5, 2.6, 1.3, c$("#1a1210")); p.line(hx - 4 + side, hy + 1, hx - 1 + side, hy + 2, WOOD[0]); p.line(hx + 4 + side, hy + 1, hx + 1 + side, hy + 2, WOOD[0]);
    }
  } else if (wizard) {
    blob(p, hx, hy + 1, 6, 5.5, body);
    p.poly([[hx - 8, hy + 1], [hx + 8, hy + 1], [hx + 3, hy - 9], [hx + 6, hy - 15], [hx - 1, hy - 10]], body[1]);
    p.polyline([[hx - 8, hy + 1], [hx - 1, hy - 10], [hx + 6, hy - 15], [hx + 3, hy - 9], [hx + 8, hy + 1]], body[0]);
    p.line(hx - 6, hy, hx + 6, hy, body[3]);
    if (!back) { p.ellipse(hx, hy + 2, 4, 3, c$("#1a1422")); eyes(p, hx, hy + 2, side, body, GLOW.violet, 1.5); }
  } else {
    const hr = bone ? 6 : demon ? 5.2 : 6;
    if (id.startsWith("goblin") || demon === false && f === "folk" && id !== "zombie" && id !== "swamp-monster")
      for (const a of side ? [-side] : [-1, 1]) { p.tri(hx + a * 4, hy - 2, hx + a * 12, hy - 6, hx + a * 5, hy + 2, skin[1]); p.line(hx + a * 5, hy - 1, hx + a * 10, hy - 5, skin[3]); }
    if (demon) {
      for (const a of side ? [-side] : [-1, 1]) { p.tri(hx + a * 4, hy - 1, hx + a * 8.5, hy - 4, hx + a * 4.5, hy + 2, C[1]); p.line(hx + a * 5, hy - 0.5, hx + a * 7.5, hy - 3, C[3]); }
    }
    blob(p, hx, hy, hr, hr * 0.92, mummy ? BONE : skin);
    if (demon) { // a pointed jaw
      p.poly([[hx - 4.5 + side, hy + 1.5], [hx + 4.5 + side, hy + 1.5], [hx + side * 2 + 1, hy + 7], [hx + side * 2 - 1, hy + 7]], C[2]);
      p.polyline([[hx - 4.5 + side, hy + 2.5], [hx + side * 2 - 1, hy + 7], [hx + side * 2 + 1, hy + 7], [hx + 4.5 + side, hy + 2.5]], C[0]);
      p.line(hx - 3 + side, hy + 2, hx - 1 + side, hy + 4.5, C[3]);
    }
    if (demon) for (const a of [-1, 1]) { p.poly([[hx + a * 3, hy - 4], [hx + a * 7, hy - 9], [hx + a * 6, hy - 13], [hx + a * 9, hy - 9], [hx + a * 6, hy - 3]], CREAM[3]); p.line(hx + a * 6, hy - 12, hx + a * 8, hy - 9, CREAM[1]); }
    if (mummy && id !== "desert-pharaoh") { for (let r = 0; r < 3; r++) p.line(hx - 5, hy - 3 + r * 3, hx + 5, hy - 2 + r * 3, BONE[r & 1 ? 1 : 4]); }
    if (id === "desert-pharaoh") {
      // the nemes: a striped cloth over the crown flaring into lappets that fall to the shoulders, a cobra rearing
      // at the brow
      const nem = [[hx - 6, hy - 6], [hx + 6, hy - 6], [hx + 8, hy - 1], [hx + 9.5, hy + 9], [hx + 5, hy + 9], [hx + 4.5, hy + 2], [hx - 4.5, hy + 2], [hx - 5, hy + 9], [hx - 9.5, hy + 9], [hx - 8, hy - 1]];
      p.poly(nem, GOLD[3]); p.polyline([...nem, nem[0]], GOLD[0]);
      for (let r = 0; r < 6; r++) { const yy = hy - 4 + r * 2.2; p.line(hx - 9, yy, hx - 5, yy, WATER[2]); p.line(hx + 5, yy, hx + 9, yy, WATER[2]); }
      for (let k = -2; k <= 2; k++) p.line(hx + k * 2, hy - 6, hx + k * 2.4, hy - 3, WATER[2]);
      if (!back) { p.line(hx + side * 2, hy - 7, hx + side * 2, hy - 4, GOLD[4]); p.ellipse(hx + side * 2, hy - 7.5, 1.2, 1, GOLD[2]); p.px(hx + side * 2, hy - 7.5, RED[3]); }
    }
    if (knight && !id.includes("skeleton-king")) { p.ellipse(hx, hy - 1, 6.5, 6, STEEL[2]); p.ellipse(hx - 1, hy - 2, 4.5, 4, STEEL[3]); p.line(hx - 4, hy + 1, hx + 4, hy + 1, c$("#141018")); p.tri(hx - 1, hy - 7, hx + 1, hy - 7, hx, hy - 12, RED[3]); }
    if (!back) {
      if (bone || id === "skeleton-king") { for (const a of side ? [side] : [-1, 1]) p.ellipse(hx + a * 2.5 + side * 2, hy, 1.6, 1.8, c$("#191420")); p.px(hx + side * 2, hy + 2, c$("#191420")); for (let j = -2; j <= 2; j++) p.px(hx + j + side * 2, hy + 4, j & 1 ? BONE[1] : BONE[4]); glowEye(p, hx - 2.5 + side * 2, hy, GLOW.red); if (!side) glowEye(p, hx + 2.5, hy, GLOW.red); }
      else if (id === "desert-pharaoh") { blob(p, hx, hy + 1, 4.5, 4.8, GOLD); for (const s2 of side ? [side] : [-1, 1]) { p.line(hx + s2 * 2.5 - 1 + side, hy, hx + s2 * 2.5 + 1 + side, hy, c$("#1d1826")); glowEye(p, hx + s2 * 2.5 + side, hy, GLOW.ice); } p.line(hx - 1 + side, hy + 4, hx + 1 + side, hy + 4, GOLD[1]); p.rect(hx - 0.5 + side, hy + 5, 1, 3, WATER[1]); }
      else if (mummy) glowEye(p, hx + 2 + side * 2, hy, GLOW.gold);
      else if (!knight || id.includes("skeleton")) {
        if (id.startsWith("goblin")) {
          // a goblin's face: beady yellow eyes under a scowling brow, a long hooked nose, a wide grin full of teeth
          const ink = c$("#1d1826"), o = side * 2;
          for (const sd of side ? [side] : [-1, 1]) {
            const ex = hx + sd * 2.6 + o;
            p.rect(ex - 1, hy - 1, 2.2, 2, c$("#f2d65a")); p.px(ex + (sd > 0 ? -0.2 : 0.4), hy - 0.4, ink);
            p.line(ex - sd * 1.4, hy - 1.4, ex + sd * 1.8, hy - 2.8, skin[0]);
          }
          p.poly([[hx + o - 1, hy - 0.5], [hx + o + 1, hy - 0.5], [hx + o + 1.2 + side * 2, hy + 3], [hx + o - 1.2 + side * 1.5, hy + 3]], skin[3]);
          p.line(hx + o + 1, hy, hx + o + 1.2 + side * 2, hy + 3, skin[1]); p.px(hx + o + side * 2, hy + 3, skin[1]);
          p.line(hx + o - 3.2, hy + 4, hx + o + 3.2, hy + 4, ink); p.px(hx + o - 3.6, hy + 3.4, ink); p.px(hx + o + 3.6, hy + 3.4, ink);
          for (const dx of [-2.4, -0.8, 0.8, 2.4]) p.px(hx + o + dx, hy + 4.6, CREAM[4]);
        } else eyes(p, hx, hy, side, skin, demon ? GLOW.gold : id === "zombie" || id === "swamp-monster" ? GLOW.green : null, 2.5);
        if (id === "goblin-king") for (const a of side ? [side] : [-1, 1]) p.tri(hx + a * 2.6 + side * 2 - 0.8, hy + 5, hx + a * 2.6 + side * 2 + 0.8, hy + 5, hx + a * 3 + side * 2, hy + 2, CREAM[4]);
        if (demon) p.line(hx - 2 + side * 2, hy + 3.5, hx + 2 + side * 2, hy + 3.5, c$("#2a1218"));
      }
    }
    if (id === "zombie") {
      // lank dark hair, a split scalp, sunken sockets the glow sits in, a slack stitched mouth
      for (const [x0, x1] of [[-5, -6], [-3, -4], [-1, -1.5], [2, 2.5], [4, 5.5]]) p.line(hx + x0, hy - 5, hx + x1, hy - 1, c$("#2a2230"));
      p.ellipse(hx, hy - 5.2, 5, 1.6, c$("#2a2230"));
      if (!back) {
        p.line(hx + 1 + side, hy - 4, hx + 3 + side, hy - 2, skin[0]);
        p.line(hx - 2 + side * 2, hy + 3.5, hx + 2 + side * 2, hy + 3.5, c$("#2a1a24"));
        for (const k of [-1, 1]) p.px(hx + k + side * 2, hy + 3, CREAM[2]);
      }
    }
    if (id === "swamp-monster") {
      // weed matted over the head like wet hair, a lily pad stuck on top, strands hanging past the face
      p.ellipse(hx, hy - 3.5, 6.5, 3.2, LEAF[1]); p.ellipse(hx - 1, hy - 4.5, 4.5, 1.8, LEAF[2]);
      p.ellipse(hx + 2, hy - 7, 3.2, 1.2, LEAF[3]); p.tri(hx + 2, hy - 7, hx + 5, hy - 7.6, hx + 5, hy - 6.4, LEAF[1]);
      for (const a of back ? [-2, -1, 0, 1, 2] : [-2, -1.2, 1.2, 2]) p.polyline([[hx + a * 2.6, hy - 3], [hx + a * 2.9, hy + 2], [hx + a * 2.5, hy + 7]], a % 2 ? LEAF[1] : LEAF[2]);
      if (!back) p.ellipse(hx + side * 2, hy + 3.8, 2, 1, c$("#1a1a14"));
    }
  }
  if (king && !id.includes("pharaoh")) crown(p, hx, hy - (golem ? 7 : 5), 5);
}

// ---------------------------------------------------------------- slimes, ghosts, elementals and other odd shapes
function slime(p, id, C, side, back, wind, beat) {
  // squash and stretch: wide and low as it settles, tall and narrow as it springs, volume kept
  const king = id === "slime-king", a = Math.round(3 * wind + 2 * beat), rx = (king ? 12 : 10.5) + a, ry = (king ? 12 : 12.5) - a * 0.75;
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
      for (const dy of insect && !id.includes("lady") ? [-2, 3] : [0]) { p.ellipse(a * span * 0.55, y - 4 + dy + lift * 0.3, span * 0.5, 3, c$("#dff5ff"), 0.55); p.ellipse(a * span * 0.55, y - 4 + dy + lift * 0.3, span * 0.5, 3, (d) => (d > 0.8 ? c$("#9ec7d8") : 0)); }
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
    else if (fly) { blob(p, 0, hy - 2, 2.5, 3, [c$("#2a2030"), c$("#3c3245"), c$("#564a5d"), c$("#6a5d70"), c$("#8a7c8e")]); p.ellipse(0, hy + 3, 2.8, 3, GOLD[4]); p.glow?.(0, hy + 3, 10, GLOW.green, 0.75); }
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
  if (id === "scorpion") return scorpion(p, C, side, back, phase, step, beat);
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
  if (wolf) return canine(p, id, C, side, back, y, bite);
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

/** A scorpion: a low segmented body, two big pincers held forward, the tail arched over its back to a sting. */
function scorpion(p, C, side, back, phase, step, beat) {
  const y = -6 + step * 0.3, s = side, strike = beat;
  const dark = c$("#1d1826");
  // legs: four short pairs sprawled under the body, walking in alternate pairs
  for (let n = 3; n >= 0; n--) for (const a of [-1, 1]) {
    const lift = (n + (a > 0 ? 1 : 0)) % 2 * step, twitch = step ? 0 : Math.round(wave(phase, 2, n * 0.3 + (a > 0 ? 0.5 : 0)) * 0.6);
    let sx, sy, kx, ky, fx, fy;
    if (s) { const along = 1.5 - n, far = a !== s; sx = s * (1 - n * 2.2); sy = y + (far ? -1 : 0.5); kx = sx + s * along * 1.6 + (far ? -s : 0); ky = y - 4 + twitch - lift - (far ? 1 : 0); fx = sx + s * along * 3.2; fy = (far ? -1.5 : 0) - lift; }
    else { const k = back ? 3 - n : n; sx = a * 4; sy = y + 2 - k * 2.2; kx = a * (8.5 + k * 0.6); ky = sy - 3.5 + twitch - lift; fx = a * (10 + k * 1.2); fy = -k * 1.4 - lift; }
    const tone = s ? (a === s ? 2 : 1) : 1;
    if (s) { limb(p, sx, sy, kx, ky, 1.2, C, tone); limb(p, kx, ky, fx, fy, 0.9, C, tone); }
    else { p.polyline([[sx, sy], [kx, ky], [fx, fy]], C[0]); p.px(kx, ky - 1, C[3]); }
  }
  // the tail: a chain of shrinking segments to a bulb and a curved sting, swung forward on the attack
  const T = s ? [[-s * 8, y], [-s * 11, y - 4], [-s * 11.5, y - 9], [-s * 9, y - 13], [-s * 5 + s * strike * 4, y - 15 + strike * 2]]
    : back ? [[0, y + 4], [0, y + 1], [0, y - 3], [0, y - 7.5], [0, y - 11 + strike * 3]]
      : [[0, y - 8], [0, y - 11.5], [0, y - 15], [0.5, y - 18], [1, y - 20 + strike * 4]];
  const tail = () => {
    for (let i = 0; i < T.length - 1; i++) { blob(p, T[i][0], T[i][1], 3 - i * 0.25, 2.6 - i * 0.2, C); p.arc(T[i][0], T[i][1], 2.2 - i * 0.2, 0.7, 0.3, Math.PI - 0.3, C[0]); }
    const [bx, by] = T[T.length - 1];
    blob(p, bx, by, 2.4, 2.2, [C[0], RED[1], RED[2], RED[3], C[4]]);
    const dir = s || 1, tip = s ? [bx + s * 3, by + 2.5] : [bx + 0.5, by + 3.2];
    p.polyline([[bx + dir * 1.5, by + 0.5], [tip[0] - dir * 0.6, tip[1] - 1], tip], CREAM[4]); p.px(tip[0], tip[1], dark);
  };
  const pincers = () => {
    for (const a of s ? [-s, s] : [-1, 1]) {
      const far = s && a !== s, sh = far ? -1.5 : 0;
      let ax, ay, ex, ey, cx, cy, dx, dy;
      if (s) { ax = s * 5; ay = y + 1 + sh; ex = s * 9; ey = y - 1 + sh; cx = s * 12 + (far ? -s : 0); cy = y + sh; dx = s; dy = 0; }
      else if (back) { ax = a * 3; ay = y - 5; ex = a * 7.5; ey = y - 7; cx = a * 8; cy = y - 11; dx = 0; dy = -1; }
      else { ax = a * 3.5; ay = y + 2.5; ex = a * 9; ey = y; cx = a * 11.5; cy = y + 3; dx = 0; dy = 1; }
      const tone = far ? 1 : 2;
      limb(p, ax, ay, ex, ey, 2, C, tone); limb(p, ex, ey, cx, cy, 1.8, C, tone);
      p.ellipse(cx, cy, 3.6, 3.1, C[0]); blob(p, cx, cy, 3.1, 2.6, far ? [C[0], C[0], C[1], C[2], C[3]] : C);
      // two fingers: the fixed one outside, the moving one inside, open while it idles, snapping shut on the attack
      const open = strike ? 0.4 : 1.2, ox = dy ? a : 0, oy = dx ? -1 : 0;
      const fx = cx + dx * 2.2, fy = cy + dy * 2.2;
      p.polyline([[fx + ox * 1.2 + oy * 0, fy + oy * 1.2], [fx + dx * 2 + ox * open, fy + dy * 2 + oy * open]], C[1]);
      p.polyline([[fx - ox * 1, fy - oy * 1], [fx + dx * 2 - ox * open * 0.6, fy + dy * 2 - oy * open * 0.6]], C[3]);
    }
  };
  // body segments, head end first toward the viewer
  const segs = s ? [0, 1, 2, 3, 4].map((i) => [s * (4 - i * 2.8), y]) : back ? [0, 1, 2, 3, 4].map((i) => [0, y - 6 + i * 2.3]) : [0, 1, 2, 3, 4].map((i) => [0, y + 2 - i * 2.3]);
  const body = () => {
    for (let i = segs.length - 1; i >= 0; i--) { const [x, yy] = segs[i], r = i ? 5.6 - i * 0.35 : 4.8; blob(p, x, yy, s ? 3 : r, s ? 3.4 - i * 0.15 : 2.6, C, 0.1); if (i) s ? p.line(x + s * 1.4, yy - 2.6, x + s * 1.4, yy + 1.5, C[0]) : p.line(x - r + 1, yy + 1.6, x + r - 1, yy + 1.6, C[0]); }
    const [hx, hy] = segs[0];
    if (!back) { if (s) glowEye(p, hx + s * 1.5, hy - 1.5, GLOW.red); else for (const a of [-1, 1]) glowEye(p, hx + a * 1.3, hy - 1, GLOW.red); }
  };
  if (back) { pincers(); body(); tail(); }
  else if (s) { tail(); body(); pincers(); }
  else { tail(); body(); pincers(); }
}

/** A wolf: lean and deep-chested, a ruff at the neck, a long muzzle, tall pointed ears, a bushy tail. */
function canine(p, id, C, side, back, y, bite) {
  const s = side, snow = id.includes("snow"), dark = c$("#1d1826"), eyeC = snow ? GLOW.ice : GLOW.gold;
  const ruff = (cx, cy, w) => { for (let k = -w; k <= w; k += 1.6) p.tri(cx + k - 1, cy, cx + k + 1, cy, cx + k + (s ? -s * 0.6 : 0), cy + 2.4, C[3]); };
  if (s) {
    // the brush tail hangs from the rump in a curve, paler at the tip
    p.polyline([[-s * 7, y - 3], [-s * 10, y - 1], [-s * 11, y + 3]], C[1]);
    blob(p, -s * 10.5, y + 1, 2.4, 3.6, C); p.ellipse(-s * 11, y + 3.6, 1.4, 1.2, C[4]);
    // side-on: a long body, the chest deeper than the tucked loin, the head held forward of the shoulders
    p.poly([[s * 6, y - 4], [s * 7, y + 3], [s * 1, y + 3.5], [-s * 6, y + 1.5], [-s * 8, y - 2], [-s * 6, y - 4.5], [0, y - 5]], C[2]);
    blob(p, s * 4, y - 0.5, 5, 4.6, C, 0.1); blob(p, -s * 5, y - 1.5, 4, 3.4, C, 0.1);
    p.line(-s * 6, y - 4.5, s * 5, y - 5, C[3]); p.line(-s * 3, y + 2.5, s * 2, y + 3, C[1]);
    const hx = s * 9, hy = y - 7 + bite;
    ruff(s * 6, y - 5, 2.4);
    p.tri(hx - s * 4, hy - 1.5, hx + s * 0.5, hy - 3, hx - s * 1.8, hy - 11, C[1]); p.tri(hx - s * 2.8, hy - 3, hx - s * 0.6, hy - 3.6, hx - s * 1.9, hy - 8.5, C[3]);
    blob(p, hx, hy, 4.6, 4, C, 0.1);
    p.poly([[hx + s * 2, hy - 1.5], [hx + s * 7, hy + 0.5], [hx + s * 7, hy + 2], [hx + s * 2, hy + 3]], C[2]); p.line(hx + s * 2, hy - 1.5, hx + s * 7, hy + 0.5, C[3]);
    p.px(hx + s * 7, hy + 0.5, dark); p.line(hx + s * 3, hy + 2.4, hx + s * 6, hy + 2 + bite, C[0]);
    if (bite) p.px(hx + s * 5, hy + 2.8, CREAM[4]);
    glowEye(p, hx + s * 1.5, hy - 0.5, eyeC); p.px(hx + s * 0.5, hy - 1.5, C[0]);
    return;
  }
  // facing us or away: a deep chest and the shoulders, hindquarters peeking behind, the tail tip over one haunch
  blob(p, back ? 3 : -6, y - 3, 2.6, 3.4, C); p.ellipse(back ? 3.5 : -6.5, y - 5.5, 1.4, 1.2, C[4]);
  blob(p, 0, y - 3, 6.5, 5, C, 0.1);
  blob(p, 0, y + 0.5, 5.2, 5.5, C, 0.1);
  const hx = 0, hy = y - 8 + bite;
  // ears set wide and swept out, not tall: a canine skull, not a bat's
  for (const a of [-1, 1]) { p.tri(hx + a * 1.8, hy - 2.5, hx + a * 6.8, hy - 0.5, hx + a * 6, hy - 8.5, C[0]); p.tri(hx + a * 2.5, hy - 2.8, hx + a * 6, hy - 1, hx + a * 5.6, hy - 7.2, C[1]); p.tri(hx + a * 3.6, hy - 3, hx + a * 5.3, hy - 2, hx + a * 5.2, hy - 5.8, back ? C[2] : c$("#2a2030")); }
  if (back) { blob(p, hx, hy, 6, 4.8, C); ruff(0, y - 4, 5); return; }
  ruff(0, y - 3.5, 6.5);
  blob(p, hx, hy, 6, 4.8, C, 0.1);
  for (const a of [-1, 1]) { p.tri(hx + a * 5, hy - 1, hx + a * 7.6, hy + 2, hx + a * 4.2, hy + 3.5, C[2]); p.line(hx + a * 5.4, hy + 0.5, hx + a * 7, hy + 2, C[3]); } // cheek fur
  // the muzzle toward us: a long pale bridge, a broad dark nose, a snarl baring the fangs
  p.poly([[hx - 2.2, hy - 2], [hx + 2.2, hy - 2], [hx + 3.2, hy + 4.5], [hx + 2, hy + 6], [hx - 2, hy + 6], [hx - 3.2, hy + 4.5]], C[3]); p.line(hx - 0.5, hy - 2, hx - 0.5, hy + 2.5, C[4]);
  p.ellipse(hx, hy + 3.6, 1.8, 1.1, dark); p.px(hx - 0.6, hy + 3.2, C[4]);
  p.line(hx - 2.5, hy + 5.6 + bite, hx + 2.5, hy + 5.6 + bite, dark);
  for (const a of [-1, 1]) p.tri(hx + a * 1.9 - 0.6, hy + 5.2 + bite, hx + a * 1.9 + 0.6, hy + 5.2 + bite, hx + a * 1.9, hy + 7.4 + bite, CREAM[4]);
  for (const a of [-1, 1]) { p.rect(hx + a * 3 - 1, hy - 1, 2, 1.5, dark); glowEye(p, hx + a * 3, hy - 0.5, eyeC); p.line(hx + a * 1.2, hy - 1.8, hx + a * 4.6, hy - 3, C[0]); p.line(hx + a * 1.4, hy - 2.6, hx + a * 4.2, hy - 3.6, C[4]); }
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
  else if (["folk", "bone", "golem", "treant", "demon", "mummy", "wizard"].includes(f)) humanoid(p, id, f, C, side, back, step, beat, phase, wind);
  else if (f === "ghost" || f === "elemental") ghost(p, id, f, C, side, back, phase, wind, beat);
  else if (["jelly", "snail", "plant", "mimic", "mushroom", "worm"].includes(f)) oddity(p, id, f, C, side, back, phase, wind, beat, bite);
  else if (["bird", "bat", "bee", "dragon", "insect"].includes(f)) winged(p, id, f, C, side, back, phase, wind, bite);
  else crawler(p, id, f, C, side, back, phase, step, wind, beat, bite, tails);
  void rand; void STEEL; void LEAF;
}
