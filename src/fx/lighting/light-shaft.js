// A shaft of daylight through a hole in a dungeon ceiling: a beam that widens to the floor in three hard bands,
// a few brighter rays inside it, a stepped pool where it lands and dust turning slowly in the light. All of it is
// light (the additive buffer), so an engine can take it as a light and the floor under it stays the floor.
import { fit, rand, TAU } from "../../core/index.js";

export const meta = {
  name: "Light shaft",
  desc: "Daylight falling through a ceiling hole: a widening banded beam, rays, a stepped pool on the floor and drifting dust.",
  tags: ["lighting", "light", "dungeon", "shaft", "god-ray"], size: [112, 176], origin: [56, 156],
  duration: 4, fps: 12, loop: true, bg: "dark",
  options: { palette: ["#6a4a3a", "#b08a5a", "#e8c890", "#fff0c8", "#ffffff"], seed: 1, height: 140, pool: 26 },
};

export function draw(p, t, o) {
  const C = fit(o.palette, 5), H = o.height, R = o.pool, top = 6, phase = t / meta.duration;
  // the beam: three bands across its width, fading towards the ceiling
  for (let y = -H; y <= 0; y++) {
    const v = (y + H) / H, w = top + (R - top) * v, fade = 0.45 + 0.55 * v;
    for (let x = Math.floor(-w); x <= Math.ceil(w); x++) {
      const e = 1 - Math.abs(x) / w;
      if (e <= 0) continue;
      const band = e > 0.62 ? 0.18 : e > 0.3 ? 0.12 : 0.06;
      p.light(x, y, C[3], band * fade);
    }
  }
  // rays: a few thin brighter streaks along the beam, drifting a little
  for (let i = 0; i < 4; i++) {
    const u = (i + 0.5) / 4 - 0.5 + Math.sin(phase * TAU + i * 1.7) * 0.04;
    for (let y = -H; y <= -4; y += 1) {
      const v = (y + H) / H, w = top + (R - top) * v;
      if ((y + i * 3) % 7 < 4) p.light(u * 2 * w * 0.8, y, C[4], 0.1 * (0.4 + 0.6 * v));
    }
  }
  // the pool on the floor: a flattened ellipse in three steps
  for (const [k, s] of [[0.08, 1], [0.07, 0.72], [0.06, 0.45]]) {
    const rx = R * s * 1.15, ry = rx / 2;
    for (let y = Math.floor(-ry); y <= Math.ceil(ry); y++) for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++)
      if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) p.light(x, y, C[3], k);
  }
  // dust turning in the light
  for (let i = 0; i < 14; i++) {
    const v = (rand(i, 1, o.seed) + phase * (0.08 + rand(i, 2, o.seed) * 0.06)) % 1, y = -H * (1 - v) * 0.95;
    const w = top + (R - top) * (1 - Math.abs(y) / H), x = (rand(i, 3, o.seed) * 2 - 1) * w * 0.8 + Math.sin((phase + i * 0.13) * TAU) * 2;
    if ((t * 12 + i) % 9 < 7) { p.px(x, y, C[4]); p.light(x, y, C[4], 0.35); }
  }
}
