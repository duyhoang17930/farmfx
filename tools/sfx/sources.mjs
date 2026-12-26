// What things sound like. Every source is fn(seconds, random, params) -> samples peaking near 1.
// Physical ones are modelled on how the thing makes its noise: a struck body rings in its own modes, water is
// bubbles (Minnaert: f = 3.26 / radius, pitch rising as they surface), fire is roar + hiss + crackle, a voice is
// a buzzing source through a throat. See docs/AUDIO.md for where the numbers come from.
import {
  SR, TAU, len, buf, clamp, lerp, xlerp, midi, noise, drift, filt, lp, hp, bp, shape, perc, swell, osc, gain, mul, add,
  reverse, drive, norm, modes, pluck, reverb,
} from "./dsp.mjs";

// ---- struck bodies. Ratios of the first modes, ring time of the lowest (s), how much faster high ones die,
// level of the contact click and its brightness
const BODY = {
  wood:    { m: [1, 2.57, 4.2, 5.95, 8.1], ring: 0.014, damp: 0.3, click: 0.7, tone: 2600, f: 260 },
  hollow:  { m: [1, 1.52, 2.41, 3.2, 4.4], ring: 0.03, damp: 0.5, click: 0.4, tone: 1500, f: 150 }, // box, barrel
  bamboo:  { m: [1, 2.756, 5.404], ring: 0.07, damp: 0.7, click: 0.4, tone: 4000, f: 620 },
  stone:   { m: [1, 1.63, 2.38, 3.71, 5.2, 7.3], ring: 0.012, damp: 0.3, click: 1.6, tone: 7000, f: 620 },
  boulder: { m: [1, 1.7, 2.6, 3.9], ring: 0.07, damp: 0.7, click: 0.9, tone: 1400, f: 95 },
  metal:   { m: [1, 1.51, 2.32, 2.756, 3.9, 5.404, 7.1, 8.933], ring: 0.13, damp: 0.3, click: 0.5, tone: 7000, f: 900 },
  blade:   { m: [1, 1.83, 2.756, 3.61, 5.404, 6.7, 8.933, 11.2], ring: 0.2, damp: 0.25, click: 0.6, tone: 9000, f: 1350 },
  plate:   { m: [1, 1.73, 2.33, 3.91, 4.11, 6.3, 6.7, 8.2], ring: 0.14, damp: 0.35, click: 0.6, tone: 3600, f: 330 }, // shield, door
  anvil:   { m: [1, 1.42, 2.09, 2.83, 3.7, 4.9], ring: 0.75, damp: 0.4, click: 0.8, tone: 8000, f: 1750 },
  coin:    { m: [1, 1.42, 1.93, 2.67, 3.36], ring: 0.16, damp: 0.25, click: 0.25, tone: 12000, f: 3900 },
  glass:   { m: [1, 2.32, 4.25, 6.63, 9.38], ring: 0.14, damp: 0.25, click: 0.8, tone: 14000, f: 2800 },
  crystal: { m: [1, 2.01, 2.92, 4.17, 5.43], ring: 0.7, damp: 0.45, click: 0.2, tone: 12000, f: 1500 },
  ice:     { m: [1, 1.71, 2.9, 4.3, 6.1], ring: 0.05, damp: 0.35, click: 0.9, tone: 9000, f: 1700 },
  bone:    { m: [1, 2.3, 3.9, 6.2], ring: 0.032, damp: 0.5, click: 0.6, tone: 5000, f: 900 },
  pot:     { m: [1, 1.9, 2.8, 4.4], ring: 0.07, damp: 0.6, click: 0.5, tone: 4000, f: 640 },
  plastic: { m: [1, 1.9, 3.1], ring: 0.022, damp: 0.6, click: 0.6, tone: 3600, f: 720 },
};
/** One blow on a body. f moves its pitch, hard 0..1 the brightness, ring stretches it. */
function struck(s, r, { mat = "wood", f, hard = 0.7, ring = 1, click = 1 } = {}) {
  const B = BODY[mat], base = (f ?? B.f) * r.x(0.97, 1.03), n = len(s);
  const list = B.m.map((m, i) => {
    const hz = base * m * r.x(0.985, 1.015);
    return [hz, Math.pow(0.45 + hard * 0.5, i) * r.in(0.7, 1), Math.max(0.004, (B.ring * ring * r.in(0.85, 1.15)) / Math.pow(m, B.damp))];
  });
  const o = norm(modes(n, list, r));
  // metal and glass beat: a second mode a hair away from the first
  if (B.ring > 0.15) add(o, modes(n, [[base * 1.004, 0.35, B.ring * ring]], r));
  const c = lp(shape(noise(Math.min(n, len(0.05)), r), perc(0.0004, 0.002 + (1 - hard) * 0.004 + (mat === "boulder" ? 0.012 : 0))), B.tone * (0.5 + hard));
  return norm(add(o, norm(c), 0, B.click * click * (0.4 + hard * 0.6)));
}

