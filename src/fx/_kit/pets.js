// The dog and the cat seen from the side, drawn as hand-placed pixel maps rather than shaded ellipses: at this
// size a pet only reads when its head stands clear of the body, the ears and muzzle have a real shape, and the
// legs are separate columns. The maps are built from a few rects per part, so every frame keeps the same
// anatomy; the shared outline pass adds the 1 px rim. Up and down still use the procedural quadruped.
import { fit } from "./sprite.js";
import { groundShadow } from "./sprite.js";
import { Grid, shift } from "./creature.js";
import { quadruped } from "./wildlife.js";

// '1'..'4' coat ramp, 'a'..'e' marking ramp, '.' empty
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

function dog({ bob = 0, legs = STILL, tail = 0, blink = false } = {}) {
  const m = canvas(26, 17), b = bob;
  const tails = [
    [[2, 2], [2, 3], [3, 3], [3, 4], [3, 5], [4, 5], [4, 6], [5, 6], [4, 7], [5, 7]],
    [[1, 4], [2, 4], [2, 5], [3, 5], [3, 6], [4, 6], [4, 7], [5, 7], [1, 3], [5, 6]],
  ][tail];
  P(m, tails.map(([x, y]) => [x, y + b]), "3"); P(m, tails.slice(0, 2).map(([x, y]) => [x, y + b]), "4");
  const leg = (x, [dx, lift], near) => {
    const top = 11 + b, foot = 15 - lift;
    R(m, x + dx, top, 2, foot - top, near ? "3" : "1"); if (near) R(m, x + dx, top, 1, foot - top, "4");
    R(m, x + dx, foot, 2, 1, near ? "e" : "2"); if (near) P(m, [[x + dx + 1, foot]], "d");
  };
  leg(7, legs[0], false); leg(16, legs[2], false);
  // body: a rounded bean with a lit back and a darker belly
  R(m, 6, 7 + b, 13, 5, "3"); R(m, 5, 8 + b, 1, 3, "3"); R(m, 19, 8 + b, 1, 3, "3");
  R(m, 7, 7 + b, 10, 1, "4"); R(m, 6, 8 + b, 3, 1, "4");
  R(m, 7, 11 + b, 10, 1, "2"); P(m, [[6, 11 + b], [18, 11 + b], [6, 7 + b]], ".");
  // saddle patch
  R(m, 8, 7 + b, 6, 2, "c"); R(m, 9, 9 + b, 4, 1, "c"); R(m, 9, 7 + b, 4, 1, "d"); P(m, [[14, 7 + b]], "c");
  leg(5, legs[1], true); leg(14, legs[3], true);
  // chest and neck
  R(m, 16, 5 + b, 4, 4, "3"); R(m, 18, 6 + b, 2, 4, "4");
  // head, muzzle with the nose on its tip
  R(m, 16, 1 + b, 6, 5, "3"); R(m, 17, b, 4, 1, "3"); R(m, 17, 1 + b, 4, 2, "4"); R(m, 22, 2 + b, 1, 3, "3");
  R(m, 22, 3 + b, 3, 2, "4"); R(m, 22, 5 + b, 2, 1, "2"); P(m, [[24, 3 + b]], "a"); P(m, [[24, 4 + b]], "3");
  // floppy ear hanging behind the eye
  R(m, 16, 1 + b, 3, 1, "b"); R(m, 15, 2 + b, 3, 3, "c"); R(m, 15, 5 + b, 2, 1, "b"); P(m, [[17, 2 + b]], "d");
  P(m, blink ? [[20, 3 + b]] : [[20, 2 + b], [20, 3 + b]], "a");
  return m;
}

