// Full-screen transitions. Each covers the screen its own way and is flat colour throughout: covered or not, or one of
// the six even steps of translucency, never a dithered fade. A two-way one is fully covered from 42% to 58% of its
// length, round the sceneSwap cue; a closing one ends covered, an opening one starts so. Options width and height
// stretch it to the game's own screen; focusX and focusY aim the ones that have a centre.
import { clamp, ease, hex, noise2, rand, seg, TAU } from "../../core/index.js";
import { asset } from "./art.js";
import { twinkle } from "./sprite.js";
import { clip } from "./weather.js";

const { abs, floor, hypot, max, min, round, sin, cos, sqrt, atan2, PI } = Math;
const INK = ["#1a1626", "#2b2740", "#4b4a70", "#8b92b8", "#e8ecf4"], DUSK = ["#1b1a3a", "#38305e", "#6a4684", "#b8648c", "#f0946c", "#ffc870", "#fff0b0"].map(hex);
const BIOMES = [["#3f7a3c", "#5c9c48", "#8cc25c"], ["#c49a58", "#e0bf78", "#f6e0a4"], ["#9cbcd4", "#cfe2ec", "#ffffff"], ["#2f7f9c", "#46a5bd", "#8fdcdc"], ["#5a3a4a", "#7c4c50", "#d8643c"]].map((r) => r.map(hex));
const SEASONS = [["#d8809c", "#f4b4c0", "#fff0f0"], ["#3f8a48", "#68b450", "#d4ec78"], ["#b0502c", "#dc8038", "#ffcc60"], ["#7ca4c8", "#b8d4e8", "#ffffff"]].map((r) => r.map(hex));
const MOTIF = [[".##.##.", "###.###", ".##o##.", "..ooo..", ".##o##.", "###.###", ".##.##."], ["....###", "..####.", ".###o#.", ".##o##.", ".#o##..", ".o##...", "o......"],
  ["...#...", ".#.#.#.", ".#####.", "###o###", ".##o##.", "...o...", "...o..."], ["...#...", ".#.#.#.", "..###..", "###o###", "..###..", ".#.#.#.", "...#..."]];

let level = 6; // how opaque the pixel being shaded is, in sixths
/** Shade the whole screen: fn(x, y) in whole pixels returns a colour, or 0 to leave the scene showing. */
function fill(p, S, fn) {
  p.each(-S.w, -S.h, S.w, S.h, (x, y, sx, sy) => { level = 6; const c = fn(floor(x), floor(y)); if (c) level >= 6 ? p.put(sx, sy, c) : level > 0 && p.blendPx(sx, sy, c, level / 6); });
}
const checker = (x, y) => (x + y) & 1;
const tri = (u) => abs((((u % 1) + 1) % 1) * 2 - 1);
/** Signed distance to a heart s px tall centred on the origin, y down. */
function heartAt(x, y, s) {
  const X = abs(x) / s, Y = 0.55 - y / s;
  if (X + Y > 1) return (hypot(X - 0.25, Y - 0.75) - 0.35355) * s;
  const m = max(X + Y, 0) / 2; return sqrt(min(X * X + (Y - 1) ** 2, (X - m) ** 2 + (Y - m) ** 2)) * (X > Y ? 1 : -1) * s;
}
/** A sky full of cumulus as tones 1..4: heaps of puffs, the nearer (lower) ones over the farther, each lit along its crown
 *  and lost in the next one's shadow. It repeats every BANK_W by BANK_H, is made once per seed and read as heap(x, y, seed). */
