import { wave } from "../_kit/art.js";
import { leafy, limb } from "../_kit/foliage.js";
import { tree } from "../_kit/tree-crowns.js";

// The trunk is the tree: a swollen bottle with folds down it, and a few stubby limbs with small tufts at their ends.
const half = (y) => 11.5 - 0.5 * Math.cos(y / 7) - Math.max(0, y - 16) * 0.42 + Math.max(0, 3 - y) * 1.3;
export const { meta, draw } = tree("Baobab", "A huge bottle-shaped trunk with a few stubby limbs and small tufts of leaf.",
  ["#2c4030", "#466a38", "#6e9644", "#a8c05c", "#e0e094"], (p, phase, C, B, seed) => {
    const sway = Math.round(wave(phase));
    for (const [x, y, w] of [[-19, -41, 5], [-9, -46, 5], [9, -47, 5], [19, -40, 5]]) limb(p, B, x * 0.25, -28, x + sway, y, w);
    for (let y = 0; y <= 33; y++) {
      const w = half(y), a = Math.round(-w), b = Math.round(w);
      for (let x = a; x <= b; x++) {
        const k = (x - a) / (b - a), fold = Math.sin(k * 15 + Math.sin(y / 9) * 0.8);
        let t = k < 0.12 ? 3 : k < 0.3 ? 4 : k < 0.58 ? 3 : k < 0.82 ? 2 : 1;
        if (fold < -0.72 && y < 29) t = Math.max(1, t - 1);
        p.px(x, -y, x === a || x === b ? B[0] : B[t]);
      }
    }
    for (const [x, y] of [[-4, -13], [-3, -13], [-4, -12], [-3, -12], [-3, -11]]) p.px(x, y, B[0]);
    for (const [i, [x, y, rx, ry]] of [[-20, -41, 9, 5], [20, -40, 8, 5], [-9, -47, 9, 5], [9, -48, 10, 5]].entries())
      leafy(p, [[x - rx * 0.3, y, rx * 0.8, ry], [x + rx * 0.35, y - 1, rx * 0.7, ry]], C, { seed: seed + i, dx: sway });
  }, { bark: ["#43333a", "#6e5450", "#987664", "#c09c80", "#e4c8a4"] });
