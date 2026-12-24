import { asset, GOLD, WOOD } from "./art.js";
import { metals } from "./metals.js";
import { gear } from "./equipment.js";
import { groundShadow } from "./sprite.js";
import { toolArt } from "./tool-art.js";
import { toolColors } from "./tool-tiers.js";

const specs={
  hoe:["A long-handled flat-bladed hoe.","hoe"], sickle:["A hooked steel sickle.","hook"],
  shears:["Two hinged blades with red handles.","scissors"], "milking-bucket":["A bucket with a wire handle and white milk.","bucket"],
  "bug-net":["A mesh ring on a wooden handle.","net"], "magnifying-glass":["A brass-rimmed glass lens.","lens"],
  compass:["A brass compass with a moving needle.","compass"], "grappling-hook":["A three-pronged hook on a coil of rope.","grapple"],
  "hand-drill":["A compact drill with a spinning auger.","drill"],chainsaw:["A motor housing and long toothed bar.","chainsaw"],
  jackhammer:["A tall impact tool with a pulsing chisel.","jackhammer"],
  "advanced-sprinkler":["A rotating sprinkler with four spray arms.","spray"],
  "golden-sprinkler":["A gold sprinkler with two wide spray arms.","spray"],
  "irrigation-pipe":["A metal elbow pipe with a valve.","pipe"],
  backpack:["A stitched backpack with pockets and straps.","pack"],
  "fishing-bait":["A curled red bait worm.","bait"],"fishing-hook":["A small steel hook with barbed point.","hook-wire"],
  "treasure-detector":["A detector with a search coil and signal display.","detector"],
};
const moving=new Set(["compass","drill","chainsaw","jackhammer","spray","detector","bait"]);
export function extraTool(id){
  const [desc,kind]=specs[id], gold=id==="golden-sprinkler", field=kind==="spray";
  const palette=gold||["lens","compass"].includes(kind)?GOLD:kind==="pack"?WOOD:metals.steel;
  return asset({name:id.replaceAll("-"," "),desc,tags:["tool",kind],size:[48,48],origin:[24,38],palette,
    fps:moving.has(kind)?12:1,duration:moving.has(kind)?2:1,bg:field?"field":"dark",options:id==="hoe"?{tier:0}:{}},
    (p,t,C,o)=>{if(field)groundShadow(p,0,1,9,2.6);gear(p,field,q=>toolArt[id](q,toolColors(C,o.tier),t));});
}
