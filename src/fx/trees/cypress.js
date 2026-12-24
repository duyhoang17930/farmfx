import { rand } from "../../core/index.js";
import { wave } from "../_kit/art.js";
import { stem } from "../_kit/foliage.js";
import { tree } from "../_kit/tree-crowns.js";

// One tall flame of foliage in upswept tufts, bending from the tip.
export const { meta, draw } = tree("Cypress", "A tall, narrow evergreen like a dark green flame.",
  ["#1c332e", "#2a5040", "#3c7450", "#62985a", "#a4c470"], (p, phase, C, bark, seed) => {
    stem(p, bark, { top: -8, w: 5 });
    const W = (y) => { const u = (-5 - y) / 49; return u < 0 || u > 1 ? -1 : 10 * Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * Math.pow(u, 0.62))), 0.85); };
    const inside = (x, y) => { const w = W(y); return w > 0 && Math.abs(x) < w + (rand(Math.floor((x + 40) / 2), Math.floor((y + 80) / 4), seed) - 0.5) * 2; };
    for (let y = -56; y <= -4; y++) {
      const s = Math.round(wave(phase, 1, y * 0.003) * 1.6 * ((-y - 5) / 50) ** 2);
      for (let x = -12; x <= 12; x++) {
        if (!inside(x, y)) { if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) p.px(x + s, y, C[0]); continue; }
        // tufts: narrow teardrops leaning out and up, each lit at its tip
        const col = Math.floor((x + 40) / 4), v = (y + 90 + Math.abs(x) * 0.8 + (col & 1) * 5) % 10, k = x / Math.max(3, W(y));
        const t = (k < -0.35 ? 3 : k < 0.3 ? 2.5 : 1.6) + (v < 2 ? 1 : v > 7.5 ? -1 : 0) + (rand(x + 50, y + 90, seed) - 0.5) * 0.5;
        p.px(x + s, y, C[Math.max(1, Math.min(4, Math.round(t)))]);
      }
    }
  });
