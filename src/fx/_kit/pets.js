// The farm's small animals as hand-placed pixel maps rather than shaded ellipses: at this size an animal only
// reads when its head stands clear of the body, the ears, beak and muzzle have a real shape, and the legs are
// separate columns. They are sized to the player (about 21 px tall): a dog comes to the hip, a cat and a hen to
// the knee. Each map is built from a few rects per part, so every frame keeps the same anatomy, and the shared
// outline pass adds the 1 px rim.
import { fit, hex } from "../../core/index.js";
import { groundShadow } from "./sprite.js";
import { Grid, shift } from "./creature.js";

const canvas = (w, h) => Array.from({ length: h }, () => Array(w).fill("."));
const R = (m, x, y, w, h, ch) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j]?.[i] !== undefined) m[j][i] = ch; };
const P = (m, pts, ch) => pts.forEach(([x, y]) => { if (m[y]?.[x] !== undefined) m[y][x] = ch; });
const STILL = [[0, 0], [0, 0], [0, 0], [0, 0]];
// walk keys, as [dx, lift] for back-far, back-near, front-far, front-near: contact, passing, contact, passing
const WALK = [
  { legs: [[-1, 0], [2, 1], [1, 1], [-1, 0]], bob: 0 },
  { legs: STILL, bob: 1, tail: 1 },
  { legs: [[2, 1], [-1, 0], [-1, 0], [1, 1]], bob: 0 },
  { legs: STILL, bob: 1 },
];
// front and back views step by lifting one paw, then the other
const STEP = [{ lift: [1, 0] }, { bob: 1, tail: 1 }, { lift: [0, 1] }, { bob: 1 }];

// ------------------------------------------------------------------ dog: '1'..'4' coat, 'a'..'e' markings
function dogSide({ bob = 0, legs = STILL, tail = 0, blink = false } = {}) {
  const m = canvas(21, 13), b = bob;
  P(m, (tail ? [[0, 3], [1, 3], [2, 4], [3, 4], [3, 5]] : [[1, 1], [1, 2], [2, 3], [2, 4], [3, 4], [3, 5]]).map(([x, y]) => [x, y + b]), "3");
  const leg = (x, [dx, lift], near) => {
    const top = 9 + b, foot = 12 - lift;
    R(m, x + dx, top, near ? 2 : 1, foot - top, near ? "3" : "1"); R(m, x + dx, foot, near ? 2 : 1, 1, near ? "e" : "2");
  };
  leg(6, legs[0], false); leg(14, legs[2], false);
  R(m, 4, 5 + b, 10, 4, "3"); R(m, 5, 5 + b, 8, 1, "4"); R(m, 5, 8 + b, 8, 1, "2"); P(m, [[4, 5 + b], [4, 8 + b]], ".");
  R(m, 6, 5 + b, 4, 2, "c"); R(m, 7, 5 + b, 2, 1, "d"); // saddle patch
  leg(4, legs[1], true); leg(11, legs[3], true);
  R(m, 12, 3 + b, 3, 5, "3"); R(m, 14, 4 + b, 1, 4, "4"); // chest
  R(m, 13, b, 4, 1, "3"); R(m, 12, 1 + b, 6, 3, "3"); R(m, 14, 1 + b, 3, 1, "4"); // head
  R(m, 18, 2 + b, 2, 2, "4"); P(m, [[19, 2 + b]], "a"); P(m, [[18, 4 + b], [17, 4 + b]], "2"); // muzzle, nose on the tip
  R(m, 12, 1 + b, 2, 3, "c"); P(m, [[12, 4 + b], [13, b]], "b"); // floppy ear
  P(m, blink ? [[16, 2 + b]] : [[16, 1 + b], [16, 2 + b]], "a");
  return m;
}
function dogFront({ bob = 0, lift = [0, 0], blink = false, back = false, tail = 0 } = {}) {
  const m = canvas(13, 15), b = bob;
  // hind legs show either side of a deep chest; seen from the front the tail wags out past the flank
  if (!back) P(m, tail ? [[11, 8 + b], [12, 7 + b], [12, 6 + b]] : [[11, 8 + b], [11, 7 + b], [12, 6 + b]], "3");
  for (const x of [1, 10]) { R(m, x, 10 + b, 2, 4 - b, "2"); R(m, x, 14, 2, 1, "2"); }
  R(m, 3, 6 + b, 7, 6, "3"); R(m, 2, 8 + b, 1, 3, "3"); R(m, 10, 8 + b, 1, 3, "2"); R(m, 9, 7 + b, 1, 4, "2");
  if (back) { R(m, 4, 6 + b, 5, 4, "c"); R(m, 5, 6 + b, 3, 1, "d"); } else { R(m, 5, 6 + b, 3, 5, "4"); P(m, [[4, 7 + b], [8, 7 + b]], "4"); }
  [3, 8].forEach((x, k) => { R(m, x, 11 + b - lift[k], 2, 3 - b, "3"); R(m, x, 14 - lift[k], 2, 1, "e"); }); P(m, [[6, 11 + b]], "2");
  R(m, 2, 1 + b, 2, 4, "c"); R(m, 9, 1 + b, 2, 4, "c"); P(m, [[2, 5 + b], [10, 5 + b]], "b");
  R(m, 4, b, 5, 1, "3"); R(m, 3, 1 + b, 7, 4, "3"); R(m, 4, 5 + b, 5, 1, "3"); R(m, 4, 1 + b, 5, 1, "4");
  if (back) { P(m, tail ? [[7, 9 + b], [8, 8 + b], [9, 7 + b], [9, 6 + b]] : [[6, 9 + b], [6, 8 + b], [5, 7 + b], [5, 6 + b]], "4"); return m; }
  R(m, 5, 4 + b, 3, 2, "4"); P(m, [[6, 4 + b]], "a"); P(m, [[6, 6 + b]], "b");
  P(m, blink ? [] : [[4, 2 + b], [8, 2 + b], [4, 3 + b], [8, 3 + b]], "a");
  return m;
}

