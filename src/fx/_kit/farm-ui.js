import { clamp, ramp } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, WATER, round, wave } from "./art.js";
import { drawRawIcon } from "./raw-items.js";
import { drawProcessedIcon } from "./processed-items.js";
import { drawComponentIcon } from "./component-items.js";
import { drawGemIcon } from "./gem-items.js";
import { drawProduceIcon } from "./produce-items.js";
import { drawAnimalItemIcon } from "./animal-items.js";
import { drawFoodIcon } from "./food-items.js";
import { drawConsumableIcon } from "./consumable-items.js";
import { drawSpecialIcon } from "./special-items.js";
import { drawSeedIcon } from "./seed-items.js";

// the look of every window: parchment in a honey-wood frame, written on in dark ink, with red cloth ribbons.
// The ramp runs from ink (0) through two tans to the paper (3) and its light (4).
const UI = ["#5a3038", "#b07a54", "#dcb27c", "#f3daa6", "#fff4d2"];
export const INK = ramp(UI)[0];
export const HONEY = ramp(["#4a2634", "#8f4c3a", "#c67d45", "#eaab5c", "#ffdc98"]);
export const CLOTH = ramp(["#5e2038", "#a83644", "#dd5c4e", "#ff9268", "#ffcfa0"]);
export const GRASS = ramp(["#24443c", "#3f7a44", "#69ab4a", "#a2d458", "#e4f58c"]);
export const SKY = ramp(["#263a66", "#37699e", "#4fa3cc", "#8edce4", "#e6fcf4"]);
export const HAZE = ramp(["#38224e", "#64408c", "#9a62c0", "#cc98e4", "#f6dcff"]);
export const SUN = ramp(["#6b3426", "#b06a28", "#e6a437", "#ffd75e", "#fff6b8"]);
const GLASS = ramp(["#2f1d33", "#4a3044", "#6b4a58"]);

export function ui(name,desc,width,height,options,paint,extra={}){
  return asset({name,desc,tags:["ui","pixel",...name.toLowerCase().split(" ")],size:[width,height],
    origin:[width/2,height/2],palette:UI,bg:"dark",duration:2.4,options,...extra},paint);
}

