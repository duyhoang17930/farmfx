import { GOLD, LEAF, wave } from "../_kit/art.js";
import { leafy, limb, stem } from "../_kit/foliage.js";
import { tree } from "../_kit/tree-crowns.js";

export const { meta, draw } = tree("Hollow oak", "An ancient mossy oak with someone at home: two eyes blink in the hollow.",
  ["#20382e", "#345a38", "#507e42", "#80a450", "#c4cc78"], (p, phase, C, B, seed) => {
    const sway = Math.round(wave(phase));
    limb(p, B, -4, -18, -20 + sway, -31, 6); limb(p, B, 5, -19, 20 + sway, -32, 6);
    stem(p, B, { top: -32, w: 17 });
    p.poly([[-9, -3], [-16, 1], [-8, 1]], B[0]); p.poly([[9, -3], [16, 1], [8, 1]], B[0]); p.line(-10, -1, -14, 0, B[3]); p.line(10, -1, 14, 0, B[1]);
    p.ellipse(1, -14, 5.4, 7.2, B[4]); p.ellipse(1.6, -13.6, 5, 6.8, B[0]); p.ellipse(2, -13, 3.8, 5.6, 0xff1e161a);
    const open = phase < 0.62 || (phase > 0.68 && phase < 0.9), look = phase > 0.34 && phase < 0.6 ? 1 : 0;
    if (open) for (const x of [0, 3]) { p.rect(x, -15, 2, 2, GOLD[4]); p.px(x + look, -14, B[0]); }
    for (const [x, y, w] of [[-7, -9, 5], [-6, -8, 3], [-7, -23, 4], [5, -5, 4], [6, -4, 2]]) { p.line(x, y, x + w - 1, y, LEAF[3]); p.line(x, y + 1, x + w - 2, y + 1, LEAF[2]); }
    p.px(-7, -10, LEAF[4]); p.px(-6, -24, LEAF[4]);
    leafy(p, [[-18, -32, 10, 7], [18, -33, 10, 7], [-12, -42, 13, 9], [12, -42, 13, 9], [0, -48, 11, 6], [-6, -35, 11, 7], [8, -35, 11, 7]], C, { seed, dx: sway });
  }, { duration: 4, bark: ["#332a2e", "#584844", "#7e685a", "#a48c70", "#cebc94"] });
