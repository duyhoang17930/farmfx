import { asset, CREAM, GOLD, STEEL, WATER, WOOD, box, post, wave } from "./art.js";
import { groundShadow } from "./sprite.js";

export const NIGHT = STEEL[0];
export function window(p,x,y,w,h,lit=false) {
  p.rect(x-1,y-1,w+2,h+3,CREAM[1]);p.rect(x,y,w,h,lit?GOLD[3]:NIGHT);
  p.line(x,y,x+w-1,y,lit?GOLD[4]:WATER[3]);
  p.line(x+Math.floor(w/2),y,x+Math.floor(w/2),y+h-1,CREAM[2]);
  p.line(x,y+Math.floor(h/2),x+w-1,y+Math.floor(h/2),CREAM[2]);
  p.line(x-1,y+h,x+w,y+h,CREAM[4]);
}

export function doorway(p,x,y,w,h,C,open=0) {
  p.rect(x-1,y-h-1,w+2,h+1,CREAM[1]);p.rect(x,y-h,w,h,NIGHT);
  const panel = Math.round(w*(1-open));
  if(panel>=2){
    p.rect(x,y-h,panel,h,WOOD[1]);p.rect(x+1,y-h+1,panel-1,h-2,C[2]);
    for(let i=2;i<panel;i+=3)p.line(x+i,y-h+2,x+i,y-2,C[1]);
    p.px(x+panel-2,y-4,GOLD[4]);
  }
  p.line(x-1,y-1,x+w,y-1,CREAM[2]);
}

export function gable(p, x, foot, w, h, peak, C, roof, depth=6) {
  groundShadow(p,x+depth*0.5,foot,w/2+depth+1,4);
  const a=x-w/2,b=x+w/2,y=foot-h, top=y-peak;
  box(p,a,foot,w,h,depth,C);
  // clapboard: a board every three rows, each seam a shadow with a lit lip under it
  for(let yy=foot-4;yy>y+1;yy-=3){p.line(a+1,yy,b-2,yy,C[1]);p.line(a+2,yy+1,b-2,yy+1,C[3]);}
  for(let yy=foot-4;yy>y-depth;yy-=3)p.line(b,yy,b+depth-1,yy-depth+1,C[0]);
  // corner posts, a stone footing, and the roof's shadow along the top of the wall
  p.line(a+1,y+1,a+1,foot-2,C[4]);p.line(b-2,y+1,b-2,foot-2,C[3]);
  p.rect(a,foot-2,w,2,STEEL[1]);for(let xx=a+1;xx<b-1;xx+=4){p.px(xx,foot-2,STEEL[2]);p.px(xx+2,foot-1,STEEL[2]);}
  p.poly([[b-1,foot],[b+depth,foot-depth],[b+depth,foot-depth-2],[b-1,foot-2]],STEEL[0]);
  // the roof: a dark shell, the lit plane, then shingle courses staggered down the slope
  p.poly([[a-2,y],[x,top-2],[x+depth+2,top-depth-2],[b+depth+2,y-depth],[b+2,y]],roof[0]);
  p.poly([[x+1,top],[x+depth+1,top-depth-1],[b+depth+1,y-depth],[b+1,y-1]],roof[2]);
  const sx=(b-x)/peak, n=Math.floor(peak/2.5);
  for(let k=1;k<=n;k++){
    const u=k/n, px=x+1+(b-x)*u, py=top+peak*u;
    p.line(Math.round(px),Math.round(py),Math.round(px+depth),Math.round(py-depth),roof[1]);
    p.line(Math.round(px-1),Math.round(py-1),Math.round(px+depth-1),Math.round(py-depth-1),roof[3]);
    for(let j=(k%2)+1;j<depth;j+=2)p.px(Math.round(px+j-1),Math.round(py-j+1),roof[1]);
  }
  // the gable end, in front of the roof's underside: upright boards and a round vent
  p.poly([[a,y],[x,top],[b,y]],C[2]);
  for(let xx=a+3;xx<b-2;xx+=3){const ty=Math.ceil(y-peak*(1-Math.abs(xx-x)/(w/2)))+2;if(ty<y)p.line(xx,ty,xx,y,C[1]);}
  const vy=Math.round(y-peak*0.45);p.circle(x,vy,2.4,CREAM[1]);p.circle(x,vy,1.4,NIGHT);p.line(x-1,vy,x+1,vy,CREAM[2]);
  p.line(a,y+1,b-1,y+1,C[0]);
  p.polyline([[a-2,y],[x,top-2],[b+1,y]],roof[4]);
  p.polyline([[a-1,y+1],[x,top],[b,y+1]],CREAM[1]);
  p.line(x,top-2,x+depth+1,top-depth-3,roof[4]); // ridge cap
}

export function cabin(config) {
  const { name, desc, w, h, peak, decoration, roof } = config;
  return asset({name,desc,tags:["building","property"],size:[80,64],origin:[40,53],palette:config.palette,
    duration:3.2,options:{open:-1,lit:true}},(p,ph,C,o)=>{
    const open = o.open < 0 ? Math.max(0,wave(ph,1,-0.18)) : Math.max(0,Math.min(1,o.open));
    gable(p,-3,0,w,h,peak,C,roof);
    decoration(p,ph,C,o,open);
  });
}

export function tableLegs(p,w,y,h,C=WOOD){post(p,-w/2+2,y,h,C);post(p,w/2-3,y,h,C);}
