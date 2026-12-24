import { rand } from "../../core/index.js";
import { LEAF, wave } from "../_kit/art.js";
import { leafy, limb, stem } from "../_kit/foliage.js";
import { shed, tree } from "../_kit/tree-crowns.js";

// Flower clusters hang in tapering tails of beads, pale at the top and deep at the tip, swinging from where they hang.
const TAILS = [[-23, -34, 14], [-14, -33, 19], [-5, -36, 13], [6, -35, 14], [14, -33, 20], [23, -34, 13], [-19, -31, 11], [-9, -31, 11], [10, -31, 11], [19, -31, 12]];
export const { meta, draw } = tree("Wisteria", "A twisted vine tree with long tails of lilac flowers swinging under its leaves.",
  ["#4a3a78", "#7458b0", "#a07cd8", "#cca8f0", "#f4e0ff"], (p, phase, C, bark, seed) => {
    const sway = Math.round(wave(phase) * 0.8);
    stem(p, bark, { top: -32, w: 7, bend: 2 });
    p.polyline([[-3, -2], [0, -8], [3, -14], [1, -20], [-1, -26]], bark[0]); p.polyline([[-4, -2], [-1, -8], [2, -14], [0, -20]], bark[4]);
    limb(p, bark, 0, -24, -17, -35, 3); limb(p, bark, 2, -24, 18, -35, 3);
    for (const [i, [x, y, l]] of TAILS.entries()) for (let j = 0; j <= l; j++) {
      const u = j / l, w = Math.max(0, Math.round(2.4 * (1 - u) ** 0.7)), X = x + Math.round(wave(phase, 1, i * 0.06 - u * 0.12) * 2.2 * u * u);
      for (let k = -w; k <= w; k++) { const n = rand(k + 5, j, seed + i); p.px(X + k, y + j, C[k === w && w ? 1 : u > 0.75 ? (n > 0.5 ? 1 : 2) : n > 0.66 ? 4 : n > 0.3 ? 3 : 2]); }
      if (w) { p.px(X - w - 1, y + j, C[0]); p.px(X + w + 1, y + j, C[0]); } if (j === l) p.px(X, y + j + 1, C[0]);
    }
    leafy(p, [[-19, -38, 9, 5], [19, -38, 9, 5], [-9, -43, 11, 7], [10, -43, 11, 7], [0, -40, 11, 6]], LEAF, { seed, dx: sway,
      dots: [[-21, -39], [-12, -44], [-3, -41], [8, -45], [17, -39], [2, -47]], dotColor: C[3], dotLight: C[4] });
    shed(p, phase, 3, C, seed, { from: -16 });
  });
