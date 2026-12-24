import { ease, rand, seg } from "../../core/index.js";
import { asset } from "./art.js";
import { toss } from "./creature.js";
import { cloud, nugget, splinter, starburst } from "./fx-bits.js";

export function burst(name,desc,tag,C,duration,paint,options={}){
  return asset({name,desc,tags:["feedback",tag],size:[48,48],origin:[24,33],duration,fps:24,loop:false,palette:C,options},
    (p,u,P,o)=>{if(u>=0&&u<1)paint(p,u,P,o);});
}

export function chips(p,u,C,o,count,kind){
  for(let i=0;i<count;i++){
    const start=rand(i,11,o.seed)*0.08, age=Math.max(0,u-start);
    if(u<start)continue;
    const side=rand(i,2,o.seed)<.54?-1:1, speed=0.35+rand(i,3,o.seed)*0.65;
    const y0=-3-rand(i,9,o.seed)*3, floor=-4+rand(i,13,o.seed)*7;
    const g=toss(0,y0,side*speed*40,-18-speed*38,age,260,floor);
    // each lands, rests a moment on the ground, then shrinks away
    const left=(1-seg(u,.62+rand(i,5,o.seed)*.2,.96)), s=(0.9+rand(i,6,o.seed)*1.9)*left;
    if(left<.12)continue;
    if(kind==="wood")splinter(p,g.x,g.y,(2.5+rand(i,6,o.seed)*3)*left,g.landed?i*.7:i+age*16,C);
    else nugget(p,g.x,g.y,s,C,i+(g.landed?0:age*9));
  }
}

export function glints(p,u,C,o,n=6){
  starburst(p,0,-11,u,C,o.seed,n,15,.72);
}

export function puff(p,u,C,o,n=7){
  const list=[];
  for(let i=0;i<n;i++){
    const delay=0.1*rand(i,1,o.seed);
    if(u<delay)continue;
    const k=seg(u,delay,0.86+delay),a=i*2.399;
    // thrown out fast along the ground, then lifting and shrinking
    const out=ease.outCubic(k)*(5+rand(i,4,o.seed)*11);
    const r=(2.6+rand(i,6,o.seed)*2.4)*Math.min(1,k*7)*(1-ease.inQuad(k));
    list.push([Math.cos(a)*out,-2+Math.sin(a)*out*.34-k*k*7,r]);
  }
  cloud(p,list,C,.86);
}

export function weather(name,desc,palette,paint,{size=[96,64],duration=3,bg="field",options={}}={}){
  const [w,h]=size;
  return asset({name,desc,tags:["weather","environment",name.toLowerCase()],size,origin:[w/2,h/2],palette,duration,bg,fps:18,options},
    (p,ph,C,o)=>paint(p,ph,C,o,w/2,h/2));
}
