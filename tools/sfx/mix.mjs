// Recipes to samples. A recipe is one line of layers, separated by ";":
//
//   flame-pillar: rumble@0..c*.7; ignite@c; flame@c..e-.2 size:1.6 r:.7 | wet:.2 t60:1.4
//
//   source@start[,start...]   when; no @ is the whole sound (in a loop: a bed with no seam)
//   =0.5  or  ..end           how long, or until when; left out, the source's own length
//   *.7                       level
//   key:value                 the source's parameters; lists are 0/4/7. Also a, r (fades, s), lp, hp (Hz), rev:1
//   c, e                      the asset's contact cue and its end, with sums like c+.1; b is a third cue if given
//   | key:value ...           for the whole: wet, size, t60, tone (reverb), tail (s allowed past the end),
//                             loop, dur (s), var (takes): read by catalog.mjs
//
// A name in MACROS stands for several layers starting together.
import { SR, len, rng, hash, clamp, add, gain, norm, shape, lp, hp, reverse, reverb, limit, loudness, truePeak, drive } from "./dsp.mjs";
import { SRC, TONAL, HELD, LENGTH } from "./sources.mjs";
import "./voices.mjs";
import { MACROS } from "./recipes/macros.mjs";

const time = (text, cues) => {
  let v = 0;
  for (const [, sign, name, num] of text.matchAll(/([+-]?)(?:([a-z]\d?)|(\d*\.?\d+))/g)) {
    const x = name ? cues[name] : +num;
    if (x === undefined) throw new Error(`no cue "${name}" in "${text}"`);
    v += sign === "-" ? -x : x;
  }
  return v;
};
const value = (v) => (v.includes("/") ? v.split("/").map(value) : v !== "" && !Number.isNaN(+v) ? +v : v);
const params = (words) => Object.fromEntries(words.map((w) => { const i = w.indexOf(":"); if (w === "loop") return ["loop", 1]; if (i < 0) throw new Error(`"${w}" is not key:value`); return [w.slice(0, i), value(w.slice(i + 1))]; }));

export function parse(text) {
  const [body, opts = ""] = text.split("|");
  const layers = [];
  for (const part of body.split(";")) {
    const [head, ...rest] = part.trim().split(/\s+/);
    if (!head) continue;
    const m = head.match(/^([a-z]+)(?:@([^=*]+?))?(?:\.\.([^=*]+))?((?:[=*][^=*]+)*)$/);
    if (!m) throw new Error(`cannot read "${head}"`);
    const [, src, at, to, more] = m, dur = more.match(/=([^=*]+)/)?.[1], g = more.match(/\*([^=*]+)/)?.[1];
    if (!SRC[src] && !MACROS[src]) throw new Error(`no source "${src}"`);
    layers.push({ src, at: at?.split(",") ?? null, to, dur, g: g ? +g : 1, p: params(rest) });
  }
  return { layers, opts: params(opts.trim().split(/\s+/).filter(Boolean)) };
}

function expand(layers, depth = 0) {
  if (depth > 4) throw new Error("macros in a circle");
  return layers.flatMap((L) => {
    if (!MACROS[L.src]) return [L];
    const inner = parse(MACROS[L.src]).layers;
    return expand((L.at ?? ["0"]).flatMap((at) => inner.map((I) => ({
      ...I, at: (I.at ?? ["0"]).map((t) => `${at}+${t}`), to: I.to && `${at}+${I.to}`, g: I.g * L.g, p: { ...I.p, ...L.p },
    }))), depth + 1);
  });
}

