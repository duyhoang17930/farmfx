import { RED, wave } from "../_kit/art.js";
import { leafy, limb, stem } from "../_kit/foliage.js";
import { tree } from "../_kit/tree-crowns.js";

const SPOTS = [[-17, -28], [-10, -38], [-2, -29], [5, -40], [16, -30], [9, -25], [-7, -46]];
export const { meta, draw } = tree("Apple tree", "A low, spreading orchard tree hung with red apples; fruit: 0 to 7 of them.",
  ["#23402e", "#37683a", "#569446", "#8cc054", "#d0e47c"], (p, phase, C, bark, seed, o) => {
    const sway = Math.round(wave(phase));
    stem(p, bark, { top: -24, w: 8, bend: 1 });
    limb(p, bark, -1, -11, -14 + sway, -24, 3);
    limb(p, bark, 2, -13, 14 + sway, -25, 3);
    leafy(p, [[-15, -27, 10, 7], [15, -28, 10, 7], [-8, -38, 11, 9], [8, -39, 11, 9], [0, -29, 12, 7]], C, { seed, dx: sway });
    for (const [i, [x, y]] of SPOTS.slice(0, o.fruit).entries()) {
      const X = x + sway, Y = y + Math.round(0.5 + 0.5 * wave(phase, 1, i * 0.3));
      p.circle(X, Y, 2.9, C[0]); p.circle(X, Y, 2, RED[2]); p.px(X + 1, Y + 1, RED[1]); p.px(X - 1, Y - 1, RED[4]); p.px(X, Y - 3, bark[1]);
    }
  }, { options: { fruit: 7 } });