// ---- weight
/** A body blow or a kick of the ground: a low thud. A long fall in pitch makes it a kick drum, so only blasts ask for one. */
const thump = (s, r, { f = 60, from = 1.4, drop = 0.012, d, k = 1.2 } = {}) => {
  let ph = 0;
  const o = buf(s), T = d ?? Math.min(s / 5, 3.5 / f);
  for (let i = 0; i < o.length; i++) { const t = i / SR; ph += (f * (1 + (from - 1) * Math.exp(-t / drop))) / SR; o[i] = Math.sin(TAU * ph) * Math.min(1, t / 0.0015) * Math.exp(-t / T); }
  return norm(drive(o, k));
};
/** An explosion: a crack of pressure, the body of the blast closing down, a drop below hearing, and what is left. */
function boom(s, r, { size = 1, bright = 1, dirt = 1, f = 44, sub = dirt ? 1.1 : 0.65 } = {}) {
  const n = len(s), T = 0.16 * size + 0.12, o = new Float32Array(n);
  const body = shape(filt(noise(n, r), "lp", (u, i) => 90 + 5200 * bright * Math.exp(-i / SR / (0.05 + 0.06 * size)), 0.8), perc(0.002, T));
  add(o, norm(body), 0, 1);
  add(o, norm(shape(lp(noise(n, r, "brown"), 170 / Math.sqrt(size)), perc(0.012, T * 2.1))), 0, 0.9);
  add(o, thump(Math.min(s, 0.9), r, { f: Math.max(34, f / Math.sqrt(size)), from: 4, drop: 0.045, d: 0.13 * size + 0.08, k: 1.5 }), 0, sub);
  add(o, norm(shape(hp(noise(len(0.05), r), 1500), perc(0.0003, 0.006))), 0, 0.55 * bright);
  drive(o, 1.9);
  if (dirt) add(o, debris(s * 0.9, r, { mat: "stone", rate: 34 * dirt, size: 0.8 }), 0.06, 0.16 * dirt);
  return norm(o);
}
const rumble = (s, r, { f = 70, rough = 0.5 } = {}) => {
  const n = len(s), o = lp(lp(noise(n, r, "brown"), f * 1.6), f * 2.2), a = drift(n, 7, r), b = drift(n, 19, r);
  for (let i = 0; i < n; i++) o[i] *= 1 + rough * (0.6 * a[i] + 0.4 * b[i]);
  return norm(drive(norm(o), 1.6));
};
/** Loose pieces landing: many small blows, thinning out and getting smaller. */
function debris(s, r, { mat = "stone", rate = 26, size = 1, fall = 1 } = {}) {
  const o = buf(s), n = Math.max(2, Math.round(rate * s));
  for (let i = 0; i < n; i++) {
    const u = fall ? Math.pow(r(), 1.7) : r(), big = r.in(0.2, 1);
    add(o, struck(Math.min(0.35, s), r, { mat, f: (BODY[mat].f * r.x(0.8, 2.6)) / size, hard: r.in(0.3, 0.8), ring: 0.7 }), u * s * 0.92, big * big * (fall ? 1 - u * 0.75 : 0.8));
  }
  return norm(o);
}
/** Grains rubbed together: gravel, sand, snow, dry leaves. Many tiny collisions, each a filtered tick. */
function grains(s, r, { rate = 500, f = 2400, q = 1.4, spread = 1.7, tick = 0.0018 } = {}) {
  const n = len(s), x = new Float32Array(n), p = rate / SR;
  for (let i = 0; i < n; i++) if (r() < p) { const g = r.s() * r.in(0.2, 1), m = Math.min(n, i + len(tick * r.in(0.5, 2))); for (let k = i; k < m; k++) x[k] += r.s() * g; }
  const o = bp(x, f, q);
  add(o, bp(x, f * spread, q), 0, 0.7);
  return norm(add(o, bp(x, f / spread, q), 0, 0.5));
}
const crumble = (s, r, p = {}) => {
  const o = grains(s, r, { rate: 260, f: 900, q: 1, tick: 0.004, ...p });
  add(o, debris(s, r, { mat: "stone", rate: 22, fall: 0, size: 1.6 }), 0, 0.6);
  return norm(add(o, rumble(s, r, { f: 90 }), 0, 0.7));
};
/** Ground or timber giving way: a few snaps close together. */
function crack(s, r, { mat = "stone", n = 5, spread = 0.09, f } = {}) {
  const o = buf(s);
  for (let i = 0; i < n; i++) {
    const at = i === 0 ? 0 : r() * spread, g = i === 0 ? 1 : r.in(0.3, 0.8);
    add(o, norm(shape(hp(noise(len(0.03), r), mat === "wood" ? 500 : 900), perc(0.0002, r.in(0.002, 0.006)))), at, g);
    add(o, struck(0.3, r, { mat, f: (f ?? BODY[mat].f) * r.x(0.6, 1.5), hard: 1 }), at, g * 0.8);
  }
  return norm(drive(o, 1.6));
}

// ---- moving air
/** Something passing: noise whose pitch and level follow its speed, loudest at `peak` of the way. */
function whoosh(s, r, { f = 900, lo = 0.35, q = 1.3, peak = 0.5, body = 0.5, sharp = 2.2, air = 0.25 } = {}) {
  const n = len(s), v = (u) => Math.pow(u < peak ? u / peak : (1 - u) / (1 - peak), u < peak ? sharp : sharp * 0.8);
  const x = noise(n, r), o = bp(x, (u) => f * (lo + (1 - lo) * v(u)) , q);
  add(o, bp(x, (u) => 0.42 * f * (lo + (1 - lo) * v(u)), 1), 0, body);
  add(o, hp(x, 5000), 0, air * 0.4);
  return norm(shape(o, (t, u) => v(clamp(u, 0.0001, 0.9999))));
}
/** A blade through air: a tight whoosh with a thread of the steel in it. */
function swing(s, r, { f = 1500, weight = 0.3, steel = 0.25, peak = 0.45 } = {}) {
  const o = whoosh(s, r, { f, q: 1.9, peak, body: 0.3 + weight, sharp: 3 });
  if (steel) add(o, shape(bp(noise(len(s), r), (u) => f * 3.2 * (0.8 + 0.4 * Math.sin(Math.PI * u)), 14), (t, u) => Math.sin(Math.PI * clamp(u)) ** 3), 0, steel * 3);
  return norm(o);
}
const wind = (s, r, { f = 420, q = 2.2, gust = 0.5, howl = 0.4, hz = 0.7 } = {}) => {
  const n = len(s), x = noise(n, r, "pink"), a = drift(n, hz, r), b = drift(n, hz * 2.3, r), o = bp(x, (u, i) => f * Math.pow(2, 0.6 * a[i]), q);
  add(o, bp(x, (u, i) => f * 2.1 * Math.pow(2, 0.5 * b[i]), q * 5), 0, howl);
  add(o, lp(x, f * 0.7), 0, 0.5);
  for (let i = 0; i < n; i++) o[i] *= 1 - gust * 0.5 + gust * 0.5 * a[i] + gust * 0.2 * b[i];
  return norm(o);
};
const rustle = (s, r, { rate = 900, f = 4200 } = {}) => {
  const n = len(s), o = grains(s, r, { rate, f, q: 0.8, spread: 1.5, tick: 0.0012 }), a = drift(n, 5, r);
  for (let i = 0; i < n; i++) o[i] *= 0.55 + 0.45 * a[i];
  return norm(o);
};
const flap = (s, r, { hz = 9, f = 420, cloth = 0 } = {}) => {
  const o = buf(s), T = 1 / hz;
  for (let t = 0; t < s - 0.03; t += T * r.in(0.94, 1.06)) add(o, whoosh(Math.min(T * 0.85, s - t), r, { f: f * r.x(0.9, 1.1), q: 0.8, peak: 0.35, body: 0.9, air: cloth }), t, r.in(0.75, 1));
  return norm(o);
};

// ---- fire
const crackle = (s, r, { rate = 14, f = 1600 } = {}) => {
  const o = buf(s), n = Math.max(1, Math.round(rate * s));
  for (let i = 0; i < n; i++) {
    const g = Math.pow(r(), 2.4), d = r.in(0.002, 0.012);
    add(o, norm(bp(shape(noise(len(d * 6), r), perc(0.0003, d)), f * r.x(0.4, 3.2), r.in(1, 4))), r() * s, 0.12 + g);
  }
  return norm(o);
};
/** Burning. size 0.3 is a candle, 1 a camp fire, 2 a wall of flame. A fire that stays (`bed`) is quiet gas with loud,
    separate snaps; one that flares past in a blow is mostly the roar. */