/** Render a recipe. o: { id (seeds it), duration, contact, loop, cues, variant }. Returns samples, not yet levelled. */
export function render(recipe, o) {
  const { layers, opts } = parse(recipe), D = o.duration, loop = !!o.loop, v = o.variant ?? 0;
  const cues = { e: D, c: o.contact ?? 0, ...(o.cues ?? {}) }, tail = loop ? 0 : opts.tail ?? 0.6;
  const N = len(D), out = new Float32Array(loop ? N : len(D + tail)), sway = rng(hash(o.id) + v * 7919), pitch = v ? sway.x(0.93, 1.07) : 1;
  expand(layers).forEach((L, li) => {
    const { a, r: rel, lp: low, hp: high, rev, ...p } = L.p, bed = !L.at && !L.to && !L.dur && (HELD.has(L.src) || TONAL.has(L.src));
    (L.at ?? ["0"]).forEach((at, k) => {
      const R = rng(hash(`${o.id}/${li}/${L.src}/${k}`) + v * 104729), start = time(at, cues), q = { ...p };
      const scale = pitch * (k && !TONAL.has(L.src) && !p.exact ? R.x(0.94, 1.06) : 1);
      if (typeof q.f === "number" && scale !== 1 && !p.exact) q.f *= scale;
      let s = L.to ? time(L.to, cues) - start : L.dur ? +L.dur : HELD.has(L.src) || TONAL.has(L.src) ? D - start : LENGTH[L.src] ?? D - start;
      s = Math.max(0.02, s);
      let x;
      if (loop && bed) {
        // a bed: render a little more than the loop and lay the extra over the start
        const X = Math.min(0.6, D * 0.4), nx = len(X);
        if (TONAL.has(L.src)) { q.flat = 1; q.quant = D; if (typeof q.f === "number") q.f = Math.max(1, Math.round(q.f * D)) / D; else if (L.src === "hum") q.f = Math.round(60 * D) / D; else if (L.src === "motor") q.f = Math.round(70 * D) / D; }
        const y = SRC[L.src](D + X, R, q); x = y.slice(0, N);
        for (let i = 0; i < nx && N + i < y.length; i++) { const u = i / nx; x[i] = TONAL.has(L.src) ? y[i] * u + y[N + i] * (1 - u) : y[i] * Math.sin(u * Math.PI / 2) + y[N + i] * Math.cos(u * Math.PI / 2); }
      } else {
        x = SRC[L.src](s, R, q);
        const held = HELD.has(L.src) || L.src === "motor" || L.src === "hum" || L.src === "portal", A = a ?? (held ? Math.min(0.03, s / 4) : 0), Z = rel ?? (held ? Math.min(0.25, s / 2) : 0.004);
        const curve = held && rel ? 1.6 : 1;
        shape(x, (t) => (A ? Math.min(1, t / A) : 1) * Math.pow(clamp((s - t) / Z), curve));
      }
      if (rev) reverse(x);
      if (low) x = lp(x, low); if (high) x = hp(x, high);
      norm(x, L.g * (k ? R.in(0.86, 1) : 1));
      if (!loop) return add(out, x, start);
      const i0 = Math.round(start * SR);
      for (let i = 0; i < x.length; i++) out[(((i0 + i) % N) + N) % N] += x[i];
    });
  });
  let mix = out;
  if (opts.sat) mix = drive(norm(mix), opts.sat);
  if (opts.wet) {
    if (loop) { // run it round twice and keep the second time, so the room is already ringing at the start
      const two = new Float32Array(N * 3); for (let i = 0; i < two.length; i++) two[i] = mix[i % N];
      const w = reverb(two, { ...opts, extra: 0.01 }); for (let i = 0; i < N; i++) mix[i] += w[2 * N + i] * opts.wet;
    } else { const w = reverb(mix, { ...opts, extra: opts.t60 ?? 1.2 }), m = new Float32Array(w.length); m.set(mix); mix = add(m, w, 0, opts.wet); }
  }
  return { samples: mix, opts };
}

/** Level a sound: to `lufs` (loudest 400 ms), under a true peak of -1.9 dB (Vorbis puts a little back), no DC, no silence hanging off the end. */
export function master(x, { lufs = -18, loop = false, maxPeak = 0.8 } = {}) {
  if (loop) { let m = 0; for (const v of x) m += v; m /= x.length; for (let i = 0; i < x.length; i++) x[i] -= m; }
  else x = hp(x, 22);
  for (let pass = 0; pass < 3; pass++) {
    gain(x, 10 ** ((lufs - loudness(x)) / 20));
    limit(x, maxPeak * 0.97, loop); // a click cannot reach a loudness target; it stops at the ceiling
  }
  const tp = truePeak(x); if (tp > maxPeak) gain(x, maxPeak / tp);
  if (loop) return x;
  const floor = 0.0006; let end = x.length; while (end > len(0.03) && Math.abs(x[end - 1]) < floor) end--;
  end = Math.min(x.length, end + len(0.005)); x = x.slice(0, end);
  const f = Math.min(len(0.012), end); for (let i = 0; i < f; i++) x[end - 1 - i] *= i / f;
  return x;
}
