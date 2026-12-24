// The badges of the spells in spells.js: one bold drawing each, about 16 px across, in the spell's own ramp C.
import { ramp } from "../../core/index.js";
import { CREAM, GOLD, STEEL } from "./art.js";
import { ball, gem, glint, shape, soft, tube, WHITE } from "./forge.js";
import { flameLick, nugget } from "./fx-bits.js";
import { bolt, crescent, drip, plus, ringOn, spike, star, swirl } from "./skill-glyphs.js";
import { chain, cos, ghost, INK, PI, petal, sin, TAU, windWing, abs } from "./spells/kit.js";

const AMBER = ramp(["#5c1c20", "#c04a20", "#f49a28", "#ffd860", "#fffbd8"]), LAWN = ramp(["#274528", "#3f7336", "#5f9c44", "#8cc458", "#c0e47c"]), DARK = ramp(["#1c1430", "#3a2458", "#5e3c84", "#8a62ac", "#bc96d0"]);
export const lick = (p, x, y, s, C, w = 0) => flameLick(p, x, y, s, w, C, C);
export const body = (p, x, y, C) => ghost(p, x, y, (X) => [X < -1 ? C[4] : X < 3 ? C[3] : C[2], 6]);
/** Half size person, for badges. */
export const man = (p, x, y, C) => { shape(p, [[x - 3, y - 6], [x + 3, y - 6], [x + 5, y - 2], [x + 3.4, y - 1], [x + 3, y + 3], [x + 0.6, y + 3], [x, y], [x - 0.6, y + 3], [x - 3, y + 3], [x - 3.4, y - 1], [x - 5, y - 2]], (X) => (X < x - 1 ? C[4] : X < x + 2 ? C[3] : C[2]), C[0]); ball(p, x, y - 9, 3, 2.8, C, { bias: 0.35 }); };
const coffin = (p, x, y, s, C) => { shape(p, [[-4, -9], [4, -9], [7, -4], [4.6, 9], [-4.6, 9], [-7, -4]].map(([a, b]) => [x + a * s, y + b * s]), (X, Y) => (X < x - 3 * s ? C[4] : X < x + 2 * s ? C[3] : C[2]), C[0]); p.beam(x, y - 5 * s, x, y + 5 * s, 1.6, C[1]); p.beam(x - 3 * s, y - 2 * s, x + 3 * s, y - 2 * s, 1.6, C[1]); };
export const eye = (p, x, y, r, C, I = AMBER) => { shape(p, soft([[x - r * 1.5, y], [x - r * 0.5, y - r * 0.9], [x + r * 0.5, y - r * 0.9], [x + r * 1.5, y], [x + r * 0.5, y + r * 0.9], [x - r * 0.5, y + r * 0.9]], 1), C[4], C[0]); p.circle(x, y, r * 0.72, I[2]); p.circle(x, y, r * 0.5, I[3]); p.rect(x - 0.5, y - r * 0.6, 1, r * 1.2, INK); };
const fistG = (p, x, y, s, C) => { shape(p, soft([[-6, -5], [3, -6], [6, -5], [6, 5], [2, 6], [-6, 4]].map(([a, b]) => [x + a * s, y + b * s]), 1), (X, Y) => (Y < y - 2 ? C[4] : C[3]), C[0]); for (let i = 0; i < 3; i++) p.line(x + 1, y - 2.6 + i * 2.8, x + 6 * s, y - 2.6 + i * 2.8, C[1]); };
const wave = (p, x, y, s, C) => { shape(p, soft([[-9, 6], [-6, -1], [-1, -7], [5, -7], [8, -3], [6, 0], [4, -3], [1, -2], [1, 2], [6, 6]].map(([a, b]) => [x + a * s, y + b * s]), 2), (X, Y) => (Y < y - 5 * s ? C[4] : X < x - 3 * s ? C[3] : C[2]), C[0]); };
export const pane = (p, x0, y0, x1, y1, C) => { p.rect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2, C[0]); p.rect(x0, y0, x1 - x0, y1 - y0, C[3]); p.rect(x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4, C[1]); p.line(x0, y0, x1 - 1, y0, C[4]); p.line(x0, y0, x0, y1 - 1, C[4]); };
export const dome = (p, C, y = 5, r = 9) => { p.arc(0, y, r, 2, PI, TAU, C[4]); p.arc(0, y, r - 2, 1, PI, TAU, C[2]); p.ellipse(0, y, r, 3, (d) => (d > 0.7 ? C[3] : C[1])); };
const heater = (p, x, y, s, C) => shape(p, [[-6, -7], [0, -8.6], [6, -7], [6, 1], [3.6, 5.4], [0, 8.4], [-3.6, 5.4], [-6, 1]].map(([a, b]) => [x + a * s, y + b * s]), (X) => (X < x - 3 * s ? C[4] : X < x + 2 * s ? C[3] : C[2]), C[0]);
export const arrowR = (p, x, y, l, C) => { tube(p, [[x - l, y], [x, y]], 1, C, { tone: 3 }); shape(p, [[x - 1, y - 4], [x + 5, y], [x - 1, y + 4]], (X, Y) => (Y < y ? C[4] : C[2]), C[0]); };

