import { CLOTH, SUN, frame, label, ribbon, ui } from "../_kit/farm-ui.js";
import { wave } from "../_kit/art.js";
import { clamp } from "../../core/index.js";
export const { meta, draw } = ui("Calendar","A 28-day seasonal calendar with a configurable current day and marked dates.",128,80,
  {season:"SPRING",day:10,events:[5,13,21]},(p,ph,C,o)=>{
  frame(p,-60,-36,120,74,C);ribbon(p,String(o.season).slice(0,16),0,-39,72);
  const events=Array.isArray(o.events)?o.events:[],day=clamp(Math.round(o.day),1,28);
  for(let i=0;i<28;i++){
    const x=-51+(i%7)*15,y=-20+Math.floor(i/7)*12;
    const on=i+1===day;p.rect(x,y,13,11,on?SUN[0]:C[2]);p.rect(x+(on?1:0),y+(on?1:0),on?11:12,on?9:10,on?SUN[wave(ph)>0.7?4:3]:C[4]);label(p,i+1,x+2,y+3,2,(i%7)>4&&!on?CLOTH[1]:C[0]);
    if(events.includes(i+1)){p.rect(x+9,y+7,3,3,CLOTH[2]);p.px(x+9,y+7,CLOTH[4]);}
  }
});
