import { CLOTH, HAZE, SUN, frame, label, ui } from "../_kit/farm-ui.js";
import { round } from "../_kit/art.js";
import { clamp } from "../../core/index.js";
export const { meta, draw } = ui("Day clock","A configurable day and time readout with a sun or moon icon.",112,32,{day:7,hour:-1,minute:30},(p,ph,C,o)=>{
  frame(p,-50,-12,100,24,C);
  const hour=clamp(Math.floor(o.hour<0?ph*24:o.hour),0,23),night=hour<6||hour>=18;
  const x=-38,y=0;
  p.rect(-20,-8,1,16,C[2]);
  if(night){round(p,x,y,6,6,HAZE);p.ellipse(x+3,y-2,4.4,4,C[3]);p.px(x+5,y-4,HAZE[2]);p.px(x+3,y+1,HAZE[2]);}
  else {for(let i=0;i<8;i++){const a=i*Math.PI/4;p.line(x+Math.cos(a)*6,y+Math.sin(a)*6,x+Math.cos(a)*8,y+Math.sin(a)*8,SUN[2]);}round(p,x,y,5,5,SUN);}
  label(p,"DAY "+o.day,-15,-7,14);
  label(p,String(hour).padStart(2,"0")+":"+String(clamp(Math.floor(o.minute),0,59)).padStart(2,"0"),-15,1,8,CLOTH[1]);
});