export const SPELL_GLYPHS = {
  "thunder-python"(p, C) { tube(p, soft([[-8, 7], [-4, 2], [2, 5], [6, 0], [0, -3], [-4, -7], [3, -7]], 2, false), (v) => 1 + 1.8 * v, C, { tone: 3 }); ball(p, 4, -7, 3.6, 3, C, { bias: 0.3 }); p.px(5, -8, INK); p.line(8, -6, 10, -5, C[4]); },
  "chasing-lightning"(p, C) { p.polyline([[-9, 5], [-4, -6], [-1, 3], [4, -7], [6, 2]], C[2]); p.polyline([[-9, 4], [-4, -7], [-1, 2], [4, -8], [6, 1]], C[4]); ball(p, 6, 4, 4, 4, C, { bias: 0.5 }); },
  "lightning-fury"(p, C) { for (const [w, c] of [[5, C[2]], [3, C[3]], [1.4, C[4]]]) p.poly([[-9, -w], [-3, -w * 0.7], [-1, -w * 1.2], [9, 0], [-1, w * 1.2], [-3, w * 0.7], [-9, w]], c); p.polyline([[-8, -8], [-3, -6], [0, -8], [5, -5]], C[4]); p.polyline([[-8, 8], [-3, 6], [0, 8], [5, 5]], C[4]); },
  "heaven-bolt"(p, C) { ringOn(p, 7, 9, C); bolt(p, 0, -2, 1.12, C); },
  "yaksha-thunder"(p, C) { for (const s of [-1, 1]) tube(p, [[s * 4, -4], [s * 8, -6], [s * 7, -10]], (v) => 1.8 - v, C, { tone: 3 }); shape(p, [[-7, -5], [0, -4], [7, -5], [7, 1], [3, 8], [-3, 8], [-7, 1]], (X, Y) => (Y < 0 ? C[3] : C[2]), C[0]); for (const s of [-1, 1]) p.poly([[s * 1, 0], [s * 6, -3], [s * 5, 1]], WHITE); p.rect(-4, 4, 8, 2, INK); for (const x of [-3, 2]) p.rect(x, 4, 1, 3, WHITE); },
  "lightning-dance"(p, C) { bolt(p, -6, 0, 0.7, C); bolt(p, 6, 0, 0.7, C); bolt(p, 0, 0, 0.92, C); },
  "thunder-arm"(p, C) { tube(p, soft([[-8, 8], [-2, 7], [2, 0]], 2, false), (v) => 2 + 1.8 * v, C); ball(p, 2, -3, 5, 4.4, C, { bias: 0.1 }); for (let i = 0; i < 4; i++) tube(p, [[-1.4 + i * 2.5, -6], [-1.4 + i * 2.5, -9]], 1.1, C, { tone: 3 }); p.polyline([[-8, -2], [-6, -5], [-7, -8]], C[4]); p.polyline([[8, 3], [9, 6], [6, 8]], C[4]); },
  "thunder-burst"(p, C) { star(p, 0, 0, 10, 4.6, 9, 0.2, C); ball(p, 0, 0, 3.6, 3.6, C, { bias: 0.8 }); },
  "thunder-judgment"(p, C) { tube(p, [[0, 0], [0, -9]], 1.4, C, { tone: 2 }); shape(p, [[-8, 0], [8, 0], [8, 7], [-8, 7]], (X, Y) => (Y < 2 ? C[4] : X > 4 ? C[1] : C[2]), C[0]); p.poly([[1, 1], [-3, 4], [0, 4], [-1, 7], [3, 3], [0, 3]], WHITE); },
  "searing-flame"(p, C) { lick(p, 1, 5, 11, C, 2); p.line(-9, 3, -5, 3, C[3]); p.line(-8, 0, -5, 0, C[2]); },
  "bone-burner"(p, C) { lick(p, 0, 7, 14, C); p.ellipse(0, 0, 4, 3.6, C[4]); p.rect(-2, 3, 4, 2, C[4]); for (const x of [-3, 1]) p.rect(x, -1, 2, 2, C[0]); for (const x of [-1, 1]) p.px(x, 4, C[1]); },
  "flame-burst"(p, C) { star(p, 0, 0, 10, 5.6, 8, 0.3, C); star(p, 0, 0, 5.6, 3, 7, 0, [C[3], C[3], C[4], C[4], C[4]]); },
  "blazing-fist"(p, C) { for (const [y, l] of [[-5, 5], [0, 7], [5, 5]]) p.poly([[-2, y - 3], [-3 - l, y], [-2, y + 3]], C[2]); fistG(p, 3, 0, 1, C); },
  "fire-fissure"(p, C) { p.polyline([[-9, 6], [-4, 8], [0, 5], [4, 8], [9, 6]], C[1]); p.polyline([[-9, 5], [-4, 7], [0, 4], [4, 7], [9, 5]], C[4]); lick(p, -6, 4, 7, C); lick(p, 5, 4, 8, C); lick(p, 0, 4, 11, C); },
  "nine-palace-fire"(p, C) { for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * 6, y = (Math.floor(i / 3) - 1) * 6; p.rect(x - 2.5, y - 2.5, 5, 5, C[i === 4 ? 4 : i % 2 ? 2 : 3]); p.line(x - 2, y + 2, x + 2, y + 2, C[1]); } },
  "flame-rain"(p, C) { for (const [x, y, s] of [[-5, 1, 1], [1, 7, 1.2], [6, -1, 0.9]]) { p.beam(x + 3, y - 9, x, y, 2.4 * s, C[2]); p.beam(x + 2, y - 5, x, y, 1.6 * s, C[3]); p.circle(x, y, 2 * s, C[4]); } },
  "hellfire-meteor"(p, C) { for (const [w, c] of [[7, C[2]], [4.6, C[3]], [2.4, C[4]]]) p.poly([[-w, 1], [2, -10], [w + 1, -10], [w, 1]], c); nugget(p, 0, 3, 6.6, ramp(["#241a24", "#463038", "#6c4844", "#946450", "#c08c64"]), 0.3); for (const s of [-1, 1]) p.poly([[s, 3], [s * 5, 1], [s * 4, 4]], C[4]); p.line(-3, 6, 3, 6, C[4]); },
  "thousand-petal-blaze"(p, C) { for (const [n, l, w, t] of [[7, 10, 2.8, 2], [5, 7, 2.6, 3]]) for (let i = 0; i < n; i++) { const a = PI + (i + 0.5) * PI / n; petal(p, 0, 6, a, l * (0.8 + 0.3 * sin(-a)), w, C, t); } ball(p, 0, 5, 2.4, 2, C, { bias: 0.8 }); },
  "deep-freeze"(p, C) { shape(p, [[-6, 7], [-8, -1], [-3, -9], [4, -8], [8, 0], [6, 7]], (X, Y) => ((X + Y * 0.4 + 40) % 9 < 3 ? C[4] : X < 0 ? C[3] : C[2]), C[0]); man(p, 0, 5, [C[0], C[1], C[1], C[1], C[1]]); },
  "ice-shell"(p, C) { for (const [x, y, r] of [[0, -6, 4], [-4, -1, 4.4], [4, -1, 4.4], [0, 4, 5]]) shape(p, [[x - r, y - r * 0.6], [x, y - r], [x + r, y - r * 0.6], [x + r * 0.7, y + r * 0.6], [x, y + r], [x - r * 0.7, y + r * 0.6]], (X, Y) => (X < x ? C[4] : Y < y ? C[3] : C[2]), C[0]); },
  "frost-field"(p, C) { for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6, q = (d, s = 0) => [cos(a + s) * d, sin(a + s) * d]; p.beam(0, 0, ...q(9), 1.6, C[4]); for (const s of [-0.4, 0.4]) p.line(...q(5), ...q(8, s), C[3]); } p.circle(0, 0, 2, C[4]); },
  "ice-chains"(p, C) { chain(p, [[-9, -9], [9, 9]], C); chain(p, [[9, -9], [-9, 9]], C); },
  "bone-crushing-chains"(p, C) { man(p, 0, 6, STEEL); for (const y of [-3, 2, 7]) chain(p, [[-9, y - 1], [0, y + 1], [9, y - 1]], C); },
  "piercing-icicle"(p, C) { shape(p, [[9, -8], [-1, 5], [-8, 9], [-9, 8], [-5, 1]], (X, Y) => (X + Y < -0.5 ? C[4] : C[2]), C[0]); p.line(8, -7, -6, 6, WHITE); star(p, 5, -4, 4, 1.4, 4, 0.8, C); },
  "falling-ice-coffin"(p, C) { for (const x of [-7, 7]) p.line(x, -10, x, -4, C[3]); coffin(p, 0, -1, 0.9, C); ringOn(p, 8, 9, C); },
  "ice-coffin"(p, C) { coffin(p, 0, 0, 1.05, C); chain(p, [[-10, 5], [10, -3]], C); },
  "frozen-seal"(p, C) { ringOn(p, 6, 10, C); coffin(p, 0, 1, 0.72, C); p.ellipse(0, -7, 9, 3, (d) => (d > 0.6 ? C[4] : C[2])); },
  "swift-wind"(p, C) { for (const [y, a, b] of [[-6, -8, 5], [-1, -10, 8], [4, -7, 5]]) { p.beam(a, y, b, y, 2.4, C[1]); p.beam(a, y, b, y, 1.4, C[4]); } p.arc(5, -8.4, 3, 1.6, -PI / 2, PI / 2, C[4]); p.arc(8, 1.4, 3, 1.6, -PI / 2, PI / 2, C[3]); },
  "flash-step"(p, C) { man(p, -6, 6, [C[0], C[1], C[1], C[1], C[2]]); for (const y of [-5, -1, 3]) p.line(-3, y, 3, y, C[3]); man(p, 6, 6, C); },
  "drifting-shadow"(p, C) { man(p, -6, 5, [C[0], C[0], C[1], C[1], C[2]]); man(p, 6, 5, [C[0], C[0], C[1], C[1], C[2]]); man(p, 0, 7, C); },
  "dragon-twister"(p, C) { for (const [y, w] of [[-7, 8], [-3, 6], [1, 4.4], [5, 2.6]]) { p.ellipse(0, y, w + 1, 2.4, C[0]); p.ellipse(0, y, w, 1.6, C[2]); } tube(p, soft([[-2, 8], [5, 3], [-5, -1], [6, -5]], 2, false), 1.6, C, { tone: 3 }); ball(p, 6, -7, 3, 2.4, C, { bias: 0.4 }); p.px(7, -8, INK); },
  "wind-net"(p, C) { p.arc(0, 6, 9, 1.6, PI, TAU, C[4]); for (const x of [-5, 0, 5]) p.line(x, 7, x * 0.3, -3, C[3]); for (const [y, w] of [[-0.5, 6], [3, 8]]) p.line(-w, y, w, y, C[3]); p.line(-9, 7, 9, 7, C[4]); for (const x of [-9, -3, 3, 9]) p.circle(x, 8, 1.4, C[4]); },
  "rending-gale"(p, C) { for (const [x, y, a] of [[-4, -3, -0.5], [4, 0, -0.5], [-1, 5, -0.5]]) crescent(p, x - 4 * cos(a), y - 4 * sin(a), 7, 3.4, a - 1.2, a + 1.2, C); },
  "soaring-wings"(p, C) { for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) petal(p, s * (1.5 + i * 0.9), 5 - i * 2.2, PI / 2 - s * (PI / 2 + 0.75 - i * 0.24), 4.4 + i * 0.6, 1.8, C, i % 2 ? 2 : 3); tube(p, soft([[s, 6], [s * 3, -4], [s * 7, -7]], 1, false), 1.1, C, { tone: 3 }); } },
  "guardian-wings"(p, C) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) petal(p, s * (8 - i * 1.6), -7 + i, PI / 2 + s * (0.12 + i * 0.14), 14 - i, 2.4, C, i % 2 ? 2 : 3); },
  "thousand-wind-spikes"(p, C) { for (const [x, y, l] of [[2, -8, 7], [7, -4, 10], [3, 0, 12], [8, 4, 10], [2, 8, 7]]) shape(p, [[x, y], [x - l * 0.7, y - 1.8], [x - l, y], [x - l * 0.7, y + 1.8]], (X, Y) => (Y < y ? C[4] : C[2]), C[0]); },
  "earth-glide"(p, C) { shape(p, [[-9, 0], [-6, 5], [-1, 9], [4, 5], [8, 0]], (X) => (X < 0 ? C[3] : C[2]), C[0]); p.ellipse(0, 0, 9.4, 3.6, C[0]); p.ellipse(0, 0, 8.6, 2.8, LAWN[3]); man(p, 1, -1, CREAM); },
  "gripping-mire"(p, C) { p.ellipse(0, 6, 9.6, 3.6, C[0]); p.ellipse(0, 6, 8.8, 2.8, C[2]); tube(p, [[0, 6], [0, -1]], 2.6, C, { tone: 3 }); for (const [a, l] of [[-2.5, 6], [-1.9, 8], [-1.25, 8], [-0.6, 6]]) tube(p, [[0, -1], [cos(a) * l, -1 + sin(a) * l]], 1.3, C, { tone: 3 }); },
  "sinkhole"(p, C) { p.ellipse(0, 1, 10, 6, C[0]); p.ellipse(0, 1, 9.2, 5.2, C[3]); p.ellipse(0, 2.2, 7.8, 3.8, C[1]); p.ellipse(0, 3, 6.4, 2.6, INK); for (const [x, y] of [[-5, -6], [2, -8], [7, -5]]) nugget(p, x, y, 2.4, C, x); },
  "rock-thorns"(p, C) { for (const [x, h, l] of [[-6, 10, -4], [6, 10, 4], [-2.4, 13, -2], [3, 13, 2]]) spike(p, x, 7, h, 2.6, l, C); },
  "great-stone-wall"(p, C) { shape(p, [[-9, 8], [-9, -2], [-5, -3], [-4, -8], [4, -8], [5, -3], [9, -2], [9, 8]], (X, Y) => ((Y + 20) % 4 < 1 ? C[1] : (X + (Math.floor((Y + 20) / 4) % 2) * 3 + 30) % 6 < 1 ? C[1] : Y < -5 ? C[4] : C[3]), C[0]); },
  "stone-shield"(p, C) { ball(p, 0, 0, 9, 9, C); ball(p, 0, 0, 5.4, 5.4, C, { bias: 0.1 }); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; p.line(cos(a) * 6, sin(a) * 6, cos(a) * 8.4, sin(a) * 8.4, C[0]); } gem(p, 0, 0, 3, AMBER); },
  "petrify"(p, C) { eye(p, 0, -5, 5, C); man(p, 0, 9, STEEL); },
  "earth-dragon-spikes"(p, C) { for (const [x, h] of [[-8, 5], [-4, 8]]) spike(p, x, 7, h, 2.4, 1, C); shape(p, [[-2, 7], [-2, -5], [3, -8], [10, -4], [9, -1], [4, -1], [4, 2], [9, 3], [8, 6], [3, 7]], (X, Y) => (Y < -4 ? C[4] : C[3]), C[0]); p.rect(4, -5, 2, 2, AMBER[4]); for (const x of [5, 8]) p.rect(x, -1, 1, 2, WHITE); p.line(-1, -6, -4, -10, CREAM[4]); },
  "heavenly-sand"(p, C) { for (const [y, w] of [[7, 9], [3, 8], [-1, 6]]) { p.ellipse(0, y, w + 0.8, 2.6, C[0]); p.ellipse(0, y, w, 1.8, (d, a) => (sin(a) > -0.2 ? C[3] : C[1])); } eye(p, 0, -6, 3.6, C); },
  "water-dispel"(p, C) { p.ellipse(-2, 0, 5, 9.6, C[0]); p.ellipse(-2, 0, 4.2, 8.8, (d) => (d > 0.8 ? C[4] : d > 0.55 ? C[2] : d > 0.3 ? C[3] : C[4])); p.circle(7, 0, 2.6, AMBER[2]); p.circle(6, 0, 1.4, AMBER[4]); p.line(9, 0, 11, 0, AMBER[1]); },
  "water-guard"(p, C) { p.circle(0, 0, 9, (d) => (d > 0.86 ? C[4] : d > 0.72 ? C[3] : C[1])); man(p, 0, 6, CREAM); p.arc(0, 0, 6.6, 1.4, PI, PI * 1.45, C[4]); },
  "water-cycle"(p, C) { for (const [a, r] of [[0.3, 7.4], [0.3 + PI, 7.4]]) { tube(p, Array.from({ length: 9 }, (_, i) => [cos(a + i * 0.3) * r, sin(a + i * 0.3) * r]), (v) => 0.6 + 2 * v, C, { tone: 3 }); } drip(p, 0, 0, 0.5, C); },
  "repelling-wave"(p, C) { ringOn(p, 2, 9.6, C); ringOn(p, 1, 6, [C[0], C[1], C[2], C[4], C[4]]); for (const [dx, dy] of [[-9, -5], [9, -5], [0, -9]]) p.line(dx * 0.6, dy * 0.6, dx, dy, C[4]); for (const x of [-8, -3, 3, 8]) p.circle(x, 5 - abs(x) * 0.3, 1.8, WHITE); },
  "great-wave"(p, C) { wave(p, 0, 1, 1.12, C); for (const [x, y] of [[1, -7], [5, -7], [8, -4], [8, -1]]) p.circle(x, y, 1.8, WHITE); },
  "whirlpool"(p, C) { p.ellipse(0, 0, 10, 8, C[0]); p.ellipse(0, 0, 9.2, 7.2, C[2]); swirl(p, 0, 0, 7, C, 0.4); swirl(p, 0, 0, 7, C, 0.4 + PI); p.circle(0, 0, 1.6, INK); },
  "water-curtain"(p, C) { p.rect(-9, -7, 18, 14, C[2]); for (let i = 0; i < 9; i++) p.line(-8 + i * 2, -6 + (i * 5) % 7, -8 + i * 2, 1 + (i * 3) % 6, C[i % 3 ? 3 : 4]); for (let i = 0; i < 6; i++) { p.circle(-8 + i * 3.2, -7, 2, WHITE); p.circle(-8 + i * 3.2, 7, 2, WHITE); } },
  "heavenly-waterfall"(p, C) { ringOn(p, 7, 9.6, C); p.rect(-4, -9, 8, 15, C[2]); for (const [x, c] of [[-3, 4], [0, 4], [2, 3]]) p.rect(x, -9, 1, 14, C[c]); for (const x of [-5, -1.6, 1.6, 5]) { p.circle(x, -9, 2.2, WHITE); p.circle(x, 6, 2.2, C[4]); } },
  "heavenly-water-dome"(p, C) { dome(p, C, 5, 9.4); for (const x of [-5, 0, 5]) p.line(x, 4, x * 0.4, -3, C[3]); for (const a of [-2.2, -PI / 2, -0.94]) petal(p, 0, -4, a, 6, 1.8, C, 3); },
  "purifying-light"(p, C) { p.poly([[-3, -10], [3, -10], [4, 4], [-4, 4]], C[3]); p.rect(-1, -10, 2, 14, C[4]); for (const s of [-1, 1]) { petal(p, 0, 7, -PI / 2 + s * 1.2, 10, 2.6, C, 2); petal(p, 0, 7, -PI / 2 + s * 0.6, 8, 2.4, C, 3); } ball(p, -7, -5, 2.4, 2.4, DARK); ball(p, 7, -3, 2, 2, DARK); },
  "dazzling-flash"(p, C) { star(p, 0, 0, 10.4, 3, 8, 0, C); p.circle(0, 0, 3.6, C[4]); },
  "blinding-light"(p, C) { eye(p, 0, 1, 6, C, C); p.beam(-8, 7, 8, -5, 3.4, C[0]); p.beam(-8, 7, 8, -5, 2, C[4]); for (const x of [-5, 0, 5]) p.line(x, -7, x * 1.3, -10, C[3]); },
  "holy-shield"(p, C) { heater(p, 0, 0, 1.12, C); p.rect(-1, -6, 2, 11, C[4]); p.rect(-4, -3, 8, 2, C[4]); },
  "wall-of-light"(p, C) { pane(p, -9, -7, 9, 7, C); p.circle(0, -2, 2.6, C[4]); p.polyline([[-6, 3], [-2, 1], [2, 3], [6, 1]], C[3]); for (const s of [-1, 1]) p.line(s * 5, -3, s * 6, -4, C[4]); },
  "holy-sanctuary"(p, C) { ringOn(p, 4, 10, C); for (const [x, y] of [[-8, 4], [-4, 7], [4, 7], [8, 4], [-5, 1], [5, 1]]) { p.rect(x - 1, y - 9, 2, 9, C[4]); p.line(x + 1, y - 9, x + 1, y - 1, C[2]); } p.rect(-1, -4, 2, 8, C[4]); p.rect(-3, -2, 6, 2, C[4]); },
  "light-arrow"(p, C) { p.arc(-5, 0, 9, 2.4, -1.15, 1.15, C[3]); p.line(-2, -8, -6, 0, C[4]); p.line(-6, 0, -2, 8, C[4]); arrowR(p, 5, 0, 12, C); },
  "holy-rampart"(p, C) { shape(p, [[-9, 8], [-9, -3], [-5, -3], [-5, 0], [-4, 0], [-4, -5], [0, -9], [4, -5], [4, 0], [5, 0], [5, -3], [9, -3], [9, 8]], (X) => (X < -6 || (X > -4 && X < 0) ? C[4] : C[3]), C[0]); p.circle(0, -3, 1.8, C[1]); p.rect(-1.5, 3, 3, 5, C[1]); for (const x of [-7, 7]) p.rect(x - 0.5, 1, 1, 4, C[1]); },
  "armor-of-light"(p, C) { shape(p, [[-8, -7], [-3, -8], [0, -5], [3, -8], [8, -7], [8, -1], [5, 0], [5, 6], [0, 9], [-5, 6], [-5, 0], [-8, -1]], (X, Y) => (X + Y * 0.3 < -2 ? C[4] : X < 3 ? C[3] : C[2]), C[0]); for (const y of [0, 3, 6]) p.line(-3, y, 3, y, C[1]); gem(p, 0, -2, 2, C); },
};
