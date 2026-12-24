import { fit } from "../../core/index.js";
import { metals } from "./metals.js";
// tier 1 to 8, from a first wooden tool to a late-game one
const materials=["wooden","stone","copper","iron","steel","golden","crystal","obsidian"].map(k=>metals[k]);
export const toolTiers=new Set(["axe","pickaxe","hoe","shovel","hammer","scythe","watering-can","fishing-rod"]);
export function toolColors(C,tier){
  const material=materials[Math.round(tier)-1];
  return material?fit(material,5):C;
}