/** A rectangle with its corner pixels cut, r deep. */
export function chip(p,x,y,w,h,c,r=1){
  for(let j=0;j<h;j++){const k=Math.max(0,r-Math.min(j,h-1-j));p.rect(x+k,y+j,w-k*2,1,c);}
}
/** A sheet of paper sunk in its surroundings: a shadow along the top and left, a light along the bottom. */
export function paper(p,x,y,w,h,C){
  p.rect(x,y,w,h,C[3]);p.rect(x,y,w,1,C[1]);p.rect(x,y,1,h,C[1]);p.rect(x+1,y+1,w-1,1,C[2]);p.rect(x+1,y+1,1,h-1,C[2]);
  p.rect(x+1,y+h-1,w-1,1,C[4]);p.rect(x+w-1,y+1,1,h-1,C[4]);
  // a few fibres, so a big sheet is not a flat slab
  if(h>34)for(let i=0;i<w*h/260;i++){const u=(i*37+11)%(w-14),v=(i*53+7)%(h-10);p.rect(x+6+u,y+5+v,2+i%3,1,i%3?C[4]:C[2]);}
}
export function frame(p,x,y,w,h,C){
  const b=h<30?3:5,X=x+w-1,Y=y+h-1,H=HONEY;
  chip(p,x,y,w,h,H[0],b>3?3:2);chip(p,x+1,y+1,w-2,h-2,H[2],b>3?2:1);
  // the rails: lit along the top and left, shaded along the bottom and right
  p.rect(x+3,y+1,w-6,1,H[4]);p.rect(x+1,y+3,1,h-6,H[4]);p.rect(x+3,Y-1,w-6,1,H[1]);p.rect(X-1,y+3,1,h-6,H[1]);
  if(b>3){
    p.rect(x+3,y+2,w-6,1,H[3]);p.rect(x+2,y+3,1,h-6,H[3]);
    for(let q=x+16;q<X-14;q+=29){p.rect(q,y+3,7,1,H[1]);p.rect(q+9,Y-2,6,1,H[3]);}
    for(let q=y+16;q<Y-14;q+=27){p.rect(x+3,q,1,6,H[1]);p.rect(X-2,q+5,1,5,H[3]);}
  }
  p.rect(x+b-1,y+b-1,w-b*2+2,h-b*2+2,H[0]);
  paper(p,x+b,y+b,w-b*2,h-b*2,C);
  // turned pegs hold the corners
  if(b>3)for(const cx of[x+3,X-3])for(const cy of[y+3,Y-3]){chip(p,cx-3,cy-3,7,7,H[0],2);chip(p,cx-2,cy-2,5,5,GOLD[2],1);p.rect(cx-1,cy-2,2,1,GOLD[4]);p.rect(cx-2,cy-1,1,2,GOLD[4]);p.px(cx+1,cy+1,GOLD[1]);}
}
/** A raised button with a thick underside. on: green, or any other ramp. */
export function button(p,x,y,w,h,C,on=false){
  const B=on===true?GRASS:on||[C[0],C[1],C[2],C[4],C[4]];
  chip(p,x,y,w,h,B[0]);p.rect(x+1,y+1,w-2,h-2,on?B[2]:C[3]);
  p.rect(x+1,y+1,w-2,1,on?B[4]:C[4]);if(on)p.rect(x+1,y+2,w-2,Math.max(1,Math.floor(h/3)-1),B[3]);
  p.rect(x+1,y+h-3,w-2,2,B[1]);
}
/** A gauge: a dark glass tube, a glossy fill, a bright front edge. */
export function gauge(p,x,y,w,h,value,R,C,notches=4){
  void C;chip(p,x,y,w,h,HONEY[0]);p.rect(x+1,y+1,w-2,h-2,GLASS[1]);p.rect(x+1,y+1,w-2,1,GLASS[0]);
  fillGauge(p,x,y,w,h,Math.round((w-2)*clamp(value)),R);
  for(let i=1;i<notches;i++){const q=x+Math.round(w*i/notches);p.rect(q,y+1,1,Math.max(1,Math.floor((h-2)/2)),HONEY[0],.55);}
}
export function fillGauge(p,x,y,w,h,full,R){
  if(full<=0)return;
  p.rect(x+1,y+1,full,h-2,R[2]);p.rect(x+1,y+1,full,Math.max(1,Math.floor(h/3)),R[3]);
  if(h>5)p.rect(x+1,y+h-3,full,2,R[1]);
  p.rect(x+2,y+(h>5?2:1),Math.max(1,full-3),1,R[4]);p.rect(x+full,y+1,1,h-2,R[4]);
}
export function label(p,s,x,y,max,C=INK){
  p.text([...String(s??"").normalize("NFC")].slice(0,max).join(""),x,y,C,{font:"mini"});
}
/** A title on a red cloth ribbon, its tails folded behind, centred on x. */
export function ribbon(p,s,x,y,w){
  const R=CLOTH,X=Math.round(x-w/2);
  for(const a of[-1,1]){
    const e=a<0?X-9:X+w-5;chip(p,e,y+3,14,13,R[0],0);p.rect(e+1,y+4,12,11,R[1]);
    for(let i=0;i<6;i++){const k=5-Math.abs(i*2-5)/2|0;p.rect(a<0?e:e+14-k,y+4+i*2,k,2,0);}
    p.tri(a<0?X:X+w-5,y+13,a<0?X+5:X+w,y+13,a<0?X+5:X+w-5,y+17,R[0]);
  }
  chip(p,X,y,w,14,R[0]);p.rect(X+1,y+1,w-2,12,R[2]);p.rect(X+1,y+1,w-2,1,R[4]);p.rect(X+1,y+2,w-2,3,R[3]);p.rect(X+1,y+11,w-2,2,R[1]);
  for(let q=X+4;q<X+w-3;q+=3)p.px(q,y+11,R[3]);
  p.text(s,x+1,y+6,R[0],{font:"mini",align:"center"});p.text(s,x,y+5,CREAM[4],{font:"mini",align:"center"});
}
export function slot(p,x,y,C,selected=false){
  // a shallow dish pressed into the paper; the chosen one is ringed in gold
  chip(p,x,y,15,15,selected?HONEY[0]:C[1]);p.rect(x+1,y+1,13,13,selected?C[3]:C[2]);
  if(selected){p.rect(x+1,y+1,13,1,GOLD[3]);p.rect(x+1,y+1,1,13,GOLD[3]);p.rect(x+1,y+13,13,1,GOLD[2]);p.rect(x+13,y+1,1,13,GOLD[2]);for(const [a,b] of[[1,1],[13,1],[1,13],[13,13]])p.px(x+a,y+b,GOLD[4]);}
  else{p.rect(x+1,y+13,13,1,C[4]);p.rect(x+13,y+2,1,12,C[4]);}
}

