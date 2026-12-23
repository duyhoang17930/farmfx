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
    case "compass":round(p,0,-13,12,11,C);p.circle(0,-13,8,CREAM[3]);
      p.line(0,-13,Math.sin(phase*6.28)*7,-13+Math.cos(phase*6.28)*7,RED[3]);p.circle(0,-13,2,C[2]);break;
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
      box(p,-13,-9,17,11,4,RED);p.ring(-7,-8,5,2,WOOD[1]);p.rect(3,-22,13,8,C[1]);
      p.line(4,-21,15,-21,C[4]);
      for(let i=0;i<4;i++){const x=4+i*3+Math.floor(phase*6)%3;p.px(x,-14,C[4]);p.px(x+1,-22,C[4]);}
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
      round(p,0,0,9,4,STEEL);p.beam(0,-2,0,-15,5,C[2]);
      const n=gold?2:4;
      for(let i=0;i<n;i++){
        const a=phase*6.28+i*6.28/n, dx=Math.cos(a),dy=Math.sin(a);
        p.line(0,-15,dx*12,-15+dy*5,C[4]);p.dot(dx*16,-13+dy*6,WATER[4],0.75);
      }break;
    }
    case "pipe":p.beam(-9,-2,-9,-13,8,C[1]);p.beam(-9,-13,9,-13,8,C[2]);
      p.line(-11,-11,-11,-3,C[4]);p.ellipse(10,-13,3,5,C[3]);p.ellipse(10,-13,1.5,3,C[0]);p.ring(-3,-21,5,1.6,RED[3]);break;
    case "pack":backpack(p,"leather",C);break;
    case "bait":p.arc(0,-9,7,3,-0.3+swing*0.1,4.3,RED[3]);p.px(5,-13,RED[4]);break;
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