const BANK_W = 256, BANK_H = 144, banks = new Map();
function bank(seed) {
  let B = banks.get(seed); if (B) return B;
  B = new Uint8Array(BANK_W * BANK_H).fill(2); if (banks.size > 8) banks.clear(); banks.set(seed, B);
  const puff = (cx, cy, r) => { for (let y = floor(cy - r); y <= cy + r * 0.8; y++) for (let x = floor(cx - r); x <= cx + r; x++) {
    const u = (x + 0.5 - cx) / r, v = (y + 0.5 - cy) / r, d = hypot(u, v); if (d >= 1) continue;
    const l = hypot(u + 0.3, v + 0.62), k = ((y + BANK_H * 2) % BANK_H) * BANK_W + ((x + BANK_W * 2) % BANK_W); if (v > 0.35 && d > 0.8) continue; B[k] = l < 0.5 ? 4 : l < 1.02 ? 3 : l < 1.38 ? 2 : 1; } };
  for (let turn = 0; turn < 2; turn++) for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) {
    const n = j * 6 + i, x = (i + 0.5 * (j & 1) + 0.5 * rand(n, 1, seed)) * BANK_W / 6, y = j * 18 + 9 * rand(n, 2, seed), r = 13 + 11 * rand(n, 3, seed);
    // buds along the shoulders, then the body, then small ones on its face
    for (let q = 0; q < 6; q++) { const a = PI * (1.02 + q * 0.19); puff(x + cos(a) * r * 1.15, y + sin(a) * r * 0.62, r * (0.36 + 0.3 * rand(n, q + 10, seed))); }
    puff(x, y, r); for (let q = 0; q < 4; q++) puff(x + (q - 1.5) * r * 0.75, y + r * (0.3 + 0.3 * rand(n, q + 20, seed)), r * (0.3 + 0.28 * rand(n, q + 30, seed)));
  }
  return B;
}
const heap = (x, y, seed) => { const B = bank(seed), X = ((floor(x) % BANK_W) + BANK_W) % BANK_W, Y = ((y % BANK_H) + BANK_H) % BANK_H; return B[Y * BANK_W + X]; };
const rim = (d, C) => (d < 2 ? C[3] : d < 5 ? C[2] : d < 9 ? C[1] : C[0]);
/** A line of text on a slanted ribbon, big if it fits. slide: px off to the side. */
function banner(p, S, text, C, y, slide, lit) {
  const str = String(text).slice(0, 24); if (!str) return;
  const k = p.measure(str, { scale: 2 })[0] < S.W - 16 ? 2 : 1, hh = 6 * k;
  p.each(-S.w, y - hh - 8, S.w, y + hh + 8, (x, Y, sx, sy) => { const d = abs(floor(Y - y - x * -0.06)); if (d <= hh) p.put(sx, sy, d === hh ? lit : d === hh - 1 ? C[1] : C[0]); });
  p.text(str, slide, y - 2.5 * k, lit, { align: "center", scale: k, shadow: C[2] });
}
/** Values at given moments, eased between. */
function keys(t, list) { for (let i = 1; i < list.length; i++) if (t <= list[i][0]) { const [a, u] = list[i - 1], [b, v] = list[i]; return u + (v - u) * ease.inOutCubic((t - a) / (b - a)); } return list.at(-1)[1]; }

