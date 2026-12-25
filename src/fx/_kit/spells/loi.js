// Lôi, lightning. Lôi Ấn strikes blue, Phích Lịch gold out of the sky, Tịch Lôi Tử Quang violet.
import { BONE } from "./creatures.js";
import { pythonHead } from "./giants.js";
import { flat, limb, mass, orb, sculpt } from "./sculpt.js";
import { ball, CREAM, beat, bolt, chips, cloud, cos, cracks, dust, ease, EARTH, floor, floorRing, gather, glint, hex, hitStar, hold, hypot, INK, K, lerp, max, min, PI, pulse, ramp, rand, round, seg, shape, sigil, sin, soft, sparks, stain, STONE, TAU, tube, WHITE } from "./kit.js";

const GOLD = ["#5a3a2a", "#c07a28", "#f8c038", "#ffec80", "#ffffff"], TU = ["#2c1a54", "#5e30b0", "#9c5cf0", "#d4a8ff", "#ffffff"], CLOUD = ramp(["#23263f", "#3c4468", "#5d6a90", "#8fa0c4", "#c9d6ec"]);
const RAGE = ramp(["#3c1018", "#8c1f28", "#d8402c", "#ff8a48", "#ffe0a0"]);
const boom = (p, x, y, u, r, C, o) => { floorRing(p, x, y, r * ease.outCubic(seg(u, 0, 0.6)), C, 1 - seg(u, 0.05, 0.6), K); hitStar(p, x, y - 10, r * 0.8, seg(u, 0, 0.3), C); sparks(p, x, y - 10, seg(u, 0, 0.7), 14, r, C, o.seed); };

/** A yaksha's mask, 60 px tall: horns, flame brows, bulging eyes, tusks. P places it, roar drops its jaw. */
const yaksha = (p, P, s, C, roar) => {
  const T = [], o = 7 * roar, both = [-1, 1], ink = [INK, INK, INK, INK, INK];
  for (const e of both) T.push(limb(soft(P([[e * 11, -14], [e * 23, -17], [e * 27, -28], [e * 21, -39]]), 2, false), (u) => max(0.8, 4.8 * (1 - u) ** 0.8 * s), BONE, { tone: 2, tex: (t, d, l, u) => (u < 0.6 && floor(d / 3) % 2 ? max(0, t - 1) : t) }), mass(P([[e * 16, -8], [e * 29, -15], [e * 26, -5], [e * 27, 3], [e * 17, 5]]), C, { tone: 2, w: 2 * s }));
  T.push(flat(P([[-11, 6], [11, 6], [9, 19 + o], [-9, 19 + o]]), hex("#4a1020")), mass(soft(P([[-6, 16 + o], [0, 13 + o], [6, 16 + o], [5, 21 + o], [-5, 21 + o]]), 1), RAGE, { tone: 3, w: 2 * s }), mass(soft(P([[-16, 5], [-10.4, 15 + o], [-5, 18 + o], [5, 18 + o], [10.4, 15 + o], [16, 5], [14, 19 + o], [6, 27 + o], [-6, 27 + o], [-14, 19 + o]]), 1), C, { tone: 2, w: 4 * s }));
  T.push(mass(soft(P([[-19.6, -6], [-16, -17], [-7, -21], [7, -21], [16, -17], [19.6, -6], [18, 4], [11, 10], [4, 9], [-4, 9], [-11, 10], [-18, 4]]), 1), C, { tone: 2, w: 7 * s }));
  for (const e of both) T.push(mass(P([[e * 10, 4], [e * 18, 0], [e * 16.4, 6], [e * 10, 8]]), RAGE, { tone: 2, w: 1.6 * s }), flat(P([[e * 2.4, 0], [e * 4, -7], [e * 16.6, -10], [e * 16.4, -1], [e * 7, 3]]), INK), orb(...P([[e * 9.6, -3]])[0], 4.8 * s, 3.7 * s, [CREAM[2], CREAM[3], CREAM[4], CREAM[4], CREAM[4]]), orb(...P([[e * 8.2, -2.4]])[0], 1.7 * s, 2.1 * s, ink, { edge: 0 }), mass(P([[e * 1.4, -4], [e * 3, -9], [e * 9, -10], [e * 14, -18], [e * 14.6, -13], [e * 20, -17], [e * 17, -8], [e * 8, -7]]), RAGE, { tone: 2, w: 1.6 * s }));
  T.push(orb(...P([[0, -14.6]])[0], 2.6 * s, 3.2 * s, RAGE, { tone: 3 }), mass(soft(P([[-2.6, -5], [2.6, -5], [6, 4], [3, 6.6], [-3, 6.6], [-6, 4]]), 1), C, { tone: 3, w: 2.4 * s })); for (const e of both) T.push(flat(P([[e * 1.4, 4], [e * 4, 3.4], [e * 3.4, 6], [e * 1.6, 6]]), INK));
  for (const m of [-6.6, -2.2, 2.2, 6.6]) T.push(mass(P([[m - 2, 8.4], [m + 2, 8.4], [m, abs8(m) ? 13 : 11.6]]), BONE, { tone: 4, w: 0 })); for (const e of both) T.push(limb(soft(P([[e * 9.4, 18 + o], [e * 12.6, 13 + o], [e * 11.6, 3 + o * 0.8]]), 1, false), (u) => max(0.6, (2.4 - 2 * u) * s), BONE, { tone: 4 })); sculpt(p, T, C[0]);
};

