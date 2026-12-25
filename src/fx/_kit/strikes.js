// Blows with a weapon. The weapon itself is drawn, larger than life, and swings through its own light: it winds up in a
// few frames, lands early (a basic attack must not feel late), and the ground or the target answers. Same entry format
// as skill-art.js; the origin is the feet of whoever strikes, aimed things go right.
import { gas, floor } from "./spells/kit.js";
import { helix, stream, plasmaBall } from "./spells/forces.js";
import { rubble } from "./blasts.js";
import { effectOf } from "./skill-art.js";
import { axe, bow, BRONZE, maw, shaftOf, spear, star4, STEEL, sword } from "./spells/arms.js";
import { BONE } from "./spells/creatures.js";
import { fragments } from "./spells/cosmos.js";
import { hand } from "./spells/figures.js";
import { greatShield } from "./spells/holy.js";
import { lion } from "./spells/minds.js";
import { sculpt } from "./spells/sculpt.js";
import { abs, chips, cos, cracks, CREAM, cut, dust, EARTH, ease, flames, floorRing, gather, ghost, glint, hitStar, hold, hoop, INK, K, lerp, max, min, motes, PI, pulse, ramp, rand, round, seg, sin, slash, sparks, stain, TAU, WHITE } from "./spells/kit.js";

const HOT = ["#653940", "#c0563c", "#f89048", "#ffd078", "#fffbe0"], AIR = ["#2c5f7c", "#4ca4c8", "#94dce8", "#e0fbff", "#ffffff"], ROSE = ["#5e1238", "#a01f4e", "#e8447c", "#ff9cb4", "#fff0f4"], GOLDEN = ["#6a3a18", "#b8701a", "#f0b42e", "#ffe27a", "#fffbe0"], WRATH = ["#4a0a1c", "#a3142a", "#ec3c2c", "#ff9a3a", "#fff09a"];
const draw = (p, parts, ink = STEEL[0]) => sculpt(p, parts, ink);
/** A smooth ribbon of light along an ellipse, from angle a0 to a1: w(q) is its width, q running 0..1; it lies inside the rim. */
export const ribbon = (p, x, y, rx, ry, a0, a1, w, tones, keep = () => true) => {
  const N = max(4, Math.ceil(abs(a1 - a0) * 12)), at = (q, m) => { const a = lerp(a0, a1, q), d = w(q) * m; return [x + cos(a) * (rx - d), y + sin(a) * (ry - d * ry / rx)]; };
  tones.forEach((c, j) => { const m = [1, 0.6, 0.26][j]; for (let i = 0; i < N; i++) { const q = i / N, r = (i + 1.15) / N; if (keep(lerp(a0, a1, q + 0.5 / N))) p.poly([at(q, 0), at(min(1, r), 0), at(min(1, r), m), at(q, m)], c); } });
};
/** The ground torn along a line to the right of (x, y). */
const furrow = (p, x, y, l, k, seed) => { for (let i = 0; i < 9; i++) { const u = i / 8; if (u > k * 1.05) continue; const h = (17 + 13 * sin(PI * u)) * (0.7 + 0.5 * rand(i, 1, seed)) * min(1, (k * 1.05 - u) * 6); for (const e of [-1, 1]) { const X = x + l * u, Y = y + e * (3 + 4 * sin(PI * u)); p.poly([[X - 5, Y + 2], [X + e * 2 - 4, Y - h * 0.7], [X + 3, Y - h], [X + 7, Y + 2]], EARTH[0]); p.poly([[X - 4, Y + 1], [X + e * 2 - 3, Y - h * 0.7 + 1], [X + 2, Y - h + 2], [X + 2, Y + 1]], EARTH[e < 0 ? 3 : 4]); p.poly([[X + 2, Y + 1], [X + 2, Y - h + 2], [X + 6, Y + 1]], EARTH[1]); } } };
const cleaver = (desc, pal, make, size) => ({ el: "blade", pal, d: 1.5, size, origin: [110, 152], hit: 0.3, desc,
  paint(p, t, C, o) {
    const up = ease.outBack(seg(t, 0, 0.13)), u = ease.inQuart(seg(t, 0.16, 0.3)), gone = ease.inQuad(seg(t, 0.62, 0.8)), h = seg(t, 0.3, 1), X = 86, Y = -30, end = seg(h, 0.62, 0.98), a = lerp(lerp(-0.2, -1.05, up), 1.86, u);
    if (h > 0) { stain(p, X, 2, 46 * (1 - end), INK, 0.45); cracks(p, X, 2, 66 * ease.outCubic(seg(h, 0, 0.12)) * (1 - end), 10, EARTH[0], o.seed); furrow(p, 46, 4, 128, ease.outCubic(seg(h, 0, 0.22)) * (1 - end), 3); floorRing(p, X, 2, 12 + 66 * ease.outCubic(seg(h, 0, 0.45)), C, 1 - seg(h, 0.05, 0.5), K); dust(p, X, 2, seg(h, 0.02, 0.8), 74, CREAM, 14, 6); }
    if (t < 0.18) { p.glow(8, -84, 40, C[3], 0.5 * up); gather(p, 6, -88, seg(t, 0.01, 0.17), 14, 44, C); }
    slash(p, 0, Y, 92, 34, -1.05 - PI / 2, 1.8 - PI / 2, u, ease.inQuad(seg(t, 0.32, 0.54)), C, 0.92);
    const s = 1.3 * min(1, up) * (1 - gone), q = h > 0 && h < 0.16 ? pulse(t, 34) * 1.6 : 0; if (s > 0.1) { const R = 14; draw(p, make(sin(a) * R + q, Y - cos(a) * R, s, a)); if (t < 0.18) glint(p, sin(a) * 88, Y - cos(a) * 88, 5 * up, C[3], C[4]); }
    if (h > 0) { rubble(p, seg(h, 0, 0.75), 16, 74, 52, 4, EARTH, o.seed, end, X, 0); hitStar(p, X, -6, 66, seg(h, 0, 0.2) || 0.02, C, 11); sparks(p, X, -6, seg(h, 0, 0.42), 24, 82, C, o.seed); }
  } });

