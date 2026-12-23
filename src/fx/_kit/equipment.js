import { asset, CREAM, GOLD, LEAF, RED, STEEL, WATER, WOOD, round, wave } from "./art.js";
import { groundShadow } from "./sprite.js";
import { toolColors, toolTiers } from "./tool-tiers.js";

function grip(p,x,y,ex,ey) {
  p.beam(x,y,ex,ey,3,WOOD[0]);p.line(x-0.6,y-1,ex-0.6,ey,WOOD[3]);p.px(x,y-1,WOOD[4]);
}

export const tools = {
  axe(p,C) {
    grip(p,-7,-1,4,-20);
    // a socket round the haft, the cheek widening out to a curved, ground bit
    p.poly([[0,-22],[5,-22],[9,-26],[12,-25],[14,-20],[13.5,-14],[11,-10],[8,-11],[5,-16],[0,-16]],C[0]);
    p.poly([[1,-21],[5,-21],[9,-25],[11,-24],[13,-20],[12.5,-14],[10.5,-11],[8.5,-12],[5,-17],[1,-17]],C[2]);
    p.poly([[5,-21],[9,-25],[11,-24],[9,-19],[6,-18]],C[3]);
    p.polyline([[11.5,-24],[13,-20],[12.5,-14],[10.5,-11.5]],C[4]);p.line(1,-19,4,-19,C[1]);
  },
  pickaxe(p,C) {
    grip(p,-7,-1,3,-19);
    // a curved head: a long pick on one side, a shorter chisel point on the other, ringed by an iron collar
    p.poly([[-11,-13],[-8,-19],[-2,-23],[3,-24],[8,-23],[12,-20],[14,-14],[11,-17],[7,-20],[3,-21],[-2,-20],[-7,-17]],C[0]);
    p.poly([[-10,-14],[-7,-19],[-2,-22],[3,-23],[8,-22],[11.5,-19.5],[13,-15.5],[10.5,-18],[7,-20],[3,-20.5],[-2,-19.5],[-7,-16.5]],C[2]);
    p.polyline([[-9,-15.5],[-6.5,-19.5],[-2,-22],[3,-23],[8,-22],[11,-19.5]],C[4]);
    p.polyline([[-7,-17],[-2,-20],[3,-20.5],[7,-20]],C[1]);
    p.px(-11,-13,C[3]);p.px(14,-14,C[3]);
    p.rect(0,-24,5,5,C[0]);p.rect(1,-23,3,3,C[3]);p.px(1,-23,C[4]);
  },
  shovel(p,C) {
    grip(p,-6,-1,5,-21);
    p.ring(6,-23,3,1.4,C[2]);p.line(4,-24,7,-25,C[3]);
    p.poly([[-9,-9],[-3,-5],[-3,-1],[-7,2],[-12,2],[-13,-2],[-11,-7]],C[0]);
    p.poly([[-9,-7],[-4,-4],[-5,-1],[-8,1],[-11,1],[-12,-2]],C[2]);p.line(-10,-5,-12,-2,C[4]);
  },
  scythe(p,C) {
    grip(p,-7,1,2,-20);p.line(-4,-6,-8,-11,WOOD[3]);
    p.poly([[0,-22],[4,-25],[10,-24],[14,-20],[10,-21],[6,-20],[3,-15],[0,-16]],C[0]);
    p.poly([[2,-22],[5,-24],[10,-23],[13,-20],[9,-21],[5,-20],[3,-16]],C[2]);p.line(5,-24,10,-23,C[4]);
  },
  "fishing-rod"(p,C,ph) {
    grip(p,-10,0,-6,-8);p.polyline([[-6,-8],[2,-20],[7,-25],[11,-23]],C[3]);
    p.line(11,-23,Math.round(8+wave(ph)),-5,STEEL[3]);
    round(p,-6,-6,2.7,2.4,STEEL);round(p,8+wave(ph),-4,1.9,2.2,RED);
  },
  hammer(p,C) {
    grip(p,-7,-1,3,-18);
    p.poly([[-6,-20],[-4,-24],[7,-24],[11,-21],[10,-15],[7,-14],[-6,-16]],C[0]);
    p.poly([[-5,-20],[-3,-23],[7,-23],[9,-21],[-5,-18]],C[3]);
    p.rect(-5,-19,13,3,C[2]);p.line(8,-22,10,-20,C[4]);p.line(-5,-16,6,-15,C[1]);
  },
  "watering-can"(p,C) {
    p.arc(6,-11,6,2,-Math.PI/2,Math.PI/2,C[0]);p.arc(7,-11,5,1,-Math.PI/2,Math.PI/2,C[3]);
    p.beam(-5,-6,-12,-14,4,C[1]);p.beam(-5,-8,-11,-14,2,C[3]);
    p.poly([[-15,-13],[-12,-17],[-10,-16],[-13,-12]],C[0]);p.px(-13,-16,C[4]);
    round(p,0,-7,8,7,C);p.ellipse(-1,-14,4,1.6,C[1]);p.line(-4,-14,1,-14,C[4]);
  },
  "seed-bag"(p,C) {
    p.poly([[-6,-20],[5,-20],[5,-16],[8,-12],[8,0],[-7,0],[-9,-5],[-7,-14]],C[0]);
    p.poly([[-5,-19],[4,-19],[3,-16],[7,-11],[7,-2],[-6,-2],[-7,-6],[-6,-13]],C[2]);
    p.line(-7,-14,6,-14,C[4]);p.rect(-4,-11,9,7,CREAM[3]);
    p.line(0,-5,0,-9,LEAF[2]);p.px(-1,-9,LEAF[3]);p.px(1,-8,LEAF[3]);p.px(2,-9,LEAF[2]);
  },
  bucket(p,C,ph) {
    p.arc(0,-15,6.2,2,Math.PI,Math.PI*2,STEEL[2]);
    p.poly([[-8,-14],[8,-14],[6,-1],[-6,-1]],C[0]);p.poly([[-7,-13],[7,-13],[5,-2],[-5,-2]],C[2]);
    for(const x of [-4,0,4])p.line(x,-13,x*.72,-2,C[1]);
    p.ellipse(0,-14,8,3,C[3]);p.ellipse(0,-14,6,1.85,WATER[1]);p.line(-4+wave(ph),-14,1+wave(ph),-14,WATER[4]);
    p.line(-6,-6,6,-6,STEEL[1]);
  },
  lantern(p,C,ph) {
    p.arc(0,-23,3,1,Math.PI,Math.PI*2,STEEL[3]);p.poly([[-3,-23],[3,-23],[7,-17],[-7,-17]],STEEL[1]);
    p.rect(-6,-17,12,14,STEEL[0]);p.rect(-5,-16,10,11,C[2]);p.rect(-4,-15,5,9,C[3]);
    const y=-9+Math.round(wave(ph,3));p.ellipse(0,y,2,3,C[4]);p.glow(0,-9,7,C[3],0.26+0.05*wave(ph,3));
    for(const x of [-4,4])p.line(x,-16,x,-6,STEEL[2]);p.rect(-7,-5,14,4,STEEL[1]);p.line(-5,-4,4,-4,STEEL[4]);
  },
  sprinkler(p,C,ph) {
    // an impact sprinkler: a spike in the soil, a brass swivel body, a nozzle cocked upward and a spring arm that
    // knocks the head round a step at a time, the jet arcing out and breaking into drops
    round(p,0,-3,6,3,STEEL);p.ellipse(0,-3,4,1.4,WOOD[1]);
    p.beam(0,-3,0,-11,3,STEEL[2]);p.line(-1,-10,-1,-4,STEEL[4]);
    const dir=Math.sin(ph*Math.PI*2)>0?1:-1,tick=Math.floor(ph*12)%2;
    round(p,0,-13,3.5,3,GOLD);p.px(-1,-14,GOLD[4]);
    p.beam(0,-14,dir*7,-19,2.4,GOLD[1]);p.line(0,-15,dir*6,-19.5,GOLD[3]);p.circle(dir*7,-19,1.3,GOLD[2]);
    p.beam(-dir*2,-17,dir*(4+tick),-21-tick,1,STEEL[3]);p.px(dir*(4+tick),-22-tick,STEEL[4]);
    for(let i=0;i<8;i++){const u=i/8;p.dot(dir*(8+u*14),-19-u*6+u*u*16,WATER[u<.5?4:3],0.95-u*0.5);}
    for(let i=0;i<12;i++){
      const u=(ph*2+i/12)%1,a=i*2.399+ph*Math.PI*2;
      p.dot(Math.cos(a)*(6+12*u),-12-8*Math.sin(u*Math.PI)+8*u+Math.sin(a)*3,WATER[4],1-u*0.82);
    }
  },
  scarecrow(p,C,ph) {
    grip(p,0,0,0,-25);
    const swing=wave(ph)*1.1;
    p.beam(-12,-19+swing,12,-19-swing,3,WOOD[3]);
    p.poly([[-9,-21],[9,-21],[7,-14],[4,-14],[6,-8],[-5,-8],[-3,-15],[-8,-16]],C[0]);
    p.poly([[-8,-20],[8,-20],[6,-15],[3,-15],[5,-10],[-4,-10],[-2,-16],[-7,-17]],C[2]);
    for(const x of [-11,10]){p.line(x,-19,x-1,-15+swing,GOLD[3]);p.line(x+1,-19,x+2,-16+swing,GOLD[4]);}
    round(p,0,-25,5,4.8,GOLD);p.px(-2,-25,WOOD[0]);p.px(2,-25,WOOD[0]);p.line(-1,-23,1,-23,WOOD[2]);
    p.ellipse(0,-27,8,2.4,WOOD[1]);round(p,-1,-30,5.4,3.2,GOLD);p.line(-6,-29,4,-29,C[3]);
  },
};