// ------------------------------------------------------------------ cat
function catSit({ tail = 0, blink = false } = {}) {
  const m = canvas(15, 13);
  R(m, 1, 12, 8, 1, "2"); P(m, [[[0, 11], [0, 10]], [[0, 11], [1, 10], [1, 9]], [[0, 12], [0, 11]]][tail], "2"); // tail round the feet
  R(m, 3, 6, 6, 6, "3"); R(m, 2, 8, 1, 4, "3"); R(m, 3, 6, 4, 1, "4"); R(m, 2, 11, 6, 1, "2");
  P(m, [[3, 8], [4, 9], [3, 10]], "c");
  R(m, 8, 6, 2, 4, "e"); R(m, 8, 9, 2, 3, "4"); P(m, [[8, 11], [9, 11], [10, 11]], "e");
  P(m, [[6, 0], [6, 1], [7, 1], [10, 0], [10, 1], [9, 1]], "3"); // ears
  R(m, 5, 2, 7, 3, "3"); R(m, 6, 5, 5, 1, "3"); R(m, 6, 2, 5, 1, "4"); P(m, [[8, 2]], "c");
  R(m, 11, 3, 2, 2, "e"); P(m, [[12, 3]], "b");
  P(m, blink ? [[10, 4]] : [[10, 3], [10, 4]], "a");
  return m;
}
function catSide({ legs = STILL, bob = 0, tail = 0, blink = false } = {}) {
  const m = canvas(20, 13), b = bob;
  P(m, (tail ? [[3, 5], [2, 4], [2, 3], [1, 2], [2, 1]] : [[3, 5], [2, 4], [2, 3], [2, 2], [3, 1]]).map(([x, y]) => [x, y + b]), "3");
  const leg = (x, [dx, lift], near) => {
    const top = 9 + b, foot = 12 - lift;
    R(m, x + dx, top, 1, foot - top + 1, near ? "3" : "1"); if (near) P(m, [[x + dx, foot]], "e");
  };
  leg(5, legs[0], false); leg(12, legs[2], false);
  R(m, 4, 6 + b, 10, 3, "3"); R(m, 5, 6 + b, 7, 1, "4"); R(m, 5, 8 + b, 8, 1, "2");
  P(m, [[6, 6 + b], [9, 6 + b], [12, 6 + b], [6, 7 + b], [9, 7 + b]], "c"); // stripes
  leg(4, legs[1], true); leg(13, legs[3], true);
  P(m, [[13, b], [13, 1 + b], [14, 1 + b], [17, b], [17, 1 + b], [16, 1 + b]], "3");
  R(m, 12, 2 + b, 7, 3, "3"); R(m, 13, 5 + b, 5, 1, "3"); R(m, 13, 2 + b, 5, 1, "4");
  R(m, 18, 3 + b, 2, 2, "e"); P(m, [[19, 3 + b]], "b");
  P(m, blink ? [[17, 4 + b]] : [[17, 3 + b], [17, 4 + b]], "a");
  return m;
}
function catFront({ bob = 0, lift = [0, 0], blink = false, back = false, tail = 0 } = {}) {
  const m = canvas(11, 13), b = bob;
  P(m, back ? (tail ? [[5, 6 + b], [5, 5 + b], [6, 4 + b], [6, 3 + b]] : [[5, 6 + b], [5, 5 + b], [4, 4 + b], [4, 3 + b]]) : [[9, 11], [10, 10], [10, 9]], back ? "3" : "2");
  R(m, 2, 7 + b, 7, 4, "3"); R(m, 3, 11, 5, 1, "3");
  if (back) P(m, [[3, 8 + b], [5, 8 + b], [7, 8 + b], [4, 9 + b], [6, 9 + b]], "c"); else R(m, 4, 7 + b, 3, 4, "e");
  [3, 6].forEach((x, k) => R(m, x, 12 - lift[k], 2, 1, "e"));
  P(m, [[2, b], [2, 1 + b], [3, 1 + b], [8, b], [8, 1 + b], [7, 1 + b]], "3");
  R(m, 1, 2 + b, 9, 4, "3"); R(m, 2, 6 + b, 7, 1, "3"); R(m, 2, 2 + b, 7, 1, "4"); P(m, [[5, 2 + b], [5, 3 + b]], "c");
  if (!back) {
    P(m, [[3, 2 + b], [7, 2 + b]], "b");
    R(m, 4, 5 + b, 3, 1, "e"); P(m, [[5, 4 + b]], "b");
    if (!blink) P(m, [[3, 3 + b], [3, 4 + b], [7, 3 + b], [7, 4 + b]], "a"); else P(m, [[3, 4 + b], [7, 4 + b]], "a");
  }
  return m;
}

