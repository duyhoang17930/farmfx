import { LEAF, wave } from "../_kit/art.js";
import { tree } from "../_kit/tree-crowns.js";
import { leafy, limb, stem } from "../_kit/foliage.js";

export const { meta, draw } = tree("Birch", "A slender pale trunk with broken dark bark marks and a light, airy crown.",
  LEAF, (p, phase, C, bark, seed) => {
    const sway = Math.round(wave(phase));
    stem(p, bark, { top: -40, w: 5, bend: -1, bands: true });
    limb(p, bark, -1, -24, -8 + sway, -34, 2);
    limb(p, bark, 0, -28, 8 + sway, -38, 2);
    leafy(p, [[-9, -36, 8, 8], [9, -38, 8, 9], [-3, -46, 9, 7], [5, -48, 7, 6], [0, -38, 8, 7]], C, { seed, dx: sway });
  }, { bark: ["#4b454e", "#776568", "#c7b6a0", "#ede0c3", "#fff2d5"] });
