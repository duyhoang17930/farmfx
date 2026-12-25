// What stands in a dungeon, built from the same solid parts as the machines: beds set in the floor, blocks, columns,
// lenses and altars. s holds the state: t (0..1 through a trap), ph (the idle loop, 0 when inactive), u (its wave),
// press (0 to 2), burst (0..1, how far a trap is out), on, open and seed.
import { ease, hex, rand, ramp, seg, TAU } from "../../core/index.js";
import { CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, wave } from "./art.js";
import { ball, gem, glint, shape, slab, soft, solid, tube } from "./forge.js";
import { cloud } from "./fx-bits.js";
import { blazeOn, tongues } from "./spells/forces.js";
import { gas } from "./spells/kit.js";
import { AMBER, cab, cog, drum, fire, IRON, rivets } from "./machine-art.js";

const INK = hex("#1a1622"), ROCK = ramp(["#3f3a44", "#5d5560", "#7f7680", "#a69da0", "#d5ccc2"]);

const VENOM = ramp(["#1c3a24", "#34702c", "#66ac34", "#aee04c", "#f0ffa0"]);
const FLAME = ramp(["#7a1c24", "#e04c28", "#ff9838", "#ffdc70", "#fffbd8"]);
/** Fire that licks and tears, as one body: list of [x, y, height, half width]. t runs 0..1 over the loop. */
export function blaze(p, list, t, { turns = 4, tear = 0.3, C = FLAME } = {}) {
  const L = []; for (const [i, [x, y, h, w]] of list.entries()) tongues(L, x, y, h, w, t * turns, { phase: (i * 0.382) % 1, curl: i & 1 ? 0.5 : -0.5 });
  blazeOn(p, L, C, t * turns, { tear, cell: 5 });
}

/** A stone bed let into the floor, seen from above: w wide, d deep, a worn rim and a front lip. paint(x, y): its middle. */
function bed(p, w, d, C, paint, seed = 1) {
  // the rim is counted in pixels of the canvas, whatever size the bed is drawn at
  const k = p.k || 1;
  solid(p, -w / 2, -d, w / 2, 3, (x, y) => {
    const e = Math.min(x + w / 2, w / 2 - x) * k, f = (y + d) * k;
    if (y >= 3 || e < 0 || f < 0 || (e < 1 && (f < 1 || y > 2))) return 0;
    if (y > 0) return Math.floor(x + 50) % 12 === 0 ? C[0] : C[1];
    const in_ = Math.min(e, f, -y * k), left = (x + w / 2) * k;
    if (in_ < 1) return f < 1 || left < 1 || -y * k < 1 ? C[4] : C[2];
    if (in_ < 3) return rand(Math.floor(x), Math.floor(y), seed) < 0.06 ? C[1] : Math.floor(x + 50) % 12 === 0 && (f < 3 || y > -3) ? C[1] : C[3];
    if (in_ < 4) return f < 4 || left < 4 ? C[0] : C[1];
    return paint?.(x, y) || C[2];
  }, C[0]);
}
/** Worn paving for the middle of a bed. */
const worn = (C, seed) => (x, y) => { const r = rand(Math.floor(x / 2) + 40, Math.floor(y / 2) + 40, seed); return r < 0.06 ? C[1] : r > 0.93 ? C[3] : 0; };
function boulder(p, x, y, r, C, turn = 0) {
  const pts = []; for (let i = 0; i < 9; i++) { const a = turn + (i / 9) * TAU, q = r * (0.9 + 0.2 * rand(i, 4, 7)); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.9]); }
  shape(p, pts, (X, Y) => {
    const dx = X - x, dy = Y - y, k = Math.floor((Math.atan2(dy, dx) - turn) / TAU * 5 + 10), a = turn + ((k + 0.5) / 5) * TAU, d = Math.hypot(dx, dy) / r;
    const l = d < 0.45 ? 0.45 : -Math.cos(a) * 0.5 - Math.sin(a) * 0.75;
    return C[l > 0.6 ? 4 : l > 0.2 ? 3 : l > -0.35 ? 2 : 1];
  }, C[0]);
}
/** A sign in lines of light, sunk in stone: pts are open or closed runs of points. */
function glyph(p, x, y, runs, C, on, k = 1) {
  for (const r of runs) { const q = r.map(([a, b]) => [x + a, y + b]); if (on) p.polyline(q.map(([a, b]) => [a, b + 1]), C[1]); p.polyline(q, on ? C[4] : C[1]); }
  if (on) p.glow(x, y, 12, C[3], 0.42 * k);
}
const EYE = [[[-5, 0], [0, -3], [5, 0], [0, 3], [-5, 0]], [[0, -1], [0, 1]]], TRI = [[[-4, 3], [0, -4], [4, 3], [-4, 3]], [[0, -1], [0, 1]]];
function skull(p, x, y, r, C = CREAM, lit = 0) {
  ball(p, x, y, r, r * 0.9, C);
  slab(p, [[x - r * 0.6, y + r * 0.45], [x + r * 0.6, y + r * 0.45], [x + r * 0.45, y + r * 1.25], [x - r * 0.45, y + r * 1.25]], C, { w: 0.6, tone: 3 });
  const e = Math.max(1, Math.round(r * 0.36));
  for (const a of [-1, 1]) { p.rect(Math.round(x + a * r * 0.42 - e / 2), Math.round(y - 0.2), e, e, INK); if (lit) { p.px(x + a * r * 0.42, y + 0.4, lit); p.glow(x + a * r * 0.42, y, r, lit, 0.5); } }
  p.px(x, y + r * 0.6, INK); for (let i = -1; i <= 1; i++) p.px(x + i * r * 0.32, y + r * 1.05, INK);
}
function candle(p, x, y, h, on, ph) {
  drum(p, x, y, 1.8, h, CREAM); if (!on) return;
  const f = wave(ph, 3, x * 0.13); shape(p, [[x - 1.5, y - h - 1], [x + 1.5, y - h - 1], [x + f * 0.7, y - h - 6]], GOLD[3], RED[2]); p.px(x, y - h - 2, GOLD[4]); p.glow(x, y - h - 3, 8, GOLD[3], 0.35);
}
/** A beam of light with a white heart. */
function beam(p, x0, x1, y, C, ph) {
  const a = Math.min(x0, x1), n = Math.abs(x1 - x0);
  p.rect(a, y - 1, n, 3, C[2 + (wave(ph, 5) > 0 ? 1 : 0)]); p.rect(a, y, n, 1, CREAM[4]);
  for (let x = a; x < a + n; x += 7) p.glow(x, y, 6, C[3], 0.2);
}
function moss(p, list) { for (const [x, y] of list) { p.px(x, y, LEAF[3]); p.px(x + 1, y, LEAF[2]); p.px(x, y + 1, LEAF[1]); } }
/** Boards or bars under a stand: a turned foot for the lenses. */
function stand(p, C) { drum(p, 0, 1, 11, 4, STEEL); drum(p, 0, -4, 6, 4, C, { rings: [1], M: GOLD }); tube(p, [[0, -8], [0, -14]], 2.2, C); }
function basin(p, W, s, top) {
  const lid = (nx, ny) => { const d = Math.hypot(nx, ny); return d > 0.84 ? (ny < 0 ? STEEL[2] : STEEL[4]) : d > 0.76 ? W[0] : Math.sin(d * 13 - s.ph * TAU * 2) > 0.72 ? W[4] : nx + ny * 0.6 < -0.25 ? W[2] : W[1]; };
  drum(p, 0, 1, 19, 7, STEEL, { lid }); for (let x = -15; x < 17; x += 6) p.rect(x, 2 + Math.round(4 * Math.sqrt(1 - (x / 19) ** 2)) - 4, 1, 5, STEEL[1]);
  if (s.on) p.glow(0, -7, 20, W[3], 0.3);
  drum(p, 0, -7, 3.4, 13, STEEL, { rings: [1], M: STEEL });
  drum(p, 0, -19, 5, 4, STEEL, { taper: -0.9, lid: (nx, ny) => (Math.hypot(nx, ny) > 0.78 ? (ny < 0 ? STEEL[2] : STEEL[4]) : W[3]) });
  if (s.on) for (const a of [-1, -0.45, 0.45, 1]) for (let i = 0; i < 7; i++) { const v = (s.ph * 3 + i / 7) % 1, x = a * (8 + 5 * v), y = -22 + (Math.abs(a) < 1 ? 3 : 0) + 15 * v * v; p.rect(Math.round(x), Math.round(y), 1, 2, W[v < 0.55 ? 4 : 3]); }
  top(-27 - Math.round(s.u * 1.2));
}

