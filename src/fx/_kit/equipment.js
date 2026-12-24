import { asset, STEEL } from "./art.js";
import { metals } from "./metals.js";
import { groundShadow } from "./sprite.js";
import { toolArt } from "./tool-art.js";
import { toolColors, toolTiers } from "./tool-tiers.js";

// The tools with their own file in src/fx/tools: a 48 px icon each; the scarecrow and sprinkler stand in the field.
export function equipment(id,name,desc,palette,field=false){
  return asset({name,desc,tags:["equipment",id],size:[48,48],origin:[24,38],palette:palette===STEEL?metals.steel:palette,bg:field?"field":"dark",
    options:toolTiers.has(id)?{tier:0}:{}},
    (p,ph,C,o)=>{if(field)groundShadow(p,0,2,11,3);toolArt[id](p,toolColors(C,o.tier),ph);});
}
