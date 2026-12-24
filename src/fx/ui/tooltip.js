import { CLOTH, HONEY, frame, icon, label, slot, ui } from "../_kit/farm-ui.js";
export const { meta, draw } = ui("Item tooltip","A small icon tooltip with a title and two short configurable text lines.",128,48,
  {item:"berry",title:"WILD BERRY",lines:["A TART FORAGED FRUIT.","ENERGY +8"]},(p,ph,C,o)=>{
  frame(p,-59,-19,118,38,C);p.tri(-35,18,-23,18,-29,23.5,HONEY[0]);p.tri(-32.5,17,-25.5,17,-29,20.5,HONEY[2]);slot(p,-53,-12,C,true);icon(p,o.item,-46,-5,ph);
  label(p,o.title,-34,-12,21,CLOTH[1]);
  const lines=Array.isArray(o.lines)?o.lines:[];
  for(let i=0;i<2;i++)label(p,lines[i],-34,-2+i*9,22);
});
