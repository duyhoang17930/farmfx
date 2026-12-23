import { asset, CREAM, STEEL, WOOD, round } from "../_kit/art.js";
import { doorway } from "../_kit/architecture.js";
import { groundShadow } from "../_kit/sprite.js";
import { TAU } from "../../core/index.js";
export const { meta, draw } = asset({name:"Windmill",desc:"A stone mill tower with four slowly turning lattice sails, cloth on a wooden frame, around a wooden hub.",
  tags:["mill","windmill","building"],size:[80,80],origin:[40,65],duration:4,palette:CREAM},(p,ph,C)=>{
  groundShadow(p,0,0,16,3.5);
  p.poly([[-15,0],[-10,-39],[0,-49],[10,-39],[15,0]],C[1]);
  p.poly([[-13,-1],[-9,-36],[-1,-44],[6,-35],[9,-1]],C[3]);
  for(let j=1;j<7;j++){const y=-j*5; p.line(-12+j*0.45,y,12-j*0.55,y,C[2]);p.line(j%2?3:-5,y,-1+j%2*4,y+4,C[2]);}
  p.poly([[-12,-39],[0,-51],[13,-39],[10,-36],[-9,-36]],STEEL[2]);
  doorway(p,-5,0,9,13,C,0);
  // a small window halfway up the tower
  p.rect(-2,-27,4,5,WOOD[0]);p.rect(-1,-26,2,3,STEEL[3]);p.px(-1,-26,STEEL[4]);
  for(let i=0;i<4;i++){
    const a=TAU*(ph/4+i/4),dx=Math.cos(a),dy=Math.sin(a);
    const at=(u,v)=>[dx*u-dy*v,-36+dy*u+dx*v];
    // a lattice sail: cloth stretched on a wooden frame, laths across it every three pixels
    p.poly([at(7,-1),at(26,-1),at(26,7),at(7,6)],WOOD[1]);
    p.poly([at(8,0),at(25,0),at(25,6),at(8,5)],C[4]);
    p.poly([at(8,3),at(25,3),at(25,6),at(8,5)],C[3]);
    for(let u=11;u<=23;u+=3)p.line(...at(u,0),...at(u,6),WOOD[2]);
    p.line(...at(8,6),...at(25,6),WOOD[2]);
    p.line(...at(0,0),...at(27,0),WOOD[1]);p.line(...at(2,-1),...at(27,-1),WOOD[3]);
  }
  round(p,0,-36,4,3.5,WOOD);
});
