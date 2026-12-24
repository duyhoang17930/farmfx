import { SUN, chip, frame, icon, label, ribbon, slot, ui } from "../_kit/farm-ui.js";
import { wave } from "../_kit/art.js";
import { clamp } from "../../core/index.js";
export const { meta, draw } = ui("Shop interface","A shop panel with editable stock, prices, gold total and highlighted row.",128,96,{
  title:"FARM STORE",amount:850,selected:-1,items:[{id:"seed",name:"SEEDS",price:15},{id:"milk",name:"MILK",price:60},{id:"ore",name:"ORE",price:45}]},(p,ph,C,o)=>{
  frame(p,-60,-43,120,88,C);ribbon(p,String(o.title).slice(0,17),-18,-46,70);icon(p,"coin",34,-32,ph);label(p,o.amount,41,-34,4);
  const rows=Array.isArray(o.items)?o.items.slice(0,3):[];
  const pick=clamp(o.selected<0?Math.round(1-wave(ph,1,.25)):Math.floor(o.selected),0,2);
  rows.forEach((item,i)=>{
    const y=-25+i*20;chip(p,-53,y-1,106,19,i===pick?SUN[1]:C[2]);p.rect(-52,y,104,16,i===pick?SUN[3]:C[4]);if(i===pick)p.rect(-52,y,104,1,SUN[4]);slot(p,-51,y+1,C,i===pick);
    icon(p,item?.id,-44,y+8,ph);label(p,item?.name,-31,y+6,12,C[0]);icon(p,"coin",29,y+8,0);label(p,item?.price,37,y+6,4,C[0]);
  });
});
