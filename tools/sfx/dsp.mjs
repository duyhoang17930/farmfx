// The signal parts every sound is built from: seeded noise, filters, envelopes, resonators, reverb, loudness.
// Everything is mono Float32Array at 44.1 kHz and deterministic: the same seed gives the same samples.

export const SR = 44100;
export const TAU = Math.PI * 2;
export const len = (s) => Math.max(1, Math.round(s * SR));
export const buf = (s) => new Float32Array(len(s));
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const xlerp = (a, b, t) => a * Math.pow(b / a, t); // even steps in pitch, not in Hz
export const midi = (n) => 440 * 2 ** ((n - 69) / 12);

export function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Seeded randomness: r() in 0..1, r.in(a, b), r.x(a, b) spread evenly in pitch, r.s() in -1..1. */
export function rng(seed) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.in = (lo, hi) => lo + (hi - lo) * r();
  r.x = (lo, hi) => lo * Math.pow(hi / lo, r());
  r.s = () => r() * 2 - 1;
  r.pick = (list) => list[Math.floor(r() * list.length)];
  return r;
}

export function noise(n, r, color = "white") {
  const o = new Float32Array(n);
  if (color === "white") for (let i = 0; i < n; i++) o[i] = r() * 2 - 1;
  else if (color === "pink") {
    let a = 0, b = 0, c = 0; // Paul Kellet's economy filter
    for (let i = 0; i < n; i++) {
      const w = r() * 2 - 1;
      a = 0.99765 * a + w * 0.099046; b = 0.963 * b + w * 0.2965164; c = 0.57 * c + w * 1.0526913;
      o[i] = (a + b + c + w * 0.1848) * 0.25;
    }
  } else {
    let y = 0;
    for (let i = 0; i < n; i++) { y = (y + 0.02 * (r() * 2 - 1)) / 1.02; o[i] = y * 3.5; }
  }
  return o;
}

/** Slow random movement in -1..1, about `hz` turns a second, smooth between its points. */
export function drift(n, hz, r) {
  const o = new Float32Array(n), step = SR / hz;
  let a = r.s(), b = r.s(), k = 0;
  for (let i = 0; i < n; i++) {
    const u = (i - k) / step, w = u * u * (3 - 2 * u);
    o[i] = a + (b - a) * w;
    if (i - k >= step) { k += step; a = b; b = r.s(); }
  }
  return o;
}

/** State variable filter (Simper's trapezoidal form): stable while the cutoff moves. fc is Hz or fn(u, i). */
export function filt(x, type, fc, q = 0.707) {
  const n = x.length, o = new Float32Array(n), moving = typeof fc === "function";
  let s1 = 0, s2 = 0, g = 0, k = 1 / q, a1 = 0, a2 = 0, a3 = 0;
  const set = (f) => { g = Math.tan(Math.PI * clamp(f, 10, SR * 0.45) / SR); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; };
  if (!moving) set(fc);
  for (let i = 0; i < n; i++) {
    if (moving && (i & 15) === 0) set(fc(i / n, i));
    const v3 = x[i] - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3;
    s1 = 2 * v1 - s1; s2 = 2 * v2 - s2;
    o[i] = type === "lp" ? v2 : type === "bp" ? v1 * k : type === "hp" ? x[i] - k * v1 - v2 : x[i] - k * v1;
  }
  return o;
}
export const lp = (x, f, q) => filt(x, "lp", f, q);
export const hp = (x, f, q) => filt(x, "hp", f, q);
export const bp = (x, f, q = 1) => filt(x, "bp", f, q);

/** Multiply by an envelope fn(t seconds, u 0..1). */
export function shape(x, fn) {
  const n = x.length;
  for (let i = 0; i < n; i++) x[i] *= fn(i / SR, i / n);
  return x;
}
export const perc = (a, d) => (t) => (t < a ? t / a : Math.exp(-(t - a) / d)); // d: time constant
/** Rise, hold, fall, in seconds, over a sound s long. */
export const swell = (s, a, r, curve = 2) => (t) =>
  Math.pow(clamp(t / Math.max(a, 1e-4)), curve === 0 ? 1 : curve / 2) * Math.pow(clamp((s - t) / Math.max(r, 1e-4)), curve === 0 ? 1 : curve);

