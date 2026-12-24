// The badges of the later schools: psychic, plant, healing, blessing, shadow, curse, undead, poison, demon, summoning,
// space, sound, chaos. Same rule as spell-glyphs.js: one bold drawing about 16 px across, in the spell's own ramp C.
import { ramp } from "../../core/index.js";
import { CREAM, GOLD, STEEL } from "./art.js";
import { ball, gem, glint, shape, soft, tube, WHITE } from "./forge.js";
import { arrowR, dome, eye, lick, man, pane } from "./spell-glyphs.js";
import { crescent, drip, heartShape, plus, ringOn, spike, star, swirl } from "./skill-glyphs.js";
import { spider } from "./spells/curse.js";
import { beast, BONE, drake, flower, hand, LEAF, medal, note, PINK, skull, WOOD, wraith } from "./spells/figures.js";
import { abs, chain, cos, INK, PI, petal, sin, STONE, TAU } from "./spells/kit.js";

const ACID = ramp(["#1c2c24", "#3c6430", "#70a838", "#b8e44c", "#fbffc0"]), PLUM = ramp(["#1c0e28", "#4c1c58", "#982c88", "#f060a8", "#ffd8e8"]), TEAL = ramp(["#0c2430", "#145058", "#20a090", "#70f0b8", "#f0ffe8"]), FIRE = ramp(["#6a1c24", "#c83c28", "#f88830", "#ffd458", "#fffbe0"]), NIGHT = ramp(["#07050c", "#1c1430", "#3a2a60", "#6a50a0", "#b8a0ec"]);
const P = (x, y, s, L) => L.map(([a, b]) => [x + a * s, y + b * s]);
const eyes = (p, x, y, s, c) => { for (const e of [-1, 1]) p.poly(P(x, y, s, [[e * 1, 0.6], [e * 4.6, -1.8], [e * 4, 1.2], [e * 2, 1.6]]), c); };
const tooth = (p, x, y, w, h, C = CREAM) => p.poly([[x - w, y], [x + w, y], [x, y + h]], C[4]);
const nail = (p, x, y, s, C) => { shape(p, P(x, y, s, [[0, 9], [-2, 5], [-2, -5], [2, -5], [2, 5]]), (X) => (X < x ? C[4] : C[2]), C[0]); shape(p, P(x, y, s, [[-4.6, -5], [-4, -8], [4, -8], [4.6, -5]]), (X) => (X < x ? C[4] : C[3]), C[0]); };
const web = (p, r, C) => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2, b = a + TAU / 8; p.line(0, 0, cos(a) * r, sin(a) * r, C[2]); for (const q of [0.45, 0.85]) p.line(cos(a) * r * q, sin(a) * r * q, cos(b) * r * q, sin(b) * r * q, C[3]); } };
const arch = (p, x, y, w, h, C, deep = INK) => { shape(p, soft([[x - w, y], [x - w, y - h * 0.6], [x, y - h], [x + w, y - h * 0.6], [x + w, y]], 1), C[3], C[0]); shape(p, soft([[x - w + 2.4, y], [x - w + 2.4, y - h * 0.55], [x, y - h + 3], [x + w - 2.4, y - h * 0.55], [x + w - 2.4, y]], 1), deep, C[1]); };
const gate = (p, x, y, rx, ry, C) => { p.ellipse(x, y, rx, ry, (d, a) => (d > 0.8 ? C[4] : d > 0.62 ? C[3] : sin(a * 2 + d * 7) > 0.3 ? C[2] : C[0])); };
const cube = (p, x, y, s, C) => { p.poly(P(x, y, s, [[-7, -3], [0, -7], [7, -3], [0, 1]]), C[4]); p.poly(P(x, y, s, [[-7, -3], [0, 1], [0, 9], [-7, 5]]), C[3]); p.poly(P(x, y, s, [[7, -3], [0, 1], [0, 9], [7, 5]]), C[2]); p.polyline(P(x, y, s, [[-7, -3], [0, 1], [7, -3]]), C[1]); p.line(x, y + s, x, y + 9 * s, C[1]); };
const rip = (p, C) => { const L = [[-1, -10], [-4, -4], [-1, -1], [-5, 4], [0, 10], [3, 4], [1, 1], [5, -4]]; shape(p, L, INK, C[4]); p.px(0, -4, WHITE); p.px(0, 4, C[3]); };
const chevs = (p, C, out) => { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, r = out ? 9.6 : 4.4, d = out ? -1 : 1, at = (m, n) => [cos(a) * (r + d * m) - sin(a) * n, sin(a) * (r + d * m) + cos(a) * n]; p.poly([at(0, 0), at(5, -3.4), at(3.6, 0), at(5, 3.4)], C[4]); } };
const wisp = (p, x, y, s, C, dx = -0.7, dy = 0.7) => wraith(p, x, y, s, C, 0.2, { dx, dy, tail: 15, arms: false });

