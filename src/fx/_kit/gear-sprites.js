import { hex } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, box, plate, round } from "./art.js";
import { withSurfaceDetail } from "./surface-detail.js";
const accents={health:RED,energy:WATER,luck:GOLD,speed:LEAF,magnet:VIOLET,defense:STEEL,strength:WOOD,
  iron:STEEL,golden:GOLD,crystal:WATER,leather:WOOD,wooden:WOOD,large:WOOD,magic:VIOLET,mining:STEEL,
  farming:LEAF,explorer:LEAF,fire:RED,ice:WATER};
const descriptions={
 helmet:"A fitted helmet with a light brow and shaded face opening.",
 armor:"A front-facing torso plate with shoulders and a lower hem.",
 boots:"A matched pair of boots with reinforced toes.",
 gloves:"A pair of work gloves with broad cuffs.",
 backpack:"A backpack with a front pocket, bright clasp and shoulder straps.",
 ring:"A ring with a polished stone set in the band.",
 amulet:"A hanging amulet with a faceted pendant.",
 cape:"A draped cape with a darker lining and neck clasp.",
};
const INK=hex("#1d1826");
// a pair of boots side-on, toes to the right, the far one a step behind and in shade
function boots(p,prefix,C){
  const iron=prefix==="iron",tall=prefix!=="speed";
  for(const [x,far] of [[-6,true],[4,false]]){
    const T=far?[C[0],C[0],C[1],C[2],C[3]]:C, top=tall?-27:-22, y0=far?-1:0;
    plate(p,[[x-4,top+y0],[x+3,top+y0],[x+3,-12+y0],[x+6,-9+y0],[x+10,-7+y0],[x+11,-4+y0],[x+11,-2+y0],[x-5,-2+y0],[x-5,-7+y0],[x-4,-12+y0]],T);
    p.rect(x-5,top+y0,9,3,T[3]);p.line(x-5,top+y0,x+3,top+y0,T[4]);            // the turned-down cuff
    p.rect(x-5,-3+y0,17,2,INK);p.rect(x-5,-4+y0,4,1,T[1]);                     // sole and heel
    p.line(x+5,-8+y0,x+9,-6+y0,T[4]);                                          // light on the toe cap
    if(prefix==="leather")for(let y=top+5;y<-10;y+=3){p.line(x+1,y+y0,x+3,y+1+y0,CREAM[3]);p.line(x+1,y+1+y0,x+3,y+y0,CREAM[3]);}
    if(iron){for(const y of [top+7,-13])p.line(x-4,y+y0,x+3,y+y0,T[0]);for(const y of [top+5,-15])p.px(x-3,y+y0,T[4]);p.line(x+4,-9+y0,x+9,-6+y0,T[0]);}
    if(prefix==="speed"&&!far)p.poly([[x-4,top+2+y0],[x-10,top-3+y0],[x-8,top+1+y0],[x-11,top+1+y0],[x-8,top+3+y0],[x-10,top+5+y0],[x-4,top+5+y0]],CREAM[4]);
    if(prefix==="magic"){p.px(x-1,-16+y0,GOLD[4]);p.px(x-1,-18+y0,GOLD[3]);p.glow(x-1,-17+y0,4,GOLD[4],0.3);}
  }
}
// a pair of gloves, palms toward us: four fingers, a thumb turned in, a flared cuff
function gloves(p,prefix,C){
  // a pair seen from the back of the hand: a flared cuff, the hand, four fingers with a little gap between them and
  // a thumb angled out; the far glove a step back and in shade
  for(const [x,far] of [[-6,true],[6,false]]){
    const a=x<0?-1:1, T=far?[C[0],C[0],C[1],C[2],C[3]]:C, y0=far?-2:0;
    p.beam(x+a*4,-13+y0,x+a*8,-19+y0,4.2,T[0]);p.beam(x+a*4,-13+y0,x+a*8,-19+y0,2.6,T[2]);
    for(const [k,h] of [[-3.3,6],[-1.1,8],[1.1,8.5],[3.3,6.5]]){
      const fx=x-a*k*0.0+k;p.beam(fx,-16+y0,fx,-16-h+y0,3.2,T[0]);p.beam(fx,-16+y0,fx,-16-h+y0,1.8,T[k<0?3:2]);p.px(fx-0.5,-16-h+1+y0,T[4]);
    }
    plate(p,[[x-5,-18+y0],[x+5,-18+y0],[x+5,-8+y0],[x-5,-8+y0]],T);
    p.line(x-3,-15+y0,x+3,-15+y0,T[1]);
    plate(p,[[x-6,-8+y0],[x+6,-8+y0],[x+7,-1+y0],[x-7,-1+y0]],T,3);p.line(x-6,-8+y0,x+6,-8+y0,T[0]);p.line(x-5,-7+y0,x+5,-7+y0,T[4]);
    if(prefix==="mining")for(const k of [-3.3,-1.1,1.1,3.3]){p.rect(x+k-1,-19+y0,2,2,STEEL[3]);p.px(x+k-1,-19+y0,STEEL[4]);}
    if(prefix==="farming")for(const [dx,dy] of [[-2,-13],[2,-11],[0,-15]])p.px(x+dx,dy+y0,CREAM[3]);
    if(prefix==="leather")for(let k=-4;k<=4;k+=2)p.px(x+k,-5+y0,CREAM[3]);
  }
}
// a rucksack: a rounded bag, a flap buckled down over it, a front pocket, straps at the sides, a grab loop on top
export function backpack(p,prefix,C){
  const w=prefix==="large"?13:10.5, top=prefix==="large"?-25:-23;
  p.arc(0,top,4,1.6,Math.PI,Math.PI*2,C[1]);
  for(const a of[-1,1]){p.rect(a*w-(a<0?1:0),top+5,1.5,top*-1-7,C[0]);}
  plate(p,[[-w,-3],[-w,top+6],[-w+3,top+1],[w-3,top+1],[w,top+6],[w,-3],[w-2,-1],[-w+2,-1]],C);
  if(prefix==="wooden")for(let y=top+6;y<-3;y+=4)p.line(-w+1,y,w-1,y,C[1]);
  p.poly([[-w+1,top+2],[w-1,top+2],[w-1,top+9],[0,top+12],[-w+1,top+9]],C[1]);
  p.polyline([[-w+1,top+9],[0,top+12],[w-1,top+9]],C[0]);p.line(-w+2,top+2,w-2,top+2,C[3]);
  p.rect(-1,top+10,2,5,C[0]);p.rect(-1.5,top+14,3,2.5,GOLD[3]);p.px(-1,top+14,GOLD[4]);
  plate(p,[[-w+3,-10],[w-3,-10],[w-3,-3],[-w+3,-3]],C,3);p.line(-w+3,-10,w-3,-10,C[0]);p.line(-w+4,-9,w-4,-9,C[4]);
  if(prefix==="large"){p.ellipse(0,top-1,w-2,2.8,RED[1]);p.ellipse(0,top-1.5,w-2.5,2,RED[3]);for(const a of[-1,1])p.line(a*(w-5),top-4,a*(w-5),top+2,WOOD[0]);}
  if(prefix==="magic"){p.poly([[0,-9],[2,-6.5],[0,-4],[-2,-6.5]],GOLD[4]);p.glow(0,-6.5,6,VIOLET[4],0.35);}
}
// a helm from the front: a dome, a brow band, a nasal guard and cheek plates around a dark opening
function helmet(p,prefix,C){
  if(prefix==="leather"){
    plate(p,[[-11,-12],[-11,-20],[-8,-27],[0,-29],[8,-27],[11,-20],[11,-12]],C);
    for(const a of[-1,1])plate(p,[[a*11,-14],[a*11,-4],[a*7,-5],[a*7,-13]],C,a<0?3:1);
    p.rect(-7,-13,14,8,INK);p.line(-10,-14,10,-14,C[3]);
    for(let x=-9;x<=9;x+=3)p.px(x,-16,C[1]);p.line(0,-28,0,-17,C[1]);
    return;
  }
  plate(p,[[-11,-13],[-11,-20],[-8,-27],[0,-30],[8,-27],[11,-20],[11,-13]],C);
  p.polyline([[-9,-21],[-6,-26],[0,-28.5]],C[4]);
  p.rect(-7,-12,14,8,INK);
  for(const a of[-1,1])plate(p,[[a*12,-14],[a*12,-6],[a*9,-3],[a*6,-4],[a*6,-12]],C,a<0?3:1);
  p.rect(-12,-16,24,3,C[3]);p.line(-12,-16,11,-16,C[4]);p.line(-12,-13,11,-13,C[0]);
  p.rect(-1,-13,2,7,C[2]);p.line(-1,-13,-1,-7,C[4]);
  if(prefix==="iron")for(const x of[-9,-4,4,9])p.px(x,-15,C[4]);
  if(prefix==="golden"){p.poly([[-3,-29],[0,-36],[3,-29]],RED[3]);p.line(0,-35,0,-30,RED[4]);p.ellipse(0,-15,1.3,1.1,RED[3]);}
  if(prefix==="crystal"){for(const [x,h] of[[-5,5],[0,8],[5,5]]){p.poly([[x-2,-27+Math.abs(x)*0.3],[x,-27-h],[x+2,-27+Math.abs(x)*0.3]],C[3]);p.line(x,-27-h+1,x,-27,C[4]);}p.glow(0,-31,6,C[4],0.3);}
}
export function gearSprite(id){ return withSurfaceDetail(gearBase(id),undefined,{min:24}); }
function gearBase(id){
  const [prefix,kind]=id.split("-"), palette=accents[prefix];
  return asset({name:id.replaceAll("-"," "),desc:descriptions[kind],size:[48,48],origin:[24,36],palette,
    tags:["equipment",kind,prefix],bg:"dark",duration:1,fps:1},(p,_phase,C)=>{
    if(kind==="helmet")helmet(p,prefix,C);else if(kind==="armor"){
      plate(p,[[-13,-24],[-6,-28],[-3,-25],[3,-25],[6,-28],[13,-24],[11,-17],[8,-17],[8,-5],[-8,-5],[-8,-17],[-11,-17]],C);
      p.line(-8,-17,-5,-14,C[1]);p.line(8,-17,5,-14,C[1]);p.line(0,-18,0,-6,C[1]);p.px(-1,-15,C[4]);
      p.polyline([[-6,-22],[0,-19],[6,-22]],C[4]);p.line(-8,-9,8,-9,C[3]);
    }else if(kind==="boots")boots(p,prefix,C);
    else if(kind==="gloves")gloves(p,prefix,C);
    else if(kind==="backpack")backpack(p,prefix,C);else if(kind==="ring"){
      p.ring(0,-13,10,3.4,GOLD[0]);p.ring(0,-13,10,1.4,GOLD[2]);p.arc(0,-13,10,1,2.6,4.4,GOLD[4]);
      p.poly([[0,-29],[6,-24],[5,-19],[-5,-19],[-6,-24]],C[1]);
      p.poly([[0,-28],[4,-24],[0,-20],[-4,-24]],C[3]);p.px(-1,-25,C[4]);
    }else if(kind==="amulet"){
      p.polyline([[-10,-29],[-7,-19],[0,-12],[7,-19],[10,-29]],GOLD[2]);
      p.line(-9,-28,-6,-19,GOLD[4]);round(p,0,-10,6.3,7.4,C);p.px(0,-12,CREAM[4]);
    }else{
      // a cloak hung from the shoulders: a short mantle over a flaring drape that falls in folds, open at the
      // front to show its dark lining, a wavy hem, and a pair of clasps joined by a chain at the throat
      if(prefix==="explorer"){p.ellipse(0,-27,8,4.5,C[0]);p.ellipse(0,-27,6.5,3.2,C[1]);}
      p.poly([[-11,-25],[11,-25],[16,-3],[-16,-3]],C[0]);
      const hem=[[15,-3],[11,-1],[6,-3],[2,-1],[-2,-1],[-6,-3],[-11,-1],[-15,-3]];
      p.poly([[-9,-27],[9,-27],[13,-15],[15,-3],...hem.slice(1,-1),[-15,-3],[-13,-15]],C[2]);
      p.poly([[3,-24],[9,-27],[13,-15],[15,-3],[11,-1],[6,-3]],C[1]);
      for(const k of[-10,-5,5,10]){p.line(k*0.45,-22,k,-3,C[k<0?1:0]);p.line(k*0.45-1,-22,k-1,-3,C[k<0?3:2]);}
      p.poly([[-1.5,-22],[1.5,-22],[3,-2],[-3,-2]],INK);
      p.polyline(hem,C[0]);
      p.poly([[-11,-27],[11,-27],[13,-21],[7,-18],[0,-19],[-7,-18],[-13,-21]],C[3]);
      p.line(-10,-27,10,-27,C[4]);p.polyline([[-13,-21],[-7,-18],[0,-19],[7,-18],[13,-21]],C[1]);
      round(p,0,-22,2.6,2.4,GOLD);p.px(-1,-23,GOLD[4]);p.px(0,-22,RED[3]);
      if(prefix==="fire")for(const x of[-12,-7,-2,3,8,13]){p.tri(x-1.5,-2,x+1.5,-2,x,-6,GOLD[3]);p.px(x,-4,GOLD[4]);}
      if(prefix==="ice"){p.polyline([[-15,-4],[-12,-6],[-9,-4],[-6,-6],[-3,-4],[0,-6],[3,-4],[6,-6],[9,-4],[12,-6],[15,-4]],CREAM[4]);p.glow(0,-12,10,C[4],0.15);}
      if(prefix==="explorer"){p.rect(-11,-11,4,4,WOOD[2]);p.line(-11,-11,-8,-11,WOOD[4]);}
    }
  });
}
