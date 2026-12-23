import { asset, CREAM, GOLD, LEAF, RED, STEEL, WATER, WOOD, box, round, wave } from "./art.js";
import { backpack } from "./gear-sprites.js";
import { hex } from "../../core/index.js";
const DARK=["#1f1a26","#2f2a38","#4a4454","#6c6576"].map(hex);
import { toolColors } from "./tool-tiers.js";
import { groundShadow } from "./sprite.js";

const specs={
  hoe:["A long-handled flat-bladed hoe.","hoe"], sickle:["A hooked steel sickle.","hook"],
  shears:["Two hinged blades with red handles.","scissors"], "milking-bucket":["A bucket with a wire handle and white milk.","bucket"],
  "bug-net":["A mesh ring on a wooden handle.","net"], "magnifying-glass":["A brass-rimmed glass lens.","lens"],
  compass:["A brass compass with a moving needle.","compass"], "grappling-hook":["A three-pronged hook on a coil of rope.","grapple"],
  "hand-drill":["A compact drill with a spinning auger.","drill"],chainsaw:["A motor housing and long toothed bar.","chainsaw"],
  jackhammer:["A tall impact tool with a pulsing chisel.","jackhammer"],
  "advanced-sprinkler":["A rotating sprinkler with four spray arms.","spray"],
  "golden-sprinkler":["A gold sprinkler with two wide spray arms.","spray"],
  "irrigation-pipe":["A metal elbow pipe with a valve.","pipe"],
  backpack:["A stitched backpack with pockets and straps.","pack"],
  "fishing-bait":["A curled red bait worm.","bait"],"fishing-hook":["A small steel hook with barbed point.","hook-wire"],
  "treasure-detector":["A detector with a search coil and signal display.","detector"],
};
const moving=new Set(["compass","drill","chainsaw","jackhammer","spray","detector","bait"]);
function shaft(p,x=-12,y=0,x1=1,y1=-22){p.beam(x,y,x1,y1,4,WOOD[0]);p.beam(x,y,x1,y1,2,WOOD[2]);p.line(x-0.6,y-0.8,x1-0.6,y1-0.8,WOOD[4]);p.px(x,y,WOOD[1]);}
// an outlined crescent between an outer and an inner arc about (cx, cy): sickle and hook blades
function crescent(p,cx,cy,R,r,dx,dy,a0,a1,C){
  const n=14,out=[],inn=[];
  for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;out.push([cx+Math.cos(a)*R,cy+Math.sin(a)*R]);inn.push([cx+dx+Math.cos(a)*r,cy+dy+Math.sin(a)*r]);}
  const pts=[...out,...inn.reverse()];
  p.poly(pts.map(([x,y])=>[x+(x-cx)*0.08,y+(y-cy)*0.08]),C[0]);p.poly(pts,C[2]);
  p.polyline(out.slice(1,-2),C[3]);p.polyline(inn.slice(2,-1),C[4]);
}
function drawTool(p,kind,C,phase,gold){
  const swing=wave(phase);
  switch(kind){
    case "hoe":{
      // a long haft, an iron collar, a neck bending forward and a broad flat blade hanging edge-down
      shaft(p,-13,4,2,-25);
      p.rect(-1,-29,6,6,C[0]);p.rect(0,-28,4,4,C[2]);p.line(0,-28,3,-28,C[4]);
      p.beam(4,-26,10,-26,3,C[0]);p.line(5,-27,10,-27,C[3]);
      p.poly([[8,-29],[16,-29],[17,-27],[17,-13],[15,-12],[8,-14]],C[0]);
      p.poly([[9,-28],[15,-28],[16,-26],[16,-14],[9,-15]],C[2]);p.poly([[9,-28],[12,-28],[12,-14.5],[9,-15]],C[3]);
      p.line(9,-15,15,-13.5,C[4]);p.line(10,-27,15,-27,C[4]);p.px(13,-24,C[1]);
      break;
    }
    case "hook":{
      // a sickle: a short turned handle with a brass ferrule, the blade sweeping round in a crescent, edge inside
      shaft(p,-11,4,-3,-8);p.beam(-4,-7,-2,-10,4.4,GOLD[0]);p.line(-4,-8,-2,-10,GOLD[3]);
      crescent(p,5,-15,11,8.6,1.2,1.6,-3.3,0.55,C);
      p.px(-6,-19,C[4]);break;
    }
    case "scissors":
      // shears: two long tapering blades crossing at a pivot, looped red grips below
      for(const a of [-1,1]){
        p.ring(a*6,-3,5,2.6,RED[0]);p.ring(a*6,-3,4.4,1.4,RED[2]);p.arc(a*6,-3,4.4,1,Math.PI*1.1,Math.PI*1.6,RED[4]);
        p.beam(a*3,-8,0,-15,3,RED[0]);
        p.beam(a*1,-14,-a*6,-27,5,C[0]);p.beam(a*1,-14,-a*6,-27,3,a<0?C[3]:C[2]);
        p.poly([[-a*4.5,-28],[-a*8.5,-30.5],[-a*7.5,-25.5]],C[0]);p.line(-a*0.5,-16,-a*6,-26.5,C[4]);p.px(-a*7.5,-29,C[3]);
      }
      round(p,0,-15,2.2,2.2,STEEL);p.px(0,-15,STEEL[4]);break;
    case "bucket":p.arc(0,-17,9,2,Math.PI,Math.PI*2,C[2]);p.poly([[-10,-17],[10,-17],[7,0],[-7,0]],C[1]);
      p.line(-7,-14,-5,-1,C[3]);p.ellipse(0,-17,10,3.5,C[3]);p.ellipse(0,-17,8,2.3,CREAM[4]);break;
    case "net":
    case "lens":{
      shaft(p,-12,0,0,-16);p.ellipse(3,-22,10,8,C[0]);p.ellipse(3,-22,8,6.3,WATER[2]);
      p.line(-2,-25,2,-27,C[4]);
      if(kind==="net")for(const i of [-4,0,4]){p.line(i,-25,i+4,-18,C[3]);p.line(i+4,-26,i,-18,C[3]);}
      else p.line(2,-19,7,-24,WATER[4]);break;
    }
    case "compass":{
      // a brass pocket compass: hinge loop on top, a ridged rim, a card with cardinal ticks and a red/white needle
      // that hunts back and forth before settling on north
      p.ring(0,-26,2.5,1.2,C[2]);p.rect(-2,-25,4,2,C[1]);
      round(p,0,-13,12,11,C);p.ring(0,-13,10.5,1,C[1]);
      p.circle(0,-13,9,CREAM[2]);p.circle(0,-13.5,8.5,CREAM[3]);p.circle(-2,-16,3,CREAM[4]);
      for(let k=0;k<8;k++){const a=k*Math.PI/4,r0=k%2?7:6;p.line(Math.sin(a)*r0,-13-Math.cos(a)*r0,Math.sin(a)*8,-13-Math.cos(a)*8,WOOD[k%2?2:1]);}
      p.text?.("N",0,-21,RED[2],{font:"mini",align:"center"});
      const a=Math.sin(phase*6.28)*0.5*Math.exp(-((phase*3)%1)),nx=Math.sin(a),ny=-Math.cos(a),qx=-ny,qy=nx;
      p.poly([[nx*7,-13+ny*7],[qx*1.6,-13+qy*1.6],[-qx*1.6,-13-qy*1.6]],RED[3]);
      p.poly([[-nx*7,-13-ny*7],[qx*1.6,-13+qy*1.6],[-qx*1.6,-13-qy*1.6]],CREAM[4]);
      p.line(qx*1.6,-13+qy*1.6,-nx*6,-13-ny*6,STEEL[2]);
      p.circle(0,-13,1.3,C[2]);p.px(0,-13,C[4]);
      p.line(-7,-20,-4,-22,CREAM[4]);break;
    }
    case "grapple":{
      // a coil of rope, and a shank with an eye rising to three outlined, barbed flukes
      for(const [r,c] of [[11,WOOD[1]],[8.5,WOOD[2]],[6,WOOD[1]]]){p.ellipse(-5,-3,r,r*0.45,WOOD[0]);p.ellipse(-5,-3,r-1.2,r*0.45-1,c);}
      p.ellipse(-5,-3,4.5,1.6,WOOD[0]);for(let x=-14;x<5;x+=3)p.px(x,-5,WOOD[3]);
      p.polyline([[1,-4],[3,-9],[2,-12]],WOOD[3]);
      p.ring(2,-13,2.4,1.4,C[1]);
      p.beam(2,-15,8,-26,3.6,C[0]);p.beam(2,-15,8,-26,1.8,C[2]);p.line(2,-16,7,-25,C[4]);
      for(const [ex,ey,bx,by] of [[1,-23,3,-21],[15,-27,13,-24],[9,-33,8,-30]]){
        p.beam(8,-26,ex,ey,4.6,C[0]);p.beam(8,-26,ex,ey,2.6,C[2]);p.line(8,-27,ex,ey-1,C[4]);
        p.poly([[ex+(ex-8)*0.2,ey+(ey+26)*0.2],[bx-1,by-1],[bx+1,by+1]],C[0]);p.px(ex,ey,C[4]);
      }
      round(p,8,-26,2.4,2.4,C);break;
    }
    case "drill":{
      // a pistol drill: grip and battery below, the motor body, a chuck and a spiral bit that turns
      const DK=DARK;
      p.poly([[-9,-12],[-3,-12],[-4,-4],[-9,-4]],DK[0]);p.poly([[-8,-12],[-4,-12],[-5,-5],[-8,-5]],DK[2]);
      for(const y of [-10,-8,-6])p.line(-8,y,-6,y,DK[1]);
      p.rect(-3,-11,1,2,GOLD[3]);
      p.rect(-11,-4,9,4,DK[0]);p.rect(-10,-4,7,3,DK[2]);p.line(-10,-4,-4,-4,DK[3]);p.px(-5,-2,LEAF[3]);
      p.rect(-12,-21,15,10,RED[0]);p.rect(-11,-20,13,8,RED[2]);p.rect(-11,-20,13,2,RED[3]);p.line(-10,-20,0,-20,RED[4]);
      for(const x of [-9,-7,-5])p.px(x,-15,RED[1]);
      p.rect(3,-19,4,6,C[0]);p.rect(3,-18,3,4,C[2]);p.line(3,-18,5,-18,C[4]);
      p.line(7,-16,17,-16,C[1]);
      for(let i=0;i<5;i++){const x=8+i*2,o=(i+Math.floor(phase*8))%2;p.px(x,-17+o*2,C[4]);p.px(x+1,-15-o*2,C[2]);}
      p.px(18,-16,C[4]);
      break;
    }
    case "chainsaw":{
      // an orange motor housing with a wrap-around top handle, rear grip and pull cord, a black hand guard, and a
      // long rounded guide bar whose chain teeth run around its edge
      const O=[hex("#5a2412"),hex("#a3401c"),hex("#e06a24"),hex("#ff9a3c"),hex("#ffd08a")];
      const run=Math.floor(phase*16)%3,y0=-8;
      p.poly([[2,y0-5],[20,y0-5],[22,y0-3],[22,y0+1],[20,y0+3],[2,y0+3]],DARK[0]);
      p.poly([[2,y0-4],[20,y0-4],[21,y0-2.5],[21,y0+0.5],[20,y0+2],[2,y0+2]],C[2]);
      p.line(3,y0-4,19,y0-4,C[4]);p.line(4,y0-1,19,y0-1,C[1]);
      for(let x=3+run;x<21;x+=3){p.px(x,y0-6,DARK[1]);p.px(x+1,y0+4,DARK[1]);}
      p.px(22,y0-1,DARK[1]);
      p.poly([[-14,y0+4],[-12,y0-8],[-4,y0-10],[4,y0-8],[5,y0+4]],O[0]);
      p.poly([[-13,y0+3],[-11,y0-7],[-4,y0-9],[3,y0-7],[4,y0+3]],O[2]);
      p.poly([[-11,y0-7],[-4,y0-9],[3,y0-7],[-4,y0-6]],O[3]);p.line(-10,y0-7,-4,y0-8.5,O[4]);
      for(const x of [-8,-6,-4])p.line(x,y0-3,x,y0+1,O[1]);
      p.rect(-2,y0-4,4,4,DARK[1]);p.rect(-1,y0-3,2,2,DARK[3]);
      p.arc(-5,y0-7,6,2,-Math.PI+0.2,-0.3,DARK[0]);p.arc(-5,y0-7,6,1,-Math.PI+0.3,-0.4,DARK[2]);
      p.beam(-20,y0-1,-13,y0-1,3,DARK[0]);p.line(-19,y0-2,-14,y0-2,DARK[3]);
      p.beam(3,y0-12,4,y0-5,2.4,DARK[0]);p.px(3,y0-12,DARK[3]);
      p.px(-15,y0-4,O[4]);p.line(-15,y0-4,-17,y0-6,STEEL[3]);
      if(run===0)p.dot(-14,y0+6,DARK[3],0.6);
      break;
    }
    case "jackhammer":{
      // a T handle with rubber grips, a red motor housing with cooling fins, a steel barrel, the chisel hammering
      const y=-Math.round(Math.abs(swing)*2);
      p.beam(-10,-28,10,-28,3,C[1]);p.line(-9,-29,9,-29,C[4]);
      for(const a of[-1,1]){p.rect(a<0?-11:7,-30,4,4,DARK[1]);p.line(a<0?-10:8,-30,a<0?-8:10,-30,DARK[3]);}
      p.rect(-1.5,-27,3,4,C[2]);
      p.poly([[-5,-24],[5,-24],[6,-21],[6,-12],[4,-10],[-4,-10],[-6,-12],[-6,-21]],RED[1]);
      p.poly([[-5,-23],[4,-23],[5,-21],[5,-12],[3,-11],[-4,-11],[-5,-12],[-5,-21]],RED[3]);
      for(const r of[-20,-17,-14])p.line(-5,r,5,r,RED[1]);p.line(-4,-22,-4,-12,RED[4]);
      p.rect(-2.5,-10,5,5+y*0.5,C[1]);p.line(-2,-10,-2,-6,C[4]);
      p.poly([[-1.5,-5+y],[1.5,-5+y],[1.5,-2+y],[0,0+y],[-1.5,-2+y]],C[3]);p.line(-1,-5+y,-1,-2+y,C[4]);
      if(!y)for(const [dx,dy] of[[-4,-1],[4,-2],[-6,-3],[5,-4]])p.px(dx,dy,STEEL[3]);
      break;
    }
    case "spray":{
      // a stake in the soil, a riser with a collar, a hub with nozzle arms turning; each nozzle throws a falling
      // arc of droplets that trails behind its arm
      round(p,0,0,8,3,STEEL);p.ellipse(0,0,5,1.6,WOOD[1]);
      p.beam(0,-1,0,-12,4,C[1]);p.line(-1,-11,-1,-2,C[4]);p.rect(-3,-9,6,2,C[0]);p.rect(-3,-9,6,1,C[3]);
      const n=gold?2:4,spin=phase*6.28;
      for(let i=0;i<n;i++){
        const a=spin+i*6.28/n,dx=Math.cos(a),dy=Math.sin(a)*0.4,front=Math.sin(a)>-0.1;
        const ex=dx*9,ey=-14+dy*9;
        if(!front)p.beam(0,-14,ex,ey,2,C[1]);
        for(let j=1;j<=5;j++){const u=j/5,b=a-u*0.6,r=9+u*8;p.dot(Math.cos(b)*r,-14+Math.sin(b)*0.4*r-u*3+u*u*9,WATER[u<.5?4:3],0.9-u*0.4);}
        if(front){p.beam(0,-14,ex,ey,2,C[2]);p.circle(ex,ey,1.4,C[3]);p.px(ex,ey-1,C[4]);}
      }
      round(p,0,-14,3.5,2.6,C);p.px(-1,-15,C[4]);
      if(gold)p.circle(0,-17,1.5,RED[3]),p.px(-0.5,-17.5,CREAM[4]);
      break;
    }
    case "pipe":{
      // a steel elbow on a flange, bolted collars at the joints, a red hand-wheel valve on top
      p.rect(-15,-2,12,3,C[0]);p.rect(-14,-2,10,2,C[2]);
      p.beam(-9,-2,-9,-13,9,C[0]);p.beam(-9,-2,-9,-13,7,C[2]);p.line(-12,-12,-12,-2,C[4]);p.line(-6,-11,-6,-2,C[1]);
      p.beam(-9,-13,11,-13,9,C[0]);p.beam(-9,-13,11,-13,7,C[2]);p.line(-8,-16,11,-16,C[4]);p.line(-6,-10,11,-10,C[1]);
      p.circle(-9,-13,4.5,C[2]);p.px(-11,-15,C[4]);
      for(const x of [2,12]){p.rect(x-1.5,-18,3,10,C[0]);p.rect(x-0.5,-17,1,8,C[3]);p.px(x,-17,C[4]);p.px(x,-10,C[1]);}
      p.ellipse(13,-13,1.6,3.4,C[0]);
      p.rect(-4,-22,3,6,C[0]);p.rect(-3,-21,1,5,C[3]);
      p.ring(-2.5,-23,5,1.8,RED[1]);p.ring(-2.5,-23,5,0.8,RED[3]);p.line(-7,-23,2,-23,RED[2]);p.line(-2.5,-26,-2.5,-20,RED[2]);
      round(p,-2.5,-23,1.4,1.2,RED);p.px(-5,-26,RED[4]);
      break;
    }
    case "pack":backpack(p,"leather",C);break;
    case "bait":{
      // an open tin of bait: soil inside, two pink worms rearing out and wriggling, their saddles banded darker
      const W=[hex("#5c2434"),hex("#a3485a"),hex("#d9707e"),hex("#f4a2a2"),hex("#ffd4cc")];
      p.poly([[-10,-9],[10,-9],[9,0],[-9,0]],STEEL[1]);p.poly([[-9,-8],[9,-8],[8,-1],[-8,-1]],STEEL[2]);
      p.line(-8,-7,-7,-2,STEEL[4]);p.ellipse(0,-9,10,3,STEEL[3]);p.ellipse(0,-9,8.5,2.2,WOOD[0]);
      for(const [x,y] of [[-5,-9],[3,-10],[6,-8],[-2,-8]])p.px(x,y,WOOD[2]);
      for(const [sx,k] of [[-3,0],[4,0.4]]){
        const P=[];for(let i=0;i<=6;i++){const u=i/6;P.push([sx+Math.sin(u*4+phase*6.28+k*6)*2.5*u,-9-u*(k?11:14)]);}
        for(let i=1;i<P.length;i++)p.beam(P[i-1][0],P[i-1][1],P[i][0],P[i][1],2.6-i*0.15,W[i===3?1:2]);
        for(let i=1;i<P.length;i++)p.px(P[i][0]-1,P[i][1],W[3]);
        p.px(P[6][0],P[6][1]-1,W[4]);
      }
      p.text?.("BAIT",0,-4,STEEL[0],{font:"mini",align:"center"});
      break;
    }
    case "hook-wire":{
      // a fish hook: a line tied to the eye, a long shank, a round bend and a barbed point turned back up
      p.line(4,-33,4,-27,CREAM[3]);p.ring(4,-25,2.2,1.4,C[0]);p.ring(4,-25,2.2,0.7,C[3]);
      p.beam(4,-23,4,-8,2.6,C[0]);p.line(4,-23,4,-8,C[3]);p.line(3,-22,3,-9,C[4]);
      p.arc(-2,-8,6,2.6,-0.1,Math.PI+0.15,C[0]);p.arc(-2,-8,6,1,-0.1,Math.PI+0.15,C[3]);p.arc(-2,-8,5.5,1,0.4,1.8,C[4]);
      p.beam(-8,-8,-8,-15,2.6,C[0]);p.line(-8,-8,-8,-15,C[3]);
      p.poly([[-9,-17],[-8,-20],[-5,-14],[-7,-15]],C[0]);p.poly([[-8.4,-17],[-8,-19],[-6,-15]],C[3]);
      p.px(-8,-19,C[4]);break;
    }
    case "detector":{
      // a metal detector: the search coil low on a jointed stem, a control box with a blinking dial, an arm cuff
      p.beam(-1,-4,4,-18,3.4,STEEL[0]);p.line(-1,-5,4,-18,STEEL[3]);
      p.beam(4,-18,8,-31,3.4,DARK[0]);p.line(4,-19,8,-31,DARK[3]);p.rect(3,-20,3,3,DARK[1]);
      p.ellipse(-3,-1,12,4.2,DARK[0]);p.ellipse(-3,-1,10.6,3,C[2]);p.ellipse(-3,-1.4,7,1.6,DARK[1]);
      p.line(-12,-2,-4,-4,C[4]);p.rect(-2,-4,3,3,DARK[0]);
      p.rect(6,-26,11,8,DARK[0]);p.rect(7,-25,9,6,DARK[2]);p.line(7,-25,15,-25,DARK[3]);
      const blink=swing>0;p.rect(8,-24,5,3,blink?LEAF[3]:LEAF[1]);p.px(9,-24,LEAF[4]);
      p.circle(14.5,-22.5,1.2,RED[blink?3:1]);
      p.arc(8,-32,4,2,Math.PI*0.9,Math.PI*1.9,DARK[0]);p.arc(8,-32,4,1,Math.PI,Math.PI*1.8,DARK[3]);
      if(blink)for(const [x,y] of [[-15,-7],[9,-6],[-3,-8]])p.px(x,y,GOLD[4]);
      break;
    }
  }
}
export function extraTool(id){
  const [desc,kind]=specs[id], gold=id==="golden-sprinkler", field=kind==="spray";
  const palette=gold||["lens","compass"].includes(kind)?GOLD:kind==="pack"?WOOD:STEEL;
  return asset({name:id.replaceAll("-"," "),desc,tags:["tool",kind],size:[48,48],origin:[24,36],palette,
    fps:moving.has(kind)?12:1,duration:moving.has(kind)?2:1,bg:field?"field":"dark",options:id==="hoe"?{tier:0}:{}},
    (p,t,C,o)=>{if(field)groundShadow(p,0,0,10,3);drawTool(p,kind,toolColors(C,o.tier),t,gold);});
}