export const SPELL_GLYPHS_2 = {
  "calming-ripple"(p, C) { for (const [y, r] of [[7, 9], [3, 6]]) ringOn(p, y, r, C); for (let i = 0; i < 5; i++) petal(p, 0, -1, PI + (i + 0.5) * PI / 5, 8.5, 2.2, C, 3); },
  "mind-wall"(p, C) { for (const [x, y] of [[-6, -5], [0, -5], [6, -5], [-3, 0], [3, 0], [-6, 5], [0, 5], [6, 5]]) { p.poly(Array.from({ length: 6 }, (_, i) => [x + cos(i * PI / 3 + PI / 6) * 2.7, y + sin(i * PI / 3 + PI / 6) * 2.7]), C[x + y < -4 ? 4 : x + y < 4 ? 3 : 2]); } },
  "melancholy"(p, C) { for (const [x, y, r] of [[-4, -3, 5], [4, -3, 5], [0, -6, 5]]) p.circle(x, y, r, C[0]); for (const [x, y, r] of [[-4, -3, 4], [4, -3, 4], [0, -6, 4]]) p.circle(x, y, r, C[3]); p.circle(-2, -7, 2.4, C[4]); for (const [x, y] of [[-5, 4], [0, 6], [5, 4]]) p.line(x, y, x - 1, y + 4, C[4]); },
  "terror"(p, C) { shape(p, soft([[-8, 8], [-9, -2], [-7, -10], [-3, -6], [3, -6], [7, -10], [9, -2], [8, 8]], 1), C[1], C[3]); eyes(p, 0, -1, 1.4, WHITE); p.rect(-6, 3, 12, 5, INK); for (const x of [-4, 0, 4]) tooth(p, x, 3, 2, 4); },
  "agitation"(p, C) { p.polyline([[-9, 2], [-5, -7], [-2, 4], [2, -8], [5, 5], [9, -3]], C[2]); p.polyline([[-9, 1], [-5, -8], [-2, 3], [2, -9], [5, 4], [9, -4]], C[4]); for (const [x, y] of [[-6, 7], [0, 8], [6, 8]]) p.circle(x, y, 1.4, C[3]); },
  "fearless"(p, C) { for (const x of [-5, 0, 5]) lick(p, x, -1, 9, C); heartShape(p, 0, 3, 1.05, C); p.line(-4, 0, -1, 2, C[0]); p.line(4, 0, 1, 2, C[0]); },
  "soul-puppeteer"(p, C) { hand(p, 0, -7, 0.44, C, { a: PI, grip: 0.4, arm: 4 }); for (const x of [-3, 0, 3]) p.line(x, 1, x * 0.6, 4, C[4]); man(p, 0, 9, C); },
  "mind-prison"(p, C) { for (const a of [0, PI / 3, -PI / 3]) for (let i = 0; i < 30; i++) { const b = i * TAU / 30, x = cos(b) * 10, y = sin(b) * 3.6; p.rect(x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), 2, 1, C[i < 15 ? 4 : 2]); } ball(p, 0, 0, 3, 3, C, { bias: 0.6 }); },
  "mind-crushing-movement"(p, C) { for (let i = 0; i < 5; i++) { p.rect(-9 + i * 4, -9, 3, 13, C[4]); p.rect(-9 + i * 4, 2, 3, 2, C[2]); } for (const x of [-6, -2, 6]) p.rect(x - 1, -9, 2, 7, INK); star(p, 0, 6, 7, 3, 8, 0.2, C); },
  "hallucination"(p, C) { swirl(p, 0, 0, 9, C); eye(p, 0, 0, 4.6, C, PINK); },
  "phantom-lurkers"(p, C) { man(p, 0, 3, C); for (const s of [-1, 1]) { man(p, s * 6, 6, [INK, C[0], C[1], C[1], C[2]]); p.px(s * 6 - 1, -3, WHITE); p.px(s * 6 + 1, -3, WHITE); } },
  "eternal-dream"(p, C) { dome(p, C, 5, 10); p.circle(-3, -1, 3, C[4]); p.circle(-1.6, -2, 2.6, C[0]); p.rect(3, 0, 4, 5, C[3]); p.tri(2, 0, 8, 0, 5, -4, C[4]); },
  "vine-growth"(p, C) { tube(p, soft([[0, 9], [-5, 4], [4, -1], [-3, -5], [1, -9]], 2, false), (v) => 2.2 - v, C, { tone: 2 }); petal(p, -3, 4, PI * 1.1, 6, 2.2, C, 3); petal(p, 3, 0, -0.4, 6.5, 2.2, C, 3); petal(p, -2, -5, PI * 1.2, 5, 1.8, C, 4); },
  "hunting-vine"(p, C) { tube(p, soft([[-9, 8], [-5, 0], [-1, 5], [2, 0]], 2, false), 2.2, C); shape(p, soft([[1, -1], [4, -8], [10, -6], [5, -1]], 1), PINK[3], PINK[0]); shape(p, soft([[1, 0], [5, 0], [10, 2], [4, 5]], 1), PINK[2], PINK[0]); tooth(p, 6, -4, 1.4, 3); },
  "binding-vines"(p, C) { man(p, 0, 7, STONE); for (const y of [0, 4, 8]) tube(p, soft([[-8, y + 1], [0, y - 2], [8, y + 1]], 1, false), 1.7, C, { tone: 3 }); flower(p, 0, 1, 2.6, PINK); },
  "forest-prison"(p) { for (const x of [-7, -2.4, 2.4, 7]) tube(p, [[x, 8], [x, -2]], 1.3, WOOD, { tone: 3 }); for (const [x, y] of [[-6, -4], [6, -4], [-2, -7], [3, -6], [0, -3]]) ball(p, x, y, 4, 3.6, LEAF, { bias: 0.05 }); },
  "wild-growth"(p) { for (const [x, h, l] of [[-7, 9, -3], [-3, 14, -1], [2, 15, 2], [6, 11, 3]]) spike(p, x, 9, h, 2.4, l, LEAF); flower(p, -5, -2, 3, PINK); flower(p, 6, 0, 2.6, GOLD, 1); },
  "forest-bloom"(p) { tube(p, [[0, 9], [0, 0]], 2.2, WOOD); for (const [x, y, r] of [[-5, -2, 5], [5, -2, 5], [0, -5, 6]]) ball(p, x, y, r, r * 0.86, PINK, { bias: 0.15 }); petal(p, 7, 6, 0.6, 4, 1.4, PINK, 3); petal(p, -7, 7, 2, 4, 1.4, PINK, 3); },
  "wooden-grasp"(p, C) { hand(p, 0, 7, 0.62, C, { grip: 0.45, arm: 4 }); },
  "root-cage"(p, C) { man(p, 0, 7, LEAF); for (const x of [-8, -4, 4, 8]) tube(p, soft([[x, 9], [x * 1.1, 0], [x * 0.2, -9]], 1, false), 1.3, C, { tone: 3 }); tube(p, [[-8, 2], [8, 2]], 1.2, C, { tone: 2 }); },
  "wooden-execution"(p, C) { hand(p, 0, -5, 0.6, C, { a: PI, grip: 1, arm: 7 }); p.polyline([[-9, 8], [-4, 6], [0, 9], [4, 6], [9, 8]], C[4]); },
  "world-overgrowth"(p, C) { for (const [x, y, r, Q] of [[-5, -4, 4, C], [5, -5, 3.8, GOLD], [0, 2, 4.6, ramp(["#5a2a7a", "#8a48b8", "#c080e8", "#e8c0ff", "#ffffff"])], [-7, 5, 3, GOLD], [7, 5, 3.4, C]]) flower(p, x, y, r, Q, x, 5, Q === GOLD ? PINK : GOLD); },
  "wood-impalement"(p, C) { for (const [x, h, l] of [[-7, 13, 8], [7, 14, -8], [0, 17, 0], [-4, 10, -4], [5, 9, 5]]) spike(p, x, 9, h, 2.4, l, C); },
  "blossom-swap"(p, C) { flower(p, -5, 0, 4.4, C); flower(p, 5, 0, 4.4, ramp(["#2c3a70", "#4a6cb8", "#78a8e8", "#b8dcf8", "#ffffff"]), 1); p.arc(0, 0, 9, 1.4, PI * 1.2, PI * 1.8, C[4]); p.arc(0, 0, 9, 1.4, PI * 0.2, PI * 0.8, C[4]); p.tri(6, -8, 10, -6, 6, -3, C[4]); p.tri(-6, 8, -10, 6, -6, 3, C[4]); },
  "living-skin"(p, C) { man(p, 0, 5, C); for (const s of [-1, 1]) for (const [a, l] of [[-0.3, 8], [0.4, 7]]) petal(p, s * 2, 8, s > 0 ? a : PI - a, l, 2.2, C, 2); },
  "swift-mending"(p, C) { p.circle(0, 0, 9.4, C[1]); p.arc(0, 0, 9.4, 2, 0, TAU, C[3]); p.beam(0, 0, 0, -6, 2, C[4]); p.beam(0, 0, 4, 2, 2, C[4]); plus(p, -4, 4, 1.1, C); },
  "healing-light"(p, C) { p.poly([[-3, -10], [3, -10], [8, 8], [-8, 8]], C[1]); p.poly([[-1.4, -10], [1.4, -10], [4, 8], [-4, 8]], C[3]); ringOn(p, 7, 9, C); plus(p, 0, 0, 1.9, C); },
  "healing-spirit"(p, C) { for (const s of [-1, 1]) { petal(p, 0, -1, -PI / 2 + s * 1, 10, 3, C, 4); petal(p, 0, 1, PI / 2 - s * 1.1, 7, 2.4, C, 3); } shape(p, [[-1.4, 0], [1.4, 0], [3, 7], [-3, 7]], LEAF[3], LEAF[0]); ball(p, 0, -2, 3.2, 3, CREAM, { bias: 0.3 }); p.px(-1, -2, INK); p.px(1, -2, INK); },
  "aquarius-star-seat"(p, C) { for (const [a, b, c, d] of [[-9, -6, -3, -9], [-3, -9, 4, -6], [4, -6, 9, -9]]) p.line(a, b, c, d, C[2]); for (const [x, y] of [[-9, -6], [-3, -9], [4, -6], [9, -9]]) glint(p, x, y, 1, C[4]); shape(p, soft([[-7, -3], [2, -5], [5, -1], [0, 6], [-7, 4]], 1), (X) => (X < -4 ? GOLD[4] : GOLD[3]), GOLD[0]); p.poly([[4, -3], [8, 0], [9, 9], [5, 9], [4, 2]], C[3]); p.line(6, 0, 7, 8, C[4]); },
  "medal-of-might"(p, C) { medal(p, 0, -3, 0.62, C, (x, y) => p.beam(x, y - 4, x, y + 4, 2, WHITE)); },
  "medal-of-holy-song"(p, C) { medal(p, 0, -3, 0.62, C, (x, y) => note(p, x - 1, y + 2.4, 0.7, [C[0], C[0], C[0], C[0], C[0]])); },
  "medal-of-spirit"(p, C) { medal(p, 0, -3, 0.62, C, (x, y) => gem(p, x, y, 4, C)); },
  "devout-faith"(p, C) { for (let i = 0; i < 7; i++) { const a = PI + (i + 0.5) * PI / 7; p.line(cos(a) * 7, -2 + sin(a) * 6, cos(a) * 10, -2 + sin(a) * 9, C[4]); } for (const s of [1, -1]) shape(p, soft([[0, 8], [s * 5, 7], [s * 4.6, 0], [s * 1.6, -8], [0, -8]], 1), s < 0 ? C[4] : C[3], C[0]); },
  "hymn-of-renewal"(p, C) { for (let i = 0; i < 4; i++) p.polyline([[-10, 2 + i * 2.6], [-3, -1 + i * 2.6], [3, 2 + i * 2.6], [10, -1 + i * 2.6]], C[2]); note(p, -5, 4, 1, C, 1); plus(p, 6, -5, 1.2, LEAF); },
  "shadow-walk"(p, C) { p.ellipse(0, 6, 10, 4, C[2]); p.ellipse(0, 6, 8.4, 3, INK); ball(p, -2, -5, 3.6, 3.4, C, { bias: 0.2 }); shape(p, soft([[-7, 5], [-6, 0], [-3, -2], [1, -2], [3, 0], [3, 5]], 1), (X) => (X < -3 ? C[4] : C[2]), C[0]); p.poly([[5, -4], [10, -1], [5, 2]], C[4]); },
  "shadow-form"(p, C) { for (const [x, y, r] of [[-3, -7, 3], [3, -9, 2], [5, -5, 2.4], [-6, -3, 2]]) p.circle(x, y, r, C[2]); shape(p, soft([[-7, 9], [-7, 0], [-4, -6], [4, -6], [7, 0], [7, 9], [3, 7], [0, 9], [-3, 7]], 1), C[1], C[3]); eyes(p, 0, -1, 1.1, WHITE); },
  "flying-shadow"(p, C) { shape(p, [[0, 4], [-4, -1], [-10, -6], [-8, 0], [-9, 3], [-5, 3], [-2, 8], [0, 6], [2, 8], [5, 3], [9, 3], [8, 0], [10, -6], [4, -1]], (X) => (X < 0 ? C[2] : C[1]), C[4]); eyes(p, 0, 2, 0.7, WHITE); },
  "shadow-nail"(p, C) { p.ellipse(0, 7, 9, 3.4, C[2]); p.ellipse(0, 7, 7.4, 2.4, INK); nail(p, 0, -1, 1.1, C); },
  "twin-shadow-nails"(p, C) { nail(p, -6, 1, 0.86, C); nail(p, 6, 1, 0.86, C); p.line(-4, -3, 4, 1, C[4]); p.line(-4, 2, 4, -2, C[3]); },
  "shadow-thorns"(p, C) { p.ellipse(0, 7, 10, 3.4, INK); for (const [x, h, l] of [[-7, 9, -3], [6, 10, 3], [-3, 14, -1], [3, 15, 1], [0, 10, 0]]) spike(p, x, 8, h, 2.4, l, [C[0], C[1], C[2], C[2], C[3]]); },
  "nightfall"(p, C) { dome(p, C, 6, 10); p.circle(0, -1, 5, C[4]); p.circle(2.4, -2.4, 4.4, C[0]); glint(p, 5, -1, 1, C[4]); },
  "black-maw"(p, C) { p.ellipse(0, 0, 10, 8.6, C[2]); p.ellipse(0, 0, 8.4, 7, INK); for (let i = 0; i < 5; i++) { const x = -6 + i * 3; p.poly([[x - 1.6, -6 + abs(x) * 0.3], [x + 1.6, -6 + abs(x) * 0.3], [x, -1]], CREAM[4]); p.poly([[x - 1.6, 6 - abs(x) * 0.3], [x + 1.6, 6 - abs(x) * 0.3], [x, 2]], CREAM[3]); } },
  "lost-in-black-fog"(p, C) { for (const [x, y, r] of [[-5, 3, 5.4], [5, 3, 5.4], [0, 0, 6], [-3, -4, 4], [4, -4, 4]]) ball(p, x, y, r, r * 0.8, NIGHT, { bias: -0.1 }); eyes(p, -2, 1, 1, C[4]); p.circle(6, -4, 1.4, GOLD[4]); },
  "umbral-field"(p, C) { ringOn(p, 6, 10, C); for (const x of [-7, 0, 7]) { spike(p, x, 7 - abs(x) * 0.2, 14, 2.6, 0, [C[0], C[1], C[1], C[2], C[4]]); } },
  "shapeshifting-shadow"(p, C) { shape(p, soft([[-9, 7], [-8, -2], [-3, -1], [-2, -8], [2, -3], [6, -9], [7, -1], [9, 7], [0, 5]], 1), (X, Y) => (X < -4 ? C[2] : C[1]), C[4]); eyes(p, 2, 1, 0.9, WHITE); p.arc(-4, -5, 4, 1, PI, PI * 1.8, C[4]); },
  "dark-judgment"(p, C) { tube(p, [[-6, 9], [3, -8]], 1.2, WOOD, { tone: 3 }); shape(p, soft([[4, -9], [-2, -10], [-9, -6], [-10, 1], [-6, -3], [2, -6]], 1), (X, Y) => (Y < -6 ? C[4] : C[3]), C[0]); eyes(p, 5, 3, 0.8, C[4]); },
  "chilling-curse"(p, C) { wisp(p, 2, -3, 0.9, C, 0.5, 0.9); for (const [x, y] of [[-6, -3], [-7, 2], [-4, 6]]) glint(p, x, y, 2, C[4]); },
  "crushing-dread"(p, C) { skull(p, 0, -2, 0.92, CREAM, 0.1, C[3]); p.beam(-9, 9, 9, 9, 2, C[3]); for (const x of [-9, 9]) p.tri(x - 2, 2, x + 2, 2, x, 6, C[4]); },
  "wounding-curse"(p, C) { const S = ramp(["#5a3a24", "#94682c", "#c89c48", "#ecd080", "#fff4c0"]); for (const s of [-1, 1]) { tube(p, [[s * 2, 0], [s * 6, -2]], 1.6, S); tube(p, [[s * 1.6, 5], [s * 3, 9]], 1.8, S); } tube(p, [[0, 0], [0, 5]], 2.8, S); ball(p, 0, -5, 4, 3.8, S); p.px(-2, -5, INK); p.px(1, -5, INK); p.line(1, 2, 9, -7, STEEL[4]); ball(p, 9, -8, 1.8, 1.8, C, { bias: 0.3 }); p.circle(0, 2, 1.2, C[2]); },
  "soul-spider"(p, C) { p.line(0, -10, 0, -4, C[4]); spider(p, 0, 2, 0.46, C); },
  "far-reaching-curse"(p, C) { web(p, 10, C); eye(p, 0, 0, 4.6, C, ramp(["#280c1c", "#701c34", "#c03444", "#f47c60", "#ffe4c0"])); },
  "soul-breaker"(p, C) { spider(p, 0, -3, 0.42, C); p.poly([[-3, 4], [0, 2], [3, 4], [1, 6], [3, 9], [-2, 9], [0, 7]], WHITE); for (const [x, y] of [[-7, 7], [6, 8], [8, 4]]) p.rect(x, y, 2, 2, C[4]); },
  "rending-curse"(p, C) { for (const [x, y] of [[-10, -8], [10, -8], [-10, 8], [10, 8]]) chain(p, [[0, 0], [x, y]], C); star(p, 0, 0, 5, 2.4, 6, 0, C); },
  "husk-curse"(p, C) { man(p, 0, 6, [C[0], C[1], C[1], C[2], C[3]]); for (const s of [-1, 1]) for (const y of [-6, 0, 6]) tube(p, soft([[s * 2, y], [s * 6, y - 1], [s * 9, y - 5]], 1, false), (v) => 1.8 - v, C, { tone: 3 }); p.line(0, -9, 0, 7, WHITE); },
  "thousand-cuts-curse"(p, C) { for (const [a, b, c, d] of [[-9, -3, 7, -8], [-8, 6, 9, -4], [-5, -9, 3, 9], [-9, 2, 9, 5], [4, -9, -3, 8], [0, 9, 9, 1]]) { p.line(a, b + 1, c, d + 1, C[2]); p.line(a, b, c, d, C[4]); } },
  "myriad-grudges"(p, C) { wisp(p, 1, -5, 0.62, C, 0.9, 0.4); wisp(p, -5, 3, 0.62, C, -0.5, 0.9); wisp(p, 5, 4, 0.62, ramp(["#280c1c", "#701c34", "#c03444", "#f47c60", "#ffe4c0"]), 0.4, 0.9); },
  "rotting-curse"(p, C) { shape(p, soft([[-7, 8], [-8, 0], [-4, -6], [4, -7], [8, 0], [7, 8]], 1), (X, Y) => (sin(X * 1.3) + sin(Y * 1.1 + X) > 0.9 ? C[1] : X < -2 ? C[3] : C[2]), C[0]); p.circle(2, 1, 3, C[0]); for (const [x, y] of [[-7, -8], [7, -9], [0, -9]]) { p.rect(x, y, 2, 2, C[4]); p.px(x - 1, y - 1, WHITE); } },
  "underworld-curse"(p, C) { shape(p, [[-5, -9], [5, -9], [5, 9], [-5, 9]], (X) => (X < -2 ? GOLD[4] : GOLD[3]), GOLD[0]); p.line(0, -7, 0, 7, C[1]); for (const y of [-5, -1, 4]) p.line(-3, y, 3, y - 1, C[1]); lick(p, -7, 8, 9, C); lick(p, 7, 8, 9, C); },
  "raise-undead"(p, C) { shape(p, soft([[-10, 9], [-6, 4], [0, 3], [6, 4], [10, 9]], 1), WOOD[2], WOOD[0]); hand(p, 0, 5, 0.5, BONE, { grip: 0.25, arm: 3 }); p.line(-8, 1, -8, -4, C[4]); p.line(8, 0, 8, -5, C[4]); },
  "bone-construct"(p, C) { for (const s of [-1, 1]) { tube(p, [[s * -6, 6], [s * 6, -6]], 1.3, BONE, { tone: 3 }); for (const e of [-1, 1]) for (const q of [0, 2]) p.circle(s * 6 * e + (q ? 1.6 * e * s : 0), -6 * e + (q ? 0 : -1.6 * e), 1.7, BONE[4]); } skull(p, 0, -1, 0.62, BONE, 0, C[3]); },
  "undead-realm"(p, C) { dome(p, C, 6, 10); shape(p, [[-4, 6], [-4, -1], [-2, -4], [2, -4], [4, -1], [4, 6]], (X) => (X < 0 ? STONE[4] : STONE[2]), STONE[0]); p.beam(0, -2, 0, 3, 1.4, STONE[1]); p.beam(-2, 0, 2, 0, 1.4, STONE[1]); },
  "soul-calling"(p, C) { p.arc(0, -8, 2, 1, PI, TAU, GOLD[3]); p.poly([[-6, -4], [0, -8], [6, -4]], GOLD[3]); shape(p, [[-5, -4], [5, -4], [4, 6], [-4, 6]], C[1], GOLD[1]); lick(p, 0, 4, 7, C); p.rect(-5, 6, 10, 2, GOLD[2]); },
  "bodiless-spirit"(p, C) { wraith(p, 0, -3, 0.98, C, 0.15, { dx: 0.1, dy: 1, tail: 12 }); },
  "undead-assassin"(p, C) { shape(p, soft([[-8, 9], [-7, -2], [-3, -9], [3, -9], [7, -2], [8, 9]], 1), INK, C[2]); skull(p, 0, -1, 0.56, BONE, 0, C[3]); crescent(p, 1, 2, 9, 3, 0.1, 1.5, C); crescent(p, -1, 2, 9, 3, PI - 1.5, PI - 0.1, C); },
  "netherworld-gate"(p, C) { arch(p, 0, 9, 8, 17, [STONE[0], STONE[1], STONE[2], STONE[3], STONE[4]], C[2]); swirl(p, -1, 3, 3.6, C); skull(p, 0, -7, 0.42, BONE); },
  "spirit-convergence"(p, C) { for (const x of [-6, 0, 6]) lick(p, x, -2, 9, C); skull(p, 0, 0, 0.86, C, 0.2); },
  "venom-fang"(p, C) { shape(p, soft([[-9, -3], [-6, -8], [6, -8], [9, -3], [0, -4]], 1), PINK[2], PINK[0]); for (const s of [-1, 1]) shape(p, [[s * 7, -4], [s * 2, -4], [s * 4, 6]], CREAM[4], CREAM[0]); drip(p, 4, 7, 0.4, C); drip(p, -4, 7, 0.4, C); },
  "toxic-breath"(p, C) { for (const [x, y, r] of [[-8, 1, 2], [-4, 2, 3.4], [-2, -2, 3]]) p.circle(x, y, r, C[2]); ball(p, 4, 0, 6.4, 6.4, C, { bias: 0.1 }); p.rect(1, -2, 2, 3, C[0]); p.rect(5, -2, 2, 3, C[0]); p.rect(1, 3, 6, 2, C[0]); },
  "venom-refining"(p, C) { shape(p, soft([[-2, -8], [2, -8], [2, -2], [8, 6], [5, 9], [-5, 9], [-8, 6], [-2, -2]], 1), (X, Y) => (Y < 2 ? STONE[4] : Y < 3 ? C[4] : C[3]), C[0]); p.beam(-3, -8, 3, -8, 2, STONE[3]); p.circle(-2, 6, 1.2, C[4]); p.circle(6, -6, 2, PINK[3]); },
  "venom-bomb"(p, C) { ball(p, 0, 1, 8, 7.6, C); for (const [x, y, r] of [[-3, -3, 2.4], [4, 0, 2.2], [-1, 4, 2.4]]) ball(p, x, y, r, r, ACID, { bias: 0.2 }); p.polyline([[0, -7], [2, -10], [5, -9]], ACID[3]); glint(p, 6, -9, 1, WHITE); },
  "spreading-infection"(p, C) { for (const [x, y] of [[-7, -5], [7, -5], [-7, 6], [7, 6]]) { p.beam(0, 0, x, y, 2, ACID[2]); ball(p, x, y, 2.8, 2.6, ACID, { bias: 0.2 }); } ball(p, 0, 0, 4.6, 4.2, C, { bias: 0.1 }); p.px(-1, -1, ACID[4]); p.px(2, 1, ACID[4]); },
  "parasite-venom"(p, C) { for (let i = 9; i >= 0; i--) { const u = i / 9, x = -7 * cos(u * 5), y = -7 + 14 * u; p.line(x - 4, y + 1, x + 4, y - 1, C[1]); ball(p, x, y, 2.8 - u, 2.6 - u, C, { bias: 0.1 }); } p.px(-8, -8, WHITE); p.px(-6, -8, WHITE); },
  "venom-transformation"(p, C) { man(p, 0, 5, C); for (const s of [-1, 1]) { p.poly([[s * 3, -6], [s * 4, -4], [s * 9, -9]], C[4]); p.poly([[s * 4, -2], [s * 4, 1], [s * 10, -2]], C[3]); } p.ellipse(0, 9, 8, 2, C[2]); },
  "toxin-detonation"(p, C) { for (const [x, y] of [[-5, -4], [5, -4], [0, -7], [0, -2]]) ball(p, x, y, 5, 4.4, ACID, { bias: 0.05 }); tube(p, [[0, 0], [0, 8]], (v) => 2.4 + 2 * v, ACID); p.rect(-4, -5, 3, 3, INK); p.rect(2, -5, 3, 3, INK); p.rect(-2, 0, 5, 1, INK); },
  "demonization"(p, C) { for (const s of [-1, 1]) shape(p, [[s * 2, 0], [s * 5, -8], [s * 10, -5], [s * 10, 4], [s * 7, 2], [s * 5, 6], [s * 3, 4]], (X, Y) => (Y < -3 ? C[3] : C[2]), C[0]); man(p, 0, 6, [INK, C[0], C[1], C[1], C[4]]); for (const s of [-1, 1]) p.line(s * 2, -5, s * 4, -9, BONE[4]); },
  "demon-power"(p, C) { for (const x of [-6, 0, 6]) lick(p, x, 7, x ? 12 : 16, C); shape(p, soft([[-3, 8], [-3, 2], [0, -3], [3, 2], [3, 8]], 1), INK, C[1]); },
  "demon-blood"(p, C) { drip(p, 0, 0, 1.25, C); p.poly([[-3, 1], [0, 3], [3, 1], [2, 5], [-2, 5]], C[0]); for (const s of [-1, 1]) p.line(s * 5, -3, s * 8, -8, BONE[4]); },
  "demon-form"(p, C) { for (const s of [-1, 1]) tube(p, soft([[s * 4, -4], [s * 9, -5], [s * 8, -10]], 1, false), (v) => 2.2 - 1.8 * v, BONE, { tone: 3 }); shape(p, soft([[-7, -5], [0, -7], [7, -5], [7, 2], [3, 9], [-3, 9], [-7, 2]], 1), (X) => (X < -2 ? C[3] : C[2]), C[0]); eyes(p, 0, -1, 1.2, C[4]); p.rect(-3, 4, 7, 3, INK); tooth(p, -2, 4, 1, 3); tooth(p, 2, 4, 1, 3); },
  "dimensional-summoning"(p, C) { gate(p, -3, 0, 6.4, 9.4, C); p.poly([[2, -3], [10, 0], [2, 3]], C[4]); },
  "contract-summoning"(p, C) { pane(p, -6, -7, 7, 7, CREAM); p.rect(-4, -5, 9, 10, CREAM[3]); p.ellipse(0.5, 2, 2.8, 2.2, C[1]); for (const [x, y] of [[-3, -1], [-1, -3], [2, -3], [4, -1]]) p.circle(x, y, 1.2, C[1]); for (const y of [-8, 8]) tube(p, [[-8, y], [8, y]], 1.6, C, { tone: 3 }); },
  "beast-tide"(p, C) { for (const [x, y, Q] of [[2, -1, [C[0], C[1], C[2], C[3], C[4]]], [-2, 9, C]]) beast(p, x - 1, y, 0.36, Q, 0.1); for (const y of [-7, -3, 4]) p.line(-10, y, -7, y, C[4]); },
  "spirit-tower"(p, C) { for (const [y, w, Q] of [[9, 6, FIRE], [3, 5, LEAF], [-3, 4, GOLD]]) { p.rect(-w + 1, y - 4, w * 2 - 2, 4, C[4]); p.rect(-1, y - 3, 2, 3, C[0]); p.poly([[-w - 2, y - 3], [-w + 1, y - 6], [w - 1, y - 6], [w + 2, y - 3]], Q[3]); } p.line(0, -9, 0, -11, GOLD[4]); },
  "valley-of-dragons"(p, C) { p.poly([[-10, 9], [-6, 1], [-3, 5], [0, 9]], C[1]); p.poly([[0, 9], [5, 2], [10, 9]], C[2]); drake(p, 1, -1, 0.32, C, 0.7); },
  "beast-tombs"(p, C) { shape(p, soft([[-10, 9], [-6, 3], [0, 1], [6, 3], [10, 9]], 1), WOOD[1], WOOD[0]); p.circle(0, 8, 2.6, C[3]); for (const s of [-1, 1]) tube(p, soft([[s * 3, -4], [s * 8, -5], [s * 8, -10]], 1, false), (v) => 1.8 - 1.4 * v, BONE, { tone: 3 }); skull(p, 0, -2, 0.58, BONE, 0, C[3]); },
  "void-claw"(p, C) { hand(p, -2, 6, 0.6, C, { grip: 0.35, arm: 3, a: 0.4, claw: 1 }); },
  "repulsion"(p, C) { chevs(p, C, true); ball(p, 0, 0, 3.6, 3.6, C, { bias: 0.4 }); },
  "space-compression"(p, C) { chevs(p, C, false); p.rect(-2, -2, 5, 5, C[4]); p.rect(-1, -1, 3, 3, C[2]); },
  "time-lag"(p, C) { for (const y of [-9, 7]) p.rect(-6, y, 12, 3, GOLD[3]); shape(p, [[-5, -6], [5, -6], [1, 0], [5, 7], [-5, 7], [-1, 0]], (X, Y) => (Y < -3 ? C[4] : Y < 0 ? GOLD[3] : Y > 3 ? GOLD[3] : C[4]), C[1]); },
  "spatial-scar"(p, C) { rip(p, C); for (const [x, y] of [[-8, -4], [7, 2], [8, -7], [-8, 7]]) p.rect(x, y, 2, 2, C[4]); },
  "gravity-well"(p, C) { for (const [y, r] of [[-3, 10], [1, 7], [4, 4]]) ringOn(p, y, r, C); p.beam(0, -10, 0, 4, 2, C[4]); p.tri(-4, 3, 4, 3, 0, 9, C[4]); },
  "spatial-blade"(p, C) { shape(p, [[-10, 7], [0, 1], [10, -8], [2, 4]], (X, Y) => (X * 0.8 + Y < 0 ? C[4] : C[3]), C[1]); p.line(-7, -2, 2, -8, C[2]); p.line(-1, 9, 8, 3, C[2]); },
  "instant-shift"(p, C) { man(p, 5, 5, C); for (let i = 0; i < 6; i++) p.rect(-9 + (i % 3) * 3, -5 + ((i * 5) % 11), 2, 2, C[2 + (i % 3)]); p.line(-8, 8, -1, 8, C[3]); },
  "giants-tread"(p, C) { shape(p, soft([[-6, -9], [1, -9], [2, -1], [8, 1], [9, 5], [-6, 5]], 1), (X, Y) => (X < -3 ? C[4] : X < 2 ? C[3] : C[2]), C[0]); p.beam(-9, 8, 10, 8, 2, C[4]); },
  "space-compass"(p, C) { p.arc(0, 0, 10, 2, 0, TAU, GOLD[3]); p.circle(0, 0, 8, C[0]); p.poly([[-2, 1], [5, -6], [2, 1]], FIRE[2]); p.poly([[-2, 1], [-5, 6], [2, 1]], STONE[4]); p.circle(0, 0, 1.4, GOLD[4]); for (let i = 0; i < 4; i++) p.px(cos(i * PI / 2) * 7, sin(i * PI / 2) * 7, C[4]); },
  "void-rampart"(p, C) { for (const [x, h] of [[-7, 13], [0, 17], [7, 14]]) { shape(p, [[x - 3, 8], [x - 3, 9 - h], [x - 1, 7 - h], [x + 3, 9 - h], [x + 3, 8]], INK, C[3]); p.px(x - 1, 2, C[4]); p.px(x + 1, -3, C[3]); p.px(x, 6, WHITE); } },
  "space-barrier"(p, C) { man(p, 0, 5, C); for (const s of [-1, 1]) { p.polyline([[s * 5, -8], [s * 10, -5], [s * 10, 5], [s * 5, 8], [s * 5, -8]], C[4]); p.line(s * 6, 2, s * 9, -3, C[3]); } },
  "space-prison"(p, C) { cube(p, 0, -1, 1.15, C); p.polyline([[0, -1], [0, 0]], C[0]); p.circle(-4, 2, 1.6, C[0]); p.circle(4, 2, 1.6, C[0]); },
  "mind-cannon"(p, C) { for (const [w, c] of [[5, C[2]], [3.4, C[3]], [1.6, C[4]]]) p.poly([[-4, -w * 0.6], [10, -w], [10, w], [-4, w * 0.6]], c); ball(p, -5, 0, 4.4, 4.4, C, { bias: 0.4 }); for (const x of [0, 4]) for (let i = 0; i < 9; i++) { const a = -PI / 2 + i * PI / 8; p.px(x + cos(a) * 2, sin(a) * 8, C[4]); } },
};
