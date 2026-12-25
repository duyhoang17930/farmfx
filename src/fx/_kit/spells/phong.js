// Phong, wind. Wind Track is mint, Wind Coil a sharp teal, Wings of Wind a pale sky blue.
import { loongBody, loongHead } from "./dragons.js";
import { limb, orb, sculpt } from "./sculpt.js";
import { abs, cloud, cos, CREAM, cut, dust, EARTH, ease, floor, floorRing, ghost, hitStar, hold, INK, K, lerp, max, min, PI, pulse, rand, round, seg, shape, sin, soft, sparks, stain, TAU, WHITE, windWing } from "./kit.js";

const COIL = ["#174a52", "#2b7f84", "#52b8ac", "#a4ead0", "#f6fff0"], WING = ["#35518a", "#6b95cc", "#a0cdec", "#d4f2f6", "#ffffff"];
/** A ribbon of wind along f(u) -> [x, y], thickest in the middle; only the part from a to b. */
const gust = (p, f, a, b, w, C, n = 26) => { if (b - a < 0.03) return; const P = Array.from({ length: n + 1 }, (_, i) => f(lerp(a, b, i / n))); for (const [m, c, dy] of [[1, C[2], 0.5], [0.62, C[3], 0], [0.3, C[4], -0.4]]) for (let i = 0; i < n; i++) { const W = w * m * sin(PI * min(1, (i + 0.7) / n)); if (W > 0.5) p.beam(P[i][0], P[i][1] + dy, P[i + 1][0], P[i + 1][1] + dy, W, c); } };

/** Dust kicked up behind running feet. */
const dustRun = (p, t) => cloud(p, Array.from({ length: 8 }, (_, i) => { const v = (t + i / 8) % 1; return [-6 - 50 * v, 1 - 9 * v * rand(i, 2, 1), 5.4 * sin(PI * v) ** 0.7 * (1 - v * 0.4)]; }), CREAM, 5 / 6);

