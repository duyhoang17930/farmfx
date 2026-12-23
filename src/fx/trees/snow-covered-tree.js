import { hex } from "../../core/index.js";
import { wave } from "../_kit/art.js";
import { stem, tiers } from "../_kit/foliage.js";
import { tree } from "../_kit/tree-crowns.js";

// The pine's scalloped tiers, each wearing a cap of snow over its upper half: lit on the left, shaded on the
// right, its lower edge dripping in uneven lumps over the dark needles. A tier's snow never covers the tier above
// it, which stays in front.
const NEEDLE = ["#172e31", "#21443f", "#2c5f4b", "#427c56", "#73a067"].map(hex);
const TIERS = [[-55, -41, 8], [-47, -27, 12], [-37, -9, 17]];
const width = ([top, bottom, half], y) => Math.round(1 + (half - 1) * Math.pow((y - top) / (bottom - top), 1.5));

export const { meta, draw } = tree("Snow-covered tree", "A tiered evergreen under thick snow caps with dark needles showing beneath.",
  ["#45607a", "#7d97ad", "#b4c9d6", "#dfeaee", "#fbfbf4"], (p, phase, C, bark, seed) => {
    const sway = Math.round(wave(phase) * 0.8);
    stem(p, bark, { top: -10, w: 5 });
    tiers(p, TIERS, NEEDLE, { dx: sway, seed });
    const covered = (t, x, y) => TIERS.slice(0, t).some((T) => y >= T[0] && y <= T[1] && Math.abs(x) <= width(T, y));
    TIERS.forEach((T, t) => {
      const [top, bottom] = T, span = bottom - top;
      for (let y = top; y <= bottom; y++) {
        const w = width(T, y);
        for (let x = -w; x <= w; x++) {
          const drip = top + span * 0.72 + ((x * 7 + t * 3 + 64) % 5 === 0 ? 2 : (x + 64) % 3 === 0 ? 1 : 0);
          if (y > drip || covered(t, x, y)) continue;
          const rel = x / Math.max(1, w);
          p.px(x + sway, y, y === Math.floor(drip) ? C[2] : rel < -0.35 ? C[4] : rel > 0.45 ? C[2] : C[3]);
        }
      }
    });
  });
