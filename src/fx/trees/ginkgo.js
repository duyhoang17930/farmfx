import { wave } from "../_kit/art.js";
import { leafy, limb, stem } from "../_kit/foliage.js";
import { shed, tree } from "../_kit/tree-crowns.js";

export const { meta, draw } = tree("Ginkgo", "A golden autumn ginkgo on a carpet of its own leaves.",
  ["#6a4424", "#a8702c", "#dca038", "#f8cc50", "#fff09c"], (p, phase, C, bark, seed) => {
    const sway = Math.round(wave(phase));
    for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt(i / 34), x = Math.cos(a) * r * 21, y = Math.sin(a) * r * 5; p.px(x, y, C[2 + (i % 3)]); if (i % 2) p.px(x + 1, y, C[2]); }
    stem(p, bark, { top: -34, w: 6 });
    limb(p, bark, -1, -16, -11 + sway, -27, 3);
    limb(p, bark, 1, -20, 11 + sway, -32, 3);
    leafy(p, [[-11, -28, 9, 7], [11, -30, 9, 7], [-7, -39, 9, 8], [8, -41, 8, 8], [0, -47, 7, 6], [0, -34, 10, 7]], C, { seed, dx: sway });
    shed(p, phase, 4, C, seed, { wide: 34 });
  }, { bark: ["#3a3034", "#5e4c4a", "#88705e", "#b09878", "#d8c8a0"] });