export const PHONG = {
  "swift-wind": { d: 0.8, size: [136, 88], origin: [86, 68], loop: true, aim: "self", desc: "Wings of wind beat at a sprinter's ankles and the air runs off behind in long curling strokes. Faces right.",
    curl(p, t, C, i, y, L, w) { const u = (t + i * 0.27) % 1, e = i % 2 ? -1 : 1, f = (v) => { if (v < 0.6) return [18 - L * v / 0.6, y + 3 * sin(v * 6 + i)]; const a = (v - 0.6) * 13, r = 8.5 * (1 - (v - 0.6) * 1.9), y0 = y + 3 * sin(3.6 + i); return [18 - L - sin(a) * r, y0 - e * (8.5 - cos(a) * r)]; }; gust(p, f, max(0, u * 1.5 - 0.62), min(1, u * 1.5), w, C, 40); },
    back(p, t, C) { for (const [i, y, L] of [[0, -32, 52], [1, -20, 66]]) this.curl(p, t, C, i, y, L, 5.4); windWing(p, -1, -1, -9, 33, 0.35 + 0.75 * pulse(t, 2, 0.12), 0, [C[0], C[0], C[1], C[2], C[3]]); },
    paint(p, t, C) { stain(p, -14, 1, 34, C[1], 0.34, 0.2); dustRun(p, t); for (const [i, y, L] of [[2, -9, 58], [3, 2, 44]]) this.curl(p, t, C, i, y, L, 5.4); windWing(p, -1, 5, -5, 40, 0.35 + 0.75 * pulse(t, 2), 0, C); } },
  "flash-step": { d: 0.7, size: [192, 88], origin: [44, 62], hit: 0.4, aim: "self", desc: "The caster is gone in a blink: an after-image, a streak of wind, and a landing far to the right.",
    paint(p, t, C, o) {
      t *= 0.75; const D = 104, u = ease.outQuart(seg(t, 0.12, 0.3)), g = seg(t, 0.06, 0.42), h = seg(t, 0.28, 0.9);
      if (t < 0.42) ghost(p, 0, 0, (X, Y) => ((floor(Y / 2) * 7 + 90) % 23 > 23 * g ? [t < 0.1 ? C[4] : X < 0 ? C[3] : C[2], 5] : 0)); floorRing(p, 0, 0, 20 * ease.outCubic(seg(t, 0.06, 0.4)), C, 1 - seg(t, 0.08, 0.4), K);
      const a = ease.inQuad(seg(t, 0.26, 0.6)); if (u > a) { for (const [y, w, l] of [[-25, 3, 0.1], [-17, 9, 0], [-9, 4, 0.06], [-3, 2.4, 0.16]]) { const x0 = D * (a + l * (1 - a)), x1 = D * u; if (x1 - x0 > 4) for (const [m, c] of [[1, C[2]], [0.62, C[3]], [0.3, C[4]]]) p.poly([[x0, y], [lerp(x0, x1, 0.75), y - w * m * 0.5], [x1, y], [lerp(x0, x1, 0.75), y + w * m * 0.5]], c); } for (let i = 1; i < 4; i++) { const v = i / 4; if (v > a && v < u) ghost(p, D * v, 0, (X) => [X > 2 ? C[4] : C[3], 1 + i]); } }
      if (h > 0) { if (h < 0.22) ghost(p, D, 0, () => [C[4], h < 0.12 ? 6 : 4]); floorRing(p, D, 0, 30 * ease.outCubic(seg(h, 0, 0.7)), C, 1 - seg(h, 0.05, 0.7), K); dust(p, D, 0, seg(h, 0.02, 0.9), 24, CREAM, 6, 3.6); sparks(p, D, -14, seg(h, 0, 0.6), 9, 28, C, o.seed); }
    } },
  "drifting-shadow": { d: 1.6, size: [128, 84], origin: [64, 62], loop: true, aim: "self", desc: "After-images slide out to both sides and slip back, trailing wind from their heels, so nobody can tell which one is real.",
    image(p, x, s, a, C) { ghost(p, x, 0, (X, Y) => { const f = Y + 8 + 2 * sin(X * 0.9 + x * 0.3); if (f > 0 && (floor(Y) + 60) % 3 < f / 4) return 0; const e = X * s > 3 + (Y > -18 ? -1 : 0); return [e ? C[4] : Y < -17 ? C[3] : C[2], a]; }); },
    back(p, t, C) { stain(p, 0, 0, 44, C[1], 0.34); for (const [s, o] of [[-1, 0], [1, 0.5]]) { const at = (q) => s * 42 * sin(PI * (((t + o + q) % 1 + 1) % 1)) ** 2, x = at(0), v = at(0.01) - at(-0.01), m = Math.sign(v) || s; if (abs(x) < 7) continue; for (const [y, w, l] of [[-24, 3, 12], [-14, 5, 20], [-5, 4, 16]]) { const L = l * min(1, abs(v) / 2); if (L > 3) for (const [z, c] of [[1, C[2]], [0.5, C[4]]]) p.poly([[x - m * 4, y - w * z / 2], [x - m * (4 + L), y], [x - m * 4, y + w * z / 2]], c); } if (abs(at(-0.07) - x) > 5) this.image(p, round(at(-0.07)), m, 2, C); this.image(p, round(x), m, 5, C); } },
    paint(p, t, C) { for (let i = 0; i < 3; i++) { const u = (t + i / 3) % 1; gust(p, (v) => { const a = v * TAU + i * 2.1; return [cos(a) * 25, 1 + sin(a) * 25 * K * 0.8]; }, u * 0.5, u * 0.5 + 0.34 * sin(PI * u) + 0.02, 4.4, C); } } },
  "dragon-twister": { pal: COIL, d: 2, size: [248, 224], origin: [124, 176], hit: 0.3, aim: "target", desc: "Wind spins up into a column and a maned dragon of air climbs round it, dragging the target up with it.",
    paint(p, t, C, o) {
      const k = hold(t, 0.02, 0.24, 0.78, 0.97), H = 112 * k, W = (v) => (8 + 30 * v ** 1.4) * (0.35 + 0.65 * k), X = (v) => 6 * sin(t * 13 - v * 4) * v; stain(p, 0, 0, 34 * k, INK, 0.5); if (k < 0.04) return;
      const head = 0.9 * ease.outQuad(seg(t, 0.1, 0.46)) + 0.06 * seg(t, 0.46, 0.8), LEN = 0.86, N = 72, turn = (v) => v * 12.4 - t * 13, R = (u) => (0.8 + 8.6 * min(1, u * 1.9) ** 0.8 - 1.6 * max(0, u - 0.6)) * k, body = []; for (let i = 0; i <= N; i++) { const v = head - LEN * (1 - i / N); if (v < 0) continue; const a = turn(v), r = W(v) + 8 * k; body.push([X(v) + cos(a) * r, -H * v + sin(a) * r * 0.3 - 2, sin(a), i / N]); }
      const DARK = [C[0], C[0], C[1], C[2], C[3]], BELLY = [CREAM[1], CREAM[2], CREAM[3], CREAM[4], CREAM[4]], runs = []; for (let i = 1; i < body.length; i++) { const f = body[i][2] > 0; if (!runs.length || runs.at(-1).f !== f) runs.push({ f, L: [body[i - 1]] }); runs.at(-1).L.push(body[i]); }
      const dragon = (front) => { for (const { f, L } of runs) if (f === front && L.length > 1) loongBody(p, L.map(([x, y]) => [x, y]), L[0][3], L.at(-1)[3], R, front ? C : DARK, t * 5, { plate: front ? BELLY : DARK, mane: front ? [C[1], C[2], C[3], C[4], C[4]] : DARK, legs: [0.42, 0.82] }); };
      dragon(false);
      // the funnel: bands of air that wind upward, thin at its heart and thick at its edge, torn off along the top
      p.each(-54, -H - 10, 54, 5, (x, y, sx, sy) => { const v = -(y - 2) / H; if (v < 0) return; const q = (x - X(min(1, v))) / W(min(1, v)), z = Math.sqrt(max(0, 1 - q * q)), top = 1 + 0.035 * sin(q * 7 + t * 40) + 0.03 * sin(q * 13 - t * 25); if (abs(q) >= 1 || v > top) return; const b = sin(v * 30 - Math.asin(q) * 1.6 + t * 44 + z * 1.2) + 0.5 * sin(v * 13 - Math.asin(q) * 2.2 + t * 31); p.blendPx(sx, sy, b > 0.95 ? C[4] : b > 0.1 ? C[3] : C[2], (b > 0.95 ? 4 : b > 0.1 ? 3 : 2) / 6 + (abs(q) > 0.82 ? 1 / 6 : 0)); });
      for (let i = 0; i < 9; i++) { const v = 0.06 + i * 0.115, a0 = -t * (15 + (i % 3) * 4) - i * 1.9; gust(p, (u) => { const a = a0 + u * 3.1, s = sin(a); return [X(v) + cos(a) * W(v) * 1.08, -H * v + (s < 0 ? -0.001 : s) * W(v) * 0.3 - 5 * u]; }, 0, 1, 2 + 4 * v, C, 18); }
      dust(p, 0, 0, (t * 2.4) % 1, 40 * k, CREAM, 9, 5); dragon(true);
      if (body.length > 6 && k > 0.3) { const [x, y] = body.at(-1), b = body.at(-6), f = x >= b[0] ? 1 : -1, tilt = max(-0.5, min(0.4, Math.atan2(y - b[1], abs(x - b[0]) + 3))); loongHead(p, x, y - 2 * k, 0.94 * k, f, C, t * 4, { a: tilt * 0.6, bite: 0.55 + 0.35 * pulse(t, 4) }); }
      for (let i = 0; i < 14; i++) { const v = (t * 1.8 + i / 14) % 1, a = v * 12 + i * 2, w = (W(v) + 12) * 1.12; if (sin(a) > -0.2) p.rect(round(cos(a) * w), round(-H * v + sin(a) * w * 0.3), 2, i % 4 ? 1 : 2, i % 3 ? C[4] : EARTH[3]); }
    } },
  "wind-net": { pal: COIL, d: 2.2, size: [144, 128], origin: [72, 92], hit: 0.34, aim: "target", desc: "Threads of wind weave a net overhead; it drops, closes round the target and draws tight.",
    paint(p, t, C, o) {
      const g = ease.outCubic(seg(t, 0.02, 0.22)), u = ease.inQuad(seg(t, 0.22, 0.34)), s = ease.inOutQuad(seg(t, 0.36, 0.5)), q = 1 - ease.inQuad(seg(t, 0.78, 0.97)); stain(p, 0, 0, 34 * hold(t, 0.1, 0.34, 0.75, 0.97), C[0], 0.34); if (q < 0.04) return;
      const top = lerp(-78, -46, u) + 6 * s, R = lerp(44, 40, u) * g * (1 - 0.42 * s) * (1 + 0.04 * pulse(t, 7)) * (0.3 + 0.7 * q), H = lerp(12, 46, u) - 4 * s, at = (a, v) => { const r = R * (u < 0.1 ? v : sin(min(1, v * 0.96 + 0.04) * PI / 2)); return [cos(a) * r, top + H * (1 - cos(v * PI / 2)) * 1 + sin(a) * r * K]; };
      for (const front of [false, true]) { for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 1.2 * (1 - s); if (sin(a) >= 0 !== front) continue; for (let j = 0; j < 8; j++) { p.line(...at(a, j / 8), ...at(a + 0.12, (j + 1) / 8), front ? C[4] : C[2]); } const e = at(a + 0.96, 1); if (front) { p.circle(e[0], e[1], 2, C[3]); p.px(e[0] - 1, e[1] - 1, WHITE); } }
        for (const v of [0.25, 0.5, 0.75, 1]) for (let i = 0; i < 36; i++) { const a = i * TAU / 36; if (sin(a) >= 0 !== front) continue; const w = 1.4 * sin(v * 9 + i * 1.05 + t * 30); p.line(...at(a, v + w * 0.01), ...at(a + TAU / 36, v), front ? C[3] : C[1]); } }
      gust(p, (v) => { const a = v * TAU * 1.5 + t * 14; return [cos(a) * R * 1.12, -4 - 22 * v + sin(a) * R * 0.4]; }, 0, seg(t, 0.3, 0.5) * q, 3.4, C, 40); floorRing(p, 0, 0, 46 * ease.outCubic(seg(t, 0.34, 0.56)), C, 1 - seg(t, 0.36, 0.56), K); dust(p, 0, 0, seg(t, 0.34, 0.66), 42, CREAM, 8, 4); hitStar(p, 0, -20, 26, seg(t, 0.48, 0.58), C); sparks(p, 0, -20, seg(t, 0.8, 1), 14, 38, C, o.seed);
    } },
  "rending-gale": { pal: COIL, d: 1.4, size: [200, 152], origin: [109, 92], hit: 0.12, aim: "target", desc: "Blades of wind tear through the target from every side, and the wounds open after they have passed.",
    paint(p, t, C, o) {
      const D = [C[0], C[1], C[1], C[2], C[3]]; stain(p, 0, 0, 30 * hold(t, 0, 0.2, 0.7, 0.95), INK, 0.33);
      for (let i = 0; i < 11; i++) { const a0 = 0.05 + i * 0.052, u = seg(t, a0, a0 + 0.13), a = i * 2.05 + 0.3, x = 11 * (rand(i, 1, 2) - 0.5), y = -18 + 16 * (rand(i, 2, 2) - 0.5); if (u > 0 && u < 1) { const d = lerp(-66, 66, ease.inOutQuad(u)), X = x + cos(a) * d, Y = y + sin(a) * d * 0.62; const b = Math.atan2(sin(a) * 0.62, cos(a)); shape(p, [[14, 0], [4, -8], [-10, -13], [-3, -4], [-1, 0], [-3, 4], [-10, 13], [4, 8]].map(([m, n]) => [X + cos(b) * m - sin(b) * n, Y + sin(b) * m + cos(b) * n]), (m, n) => { const q = (m - X) * cos(b) + (n - Y) * sin(b); return q > 5 ? C[4] : q > 0 ? C[3] : C[2]; }, C[0]); for (const s of [-1, 0, 1]) p.line(X - cos(b) * 14 - sin(b) * s * 7, Y - sin(b) * 14 + cos(b) * s * 7, X - cos(b) * 34 - sin(b) * s * 7, Y - sin(b) * 34 + cos(b) * s * 7, C[3]); }
        const v = seg(t, a0 + 0.07, a0 + 0.36); cut(p, x, y, Math.atan2(sin(a) * 0.62, cos(a)), 58, 4.6, v, v > 0.5 ? D : C); }
      const h = seg(t, 0.64, 1); hitStar(p, 0, -18, 46, seg(h, 0, 0.4), C, 10); sparks(p, 0, -18, seg(h, 0, 0.8), 20, 62, C, o.seed); floorRing(p, 0, 0, 54 * ease.outCubic(seg(h, 0, 0.7)), C, 1 - seg(h, 0.05, 0.75), K); dust(p, 0, 0, seg(h, 0.03, 0.95), 44, CREAM, 8, 4);
    } },
  "soaring-wings": { pal: WING, d: 1.2, size: [200, 128], origin: [100, 90], loop: true, aim: "self", desc: "Great wings of wind beat at the flyer's back while the air streams down below. Draw the flyer lifted a little.",
    back(p, t, C) { const f = pulse(t), y = -21 - 2 * f; p.glow(0, y, 50, C[2], 0.3); for (const s of [-1, 1]) windWing(p, s, s * 4, y, 58, f, 0, C); },
    paint(p, t, C) {
      stain(p, 0, 2, 15 + 2 * pulse(t), INK, 0.33); for (let i = 0; i < 6; i++) { const v = (t + i / 6) % 1, x = (i - 2.5) * 10; gust(p, (u) => [x + 5 * sin(u * 3 + i), -4 + 14 * v + u * 9], 0, 1, 2.6 * sin(PI * v), C, 8); }
      floorRing(p, 0, 3, 12 + 24 * t, C, 1 - t, K); for (let i = 0; i < 4; i++) { const v = (t + i / 4) % 1, s = i % 2 ? 1 : -1, x = s * (30 + 12 * rand(i, 1, 1)) + 5 * sin(v * 6), y = -34 + 36 * v, k = sin(PI * v); if (k > 0.3) { p.line(x - 2, y + 1, x + 2, y - 1, C[4]); p.line(x - 1, y + 2, x + 2, y, C[2]); } }
    } },
  "guardian-wings": { pal: WING, d: 1.6, size: [120, 112], origin: [60, 82], loop: true, aim: "self", desc: "The wings fold forward round the body and turn blows aside, a slow wind circling them.",
    back(p, t, C) { stain(p, 0, 1, 32, C[2], 0.34, 0.4); for (let i = 0; i < 2; i++) gust(p, (v) => { const a = PI + v * PI; return [cos(a + 0.001) * 38, -12 - i * 16 + sin(a) * 9]; }, 0, 1, 2, [C[0], C[0], C[1], C[2], C[3]]); p.glow(0, -20, 44, C[2], 0.35 + 0.08 * pulse(t)); },
    paint(p, t, C) {
      const b = pulse(t); for (const s of [-1, 1]) windWing(p, s, s * (3 + b), -24 - 0.6 * b, 52, 0, 1, C); for (let i = 0; i < 2; i++) { const u = (t + i / 2) % 1; gust(p, (v) => { const a = v * PI; return [cos(a) * 41, -8 - i * 17 + sin(a) * 11]; }, max(0, u * 1.3 - 0.3), min(1, u * 1.3), 3.4, C); }
    } },
  "thousand-wind-spikes": { pal: WING, d: 2, size: [328, 152], origin: [97, 112], hit: 0.34, aim: "aimed", desc: "Wings open behind the caster and every feather becomes an awl of wind, pouring to the right in a storm.",
    back(p, t, C) { const k = hold(t, 0, 0.16, 0.66, 0.85); if (k > 0.08) for (const s of [-1, 1]) windWing(p, s, s * 4, -22, 56 * k, 0.6 + 0.3 * pulse(t, 5), 0, C); },
    paint(p, t, C, o) {
      const N = 58, awl = (x, y, l, w) => { p.poly([[x + l * 0.4, y], [x - l * 0.2, y - w - 1], [x - l * 0.8, y], [x - l * 0.2, y + w + 1]], C[1]); p.poly([[x + l * 0.36, y], [x - l * 0.2, y - w], [x - l * 0.7, y], [x - l * 0.2, y + w]], C[3]); p.line(x - l * 0.6, y - 1, x + l * 0.3, y, C[4]); };
      for (let i = 0; i < N; i++) { const big = i % 7 === 0, a0 = 0.16 + 0.48 * i / N, y0 = -74 + 78 * rand(i, 1, 5), x0 = -34 + 44 * rand(i, 2, 5), w = seg(t, a0 - 0.12, a0), u = seg(t, a0, a0 + 0.17), l = big ? 34 : 18; if (w <= 0) continue; const yE = lerp(y0, -20 + 42 * (rand(i, 3, 5) - 0.5), 0.75), xE = 162 + 24 * rand(i, 4, 5); if (u <= 0) { awl(x0, y0, l * 0.7 * ease.outBack(w), big ? 2.6 : 1.4); continue; } if (u < 1) { const e = u * u, x = lerp(x0, xE, e), y = lerp(y0, yE, ease.outQuad(u)); p.line(x - l * 0.8 - 26 * u, y, x - l * 0.7, y, C[2]); awl(x, y, l, big ? 3.4 : 1.7); continue; } const v = seg(t, a0 + 0.17, a0 + 0.3); sparks(p, xE, yE, v, big ? 8 : 5, big ? 26 : 13, C, i, 0.8); }
      const h = hold(t, 0.32, 0.4, 0.78, 0.92); if (h > 0) { stain(p, 172, 0, 34 * h, INK, 0.33); for (let i = 0; i < 3; i++) { const v = (t * 5 + i / 3) % 1; floorRing(p, 172, 0, 10 + 30 * v, C, (1 - v) * h, K); } p.glow(172, -20, 40, C[3], 0.4 * h); } hitStar(p, 174, -20, 48, seg(t, 0.8, 0.92), C, 10); dust(p, 172, 0, seg(t, 0.8, 1), 40, CREAM, 8, 5);
    } },
};
