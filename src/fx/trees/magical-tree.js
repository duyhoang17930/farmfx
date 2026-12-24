import { rand } from "../../core/index.js";
import { GOLD, round, wave } from "../_kit/art.js";
import { twinkle } from "../_kit/sprite.js";
import { leafy } from "../_kit/foliage.js";
import { branch, tree, trunk } from "../_kit/tree-crowns.js";

export const { meta, draw } = tree("Magical tree", "A violet crown with golden lantern fruit and looping motes of light.",
  ["#33285a","#54408a","#7c58b4","#ac80d4","#e0b4ec"], (p, phase, C, bark, seed) => {
    const sway = Math.round(wave(phase));
    branch(p, [[0,-8],[10,-20],[8+sway,-31],[18+sway,-36]], 7, bark);
    branch(p, [[-1,-12],[-10,-21],[-17+sway,-25],[-15+sway,-35]], 6, bark);
    trunk(p,bark,{ top:-39,bend:-1,width:5 });
    p.polyline([[1,-9],[4,-15],[3,-21],[-1,-25]],C[3]);
    leafy(p, [[-18,-32,9,7],[18,-33,9,7],[-11,-42,12,9],[12,-42,12,9],[0,-48,11,6],[-5,-34,11,7],[8,-35,10,7]], C, { seed, dx: sway,
      dots: [[-19,-34],[-9,-44],[2,-49],[14,-43],[5,-36],[-6,-36],[20,-33]], dotColor: C[4], dotLight: GOLD[4] });
    for (const [i,[x,y]] of [[-19,-25],[-9,-26],[5,-27],[17,-24]].entries()) {
      const drift = Math.round(wave(phase,1,i*0.13)*1.2);
      p.line(x+sway,y-3,x+sway+drift,y+2,C[1]);
      round(p,x+sway+drift,y+3,2.6,3.2,GOLD);
      p.glow(x+sway+drift,y+3,4,GOLD[3],0.18);
    }
    for (let i = 0; i < 7; i++) {
      const phaseOffset = phase + rand(i,13,seed);
      const glow = Math.max(0,wave(phaseOffset));
      const x = (rand(i,5,seed)-0.5)*46 + wave(phaseOffset,1,0.25)*2;
      const y = -5-rand(i,32,seed)*31 + 3*wave(phaseOffset);
      twinkle(p,x,y,glow*1.8,GOLD[2],GOLD[4]);
    }
  }, { duration: 4, bark: ["#3b2d49","#594167","#74516f","#9c6a7d","#cc9a9b"] });