// ------------------------------------------------------------------ the shared painter
/** Paint a map with its feet on (0, 0), centered on column cx; colors maps each character to a color. */
function stamp(p, g, map, cx, colorOf, rim, flip) {
  const H = map.length;
  g.clear();
  map.forEach((row, y) => row.forEach((ch, x) => { if (ch !== ".") g.set(x - cx, y - H, colorOf(ch)); }));
  g.outline(rim);
  if (flip) {
    for (let i = 0; i < g.c.length; i++) { const c = g.c[i]; if (c) p.px(-(i % g.w + g.x0) - 1, Math.floor(i / g.w) + g.y0, c); }
  } else g.draw(p);
}
const coat = (C, M) => (ch) => (ch <= "4" ? C[+ch] : M[ch.charCodeAt(0) - 97]);

const VIEWS = {
  dog: { side: dogSide, front: dogFront, idleSide: (k) => dogSide(k), cx: 10, w: 11, mid: 6 },
  cat: { side: catSide, front: catFront, idleSide: (k) => catSit(k), cx: 8, w: 9, mid: 5 },
};

/** A dog or cat walking or idling in four directions (left mirrors right). */
export function pet(id, name, desc, palette, marking) {
  const v = VIEWS[id];
  const meta = {
    name, desc, tags: ["animal", "livestock", "four-way", id, "animal"], size: [48, 48], origin: [24, 38],
    duration: 3.2, fps: 20, loop: true, bg: "field",
    options: { palette, marking, facing: "right", anim: "idle", seed: 1 },
  };
  const g = new Grid(-meta.origin[0], -meta.origin[1], ...meta.size);
  function draw(p, t, o) {
    const time = shift(t, meta.duration, o.seed), phase = time / meta.duration;
    const blink = (time >= 0.55 && time < 0.67) || (time >= 2.68 && time < 2.8);
    const walking = o.anim === "walk", k = Math.floor(phase * 16) % 4, swish = Math.floor(phase * 8) % 4;
    const tail = id === "cat" ? [0, 1, 0, 2][swish] : swish % 2;
    const ends = o.facing === "up" || o.facing === "down";
    let map;
    if (ends) map = v.front({ ...(walking ? STEP[k] : { tail: tail % 2 }), blink, back: o.facing === "up" });
    else if (walking) map = v.side({ ...WALK[k], blink });
    else map = v.idleSide({ blink, tail });
    const C = fit(o.palette, 5), M = fit(o.marking, 5);
    groundShadow(p, 0, -1, ends ? 5 : v.w, 2);
    stamp(p, g, map, ends ? v.mid : v.cx, coat(C, M), C[0], o.facing === "left");
  }
  return { meta, draw };
}

