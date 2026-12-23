import { rand } from "../../core/index.js";
import { wave } from "../_kit/art.js";
import { leafy, limb, stem } from "../_kit/foliage.js";
import { tree } from "../_kit/tree-crowns.js";

// A weeping willow: a broad leafy dome on a stout, leaning trunk, and a curtain of foliage falling from the dome
// almost to the ground, longest at the sides so the whole tree reads as a fountain. The curtain is streaked in
// vertical strands, lit on the left, with a ragged hem; it parts in the middle so the trunk shows, and its hem
// swings more than its top in the wind.
export const { meta, draw } = tree("Willow", "A leaning trunk under a broad dome with a curtain of hanging green fronds.",
  ["#1f3a30", "#2f5640", "#46784b", "#6c9c5c", "#a8c97a"], (p, phase, C, bark, seed) => {
    const sway = wave(phase) * 1.3;
    const curtain = (front) => {
      for (let x = -26; x <= 26; x++) {
        const ax = Math.abs(x);
        if (front && ax < 7) continue;
        const top = -40 + ax * 0.22, r = rand(x, 3, seed + (front ? 1 : 0));
        const hem = front ? -14 + ax * -0.05 - (ax < 11 ? 12 - ax : 0) * 1.2 + r * 8 : -20 + r * 4;
        for (let y = Math.floor(top); y <= hem; y++) {
          const u = (y - top) / (hem - top), xx = x + Math.round(sway * u * u * 1.6);
          const streak = (x + 40) % 3, edge = y >= hem - 1;
          const c = !front ? C[1] : edge ? C[1] : x < -16 && streak === 0 ? C[4] : streak === 0 ? C[3] : streak === 1 ? C[2] : C[1];
          p.px(xx, y, c);
        }
        if (front) p.px(x + Math.round(sway * 1.6), Math.floor(hem) + 1, C[0]);
      }
    };
    curtain(false);
    stem(p, bark, { top: -36, bend: -3, w: 7 });
    limb(p, bark, -2, -28, -14, -38, 3);
    limb(p, bark, 0, -30, 13, -40, 3);
    curtain(true);
    leafy(p, [[-16, -37, 11, 7], [16, -37, 11, 7], [-7, -45, 12, 8], [8, -45, 12, 8], [0, -40, 15, 8]], C, { seed, dx: Math.round(sway * 0.5) });
  });