function flame(s, r, { size = 1, crack: ck = 1, hiss = 1, hz = 8, bed = 0 } = {}) {
  const n = len(s), x = noise(n, r), a = drift(n, hz, r), b = drift(n, hz * 2.7, r), c = drift(n, 1.3, r);
  const o = norm(bp(x, (u, i) => (260 / Math.pow(size, 0.45)) * Math.pow(2, 0.7 * a[i]), 0.7)); // the lapping of the gas
  add(o, norm(lp(noise(n, r, "brown"), 120)), 0, 0.5 * Math.min(1.4, size));
  for (let i = 0; i < n; i++) o[i] *= 0.62 + 0.28 * b[i] + 0.2 * a[i];
  const h = hp(noise(n, r), 2600);
  for (let i = 0; i < n; i++) h[i] *= Math.pow(0.5 + 0.5 * c[i], 2) * 0.16 * hiss * (0.7 + 0.3 * a[i]);
  add(o, h);
  add(o, bp(x, (u, i) => 780 * Math.pow(2, 0.5 * b[i]), 0.9), 0, 0.45 * size);
  if (ck && bed) {
    gain(norm(drive(norm(o), 1.5)), Math.max(0.12, 0.16 * Math.pow(size, 1.2)));
    return norm(add(o, crackle(s, r, { rate: 9 * ck, f: 3000 }), 0, Math.sqrt(ck)));
  }
  if (ck) add(o, crackle(s, r, { rate: 13 * ck }), 0, 0.5 * ck);
  return norm(drive(norm(o), 1.5));
}
/** Fuel catching: the soft whoomph as a cloud of it goes up. */
const ignite = (s, r, { f = 300, size = 1 } = {}) => {
  const n = len(s), o = filt(noise(n, r), "lp", (u) => f * (0.6 + 9 * Math.exp(-u * 6) * Math.min(1, u * 14)), 0.9);
  shape(o, (t) => Math.min(1, t / 0.035) ** 1.5 * Math.exp(-t / (0.11 + 0.1 * size)));
  add(o, thump(Math.min(0.5, s), r, { f: 52, from: 1.8, drop: 0.08, d: 0.12 }), 0.01, 0.6 * size * 0.2);
  return norm(drive(norm(o), 1.7));
};
const sizzle = (s, r, { f = 5200 } = {}) => {
  const n = len(s), a = drift(n, 26, r), o = hp(noise(n, r), f * 0.6);
  for (let i = 0; i < n; i++) o[i] *= 0.4 + 0.35 * a[i];
  return norm(add(norm(o), grains(s, r, { rate: 220, f, q: 1 }), 0, 0.8));
};
const steam = (s, r, { f = 3400 } = {}) => { const n = len(s), a = drift(n, 3, r); return norm(bp(noise(n, r), (u, i) => f * (1 + 0.25 * a[i]), 0.8)); };

// ---- water
/** One bubble of radius mm: f = 3260 / mm; it dies at 0.13/r + 0.0072 r^-1.5 (van den Doel) and rises in pitch. */
function bubble(o, at, f, g, rise = 0.1) {
  const R = 3.26 / f, d = Math.min(400, 0.13 / R + 0.0072 * Math.pow(R, -1.5)), i0 = Math.round(at * SR), m = Math.min(o.length - i0, len(Math.min(0.25, 6 / d)));
  let ph = 0;
  for (let i = 0; i < m; i++) { const t = i / SR; ph += (f * (1 + rise * d * t)) / SR; o[i0 + i] += Math.sin(TAU * ph) * g * Math.min(1, t / 0.0008) * Math.exp(-d * t); }
}
const bubbles = (s, r, { rate = 40, lo = 350, hi = 1600, rise = 0.1, up = 0 } = {}) => {
  const o = buf(s), n = Math.max(1, Math.round(rate * s));
  for (let i = 0; i < n; i++) { const t = r() * s, f = r.x(lo, hi); bubble(o, t, f * (1 + (up * t) / s), Math.pow(r(), 1.5) * Math.sqrt(lo / f) + 0.05, rise); }
  return norm(o);
};
const stream = (s, r, { size = 1, foam = 0.4 } = {}) => {
  const n = len(s), o = bubbles(s, r, { rate: 260, lo: 420 / size, hi: 2600 / Math.sqrt(size), rise: 0.05 }), a = drift(n, 4, r), h = bp(noise(n, r), 1500 / Math.sqrt(size), 0.5);
  for (let i = 0; i < n; i++) h[i] *= 0.8 + 0.2 * a[i];
  add(o, norm(h), 0, foam);
  return norm(add(o, norm(lp(noise(n, r, "brown"), 260)), 0, 0.3 * size));
};
/** Something goes into water, or water lands on something. */
function splash(s, r, { size = 1, deep = 0.6 } = {}) {
  const n = len(s), o = shape(filt(noise(n, r), "lp", (u, i) => 900 + 7000 * Math.exp(-i / SR / (0.07 * size)), 0.7), perc(0.004, 0.075 * size + 0.03));
  norm(o);
  add(o, norm(shape(hp(noise(n, r), 2600), perc(0.03, 0.12 * size + 0.05))), 0.02, 0.35);
  add(o, thump(Math.min(s, 0.4), r, { f: 95 / size, from: 2.4, drop: 0.03, d: 0.05 * size + 0.02 }), 0, deep);
  const b = shape(bubbles(s, r, { rate: 70, lo: 380 / size, hi: 1900 / size, rise: 0.12 }), (t) => Math.exp(-t / (0.16 * size + 0.05)));
  return norm(add(o, norm(b), 0.03, 0.7));
}
/** A wave: a long climb of surf that opens up and falls apart as foam. */
const wave = (s, r, { peak = 0.45, size = 1 } = {}) => {
  const n = len(s), e = (u) => (u < peak ? (u / peak) ** 1.8 : Math.exp(-(u - peak) * 5.5)), x = noise(n, r, "pink");
  const o = norm(shape(filt(x, "lp", (u) => 260 + 6200 * e(u), 0.6), (t, u) => e(u)));
  add(o, shape(rumble(s, r, { f: 75 / size }), (t, u) => e(u)), 0, 0.12 * size);
  return norm(add(o, shape(sizzle(s, r, { f: 4200 }), (t, u) => (u < peak ? 0 : (1 - u) ** 2 * Math.min(1, (u - peak) * 12))), 0, 0.3));
};
const rain = (s, r, { rate = 900, heavy = 0.5 } = {}) => {
  const n = len(s), o = gain(grains(s, r, { rate, f: 5200, q: 0.6, spread: 1.6, tick: 0.0006 }), 0.8);
  add(o, bubbles(s, r, { rate: 45, lo: 1500, hi: 5200, rise: 0.05 }), 0, 0.22);
  add(o, norm(bp(noise(n, r, "pink"), 1500, 0.35)), 0, 0.35 + heavy * 0.7);
  return norm(add(o, norm(lp(noise(n, r, "brown"), 300)), 0, heavy * 0.4));
};
const drip = (s, r, { f = 900 } = {}) => { const o = buf(s); bubble(o, 0.004, f, 1, 0.16); bubble(o, 0.03, f * 1.7, 0.35, 0.1); add(o, shape(hp(noise(len(0.01), r), 3000), perc(0.0003, 0.001)), 0, 0.15); return norm(o); };
/** Thick wet movement: mud, slime, venom, flesh. */
const squelch = (s, r, { f = 420, wet = 1 } = {}) => {
  const n = len(s), a = drift(n, 17, r), x = noise(n, r), o = bp(x, (u, i) => f * Math.pow(2, 1.1 * a[i]) * (1 + 0.6 * Math.sin(Math.PI * u)), 5);
  for (let i = 0; i < n; i++) o[i] *= Math.max(0, 0.5 + 0.6 * a[i]);
  norm(o); add(o, bubbles(s, r, { rate: 55 * wet, lo: f * 0.6, hi: f * 3, rise: 0.2 }), 0, 0.8);
  return norm(drive(o, 1.5));
};