// paint(p, S, C): S = { t, A cover 0..1, on / off the way in and out 0..1, w, h half size, W, H, cx, cy focus, far, seed, text }
function fade(p, S, C) { fill(p, S, (x, y) => { level = clamp(floor(S.A * 8 - (1 - hypot(x / S.w, y / S.h) / 1.42) * 2), 0, 6); return C[0]; }); }
function iris(p, S, C) {
  // it stops for a beat on whoever is in the middle, then snaps shut
  const u = S.dir > 0 ? S.t : 1 - S.t, r = u < 0.6 ? 15 + (S.far - 15) * (1 - ease.inOutCubic(u / 0.6)) : u < 0.76 ? 15 - 1.5 * sin(seg(u, 0.6, 0.76) * PI) : 15 * (1 - ease.inQuad(seg(u, 0.76, 0.9)));
  fill(p, S, (x, y) => { const d = hypot(x + 0.5 - S.cx, y + 0.5 - S.cy) - r; return d < 0 && r > 0.5 ? 0 : r > 0.5 ? rim(d, C) : C[0]; });
}
function heartIris(p, S, C) {
  const dies = S.dir > 0, u = dies ? S.t : 1 - S.t, big = 3 * (S.W + S.H), s = u < 0.55 ? 26 + big * (1 - ease.outCubic(u / 0.55)) ** 1.5 : 26 + 3 * max(0, sin(seg(u, 0.55, 0.68) * TAU * 1.5));
  const solid = u >= 0.62, crack = dies ? seg(u, 0.7, 0.93) : 0, gone = u > 0.93 || (!dies && u > 0.86), H = dies ? ["#6a1f3a", "#c0344c", "#ff7a74"].map(hex) : [C[2], C[3], C[4]];
  fill(p, S, (x, y) => {
    const X = x + 0.5 - S.cx, Y = y + 0.5 - S.cy; if (!solid) { const d = heartAt(X, Y, s); return d < 0 ? 0 : rim(d, C); } if (gone) return C[0];
    for (const k of [-1, 1]) { const px = X - k * (crack ? 1 + crack * 9 : 0), py = Y - crack * crack * 40 - (crack ? k : 0), e = tri(py / 7) * 4 - 2; if (dies && crack && (px - e) * k < 0) continue; const d = heartAt(px, py, s); if (d < 0) return d > -1.6 ? H[0] : px < -2 && py < -3 && d < -3 ? H[2] : H[1]; }
    const d = heartAt(X, Y, s); return crack ? C[0] : d < 3 ? C[2] : d < 6 ? C[1] : C[0];
  });
}
/** The land under the sky: far hills, then a near ridge with a wood on it. 0 where there is only sky, else a tone + 1. */
function ground(x, y, S, dir) {
  const up = S.h - y, day = dir > 0 && S.t > 0.45 ? 1 : 0, near = 9 + 5 * sin(x / 31 + 2) + 2 * sin(x / 11), far = 21 + 6 * sin(x / 23 + 0.6) + 3 * sin(x / 9 + 1);
  const i = floor(x / 7), h = 7 + 9 * rand(i + 50, 3, S.seed), q = abs(x - i * 7 - 3.5), v = up - near + 2; if (up < near || (rand(i + 50, 4, S.seed) > 0.3 && v < h && q < 0.6 + (1 - v / h) * 3.4 * (0.6 + 0.4 * ((v / 3.2) % 1 < 0.6 ? 1 : 0.4)))) return 1;
  return up < far ? (up > far - 1.2 ? 3 + day : 2 + day) : 0;
}
/** Long flat clouds, lit along the side the light is on. 0 for none, else the tone to use. */
function drift(x, y, S, i) {
  for (let k = 0; k < 5; k++) {
    const w = 26 + 22 * rand(k, 11, S.seed), W = S.W + 120, cx = ((rand(k, 12, S.seed) * W + S.t * (14 + 10 * k)) % W) - W / 2, cy = -S.h * 0.72 + k * S.H * 0.15, u = (x - cx) / w; if (abs(u) >= 1) continue;
    const top = (1 - u * u) * (5 + 2.5 * sin((x - cx) / 4.2 + k) + 2 * sin((x - cx) / 7 + k * 2)), v = cy - y; if (v < top && v > -1.6 * (1 - u * u)) return v > top - 1.6 ? min(6, i + 2) : min(6, i + 1);
  }
  return 0;
}
function sky(dir) { return (p, S, C) => {
  // the whole sky slides over the screen while its colours move on by three bands
  const D = DUSK, top = S.h - S.on * (S.H + 14), bot = S.h + 14 - S.off * (S.H + 28), rise = dir > 0 ? 1 - ease.outCubic(seg(S.t, 0.2, 0.7)) : 1 - ease.outCubic(seg(S.t, 0.2, 0.65)), sy = dir > 0 ? S.h * 0.15 + rise * S.h * 1.3 : -S.h * 0.2 - rise * S.h * 1.2;
  fill(p, S, (x, y) => {
    const Y = dir > 0 ? y : -1 - y, e = 3 * sin(x / 13 + 1) + 2 * sin(x / 6), a = Y - top - e, b = bot + e - Y; if (a < 0 || b <= 0) return 0; if (a < 1 || b <= 1) return D[dir > 0 ? 6 : 3];
    const d = hypot(x + 0.5, y + 0.5 - sy), hill = d < 30 && ground(x, y, S, dir); if (hill) return D[hill - 1];
    if (dir > 0) { if (d < 13) return D[6]; if (d < 15) return D[5]; const q = (atan2(y - sy, x) / TAU) * 12 + S.t * 2; if (d < 27 && d > 17 && tri(q) < 0.45 * (1 - (d - 17) / 14)) return D[5]; }
    else { if (d < 12) return hypot(x - 5, y + 3 - sy) < 10 ? D[1] : D[6]; if (d < 17) return D[1]; }
    const f0 = (y + S.h) / S.H, v = dir > 0 ? f0 * 3.4 + S.t * 2.6 : f0 * (4.4 - 4.6 * S.t) + max(0, 1.8 - 4.4 * S.t), i = clamp(floor(v), 0, 6), f = v - floor(v);
    const land = ground(x, y, S, dir); if (land) return D[land - 1]; const c = drift(x, y, S, i); return D[c || (f > 0.93 && checker(x, y) ? min(6, i + 1) : i)];
  });
  if (dir < 0 && S.on > 0.9 && S.off < 0.1) for (let i = 0; i < 22; i++) { const x = (rand(i, 1, S.seed) - 0.5) * S.W, y = -S.h + rand(i, 2, S.seed) * S.H * 0.7; if (hypot(x, y - sy) > 20) twinkle(p, x, y, 0.6 + 1.6 * max(0, sin((S.t * 2 + rand(i, 3, S.seed)) * TAU)), D[4], D[6]); }
}; }
function crossfade(p, S, C) {
  // a cloud bank blows through: it comes in as wisps, closes over, and tears open again
  fill(p, S, (x, y) => { const n = noise2(x / 30 + S.t * 1.4, y / 15, S.seed) * 0.8 + noise2(x / 10 + S.t * 2, y / 6, S.seed + 4) * 0.3, q = S.A * 3.6 - 1.8 + n; level = q > 0.5 ? 6 : q > 0.34 ? 4 : q > 0.2 ? 2 : 0; return level ? C[q < 0.62 ? 4 : heap(x + S.t * 44, y, S.seed)] : 0; });
}
function dissolve(p, S, C) { fill(p, S, (x, y) => { const i = floor(x / 8), j = floor(y / 8), g = clamp((S.A * 1.4 - rand(i + 40, j + 40, S.seed)) / 0.4), d = max(abs(x - i * 8 - 3.5), abs(y - j * 8 - 3.5)); return d < g * 4 ? (g < 0.6 ? C[3] : g < 1 ? C[2] : (i + j) & 1 ? C[0] : C[1]) : 0; }); }
function wipe(p, S, C) {
  const rows = S.H / 8, N = S.W / 8 + rows * 0.5;
  fill(p, S, (x, y) => { const i = floor((x + S.w) / 8), j = floor((y + S.h) / 8), pos = i + j * 0.5 + rand(j, 3, S.seed), a = S.on * (N + 5) - pos, b = S.off * (N + 5) - pos; if (a <= 0 || b >= 3) return 0; const s = b > 0 ? 3 - b : a; return s < 1 ? C[4] : s < 2 ? C[3] : s < 3 ? C[2] : C[0]; });
}
function diamonds(p, S, C) {
  fill(p, S, (x, y) => { const i = floor(x / 16), j = floor(y / 16), pos = (i * 16 + S.w + (j * 16 + S.h) * 0.6) / (S.W + S.H * 0.6), g = min(clamp(S.on * 2.1 - pos), 1 - clamp(S.off * 2.1 - pos)), d = abs(x - i * 16 - 7.5) + abs(y - j * 16 - 7.5); return d < g * 16 ? (g < 1 && d > g * 16 - 2 ? C[3] : g < 1 && d > g * 16 - 4 ? C[2] : (i + j) & 1 ? C[0] : C[1]) : 0; });
}
function blinds(p, S, C) { fill(p, S, (x, y) => { const j = floor((y + S.h) / 12), r = (y + S.h) - j * 12, u = j / (S.H / 12), g = min(clamp(S.on * 1.6 - u * 0.6), 1 - clamp(S.off * 1.6 - u * 0.6)) * 12; return r >= round(g) ? 0 : r === 0 ? C[3] : r >= round(g) - 1 ? C[0] : r < 4 ? C[2] : C[1]; }); }
function seasons(p, S) {
  const K = S.w + S.h * 0.5, at = (x, y) => (x + y * 0.5 + K) / (2 * K);
  fill(p, S, (x, y) => {
    const lobe = 5 * abs(sin(y / 7)), u = at(x - lobe, y), a = S.on * 1.15 - u, b = u - (S.off * 1.2 - 0.1); if (a < 0 || (S.off > 0 && b < 0)) return 0; const v = clamp(u, 0, 0.999) * 4, i = floor(v), R = SEASONS[i];
    if (a < 0.012 || (S.off > 0 && b < 0.012)) return R[2]; if (v - i < 0.05) return R[2]; if (v - i < 0.13) return R[0];
    const gx = floor((x + 200 + S.t * 14) / 18), gy = floor((y + 200) / 14), mx = floor(x + 200 + S.t * 14) - gx * 18 - (gy & 1 ? 8 : 1), my = y + 200 - gy * 14 - 3, m = MOTIF[i][my]?.[mx]; return m === "#" ? R[2] : m === "o" ? R[0] : R[1];
  });
}
function biome(p, S) {
  fill(p, S, (x, y) => { const X = x + 0.5 - S.cx, Y = y + 0.5 - S.cy, u = X / 20 + Y / 10, v = Y / 10 - X / 20, i = floor(u), j = floor(v), fu = u - i - 0.5, fv = v - j - 0.5, mx = (i - j) * 10, my = (i + j + 1) * 5, o = hypot(mx, my * 1.4) / (S.far * 1.25) + rand(i, j, S.seed) * 0.15, g = min(clamp((S.on * 1.45 - o) / 0.3), 1 - clamp((S.off * 1.45 - o) / 0.3)), d = max(abs(fu), abs(fv)) * 2;
    if (d >= g) return 0; const R = BIOMES[floor(clamp(noise2(mx / 46, my / 24, S.seed + 2) * 0.9 + 0.5, 0, 0.99) * 5)]; return g < 1 && d > g - 0.25 ? R[2] : fu < -0.38 || fv < -0.38 ? R[2] : fu > 0.38 || fv > 0.38 ? R[0] : R[1]; });
}
function island(p, S, C) {
  // two banks of cloud meet, then blow open round the new island
  const lobes = (v, k) => 7 * abs(sin(v / 8 + k * 1.3)) + 4 * abs(sin(v / 4.3 + k)), open = ease.inOutCubic(S.off) * (S.far + 34), gap = (1 - S.on) * (S.w + 36) - 14;
  const puffs = (x, y) => C[heap(x + S.t * 26, y, S.seed)];
  const tone = (d) => (d < 0 ? 0 : d < 2 ? C[4] : d < 8 ? C[3] : 0);
  fill(p, S, (x, y) => {
    for (let k = 2; k >= 0; k--) { const d = S.off > 0 ? (hypot(x - S.cx, (y - S.cy) * 1.3) - open + 30 - k * 9 - lobes(atan2(y - S.cy, x - S.cx) * 26, k)) : abs(x + 0.5) - gap - lobes(y + (x < 0 ? 40 : 0), k) - k * 9 + 9; if (d < 0) continue; const c = tone(d); if (c || k === 0 || k === 2) return c || puffs(x, y); }
    return 0;
  });
  if (S.off > 0) for (let i = 0; i < 14; i++) { const a = rand(i, 1, S.seed) * TAU, r = open * (0.3 + 0.6 * rand(i, 2, S.seed)); twinkle(p, S.cx + cos(a) * r, S.cy + sin(a) * r * 0.7, 3 * sin(PI * clamp(S.off * 1.5 - rand(i, 3, S.seed) * 0.5)), DUSK[5], DUSK[6]); }
}
function doors(p, S, C) {
  // two slabs of masonry: they grind in, hit, bounce a pixel or two, and the dark comes down over them
  const u = S.dir > 0 ? S.t : 1 - S.t, shut = u < 0.5 ? ease.inQuad(u / 0.5) : 1, bounce = S.dir > 0 && u > 0.5 ? 3 * abs(sin(seg(u, 0.5, 0.66) * PI)) : 0, gap = round((1 - shut) * (S.w + 1) + bounce), shake = S.dir > 0 && u > 0.5 && u < 0.62 ? (floor(u * 60) & 1 ? 1 : -1) : 0, dark = clamp(floor(seg(u, 0.72, 0.9) * 7), 0, 6);
  fill(p, S, (x, y0) => {
    const y = y0 + shake, k = x < 0 ? -1 : 1, d = (k > 0 ? x : -1 - x) - gap; if (d < 0) return 0; if (dark >= 6) return C[0]; let c;
    if (d < 7) c = d === 0 ? C[0] : d === 1 ? C[k > 0 ? 4 : 3] : d === 6 ? C[0] : (y + 400) % 14 === 6 && d === 4 ? C[4] : (y + 400) % 14 === 7 && d === 4 ? C[0] : C[2]; // the iron edge and its rivets
    else { const j = floor((y + 400) / 11), r = (y + 400) % 11, q = d + (j & 1 ? 9 : 0), i = floor(q / 18), s = q % 18, n = rand(i + 9, j, S.seed + k); c = r === 0 || s === 0 ? C[0] : r === 1 || s === (k > 0 ? 1 : 17) ? C[3] : r === 10 || s === (k > 0 ? 17 : 1) ? C[1] : n > 0.72 ? C[3] : n < 0.25 ? C[1] : C[2]; if (rand(x + 200, y + 200, S.seed) > 0.97) c = C[1]; }
    const R = hypot(d - 17, y); if (R < 9 && R > 5.5) c = R > 8 || R < 6.2 ? C[0] : d < 17 ? DUSK[5] : DUSK[4]; return dark ? mixTo(c, C[0], dark / 6) : c;
  });
  if (S.dir > 0 && u > 0.5 && u < 0.8) { const q = seg(u, 0.5, 0.8); for (let i = 0; i < 16; i++) { const k = i & 1 ? 1 : -1; p.disc(k * (3 + q * 26 * rand(i, 1, S.seed)), -S.h + ((i + 0.5) / 16) * S.H - q * 5, (2 + 4 * rand(i, 2, S.seed)) * (1 - q) + 0.6, C[4], 4 / 6); } }
  if (S.dir < 0 && gap > 0 && gap < S.w * 0.6) p.each(-gap - 8, -S.h, gap + 8, S.h, (x, y, sx, sy) => { const d = abs(x) - gap; if (d > 0 && d < 8) p.add(sx, sy, DUSK[5], (d < 3 ? 5 : 2) / 16); });
}
const mixTo = (a, b, k) => { let r = 0xff000000; for (const s of [0, 8, 16]) r |= round(((a >>> s) & 255) * (1 - k) + ((b >>> s) & 255) * k) << s; return r >>> 0; };
function teleport(p, S, C) {
  const range = S.far; fill(p, S, (x, y) => { const X = x + 0.5 - S.cx, Y = y + 0.5 - S.cy, r = hypot(X, Y), v = (((atan2(Y, X) / TAU) * 5 + r / 42 - S.t * 5) % 1 + 1) % 1, reach = clamp(S.A * 2 - (1 - r / range)), e = reach - v; if (e <= 0 && reach < 1) return 0; const d = reach < 1 ? e : 9, core = r < 16 * S.A ** 3; if (core) return r < 9 * S.A ** 3 ? C[4] : C[3]; if (d < 0.07) return C[4]; if (d < 0.18) return C[3]; return v < 0.1 ? C[3] : v < 0.36 ? C[2] : v < 0.7 ? C[1] : C[0]; });
  for (let i = 0; i < 18; i++) { const u = (S.t * 2 + rand(i, 1, S.seed)) % 1, a = rand(i, 2, S.seed) * TAU + u * 2, r = range * 0.9 * (S.t < 0.5 ? 1 - u : u); p.rect(S.cx + cos(a) * r, S.cy + sin(a) * r, 2, 2, C[4]); }
}
function bossIn(p, S, C) {
  const gap = (1 - (S.off > 0 ? 1 - ease.inQuad(S.off) : ease.inQuad(S.on))) * (S.h + 34), jolt = S.on === 1 && S.t < 0.5 ? (floor(S.t * 90) & 1 ? 1 : -1) : 0;
  fill(p, S, (x, y) => { const seam = -x * 0.2 + tri(x / 26) * 12 - 6 + jolt, d = abs(y + 0.5 - seam) - gap; if (d < 0) return 0; if (gap > 0.5) { if (d < 2) return C[4]; if (d < 5) return C[3]; if (d < 8) return C[2]; } const a = atan2(y - S.cy, x - S.cx) / TAU + 1, q = floor(a * 44), r = hypot((x - S.cx) * 0.62, y - S.cy); return r > 20 + 26 * rand(q, floor(S.t * 14), S.seed) && q & 1 ? (rand(q, 5, S.seed) > 0.6 ? C[2] : C[1]) : C[0]; });
  if (S.on === 1 && S.off < 0.3) banner(p, S, S.text, C, S.cy + jolt, round(-S.W * (1 - ease.outCubic(seg(S.t, 0.34, 0.44))) + S.W * ease.inQuad(S.off / 0.3)), C[4]);
}
function bossOut(p, S, C) {
  const R = S.far + 6, a0 = ease.outCubic(S.on) * R, b0 = ease.inQuad(S.off) * R, Q = [C[0], C[1], C[1], C[3], C[4]];
  fill(p, S, (x, y) => { const X = x + 0.5 - S.cx, Y = y + 0.5 - S.cy, r = hypot(X, Y), v = tri((atan2(Y, X) / TAU) * 14 + S.t * 1.5), z = v < 0.5 ? 6 : 0, a = a0 - r + z - 6 * (1 - S.on), b = r - b0; if (a < 0 || (S.off > 0 && b < 0)) return 0; if (a < 3 || (S.off > 0 && b < 3)) return C[4]; const core = 30 * sin(PI * clamp(S.t)); return r < core * 0.7 ? C[4] : r < core ? hex("#fff6c8") : v < 0.5 ? C[3] : C[2]; });
  if (S.on > 0.6 && S.off < 0.3) banner(p, S, S.text, Q, S.cy, round(S.W * ease.inQuad(S.off / 0.3)), C[4]);
  for (let i = 0; i < 40; i++) { const u = seg(S.t, 0.25 + 0.15 * rand(i, 1, S.seed), 1), x = (rand(i, 2, S.seed) - 0.5) * S.W * (0.5 + u), y = -20 - 60 * u + 170 * u * u - 30 * rand(i, 3, S.seed); if (u > 0 && u < 1) p.rect(x + 3 * sin(u * 9 + i), y, 3, 1 + abs(round(2 * sin(u * 14 + i))), [SEASONS[0][0], BIOMES[3][1], C[4], SEASONS[1][0]][i % 4]); }
}
function curtain(p, S, C) {
  const A = S.A, w = S.w + 6, drop = round(ease.outCubic(clamp(A * 2)) * 15);
  fill(p, S, (x, y) => {
    const lob = 4 * abs(sin(((x + S.w) / 16) * PI)), v = y + S.h - drop - lob + 4; if (v < 0 && y + S.h < drop + lob) { const e = drop + lob - (y + S.h); return e < 2 ? DUSK[5] : e < 3 ? DUSK[4] : tri((x + S.w) / 16) > 0.6 ? C[3] : C[2]; }
    const k = x < 0 ? -1 : 1, d0 = k > 0 ? x : -1 - x, sag = (1 - A) * 14 * sin(clamp((y + S.h) / S.H) * PI), d = d0 - (1 - A) * w - sag; if (d < 0) return 0; const hem = S.h - 1 - y; if (v < 3) return C[0];
    const f = sin((d / (0.35 + 0.65 * A)) * 0.5 + 0.5 * sin(y / 16 + S.t * 9)); if (hem < 3) return f > 0 ? DUSK[5] : DUSK[4]; return d < 1 ? C[0] : f > 0.72 ? C[4] : f > 0.1 ? C[3] : f > -0.6 ? C[2] : C[1];
  });
}
function tide(p, S, C) {
  const top = S.h + 8 - S.A * (S.H + 24); fill(p, S, (x, y) => { const e = 5 * sin(x / 17 + S.t * 9) + 2.5 * sin(x / 7 - S.t * 13), d = y - top - e; if (d < 0) return S.off > 0 && d > -7 && noise2(x / 5, y / 3, S.seed) > 0.3 ? C[4] : 0; if (d < 3) return C[4]; if (d < 9) return noise2(x / 6 + S.t * 3, d / 3, S.seed) > -0.1 ? C[4] : C[3]; const q = noise2(x / 14 + S.t * 2, y / 3.4 - top / 9, S.seed + 3); return q > 0.52 ? C[4] : q > 0.34 ? C[3] : d < 40 ? C[2] : C[1]; });
}
function ink(p, S, C) {
  const B = []; for (let i = 0; i < 12; i++) B.push([(((i % 4) + 0.5) / 4 - 0.5 + (rand(i, 1, S.seed) - 0.5) * 0.12) * S.W, ((floor(i / 4) + 0.5) / 3 - 0.5 + (rand(i, 2, S.seed) - 0.5) * 0.16) * S.H, clamp(S.A * 1.7 - rand(i, 3, S.seed) * 0.7) * 0.33 * max(S.W, S.H * 1.5), i]);
  // each blot has fingers that run ahead of it and drops flung off the ends; a wet shine lies along its upper edge
  if (S.A === 1) { fill(p, S, () => C[0]); return; }
  fill(p, S, (x, y) => {
    let m = -99, up = 0;
    for (const [bx, by, r, i] of B) {
      if (r < 1) continue; const X = x + 0.5 - bx, Y = y + 0.5 - by, q = hypot(X, Y); if (q > r * 1.75 + 3) continue; if (r * 0.8 - q > 6) return C[0];
      const n = 11 + (i % 3) * 2, a = (atan2(Y, X) / TAU + 1) * n + i * 0.37, k = floor(a) % n, f = abs(a - floor(a) - 0.5) * 2, l = rand(k, i, S.seed), arm = r * (0.8 + 0.55 * l * l * max(0, 1 - f * f * 1.6)), D = r * (1.18 + 0.42 * l), dw = (abs(f) * PI * q) / n, drop = l > 0.35 ? 1 + r * 0.075 * l - hypot(q - D, dw) : -9, e = max(arm - q, drop);
      if (e > m) { m = e; up = Y / max(1, q); }
    }
    return m < 0 ? 0 : m < 1 ? C[1] : m > 2 && m < 3.6 && up < -0.35 ? C[3] : m > 1.4 && m < 4.6 && up < -0.1 ? C[2] : C[0];
  });
}
function sleep(p, S, C) {
  const A = keys(S.t, [[0, 0], [0.13, 0.6], [0.2, 0.42], [0.36, 1], [0.64, 1], [0.76, 0.55], [0.82, 0.7], [1, 0]]);
  fill(p, S, (x, y) => { const b = sqrt(max(0, 1 - (x / (S.w * 1.25)) ** 2)), g = (1 - A) * (S.h * 1.75) * b, m = 7, d = abs(y + 0.5 - m) - g; if (A < 1 ? d < 0 : false) return 0; if (d < 1.5) return C[3]; if (d < 4) return C[2]; if (y > m && d < 10 && abs(((x + 200) % 13) - 6 - x * 0.02 * d) < 1) return C[2]; return d < 14 ? C[1] : C[0]; });
  if (A > 0.98) for (let i = 0; i < 3; i++) { const u = seg(S.t, 0.36 + i * 0.06, 0.66); if (u > 0 && u < 1) p.text("Z", 14 + i * 13 + 3 * sin(u * 6 + i), -10 - i * 12 - u * 6, C[4], { scale: i + 1, shadow: C[2] }); }
}