export const ITEM_IDS=["carrot","apple","wheat","seed","wood","ore","fish","egg","milk","coin","berry","stone"];
const icons = {
  seed(p,x,y) {
    p.poly([[x-3,y-4],[x+3,y-4],[x+4,y+4],[x-4,y+4]],GOLD[0]);p.rect(x-2,y-3,5,6,GOLD[3]);
    p.line(x,y+1,x+2,y-2,LEAF[2]);p.dot(x-2,y-2,GOLD[4],.9);
  },
  ore(p,x,y) {
    p.poly([[x-5,y+1],[x-3,y-3],[x+1,y-4],[x+5,y],[x+3,y+4],[x-3,y+4]],STEEL[1]);
    p.poly([[x-4,y],[x-2,y-3],[x+1,y-3],[x+4,y],[x+1,y+2],[x-2,y+2]],STEEL[3]);
    p.px(x-1,y-1,GOLD[4]);p.px(x+2,y+1,GOLD[2]);
  },
  fish(p,x,y) {
    p.tri(x-1,y,x-5,y-3,x-5,y+3,WATER[2]);round(p,x+1,y,4,2.7,WATER);
    p.px(x+3,y-1,WATER[0]);p.px(x+3,y-2,WATER[4]);
  },
  coin(p,x,y,ph=0) {
    const w=2+2*Math.abs(wave(ph,1,.25));round(p,x,y,w,4.2,GOLD);
    if(w>3.1){p.line(x,y-2,x,y+2,GOLD[4]);p.px(x+1,y-1,GOLD[2]);}
  },
  ingot(p,x,y) {
    p.poly([[x-4,y-4],[x+4,y-4],[x+6,y+3],[x+5,y+4],[x-5,y+4],[x-6,y+3]],STEEL[0]);
    p.poly([[x-4,y-1],[x+4,y-1],[x+5,y+3],[x-5,y+3]],STEEL[2]);
    p.poly([[x-3,y-3],[x+3,y-3],[x+4,y-1],[x-4,y-1]],STEEL[3]);
    p.poly([[x+4,y-1],[x+5,y+3],[x+3,y+3]],STEEL[1]);
    p.line(x-3,y-3,x+2,y-3,STEEL[4]);p.line(x-4,y-1,x+3,y-1,STEEL[4]);
  },
};

const itemPainters = [drawRawIcon, drawProcessedIcon, drawComponentIcon, drawGemIcon, drawProduceIcon, drawAnimalItemIcon, drawFoodIcon, drawConsumableIcon, drawSpecialIcon, drawSeedIcon];

export function icon(p,id,x,y,ph){
  if(Object.hasOwn(icons,id))icons[id](p,x,y,ph);
  else itemPainters.some((draw)=>draw(p,id,x,y));
}

export function itemGrid(p,C,ph,o,{x,y,cols,rows}){
  const items=Array.isArray(o.items)?o.items:[];
  const select=clamp(o.selected<0?Math.floor(ph*cols*rows):Math.floor(o.selected),0,cols*rows-1);
  for(let i=0;i<cols*rows;i++){
    const px=x+i%cols*17,py=y+Math.floor(i/cols)*17;
    slot(p,px,py,C,i===select);
    icon(p,items[i],px+7,py+7,ph);
  }
}
export function meter(p,ph,C,o,kind){
  const value=clamp(o.value<0?0.64+wave(ph)*.25:o.value), main=kind==="health"?CLOTH:SKY;
  frame(p,-43,-11,86,22,C);
  if(kind==="health"){
    ["01100110","12211221","13222221","12222221","01222210","00122100","00011000"].forEach((row,j)=>[...row].forEach((v,i)=>{if(+v)p.rect(-36+i*1.5,-5+j*1.5,2,2,+v===1?CLOTH[0]:+v===3?CLOTH[4]:CLOTH[2]);}));
  }else{
    p.poly([[-26,-8],[-36,2],[-31,2],[-33,8],[-22,-3],[-27,-3]],SUN[0]);p.poly([[-27.5,-6],[-34,1],[-29.5,1],[-31,5],[-24.5,-2],[-28.5,-2]],SUN[3]);
    p.line(-28,-5,-32,-1,SUN[4]);
  }
  gauge(p,-21,-5,59,10,value,main,C,4);
}
