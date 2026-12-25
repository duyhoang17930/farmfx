// Who keeps the poisons: a toad that is one great sac of venom, a swamp witch, and the pot she stirs.
import { flat, limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { cos, floor, lerp, max, noise2, ramp, sin, soft, TAU } from "./kit.js";

export const TOAD = ramp(["#1c1a2c", "#3a2c50", "#5c4a78", "#8a78a0", "#c4b8c8"]), HAG = ramp(["#1c2a20", "#3c5a34", "#6c8c48", "#a4b868", "#dce4a0"]);
export const WEEDS = ramp(["#140e20", "#261a3a", "#40285c", "#624484", "#9470b0"]), IRON = ramp(["#0c1014", "#1c242c", "#34424c", "#586c74", "#94a8a8"]);
const BELLY = ramp(["#4c4430", "#847848", "#c0b068", "#e8dc98", "#fff8d4"]), STRAW = ramp(["#2c2c34", "#54545c", "#88888c", "#b8b8b4", "#e8e4d8"]);
const hex = (c) => (typeof c === "string" ? ramp([c, c, c, c, c])[0] : c), one = (c) => { const q = hex(c); return [q, q, q, q, q]; }, both = [-1, 1];

/** A toad from the front, sitting at (x, y), 62 px wide at s = 1. puff 0..1 blows the throat up into a lit sac; jaw opens
 *  the mouth; G the venom in the warts and the sac, C the hide. */
export function toad(p, x, y, s, { puff = 0, ph = 0, jaw = 0, C = TOAD, G, eye = "#ffd23c", shut = 0 } = {}) {
  if (s < 0.1) return; const b = 0.5 + 0.5 * sin(ph * TAU), sw = 1 + 0.03 * b + 0.12 * puff, at = placer(x, y, s), M = at.all, T = [];
  const spot = (t, X, Y) => (noise2(X / (4 * s), Y / (4 * s), 9) > 0.66 ? max(0, t - 1) : t);
  // haunches first, folded high beside the body
  for (const e of both) { T.push(mass(soft(M([[e * 12, -4], [e * 16, -20], [e * 25 * sw, -24], [e * 32 * sw, -13], [e * 29 * sw, -1], [e * 18, 1]]), 1), C, { tone: e < 0 ? 2 : 1, w: 6 * s, tex: spot })); for (const k of [0, 1, 2]) T.push(limb(M([[e * 23, -1], [e * (28 + 4 * k), 1 + 1.6 * (2 - k)]]), (u) => (2 - 0.5 * u) * s, C, { tone: 2, edge: 0 })); }
  T.push(mass(soft(M([[-17 * sw, 0], [-22 * sw, -14], [-19 * sw, -30], [-11, -38 - 2 * b], [11, -38 - 2 * b], [19 * sw, -30], [22 * sw, -14], [17 * sw, 0]]), 2), C, { tone: 2, w: 8 * s, tex: spot }));
  T.push(mass(soft(M([[-12, 0], [-15, -12], [-12, -22], [12, -22], [15, -12], [12, 0]]), 2), BELLY, { tone: 2, w: 5 * s, tex: (t, X, Y) => (floor((y - Y) / (3.4 * s)) % 2 ? t : max(0, t - 1)) }));
  // the throat: a skin that thins as it fills, until what is inside shows
  const r = lerp(9, 24, puff), R = puff > 0.15 ? G : BELLY; T.push(orb(...at(0, -15 + 2 * puff), r * 1.12 * s, r * 0.82 * s, R, { tone: 2, tex: (t, a, b) => (puff > 0.15 && Math.abs(sin(Math.atan2(b, a) * 3.5 + Math.hypot(a, b) * 5)) < 0.13 ? 1 : t) }));
  // the head: a wide flat wedge, all mouth
  T.push(mass(soft(M([[-20, -25], [-21, -31], [-14, -40], [0, -43], [14, -40], [21, -31], [20, -25], [10, -22 + jaw * 2], [-10, -22 + jaw * 2]]), 2), C, { tone: 3, w: 6 * s, tex: spot }));
  T.push(flat(soft(M([[-20, -29], [-10, -26.5], [0, -28], [10, -26.5], [20, -29], [11, -24 + 9 * jaw], [0, -23.4 + 11 * jaw], [-11, -24 + 9 * jaw]]), 1), jaw > 0.2 ? hex("#5c1838") : C[0]));
  for (const e of both) T.push(orb(...at(e * 2.4, -35), 0.8 * s, 0.7 * s, one(C[0]), { edge: 0 }));
  for (const e of both) { const E = at(e * 12.5, -42); T.push(orb(...E, 6.4 * s, 6 * s, C, { tone: 3 })); if (shut < 0.6) T.push(orb(E[0] + e * 0.4 * s, E[1] - 0.4 * s, 4.6 * s, 4.2 * s, one(eye), { edge: 0 }), orb(E[0] + e * 0.4 * s, E[1] - 0.2 * s, 3.4 * s, 1.1 * s, one(C[0]), { edge: 0 }), orb(E[0] - 1.6 * s, E[1] - 2.2 * s, 0.9 * s, 0.8 * s, one("#ffffff"), { edge: 0 })); T.push(limb(soft(M([[e * 6.8, -44 + shut * 2], [e * 12, -47.4 + shut * 5], [e * 18.4, -44 + shut * 2]]), 1, false), 1.3 * s, C, { tone: 1, edge: 0 })); }
  for (const [m, n, q] of [[-17, -33, 2], [17, -34, 2], [-4, -40, 1.8], [5, -39, 1.5], [-26, -16, 2.6], [26, -15, 2.6], [-22, -8, 1.8], [23, -7, 1.9]]) T.push(orb(...at(m * (Math.abs(m) > 20 ? sw : 1), n), q * s, q * s, G, { tone: 3 }));
  for (const e of both) { T.push(limb(soft(M([[e * 15, -18], [e * 21, -9], [e * 14, 0]]), 1, false), (u) => (4.4 - 1.4 * u) * s, C, { tone: 3 })); for (const k of [-1, 0, 1]) T.push(limb(M([[e * 14, 0], [e * 14 + k * 5, 3.4]]), (u) => (1.8 - 0.3 * u) * s, C, { tone: 3, edge: 0 })); }
  sculpt(p, T, C[0]);
}

/** A swamp witch to the waist, chin at (x, y), 80 px from hat tip to belt at s = 1. grip: where her two hands are. */
export function hag(p, x, y, s, { grip = [[-14, 26], [10, 30]], ph = 0, eye = "#fbffc0", grin = 0.5, C = WEEDS, F = HAG, G } = {}) {
  if (s < 0.1) return; const at = placer(x, y, s), M = at.all, T = [], w = (o) => 1.6 * sin(ph * TAU + o);
  for (const e of both) for (let i = 0; i < 4; i++) T.push(limb(soft(M([[e * (6 + i), -14], [e * (12 + 2.4 * i) + w(i), -2], [e * (9 + 3.6 * i) + w(i + 1), 12 + 3 * i], [e * (13 + 4 * i) + w(i + 2), 24 - 2 * i]]), 1, false), (u) => (2.8 * (1 - u) + 0.5) * s, STRAW, { tone: 1 + i % 2 }));
  T.push(mass(soft(M([[-8, 1], [-19, 7], [-23, 22], [-20, 44], [20, 44], [23, 22], [19, 7], [8, 1]]), 1), C, { tone: 2, w: 6 * s, tex: (t, X) => (sin((X - x) / (2.6 * s)) > 0.75 ? max(0, t - 1) : t) }));
  T.push(limb(M([[0, -2], [0, 8]]), 3.4 * s, F, { tone: 1 }), limb(soft(M([[-11, 5], [-5, 10], [0, 12], [5, 10], [11, 5]]), 1, false), 1.5 * s, G ?? F, { tone: 3 }), orb(...at(0, 14), 2.6 * s, 3 * s, G ?? F, { tone: 3 }));
  // the face: long chin, hooked nose, a grin with gaps
  T.push(mass(soft(M([[-9, -18], [-10.6, -9], [-6.6, -2], [-2, 4], [2.4, 4], [6.6, -2], [10.6, -9], [9, -18]]), 1), F, { tone: 3, w: 4 * s }));
  for (const e of both) { T.push(orb(...at(e * 5, -11), 2.9 * s, 2.3 * s, one(F[0]), { edge: 0 }), orb(...at(e * 4.8, -10.8), 1.7 * s, 1.5 * s, one(eye), { edge: 0 }), limb(M([[e * 1.8, -12.2], [e * 8.6, -15.4]]), 1 * s, one(F[0]), { edge: 0 }), limb(soft(M([[e * 9, -7], [e * 6.6, -5], [e * 6.4, -1.6]]), 1, false), 0.6 * s, one(F[1]), { edge: 0 })); }
  T.push(flat(soft(M([[-6, -3.6], [0, -1.8], [6, -3.6], [3.6, -1.4 + 2.4 * grin], [0, -0.6 + 3 * grin], [-3.6, -1.4 + 2.4 * grin]]), 1), hex("#2c1020")), ...[-2.8, 1.2, 3.4].map((m) => orb(...at(m, -1.9), 0.8 * s, 0.9 * s, one("#f4ecc0"), { edge: 0 })));
  T.push(mass(soft(M([[-1.6, -12], [-2.6, -6.4], [-0.6, -3.4], [1.2, -1.6], [2.4, -5.4], [1.6, -12]]), 1), F, { tone: 3, w: 2 * s }), orb(...at(2.4, -6.4), 0.9 * s, 0.9 * s, F, { tone: 1 }));
  // the hat: a wide sagging brim and a cone that has been sat on
  T.push(mass(soft(M([[-9.6, -16], [-8, -27], [-5, -38 + w(0) * 0.3], [2, -47], [12 + w(0), -50], [19 + w(1), -45 + w(0)], [10, -43], [7, -34], [9.6, -16]]), 1), C, { tone: 2, w: 5 * s, tex: (t, X, Y) => (floor((Y - y) / (6 * s) + (X - x) / (22 * s)) % 3 === 0 ? max(0, t - 1) : t) }), limb(soft(M([[-9.4, -19], [0, -16.6], [9.4, -19]]), 1, false), 2 * s, G ?? F, { tone: 2 }));
  T.push(mass(soft(M([[-27, -12 + w(2) * 0.5], [-17, -18], [0, -20], [17, -18], [27, -12 + w(3) * 0.5], [15, -13.4], [0, -12.6], [-15, -13.4]]), 1), C, { tone: 3, w: 3 * s }));
  for (const [i, e] of both.entries()) { const [m, n] = grip[i], h = at(m, n); T.push(limb(soft(M([[e * 16, 9], [e * 25, 20], [m, n]]), 1, false), (u) => (5 + 1.4 * u) * s, C, { tone: 3 }), orb(...h, 3.4 * s, 3 * s, F, { tone: 3 })); for (const k of [-0.7, 0, 0.7]) T.push(limb(M([[m, n], [m - e * 4 * cos(k), n + 4.4 * sin(k) + 1.4]]), (u) => (1.4 - 0.7 * u) * s, F, { tone: 3, edge: 0 })); }
  sculpt(p, T, C[0]); for (const e of both) p.glow(...at(e * 4.8, -10.8), 5 * s, hex(eye), 0.45);
}

/** An iron pot on three legs, standing on (x, y), 64 px wide at s = 1; its rim is at y - 40 s. L what is in it. */
export function cauldron(p, x, y, s, L, ph) {
  if (s < 0.1) return; const at = placer(x, y, s), M = at.all, T = [], ry = 9;
  for (const [m, d] of [[-19, -5], [19, 5], [0, 0]]) T.push(limb(M([[m, -8], [m + d, 1]]), (u) => (3.4 - u) * s, IRON, { tone: 1 }));
  T.push(mass(soft(M([[-25, -38], [-32, -24], [-26, -9], [-12, -3], [12, -3], [26, -9], [32, -24], [25, -38]]), 2), IRON, { tone: 2, w: 9 * s }));
  for (const e of both) T.push(limb(soft(M([[e * 30, -29], [e * 37, -27], [e * 37, -18], [e * 31, -17]]), 1, false), 1.6 * s, IRON, { tone: 3 }));
  // a face beaten into the iron, lit from inside
  const c = L[3 + (sin(ph * TAU) > 0 ? 1 : 0)]; for (const e of both) T.push(flat(M([[e * 5, -21], [e * 14, -26], [e * 13, -19], [e * 8, -17.6]]), c)); T.push(flat(soft(M([[-13, -14], [-5, -12], [5, -12], [13, -14], [7, -7.6], [0, -6.4], [-7, -7.6]]), 1), c)); for (const m of [-6, 0, 6]) T.push(limb(M([[m, -13.4], [m * 0.9, -7]]), 0.9 * s, IRON, { tone: 1, edge: 0 }));
  T.push(orb(...at(0, -39), 29 * s, ry * s, IRON, { tone: 3 }), orb(...at(0, -39.6), 25 * s, (ry - 2.4) * s, L, { tone: 2, tex: (t, X, Y) => { const u = X * 25, v = Y * 25, a = Math.atan2(v, u), d = Math.hypot(u, v); return sin(a * 2 + d * 0.3 - ph * TAU) > 0.55 ? 3 : d > 21 ? 1 : 2; } }));
  sculpt(p, T, IRON[0]);
}