function catHead(m, x, y, blink) {
  P(m, [[x, y], [x, y + 1], [x + 1, y + 1], [x + 5, y], [x + 5, y + 1], [x + 4, y + 1]], "3"); P(m, [[x + 1, y + 2], [x + 4, y + 2]], "b");
  R(m, x - 1, y + 2, 8, 4, "3"); R(m, x, y + 6, 6, 1, "3"); R(m, x, y + 2, 6, 1, "4");
  P(m, [[x + 2, y + 2], [x + 3, y + 2], [x + 2, y + 3]], "c");
  R(m, x + 5, y + 4, 3, 2, "e"); P(m, [[x + 7, y + 4]], "b"); R(m, x - 1, y + 5, 2, 1, "d");
  P(m, blink ? [[x + 4, y + 4]] : [[x + 4, y + 3], [x + 4, y + 4]], "a");
}
function catSitting({ tail = 0, blink = false, bob = 0 } = {}) {
  const m = canvas(24, 17);
  // the tail curls round the feet, its tip swishes
  R(m, 2, 15, 9, 1, "2");
  const tip = [[[1, 14], [0, 13], [0, 12]], [[1, 14], [1, 13], [1, 12], [2, 11]], [[1, 15], [0, 14], [0, 13]]][tail];
  P(m, tip, "2"); P(m, [tip.at(-1)], "c");
  R(m, 5, 8 + bob, 7, 7 - bob, "3"); R(m, 4, 9 + bob, 1, 6 - bob, "3"); R(m, 3, 11, 1, 4, "3");
  R(m, 5, 8 + bob, 5, 1, "4"); R(m, 3, 13, 2, 2, "2"); R(m, 4, 14, 7, 1, "2");
  P(m, [[5, 10], [6, 10], [7, 11], [4, 11], [5, 12], [6, 13], [8, 9 + bob], [7, 9 + bob]], "c");
  R(m, 10, 8 + bob, 3, 5, "e");
  R(m, 10, 12, 2, 3, "4"); R(m, 10, 14, 3, 1, "e");
  catHead(m, 8, 1 + bob, blink);
  return m;
}
function catWalking({ legs = STILL, bob = 0, tail = 0, blink = false } = {}) {
  const m = canvas(24, 17), b = bob;
  const tails = [[[4, 7], [3, 6], [3, 5], [2, 4], [2, 3], [2, 2], [3, 1]], [[4, 7], [3, 6], [2, 5], [2, 4], [1, 3], [1, 2], [2, 1]]][tail];
  P(m, tails.map(([x, y]) => [x, y + b]), "3"); P(m, [tails.at(-1)].map(([x, y]) => [x, y + b]), "c");
  const leg = (x, [dx, lift], near) => {
    const top = 11 + b, foot = 15 - lift;
    R(m, x + dx, top, 1, foot - top + 1, near ? "3" : "1"); if (near) P(m, [[x + dx, foot]], "e");
  };
  leg(6, legs[0], false); leg(14, legs[2], false);
  R(m, 5, 7 + b, 12, 4, "3"); R(m, 6, 11 + b, 10, 1, "2"); R(m, 6, 7 + b, 9, 1, "4");
  for (const x of [7, 10, 13]) P(m, [[x, 7 + b], [x, 8 + b], [x - 1, 9 + b]], "c");
  R(m, 15, 9 + b, 2, 2, "e");
  leg(5, legs[1], true); leg(15, legs[3], true);
  catHead(m, 16, 1 + b, blink);
  return m;
}

const SIDE = {
  dog: { idle: (k) => dog(k), walk: (k) => dog(k), cx: 13 },
  cat: { idle: (k) => catSitting(k), walk: (k) => catWalking(k), cx: 11 },
};

/** A pet with hand-drawn side views; up and down fall back to the procedural quadruped of the same species. */
export function pet(id, name, desc, palette, marking) {
  const old = quadruped(id, name, desc, palette, marking), side = SIDE[id];
  const meta = { ...old.meta, options: { ...old.meta.options, anim: "idle" } };
  const g = new Grid(-meta.origin[0], -meta.origin[1], ...meta.size);
  function draw(p, t, o) {
    if (o.facing === "up" || o.facing === "down") return old.draw(p, t, o);
    const time = shift(t, meta.duration, o.seed), phase = time / meta.duration;
    const blink = (time >= 0.55 && time < 0.67) || (time >= 2.68 && time < 2.8);
    let map;
    if (o.anim === "walk") map = side.walk({ ...WALK[Math.floor(phase * 16) % 4], blink });
    else {
      const swish = Math.floor(phase * 8) % 4;
      map = side.idle({ blink, tail: id === "cat" ? [0, 1, 0, 2][swish] : swish % 2 });
    }
    const C = fit(o.palette, 5), M = fit(o.marking, 5), H = map.length;
    groundShadow(p, 0, -1, side.cx * 0.8, 2.4);
    g.clear();
    map.forEach((row, y) => row.forEach((ch, x) => {
      if (ch === ".") return;
      const c = ch <= "4" ? C[+ch] : M[ch.charCodeAt(0) - 97];
      g.set(x - side.cx, y - H, c);
    }));
    g.outline(C[0]);
    if (o.facing === "left") {
      for (let i = 0; i < g.c.length; i++) {
        const c = g.c[i];
        if (c) p.px(-(i % g.w + g.x0) - 1, Math.floor(i / g.w) + g.y0, c);
      }
    } else g.draw(p);
  }
  return { meta, draw };
}