/** Oscillator bank. f: Hz or fn(t, u). wave: sine | tri | saw | pulse. Saw and pulse are band-limited (polyBLEP). */
export function osc(n, f, wave = "sine", ph = 0, duty = 0.5) {
  const o = new Float32Array(n), fixed = typeof f !== "function";
  let p = ph % 1;
  const blep = (t, dt) => (t < dt ? ((t /= dt), t + t - t * t - 1) : t > 1 - dt ? ((t = (t - 1) / dt), t * t + t + t + 1) : 0);
  for (let i = 0; i < n; i++) {
    const hz = fixed ? f : f(i / SR, i / n), dt = clamp(hz / SR, 0, 0.45);
    if (wave === "sine") o[i] = Math.sin(TAU * p);
    else if (wave === "tri") o[i] = 1 - 4 * Math.abs(p - 0.5);
    else if (wave === "saw") o[i] = 2 * p - 1 - blep(p, dt);
    else o[i] = (p < duty ? 1 : -1) + blep(p, dt) - blep((p + 1 - duty) % 1, dt);
    p += dt; if (p >= 1) p -= 1;
  }
  return o;
}

export function gain(x, g) { for (let i = 0; i < x.length; i++) x[i] *= g; return x; }
export function mul(x, y) { for (let i = 0; i < x.length; i++) x[i] *= y[i] ?? 0; return x; }
/** Mix y into x from second `at`, cut off at the end of x. */
export function add(x, y, at = 0, g = 1) {
  const s = Math.round(at * SR);
  for (let i = Math.max(0, -s), m = Math.min(y.length, x.length - s); i < m; i++) x[s + i] += y[i] * g;
  return x;
}
export function reverse(x) { return x.reverse(); }
/** Tape-like saturation: rounds peaks and thickens lows. */
export function drive(x, k) { const m = 1 / Math.tanh(k); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * k) * m; return x; }
export function peak(x) { let m = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > m) m = a; } return m; }
/** To a peak of g, so every part comes out of its maker at a known level. */
export function norm(x, g = 1) { const m = peak(x); return m > 1e-9 ? gain(x, g / m) : x; }

/** A struck body: modes [[hz, level, ring time constant s]...], phases seeded, each cheap to run (two multiplies). */
export function modes(n, list, r) {
  const o = new Float32Array(n);
  for (const [f, g, d] of list) {
    if (f > SR * 0.45 || f < 20) continue;
    const w = TAU * f / SR, k = Math.exp(-1 / (d * SR)), c = 2 * k * Math.cos(w), k2 = k * k, ph = r ? r() * 0.6 : 0;
    let y1 = Math.sin(ph - w) / k, y2 = Math.sin(ph - 2 * w) / k2;
    const m = Math.min(n, Math.ceil(d * SR * 8));
    for (let i = 0; i < m; i++) { const y = c * y1 - k2 * y2; y2 = y1; y1 = y; o[i] += y * g; }
  }
  return o;
}

/** Plucked string (Karplus-Strong with a tuned fractional delay). bright 0..1, d: ring in seconds. */
export function pluck(n, f, r, { bright = 0.5, d = 1.2, pos = 0.23 } = {}) {
  const o = new Float32Array(n), P = SR / f - 0.5, L = Math.floor(P), fr = P - L, line = new Float32Array(L + 2);
  let z = 0;
  for (let i = 0; i < L; i++) { z += (r.s() - z) * (0.15 + 0.85 * bright); line[i] = z; }
  const cut = Math.floor(L * pos), src = line.slice();
  for (let i = 0; i < L; i++) line[i] = src[i] - src[(i + cut) % L] * 0.8;
  const fb = Math.pow(0.001, 1 / (f * d * 2.2));
  let last = 0, ap = 0, ai = 0, k = 0;
  const a = (1 - fr) / (1 + fr);
  for (let i = 0; i < n; i++) {
    const v = line[k];
    o[i] = v;
    const s = 0.5 * (v + last) * fb; last = v;
    const y = a * s + ai - a * ap; ai = s; ap = y; // allpass for the fraction of a sample
    line[k] = y; k = (k + 1) % L;
  }
  return o;
}