export const STRIKES = {
  "sword-slash": { el: "blade", pal: AIR, d: 0.8, size: [220, 176], origin: [86, 128], hit: 0.14, tags: ["melee", "slash", "sword", "directional"], desc: "One clean cut: a broad sword comes over from behind and leaves a crescent of cold light hanging in the air.",
    paint(p, t, C, o) {
      const u = ease.outCubic(seg(t, 0.02, 0.24)), b = ease.inQuad(seg(t, 0.2, 0.62)), g = 1 - ease.inQuad(seg(t, 0.34, 0.56)), a = lerp(-1.1, 2.2, u); stain(p, 20, 2, 34 * g, INK, 0.3);
      slash(p, 0, -34, 84, 30, -1.1 - PI / 2, 2.2 - PI / 2, u, b, C, 0.86); slash(p, 0, -34, 56, 10, -0.9 - PI / 2, 2 - PI / 2, u, min(1, b * 1.4), C, 0.86); if (g > 0.08) draw(p, sword(sin(a) * 13, -34 - cos(a) * 11, 1.02 * g, a));
      hitStar(p, 72, -34, 40, seg(t, 0.12, 0.3), C, 9); sparks(p, 70, -30, seg(t, 0.12, 0.6), 16, 56, C, o.seed); for (let i = 0; i < 9; i++) { const v = seg(t, 0.16 + i * 0.03, 0.55 + i * 0.045), q = lerp(-1, 2.1, i / 8) - PI / 2; if (v > 0 && v < 1) glint(p, cos(q) * (82 + 16 * v), -34 + sin(q) * (72 + 14 * v), 4 * (1 - v), C[3], C[4]); } dust(p, 30, 2, seg(t, 0.12, 0.7), 34, CREAM, 6, 4);
    } },
  "sword-double-slash": { el: "blade", pal: ROSE, d: 1, size: [224, 184], origin: [76, 132], hit: 0.1, second: 0.3, tags: ["melee", "slash", "combo", "sword", "cross", "directional"], desc: "Down and across, then back up: two blades of red light cross on the target and the cross bursts.",
    paint(p, t, C, o) {
      const u = ease.outCubic(seg(t, 0.01, 0.18)), v = ease.outCubic(seg(t, 0.22, 0.4)), g = 1 - ease.inQuad(seg(t, 0.5, 0.66)); stain(p, 24, 2, 38 * g, INK, 0.3);
      slash(p, 2, -40, 84, 26, -0.9 - PI / 2, 2.1 - PI / 2, u, ease.inQuad(seg(t, 0.22, 0.6)), C, 0.8);
      // the second one rises from below: the same crescent in a mirror laid on the floor
      if (v > 0) { const e = ease.inQuad(seg(t, 0.44, 0.8)); if (v > e) ribbon(p, 2, -36, 92, 62, lerp(4.04, 0.95, e) - PI / 2, lerp(4.04, 0.95, v) - PI / 2, (q) => 25 * sin(PI * min(1, q * 0.86 + 0.02)) * (1 - e * 0.6), [C[2], C[3], C[4]]); }
      const a = t < 0.24 ? lerp(lerp(-0.9, 2.1, u), 4.04, ease.inOutQuad(seg(t, 0.17, 0.23))) : lerp(4.04, 0.95, v); if (g > 0.08) draw(p, sword(2 + sin(a) * 13, -38 - cos(a) * 11, 1.02 * g, a, STEEL, BRONZE), STEEL[0]);
      hitStar(p, 74, -36, 34, seg(t, 0.08, 0.22), C, 8); sparks(p, 74, -36, seg(t, 0.08, 0.4), 12, 44, C, o.seed); const h = seg(t, 0.3, 1); cut(p, 76, -38, 0.7, 118, 8, seg(h, 0, 0.6), C); cut(p, 76, -38, -0.7, 118, 8, seg(h, 0.03, 0.64), C); hitStar(p, 76, -38, 62, seg(h, 0, 0.26), C, 10); sparks(p, 76, -38, seg(h, 0, 0.7), 22, 74, C, o.seed + 3); floorRing(p, 76, 2, 48 * ease.outCubic(seg(h, 0, 0.5)), C, 1 - seg(h, 0.04, 0.5), K);
    } },
  "sword-spin": { el: "blade", pal: AIR, d: 1, size: [260, 168], origin: [129, 108], hit: 0.2, tags: ["melee", "slash", "spin", "sword", "aoe"], desc: "A full turn with the blade held out: a ring of light runs round the body, the grass lies flat, and leaves spin after it.",
    half(p, t, C, front) {
      const R = 84, Y = -26, head = 4.6 * PI * ease.outQuad(seg(t, 0.02, 0.6)) + PI * 0.8, k = ease.outBack(seg(t, 0, 0.12)) * (1 - ease.inQuad(seg(t, 0.56, 0.82))); if (k < 0.05) return;
      const len = min(4.9, head - PI * 0.8); if (len > 0.05) ribbon(p, 0, Y, (R + 8) * k, (R + 8) * K * k, head - len, head, (q) => 25 * k * q ** 1.3, front ? [C[2], C[3], C[4]] : [C[1], C[2], C[3]], (a) => sin(a) >= 0 === front);
      const z = sin(head); if (z >= 0 === front) draw(p, sword(cos(head) * 17, Y + z * 8, 1.05 * k * (0.62 + 0.38 * abs(cos(head)) + 0.12 * z), Math.atan2(z * K, cos(head)) + PI / 2));
    },
    back(p, t, C) { stain(p, 0, 0, 60 * hold(t, 0, 0.1, 0.6, 0.85), INK, 0.3); for (const a of [0.1, 0.3]) floorRing(p, 0, 0, 30 + 88 * ease.outCubic(seg(t, a, a + 0.42)), C, seg(t, a, a + 0.02) * (1 - seg(t, a + 0.05, a + 0.42)), K); this.half(p, t, C, false); },
    paint(p, t, C, o) { this.half(p, t, C, true); dust(p, 0, 0, seg(t, 0.1, 0.8), 98, CREAM, 14, 5); for (let i = 0; i < 16; i++) { const v = seg(t, 0.08 + 0.02 * i, 0.6 + 0.024 * i); if (v <= 0 || v >= 1) continue; const a = i * 2.4 + v * 6, r = 60 + 50 * v, x = cos(a) * r, y = -20 - 30 * v + sin(a) * r * K, w = 5 * (1 - v * 0.6), b = v * 14 + i; p.poly([[x - w * cos(b), y - w * sin(b)], [x + 2 * sin(b), y - 2], [x + w * cos(b), y + w * sin(b)], [x, y + 2]], ["#5da53f", "#a5d84f", "#357039"].map((c) => ramp([c, c, c, c, c])[0])[i % 3]); } for (const [x, a] of [[92, 0.18], [-92, 0.34], [70, 0.46]]) { hitStar(p, x, -22, 34, seg(t, a, a + 0.14), C, 8); sparks(p, x, -22, seg(t, a, a + 0.36), 9, 36, C, o.seed + x); } } },
  "spear-thrust": { el: "blade", pal: GOLDEN, d: 0.9, size: [324, 128], origin: [79, 92], hit: 0.14, tags: ["melee", "thrust", "stab", "spear", "pierce", "directional"], desc: "The spear is drawn back and driven home: air bores out ahead of the point in a turning cone and goes through.",
    paint(p, t, C, o) {
      const b = ease.outQuad(seg(t, 0, 0.07)), u = ease.outQuart(seg(t, 0.07, 0.18)), r = ease.inOutQuad(seg(t, 0.36, 0.64)), g = 1 - ease.inQuad(seg(t, 0.56, 0.74)), x = lerp(10 - 26 * b, 92, u) - 60 * r, Y = -32, tip = x + 84, k = u * (1 - ease.inQuad(seg(t, 0.24, 0.52))); stain(p, x + 10, 2, 50 * g, INK, 0.3);
      if (k > 0.05) { for (const [w, c] of [[17, C[1]], [12, C[2]], [7, C[3]], [3, C[4]]]) p.poly([[tip - 150 * k, Y], [tip - 52, Y - w * k], [tip - 16, Y - w * 0.8 * k], [tip + 26 * k, Y], [tip - 16, Y + w * 0.8 * k], [tip - 52, Y + w * k]], c); for (const f of [false]) for (let i = 0; i < 4; i++) { const v = seg(t, 0.09 + i * 0.035, 0.34 + i * 0.05); if (v > 0 && v < 1) hoop(p, tip - 26 - i * 28 - 10 * v, Y, 6 + 7 * v, (13 + 24 * v), 5 * (1 - v), C, f); } }
      if (g > 0.08) draw(p, spear(x, Y, 1.12 * g, PI / 2, STEEL, 0.4 + u - r)); if (k > 0.05) for (let i = 0; i < 4; i++) { const v = seg(t, 0.09 + i * 0.035, 0.34 + i * 0.05); if (v > 0 && v < 1) hoop(p, tip - 26 - i * 28 - 10 * v, Y, 6 + 7 * v, (13 + 24 * v), 5 * (1 - v), C, true); }
      for (let i = 0; i < 8; i++) { const v = seg(t, 0.08 + i * 0.014, 0.26 + i * 0.02), y = Y - 26 + i * 7.4; if (v > 0 && v < 1) p.line(lerp(0, 170, v), y, lerp(0, 170, v) + 34 * (1 - v), y, C[i % 2 ? 3 : 4]); } hitStar(p, 176, Y, 58, seg(t, 0.14, 0.32), C, 11); sparks(p, 176, Y, seg(t, 0.14, 0.7), 22, 66, C, o.seed); dust(p, 0, 2, seg(t, 0.06, 0.6), 28, CREAM, 7, 4.6);
    } },
  "bow-shot": { el: "blade", pal: AIR, d: 1.9, size: [384, 152], origin: [60, 108], hit: 0.42, tags: ["move", "bow", "arrow", "projectile", "ranged"], desc: "A war bow is drawn until it creaks, light runs up the string, and the arrow goes with the air screwing shut behind it.",
    paint(p, t, C, o) {
      const g = ease.outBack(seg(t, 0, 0.08)) * (1 - ease.inQuad(seg(t, 0.62, 0.76))), pull = t < 0.36 ? ease.inOutQuad(seg(t, 0.07, 0.3)) : 0, tw = t > 0.36 ? sin((t - 0.36) * 190) * 0.16 * (1 - seg(t, 0.36, 0.52)) : 0, Y = -36, bx = 22 + 4 * (t > 0.36 ? 1 - seg(t, 0.36, 0.5) : 0), u = seg(t, 0.36, 0.42), X = 262, h = seg(t, 0.42, 1); stain(p, 10, 2, 30 * g, INK, 0.3);
      if (g > 0.05) { const b = bow(bx, Y, 1.05 * g, PI / 2, max(-0.3, pull + tw)); draw(p, b.parts); if (t < 0.36 && t > 0.05) { const [nx, ny] = b.nock; draw(p, shaftOf(nx + 60, ny, 1.15, PI / 2)); p.glow(nx + 60, ny, 26 * pull, C[3], 0.8); gather(p, nx + 60, ny, min(0.98, seg(t, 0.08, 0.34)), 12, 34, C); if (pull > 0.9) glint(p, nx + 60, ny, 4 + 2 * pulse(t, 20), C[3], C[4]); } }
      if (t >= 0.36 && t < 0.42) { const x = lerp(60, X, u); for (const [w, c] of [[7, C[1]], [4.4, C[2]], [2, C[4]]]) p.poly([[max(40, x - 190 * min(1, u * 3)), Y], [x - 26, Y - w], [x, Y], [x - 26, Y + w]], c); draw(p, shaftOf(x + 8, Y, 1.15, PI / 2)); stain(p, x - 20, 2, 18, INK, 0.3); }
      for (let i = 0; i < 6; i++) { const v = seg(t, 0.365 + i * 0.009, 0.56 + i * 0.022), x = 70 + i * 32; for (const f of [false, true]) if (v > 0 && v < 1) hoop(p, x, Y, 3 + 5 * v, 5 + 17 * v, 3.6 * (1 - v), C, f); }
      if (h > 0) { const e = 1 - ease.inQuad(seg(h, 0.55, 0.9)), w = sin(h * 90) * 0.07 * (1 - seg(h, 0, 0.3)); if (e > 0.1) draw(p, shaftOf(X + 6, Y + 2, 1.15 * e, PI / 2 + w)); hitStar(p, X + 4, Y, 56, seg(h, 0, 0.2) || 0.01, C, 10); sparks(p, X, Y, seg(h, 0, 0.5), 18, 56, C, o.seed); p.ring(X + 4, Y, 8 + 34 * ease.outCubic(seg(h, 0, 0.36)), 3 * (1 - seg(h, 0, 0.36)), C[4]); }
    } },
  "arrow-rain": { el: "blade", d: 2.2, size: [288, 428], origin: [128, 364], hit: 0.2, desc: "A volley darkens the air and comes down over a circle of ground; last of all falls one arrow as thick as a mast.",
    paint(p, t, C, o) {
      const k = hold(t, 0, 0.08, 0.7, 0.86); stain(p, 0, 0, 88 * k, INK, 0.3); if (k > 0.05) { floorRing(p, 0, 0, 88 * k, C, 0.5, K); floorRing(p, 0, 0, 20 + 66 * ((t * 4) % 1), C, (1 - ((t * 4) % 1)) * k * 0.8, K); }
      const A = Array.from({ length: 30 }, (_, i) => { const q = i * 2.4, r = 80 * Math.sqrt((i + 0.5) / 30); return [cos(q) * r, sin(q) * r * K, 0.02 + rand(i, 1, o.seed) * 0.44, i]; }).sort((a, b) => a[1] - b[1]), H = PI + 0.34, big = seg(t, 0.56, 0.66), h = seg(t, 0.66, 1), main = () => { if (big <= 0) return; const z = 210 * (1 - ease.inQuad(big)), e = 1 - ease.inQuad(seg(h, 0.62, 0.92)); if (e < 0.08) return; stain(p, 0, 0, 30 * big, INK, 0.4); if (big < 1) for (const m of [-12, 0, 12]) p.line(m + z * 0.35, -z - 150, m + z * 0.35, -z - 70, C[4]); draw(p, shaftOf(z * 0.35, 6 - z, 2.9 * e, PI + 0.1 + sin(h * 70) * 0.05 * (1 - seg(h, 0, 0.35)) * (h > 0 ? 1 : 0))); };
      let done = false; for (const [x, y, a, i] of A) {
        if (y > 0 && !done) { done = true; main(); } const u = seg(t, a, a + 0.1), v = seg(t, a + 0.1, a + 0.28), end = seg(t, 0.8 + (i % 6) * 0.02, 0.88 + (i % 6) * 0.02); if (u <= 0 || end >= 1) continue;
        if (u < 1) { const z = 170 * (1 - u); draw(p, shaftOf(x + z * 0.36, y - z, 0.82, H)); p.line(x + z * 0.36 + 17, y - z - 48, x + z * 0.36 + 29, y - z - 82, C[3]); stain(p, x, y, 5, INK, 0.3); }
        else { draw(p, shaftOf(x, y + 5, 0.82 * (1 - end), H + (v < 1 ? sin(v * 30) * 0.1 * (1 - v) : 0))); p.ellipse(x, y + 2, 4, 1.6, EARTH[1]); if (v < 1) { floorRing(p, x, y, 15 * v, CREAM, 1 - v, K); chips(p, x, y, v, 4, 16, EARTH, i, 18, 2.4); } }
      }
      if (h > 0) { cracks(p, 0, 2, 76 * ease.outCubic(seg(h, 0, 0.14)) * (1 - seg(h, 0.6, 0.94)), 11, EARTH[0], 3); floorRing(p, 0, 2, 14 + 104 * ease.outCubic(seg(h, 0, 0.42)), C, 1 - seg(h, 0.04, 0.44), K); dust(p, 0, 2, seg(h, 0.02, 0.8), 100, CREAM, 16, 7); rubble(p, seg(h, 0, 0.7), 14, 76, 50, 4, EARTH, 5, seg(h, 0.66, 0.96)); hitStar(p, 0, -6, 78, seg(h, 0, 0.2), C, 12); }
    } },
  "axe-cleave": cleaver("An axe the size of a door is heaved overhead and comes down in a hot arc; the ground opens in a furrow ahead of it.", HOT, (x, y, s, a) => axe(x, y, s * 1.02, a), [296, 220]),
  "heavy-slash": cleaver("A greatsword is lifted, held for a breath, and let fall with all its weight; earth stands up on both sides of the cut.", ["#33405e", "#5f7fa8", "#9cc4dc", "#d9f0f4", "#ffffff"], (x, y, s, a) => sword(x, y, s * 1.12, a, STEEL, BRONZE), [296, 220]),
  "blade-flurry": { el: "blade", pal: AIR, d: 1.6, size: [400, 320], origin: [203, 206], hit: 0.1, desc: "Ten swords come out of the air on every side and go through the target one after another; then all of them at once.",
    paint(p, t, C, o) {
      const Y = -42, N = 10, fin = seg(t, 0.62, 0.7), h = seg(t, 0.68, 1); stain(p, 0, 2, 48 * hold(t, 0, 0.12, 0.8, 0.95), INK, 0.4);
      for (let i = 0; i < N; i++) {
        const a = i * TAU * 0.382 + 0.3, s = 0.04 + i * 0.044, k = ease.outBack(seg(t, s - 0.04, s)), u = ease.inQuad(seg(t, s, s + 0.06)), dir = [cos(a), sin(a) * 0.8];
        if (k > 0 && u < 1) { const d = lerp(112, -104, u); draw(p, sword(dir[0] * (d + 70), Y + dir[1] * (d + 70), 0.86 * min(1, k), Math.atan2(-dir[1], -dir[0]) + PI / 2)); if (u > 0) p.line(dir[0] * 130, Y + dir[1] * 130, dir[0] * d, Y + dir[1] * d, C[4]); }
        cut(p, 0, Y, Math.atan2(dir[1], dir[0]), 176, 6, seg(t, s + 0.03, s + 0.2), C); sparks(p, 0, Y, seg(t, s + 0.03, s + 0.2), 7, 48, C, i + 4); hitStar(p, 0, Y, 26, seg(t, s + 0.03, s + 0.1), C, 7);
        const w = i * TAU / N, g = ease.outBack(seg(t, 0.52, 0.6)), b = ease.inQuart(fin), e = 1 - ease.inQuad(seg(h, 0.5, 0.86)); if (g > 0.05 && e > 0.08) { const d = lerp(112, 74, b); draw(p, sword(cos(w) * d, Y + sin(w) * d * 0.72, 0.84 * min(1, g) * e, Math.atan2(-sin(w) * 0.72, -cos(w)) + PI / 2)); }
      }
      if (h > 0) { hitStar(p, 0, Y, 100, seg(h, 0, 0.26), C, 14); for (const [a, l] of [[-0.62, 220], [0.7, 190], [PI / 2, 160]]) cut(p, 0, Y, a, l, 11, seg(h, 0, 0.6), C); sparks(p, 0, Y, seg(h, 0, 0.8), 30, 108, C, o.seed); floorRing(p, 0, 2, 100 * ease.outCubic(seg(h, 0, 0.6)), C, 1 - seg(h, 0.04, 0.6), K); }
    } },
  "dash-strike": { el: "blade", pal: AIR, d: 1.2, size: [332, 160], origin: [62, 112], hit: 0.36, desc: "One step carries the body across the field, sword held low; it stops, and only then does the whole path come open.",
    paint(p, t, C, o) {
      const D = 186, u = ease.outQuart(seg(t, 0.02, 0.2)), k = seg(t, 0.36, 0.9), f = 1 - seg(t, 0.66, 0.86); stain(p, D * u, 2, 26 * f, INK, 0.3);
      for (let i = 0; i < 11; i++) { const y = -46 + i * 4.6, x1 = D * u * (0.84 + 0.16 * rand(i, 1, o.seed)), x0 = x1 * ease.inQuad(seg(t, 0.12, 0.42)) + 20 * rand(i, 2, o.seed); if (x1 - x0 > 4) p.beam(x0, y, x1, y, i % 3 === 1 ? 2.4 : 1.2, C[i % 3 === 1 ? 4 : i % 3 ? 3 : 2]); }
      for (let i = 5; i > 0; i--) { const v = u - i * 0.13, q = 1 - seg(t, 0.18 + 0.03 * (5 - i), 0.34 + 0.03 * (5 - i)); if (v > 0 && q > 0) ghost(p, D * v, 0, (x) => [x > 2 ? C[4] : C[2], (5 - i * 0.6) * q]); } if (f > 0) { ghost(p, D * u, 0, (x, y) => [x > 3 ? C[4] : y < -18 ? C[2] : C[1], f > 0.5 ? 6 : 3]); const a = lerp(-1.9, 1.75, ease.outCubic(seg(t, 0.06, 0.24))); draw(p, sword(D * u + 8 + sin(a) * 6, -17 - cos(a) * 6, 0.92 * f, a)); }
      dust(p, 4, 2, seg(t, 0.01, 0.5), 34, CREAM, 9, 6); dust(p, D, 2, seg(t, 0.16, 0.66), 30, CREAM, 8, 5);
      if (t > 0.24 && t < 0.36) glint(p, D + 64, -24, 7 * sin(PI * seg(t, 0.24, 0.36)), C[3], C[4]); cut(p, D / 2, -26, -0.03, D + 70, 13, k, C); for (let i = 0; i < 6; i++) { const x = 16 + i * 32, v = seg(t, 0.4 + i * 0.03, 0.72 + i * 0.035); cut(p, x, -26, i % 2 ? 0.95 : -0.95, 82, 6, v, C); hitStar(p, x, -26, 30, seg(v, 0, 0.5), C, 7); sparks(p, x, -26, v, 9, 44, C, i + o.seed); }
    } },
  "shield-block": { el: "blade", pal: ["#212f6b", "#2c68b8", "#4cacec", "#a6ecff", "#ffffff"], d: 1.2, size: [212, 176], origin: [72, 126], hit: 0.06, tags: ["impact", "block", "shield", "barrier"], desc: "A great shield stands up before the body; the blow rings on it, a wave runs out over its face, and it holds.",
    paint(p, t, C, o) {
      const g = ease.outBack(seg(t, -0.06, 0.06)) * (1 - ease.inQuad(seg(t, 0.72, 0.94))), h = seg(t, 0.06, 1), j = h > 0 ? -7 * (1 - ease.outCubic(seg(h, 0, 0.3))) + pulse(t, 26) * 1.4 * (1 - seg(h, 0, 0.3)) : 0, X = 34 + j, Y = -40; stain(p, 28, 2, 34 * g, INK, 0.4);
      if (g > 0.05) { p.glow(X, Y, 64, C[2], 0.45 * g); for (const f of [false]) hoop(p, X + 2, Y, 24, 58 * g, 5, C, f); draw(p, greatShield(X, Y, 1.42 * g, C, { a: 0.05 + j * 0.008, narrow: 0.86, gleam: lerp(-1.6, 1.8, seg(t, 0.2, 0.6)) }), C[0]); hoop(p, X + 12, Y, 26, 58 * g, 5 * g, C, false); }
      for (let i = 0; i < 3; i++) { const v = seg(h, i * 0.1, 0.42 + i * 0.12); if (v > 0 && v < 1) for (const f of [true, false]) hoop(p, X + 30 + 4 * i, Y, 5 + 13 * v, 12 + 58 * ease.outCubic(v), 5 * (1 - v), C, f); } hitStar(p, X + 30, Y, 60, seg(h, 0, 0.18) || 0.01, ramp(GOLDEN), 11); sparks(p, X + 28, Y, seg(h, 0, 0.5), 24, 76, ramp(GOLDEN), o.seed); dust(p, 20, 2, seg(h, 0, 0.6), 48, CREAM, 9, 5); cracks(p, 30, 2, 34 * hold(h, 0, 0.06, 0.6, 0.86), 7, EARTH[0], 2);
    } },
  "parry": { el: "blade", pal: GOLDEN, d: 1, size: [232, 208], origin: [116, 153], hit: 0.08, tags: ["impact", "parry", "block", "clash", "sword", "metal"], desc: "Two blades meet and lock in a cross; the ring of it goes out in the air, and one of them is thrown wide.",
    paint(p, t, C, o) {
      const Y = -52, u = ease.inQuart(seg(t, 0, 0.08)), h = seg(t, 0.08, 1), w = ease.outCubic(seg(h, 0.2, 0.46)), g = 1 - ease.inQuad(seg(h, 0.5, 0.76)), j = h > 0 && h < 0.2 ? pulse(t, 40) * 1.5 : 0; stain(p, 0, 2, 40 * g, INK, 0.3);
      if (g > 0.08) { const a = lerp(-0.2, 0.72, u) - 0.1 * w, b = -lerp(-0.4, 0.72, u) - 1.5 * w; draw(p, sword(-34 + j + 60 * w, -18 - 70 * w * (1 - 0.4 * w), 1.06 * g, b + PI * 1.4 * w * -1 + (w ? 0 : 1.44), STEEL, BRONZE)); draw(p, sword(34 - j - 8 * w, -18, 1.06 * g, -a, STEEL, BRONZE)); }
      if (h > 0) { p.glow(0, Y, 84, C[3], 0.8 * (1 - seg(h, 0, 0.4))); hitStar(p, 0, Y, 92, seg(h, 0, 0.22) || 0.01, C, 12); for (const [s, d] of [[1, 0], [0.66, 0.08]]) { const v = seg(h, d, 0.44 + d); if (v > 0 && v < 1) p.ring(0, Y, 14 + 84 * s * ease.outCubic(v), 5 * (1 - v), C[v < 0.4 ? 4 : 3]); } sparks(p, 0, Y, seg(h, 0, 0.6), 34, 108, C, o.seed); sparks(p, 0, Y, seg(h, 0.03, 0.8), 14, 64, C, o.seed + 5); glint(p, 0, Y, 12 * (1 - seg(h, 0.05, 0.4)), C[3], C[4]); }
    } },
  "critical-hit": { el: "blade", pal: WRATH, d: 1.1, size: [264, 236], origin: [132, 160], hit: 0.12, tags: ["impact", "hit", "crit", "critical"], desc: "The fangs of something huge shut on the target, the air cracks like glass, and two red cuts go through it.",
    paint(p, t, C, o) {
      const Y = -56, s = ease.inQuart(seg(t, 0.01, 0.12)), h = seg(t, 0.12, 1), q = 1 - ease.inQuad(seg(h, 0.26, 0.46)), j = h > 0 && h < 0.24 ? pulse(t, 30) * 2 : 0; stain(p, 0, 2, 56 * (1 - seg(h, 0.4, 0.8)), INK, 0.4);
      if (q > 0.05) { p.glow(0, Y, 96, C[2], 0.5 * q); draw(p, maw(j, Y, 128 * (0.8 + 0.2 * s) * (0.5 + 0.5 * q), s - 0.24 * (1 - q), BONE, ramp(WRATH)), C[0]); }
      if (h > 0) { hitStar(p, 0, Y, 118, seg(h, 0, 0.24) || 0.01, C, 14); hitStar(p, 0, Y, 70, seg(h, 0.05, 0.3), C, 8); fragments(p, 0, Y, 112, C, seg(h, 0.02, 0.8), 18, 4, { fall: 62, size: 1.25 }); cut(p, 0, Y, -0.6, 236, 14, seg(h, 0.02, 0.62), C); cut(p, 0, Y, 0.62, 200, 10, seg(h, 0.09, 0.68), C); sparks(p, 0, Y, seg(h, 0, 0.7), 34, 118, C, o.seed); const v = seg(h, 0, 0.4); if (v < 1) p.ring(0, Y, 16 + 84 * ease.outCubic(v), 6 * (1 - v), C[4]); floorRing(p, 0, 2, 96 * ease.outCubic(seg(h, 0, 0.5)), C, 1 - seg(h, 0.04, 0.5), K); }
    } },
  "shield-break": { el: "blade", pal: ["#212f6b", "#2c68b8", "#4cacec", "#a6ecff", "#ffffff"], d: 1.6, size: [256, 264], origin: [128, 164], hit: 0.26, desc: "A great shield takes one blow too many: light runs along the cracks in its face, it bulges, and flies apart.",
    paint(p, t, C, o) {
      const Y = -56, h = seg(t, 0.26, 1), k = ease.outBack(seg(t, 0, 0.08)), w = seg(t, 0.1, 0.26); stain(p, 0, 2, 42 * (1 - seg(h, 0.5, 0.9)), INK, 0.4);
      if (h <= 0) {
        const j = w > 0 ? pulse(t, 60) * 1.6 * w : 0; p.glow(0, Y, 80, C[3], 0.3 + 0.5 * w); draw(p, greatShield(j, Y, 1.7 * k * (1 + 0.06 * w), C, { gleam: -0.4 }), C[0]);
        for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.3, n = 4; let x = 8 + j, y = Y - 10; for (let m = 0; m < n; m++) { if (w * 5 < m) break; const b = a + (rand(i, m, 3) - 0.5) * 1.3, l = 11 + 5 * rand(i, m, 4), X = x + cos(b) * l, Q = y + sin(b) * l * 1.1; if (abs(X) < 34 && Q > Y - 46 && Q < Y + 40) { p.beam(x, y, X, Q, 2.6, C[0]); p.beam(x, y, X, Q, 1.2, WHITE); } x = X; y = Q; } } hitStar(p, 8, Y - 10, 46, seg(t, 0.1, 0.2), C, 9); sparks(p, 8, Y - 10, seg(t, 0.1, 0.26), 10, 40, C, 3); return;
      }
      fragments(p, 0, Y, 118, C, seg(h, 0, 0.86), 30, 2, { fall: 74, size: 1.7 }); rubble(p, seg(h, 0, 0.8), 9, 84, 60, 4, BRONZE, 4, seg(h, 0.7, 0.98)); hitStar(p, 0, Y, 104, seg(h, 0, 0.2) || 0.01, C, 13); const v = seg(h, 0, 0.42); if (v < 1) p.ring(0, Y, 20 + 80 * ease.outCubic(v), 5 * (1 - v), C[4]); floorRing(p, 0, 2, 104 * ease.outCubic(seg(h, 0, 0.5)), C, 1 - seg(h, 0.05, 0.5), K); sparks(p, 0, Y, seg(h, 0, 0.6), 26, 104, C, o.seed); p.glow(0, Y, 96, C[3], 0.7 * (1 - seg(h, 0, 0.4)));
    } },
  "war-cry": { el: "blood", d: 1.9, size: [288, 264], origin: [144, 196], hit: 0.24, desc: "The roar has a lion in it: a red head rears up behind the body, opens its throat, and rings of sound flatten the dust.",
    crown(p, t, C, front) { const u = seg(t, 0.2, 0.74), L = []; if (u <= 0 || u >= 1) return; for (let i = 0; i < 18; i++) { const a = (i + 0.5) * TAU / 18, s = sin(a); if (s >= 0 !== front) continue; const r = 26 + 66 * ease.outCubic(u), k = min(1, u * 7) * (1 - ease.inQuad(seg(u, 0.25 + 0.2 * rand(i, 1, 2), 1))); L.push([cos(a) * r, s * r * K, (48 + 20 * rand(i, 2, 2)) * k, 10 * k, i / 5, cos(a) * 0.75]); } flames(p, L, C, t * 5); },
    back(p, t, C) {
      stain(p, 0, 0, 62 * hold(t, 0.05, 0.2, 0.7, 0.95), C[0], 0.5); for (let i = 0; i < 4; i++) { const u = seg(t, 0.22 + i * 0.09, 0.56 + i * 0.1); if (u > 0 && u < 1) floorRing(p, 0, 0, 18 + 118 * ease.outCubic(u), C, 1 - u, K); } dust(p, 0, 0, seg(t, 0.22, 0.8), 110, CREAM, 18, 7); this.crown(p, t, C, false);
      const g = ease.outBack(seg(t, 0.03, 0.18)) * (1 - ease.inQuad(seg(t, 0.74, 0.94))), r = hold(t, 0.17, 0.25, 0.6, 0.74); if (g > 0.05) { p.glow(0, -96, 110, C[2], 0.45 * g); lion(p, r * pulse(t, 32) * 1.4, -92 - 8 * r, 2.05 * g, { roar: r, ph: t * 4, C: [C[0], C[1], C[2], C[3], C[4]], E: [C[0], C[1], C[2], C[3], C[4]] }); }
    },
    paint(p, t, C, o) {
      this.crown(p, t, C, true); for (let i = 0; i < 4; i++) { const u = seg(t, 0.23 + i * 0.09, 0.52 + i * 0.09); if (u <= 0 || u >= 1) continue; for (const s of [0, PI]) slash(p, 0, -70, 34 + 92 * ease.outCubic(u), 13 * (1 - u), s - 0.7, s + 0.7, 1, 0, C); } hitStar(p, 0, -60, 60, seg(t, 0.23, 0.36), C, 11);
      const k = hold(t, 0.3, 0.44, 0.78, 0.96); motes(p, (t * 3) % 1, 20, 50, 80, C, o.seed, 2 * k); for (let i = 0; i < 6; i++) { const v = seg(t, 0.4 + i * 0.06, 0.7 + i * 0.055), x = [0, -30, 30, -15, 16, 0][i], y = -10 - 70 * v, w = 10 * sin(PI * v); if (v > 0 && v < 1) for (const [d, c] of [[3, C[1]], [0, C[4]]]) { p.beam(x - w, y + w * 0.7 + d, x, y + d, 3.4, c); p.beam(x, y + d, x + w, y + w * 0.7 + d, 3.4, c); } } p.glow(0, -16, 50, C[2], 0.5 * k);
    } },
  "strength-aura": { el: "blood", d: 1.6, size: [208, 184], origin: [104, 142], loop: true, desc: "Strength burns off the body in red flame, winds round it in two hard bands, and beats out through the cracked ground; grit lifts from it.",
    bands(p, t, C, near) { helix(p, 0, 2, 104, (v) => 50 - 16 * v, (v) => 4.5 * sin(PI * v) + 1, [C[0], C[1], C[2], C[3], C[4]], t * 3, { turns: 1.4, n: 2, turn: t, near, tear: 0.6, gap: 0.5, foam: 0.6, core: 0.8 }); },
    back(p, t, C) { stain(p, 0, 0, 56, INK, 0.45); cracks(p, 0, 0, 62, 10, C[1 + (round(t * 8) & 1)], 3); flames(p, [-3, -2, -1, 0, 1, 2, 3].map((i) => [i * 11, 2, (104 - 15 * abs(i)) * (0.94 + 0.1 * pulse(t, 2, i * 0.37)), 13, i * 0.31, i * 0.16]), [C[0], C[1], C[1], C[2], C[3]], t * 2); this.bands(p, t, C, false); },
    paint(p, t, C) { this.bands(p, t, C, true); gas(p, Array.from({ length: 26 }, (_, i) => { const v = (t * 2 + rand(i, 3, 1)) % 1, a = i * TAU / 26; return [cos(a) * (50 - 12 * v), sin(a) * 46 * K - 26 * v, 9 * (1 - v) + 2, 1.1 - 0.7 * v]; }), C, { ph: t * 4, cell: 8, amp: 7 }); for (let i = 0; i < 9; i++) { const v = (t * 2 + i / 9) % 1, a = i * 2.4, r = 3.6 * sin(PI * v); p.rect(round(cos(a) * 52 - r / 2), round(sin(a) * 22 - 66 * v), round(r) + 1, round(r) + 1, EARTH[1 + (i % 3)]); } motes(p, t * 2, 14, 44, 90, C, 4); } },
  "melee-hit": { el: "blade", pal: HOT, d: 0.9, size: [228, 168], origin: [124, 120], hit: 0.08, tags: ["impact", "hit", "blunt", "punch"], desc: "A blow with the whole weight behind it comes in from the left and lands: a star, a ring of dust, and small stars going round after.",
    paint(p, t, C, o) {
      const Y = -36, u = ease.inQuad(seg(t, 0, 0.08)), h = seg(t, 0.08, 1), r = ease.inOutQuad(seg(h, 0.12, 0.4)), g = 1 - seg(h, 0.26, 0.48), X = lerp(-52, -12, u) - 46 * r; stain(p, 0, 2, 36 * (1 - seg(h, 0.5, 0.9)), INK, 0.35);
      for (let i = 0; i < 5; i++) if (h < 0.12) p.line(-96, Y - 16 + i * 8, X - 40, Y - 16 + i * 8, C[i % 2 ? 3 : 4]); dust(p, 6, 2, seg(h, 0, 0.8), 70, CREAM, 14, 7); if (h > 0) { hitStar(p, 10, Y, 78, seg(h, 0, 0.26) || 0.01, C, 9); const v = seg(h, 0, 0.4); if (v < 1) p.ring(10, Y, 14 + 58 * ease.outCubic(v), 5 * (1 - v), C[4]); }
      if (g > 0.05) { const H = ramp(C); for (const [y, l, w] of [[0, 78, 15], [-13, 54, 7], [13, 54, 7]]) stream(p, Array.from({ length: 18 }, (_, j) => { const v = j / 17; return [X + 14 - l * (1 - v) * g, Y + y * (1 - v * 0.6)]; }), (v) => w * g * v ** 0.9 * min(1, (1 - v) * 6 + 0.3), H, t * 12, { tear: 0.5, foam: 0.6, gap: 0.12 }); plasmaBall(p, X + 8, Y, 13 * g, H, t * 2, floor(t * 30), { arcs: 0 }); } sparks(p, 10, Y, seg(h, 0, 0.5), 18, 74, C, o.seed); for (let i = 0; i < 4; i++) { const k = hold(h, 0.24, 0.36, 0.7, 0.92), a = i * TAU / 4 + h * 9; if (k > 0.1) draw(p, star4(10 + cos(a) * 30, Y - 30 + sin(a) * 9, 7 * k, h * 6, ramp(GOLDEN), 5), ramp(GOLDEN)[0]); }
    } },
  "shuriken-throw": { el: "blade", pal: AIR, d: 1.3, size: [368, 192], origin: [52, 132], hit: 0.42, desc: "Three throwing stars fan out to the right and bite; behind them comes one as wide as a cartwheel, and it goes through.",
    paint(p, t, C, o) {
      const X = 206, fly = (a, d, Y, r, w, i) => { const u = seg(t, a, a + d), e = r > 20 ? u : ease.outQuad(u), x = lerp(6, X + (r > 20 ? 34 : 0), e), y = lerp(-30, Y, e); if (u <= 0 || u >= 1) return; stain(p, x, 2, r * 0.9, INK, 0.3); for (let j = 4; j > 0; j--) p.ring(x - j * r * 0.55 * min(1, u * 5), y, r * (0.9 - j * 0.13), 1.2, C[j > 2 ? 2 : 3]); draw(p, star4(x, y, r, t * w + i)); };
      for (let i = 0; i < 3; i++) { const a = 0.02 + i * 0.05, Y = -34 + (i - 1) * 36, h = seg(t, a + 0.36, a + 0.62); fly(a, 0.36, Y, 13, 70, i); hitStar(p, X, Y, 34, seg(h, 0, 0.5), C, 8); sparks(p, X, Y, h, 11, 40, C, i + o.seed); }
      fly(0.3, 0.3, -36, 38, 46, 0); const h = seg(t, 0.52, 1); cut(p, X, -36, 0.02, 220, 12, seg(h, 0, 0.6), C); hitStar(p, X, -36, 78, seg(h, 0, 0.24), C, 12); sparks(p, X, -36, seg(h, 0, 0.7), 26, 92, C, o.seed + 7); floorRing(p, X, 2, 70 * ease.outCubic(seg(h, 0, 0.5)), C, 1 - seg(h, 0.04, 0.5), K);
    } },
};
/** The blow `id` as an effect; a second hit, if it has one, is among its events. */
export function strike(id) {
  const S = STRIKES[id], fx = effectOf(S, id.replaceAll("-", " "), [...(S.tags ?? []), id]); if (S.second) { const s = +(S.second * S.d).toFixed(3); fx.meta.events = { ...fx.meta.events, secondContact: s, secondDamage: s }; } if (["parry", "shield-block"].includes(id)) delete fx.meta.events.damage; return fx;
}
