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
// a cuirass seen from the front: layered pauldrons, a breastplate pinched at the waist, a collar, a belt and tassets,
// with each material's own finish: stitching and laces, rivets and lames, gilt trim and a gem, crystal facets
function armor(p,prefix,C){
  const leather=prefix==="leather", gold=prefix==="golden", crystal=prefix==="crystal";
  // tassets under the belt
  for(const x of[-6,0,6]){plate(p,[[x-3.2,-9],[x+3.2,-9],[x+2.8,-2],[x-2.8,-2]],C,x<0?3:x>0?1:2);p.line(x-2,-3,x+2,-3,C[leather?2:4]);}
  // the breastplate
  const chest=[[-8,-27],[-3,-26],[3,-26],[8,-27],[10.5,-21],[9.5,-14],[7.5,-9],[-7.5,-9],[-9.5,-14],[-10.5,-21]];
  plate(p,chest,C);
  p.polyline([[-8,-18],[-4,-15.5],[0,-17],[4,-15.5],[8,-18]],C[1]);
  if(!leather){p.line(0,-25,0,-10,C[4]);p.line(1,-25,1,-10,C[1]);}
  // the collar: a dark neck opening ringed by a rolled gorget
  p.ellipse(0,-26.5,4.4,2,INK);p.arc(0,-27,5.4,1.4,0.15,Math.PI-0.15,C[3]);p.arc(0,-27,5.4,1,0.3,1.2,C[4]);
  // pauldrons: two lames each, rimmed
  for(const a of[-1,1]){
    for(const [dy,r] of[[0,6],[3,5]]){p.ellipse(a*10.5,-23+dy,r,3.6,C[0]);p.ellipse(a*10.5-0.4,-23.4+dy,r-1,2.6,a<0?C[3]:C[2]);p.line(a*10.5-r+2,-25.2+dy,a*10.5+r-3,-25.4+dy,C[4]);}
    if(!leather)for(const dx of[-3,0,3])p.px(a*10.5+dx,-21,C[4]);
  }
  // the belt and buckle
  p.rect(-8,-11,16,3,WOOD[0]);p.rect(-7.5,-10.5,15,2,WOOD[2]);p.line(-7,-10.5,7,-10.5,WOOD[3]);
  p.rect(-2,-11.5,4,4,GOLD[0]);p.rect(-1,-10.5,2,2,GOLD[3]);p.px(-1,-10.5,GOLD[4]);
  if(leather){
    for(let y=-24;y<=-13;y+=2){p.px(-8.5+(y+24)*0.1,y,CREAM[2]);p.px(8.5-(y+24)*0.1,y,CREAM[2]);}
    for(let y=-23;y<=-15;y+=2.6){p.line(-1.6,y,1.6,y+1.6,CREAM[3]);p.line(1.6,y,-1.6,y+1.6,CREAM[3]);}
    p.line(0,-24,0,-13,C[0]);
  }else if(gold){
    p.polyline([[-9.5,-21],[-8,-17],[-6.5,-13]],GOLD[4]);p.polyline([[9.5,-21],[8,-17],[6.5,-13]],C[1]);
    p.poly([[0,-23],[2.6,-20.5],[0,-17.5],[-2.6,-20.5]],GOLD[0]);round(p,0,-20.5,1.8,2,RED);p.px(-0.6,-21.4,CREAM[4]);
    for(const a of[-1,1])p.arc(a*4.5,-18,2.2,1,a<0?-0.2:Math.PI*0.2,a<0?Math.PI*0.8:Math.PI*1.2,GOLD[4]);
  }else if(crystal){
    for(const [x0,y0,x1,y1] of[[-8,-24,-2,-12],[-4,-26,4,-14],[3,-25,8,-15]])p.line(x0,y0,x1,y1,C[4]);
    p.poly([[0,-23],[2.2,-20],[0,-16.5],[-2.2,-20]],C[4]);p.glow?.(0,-20,8,C[4],0.3);
  }else{
    for(const y of[-14,-12.5])p.line(-8.5,y,8.5,y,C[1]);
    for(const [x,y] of[[-7.5,-24],[7.5,-24],[-8.5,-15],[8.5,-15],[-6,-9.8],[6,-9.8]])p.px(x,y,C[4]);
  }
}
// a ring in three-quarter view: the far side of the band thin, the near side broad and lit, a raised setting on top
// and a stone cut to say what the ring does
function ring(p,prefix,C){
  const cx=0,cy=-9,R=8.4,r=6.6,pt=(a)=>[cx+Math.cos(a)*R,cy+Math.sin(a)*r];
  const band=prefix==="defense"||prefix==="strength"?STEEL:GOLD;
  for(let i=0;i<16;i++){const a0=Math.PI+i*Math.PI/16,a1=a0+Math.PI/16;p.beam(...pt(a0),...pt(a1),2.4,band[0]);p.beam(...pt(a0),...pt(a1),1,band[1]);}
  for(let i=0;i<16;i++){const a0=i*Math.PI/16,a1=a0+Math.PI/16;p.beam(...pt(a0),...pt(a1),4.6,band[0]);}
  for(let i=0;i<16;i++){const a0=i*Math.PI/16,a1=a0+Math.PI/16;p.beam(...pt(a0),...pt(a1),2.8,i<4?band[2]:i<11?band[3]:band[2]);}
  p.polyline([pt(0.5),pt(1.2),pt(1.9),pt(2.5)].map(([x,y])=>[x,y+0.6]),band[4]);
  if(prefix==="speed")for(const a of[-1,1]){p.poly([[a*7,-13],[a*14,-18],[a*13,-15],[a*15,-14],[a*12,-12],[a*13,-10.5],[a*8,-10]],CREAM[0]);p.poly([[a*7.6,-12.5],[a*13,-16.6],[a*12,-14.6],[a*13.6,-13.8],[a*11.4,-12],[a*8,-10.8]],CREAM[4]);p.line(a*9,-12,a*12.5,-15,CREAM[2]);}
  // the setting: a cup with prongs gripping the stone
  p.poly([[-4.5,-14],[4.5,-14],[3,-18],[-3,-18]],band[0]);p.poly([[-3.6,-14.6],[3.6,-14.6],[2.4,-17.4],[-2.4,-17.4]],band[2]);p.line(-3,-15,3,-15,band[4]);
  const g=prefix==="luck"?LEAF:C, y=-22;
  if(prefix==="health"){p.poly([[0,y+5],[-5.5,y-0.5],[-5,y-3.5],[-2.5,y-4.5],[0,y-2.5],[2.5,y-4.5],[5,y-3.5],[5.5,y-0.5]],g[0]);p.poly([[0,y+3.6],[-4.4,y-0.6],[-4,y-3],[-2.4,y-3.6],[0,y-1.6],[2.4,y-3.6],[4,y-3],[4.4,y-0.6]],g[2]);p.poly([[-4,y-2.6],[-2.4,y-3.2],[-0.6,y-1.4],[-2,y+1]],g[3]);p.px(-2.6,y-2.4,CREAM[4]);}
  else if(prefix==="luck")for(const [dx,dy] of[[-2.3,-2.3],[2.3,-2.3],[-2.3,2.3],[2.3,2.3]]){round(p,dx*0.95,y+dy*0.95,2.7,2.7,g);p.line(0,y,dx*0.6,y+dy*0.6,g[1]);}
  else if(prefix==="defense"){const sh=[[-4.6,y-4.5],[4.6,y-4.5],[4.2,y+0.5],[0,y+5],[-4.2,y+0.5]];plate(p,sh,C);p.line(0,y-3.5,0,y+3.5,C[4]);p.line(-3,y-1,3,y-1,C[4]);}
  else if(prefix==="strength"){p.rect(-4.5,y-4.5,9,9,RED[0]);p.rect(-3.5,y-3.5,7,7,RED[2]);p.poly([[-3.5,y-3.5],[3.5,y-3.5],[1.5,y-1.5],[-1.5,y-1.5]],RED[4]);p.poly([[-3.5,y-3.5],[-1.5,y-1.5],[-1.5,y+1.5],[-3.5,y+3.5]],RED[3]);p.poly([[3.5,y+3.5],[1.5,y+1.5],[-1.5,y+1.5],[-3.5,y+3.5]],RED[1]);}
  else if(prefix==="magnet"){p.arc(0,y,4.2,3,Math.PI,Math.PI*2,C[0]);p.arc(0,y,4.2,1.6,Math.PI,Math.PI*2,C[2]);for(const a of[-1,1]){p.rect(a*4.2-1.5,y,3,4,C[0]);p.rect(a*4.2-0.8,y,1.6,3.3,C[2]);p.rect(a*4.2-1.5,y+2.4,3,2,STEEL[3]);}p.line(-3,y-3.6,0,y-4.4,C[4]);}
  else{p.poly([[0,y-5],[4.5,y-2.5],[4.5,y+2.5],[0,y+5],[-4.5,y+2.5],[-4.5,y-2.5]],g[0]);p.poly([[0,y-4],[3.6,y-2],[3.6,y+2],[0,y+4],[-3.6,y+2],[-3.6,y-2]],g[2]);p.poly([[0,y-4],[3.6,y-2],[0,y],[-3.6,y-2]],g[4]);p.poly([[-3.6,y-2],[0,y],[0,y+4],[-3.6,y+2]],g[3]);p.px(-1.5,y-2.5,CREAM[4]);}
  for(const [x,yy] of[[-6,y-6],[6.5,y-3]])p.px(x,yy,CREAM[4]);p.px(-6,y-7,CREAM[2]);p.px(-7,y-6,CREAM[2]);p.px(-5,y-6,CREAM[2]);p.px(-6,y-5,CREAM[2]);
}
export function gearSprite(id){ return withSurfaceDetail(gearBase(id),undefined,{min:24}); }
function gearBase(id){
  const [prefix,kind]=id.split("-"), palette=accents[prefix];
  return asset({name:id.replaceAll("-"," "),desc:descriptions[kind],size:[48,48],origin:[24,36],palette,
    tags:["equipment",kind,prefix],bg:"dark",duration:1,fps:1},(p,_phase,C)=>{
    if(kind==="helmet")helmet(p,prefix,C);else if(kind==="armor")armor(p,prefix,C);else if(kind==="boots")boots(p,prefix,C);
    else if(kind==="gloves")gloves(p,prefix,C);
    else if(kind==="backpack")backpack(p,prefix,C);else if(kind==="ring")ring(p,prefix,C);else if(kind==="amulet"){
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