// id: [paint, dir (0 there and back, 1 closing, -1 opening), seconds, palette, description, text]
const LIST = {
  "fade-in": [fade, -1, 1.6, INK, "The dark lifts in even steps, from the middle first."], "fade-out": [fade, 1, 1.6, INK, "The dark comes down in even steps, from the edges first."],
  "crossfade": [crossfade, 0, 1.6, ["#38415c", "#5d6c8c", "#8b9cb8", "#bccad8", "#f0f4f4"], "Drifting mist thickens over one scene and thins off the next."],
  "day-transition": [sky(1), 0, 2.4, INK, "Dawn slides up the screen, band by band, with the sun coming up through it."], "night-transition": [sky(-1), 0, 2.4, INK, "Dusk slides down the screen, turning to night with a crescent moon and stars."],
  "pixel-dissolve": [dissolve, 0, 1.6, INK, "Squares swell in no order until they meet."], "season-transition": [seasons, 0, 2.4, SEASONS[1].concat(SEASONS[2]).slice(0, 5), "Spring, summer, autumn and winter cross the screen as four bands with their own emblems."],
  "biome-transition": [biome, 0, 2, BIOMES[0].concat(BIOMES[1]).slice(0, 5), "Ground tiles of every biome pop up outward from the focus and drop away again."], "island-unlock-transition": [island, 0, 2, ["#5c7ca0", "#8cb0cc", "#b4d4e4", "#dcecf0", "#ffffff"], "Two banks of cloud meet, then blow open round the new island."],
  "pixel-wipe": [wipe, 0, 1.6, INK, "A stepped edge of blocks crosses from left to right and off again."], "circle-open": [iris, -1, 1.6, INK, "An iris opens, with a beat on the focus."], "circle-close": [iris, 1, 1.6, INK, "An iris closes, holds a beat on the focus and snaps shut."],
  "dungeon-enter": [doors, 1, 1.8, ["#1a1724", "#3a3648", "#565468", "#787a8c", "#b4b8bc"], "Stone doors grind in from both sides, slam in a puff of dust and go dark."], "dungeon-exit": [doors, -1, 1.8, ["#1a1724", "#3a3648", "#565468", "#787a8c", "#b4b8bc"], "Stone doors part on a line of daylight."],
  "player-death": [heartIris, 1, 2, ["#1e1420", "#3c1a30", "#7c2440", "#d04858", "#ffb0a0"], "The view closes to a heart, which cracks in two and falls."], "player-respawn": [heartIris, -1, 1.8, ["#14283c", "#1f4a60", "#2f8a98", "#7cdcc8", "#f4fff0"], "A heart beats twice in the dark and opens onto the world."],
  "teleport-transition": [teleport, 0, 1.6, ["#241c50", "#4434a0", "#7c54e0", "#c49cff", "#ffffff"], "Five arms of light wind shut round the focus and unwind somewhere else."],
  "boss-introduction": [bossIn, 0, 2.4, ["#1e1420", "#4c1830", "#94243c", "#e84c44", "#ffd890"], "Jaws of red slam shut on a title, with speed lines, then tear open.", "BOSS BATTLE"], "boss-defeated": [bossOut, 0, 2.4, ["#4a2c28", "#8c5028", "#e09c38", "#f8c850", "#fff0a0"], "Turning rays burst outward behind a title, with confetti.", "VICTORY"],
  "diamond-tiles": [diamonds, 0, 1.6, ["#1c3a44", "#235060", "#3c8c94", "#a0e4cc", "#ffffff"], "Diamonds swell corner by corner into a chequered floor and shrink away."], "blinds": [blinds, 0, 1.6, ["#3c2a2c", "#8c5c3c", "#b4804c", "#ecc484", "#fff0c0"], "Wooden slats turn shut from the top down, then open."],
  "curtain": [curtain, 0, 2.2, ["#3a1428", "#6c1c34", "#a42c40", "#d04848", "#f07c60"], "Stage curtains with a gold fringe swing together and part."], "tide": [tide, 0, 2, ["#1c3c5c", "#2874a0", "#3ca4c0", "#8cdcdc", "#ffffff"], "A wave washes up the whole screen and drains back, leaving foam."],
  "ink-spill": [ink, 0, 1.8, INK, "Blots of ink spread until they join, then draw back in."], "sleep": [sleep, 0, 2.8, ["#1a1834", "#2a2850", "#4a4684", "#8c8ccc", "#fff4c8"], "Heavy eyelids: a blink, sleep, and waking up again."],
};

