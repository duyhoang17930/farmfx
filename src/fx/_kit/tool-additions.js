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
function shaft(p,x=-12,y=0,x1=1,y1=-22){p.beam(x,y,x1,y1,4,WOOD[0]);p.line(x-1,y-1,x1-1,y1-1,WOOD[4]);}
function drawTool(p,kind,C,phase,gold){
  const swing=wave(phase);
  switch(kind){
    case "hoe":shaft(p);p.poly([[-1,-25],[9,-25],[13,-22],[11,-18],[-1,-20]],C[1]);p.line(-1,-24,11,-22,C[4]);break;
    case "hook":shaft(p,-9,1,0,-17);p.arc(1,-18,10,3,-2.9,0.45,C[2]);p.arc(1,-18,9,1,-2.9,-0.7,C[4]);break;
    case "scissors":
      for(const a of [-1,1]){p.ring(a*6,-4,5,1.9,RED[2]);p.beam(a*4,-9,-a*6,-25,4,C[2]);p.line(a*3,-10,-a*5,-25,C[4]);}
      p.circle(0,-15,2,C[1]);break;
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
    case "grapple":p.ring(-4,-8,10,2.6,WOOD[3]);p.ring(-4,-8,7,1.4,GOLD[2]);
      p.beam(-2,-10,8,-23,4,C[2]);p.arc(8,-22,7,1.8,0.2,2.9,C[4]);break;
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
    case "pipe":p.beam(-9,-2,-9,-13,8,C[1]);p.beam(-9,-13,9,-13,8,C[2]);
      p.line(-11,-11,-11,-3,C[4]);p.ellipse(10,-13,3,5,C[3]);p.ellipse(10,-13,1.5,3,C[0]);p.ring(-3,-21,5,1.6,RED[3]);break;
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
    case "hook-wire":p.line(4,-27,4,-10,C[4]);p.arc(-2,-10,6,2,0,3.45,C[3]);p.px(-8,-13,C[4]);p.ring(4,-27,2,1,C[2]);break;
    case "detector":shaft(p,0,-3,6,-26);p.ellipse(-3,-2,11,4,C[0]);p.ellipse(-3,-2,9,2.7,C[3]);
      p.rect(2,-29,9,7,C[1]);p.rect(4,-28,4,3,LEAF[2+Number(swing>0)]);break;
  }
}
export function extraTool(id){
  const [desc,kind]=specs[id], gold=id==="golden-sprinkler", field=kind==="spray";
  const palette=gold||["lens","compass"].includes(kind)?GOLD:kind==="pack"?WOOD:STEEL;
  return asset({name:id.replaceAll("-"," "),desc,tags:["tool",kind],size:[48,48],origin:[24,36],palette,
    fps:moving.has(kind)?12:1,duration:moving.has(kind)?2:1,bg:field?"field":"dark",options:id==="hoe"?{tier:0}:{}},
    (p,t,C,o)=>{if(field)groundShadow(p,0,0,10,3);drawTool(p,kind,toolColors(C,o.tier),t,gold);});
}
