import { clamp, fit } from "../../core/index.js";
import { asset, LEAF, WOOD } from "../_kit/art.js";
import { leafy, limb, stem } from "../_kit/foliage.js";
import { MAPLE, maple, sprout } from "../_kit/tree-crowns.js";
import { groundShadow } from "../_kit/sprite.js";
import { draw as drawStump } from "../tiles/stump.js";

export const { meta, draw } = asset({
  name: "Tree regrowth", desc: "Four selectable stages from cut stump to sapling, young tree and mature maple.",
  tags: ["tree", "growth", "stump"], size: [64,64], origin: [32,56],
  palette: MAPLE, duration: 6, fps: 12, options: { stage: -1, leaves: LEAF },
}, (p, phase, C, o) => {
  const stage = o.stage < 0 ? (phase >= 0.95 ? 0 : Math.floor(phase * 4)) : clamp(Math.round(o.stage),0,3);
  if (stage === 0) {
    drawStump(p,0,{ palette: WOOD });
  } else if (stage === 1) {
    sprout(p,0,fit(o.leaves,5));
  } else if (stage === 2) {
    const leaves = fit(o.leaves,5);
    groundShadow(p,0,0,9,2.8);
    stem(p,WOOD,{ top:-18,w:5 });
    limb(p,WOOD,0,-9,-7,-18,2);
    limb(p,WOOD,1,-11,7,-20,2);
    leafy(p,[[-8,-21,7,6],[8,-22,7,6],[0,-29,8,7],[0,-22,8,6]],leaves,{ seed:o.seed });
  } else {
    groundShadow(p,0,-1,13,3.6);
    maple(p,C,WOOD,0,o.seed);
  }
});