export function screenTransition(id) {
  const [paint, dir, max, palette, desc, text] = LIST[id], width = 160, height = 96;
  const fx = asset({ name: id.replaceAll("-", " "), desc, tags: ["transition", "screen", dir > 0 ? "close" : dir < 0 ? "open" : "swap"], size: [width, height], origin: [width / 2, height / 2], palette,
    loop: false, duration: max, fps: 20, bg: "field", options: { focusX: 0, focusY: 0, width, height, ...(text ? { text } : {}) } }, (p, t, C, o) => {
    if (t >= 1) return;
    const W = o.width, H = o.height, w = W / 2, h = H / 2, cx = clamp(o.focusX, -w * 0.75, w * 0.75), cy = clamp(o.focusY, -h * 0.75, h * 0.75), on = ease.inOutCubic(clamp(t / 0.42)), off = ease.inOutCubic(clamp((t - 0.58) / 0.42));
    paint(clip(p, { size: [W, H], origin: [w, h] }), { t, dir, on, off, A: dir > 0 ? ease.inOutCubic(clamp(t / 0.9)) : dir < 0 ? 1 - ease.inOutCubic(clamp((t - 0.08) / 0.92)) : min(on, 1 - off), w, h, W, H, cx, cy, far: hypot(w + abs(cx), h + abs(cy)) + 2, seed: o.seed, text: o.text }, C);
  });
  return { ...fx, meta: { ...fx.meta, omitTerminalFrame: true, events: { sceneSwap: dir < 0 ? 0 : dir > 0 ? max : max / 2, completion: max } } };
}