export const dungeonArt = {
  // ---- traps
  "spike-trap"(p, C, s) {
    const hole = (x, y) => [-12, -4, 4, 12].some((a) => [-13, -6].some((b) => ((x - a) / 2.6) ** 2 + ((y - b) / 1.7) ** 2 < 1));
    bed(p, 38, 20, STEEL, (x, y) => (hole(x, y) ? INK : hole(x, y - 1) ? STEEL[1] : worn(STEEL, s.seed)(x, y)), s.seed);
    for (const [r, y] of [-13, -6].entries()) for (const [k, x] of [-12, -4, 4, 12].entries()) {
      const h = s.on ? s.burst * (15 - ((r + k) % 2) * 2) : 3; if (h < 1) continue;
      shape(p, [[x - 2.6, y + 0.6], [x, y - h - 1], [x + 2.6, y + 0.6]], (X, Y) => (Y < y - h * 0.72 && h > 8 ? CREAM[4] : X < x - 0.3 ? C[4] : X < x + 0.9 ? C[2] : C[1]), C[0]);
    }
  },
  "arrow-trap"(p, C, s) {
    cab(p, -10, 1, 24, 27, 6, C, "stone"); moss(p, [[-20, -3], [-17, -1], [-3, -30]]);
    skull(p, -11, -15, 6.5, STEEL, s.on && s.burst > 0.05 ? RED[4] : 0);
    for (const y of [-21, -13, -5]) { tube(p, [[1, y], [5, y]], 2.4, IRON); p.px(5, y, INK); }
    if (s.on) for (let i = 0; i < 3; i++) {
      const v = seg(s.t, 0.22 + i * 0.1, 0.62 + i * 0.1), y = [-13, -21, -5][i]; if (v <= 0 || v >= 1) continue;
      const x = 8 + v * 22; tube(p, [[Math.max(7, x - 9), y], [x - 1, y]], 0.8, WOOD); shape(p, [[x - 2, y - 2.4], [x + 3, y], [x - 2, y + 2.4]], STEEL[4], STEEL[0]);
      if (x - 9 > 7) { p.rect(Math.round(x - 11), y - 2, 3, 1, RED[3]); p.rect(Math.round(x - 11), y + 1, 3, 1, RED[2]); }
      if (v < 0.3) p.glow(8, y, 6, CREAM[4], 0.4);
    }
  },
  "fire-trap"(p, C, s) {
    const hot = s.on && s.burst > 0.04;
    // a bronze grate over the fire pit
    const grate = (x, y) => { const d = Math.hypot(x, (y + 9.5) * 1.85); return d > 14.5 ? 0 : d > 12.5 ? AMBER[x + y < -9 ? 4 : 2] : d > 11.5 ? AMBER[0] : Math.floor(d / 2.8) % 2 === 0 || Math.abs(x) < 1 || Math.abs(y + 9.5) < 0.6 ? AMBER[hot ? 2 : 1] : hot ? GOLD[4] : s.on ? RED[1] : INK; };
    bed(p, 38, 20, STEEL, (x, y) => grate(x, y) || worn(STEEL, s.seed)(x, y), s.seed);
    if (hot) { const b = s.burst; blaze(p, [[-9, -10, 14, 3], [9, -10, 15, 3], [-4, -11, 23, 4], [5, -11, 20, 4], [0, -8, 30, 5.5], [-6, -6, 12, 3], [7, -6, 11, 3]].map(([x, y, h, w]) => [x, y, h * b, w * Math.min(1, b * 1.4)]), s.t, { tear: 0.35 }); p.glow(0, -16, 28, GOLD[3], 0.4 * b); }
    else if (s.on) for (let i = 0; i < 3; i++) { const v = (s.t * 2 + i / 3) % 1; p.px(-6 + i * 6, -11 - v * 7, GOLD[v < 0.5 ? 4 : 2]); }
  },
  "poison-trap"(p, C, s) {
    // a skull carved in the slab breathes it out
    bed(p, 38, 20, STEEL, (x, y) => {
      const Y = (y + 11) * 1.5, d = Math.hypot(x, Y), jaw = Math.abs(x) < 5 && Y >= 5 && Y < 11;
      if (d > 9.6 && !jaw) return worn(STEEL, s.seed)(x, y);
      if ((d > 8.4 && !jaw) || (jaw && (Math.abs(x) > 4 || Y > 9.8))) return STEEL[0];
      if (Math.hypot(Math.abs(x) - 3.8, Y - 0.6) < 2.6 || (Math.abs(x) < 1 && Y > 3 && Y < 5) || (jaw && Math.floor(x + 40) % 2 === 0 && Y > 6)) return s.on ? LEAF[Math.hypot(Math.abs(x) - 3.8, Y - 0.6) < 1.4 ? 4 : 1] : INK;
      return x + Y < -3 ? STEEL[4] : STEEL[3];
    }, s.seed);
    if (!s.on) return;
    p.glow(0, -10, 14, LEAF[3], 0.35);
    if (s.burst > 0.05) gas(p, Array.from({ length: 20 }, (_, i) => { const v = (s.t * 1.5 + i / 20) % 1, a = i * 2.4, w = 4 + 15 * v; return [Math.sin(a) * w * s.burst, -9 - 27 * v * s.burst + Math.cos(a) * 3, (3 + 6 * Math.sin(Math.PI * Math.min(1, v + 0.15))) * Math.min(1, s.burst * 1.5) * (v > 0.75 ? (1 - v) * 4 : 1), 0.86 - 0.5 * v]; }), VENOM, { ph: s.t * 3, cell: 7, amp: 3, thin: 0.12 });
    else for (let i = 0; i < 4; i++) { const v = (s.t * 2 + i / 4) % 1; p.circle(-6 + i * 4, -11 - v * 9, 1.2 * (1 - v) + 0.4, LEAF[4]); }
  },
  "falling-rock-trap"(p, C, s) {
    const v = s.on ? seg(s.t, 0.12, 0.46) : 1, y = -8 - 30 * (1 - v * v), hit = s.on ? seg(s.t, 0.46, 0.9) : 0;
    const crack = (x, y) => Math.abs(Math.sin(Math.atan2((y + 9) * 1.8, x) * 3.5 + Math.hypot(x, y + 9) * 0.35)) < 1.6 / (Math.hypot(x, (y + 9) * 1.8) + 1);
    bed(p, 38, 20, STEEL, (x, y) => (((x / (5 + 8 * v)) ** 2 + ((y + 8) / (2 + 4 * v)) ** 2 < 1) ? STEEL[0] : crack(x, y) ? STEEL[0] : worn(STEEL, s.seed)(x, y)), s.seed);
    const r = 10 * (1 - (s.on ? seg(s.t, 0.86, 0.94) : 0)); if (r > 1.5) boulder(p, 0, y - 1 + (hit > 0 && hit < 0.12 ? 1 : 0), r, ROCK, 0.4 + v * 1.4);
    if (hit <= 0 || hit >= 1) return;
    cloud(p, Array.from({ length: 10 }, (_, i) => { const a = i * TAU / 10, d = 10 + 10 * ease.outCubic(hit); return [Math.cos(a) * d, -4 + Math.sin(a) * d * 0.4 - 3 * hit, 3.8 * (1 - hit * hit) * Math.min(1, hit * 9)]; }), CREAM, 0.84);
    if (hit > 0.06) for (let i = 0; i < 6; i++) { const a = i < 3 ? -1 : 1, k = i % 3; boulder(p, a * (10 + k * 2 + 9 * hit), -7 - (20 + k * 12) * hit * (1 - hit), 2 * (1 - hit) + 0.4, ROCK, i); }
  },
  "swinging-blade-trap"(p, C, s) {
    bed(p, 38, 12, STEEL, (x, y) => (Math.abs(y + 6) < 1.4 ? INK : 0), s.seed);
    for (const a of [-1, 1]) { cab(p, a * 17, 2, 7, 6, 3, STEEL, "stone"); tube(p, [[a * 17, -4], [a * 17, -40]], 2.3, WOOD); tube(p, [[a * 16, -31], [a * 9, -39]], 1.4, WOOD); }
    slab(p, [[-21, -44], [21, -44], [21, -39], [-21, -39]], WOOD, { w: 1.2 }); rivets(p, [[-17, -42], [16, -42]], STEEL);
    const a = s.u * 0.62, X = (r, q = 0) => [Math.sin(a) * r + Math.cos(a) * q, -41 + Math.cos(a) * r - Math.sin(a) * q];
    tube(p, [X(2), X(24)], 1.5, IRON); ball(p, 0, -41, 3.2, 3.2, GOLD);
    const e = [], n = []; for (let i = 0; i <= 12; i++) { const q = -1.25 + i / 12 * 2.5; e.push(X(20 + Math.cos(q) * 13, Math.sin(q) * 13)); n.unshift(X(20 + Math.cos(q) * 5 - Math.abs(Math.sin(q)) * 1, Math.sin(q) * 9)); }
    const [cx, cy] = X(20); shape(p, [...e, ...n], (x, y) => { const d = Math.hypot(x - cx, y - cy); return d > 11.4 ? CREAM[4] : d > 9.8 ? STEEL[3] : x < cx ? STEEL[2] : STEEL[1]; }, STEEL[0]);
    slab(p, [X(20, -4), X(20, 4), X(26, 3), X(26, -3)], GOLD, { w: 1 });
  },
  "collapsing-floor"(p, C, s) {
    const t = s.t, k = s.on ? ease.inQuad(seg(t, 0.3, 0.62)) * (1 - seg(t, 0.86, 0.98)) : 0, sh = s.on && t < 0.3 ? Math.round(Math.sin(t * 90)) : 0;
    bed(p, 38, 22, STEEL, (x, y) => (y < -15 ? STEEL[0] : INK), s.seed);
    const P = [[[-15, -18], [-3, -18], [-6, -10], [-15, -8]], [[-2, -18], [15, -18], [15, -12], [3, -9], [-5, -10]], [[-15, -7], [-6, -9], [-2, -4], [-15, -4]], [[-5, -9], [3, -8], [8, -4], [-1, -4]], [[4, -8], [15, -11], [15, -4], [9, -4]]];
    for (const [i, Q] of P.entries()) {
      const z = seg(k, i * 0.12, 0.52 + i * 0.12); if (z >= 1) continue;
      const cx = Q.reduce((a, q) => a + q[0], 0) / Q.length, cy = Q.reduce((a, q) => a + q[1], 0) / Q.length;
      slab(p, Q.map(([x, y]) => [cx + (x - cx) * (0.96 - z * 0.7) + sh, cy + (y - cy) * (0.94 - z * 0.7) + z * 3]), C, { w: 1, tone: z > 0.5 ? 1 : 2 });
    }
    if (s.on && t > 0.3 && t < 0.8) cloud(p, Array.from({ length: 6 }, (_, i) => { const v = seg(t, 0.34 + i * 0.03, 0.74); return [(i - 2.5) * 6, -5 - 9 * v, 3 * Math.sin(Math.PI * v)]; }), CREAM, 0.67);
  },
  // ---- switches
  "pressure-plate"(p, C, s) {
    const d = s.press > 1 ? 1 : 0;
    bed(p, 34, 18, STEEL, () => INK, s.seed);
    slab(p, [[-12, -14 + d], [12, -14 + d], [12, -5 + d], [-12, -5 + d]], GOLD, { w: 1.4, tone: d ? 1 : 2, face: (x, y) => { const q = Math.abs(x) / 7 + Math.abs(y + 9.5 - d) / 3.4; return q < 1 ? (q > 0.72 ? GOLD[0] : d ? GOLD[4] : GOLD[3]) : 0; } });
    if (!d) p.rect(-11, -4, 22, 1, GOLD[0]); else p.glow(0, -9, 15, GOLD[3], 0.35);
    rivets(p, [[-10, -12 + d], [9, -12 + d], [-10, -7 + d], [9, -7 + d]], GOLD);
  },
  "floor-button"(p, C, s) {
    const d = s.press > 1 ? 3 : 0;
    bed(p, 32, 18, STEEL, worn(STEEL, s.seed), s.seed); drum(p, 0, -7, 10, 2, IRON);
    drum(p, 0, -8, 7.4, 5 - d, RED, { lid: (x, y) => { const q = Math.hypot(x, y); return q > 0.8 ? RED[d ? 2 : 3] : Math.hypot(x + 0.35, y + 0.35) < 0.25 ? RED[4] : RED[d ? 4 : 3]; } });
    if (d) p.glow(0, -9, 14, RED[3], 0.45);
  },
  "wall-button"(p, C, s) {
    const d = s.press > 1 ? 1 : 0;
    cab(p, 0, 1, 30, 25, 6, STEEL, "stone"); moss(p, [[-13, -3], [-11, -1], [9, -28]]);
    ball(p, 0, -12, 9, 9, IRON); p.circle(0, -12, 6.6, INK); ball(p, 0, -12 + d, d ? 5 : 5.8, d ? 5 : 5.8, RED, { bias: d ? 0.3 : 0.1 });
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.785; p.px(Math.cos(a) * 7.8, -12 + Math.sin(a) * 7.8, IRON[4]); }
    if (d) p.glow(0, -12, 15, RED[3], 0.5);
  },
  lever(p, C, s) {
    cab(p, 0, 1, 28, 9, 9, STEEL, "stone"); slab(p, [[-9, -16], [9, -16], [9, -11], [-9, -11]], IRON, { w: 1, face: INK });
    const a = (s.open ? 1 : s.on ? s.u : -1) * 0.75, x = Math.sin(a) * 19, y = -13 - Math.cos(a) * 19;
    cog(p, 0, -13, 3.4, GOLD, a / TAU, 6); tube(p, [[0, -13], [x, y]], (v) => 1.9 - v * 0.5, IRON); tube(p, [[x * 0.62, -13 + (y + 13) * 0.62], [x, y]], 2.2, WOOD); ball(p, x, y, 4, 4, RED);
    for (const k of [-1, 1]) { const lit = k * a > 0.3; ball(p, k * 10, -5, 1.8, 1.8, lit ? (k > 0 ? LEAF : RED) : IRON, { bias: lit ? 0.4 : 0 }); if (lit) p.glow(k * 10, -5, 6, k > 0 ? LEAF[3] : RED[3], 0.45); }
  },
  "rotating-switch"(p, C, s) {
    const a = s.ph * TAU - Math.PI / 2, near = (i) => Math.cos(a - (i * TAU) / 4 + Math.PI / 2) > 0.75;
    drum(p, 0, 1, 16, 6, STEEL); drum(p, 0, -5, 12.5, 3, GOLD, { lid: (x, y) => { const d = Math.hypot(x, y); return d > 0.85 ? 0 : d > 0.76 ? GOLD[0] : Math.floor((Math.atan2(y, x) / TAU + 1) * 24) % 3 === 0 && d > 0.58 ? IRON[4] : IRON[1]; } });
    for (let i = 0; i < 4; i++) { const q = (i * TAU) / 4 - Math.PI / 2, x = Math.cos(q) * 14.3, y = -5 + Math.sin(q) * 5.2; ball(p, x, y, 1.7, 1.7, near(i) && s.on ? RED : IRON, { bias: 0.3 }); if (near(i) && s.on) p.glow(x, y, 7, RED[3], 0.5); }
    const x = Math.cos(a) * 9, y = Math.sin(a) * 3.4; tube(p, [[-x * 0.6, -11 - y * 0.6], [x, -11 + y]], (v) => 1.9 - v * 0.9, RED); ball(p, 0, -11, 2.8, 2.6, GOLD);
  },
  "rune-floor"(p, C, s) {
    // a wheel of light in a sunk panel: a ring, a diamond, a star at the heart and marks that go round between them
    bed(p, 38, 21, C, () => C[0], s.seed);
    const L = C[s.on ? 4 : 2], M = C[s.on ? 3 : 1], ring = (r, k) => Array.from({ length: 33 }, (_, i) => [Math.cos(i / 32 * TAU) * r, -10.5 + Math.sin(i / 32 * TAU) * r * k]);
    p.polyline(ring(13.5, 0.46), L); p.polyline([[0, -15], [8, -10.5], [0, -6], [-8, -10.5], [0, -15]], L);
    p.line(-3, -10.5, 3, -10.5, L); p.line(0, -12.5, 0, -8.5, L);
    for (let i = 0; i < 6; i++) { const a = ((i + s.ph) / 6) * TAU; p.px(Math.cos(a) * 13, -10.5 + Math.sin(a) * 6, L); }
    for (const a of [-1, 1]) for (const y of [-15, -6]) p.px(a * 13.5, y, M);
    if (!s.on) return; p.glow(0, -10, 22, C[3], 0.32 + 0.12 * s.u);
    for (let i = 0; i < 5; i++) { const v = (s.ph + i / 5) % 1, a = i * 2.4; p.rect(Math.round(Math.cos(a) * 11), Math.round(-10 + Math.sin(a) * 5 - v * 18), 1, v < 0.6 ? 3 : 1, C[v < 0.5 ? 4 : 3]); }
  },
  // ---- blocks
  "pushable-block"(p, C) {
    cab(p, 0, 2, 32, 17, 9, C, (u, v, Q) => { const x = Math.abs(u - 16), y = Math.abs(v - 8.5); if (x > 11.4 && y < 5.5) return x > 12.4 ? 0 : Q[1]; if (y > 5.4 && x < 12) return y > 6.4 ? 0 : v > 8 ? Q[3] : Q[1]; const a = x - 3; return a > 0 && a < 6.6 && (y < 0.8 || (a > 3.6 && y < 6.6 - a)) ? Q[4] : x < 11.4 && y < 5.5 ? Q[1] : 0; });
    for (const a of [-1, 1]) for (const y of [-14, 0]) { slab(p, [[a * 16, y], [a * 11, y], [a * 11, y - 1.6], [a * 16, y - 1.6]], IRON, { w: 0.6 }); p.px(a * 13, y - 1, IRON[4]); }

  },
  "rune-block"(p, C, s) {
    cab(p, 0, 2, 30, 21, 9, C, (u, v, Q) => { const x = Math.abs(u - 15), y = Math.abs(v - 10.5); return x > 10.5 || y > 7.5 ? 0 : x > 9.5 || y > 6.5 ? Q[v < 10 || u < 6 ? 0 : 3] : Q[1]; });
    glyph(p, 0, -9, TRI.map((r) => r.map(([a, b]) => [a * 1.4, b * 1.2])), C, s.on, 1 + 0.3 * s.u);
    for (const a of [-1, 1]) for (const y of [-17, -1]) gem(p, a * 12.5, y, 1.8, s.on ? C : IRON);
    p.ellipse(0, -23.5, 9, 2.4, C[1]); p.ellipse(0, -23.5, 7.6, 1.5, s.on ? C[4] : C[2]);
  },
  "puzzle-pedestal"(p, C, s) {
    drum(p, 0, 1, 14, 4, C); drum(p, 0, -3, 8, 12, C, { rings: [1, 9], M: GOLD }); drum(p, 0, -14, 8, 4, C, { taper: -0.5, lid: (x, y) => (Math.hypot(x, y) < 0.6 ? (s.on ? WATER[1] : INK) : 0) });
    glyph(p, 0, -9, [[[-2, -2], [2, -2], [2, 2], [-2, 2], [-2, -2]]], WATER, s.on, 0.5);
    const y = -27 - Math.round(1.6 * s.u) + (s.on ? 0 : 4); if (s.on) { p.glow(0, y, 15, WATER[3], 0.45); p.rect(-2, y + 7, 4, 3, WATER[3]); }
    shape(p, [[0, y - 8], [5.5, y - 3], [5.5, y + 2], [0, y + 6], [-5.5, y + 2], [-5.5, y - 3]], (X, Y) => (Y < y - 3 + Math.abs(X) * 0.2 ? (X < 0 ? WATER[4] : WATER[3]) : X < -2 ? WATER[3] : X < 2 ? WATER[4] : WATER[2]), WATER[0]);
  },
  "dungeon-pillar"(p) {
    const D = STEEL; cab(p, 0, 2, 28, 6, 7, D, "stone"); drum(p, 0, -5, 11, 3, D);
    solid(p, -9, -38, 9, -4, (x, y) => {
      const n = x / 8.6; if (Math.abs(n) > 1 || y > -6 + Math.sqrt(1 - n * n) * 2.6 || (x > 4 && y > -28 && y < -21 + (x - 4) * 0.8)) return 0;
      const f = ((Math.asin(n) / Math.PI + 0.5) * 7) % 1, k = n < -0.5 ? 4 : n < 0 ? 3 : n < 0.55 ? 2 : 1; return Math.floor(y + 60) % 12 === 0 ? D[1] : f < 0.3 ? D[Math.max(1, k - 2)] : D[k];
    }, D[0]);
    p.polyline([[-3, -34], [-1, -30], [-4, -26], [-2, -22]], D[0]); drum(p, 0, -35, 10, 3, D); cab(p, 0, -38, 26, 5, 5, D);
    // ivy winding up from the foot
    const V = []; for (let i = 0; i <= 10; i++) V.push([Math.sin(i * 0.75) * 8, -5 - i * 2.4]); tube(p, V, 0.8, LEAF); for (const [i, [x, y]] of V.entries()) if (i % 2) ball(p, x + (i % 4 ? 2 : -2), y, 2.2, 1.8, LEAF);
    boulder(p, 13, 3, 3, D); moss(p, [[-12, -8], [-9, -9], [8, 1]]);
  },
  "dungeon-crate"(p, C, s) {
    cab(p, 0, 2, 28, 18, 9, C, (u, v, Q) => (Math.floor(u) % 6 === 5 ? Q[1] : Math.floor(u) % 6 === 0 && v > 4 ? Q[3] : 0));
    if (s.open) { p.rect(-11, -23, 22, 6, C[0]); for (let i = 0; i < 9; i++) p.line(-10 + i * 2.4, -18, -11 + i * 2.6, -21 - (i % 3), GOLD[2 + (i % 3)]); slab(p, [[15, 3], [20, -14], [24, -13], [19, 4]], C, { w: 1 }); }
    slab(p, [[-12, -1], [9, -15], [12, -15], [12, -13], [-9, 1], [-12, 1]], C, { w: 0.8, tone: 3 });
    for (const y of [-16, 2]) slab(p, [[-14, y], [14, y], [14, y - 3.4], [-14, y - 3.4]], C, { w: 0.9, tone: 3 }); for (const a of [-1, 1]) slab(p, [[a * 14, 2], [a * 10.6, 2], [a * 10.6, -19], [a * 14, -19]], C, { w: 0.9, tone: 3 });
    for (const x of [-12, 12]) for (const y of [-17, 0]) { p.px(x, y, IRON[1]); p.px(x - 1, y - 1, IRON[4]); }
  },
  // ---- light puzzles
  "magic-crystal"(p, C, s) {
    if (s.on) p.glow(0, -18, 24, C[3], 0.42 + 0.12 * s.u);
    for (const [x, h, w, dx] of [[-7, 17, 3.4, -6], [8, 15, 3.2, 7], [0, 33, 5.4, 0], [-3, 13, 3, -3], [5, 10, 2.8, 2]]) {
      const pts = [[x - w * 0.8, -1], [x + dx * 0.7 - w, -h * 0.72], [x + dx, -h], [x + dx * 0.7 + w, -h * 0.72], [x + w * 0.8, -1]];
      shape(p, pts, (X, Y) => { const q = X - x - dx * Math.min(1, (-Y / h)); return Y < -h * 0.72 + Math.abs(q) * 1.4 ? (q < 0 ? C[4] : C[3]) : q < -w * 0.3 ? C[4] : q < w * 0.35 ? C[3] : C[2]; }, C[0]);
    }
    for (const [x, y, r] of [[-12, 0, 4], [12, 0, 4.4], [-4, 2, 4], [5, 2, 3.6]]) boulder(p, x, y, r, STEEL, x);
    if (s.on) for (let i = 0; i < 3; i++) { const v = Math.sin(((s.ph + i / 3) % 1) * Math.PI); if (v > 0.55) glint(p, [-3, 3, -11][i], [-26, -14, -12][i], v > 0.85 ? 2 : 1, C[4]); }
  },
  "laser-emitter"(p, C, s) {
    stand(p, C); if (s.on) beam(p, 12, 31, -20, C, s.ph);
    tube(p, [[-9, -20], [6, -20]], 7, STEEL, { band: (q) => (q % 8 > 5.5 && q > 3 ? GOLD[q % 8 > 6.7 ? 1 : 3] : 0) }); tube(p, [[7, -20], [11, -20]], 5.4, GOLD); ball(p, 12, -20, 2.4, 4.2, s.on ? C : IRON, { bias: 0.4 });
    ball(p, -10, -20, 3.4, 5, IRON); gem(p, -2, -20, 3.4, s.on ? C : IRON); if (s.on) { p.glow(13, -20, 12, C[4], 0.6); p.glow(-2, -20, 8, C[3], 0.4); }
  },
  "laser-receiver"(p, C, s) {
    stand(p, C); if (s.on) beam(p, -31, -7, -20, C, s.ph);
    // an open claw of gold round a crystal that fills with light
    for (const a of [-1, 1]) tube(p, soft([[4, -20 + a * 3], [2, -20 + a * 11], [-8, -20 + a * 11]], 2, false), (v) => 2.6 - v * 1.5, GOLD);
    tube(p, [[8, -20], [4, -20]], 5, STEEL); ball(p, -2, -20, 6, 6, s.on ? C : IRON, { bias: s.on ? 0.25 : 0 }); p.rect(-5, -23, 2, 2, CREAM[4]);
    for (let i = 0; i < 3; i++) { const lit = s.on && (s.ph * 3) % 1 > i * 0.28; p.rect(7, -17 - i * 3, 2, 2, lit ? LEAF[4] : IRON[1]); } if (s.on) p.glow(-3, -20, 17, C[4], 0.55 + 0.1 * s.u);
  },
  "rotating-mirror"(p, C, s) {
    drum(p, 0, 1, 12, 4, STEEL); cog(p, 0, -4, 5, GOLD, s.ph, 8);
    tube(p, [[0, -5], [0, -10]], 2, GOLD); for (const a of [-1, 1]) tube(p, soft([[0, -10], [a * 13, -10], [a * 13, -23]], 2, false), 1.4, GOLD);
    const w = Math.max(2.4, 10.5 * Math.abs(Math.cos(s.ph * TAU))), dir = Math.sin(s.ph * TAU) >= 0 ? 1 : -1;
    if (s.on) { p.line(-31, -23, 0, -23, CREAM[4]); p.line(-31, -22, 0, -22, C[3]); const y = -23 - s.u * 9; p.line(0, -23, dir * 31, y, CREAM[4]); p.line(0, -22, dir * 31, y + 1, C[3]); p.glow(0, -23, 15, CREAM[4], 0.35); }
    ball(p, 0, -23, w + 1.6, 12, GOLD); const sh = s.ph * 4 % 2 - 1;
    p.ellipse(0, -23, w, 10, (d, a) => { const x = Math.cos(a) * d, y = Math.sin(a) * d; return d > 0.93 ? GOLD[0] : Math.abs(x + y * 0.7 - sh) < 0.16 ? CREAM[4] : x + y < -0.3 ? WATER[4] : x + y < 0.5 ? WATER[3] : WATER[2]; });
  },
  // ---- holy and unholy places
  "ancient-statue"(p, C, s) {
    const S = STEEL; cab(p, 0, 2, 28, 7, 8, S, "stone"); cab(p, 0, -7, 20, 3, 4, S);
    // a hooded knight, hands crossed on the pommel of a sword stood point down
    shape(p, [[-6, -30], [6, -30], [9, -10], [7, -8], [-7, -8], [-9, -10]], (x, y) => { const f = Math.sin(x * 1.2 + (y + 30) * x * 0.012); return f > 0.55 ? S[x < 2 ? 4 : 3] : f < -0.55 || x > 5.5 ? S[1] : S[x < -2 ? 3 : 2]; }, S[0]);
    for (const a of [-1, 1]) { ball(p, a * 7, -28, 4.4, 4, S); tube(p, [[a * 7.5, -26], [a * 7, -21], [a * 1.5, -20]], 2.3, S); }
    tube(p, [[0, -19], [0, -9]], 1.5, S, { tone: 3 }); tube(p, [[-4, -18], [4, -18]], 1.1, GOLD); ball(p, 0, -22, 2, 2, GOLD);
    shape(p, soft([[-6, -31], [-7, -36], [-4, -42], [0, -46], [4, -42], [7, -36], [6, -31], [0, -28]], 1), (x, y) => (Math.hypot(x, (y + 35) * 0.8) < 3.6 ? INK : x < -2.5 ? S[4] : x < 2 ? S[3] : S[1]), S[0]);
    for (const a of [-1, 1]) { p.px(a * 1.6, -35, s.on ? GOLD[4] : S[1]); if (s.on) p.glow(a * 1.6, -35, 6, GOLD[3], 0.5 + 0.15 * s.u); }
    p.polyline([[3, -26], [5, -22], [3, -17], [5, -13]], S[0]); moss(p, [[-12, -8], [-8, -11], [9, -7], [-9, -27], [6, -31], [11, -1]]);
  },
  "ancient-altar"(p, C, s) {
    drum(p, 0, 3, 21, 3, C); drum(p, 0, 0, 16, 2, C); cab(p, 0, 0, 24, 13, 6, C, (u, v, Q) => { const x = Math.abs(u - 12), y = Math.abs(v - 7); return x > 8 || y > 4.6 ? 0 : x > 7 || y > 3.6 ? Q[0] : Q[1]; });
    glyph(p, 0, -6, EYE, GOLD, s.on, 0.8); cab(p, 0, -13, 32, 3, 8, C); for (const x of [-12, 12]) candle(p, x, -18, 5, s.on, s.ph);
    // a golden idol over the slab
    const y = -28 - Math.round(1.4 * s.u) + (s.on ? 0 : 4); if (s.on) p.glow(0, y, 16, GOLD[3], 0.42);
    solid(p, -8, y - 8, 8, y + 8, (X, Y) => { const d = Math.hypot(X, Y - y), a = (((Math.atan2(Y - y, X) / TAU) * 8 + s.ph * 2) % 1 + 1) % 1; if (d < 4.6) return d < 1.8 ? RED[X + Y - y < 0 ? 4 : 2] : d < 2.6 ? GOLD[0] : GOLD[X + Y - y < 0 ? 4 : 3]; return d < 4.6 + 3 * (1 - Math.abs(a - 0.5) * 2.6) ? GOLD[3] : 0; }, GOLD[0]);
  },
  "boss-chest"(p, C, s) {
    // black iron bound in gold, on claws, a horned skull for a lock with something awake behind its eyes
    const lit = s.on ? VIOLET[4] : 0, G = GOLD, h = 14, corner = (a, y0, y1) => p.rect(a < 0 ? -20 : 16, y0, 4, y1 - y0, G[2]);
    for (const a of [-1, 1]) shape(p, [[a * 19, -4], [a * 22, 2], [a * 17, 2], [a * 12, 0], [a * 13, -4]], (x) => G[x * a < 17 ? 2 : 3], G[0]);
    if (s.open) {
      shape(p, [[-19, -h - 6], [-17, -h - 17], [-11, -h - 21], [11, -h - 21], [17, -h - 17], [19, -h - 6]], (x, y) => (y < -h - 19 ? G[4] : Math.abs(x) > 15 ? G[2] : C[Math.floor(x + 40) % 8 === 0 ? 0 : 1]), C[0]);
      p.rect(-18, -h - 7, 36, 7, INK); for (let i = 0; i < 15; i++) { const x = -15 + i * 2.15, y = -h - 3 - 5 * Math.sin(i / 14 * Math.PI) + (i % 3); p.ellipse(x, y, 2.4, 1.6, G[1]); p.ellipse(x, y - 0.6, 1.9, 1.1, G[3 + (i % 2)]); }
      gem(p, -6, -h - 7, 2.8, RED); gem(p, 7, -h - 6, 2.4, WATER); p.glow(0, -h - 8, 26, G[4], 0.55);
    } else {
      solid(p, -20, -h - 13, 20, -h + 1, (x, y) => { const v = (-h + 1 - y) / 14, w = 20 - 5 * Math.max(0, v - 0.35) ** 1.5; if (Math.abs(x) > w) return 0; const b = Math.abs(x) > 15 || Math.abs(Math.abs(x) - 8) < 1.6, k = v > 0.86 ? 4 : v > 0.55 ? 3 : v > 0.2 ? 2 : 1; return b ? G[k] : IRON[Math.max(1, Math.min(4, k + (rand(Math.floor(x), Math.floor(y), 5) > 0.95 ? 1 : 0)))]; }, INK);
    }
    solid(p, -20, -h, 20, 1, (x, y) => { const u = x + 20, v = y + h; return v < 2 ? G[4 - (u > 36 ? 1 : 0)] : v < 3 ? G[1] : y > -2 ? G[1] : u < 4 || u > 36 ? G[u < 1.5 ? 4 : u > 38 ? 1 : 2] : Math.abs(Math.abs(x) - 8) < 1.6 ? G[x % 8 < 0 ? 3 : 2] : Math.floor(v - 3) % 5 === 0 ? IRON[0] : IRON[x < 0 ? 2 : 1]; }, INK);
    for (const x of [-18, 18, -8, 8]) for (const y of [-10, -4]) { p.px(x, y, G[4]); p.px(x, y + 1, G[0]); }
    if (!s.open && s.on) { for (let x = -15; x < 16; x++) if (rand(x + 40, Math.floor(s.ph * 8), 3) > 0.35) p.px(x, -h, VIOLET[3]); p.glow(0, -h, 22, VIOLET[3], 0.3 + 0.12 * s.u); }
    for (const a of [-1, 1]) tube(p, [[a * 3.5, -h - 3], [a * 8, -h - 4], [a * 9.5, -h - 9]], (v) => 1.9 - 1.5 * v, CREAM);
    skull(p, 0, -h + 1 + (s.open ? 4 : 0), 5.4, CREAM, lit);
    if (s.on && !s.open) for (let i = 0; i < 6; i++) { const v = (s.ph + i / 6) % 1; p.rect(Math.round(-16 + i * 6.4 + 2 * Math.sin(v * 6 + i)), Math.round(-h - 6 - 18 * v), 1, v < 0.6 ? 2 : 1, VIOLET[v < 0.5 ? 4 : 3]); }
  },
  "sacrifice-altar"(p, C, s) {
    drum(p, 0, 3, 21, 3, C); drum(p, 0, 0, 16, 2, C); cab(p, 0, 0, 26, 13, 6, C, "stone"); cab(p, 0, -13, 32, 3, 8, C);
    // the cloth hangs over the front, wet at the hem
    shape(p, [[-9, -24], [9, -24], [10, -13], [10, -3], [6, -6], [3, 0], [-1, -5], [-5, -1], [-10, -5], [-10, -13]], (x, y) => (y < -13 ? RED[3] : Math.abs(x) > 8 ? GOLD[3] : Math.sin(x * 1.1) > 0.35 ? RED[3] : Math.sin(x * 1.1) < -0.5 ? RED[1] : RED[2]), RED[0]);
    skull(p, 0, -8, 3.6, CREAM, s.on ? RED[4] : 0);
    drum(p, -3, -18, 3.4, 4, GOLD, { taper: -0.5, lid: (x, y) => (Math.hypot(x, y) < 0.72 ? (s.on ? RED[3] : RED[1]) : 0) });
    shape(p, [[4, -18], [11, -22], [12, -21], [5, -16]], STEEL[4], STEEL[0]); tube(p, [[4, -17], [2, -16]], 1.1, WOOD);
    for (const x of [-13, 13]) candle(p, x, -18, 6, s.on, s.ph);
    if (s.on) { p.glow(0, -16, 20, RED[3], 0.3 + 0.1 * s.u); for (let i = 0; i < 4; i++) { const v = (s.ph + i / 4) % 1; p.rect(Math.round(-3 + Math.sin(v * 5 + i * 2) * 4), Math.round(-23 - v * 17), v < 0.5 ? 2 : 1, v < 0.5 ? 2 : 1, RED[v < 0.4 ? 4 : 3]); } }
  },
  "healing-fountain"(p, C, s) {
    basin(p, C, s, (y) => { if (s.on) p.glow(0, y, 12, RED[4], 0.45); shape(p, soft([[0, y + 6], [-6, y], [-5, y - 5], [-1, y - 5], [0, y - 2.6], [1, y - 5], [5, y - 5], [6, y]], 1), (X, Y) => (X + Y - y < -4 ? RED[4] : X + Y - y < 1.5 ? RED[3] : RED[2]), RED[0]); });
    for (const [x, y] of [[-17, 4], [15, 5], [-12, 6]]) { p.px(x, y - 2, CREAM[4]); p.px(x - 1, y - 1, CREAM[4]); p.px(x + 1, y - 1, CREAM[4]); p.px(x, y - 1, GOLD[3]); p.px(x, y, LEAF[2]); }
  },
  "mana-fountain"(p, C, s) {
    basin(p, WATER, s, (y) => { if (s.on) p.glow(0, y, 13, WATER[4], 0.5); shape(p, [[0, y - 8], [4.6, y - 1], [0, y + 6], [-4.6, y - 1]], (X, Y) => (X < -0.6 ? (Y < y - 1 ? WATER[4] : WATER[3]) : X < 1 ? CREAM[4] : Y < y - 1 ? WATER[3] : WATER[2]), WATER[0]); });
    for (const x of [-16, 16]) shape(p, [[x - 2.4, 4], [x - 1.6, -2], [x + 1, -5], [x + 2.6, -1], [x + 2.4, 4]], (X) => (X < x ? VIOLET[4] : VIOLET[2]), VIOLET[0]);
  },
  // ---- bars
  "iron-bars"(p) {
    cab(p, 0, 2, 40, 5, 4, STEEL, "stone");
    for (const y of [-24, -11]) tube(p, [[-19, y], [19, y]], 1.8, C_IRON);
    for (let x = -15; x <= 15; x += 7.5) {
      tube(p, [[x, -5], [x, -29]], 1.7, C_IRON); shape(p, [[x - 2.6, -29], [x, -36], [x + 2.6, -29], [x, -27]], (X) => (X < x ? STEEL[4] : STEEL[2]), STEEL[0]);
      for (const y of [-24, -11]) p.rect(x - 1, y - 1, 2, 2, STEEL[3]);
    }
  },
  "prison-cell"(p) {
    // the back wall in the dark, chains and what is left of the last guest
    p.rect(-17, -34, 34, 33, INK); for (const [x, y] of [[-12, -30], [2, -24], [-3, -15], [10, -31]]) p.rect(x, y, 6, 1, STEEL[0]);
    tube(p, [[-8, -30], [-8, -20]], 0.8, STEEL, { ink: 0, band: (q) => (Math.floor(q) % 2 ? STEEL[1] : 0) }); skull(p, 5, -6, 4); tube(p, [[-6, -3], [0, -4]], 1, CREAM);
    for (let x = -14; x <= 14; x += 7) tube(p, [[x, -1], [x, -34]], 1.5, C_IRON); for (const y of [-27, -10]) tube(p, [[-17, y], [17, y]], 1.6, C_IRON);
    for (const x of [-7, 7]) tube(p, [[x, 0], [x, -33]], 1.7, STEEL); slab(p, [[5, -21], [12, -21], [12, -14], [5, -14]], GOLD, { w: 1.2 }); p.rect(8, -18, 1, 3, INK);
    for (const a of [-1, 1]) cab(p, a * 20, 2, 8, 35, 4, STEEL, "stone"); cab(p, 0, -34, 48, 6, 5, STEEL, "stone"); p.rect(-16, 0, 32, 2, STEEL[1]); p.rect(-16, 0, 32, 1, STEEL[3]); moss(p, [[-22, -3], [18, 0], [-14, -39]]);

  },
  "skeleton-remains"(p) {
    const B = CREAM; tube(p, [[-17, 2], [6, -9]], 1.5, STEEL, { tone: 1, band: (q) => (rand(Math.floor(q), 3, 8) > 0.7 ? WOOD[3] : 0) }); tube(p, [[5, -13], [9, -6]], 1.3, GOLD); tube(p, [[7, -9], [12, -12]], 1.3, WOOD);
    tube(p, [[-4, -3], [15, 1]], 1.1, B); for (let i = 0; i < 4; i++) tube(p, soft([[1 + i * 3.4, -2], [0 + i * 3.4, -9 + i * 0.8], [5 + i * 3.2, -9 + i], [5 + i * 3, -4 + i * 0.6]], 1, false), 1, B, { tone: i % 2 ? 3 : 2 });
    for (const [a, b] of [[[-16, 4], [-7, 6]], [[13, 5], [20, 2]]]) { tube(p, [a, b], 1.1, B); for (const q of [a, b]) ball(p, ...q, 1.7, 1.7, B); }
    skull(p, -8, -4, 5.6); shape(p, [[-14, -6], [-12, -11], [-7, -12], [-2, -9], [-3, -6]], (x, y) => (y > -7.4 ? GOLD[3] : x < -8 ? STEEL[3] : STEEL[2]), STEEL[0]);
  },
};
const C_IRON = ramp(["#262433", "#403d4e", "#66647a", "#918f9e", "#c8c4c4"]);
