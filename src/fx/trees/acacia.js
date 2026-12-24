import { wave } from "../_kit/art.js";
import { leafy, limb, stem } from "../_kit/foliage.js";
import { tree } from "../_kit/tree-crowns.js";

export const { meta, draw } = tree("Acacia", "A savanna acacia: thin forking limbs under flat plates of leaf.",
  ["#34402a", "#566a32", "#84963e", "#b8bc54", "#e8dc88"], (p, phase, C, bark, seed) => {
    const sway = Math.round(wave(phase));
    stem(p, bark, { top: -20, w: 6, bend: -3 });
    limb(p, bark, -2, -17, -17 + sway, -34, 3);
    limb(p, bark, -2, -19, 5 + sway, -44, 3);
    limb(p, bark, -1, -16, 19 + sway, -31, 3);
    limb(p, bark, 8, -24, 11 + sway, -33, 2);
    leafy(p, [[-18, -35, 11, 4], [-10, -37, 9, 4]], C, { seed, dx: sway });
    leafy(p, [[18, -32, 10, 4], [11, -34, 8, 4]], C, { seed: seed + 1, dx: sway });
    leafy(p, [[-6, -46, 12, 4], [12, -46, 12, 4], [3, -49, 14, 5]], C, { seed: seed + 2, dx: sway });
  }, { bark: ["#3a2c2c", "#604840", "#8c6a54", "#b4906c", "#dcc098"] });