// ---- ice, glass
/** Panes or crystals flying to pieces. */
function shatter(s, r, { mat = "glass", n = 38, spread = 0.35, size = 1 } = {}) {
  const o = buf(s);
  add(o, norm(shape(hp(noise(len(0.06), r), 2500 / size), perc(0.0004, 0.012))), 0, 0.9);
  for (let i = 0; i < n; i++) {
    const u = i < 6 ? r() * 0.02 : Math.pow(r(), 1.8) * spread;
    add(o, struck(Math.min(s, 0.7), r, { mat, f: (BODY[mat].f * r.x(0.7, 3)) / size, hard: r.in(0.5, 1), ring: r.in(0.4, 1), click: 0.6 }), u * s, (i < 6 ? 1 : r.in(0.12, 0.6)) * (1 - 0.6 * u));
  }
  return norm(drive(o, 1.3));
}
/** Frost growing: ticks that crowd together and climb, a creak under them. */
function freeze(s, r, { up = 2.2, size = 1 } = {}) {
  const o = buf(s), n = Math.round(75 * s);
  for (let i = 0; i < n; i++) {
    const u = Math.pow(r(), 0.65);
    add(o, struck(0.2, r, { mat: r() < 0.6 ? "ice" : "glass", f: (1500 / size) * Math.pow(up, u) * r.x(0.7, 1.9), hard: r.in(0.5, 1), ring: 0.6 }), u * (s - 0.02), r.in(0.1, 0.55) * (0.4 + 0.6 * u));
  }
  add(o, shape(creak(s, r, { f: 900, up: 1.6, rate: 60 }), (t, u) => 0.3 + 0.7 * u), 0, 0.3);
  return norm(add(o, shape(hp(noise(len(s), r), 6000), (t, u) => 0.12 * u), 0, 1));
}

// ---- wood, rope, chain, paper
/** Stick and slip: the pulses a strained joint lets go in, heard through the timber. */
const creak = (s, r, { f = 420, rate = 34, up = 1.5, q = 9 } = {}) => {
  const n = len(s), x = new Float32Array(n), d = drift(n, 6, r);
  let p = 0;
  for (let i = 0; i < n; i++) { p += (rate * Math.pow(up, i / n) * (1 + 0.5 * d[i])) / SR; if (p >= 1) { p -= 1; const g = r.in(0.5, 1); for (let k = i; k < Math.min(n, i + 30); k++) x[k] += g * (1 - (k - i) / 30) * (r() * 0.6 + 0.7); } }
  const o = new Float32Array(n);
  for (const [m, g] of [[1, 1], [1.58, 0.8], [2.24, 0.6], [3.16, 0.45], [5.1, 0.25]]) add(o, bp(x, (u) => f * m * Math.pow(up, u * 0.35), q), 0, g);
  return norm(o);
};
/** Growing wood: creaks, small snaps, leaves pushing out. */
const grow = (s, r, { f = 300, leaves = 1, size = 1 } = {}) => {
  const o = creak(s, r, { f: f / size, rate: 26, up: 2 });
  for (let i = 0, m = Math.round(9 * s); i < m; i++) add(o, crack(0.12, r, { mat: "wood", n: 2, spread: 0.02, f: 420 / size }), r() * (s - 0.1), r.in(0.12, 0.4));
  add(o, rustle(s, r, { rate: 500 }), 0, 0.4 * leaves);
  return norm(add(o, crumble(s, r, {}), 0, 0.3 * size));
};
const chain = (s, r, { rate = 26, f = 2100, heavy = 0 } = {}) => {
  const o = buf(s), n = Math.max(3, Math.round(rate * s));
  for (let i = 0; i < n; i++) add(o, struck(0.3, r, { mat: "metal", f: (f * r.x(0.7, 1.5)) / (1 + heavy), hard: r.in(0.4, 0.9), ring: 0.35 }), ((i + r()) / n) * s * 0.97, r.in(0.25, 1));
  return norm(o);
};
const paper = (s, r, { f = 3200 } = {}) => {
  const n = len(s), a = drift(n, 22, r), b = drift(n, 7, r), o = bp(noise(n, r), (u, i) => f * Math.pow(2, 0.8 * a[i]), 0.8);
  for (let i = 0; i < n; i++) o[i] *= clamp(a[i] * 0.7 + b[i] * 0.6 + 0.35, 0, 1.4);
  return norm(add(norm(o), grains(s, r, { rate: 120, f: 4200 }), 0, 0.5));
};
const cloth = (s, r, { f = 1500 } = {}) => { const n = len(s), a = drift(n, 14, r), o = bp(noise(n, r, "pink"), (u, i) => f * Math.pow(2, 0.7 * a[i]), 0.6); return norm(shape(o, (t, u) => Math.sin(Math.PI * clamp(u)) ** 1.4 * 1)); };
const scrape = (s, r, { mat = "stone", f = 700 } = {}) => {
  const n = len(s), a = drift(n, 30, r), b = drift(n, 5, r), x = noise(n, r), o = new Float32Array(n);
  for (const m of BODY[mat].m.slice(0, 5)) add(o, bp(x, f * m, mat === "metal" || mat === "blade" ? 25 : 4), 0, 1 / Math.sqrt(m));
  for (let i = 0; i < n; i++) o[i] *= 0.6 + 0.35 * a[i] + 0.25 * b[i];
  return norm(o);
};

