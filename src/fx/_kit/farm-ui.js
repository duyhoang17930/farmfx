import { clamp } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, round, wave } from "./art.js";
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
import { panel } from "./ui.js";

const UI = ["#342b42","#563d53","#835966","#b67c72","#ecc196"];

export function ui(name,desc,width,height,options,paint,extra={}){
  return asset({name,desc,tags:["ui","pixel",...name.toLowerCase().split(" ")],size:[width,height],
    origin:[width/2,height/2],palette:UI,bg:"dark",duration:2.4,options,...extra},paint);
}

// A carved wooden frame round an inset panel in the asset palette, brass nails at the corners: the board look of
// cozy farm menus, so every window, toast and bar reads as one family.
export function frame(p,x,y,w,h,C){
  const b=h<30?3:5, X1=x+w-1, Y1=y+h-1;
  // the wooden board: dark outline, lit top-left bevel, shaded bottom-right, two tones of plank between
  panel(p,x,y,w,h,{outline:WOOD[0],rim:WOOD[3],top:WOOD[3],body:WOOD[2],low:WOOD[1]},{r:3});
  p.line(x+3,y+1,X1-3,y+1,WOOD[4]);p.line(x+1,y+3,x+1,Y1-3,WOOD[4]);
  p.line(x+3,Y1-1,X1-3,Y1-1,WOOD[1]);p.line(X1-1,y+3,X1-1,Y1-3,WOOD[1]);
  if(b>3){
    // grain streaks and the joints between the planks of the rails
    for(const [gy,gx0,gx1] of [[y+2,x+10,x+w*0.38],[y+3,x+w*0.55,X1-14],[Y1-2,x+w*0.6,X1-10],[Y1-3,x+12,x+w*0.3]])p.line(gx0,gy,gx1,gy,WOOD[2]);
    for(const jx of [x+Math.round(w*0.3),x+Math.round(w*0.72)]){p.line(jx,y+1,jx,y+b-1,WOOD[1]);p.line(jx+1,y+2,jx+1,y+b-1,WOOD[4]);}
    for(const jy of h>60?[y+Math.round(h*0.5)]:[]){p.line(x+1,jy,x+b-1,jy,WOOD[1]);p.line(X1-b+1,jy,X1-1,jy,WOOD[1]);}
  }
  // the panel sits recessed in the board: shadow along its top and left, a lit lip along the bottom
  const ix=x+b,iy=y+b,iw=w-b*2,ih=h-b*2;
  p.rect(ix-1,iy-1,iw+2,ih+2,WOOD[0]);
  p.rect(ix,iy,iw,ih,C[1]);
  p.rect(ix,iy,iw,Math.min(ih-2,b>3?7:Math.floor(ih*0.4)),C[2]);
  p.line(ix,iy,ix+iw-1,iy,C[0]);p.line(ix,iy,ix,iy+ih-1,C[0]);
  if(b>3){p.line(ix+1,iy+1,ix+iw-1,iy+1,C[0]);p.line(ix+1,iy+1,ix+1,iy+ih-1,C[0]);}
  p.line(ix+1,iy+ih-1,ix+iw-1,iy+ih-1,C[2]);
  // brass corner brackets, each with a rivet
  if(b>3)for(const [sx,sy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
    const cx=sx>0?x:X1-8, cy=sy>0?y:Y1-8, R=(dx,dy,w,h,c)=>p.rect(sx>0?cx+dx:cx+9-dx-w,sy>0?cy+dy:cy+9-dy-h,w,h,c);
    R(0,0,9,4,GOLD[0]);R(0,0,4,9,GOLD[0]);
    R(1,1,7,2,GOLD[3]);R(1,1,2,7,GOLD[3]);R(1,1,7,1,GOLD[4]);R(1,1,1,7,GOLD[4]);
    R(2,2,1,1,GOLD[1]);R(6,1,1,2,GOLD[2]);R(1,6,2,1,GOLD[2]);
  }else for(const [nx,ny] of [[x+1,y+1],[X1-1,y+1],[x+1,Y1-1],[X1-1,Y1-1]])p.px(nx,ny,GOLD[3]);
}
// A raised button: outline, lit top, face, shaded underside. The selected one is brass with dark text room.
export function button(p,x,y,w,h,C,selected=false){
  p.rect(x,y,w,h,WOOD[0]);
  p.rect(x+1,y+1,w-2,h-2,selected?GOLD[2]:C[2]);
  p.line(x+1,y+1,x+w-2,y+1,selected?GOLD[4]:C[3]);p.px(x+1,y+2,selected?GOLD[3]:C[3]);
  p.line(x+1,y+h-2,x+w-2,y+h-2,selected?GOLD[1]:C[1]);
}
// A recessed gauge track with a glossy fill: highlight on top, shade on the lower rows, notch marks.
export function gauge(p,x,y,w,h,value,R,C,notches=4){
  p.rect(x,y,w,h,WOOD[0]);p.rect(x+1,y+1,w-2,h-2,C[0]);p.line(x+1,y+h-2,x+w-2,y+h-2,C[1]);
  const full=Math.round((w-2)*clamp(value));
  if(full>0){
    p.rect(x+1,y+1,full,h-2,R[2]);
    if(h>4)p.rect(x+1,y+h-3,full,2,R[1]);
    p.line(x+1,y+1,x+full,y+1,R[4]);if(h>5)p.line(x+2,y+2,x+Math.max(2,full*0.6),y+2,R[3]);
    p.line(x+full,y+1,x+full,y+h-2,R[3]);
  }
  for(let i=1;i<notches;i++){const nx=x+Math.round(w*i/notches);p.line(nx,y+1,nx,y+h-2,WOOD[0],.45);}
}
export function label(p,s,x,y,max,C=CREAM[4]){
  p.text([...String(s??"").normalize("NFC")].slice(0,max).join(""),x,y,C,{font:"mini"});
}
export function slot(p,x,y,C,selected=false){
  p.rect(x,y,15,15,selected?GOLD[4]:WOOD[0]);p.rect(x+1,y+1,13,13,selected?GOLD[2]:C[0]);
  p.rect(x+2,y+2,11,11,C[1]);p.line(x+2,y+2,x+12,y+2,C[0]);p.line(x+2,y+2,x+2,y+12,C[0]);
  p.line(x+2,y+13,x+12,y+13,selected?GOLD[3]:C[2]);p.line(x+13,y+3,x+13,y+13,selected?GOLD[3]:C[2]);
  if(selected)for(const [cx,cy] of [[x,y],[x+14,y],[x,y+14],[x+14,y+14]])p.px(cx,cy,GOLD[3]);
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
  const value=clamp(o.value<0?0.64+wave(ph)*.25:o.value), main=kind==="health"?RED:WATER;
  frame(p,-43,-11,86,22,C);
  if(kind==="health"){
    p.poly([[-35,-5],[-31,-5],[-29,-2],[-27,-5],[-23,-5],[-23,0],[-29,6],[-35,0]],main[2]);
    p.line(-34,-3,-32,-4,main[4]);
  }else{
    p.poly([[-27,-7],[-35,1],[-30,1],[-32,6],[-23,-2],[-28,-2]],GOLD[3]);
    p.line(-28,-5,-32,-1,GOLD[4]);
  }
  gauge(p,-21,-5,59,10,value,main,C,4);
}