// draws through p grown k times about the origin: shapes and stroke widths scale, single-pixel lines and dots stay
// one pixel, so a small icon is enlarged without its highlights going blocky
function grown(p,k){
  const P=(pts)=>pts.map(([x,y])=>[x*k,y*k]);
  const wrap={
    poly:(pts,c,a)=>p.poly(P(pts),c,a),polyline:(pts,c,a)=>p.polyline(P(pts),c,a),
    beam:(x0,y0,x1,y1,w,c,a)=>p.beam(x0*k,y0*k,x1*k,y1*k,w*k,c,a),line:(x0,y0,x1,y1,c,a)=>p.line(x0*k,y0*k,x1*k,y1*k,c,a),
    px:(x,y,c,a)=>p.px(x*k,y*k,c,a),dot:(x,y,c,a)=>p.dot(x*k,y*k,c,a),rect:(x,y,w,h,c,a)=>p.rect(x*k,y*k,w*k,h*k,c,a),
    ellipse:(x,y,rx,ry,c,a)=>p.ellipse(x*k,y*k,rx*k,ry*k,c,a),circle:(x,y,r,c,a)=>p.circle(x*k,y*k,r*k,c,a),
    glow:(x,y,r,c,a)=>p.glow(x*k,y*k,r*k,c,a),arc:(x,y,r,w,a0,a1,c,a)=>p.arc(x*k,y*k,r*k,w*k,a0,a1,c,a),
    ring:(x,y,r,w,c,a)=>p.ring(x*k,y*k,r*k,w*k,c,a),text:(s,x,y,c,o)=>p.text?.(s,x*k,y*k,c,o),
  };
  return new Proxy(p,{get:(t,n)=>wrap[n]??(typeof t[n]==="function"?t[n].bind(t):t[n])});
}
// hand tools are drawn on a 32 px grid and shown grown onto the 48 px canvas the newer tools use, so the whole
// tool shelf reads at one size; the scarecrow keeps its own field sprite
export function equipment(id,name,desc,palette,field=false){
  const size=field?[48,48]:[48,48], k=field?1:1.4;
  return asset({name,desc,tags:["equipment",id],size,origin:[24,field?38:38],palette,bg:field?"field":"dark",
    options:toolTiers.has(id)?{tier:0}:{}},
    (p,ph,C,o)=>{if(field)groundShadow(p,0,0,8,2.5);tools[id](k===1?p:grown(p,k),toolColors(C,o.tier),ph);});
}
