// What is drawn on a skill's badge: one bold thing each, about 16 px across, lit from the top left with a 1 px outline.
// C is the badge's own element ramp.
import { hex, ramp, TAU } from "../../core/index.js";
import { CREAM, GOLD, LEAF, RED, STEEL, WATER, WOOD } from "./art.js";
import { ball, gem, glint, shape, soft, tube, WHITE } from "./forge.js";
import { leaf, nugget } from "./fx-bits.js";

const { cos, sin, PI, abs } = Math, INK = hex("#1a1426");
export const ROCK = ramp(["#3b2c2c", "#6a4d3d", "#98714f", "#c49c69", "#ead09a"]);
export const crescent = (p, x, y, r, w, a0, a1, C) => p.arc(x, y, r, (u) => w * sin(PI * u) + 0.6, a0, a1, (u, v) => C[v > 0.6 ? 4 : v > 0.25 ? 3 : 2]);
export const bolt = (p, x, y, s, C) => shape(p, [[x + 2 * s, y - 8 * s], [x - 5 * s, y + 1 * s], [x - 0.6 * s, y + 1 * s], [x - 3 * s, y + 8 * s], [x + 5 * s, y - 1.6 * s], [x + 0.8 * s, y - 1.6 * s], [x + 4.4 * s, y - 8 * s]], (X, Y) => (X + Y * 0.3 < x - 0.4 ? C[4] : C[3]), C[0]);
export const spike = (p, x, y, h, w, l, C) => shape(p, [[x - w, y], [x + l - w * 0.4, y - h * 0.75], [x + l, y - h], [x + l + w * 0.5, y - h * 0.65], [x + w, y]], (X, Y) => (X - x - l * (y - Y) / h < 0 ? C[4] : X - x - l * (y - Y) / h < w * 0.5 ? C[3] : C[2]), C[0]);
export const sword = (p, x, y, s, C, H = GOLD) => { shape(p, [[x, y + 8 * s], [x - 1.9 * s, y + 5 * s], [x - 1.9 * s, y - 4 * s], [x + 1.9 * s, y - 4 * s], [x + 1.9 * s, y + 5 * s]], (X) => (X < x ? C[4] : C[2]), C[0]); tube(p, [[x - 3.6 * s, y - 4.6 * s], [x + 3.6 * s, y - 4.6 * s]], 1.1, H); tube(p, [[x, y - 5.5 * s], [x, y - 8 * s]], 0.9, H, { tone: 1 }); };
export const star = (p, x, y, r, r2, n, turn, C, ink = C[0]) => shape(p, Array.from({ length: n * 2 }, (_, i) => { const a = turn + i * PI / n, q = i % 2 ? r2 : r; return [x + cos(a) * q, y + sin(a) * q]; }), (X, Y) => (X + Y < x + y - 1 ? C[4] : X + Y < x + y + 3 ? C[3] : C[2]), ink);
export const swirl = (p, x, y, r, C, turn = 0) => { for (let i = 0; i < 40; i++) { const u = i / 40, a = turn + u * TAU * 1.35, q = 1 + r * u; p.rect(x + cos(a) * q, y + sin(a) * q, 2, u > 0.35 ? 2 : 1, C[u > 0.7 ? 2 : u > 0.3 ? 3 : 4]); } };
export const plus = (p, x, y, s, C) => shape(p, [[-1, -3], [1, -3], [1, -1], [3, -1], [3, 1], [1, 1], [1, 3], [-1, 3], [-1, 1], [-3, 1], [-3, -1], [-1, -1]].map(([a, b]) => [x + a * s, y + b * s]), (X, Y) => (X + Y < x + y - s ? C[4] : C[3]), C[0]);
export const heartShape = (p, x, y, s, C) => shape(p, soft([[0, 6], [-6, 0], [-6, -4], [-3, -6], [0, -3], [3, -6], [6, -4], [6, 0]].map(([a, b]) => [x + a * s, y + b * s]), 1), (X, Y) => (X + Y < x + y - 4 * s ? C[4] : X + Y < x + y + 2 * s ? C[3] : C[2]), C[0]);
export const drip = (p, x, y, s, C) => shape(p, soft([[x, y - 7 * s], [x + 4.4 * s, y + 0.5 * s], [x + 4 * s, y + 5 * s], [x, y + 7 * s], [x - 4 * s, y + 5 * s], [x - 4.4 * s, y + 0.5 * s]], 1), (X, Y) => (X < x - 1.4 * s && Y > y - 2 ? C[4] : X < x + 1.4 * s ? C[3] : C[2]), C[0]);
export const ringOn = (p, y, r, C) => p.ellipse(0, y, r, r * 0.42, (d) => (d > 0.72 ? C[3] : 0));