// ---- lightning and machines of the electric kind
/** Current in the air: mains buzz torn up by noise, with sparks snapping off it. */
function zap(s, r, { f = 100, bright = 1, snaps = 22, gate = 0.6 } = {}) {
  const n = len(s), a = drift(n, 38, r), b = drift(n, 11, r), o = new Float32Array(n), w = noise(n, r), s1 = osc(n, (t) => f * (1 + 0.03 * a[Math.min(n - 1, (t * SR) | 0)]), "saw"), s2 = osc(n, f * 1.006, "saw", 0.3);
  for (let i = 0; i < n; i++) { const g = clamp(0.5 + a[i] * gate + b[i] * 0.4); o[i] = (s1[i] - s2[i]) * (0.45 + 0.75 * w[i]) * g; }
  const v = norm(add(hp(o, 500), bp(o, 2700 * bright, 1.6), 0, 1.2));
  for (let i = 0, m = Math.round(snaps * s); i < m; i++) add(v, norm(shape(bp(noise(len(0.02), r), r.x(2400, 8200) * bright, 1.5), perc(0.0002, r.in(0.0008, 0.004)))), r() * s, r.in(0.3, 1));
  return norm(drive(v, 1.8));
}
/** A lightning strike close by: tearing leader, the crack, and the thunder rolling off. */
function bolt(s, r, { size = 1, tail = 1 } = {}) {
  const o = buf(s), n = o.length;
  for (let i = 0; i < 7; i++) add(o, norm(shape(hp(noise(len(0.07), r), 700), perc(0.0002, r.in(0.004, 0.016)))), i === 0 ? 0 : r() * 0.11, i === 0 ? 1.3 : r.in(0.3, 0.9));
  add(o, norm(shape(filt(noise(n, r), "lp", (u, i) => 220 + 8500 * Math.exp(-i / SR / 0.05), 0.7), perc(0.001, 0.09 * size + 0.03))), 0, 1);
  add(o, thump(Math.min(s, 0.6), r, { f: 48 / size, from: 5, drop: 0.025, d: 0.11 * size }), 0, 0.9);
  drive(o, 2.2);
  if (tail) add(o, thunder(s, r, { near: 0.5 }), 0.05, 0.5 * tail);
  return norm(o);
}
const thunder = (s, r, { near = 0.4 } = {}) => {
  const n = len(s), o = new Float32Array(n), x = noise(n, r, "brown"), e = new Float32Array(n);
  for (let i = 0, m = Math.round(5 + s * 4); i < m; i++) { const at = Math.pow(r(), 1.4) * s * 0.75, g = r.in(0.3, 1) * Math.exp(-at / (s * 0.45)), d = r.in(0.06, 0.28); for (let k = Math.round(at * SR); k < n; k++) { const t = k / SR - at, v = g * Math.min(1, t / 0.02) * Math.exp(-t / d); if (t > d * 9) break; e[k] += v; } }
  const y = filt(x, "lp", (u) => 120 + 900 * near * Math.exp(-u * 4), 0.7);
  for (let i = 0; i < n; i++) o[i] = y[i] * e[i];
  return norm(drive(norm(o), 2));
};
const hum = (s, r, { f = 60, buzz = 0.4 } = {}) => {
  const n = len(s), o = new Float32Array(n);
  [[1, 0.6], [2, 1], [3, 0.35], [4, 0.45], [6, 0.25], [8, 0.12], [10, 0.1]].forEach(([m, g]) => add(o, osc(n, f * m, "sine", r()), 0, g));
  return norm(add(norm(o), hp(osc(n, f * 2, "saw"), 1200), 0, buzz * 0.4));
};
/** A motor: rotor whine over the ripple of the windings. */
const motor = (s, r, { f = 70, whine = 0.5, rough = 0.4 } = {}) => {
  const n = len(s), F = typeof f === "function" ? f : () => f, o = lp(osc(n, F, "saw"), 700);
  add(o, lp(osc(n, (t, u) => F(t, u) * 2, "pulse", 0, 0.3), 1400), 0, 0.5);
  add(o, osc(n, (t, u) => F(t, u) * 11, "tri"), 0, whine * 0.35);
  const x = bp(noise(n, r), 1900, 0.8), m = osc(n, F); for (let i = 0; i < n; i++) x[i] *= 0.6 + 0.4 * m[i];
  return norm(add(norm(o), norm(x), 0, rough));
};

