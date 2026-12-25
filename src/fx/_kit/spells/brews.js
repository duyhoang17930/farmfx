// Who keeps the poisons: a toad that is one great sac of venom, a swamp witch, and the pot she stirs.
import { flat, limb, mass, orb, placer, sculpt } from "./sculpt.js";
import { ramp, sin, soft, TAU } from "./kit.js";

export const TOAD = ramp(["#1c1a2c", "#3a2c50", "#5c4a78", "#8a78a0", "#c4b8c8"]), HAG = ramp(["#1c2a20", "#3c5a34", "#6c8c48", "#a4b868", "#dce4a0"]);
export const WEEDS = ramp(["#140e20", "#261a3a", "#40285c", "#624484", "#9470b0"]), IRON = ramp(["#0c1014", "#1c242c", "#34424c", "#586c74", "#94a8a8"]);
const BELLY = ramp(["#4c4430", "#847848", "#c0b068", "#e8dc98", "#fff8d4"]), STRAW = ramp(["#2c2c34", "#54545c", "#88888c", "#b8b8b4", "#e8e4d8"]);
const hex = (c) => (typeof c === "string" ? ramp([c, c, c, c, c])[0] : c), one = (c) => { const q = hex(c); return [q, q, q, q, q]; }, both = [-1, 1];

/** An iron pot on three legs, standing on (x, y), 64 px wide at s = 1; its rim is at y - 40 s. L what is in it. */
export function cauldron(p, x, y, s, L, ph) {
  if (s < 0.1) return; const at = placer(x, y, s), M = at.all, T = [], ry = 9;
  for (const [m, d] of [[-19, -5], [19, 5], [0, 0]]) T.push(limb(M([[m, -8], [m + d, 1]]), (u) => (3.4 - u) * s, IRON, { tone: 1 }));
  T.push(mass(soft(M([[-25, -38], [-32, -24], [-26, -9], [-12, -3], [12, -3], [26, -9], [32, -24], [25, -38]]), 2), IRON, { tone: 2, w: 9 * s }));
  for (const e of both) T.push(limb(soft(M([[e * 30, -29], [e * 37, -27], [e * 37, -18], [e * 31, -17]]), 1, false), 1.6 * s, IRON, { tone: 3 }));
  // runes beaten into the iron, lit from inside
  const c = L[3 + (sin(ph * TAU) > 0 ? 1 : 0)]; for (const m of [-15, 0, 15]) T.push(flat(M([[m, -26], [m + 4.4, -18], [m, -10], [m - 4.4, -18]]), c), flat(M([[m, -21], [m + 1.8, -18], [m, -15], [m - 1.8, -18]]), IRON[1]));
  T.push(orb(...at(0, -39), 29 * s, ry * s, IRON, { tone: 3 }), orb(...at(0, -39.6), 25 * s, (ry - 2.4) * s, L, { tone: 2, tex: (t, X, Y) => { const u = X * 25, v = Y * 25, a = Math.atan2(v, u), d = Math.hypot(u, v); return sin(a * 2 + d * 0.3 - ph * TAU) > 0.55 ? 3 : d > 21 ? 1 : 2; } }));
  sculpt(p, T, IRON[0]);
}