export const GLYPHS = {
  "meteor-strike"(p, C) { for (const [k, c] of [[1, C[2]], [0.7, C[3]], [0.42, C[4]]]) p.poly([[-6, 2 - 3 * k], [3 + 5 * k, -9], [6, -6 + 2 * (1 - k)], [8, -4 - 3 * k], [-2 + 2 * k, 6]], c); nugget(p, -3, 3, 5.6, ROCK, 0.4); p.px(-3, 4, C[3]); p.px(-2, 5, C[3]); p.px(-5, 2, C[4]); },
  "flame-pillar"(p, C) { ringOn(p, 6, 8, C); shape(p, soft([[0, -10], [2, -5], [4, -2], [3, 3], [5, 7], [-5, 7], [-3, 2], [-4, -3], [-2, -5]], 1), (X) => (abs(X) < 1.3 ? C[4] : abs(X) < 2.7 ? C[3] : C[2]), C[0]); },
  "fire-breath"(p, C) { for (const [k, c] of [[1, C[2]], [0.66, C[3]], [0.34, C[4]]]) shape(p, soft([[-8, 0], [0, -4 * k], [5 * k, -8 * k], [9 * k - 1, -4 * k], [6 * k, -1], [9 * k, 2 * k], [5 * k, 4 * k], [6 * k, 7 * k], [0, 4 * k]], 1), c, k === 1 ? C[0] : 0); },
  "phoenix-strike"(p, C) { for (const s of [-1, 1]) shape(p, [[0, 2], [s * 4, -3], [s * 9, -8], [s * 9, -2], [s * 7, -1], [s * 7, 2], [s * 4, 3], [s * 2, 5]], (X, Y) => (Y < -3 ? C[2] : Y < 0 ? C[3] : C[4]), C[0]); shape(p, [[-2, -3], [0, -6], [2, -3], [2, 3], [4, 9], [0, 6], [-4, 9], [-2, 3]], (X, Y) => (Y < 3 ? C[4] : C[3]), C[0]); p.px(0, -4, INK); },
  "ice-spikes"(p, C) { spike(p, -5, 7, 9, 2.4, -2, C); spike(p, 5, 7, 11, 2.6, 2, C); spike(p, 0, 7, 16, 3.2, 0, C); },
  "hail-storm"(p, C) { for (const [x, y, s] of [[-5, 4, 3.4], [2, -3, 4], [6, 5, 2.8]]) { p.line(x + 1, y - s - 5, x + 1, y - s - 2, C[3]); nugget(p, x, y, s, C, x); } p.line(-5, -8, -5, -4, C[2]); },
  "thunder-storm"(p, C) { bolt(p, 0, 3.5, 0.72, C); const D = ramp(["#23263f", "#3c4468", "#5d6a90", "#8fa0c4", "#c9d6ec"]); for (const [x, y, r] of [[-5, -4, 3.6], [5, -4, 3.6], [0, -6, 4.6]]) ball(p, x, y, r, r * 0.85, D); p.rect(-6, -4, 12, 2, D[2]); },
  "ball-lightning"(p, C) { ball(p, 0, 0, 5.4, 5.4, C, { bias: 0.2 }); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 0.6, q = (r, d) => [cos(a + d) * r, sin(a + d) * r]; p.polyline([q(6, 0), q(7.5, 0.25), q(8, -0.1), q(10, 0.1)], C[4]); } },
  "tornado"(p, C) { for (const [y, w, x] of [[-7, 8, 0], [-4, 6.4, 1], [-1, 4.8, 0], [2, 3.4, -1], [5, 2.2, 0], [7.5, 1.2, 1]]) { p.ellipse(x, y, w + 1, 2.2, C[0]); p.ellipse(x, y, w, 1.5, (d, a) => (cos(a) < -0.2 ? C[4] : C[3])); } },
  "wind-blade"(p, C) { crescent(p, -4, 0, 12, 5, -1.1, 1.1, C); crescent(p, -6, 0, 8, 3, -1, 1, C); for (const y of [-4, 0, 4]) p.line(-9, y, -4 - (y ? 1 : 0), y, C[3]); },
  "tidal-wave"(p, C) { shape(p, soft([[-9, 7], [-7, 0], [-2, -7], [5, -8], [9, -3], [8, 1], [5, -2], [2, -1], [2, 3], [8, 7]], 2), (X, Y) => (Y < -5 ? C[4] : X + Y * 0.6 < -4 ? C[3] : C[2]), C[0]); for (const [x, y] of [[-4, 3], [-2, -1], [1, -4]]) p.line(x, y, x + 1, y - 2, C[4]); p.circle(7, -3, 2, C[4]); p.px(9, 3, C[4]); },
  "water-geyser"(p, C) { ringOn(p, 7, 8, C); shape(p, [[-2.5, 7], [-1.5, -4], [1.5, -4], [2.5, 7]], (X) => (X < 0 ? C[4] : C[2]), C[0]); for (const s of [-1, 1]) tube(p, soft([[0, -5], [s * 5, -8], [s * 7, -1]], 2, false), 1.5, C, { tone: 3 }); ball(p, 0, -6, 3, 2.6, C, { bias: 0.4 }); },
  "bubble-trap"(p, C) { p.circle(0, 0, 8.4, (d) => (d > 0.86 ? C[4] : d > 0.74 ? C[2] : C[1])); p.arc(0, 0, 6, 1.4, PI, PI * 1.5, C[4]); p.ellipse(1, 2, 2.4, 3, C[0]); p.circle(1, -2, 2, C[0]); p.px(5, 4, C[3]); },
  "vine-snare"(p, C) { tube(p, soft([[-7, 8], [-7, -2], [0, -7], [5, -2], [1, 2], [-2, -1]], 2, false), (v) => 2.2 - v, C); tube(p, soft([[7, 8], [6, 3], [2, 5], [-2, 7]], 1, false), (v) => 1.9 - v, C); for (const [x, y] of [[-9, 1], [-5, -7], [6, -5], [8, 2]]) p.px(x, y, C[4]); leaf(p, -2, 4, 1, C); },
  "leaf-storm"(p, C) { for (let i = 0; i < 3; i++) { const a = i * TAU / 3 - 0.8, x = cos(a) * 5, y = sin(a) * 5, d = a + 1.7, n = (l, w) => [x + cos(d) * l - sin(d) * w, y + sin(d) * l + cos(d) * w]; shape(p, soft([n(-5, 0), n(-1, -3), n(5, 0), n(-1, 3)], 1), (X, Y) => ((X - x) * -sin(d) + (Y - y) * cos(d) < 0 ? C[4] : C[3]), C[0]); p.line(...n(-4, 0), ...n(3, 0), C[1]); } },
  "earth-shield"(p, C) { ball(p, 0, 0, 3.6, 4, STEEL); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - PI / 2; nugget(p, cos(a) * 7, sin(a) * 7, 3, C, i); } },
  "holy-beam"(p, C) { p.poly([[-3, -10], [3, -10], [6, 6], [-6, 6]], C[2]); p.poly([[-2, -10], [2, -10], [3.6, 6], [-3.6, 6]], C[3]); p.poly([[-1, -10], [1, -10], [1.6, 6], [-1.6, 6]], C[4]); p.ellipse(0, 6, 8, 3, (d) => (d > 0.7 ? C[4] : C[3])); glint(p, -7, -3, 1, C[3]); glint(p, 7, 0, 1, C[3]); },
  "holy-swords"(p, C) { sword(p, -6, 1, 0.8, C); sword(p, 6, 1, 0.8, C); sword(p, 0, 0, 1.05, C); },
  "black-hole"(p, C) { swirl(p, 0, 0, 9, C, 0.4); swirl(p, 0, 0, 9, C, 0.4 + PI); p.circle(0, 0, 4.8, C[4]); p.circle(0, 0, 3.9, INK); },
  "shadow-claws"(p, C) { for (const x of [-5, 0, 5]) shape(p, soft([[x + 3, -9], [x + 1.4, -1], [x - 3, 8], [x - 1.4, -2]], 1), (X, Y) => (X + Y * 0.33 < x ? C[4] : C[3]), INK); },
  "soul-drain"(p, C) { tube(p, soft([[8, 8], [4, 8], [5, 3], [0, 2]], 2, false), (v) => 0.6 + 2.6 * v, C); ball(p, -2, -2, 6, 5.8, C, { bias: 0.4 }); for (const x of [-5, 0]) p.rect(x, -3, 2, 3, INK); p.rect(-3, 1, 2, 1, INK); },
  "arcane-barrage"(p, C) { for (const [x, y, s] of [[-1, -6, 2.4], [5, 0, 3.2], [-1, 6, 2.4]]) { tube(p, [[x - 9, y * 1.1], [x, y]], (v) => 0.4 + s * 0.7 * v, C, { ink: 0 }); ball(p, x, y, s, s, C, { bias: 0.5 }); } },
  "time-stop"(p, C) { p.circle(0, 0, 8.6, (d) => (d > 0.84 ? GOLD[3] : d > 0.76 ? GOLD[1] : C[1])); for (let i = 0; i < 4; i++) p.px(cos(i * PI / 2) * 5.4, sin(i * PI / 2) * 5.4, C[4]); p.line(0, 0, 0, -5, WHITE); p.line(0, 0, 3, 2, C[3]); p.px(0, 0, GOLD[4]); p.arc(0, 0, 8.6, 1, PI, PI * 1.5, GOLD[4]); },
  "arrow-rain"(p, C) { for (const [x, y] of [[-5, 2], [0, 7], [5, 3]]) { p.line(x, y - 11, x, y - 2, WOOD[4]); p.line(x + 1, y - 11, x + 1, y - 2, WOOD[1]); shape(p, [[x - 2, y - 3], [x + 2.6, y - 3], [x + 0.3, y + 1.6]], C[4], C[0]); for (const s of [-1, 2]) p.line(x + s, y - 13, x + s, y - 10, RED[3]); } },
  "dash-strike"(p, C) { for (const [y, a, b] of [[-5, -9, 0], [-1, -10, 2], [5, -8, -1]]) p.line(a, y, b, y, C[3]); p.poly([[-9, 5], [7, -7], [9, -8], [7, -5], [-5, 6]], C[2]); p.poly([[-7, 4], [8, -7], [-4, 4]], WHITE); star(p, 6, 5, 4, 1.4, 4, 0, C); },
  "blade-flurry"(p, C) { for (const [a, l] of [[-0.8, 11], [0.55, 10], [1.75, 9]]) { const x = cos(a), y = sin(a); p.poly([[-x * l, -y * l], [-y * 1.8, x * 1.8], [x * l, y * l], [y * 1.8, -x * 1.8]], C[2]); p.poly([[-x * l * 0.8, -y * l * 0.8], [-y, x], [x * l * 0.8, y * l * 0.8], [y, -x]], C[4]); } p.circle(0, 0, 2, WHITE); },
  "shuriken-throw"(p) { star(p, 0, 0, 9.6, 3.2, 4, 0.5, STEEL); p.circle(0, 0, 1.8, INK); p.line(-6, -7, -8, -5, CREAM[4]); },
  "war-cry"(p, C) { shape(p, [[-9, -2], [-4, -3], [2, -7], [2, 7], [-4, 3], [-9, 2]], (X, Y) => (Y < -2 ? GOLD[4] : Y < 2 ? GOLD[3] : GOLD[2]), GOLD[0]); p.ellipse(2, 0, 2, 6.4, GOLD[1]); for (const r of [5, 8.4]) p.arc(1, 0, r + 1, 1.6, -0.8, 0.8, C[4]); },
  // passive skills that used to borrow a potion bottle
  "attack-speed"(p) { crescent(p, -4, 4, 13, 3.4, -1.3, 0.1, STEEL); crescent(p, -5, 5, 9, 2.4, -1.3, 0.1, STEEL); shape(p, [[-7, 8], [-8, 6], [3, -5], [6, -6], [5, -3]], (X, Y) => (X + Y < 0 ? STEEL[4] : STEEL[2]), STEEL[0]); tube(p, [[-7, 2], [-3, 6]], 1, GOLD); },
  "critical-strike"(p) { star(p, 0, 0, 10, 4, 8, 0.2, GOLD); star(p, 0, 0, 5.6, 2, 4, 0, CREAM, RED[2]); },
  "health-boost"(p) { heartShape(p, 0, 1, 1.25, RED); plus(p, 0, 1, 1, CREAM); },
  "regeneration"(p) { heartShape(p, 0, 0, 0.95, RED); for (const a of [-0.3, PI - 0.3]) { p.arc(0, 0, 9, 1.6, a, a + 2.1, LEAF[4]); const e = a + 2.2; p.poly([[cos(e) * 6, sin(e) * 6], [cos(e) * 10.6, sin(e) * 10.6], [cos(e + 0.45) * 8.2, sin(e + 0.45) * 8.2]], LEAF[4]); } },
  "irrigation"(p) { drip(p, -3, 1, 1, WATER); drip(p, 5, 3, 0.62, WATER); drip(p, 4, -6, 0.42, WATER); },
  "crop-growth"(p) { tube(p, soft([[0, 6], [0, 0], [1, -4]], 1, false), 1.2, LEAF); for (const s of [-1, 1]) shape(p, soft([[0, -1], [s * 3, -6], [s * 8, -6], [s * 6, -1]], 1), (X, Y) => (Y < -4 ? LEAF[4] : LEAF[3]), LEAF[0]); p.ellipse(0, 7, 6, 2, WOOD[1]); p.line(-3, 6, 2, 6, WOOD[4]); },
  "gathering-speed"(p) { shape(p, soft([[-4, -8], [2, -8], [2, 0], [8, 3], [8, 7], [-4, 7]], 1), (X, Y) => (Y > 5 ? WOOD[1] : Y < -5 ? WOOD[4] : X < 0 ? WOOD[3] : WOOD[2]), WOOD[0]); for (const y of [-4, 0, 4]) p.line(-10 + abs(y) / 2, y, -6, y, CREAM[4]); },
  "healing-magic"(p) { plus(p, 0, 0, 2.3, LEAF); glint(p, 7, -7, 2, CREAM[4]); glint(p, -7, 6, 1, CREAM[4]); },
  "alchemy"(p) { shape(p, soft([[-2, -9], [2, -9], [2, -3], [7, 5], [5, 8], [-5, 8], [-7, 5], [-2, -3]], 1), (X, Y) => (Y > 1 ? (X + Y < 2 ? LEAF[4] : LEAF[3]) : X < 0 ? STEEL[4] : STEEL[3]), STEEL[0]); p.rect(-3, -10, 6, 2, WOOD[3]); p.px(-1, 4, WHITE); p.px(2, 5, LEAF[4]); p.circle(5, -5, 1.4, LEAF[4]); p.px(3, -8, LEAF[4]); },
  "passive-income"(p) { for (const [y, x] of [[6, 0], [3, 1], [0, 0]]) { p.ellipse(x, y + 1, 6.4, 2.8, GOLD[0]); p.ellipse(x, y, 6, 2.4, GOLD[3]); p.ellipse(x, y, 3.6, 1.2, GOLD[2]); } gem(p, 0, -6, 3.4, LEAF); },
};