// ---- things that are played
const tone = (s, r, { f = 440, wave: w = "sine", a = 0.004, d, h = [1], to, bend = 0.3 } = {}) => {
  const n = len(s), o = new Float32Array(n), F = to ? (t) => xlerp(f, to, clamp(t / (s * bend))) : null;
  [].concat(h).forEach((g, i) => g && add(o, osc(n, F ? (t) => F(t) * (i + 1) : f * (i + 1), w), 0, g));
  return norm(shape(o, (t) => Math.min(1, t / a) * Math.exp(-t / (d ?? s / 4)) * Math.min(1, (s - t) / 0.006)));
};
/** Church bell: hum, prime, tierce, quint, nominal and on up, each doublet beating slowly. */
const bell = (s, r, { f = 220, bright = 0.7 } = {}) => {
  const L = [[0.5, 0.55, 1.3], [1, 0.8, 0.9], [1.2, 0.7, 0.75], [1.5, 0.35, 0.5], [2, 1, 0.6], [2.51, 0.35, 0.35], [2.66, 0.3, 0.33], [3.01, 0.45, 0.28], [4.17, 0.4, 0.2], [5.43, 0.3, 0.13], [6.8, 0.2, 0.09]];
  const list = L.flatMap(([m, g, d], i) => [[f * m, g * Math.pow(bright + 0.2, i / 3), d * s * 0.3], [f * m * 1.0025, g * 0.35, d * s * 0.27]]);
  const o = norm(modes(len(s), list, r));
  return norm(add(o, norm(shape(bp(noise(len(0.04), r), f * 7, 1), perc(0.0003, 0.005))), 0, 0.35));
};
const chime = (s, r, { f = 1318, soft = 0 } = {}) => norm(modes(len(s), [[f, 1, s * 0.3], [f * 2.756, 0.42 * (1 - soft), s * 0.13], [f * 5.404, 0.22 * (1 - soft), s * 0.06], [f * 1.003, 0.4, s * 0.26]], r));
const gong = (s, r, { f = 92 } = {}) => {
  const n = len(s), list = []; for (let i = 0; i < 26; i++) { const m = 1 + Math.pow(i, 1.18) * 0.41 * r.x(0.96, 1.04); list.push([f * m, 1 / (1 + i * 0.1), (s * 0.34) / Math.pow(m, 0.6)]); }
  const o = norm(modes(n, list, r)), w = norm(shape(bp(noise(n, r), (u) => 700 + 1900 * Math.min(1, u * 5), 0.6), (t) => Math.min(1, t / 0.16) * Math.exp(-t / (s * 0.17)))); // the wash that blooms after the stroke
  return norm(add(o, w, 0, 0.3));
};
const drum = (s, r, { f = 85, slap = 0.4 } = {}) => {
  const o = norm(modes(len(s), [1, 1.59, 2.14, 2.3, 2.65, 2.92, 3.6].map((m, i) => [f * m, 1 / (1 + i * 0.55), 0.2 / Math.pow(m, 1.1)]), r));
  add(o, thump(Math.min(s, 0.4), r, { f, from: 1.7, drop: 0.03, d: 0.09 }), 0, 0.8);
  return norm(add(o, norm(shape(lp(noise(len(0.05), r), 2600), perc(0.0005, 0.006))), 0, slap));
};
const harp = (s, r, { f = 440, bright = 0.45, d } = {}) => norm(pluck(len(s), f, r, { bright, d: d ?? s * 0.7 }));
const zither = (s, r, { f = 220 } = {}) => { const o = pluck(len(s), f, r, { bright: 0.95, d: s, pos: 0.09 }); add(o, pluck(len(s), f * 1.003, r, { bright: 0.9, d: s * 0.8, pos: 0.13 }), 0.004, 0.7); return norm(drive(norm(o), 1.4)); };
const piano = (s, r, { f = 262 } = {}) => {
  const n = len(s), L = [], B = 0.0004; for (let i = 1; i < 14; i++) for (const d of [0.9994, 1.0006]) L.push([f * d * i * Math.sqrt(1 + B * i * i), Math.pow(0.68, i - 1), (s * 0.3) / Math.pow(i, 0.7)]);
  return norm(add(norm(modes(n, L, r)), norm(shape(lp(noise(len(0.04), r), 1200), perc(0.0005, 0.007))), 0, 0.25));
};
const vibr = (f, hz = 5.2, k = 0.006, on = 0.15) => (t) => f * (1 + k * clamp((t - on) * 4) * Math.sin(TAU * hz * t));
const flute = (s, r, { f = 660, breath = 0.25 } = {}) => {
  const n = len(s), F = vibr(f), o = osc(n, F); add(o, osc(n, (t) => F(t) * 2), 0, 0.22); add(o, osc(n, (t) => F(t) * 3), 0, 0.08);
  return norm(shape(add(o, norm(bp(noise(n, r), f * 2, 3)), 0, breath * 0.5), swell(s, 0.05, 0.09, 1)));
};
const violin = (s, r, { f = 330, to, press = 0.3 } = {}) => {
  const n = len(s), v = vibr(1, 5.6, 0.008), F = (t, u) => (to ? xlerp(f, to, u) : f) * v(t), x = osc(n, F, "saw"), o = new Float32Array(n);
  for (const [c, q, g] of [[290, 5, 1], [470, 6, 0.9], [980, 4, 0.8], [2500, 2.5, 0.8], [3600, 2.5, 0.35]]) add(o, bp(x, c, q), 0, g);
  add(o, x, 0, 0.12); add(norm(o), bp(noise(n, r), 3000, 0.7), 0, press * 0.15);
  return norm(shape(o, swell(s, 0.06, 0.1, 1)));
};
/** Voices holding a vowel: the sound of anything holy. chord in semitones over f. */
function choir(s, r, { f = 220, chord = [0, 7, 12, 16], vowel = "a", a = 0.25, rel = 0.4, flat = 0, quant = 0 } = {}) {
  const n = len(s), o = new Float32Array(n), V = { a: [[700, 1], [1150, 0.6], [2700, 0.25]], o: [[430, 1], [820, 0.6], [2600, 0.12]], u: [[330, 1], [700, 0.35], [2400, 0.08]], e: [[480, 1], [1750, 0.5], [2500, 0.3]] }[vowel];
  const src = new Float32Array(n);
  for (const c of chord) for (let v = 0; v < 3; v++) {
    let F = f * 2 ** (c / 12) * (1 + (v - 1) * 0.0045); if (quant) F = Math.round(F * quant) / quant;
    const hz = quant ? Math.max(1, Math.round(5 * quant)) / quant : r.in(4.6, 5.8), p = r();
    add(src, osc(n, (t) => F * (1 + 0.005 * Math.sin(TAU * (hz * t + p))), "saw", r()), 0, 1 / (1 + Math.abs(c) * 0.03));
  }
  for (const [c, g] of V) add(o, bp(src, c, 5), 0, g);
  add(o, lp(src, 500), 0, 0.12);
  return norm(flat ? o : shape(norm(o), swell(s, Math.min(a, s * 0.45), Math.min(rel, s * 0.5), 1)));
}
/** A low, uneasy bed for shadow, curses and the void. */
const dread = (s, r, { f = 55, chord = [0, 1, 7], flat = 0, quant = 0, move = 0.5, bright = 1 } = {}) => {
  const n = len(s), o = new Float32Array(n), a = drift(n, 1.6, r);
  for (const c of chord) for (const d of [0.996, 1.005]) { let F = f * 2 ** (c / 12) * d; if (quant) F = Math.round(F * quant) / quant; add(o, osc(n, F, "saw", r())); }
  const y = filt(o, "lp", (u, i) => 340 * bright * Math.pow(2, a[i] * 1.1 * move), 2.4);
  add(y, bp(noise(n, r), (u, i) => 700 * Math.pow(2, a[i]), 4), 0, 0.5);
  return norm(flat ? y : shape(norm(y), swell(s, s * 0.25, s * 0.35, 1)));
};
/** Small bells falling where they like, from one scale: sparkle. */
const SCALES = { major: [0, 2, 4, 7, 9], lydian: [0, 2, 4, 6, 7, 11], minor: [0, 3, 5, 7, 10], whole: [0, 2, 4, 6, 8, 10], odd: [0, 1, 4, 6, 7, 10] };
const sparkle = (s, r, { f = 1568, rate = 16, scale = "major", up = 0, soft = 0.4, oct = 2, ring = 0.45 } = {}) => {
  const o = buf(s), n = Math.max(2, Math.round(rate * s)), S = SCALES[scale];
  for (let i = 0; i < n; i++) {
    const u = (i + r() * 0.8) / n, hz = f * 2 ** (r.pick(S) / 12 + Math.floor(r() * oct) + up * (u - 0.5));
    if (hz < 15000) add(o, chime(Math.min(ring, Math.max(0.1, s - u * s)), r, { f: hz, soft }), u * s, r.in(0.25, 1) * (up ? 0.5 + 0.5 * u : 1));
  }
  return norm(o);
};
const arp = (s, r, { f = 523.25, notes = [0, 4, 7, 12], gap = 0.07, voice = "chime", ring = 0.6 } = {}) => {
  const o = buf(s);
  notes.forEach((k, i) => i * gap < s && add(o, SRC[voice](Math.min(ring, s - i * gap), r, { f: f * 2 ** (k / 12) }), i * gap, 0.75 + (0.25 * i) / notes.length));
  return norm(o);
};
/** Power gathering: a chord of glides that climbs and thickens. dir -1 runs it down. */
const charge = (s, r, { f = 180, up = 3.5, wave: w = "saw", noisy = 0.4, wob = 14 } = {}) => {
  const n = len(s), o = new Float32Array(n);
  for (const [m, d] of [[1, 0], [1.5, 0.2], [2.01, 0.5]]) add(o, osc(n, (t, u) => f * m * Math.pow(up, u * u) * (1 + 0.012 * Math.sin(TAU * wob * (0.5 + u) * t + d * 7)), w), 0, 1 / m);
  const y = filt(o, "lp", (u) => 300 + 5200 * u * u, 1.2);
  add(norm(y), bp(noise(n, r), (u) => 500 * Math.pow(9, u), 1.4), 0, noisy * 1.4);
  return norm(shape(y, (t, u) => (0.08 + 0.92 * u * u) * Math.min(1, (s - t) / 0.015)));
};
/** Everything drawn in to a point: a tail played backward. */
const suck = (s, r, { f = 1400, low = 0.6 } = {}) => {
  const n = len(s), o = norm(shape(bp(noise(n, r), (u) => f * (0.2 + 1.3 * u * u), 1.1), (t, u) => u ** 3 * Math.min(1, (s - t) / 0.012)));
  return norm(add(o, shape(osc(n, (t, u) => 50 + 130 * u * u), (t, u) => u ** 2.4 * Math.min(1, (s - t) / 0.012)), 0, low));
};
/** Space bending: frequency modulation sweeping through itself. */
const warp = (s, r, { f = 200, to = 900, ratio = 1.41, depth = 4, wob = 7 } = {}) => {
  const n = len(s), o = new Float32Array(n); let c = 0, m = 0;
  for (let i = 0; i < n; i++) { const u = i / n, F = xlerp(f, to, u) * (1 + 0.04 * Math.sin((TAU * wob * i) / SR)); m += (F * ratio) / SR; c += F / SR; o[i] = Math.sin(TAU * c + depth * Math.sin(Math.PI * u) * Math.sin(TAU * m)); }
  add(o, bp(noise(n, r), (u) => xlerp(f, to, u) * 2.5, 5), 0, 0.8);
  return norm(shape(o, (t, u) => Math.sin(Math.PI * clamp(u)) ** 0.8));
};
/** A hole held open: slow phasing drone. */
const portal = (s, r, { f = 110, bright = 1, quant = 0 } = {}) => {
  const n = len(s), o = new Float32Array(n), Q = (v) => (quant ? Math.max(1, Math.round(v * quant)) / quant : v);
  for (const m of [1, 1.5, 2, 3.01]) add(o, osc(n, Q(f * m), "saw", r()), 0, 1 / m), add(o, osc(n, Q(f * m * 1.006), "saw", r()), 0, 1 / m);
  const l = Q(0.6), y = filt(o, "bp", (u, i) => 480 * bright * Math.pow(2, 1.3 * Math.sin((TAU * l * i) / SR)), 1.8);
  return norm(add(norm(y), bp(noise(n, r), (u, i) => 900 * bright * Math.pow(2, Math.sin((TAU * l * i) / SR + 1.7)), 3), 0, 0.7));
};
const tick = (s, r, { f = 2100, wood = 0.5 } = {}) => { const o = struck(s, r, { mat: "metal", f, ring: 0.12, hard: 0.9 }); return norm(add(o, struck(s, r, { mat: "hollow", f: 520, hard: 0.6 }), 0.001, wood)); };
const heart = (s, r, { f = 48 } = {}) => { const o = thump(s, r, { f, from: 1.7, drop: 0.03, d: 0.06 }); return norm(add(o, thump(Math.max(0.05, s - 0.2), r, { f: f * 1.25, from: 1.6, drop: 0.02, d: 0.045 }), 0.19, 0.7)); };
/** Radio trouble: sample-and-hold tones and dropouts. */
const glitch = (s, r, { hz = 28 } = {}) => {
  const n = len(s), o = new Float32Array(n); let k = 0, f = 800, m = 0, p = 0, h = 0, hv = 0;
  for (let i = 0; i < n; i++) { if (i >= k) { k = i + len(r.in(0.4, 1.6) / hz); f = r.x(180, 5200); m = Math.floor(r() * 4); hv = r.in(4, 40); } p += f / SR; if (i % Math.round(hv) === 0) h = r.s(); o[i] = m === 0 ? 0.7 * h : m === 1 ? (p % 1 < 0.5 ? 0.6 : -0.6) : m === 2 ? Math.sin(TAU * p) * h : 0; }
  return norm(bp(o, 1900, 0.4));
};
const latch = (s, r, { mat = "metal", f = 1200 } = {}) => { const o = struck(s, r, { mat, f, ring: 0.2, hard: 0.9 }); return norm(add(o, struck(Math.max(0.02, s - 0.055), r, { mat, f: f * 0.72, ring: 0.3 }), 0.055, 0.9)); };
/** Turning works: gears clicking over at `rate` a second. */
const ratchet = (s, r, { rate = 14, up = 1, mat = "metal", f = 1700 } = {}) => {
  const o = buf(s); for (let t = 0; t < s - 0.01; ) { const u = t / s; add(o, struck(0.12, r, { mat, f: f * r.x(0.94, 1.06), ring: 0.18, hard: 0.8 }), t, r.in(0.7, 1)); t += 1 / (rate * Math.pow(up, u)); } return norm(o);
};
const coins = (s, r, { n = 6, spread = 0.5, f = 3900 } = {}) => { const o = buf(s); for (let i = 0; i < n; i++) add(o, struck(0.4, r, { mat: "coin", f: f * r.x(0.8, 1.3), hard: r.in(0.5, 0.9) }), i === 0 ? 0 : r() * spread * s, i === 0 ? 1 : r.in(0.3, 0.9)); return norm(o); };

