import { asset, STEEL } from "./art.js";
import { metals } from "./metals.js";
import { Scaled } from "./scaled.js";
import { groundShadow } from "./sprite.js";
import { toolArt } from "./tool-art.js";
import { toolColors, toolTiers } from "./tool-tiers.js";

/** Gear is laid out large and drawn at this size, so an axe is about as long as the hero is tall, like the armor. */
export const GEAR=.74;
/** Paint gear: the icon stays centred on its canvas; with stand, its foot stays on the ground instead. */
export function gear(p,stand,paint){
  const {tx,ty}=p;
  if(!stand){const x=p.toX(0,-4),y=p.toY(0,-4);p.tx=x;p.ty=y;}
  paint(new Scaled(p,GEAR));p.tx=tx;p.ty=ty;
}
// The tools with their own file in src/fx/tools: a 48 px icon each; the scarecrow and sprinkler stand in the field.
export function equipment(id,name,desc,palette,field=false){
  return asset({name,desc,tags:["equipment",id],size:[48,48],origin:[24,38],palette:palette===STEEL?metals.steel:palette,bg:field?"field":"dark",
    options:toolTiers.has(id)?{tier:0}:{}},
    (p,ph,C,o)=>{if(field)groundShadow(p,0,1,9,2.6);gear(p,field,q=>toolArt[id](q,toolColors(C,o.tier),ph));});
}