// ------------------------------------------------------------------ birds: side only, flip for left
function hen({ peck = 0, blink = false, flap = false } = {}) {
  const m = canvas(14, 13);
  P(m, [[1, 2], [1, 3], [2, 3], [0, 4], [1, 4], [2, 4], [1, 5]], "3"); P(m, [[1, 2], [0, 4]], "4"); // tail feathers
  R(m, 2, 5, 8, 5, "4"); R(m, 3, 4, 6, 1, "4"); R(m, 3, 10, 6, 1, "3"); P(m, [[2, 9], [2, 5]], "3");
  if (flap) { R(m, 3, 3, 4, 2, "3"); P(m, [[3, 2], [4, 2]], "3"); } else { R(m, 4, 6, 4, 2, "3"); P(m, [[5, 8], [6, 8]], "2"); P(m, [[4, 6]], "5"); }
  P(m, [[5, 11], [5, 12], [7, 11], [7, 12], [4, 12], [8, 12]], "y");
  const hx = 9 + peck, hy = 1 + peck * 3;
  R(m, 8, 4, 2, 2, "4"); if (peck) R(m, 9, 5, 2, 2, "4");
  R(m, hx, hy, 3, 3, "4"); P(m, [[hx + 1, hy - 1], [hx + 2, hy - 1], [hx, hy]], "r"); // comb
  P(m, [[hx + 3, hy + 1], [hx + 4, hy + 1]], "y"); P(m, [[hx + 2, hy + 3]], "r"); // beak, wattle
  P(m, [[hx + 2, hy + (blink ? 1 : 0)]], blink ? "3" : "k");
  return m;
}
function duck({ dip = 0 } = {}) {
  const m = canvas(15, 10);
  P(m, [[0, 4], [1, 4], [1, 5]], "2"); P(m, [[0, 4]], "k");
  R(m, 1, 5, 9, 3, "3"); R(m, 2, 4, 6, 1, "3"); R(m, 2, 8, 7, 1, "2"); R(m, 3, 5, 5, 2, "2"); R(m, 3, 5, 5, 1, "4");
  R(m, 8, 4, 2, 3, "c"); // chestnut breast
  R(m, 8, dip, 4, 3, "g"); R(m, 9, dip, 2, 1, "h"); P(m, [[10, 1 + dip]], "k"); // green head
  P(m, [[12, 1 + dip], [13, 1 + dip], [12, 2 + dip], [13, 2 + dip], [14, 2 + dip]], "y");
  R(m, 8, 3 + dip, 2, 1, "w"); // white collar
  return m;
}

/** A hen that pecks three times, flaps and blinks. Options: palette (white feathers), comb, beak. */
export function henAsset(meta) {
  const g = new Grid(-meta.origin[0], -meta.origin[1], ...meta.size);
  function draw(p, t, o) {
    const time = shift(t, meta.duration, o.seed), C = fit(o.palette, 6), comb = fit(o.comb, 4), beak = fit(o.beak, 4);
    const peck = [0.7, 1.05, 1.4].some((s) => time >= s && time < s + 0.16);
    const flap = time >= 1.85 && time < 2.35 && Math.floor((time - 1.85) * 12) % 2 === 0;
    const blink = (time >= 0.4 && time < 0.5) || (time >= 2.7 && time < 2.8);
    const map = hen({ peck: Number(peck), flap, blink });
    const colors = { 1: C[1], 2: C[2], 3: C[3], 4: C[4], 5: C[5], r: comb[2], y: beak[2], k: C[0] };
    groundShadow(p, 0, -1, 6, 2);
    stamp(p, g, map, 6, (ch) => colors[ch], C[0], o.facing === "left");
  }
  return { meta, draw };
}

/** A mallard paddling and dipping its beak. Options: palette (body), water. */
export function duckAsset(meta) {
  const g = new Grid(-meta.origin[0], -meta.origin[1], ...meta.size);
  const colors = { g: hex("#3f8a55"), h: hex("#6fb26a"), y: hex("#ffc23a"), w: hex("#ece8f0"), c: hex("#8a4b3a"), k: hex("#2a2230") };
  function draw(p, t, o) {
    const ph = shift(t, meta.duration, o.seed) / meta.duration, C = fit(o.palette, 5);
    const dip = ph > 0.55 && ph < 0.72, sway = Math.round(Math.sin(ph * Math.PI * 2));
    if (o.water) {
      p.ellipse(sway, 0, 10, 2.5, hex("#43858d")); p.ellipse(sway - 2, 0, 7, 1.4, hex("#6ab0aa"));
      p.line(sway - 9, -1, sway - 6, -1, hex("#a5d9bf"));
    }
    const map = duck({ dip: Number(dip) }), cc = (ch) => colors[ch] ?? C[+ch];
    // the water hides the bottom of the body
    const H = map.length, cut = o.water ? 2 : 0;
    stamp(p, g, map.slice(0, H - cut).map((r) => r), 7 - sway, cc, C[0], o.facing === "left");
  }
  return { meta, draw };
}