// ---- voices
/**
 * A throat. f: pitch curve [[u, hz], ...]; form: formants [[hz, q, level], ...] scaled by `size`;
 * rough: subharmonic growl; breath: air; jit: unsteadiness; am: [hz, depth] flutter (a bleat, a purr).
 */
function voice(s, r, { f = [[0, 120], [1, 90]], form = [[600, 5, 1], [1100, 6, 0.6], [2400, 5, 0.3]], size = 1, rough = 0, breath = 0.15, jit = 0.02, am = null, env = null, wave: w = "saw", open = null, k = 1.4 } = {}) {
  const n = len(s), j = drift(n, 24, r), j2 = drift(n, 70, r), at = (u) => { let i = 1; while (i < f.length - 1 && u > f[i][0]) i++; const [a, x] = f[i - 1], [b, y] = f[i]; return xlerp(x, y, clamp((u - a) / (b - a || 1))); };
  const F = (t, u) => at(u) * (1 + jit * j[Math.min(n - 1, (u * n) | 0)] + rough * 0.05 * j2[Math.min(n - 1, (u * n) | 0)]);
  const src = osc(n, F, w);
  if (rough) { const sub = osc(n, (t, u) => F(t, u) / 2, "pulse", 0, 0.35), nz = noise(n, r), l = lp(nz, 90); norm(l); for (let i = 0; i < n; i++) src[i] = src[i] * (1 - 0.45 * rough + rough * 0.9 * l[i]) + sub[i] * 0.5 * rough + nz[i] * 0.35 * rough; }
  const air = noise(n, r); for (let i = 0; i < n; i++) src[i] += air[i] * breath;
  const o = new Float32Array(n);
  for (const [c, q, g] of form) add(o, bp(src, (u) => (c / size) * (open ? 0.7 + 0.3 * open(u) : 1), q), 0, g);
  norm(o); add(o, norm(lp(src, (form[0][0] / size) * 0.8)), 0, 0.12); // the chest; more of it hides the throat
  o.set(lp(o, Math.max(6000, (form[form.length - 1][0] / size) * 1.5))); norm(o);
  const e = env ?? swell(s, 0.04, s * 0.35, 1);
  shape(o, (t, u) => e(t, u) * (am ? 1 - am[1] * (0.5 + 0.5 * Math.sin(TAU * am[0] * t)) : 1));
  return norm(drive(o, k));
}
/** A beast's roar: size 0.6 wolf .. 3 dragon. */
const roar = (s, r, { size = 1.5, f = 130, rough = 0.8, high = 0.3 } = {}) => {
  const base = f / size, e = (t, u) => Math.min(1, t / (0.05 + 0.03 * size)) * Math.pow(1 - u, 0.8), p = [[0, base * 0.8], [0.18, base * 1.5], [0.6, base * 1.25], [1, base * 0.7]];
  const o = voice(s, r, { f: p, size: Math.pow(size, 0.5), rough, breath: 0.4, jit: 0.05, env: e, open: (u) => Math.sin(Math.PI * clamp(u * 1.1)), form: [[520, 3, 1], [980, 3.5, 0.8], [1900, 3, 0.45], [3100, 2, 0.25]], k: 2.4 });
  if (high) add(o, voice(s, r, { f: p.map(([u, x]) => [u, x * 4.1]), size: Math.pow(size, 0.4), rough: 0.6, breath: 0.5, env: e, k: 2 }), 0, high);
  add(o, shape(rumble(s, r, { f: 60 }), e), 0, 0.25 * size);
  return norm(drive(o, 1.4));
};
const growl = (s, r, { size = 1, f = 85 } = {}) => voice(s, r, { f: [[0, f / size], [0.5, (f * 1.2) / size], [1, (f * 0.9) / size]], size: Math.sqrt(size), rough: 1, breath: 0.35, am: [23 / Math.sqrt(size), 0.55], form: [[420, 3, 1], [900, 4, 0.7], [2100, 3, 0.3]], k: 2 });
const howl = (s, r, { f = 420, size = 1 } = {}) => voice(s, r, { f: [[0, f * 0.62], [0.22, f], [0.7, f * 1.04], [1, f * 0.7]], size, form: [[f * 1.1, 4, 1], [f * 2.2, 5, 0.5], [2300, 4, 0.12]], breath: 0.12, jit: 0.012, env: swell(s, s * 0.15, s * 0.45, 1), wave: "tri" });
const screech = (s, r, { f = 1500, size = 1, rough = 0.5 } = {}) => voice(s, r, { f: [[0, f * 0.7], [0.15, f * 1.25], [0.6, f], [1, f * 0.6]], size, rough, breath: 0.35, jit: 0.05, form: [[1700, 3, 1], [3200, 3, 0.9], [5200, 3, 0.5]], k: 2 });
const hiss = (s, r, { f = 5200 } = {}) => { const n = len(s), a = drift(n, 28, r), o = bp(noise(n, r), (u) => f * (0.85 + 0.25 * Math.sin(Math.PI * u)), 0.9); for (let i = 0; i < n; i++) o[i] *= 0.8 + 0.25 * a[i]; return norm(shape(o, swell(s, s * 0.15, s * 0.5, 1))); };
const moan = (s, r, { f = 150, size = 1.1, vowel = 0 } = {}) => voice(s, r, { f: [[0, f * 0.9], [0.3, f * 1.12], [1, f * 0.72]], size, rough: 0.3, breath: 0.45, jit: 0.03, form: vowel ? [[330, 5, 1], [800, 6, 0.6], [2400, 5, 0.12]] : [[560, 4, 1], [900, 5, 0.7], [2400, 4, 0.2]], env: swell(s, s * 0.25, s * 0.5, 1) });
/** Spirits: breath through a throat with no body behind it. */
const whisper = (s, r, { f = 1, up = 0 } = {}) => {
  const n = len(s), a = drift(n, 5, r), b = drift(n, 7, r), c = drift(n, 9, r), x = noise(n, r), o = bp(x, (u, i) => 700 * f * Math.pow(2, 0.6 * a[i] + up * u), 9);
  add(o, bp(x, (u, i) => 1700 * f * Math.pow(2, 0.5 * b[i] + up * u), 11), 0, 0.8); add(o, bp(x, 4300 * f, 2), 0, 0.2);
  for (let i = 0; i < n; i++) o[i] *= clamp(0.55 + 0.6 * c[i]);
  return norm(o);
};
const wail = (s, r, { f = 520 } = {}) => { const o = voice(s, r, { f: [[0, f * 0.7], [0.3, f * 1.3], [0.55, f * 1.15], [1, f * 0.55]], breath: 0.5, jit: 0.025, wave: "tri", form: [[700, 4, 1], [1300, 5, 0.6], [2800, 4, 0.3]], env: swell(s, s * 0.3, s * 0.5, 1) }); return norm(add(o, whisper(s, r, { f: 1.2 }), 0, 0.35)); };