export const LOI = {
  "thunder-python": { d: 1.3, size: [232, 112], origin: [47, 78], hit: 0.46, aim: "aimed", desc: "A python of lightning slithers through the air to the right and bites its target.",
    paint(p, t, C, o) {
      const u = ease.inQuad(seg(t, 0.04, 0.46)), hit = seg(t, 0.46, 1), head = lerp(10, 122, u), n = 22, L = 74 * min(1, u * 5) * (1 - seg(hit, 0, 0.35)), at = (x) => [x, -18 + 11 * sin(x / 11 - t * 16) * min(1, (122 - x) / 26 + 0.15)];
      if (t < 0.2) { gather(p, 8, -18, seg(t, 0, 0.2), 10, 22, C); }
      if (L > 3) { const pts = []; for (let i = 0; i <= n; i++) pts.push(at(head - L * (1 - i / n))); for (let i = 2; i < n; i += 4) { const [x, y] = pts[i], b = beat(t, 1.3, 18) + i; bolt(p, x, y, x - 4 + 8 * rand(b, 1, 2), y + (i % 8 < 4 ? -15 : 15), C, b, { w: 1, jag: 3, fork: 0 }); }
        tube(p, pts, (v) => 1 + 4.4 * min(1, v * 1.6), C, { tone: 2, band: (d, l, v) => (floor(d) % 7 < 2 ? C[4] : l > 0.5 ? C[3] : 0) });
        const [x, y] = at(head), bite = u > 0.75 ? 1 : 0.45; p.glow(x, y, 26, C[2], 0.5);
        pythonHead(p, x, y, 1.05, C, bite, WHITE); for (const s of [-1, 1]) p.line(x - 5, y + s * 5, x - 13, y + s * 10, C[4]); }
      if (hit > 0) { stain(p, 128, 0, 18 * (1 - hit), INK, 0.33); boom(p, 128, -4, hit, 40, C, o); if (hit < 0.6) for (let i = 0; i < 4; i++) { const b = beat(t, 1.3, 14) + i * 7, a = rand(b, 1, 4) * TAU; bolt(p, 128, -16, 128 + cos(a) * 28, -16 + sin(a) * 20, C, b, { w: 1.4 * (1 - hit), jag: 5 }); } }
    } },
  "chasing-lightning": { d: 1.5, size: [232, 128], origin: [32, 90], hit: 0.62, aim: "aimed", desc: "A spark hunts its prey: it doubles back from point to point, leaving its path hanging in the air, and catches up.",
    paint(p, t, C, o) {
      const P = [[8, -18], [48, -44], [40, -8], [86, -34], [78, -4], [122, -46], [142, -12]], u = seg(t, 0.05, 0.62) * 6, i0 = min(5, floor(u)), hit = seg(t, 0.62, 1);
      for (let i = 0; i <= i0 && t > 0.05; i++) { const a = P[i], b = P[i + 1], k = min(1, (u - i) * 1.6), age = u - i - 1 + hit * 4, w = 3.4 * (1 - max(0, age) / 3.4); if (w < 0.7) continue; bolt(p, ...a, lerp(a[0], b[0], k), lerp(a[1], b[1], k), age > 0.3 ? [C[0], C[0], C[1], C[2], C[3]] : C, i * 5 + beat(t, 1.5, 10), { w, jag: 4 + 2 * age, fork: age < 1 ? 1 : 0 }); }
      for (let i = 1; i <= i0; i++) { const v = seg(t, 0.05 + i * 0.095, 0.16 + i * 0.095); if (v > 0 && v < 1) { p.ring(P[i][0], P[i][1], 3 + 10 * v, 1.6, C[v < 0.5 ? 4 : 3]); sparks(p, ...P[i], v, 6, 16, C, i, 1); } }
      if (t < 0.62 && t > 0.05) { const k = min(1, (u - i0) * 1.6), x = lerp(P[i0][0], P[i0 + 1][0], k), y = lerp(P[i0][1], P[i0 + 1][1], k); const n = beat(t, 1.5, 24); for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + rand(j, n, 2) * 1.2, r = 11 + 7 * rand(j, n, 3); bolt(p, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, C, n + j, { w: 1.1, jag: 4, fork: 0 }); } p.poly(Array.from({ length: 12 }, (_, j) => { const a = j * TAU / 12 + n, r = j & 1 ? 4.4 : 8.4; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), C[3]); p.circle(x, y, 4.6, C[4]); p.glow(x, y, 26, C[3], 0.6); stain(p, x, 0, 9, INK, 0.33); }
      if (hit > 0) boom(p, 142, -2, hit, 46, C, o);
    } },
  "lightning-fury": { d: 1.2, size: [232, 104], origin: [32, 70], hit: 0.34, aim: "aimed", desc: "Power gathers in the palm, then one furious straight discharge tears across to the right.",
    paint(p, t, C, o) {
      const pre = seg(t, 0, 0.3), k = hold(t, 0.3, 0.35, 0.56, 0.78), far = lerp(20, 150, ease.outQuart(seg(t, 0.3, 0.38))), b = beat(t, 1.2, 24);
      if (t < 0.32) { gather(p, 14, -17, max(0.01, pre * 0.98), 18, 30, C); ball(p, 14, -17, 1 + 7 * pre, 1 + 7 * pre, C, { bias: 0.5 }); p.glow(14, -17, 24 * pre, C[3], 0.6); sigil(p, 0, 0, 20, C, pre * 2, pre); }
      if (k > 0.03) { const w = 9 * k; for (const [q, c] of [[1.5, C[1]], [1.1, C[2]], [0.75, C[3]], [0.4, C[4]]]) { const pts = [], back = []; for (let i = 0; i <= 14; i++) { const x = lerp(14, far, i / 14), h = w * q * (0.75 + 0.5 * rand(i, b, 3)) * min(1, i * 0.4 + 0.25, (14 - i) * 0.4 + 0.1); pts.push([x, -17 - h]); back.unshift([x, -17 + h * (0.8 + 0.4 * rand(i, b, 6))]); } p.poly([...pts, ...back], c); }
        for (const s of [-1, 1]) bolt(p, 16, -17, far, -17 + s * 12, C, b + s * 3 + 9, { w: 1.6 * k, jag: 9 }); p.glow(far * 0.6, -17, 60, C[2], 0.35 * k); stain(p, 82, 2, 62 * k, C[2], 0.17, 0.12); }
      const hit = seg(t, 0.36, 1); if (hit > 0) { boom(p, 150, -7, hit, 44, C, o); for (let i = 0; i < 5; i++) { const v = seg(hit, 0.1 + i * 0.05, 0.6 + i * 0.05); if (v > 0 && v < 1) p.line(30 + i * 24, -17 + pulse(v, 1, i / 5) * 6, 36 + i * 24, -19 - 8 * v, C[v < 0.5 ? 4 : 2]); } }
    } },
  "heaven-bolt": { pal: GOLD, d: 1.5, size: [144, 208], origin: [72, 172], hit: 0.36, aim: "target", desc: "A seal burns on the ground, then the whole sky comes down on it in one colossal bolt.",
    paint(p, t, C, o) {
      const pre = seg(t, 0, 0.34), hit = seg(t, 0.36, 1), b = beat(t, 1.5, 20); sigil(p, 0, 0, 30, C, t * 3, pre * (1 - seg(t, 0.6, 0.8)), 8, 3);
      if (t < 0.36) { for (let i = 0; i < 3; i++) { const v = (pre * 3 + i / 3) % 1; p.line((i - 1) * 9, -150 + 60 * v, (i - 1) * 9, -138 + 60 * v, C[2]); } floorRing(p, 0, 0, 38 - 30 * pre, C, 0.9, K); return; }
      const w = 11 * hold(t, 0.36, 0.39, 0.5, 0.74);
      stain(p, 0, 0, 26 * (1 - seg(hit, 0.6, 1)), INK, 0.5); cracks(p, 0, 0, 34 * (1 - seg(hit, 0.6, 0.95)), 9, C[hit < 0.4 ? 3 : 1], 3);
      if (w > 0.8) { for (const s of [-1, 1]) bolt(p, s * 26, -160, s * 6, -30, C, b + s + 4, { w: w * 0.2, jag: 9 }); bolt(p, 4, -166, 0, -2, C, 7 + floor(b / 2), { w, jag: 12, fork: 1.6 }); p.glow(0, -20, 60, C[3], 0.5); }
      boom(p, 0, 0, hit, 58, C, o); dust(p, 0, 0, seg(hit, 0.04, 0.8), 46); chips(p, 0, 0, seg(hit, 0, 0.7), 11, 48, EARTH, o.seed, 44, 3.4);
    } },
  "yaksha-thunder": { pal: GOLD, d: 1.6, size: [152, 184], origin: [76, 148], hit: 0.44, aim: "target", desc: "A yaksha's mask blazes in the air over the target and stabs down with a trident of lightning.",
    paint(p, t, C, o) {
      const k = hold(t, 0.02, 0.2, 0.62, 0.82), y = -96 - 6 * (1 - k), hit = seg(t, 0.44, 1), b = beat(t, 1.6, 18);
      if (k > 0.1) { const s = 0.6 + 0.4 * k, P = (pts) => pts.map(([a, c]) => [a * s, y + c * s]); p.glow(0, y, 44, C[2], 0.45 * k);
        for (const a of [-1, 1]) for (const [u, v] of [[-4, 24], [8, 20], [20, 12]]) bolt(p, a * 18 * s, y + u * 0.6, a * (32 + 4 * rand(b, u + 9, 2)), y + v - 14, C, b + u + a * 9 + 30, { w: 1.3, jag: 4, fork: 0 });
        yaksha(p, P, s, C, hold(t, 0.26, 0.38, 0.5, 0.62)); }
      if (t > 0.34) { const u = ease.inQuad(seg(t, 0.34, 0.44)), z = lerp(-66, 0, u), q = 1 - seg(hit, 0.3, 0.6); if (q > 0.05) { const T = (P) => P.map(([m, n]) => [m * q, z + n * q]), lit = (X) => (X < -1 ? C[4] : X < 2 ? WHITE : C[3]); bolt(p, 0, z - 78 * q, 0, z - 40 * q, C, 3 + floor(b / 2), { w: 5 * q, jag: 3, fork: 0.6 }); p.poly(T([[-3, -76], [3, -76], [3, -30], [-3, -30]]), C[1]); p.poly(T([[-1.6, -76], [1.6, -76], [1.6, -30], [-1.6, -30]]), C[4]);
        shape(p, T([[-20, -40], [-15, -33], [-6, -31], [-4, -36], [4, -36], [6, -31], [15, -33], [20, -40], [19, -26], [14, -24], [-14, -24], [-19, -26]]), (X) => (abs8(X) ? C[3] : C[2]), C[1]); for (const a of [-1, 1]) shape(p, T([[a * 19, -30], [a * 14, -26], [a * 14, -16], [a * 11, -16], [a * 15, 0], [a * 21, -16], [a * 18.6, -16]]), lit, C[1]); shape(p, T([[-3, -30], [3, -30], [3, -13], [7, -13], [0, 5], [-7, -13], [-3, -13]]), lit, C[1]); p.glow(0, z - 14, 30, C[3], 0.5 * q); } }
      if (hit > 0) { stain(p, 0, 0, 24 * (1 - hit), INK, 0.5); for (const a of [-1, 0, 1]) cracks(p, a * 13, 0, 18 * (1 - seg(hit, 0.5, 0.9)), 5, C[hit < 0.4 ? 3 : 1], a + 3); boom(p, 0, 0, hit, 50, C, o); chips(p, 0, 0, seg(hit, 0, 0.65), 9, 40, EARTH, 4, 34, 3); }
    } },
  "lightning-dance": { pal: GOLD, d: 1.8, size: [216, 160], origin: [108, 122], hit: 0.12, aim: "area", desc: "Streams of lightning dance across the field, each strike chasing the last from edge to edge.",
    paint(p, t, C, o) {
      for (let i = 0; i < 11; i++) { const a = 0.06 + i * 0.062, u = seg(t, a, a + 0.24), x = -82 + i * 16.4, y = 20 * sin(i * 2.1); if (u <= 0) { continue; } const z = seg(t, a, a + 0.3); if (z >= 1) continue;
        stain(p, x, y, 12 * (1 - z), INK, 0.5); const w = 4.6 * (1 - seg(u, 0.25, 0.85)); if (w > 0.7) { const lean = 30 * sin(i * 1.7); bolt(p, x + lean, -108, x, y, C, i * 3 + floor(u * 5), { w, jag: 8, fork: 1.2 }); if (i && u < 0.5) bolt(p, x - 16.4, 20 * sin((i - 1) * 2.1) - 3, x, y - 3, C, i + 40 + floor(u * 6), { w: 1.6, jag: 5, fork: 0 }); p.glow(x, y - 10, 34, C[3], 0.4); }
        floorRing(p, x, y, 4 + 18 * ease.outCubic(z), C, 1 - z, K); sparks(p, x, y - 4, z, 8, 24, C, i, 0.8); chips(p, x, y, z, 4, 16, EARTH, i, 20, 2); }
    } },
  "thunder-arm": { pal: TU, d: 1.6, size: [120, 112], origin: [46, 84], loop: true, aim: "self", desc: "Violet lightning condenses into a great arm at the caster's side, its fist opening and closing.",
    paint(p, t, C) {
      const f = pulse(t), y = -26 + 2 * pulse(t, 1, 0.1), b = floor(t * 24), S = [6, -19], E = [22, -10 + f], H = [38, y - 6], grip = 0.5 + 0.5 * pulse(t, 1, 0.3);
      stain(p, 26, 1, 20, C[2], 0.17); p.glow(34, y - 6, 34, C[2], 0.4 + 0.1 * f); ball(p, ...S, 5, 5, C, { bias: 0.2 });
      for (let i = 0; i < 4; i++) { const a = rand(b >> 1, i, 5) * TAU, q = i % 2 ? E : H; bolt(p, q[0], q[1], q[0] + cos(a) * 21, q[1] + sin(a) * 17, C, b + i * 9, { w: 1, jag: 4, fork: 0 }); }
      tube(p, soft([S, E, H], 2, false), (v) => 4 + 4.6 * v, C, { tone: 2, band: (d, l) => (floor(d + sin(l * 4 + b) * 2) % 9 === 0 ? C[4] : l > 0.5 ? C[3] : 0) });
      ball(p, H[0] + 2, H[1] - 3, 10, 9, C, { bias: 0.12 }); for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 4.6, l = 5 + 6 * grip, X = H[0] + 2 + u, Y = H[1] - 9 + Math.abs(u) * 0.35; tube(p, [[X, Y], [X + u * 0.16, Y - l], [X + u * 0.1 + 2 * (1 - grip), Y - l - 3 * grip + 4 * (1 - grip)]], (v) => 2.7 - v * 1.1, C, { tone: 3 }); } tube(p, [[H[0] - 7, H[1] - 2], [H[0] - 11, H[1] - 8], [H[0] - 8 + 4 * (1 - grip), H[1] - 13]], (v) => 2.8 - v, C, { tone: 3 });
      glint(p, H[0] + 2, H[1] - 3, 2 + round(2 * grip), C[4]); for (let i = 0; i < 6; i++) { const v = (t + i / 6) % 1; p.rect(round(14 + 40 * rand(i, 3, 1)), round(-2 - 44 * v), 1, v < 0.6 ? 2 : 1, C[v < 0.5 ? 4 : 3]); }
    } },
  "thunder-burst": { pal: TU, d: 1.6, size: [224, 160], origin: [112, 100], hit: 0.36, aim: "area", desc: "Charge is sucked in to a point, then bursts out in a dome of violet lightning.",
    paint(p, t, C, o) {
      const pre = seg(t, 0, 0.34), hit = seg(t, 0.36, 1), b = beat(t, 1.6, 18);
      if (t < 0.36) { gather(p, 0, -16, max(0.01, pre * 0.99), 26, 78 - 30 * pre, C, 3); floorRing(p, 0, 0, 76 * (1 - pre) + 6, C, 0.9, K); ball(p, 0, -16, 3 + 7 * pre, 3 + 7 * pre, C, { bias: 0.4 }); p.glow(0, -16, 40, C[2], 0.5 * pre); for (let i = 0; i < 3; i++) { const a = rand(b, i, 3) * TAU; bolt(p, cos(a) * 34, -16 + sin(a) * 24, 0, -16, C, b + i, { w: 1, jag: 4, fork: 0 }); } return; }
      const r = 84 * ease.outCubic(seg(hit, 0, 0.35)), q = 1 - seg(hit, 0.3, 0.85); stain(p, 0, 0, 74 * q, C[1], 0.34);
      if (q > 0.02) { p.each(-r, -r * 0.92, r, r * K, (x, y, sx, sy) => { const v = y < 0 ? hypot(x / r, y / (r * 0.92)) : hypot(x / r, y / (r * K)); if (v > 1 || v < 1 - 0.34 * q) return; const e = (1 - v) / (0.34 * q); e < 0.16 ? p.put(sx, sy, C[4]) : p.blendPx(sx, sy, e < 0.45 ? C[3] : C[2], (e < 0.45 ? 4 : 2) / 6 * (q > 0.5 ? 1 : 0.5)); });
        for (let i = 0; i < 10; i++) { const a = (i + 0.5 * (floor(b / 2) % 2)) * TAU / 10, sy = sin(a) < 0 ? 0.88 : K; bolt(p, cos(a) * r * 0.2, -8 + sin(a) * r * 0.2 * sy, cos(a) * r * 0.97, sin(a) * r * 0.97 * sy, C, i + floor(b / 2) * 11, { w: 3 * q, jag: 7 }); } p.glow(0, -12, 90, C[2], 0.45 * q); }
      hitStar(p, 0, -14, 54, seg(hit, 0, 0.25), C, 12); sparks(p, 0, -10, seg(hit, 0.1, 0.85), 22, 92, C, o.seed, 0.6); 
    } },
  "thunder-judgment": { pal: TU, d: 1.8, size: [192, 232], origin: [96, 172], hit: 0.44, aim: "target", desc: "Judgement: a hammer made of thunder forms over the target and is brought down.",
    paint(p, t, C, o) {
      const form = ease.outBack(seg(t, 0.03, 0.24)), u = ease.inCubic(seg(t, 0.32, 0.44)), hit = seg(t, 0.44, 1), q = 1 - seg(hit, 0.22, 0.45), b = beat(t, 1.8, 18); sigil(p, 0, 0, 36, C, -t * 3, seg(t, 0, 0.25) * (1 - seg(t, 0.55, 0.7)), 5, 2);
      if (hit > 0) { stain(p, 0, 0, 40 * (1 - seg(hit, 0.6, 1)), INK, 0.5); cracks(p, 0, 0, 58 * (1 - seg(hit, 0.6, 0.95)), 12, C[hit < 0.45 ? 3 : 1], 5); }
      if (form > 0.05 && q > 0.05) { const a = lerp(-0.5, 0, seg(t, 0.24, 0.4)) - 0.35 * sin(PI * seg(t, 0.24, 0.36)), y = lerp(-104, -14, u), S = form * (0.4 + 0.6 * q), at = (x, z) => [cos(a) * x * S - sin(a) * z * S, y + sin(a) * x * S + cos(a) * z * S];
        for (let i = 0; i < 5; i++) { const z = rand(b, i, 8) * TAU; bolt(p, ...at(cos(z) * 20, sin(z) * 10), ...at(cos(z) * 44, sin(z) * 30), C, b + i * 5, { w: 1.4, jag: 5, fork: 0 }); }
        tube(p, [at(0, -10), at(0, -58)], 2.6 * S, C, { tone: 2, band: (d) => (floor(d) % 8 < 2 ? C[4] : 0) }); ball(p, ...at(0, -60), 4 * S, 4 * S, C); shape(p, [at(-26, -13), at(-21, -16), at(21, -16), at(26, -13), at(26, 11), at(21, 14), at(-21, 14), at(-26, 11)], (X, Y) => { const lx = ((X * cos(a) + (Y - y) * sin(a)) / S), ly = ((-X * sin(a) + (Y - y) * cos(a)) / S); return Math.abs(lx) > 18 ? (ly < -4 ? C[4] : ly < 6 ? C[3] : C[2]) : ly < -9 ? C[3] : ly > 8 ? C[1] : C[2]; }, C[0]);
        const z = at(0, -1); shape(p, [[2, -9], [-6, 1], [-1, 1], [-3, 9], [6, -2], [1, -2], [4, -9]].map(([m, n]) => [z[0] + m * S, z[1] + n * S]), WHITE, C[1]); p.glow(z[0], z[1], 56, C[2], 0.5); }
      if (hit > 0) { boom(p, 0, 0, hit, 82, C, o); floorRing(p, 0, 0, 56 * ease.outCubic(seg(hit, 0.12, 0.7)), C, 1 - seg(hit, 0.15, 0.7), K); if (hit < 0.45) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; bolt(p, cos(a) * 16, sin(a) * 16 * K, cos(a) * 74, sin(a) * 74 * K - 6, C, b + i, { w: 3 * (1 - hit * 2), jag: 7 }); } dust(p, 0, 0, seg(hit, 0.05, 0.85), 70, undefined, 14, 6); chips(p, 0, 0, seg(hit, 0, 0.75), 14, 70, STONE, 3, 52, 4); }
    } },
};
function abs8(a) { return a === 8 || a === -8; }
