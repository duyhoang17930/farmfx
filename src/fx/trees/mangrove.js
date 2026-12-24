import { WATER, wave } from "../_kit/art.js";
import { leafy, limb } from "../_kit/foliage.js";
import { tree } from "../_kit/tree-crowns.js";

export const { meta, draw } = tree("Mangrove", "A swamp tree standing in shallow water on a cage of arching roots.",
  ["#1f3c34", "#2f6048", "#4c8a54", "#84b45e", "#cce08c"], (p, phase, C, B, seed, o) => {
    const sway = Math.round(wave(phase));
    if (o.water) { p.ellipse(0, 0, 25, 6, WATER[1]); p.ellipse(0, 0, 23.5, 5, WATER[2]); }
    // each root leaves the trunk, arches over and goes down into the water with a ripple at its foot
    const root = (x, y0, back) => {
      const n = 26; for (let i = 0; i <= n; i++) { const u = i / n, X = Math.round(x * Math.sin(u * Math.PI / 2)), Y = Math.round(-y0 + (y0 + (back ? -2 : 2)) * u ** 2.6); p.px(X - 1, Y, B[0]); p.px(X + 1, Y, back ? B[0] : B[1]); p.px(X, Y, B[back ? 1 : 3]); p.px(X, Y - 1, B[back ? 0 : 4]); }
      if (!o.water) return; const r = 2 + Math.round(1 + wave(phase, 1, x * 0.07)); p.line(x - r, back ? -1 : 3, x + r, back ? -1 : 3, WATER[4]);
    };
    for (const [x, y] of [[-9, 14], [10, 15]]) root(x, y, 1);
    limb(p, B, 0, -14, -13 + sway, -31, 4); limb(p, B, 1, -15, 13 + sway, -33, 4);
    for (let y = -34; y <= -10; y++) { const x = Math.round(wave((y + 34) / 60) * 1.5); for (let k = -3; k <= 3; k++) p.px(x + k, y, B[Math.abs(k) === 3 ? 0 : k < 0 ? 3 : k < 2 ? 2 : 1]); }
    for (const [x, y] of [[-18, 17], [18, 18], [-11, 12], [12, 12], [1, 11]]) root(x, y, 0);
    leafy(p, [[-16, -35, 10, 7], [16, -36, 10, 7], [-8, -45, 10, 7], [8, -46, 11, 7], [0, -38, 12, 7]], C, { seed, dx: sway });
  }, { shadow: false, options: { water: true }, bark: ["#33262c", "#5c4440", "#866454", "#ae8a6c", "#d8b890"] });