const pad = (s, r, { f = 262, chord = [0, 4, 7, 11], flat = 0, quant = 0, bright = 1 } = {}) => {
  const n = len(s), o = new Float32Array(n);
  for (const c of chord) for (const d of [0.998, 1.002]) { let F = f * 2 ** (c / 12) * d; if (quant) F = Math.round(F * quant) / quant; add(o, osc(n, F, "tri", r())); add(o, osc(n, quant ? Math.round(F * 2 * quant) / quant : F * 2, "sine", r()), 0, 0.25 * bright); }
  return norm(flat ? o : shape(o, swell(s, s * 0.3, s * 0.45, 1)));
};
const whistle = (s, r, { f = 2400, to = 700 } = {}) => { const n = len(s), o = osc(n, (t, u) => xlerp(f, to, u) * (1 + 0.006 * Math.sin(TAU * 9 * t))); add(o, bp(noise(n, r), (u) => xlerp(f, to, u), 12), 0, 1.2); return norm(shape(o, (t, u) => Math.sin(Math.PI * clamp(u) ** 1.5))); };
const click = (s, r, { f = 1800, soft = 0 } = {}) => { const o = struck(s, r, { mat: "plastic", f, hard: 1 - soft, ring: 0.8 }); return norm(o); };
const blip = (s, r, { f = 880, to, wave: w = "tri", d } = {}) => tone(s, r, { f, to, wave: w, a: 0.002, d: d ?? s / 3.2, bend: 0.5 });
const air = (s, r, { f = 1000, q = 0.7 } = {}) => norm(bp(noise(len(s), r, "pink"), f, q));

export const SRC = {
  struck, thump, boom, rumble, debris, grains, crumble, crack, whoosh, swing, wind, rustle, flap, crackle, flame, ignite, sizzle, steam,
  bubbles, stream, splash, wave, rain, drip, squelch, shatter, freeze, creak, grow, chain, paper, cloth, scrape, zap, bolt, thunder, hum, motor,
  tone, bell, chime, gong, drum, harp, zither, piano, flute, violin, choir, dread, sparkle, arp, charge, suck, warp, portal, tick, heart, glitch,
  latch, ratchet, coins, voice, roar, growl, howl, screech, hiss, moan, whisper, wail, pad, whistle, click, blip, air,
};
/** Sources whose pitch must fit the loop a whole number of times, or the seam would click. */
export const TONAL = new Set(["choir", "dread", "portal", "hum", "pad", "motor"]);
/** Sources that sound for exactly as long as they are asked to; the mixer fades their ends. */
export const HELD = new Set(["rumble", "grains", "crumble", "wind", "rustle", "flame", "sizzle", "steam", "crackle", "bubbles", "stream", "rain", "zap", "hum", "motor", "portal", "whisper", "scrape", "paper", "chain", "creak", "grow", "glitch", "air", "squelch", "freeze", "ratchet", "flap", "sparkle"]);
/** How long a source rings when the recipe does not say. */
export const LENGTH = {
  struck: 0.6, thump: 0.5, boom: 1.6, debris: 0.8, crack: 0.4, whoosh: 0.35, swing: 0.28, ignite: 0.7, splash: 0.7, shatter: 1, bolt: 1.4, thunder: 2, tone: 0.4, bell: 2.4,
  chime: 1.2, gong: 2.6, drum: 0.7, harp: 1.4, zither: 1.4, piano: 1.4, flute: 0.4, violin: 0.6, arp: 1, tick: 0.12, heart: 0.5, latch: 0.3, coins: 0.6, drip: 0.2, click: 0.06, blip: 0.12, cloth: 0.25, whistle: 0.6,
};