/** Feedback delay network, eight lines: size 0.3 (closet) to 2 (cavern), t60 seconds, tone Hz of the damping. */
export function reverb(x, { size = 1, t60 = 1.2, tone = 5000, extra = null, pre = 0.008 } = {}) {
  const n = x.length + len(extra ?? t60 * 0.9), o = new Float32Array(n), T = [1031, 1327, 1523, 1871, 2053, 2311, 2539, 2803].map((v) => Math.round(v * size));
  const L = T.map((t) => new Float32Array(t)), I = new Int32Array(8), Z = new Float32Array(8), G = T.map((t) => Math.pow(10, (-3 * t) / (SR * t60)));
  const c = 1 - Math.exp(-TAU * tone / SR), v = new Float32Array(8), p = len(pre);
  const ap = [[142, 0], [379, 0], [107, 0]].map(([m]) => ({ b: new Float32Array(m), i: 0 }));
  for (let i = 0; i < n; i++) {
    let s = i >= p && i - p < x.length ? x[i - p] : 0;
    for (const A of ap) { const y = A.b[A.i], w = s - 0.6 * y; A.b[A.i] = w; s = y + 0.6 * w; A.i = (A.i + 1) % A.b.length; }
    let sum = 0;
    for (let k = 0; k < 8; k++) { Z[k] += (L[k][I[k]] - Z[k]) * c; v[k] = Z[k] * G[k]; sum += v[k]; }
    let y = 0;
    for (let k = 0; k < 8; k++) { L[k][I[k]] = s + v[k] - sum * 0.25; I[k] = (I[k] + 1) % T[k]; y += k & 1 ? -v[k] : v[k]; }
    o[i] = y * 0.4;
  }
  return o;
}

// ---- level: ITU-R BS.1770 K-weighting, and a true-peak estimate at four times the rate
function biquad(x, b0, b1, b2, a1, a2) {
  const o = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; o[i] = v; }
  return o;
}
function kWeight(x) {
  // the two BS.1770 stages, derived for this sample rate
  let K = Math.tan(Math.PI * 1681.974450955533 / SR), Q = 0.7071752369554196, Vh = 10 ** (3.999843853973347 / 20), Vb = Vh ** 0.4996667741545416, a0 = 1 + K / Q + K * K;
  x = biquad(x, (Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0);
  K = Math.tan(Math.PI * 38.13547087602444 / SR); Q = 0.5003270373238773; a0 = 1 + K / Q + K * K;
  return biquad(x, 1, -2, 1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0);
}
/** The loudest 400 ms in LUFS (momentary maximum); shorter sounds are padded, as a meter would hear them. */
export function loudness(x) {
  const k = kWeight(x), W = len(0.4), hop = len(0.05);
  let best = 0;
  for (let s = 0; s === 0 || s + W <= k.length + hop; s += hop) {
    let e = 0;
    for (let i = s, m = Math.min(k.length, s + W); i < m; i++) e += k[i] * k[i];
    best = Math.max(best, e / W);
  }
  return best > 0 ? -0.691 + 10 * Math.log10(best) : -120;
}
const FIR = [1, 2, 3].map((p) => { const h = []; for (let k = -7; k <= 8; k++) { const t = k - p / 4; h.push((t === 0 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t)) * (0.5 + 0.5 * Math.cos(Math.PI * t / 8.5))); } return h; });
export function truePeak(x) {
  let m = peak(x);
  const near = m * 0.6;
  for (let i = 7; i < x.length - 8; i++) {
    if (Math.abs(x[i]) < near) continue;
    for (const h of FIR) { let s = 0; for (let k = 0; k < 16; k++) s += x[i - 7 + k] * h[k]; if (s < 0) s = -s; if (s > m) m = s; }
  }
  return m;
}
/** Look-ahead limiter: 2 ms to duck, 60 ms to come back. wrap: treat the sound as a circle, for loops. */
export function limit(x, ceil, wrap = false) {
  const n = x.length, L = len(0.002), g = new Float32Array(n).fill(1), rel = Math.exp(-1 / (0.06 * SR)), at = (i) => (wrap ? ((i % n) + n) % n : i);
  for (let i = 0; i < n; i++) {
    const a = Math.abs(x[i]);
    if (a > ceil) { const t = ceil / a; for (let k = -L; k <= 0; k++) { const j = at(i + k); if (j < 0) continue; const w = lerp(1, t, (k + L) / L); if (w < g[j]) g[j] = w; } }
  }
  let y = 1;
  for (let pass = wrap ? 2 : 1; pass--;) for (let i = 0; i < n; i++) { y = Math.min(g[i], 1 - (1 - y) * rel); if (pass === 0) x[i] *= y; }
  return x;
}
