import { CLOTH, frame, icon, label, ribbon, slot, ui } from "../_kit/farm-ui.js";
import { wave } from "../_kit/art.js";
export const { meta, draw } = ui("Crafting menu","A recipe panel with configurable ingredient slots, quantities and output.",112,64,
  {title:"CRAFT",ingredients:[{id:"wood",count:3},{id:"stone",count:2}],result:"seed"},(p,ph,C,o)=>{
  frame(p,-52,-26,104,52,C);ribbon(p,String(o.title).slice(0,16),0,-30,60);
  const things=Array.isArray(o.ingredients)?o.ingredients.slice(0,3):[];
  things.forEach((item,i)=>{const x=-43+i*17;slot(p,x,-7,C);icon(p,item?.id,x+7,0,ph);label(p,item?.count,x+6,12,2);});
  const x=10+Math.round(wave(ph)*2);
  p.rect(x-1,-2,9,5,CLOTH[0]);p.tri(x+6,-7,x+14,.5,x+6,8,CLOTH[0]);p.rect(x,-1,8,3,CLOTH[2]);p.tri(x+7,-4.5,x+12,.5,x+7,5.5,CLOTH[2]);p.rect(x,-1,8,1,CLOTH[3]);slot(p,28,-7,C,true);icon(p,o.result,35,0,ph);
});
