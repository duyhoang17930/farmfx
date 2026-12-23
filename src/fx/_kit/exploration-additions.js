import { ease, rand, seg, TAU } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, box, post, round, wave } from "./art.js";
import { glints, puff } from "./farm-feedback.js";
import { groundShadow, twinkle } from "./sprite.js";
import { withSurfaceDetail } from "./surface-detail.js";
import { chest } from "./scene-props.js";

const animations=/reveal|emerge|expand|construction|respawn|dig|discovery/;
const footprints={"boat-dock":{width:40,height:10},"secret-door":{width:36,height:8}};
function plot(p,C,t,id,opacity){
  const y=id==="island-emerge"?-12*(1-ease.outCubic(t)):0,w=id==="island-expand"?14+8*ease.outCubic(t):id==="secret-island"?17:22;
  // a top-down 3/4 plot, like the island tiles: a flat top face with clipped corners and, for solid land, a
  // front face of earth under it. No isometric diamond: the ground is a plan seen from above.
  const top=y-19,bot=y-2;
  const rim=[[-w+2,top],[w-2,top],[w,top+2],[w,bot-2],[w-2,bot],[-w+2,bot],[-w,bot-2],[-w,top+2]];
  if(/emerge|preview|reveal|expand|locked|secret/.test(id)){
    p.poly([[-w,bot-2],[-w+2,bot],[w-2,bot],[w,bot-2],[w,bot+3],[w-2,bot+5],[-w+2,bot+5],[-w,bot+3]],WOOD[2],opacity);
    p.line(-w+2,bot+5,w-2,bot+5,WOOD[1],opacity);
    p.poly(rim,C[2],opacity*.85);
    p.line(-w+2,top+1,w-3,top+1,C[4],opacity);
    if(id==="secret-island"){const c=y-10;p.tri(-4,c,0,c-8,4,c,LEAF[4],opacity);p.line(0,c-2,0,c+2,WOOD[4],opacity);}
  }
  p.polyline([...rim,rim[0]],C[4],opacity);
}
export function explorationAddition(id){
  const animated=animations.test(id), island=id.startsWith("island")||id==="secret-island";
  const portal=/portal|gate|fast-travel/.test(id), treasure=/treasure|artifact|fossil/.test(id);
  const water=/boat|raft|dock|fishing/.test(id);
  const palette=island?LEAF:portal?VIOLET:water?WATER:treasure?GOLD:STEEL;
  const size=id==="fog-of-war"?[96,64]:[64,64],origin=[size[0]/2,size[1]-14];
  const fx=asset({name:id.replaceAll("-"," "),desc:`A top-down ${id.replaceAll("-"," ")} visual for island exploration.`,
    tags:["exploration",island?"island":portal?"portal":water?"water":treasure?"treasure":"marker"],size,origin,palette,
    loop:!animated,duration:animated?1.25:2.5,fps:16,options:{active:true}},(p,t,C,o)=>{
    if(!o.active||animated&&t>=1)return;
    const fade=animated?1-seg(t,.66,1):1;
    if(id==="fog-of-war"){
      p.shade(-47,-48,47,9,(x,y,v)=>{
        const d=Math.min(1,Math.hypot(x/46,(y+19)/30));v.a=Math.max(0,1-d)*.55;return C[0];
      });return;
    }
    if(island){
      plot(p,C,t,id,fade);
      if(id==="island-locked-overlay"){
        p.arc(0,-15,4,1.8,Math.PI,TAU,GOLD[4]);p.rect(-4,-15,9,6,GOLD[2]);p.px(0,-12,STEEL[0]);
      }
      if(animated){glints(p,t,GOLD,o,6);if(id.includes("construction"))puff(p,t,WOOD,o,5);}
    }else if(portal){
      groundShadow(p,0,0,18,4);
      if(id==="fast-travel-point"){
        p.ellipse(0,-2,17,5,STEEL[1]);p.ellipse(0,-3,13,3,VIOLET[3]);
        p.poly([[0,-29],[7,-19],[0,-11],[-7,-19]],C[3]);p.line(0,-28,0,-12,C[4]);p.glow(0,-18,10,C[3],.25);return;
      }
      p.ellipse(0,-2,19,5,STEEL[1]);p.beam(-13,0,-13,-31,6,STEEL[2]);p.beam(13,0,13,-31,6,STEEL[2]);
      p.arc(0,-29,13,2.5,Math.PI,TAU,C[3]);
      p.ellipse(0,-18,11,16,C[1],0.56);
      for(let i=0;i<5;i++){const a=(t+i/5)*TAU;twinkle(p,Math.cos(a)*8,-17+Math.sin(a)*12,2,C[3],C[4]);}
      p.glow(0,-16,14,C[3],.28);
      if(id==="teleport-gate")p.line(-12,-30,12,-30,STEEL[4]);
    }else if(water){
      const bob=Math.round(wave(t)*1),D=WOOD;
      // the water it sits in, with a lit ripple line and a darker band where the hull meets it
      const pool=(rx,ry)=>{p.ellipse(0,-2,rx,ry,WATER[1]);p.ellipse(0,-3,rx-3,ry-1.5,WATER[2]);
        for(let i=0;i<3;i++){const k=(t+i/3)%1,R=0.55+k*0.4,pts=[];for(let j=0;j<=10;j++){const u=0.3+j*0.25;pts.push([Math.cos(u)*rx*R,-2+Math.sin(u)*ry*R]);}p.polyline(pts,WATER[4],(1-k)*.7);}};
      if(id==="fishing-spot"){
        pool(17,6);
        for(let i=0;i<2;i++){const k=(t*1.5+i/2)%1;p.ellipse(2,-3,3+k*10,1+k*3.4,WATER[4],(1-k)*.8);p.ellipse(2,-3,2+k*10,0.5+k*3.2,WATER[2],(1-k)*.8);}
        const a=t*TAU;p.ellipse(Math.cos(a)*7,-3+Math.sin(a)*2,3.5,1.4,WATER[0],.55);p.tri(Math.cos(a)*7-Math.sin(a)*4,-3,Math.cos(a)*7-Math.sin(a)*6,-4.5,Math.cos(a)*7-Math.sin(a)*6,-1.5,WATER[0],.5);
        for(let i=0;i<3;i++){const k=(t*2+i/3)%1;p.circle(1+i*1.5,-4-k*6,0.8,WATER[4],1-k);}
        p.beam(10,-9+bob,10,-4+bob,2,RED[3]);p.px(10,-9+bob,CREAM[4]);p.line(10,-10+bob,14,-16,CREAM[2],.6);
        return;
      }
      if(id==="boat-dock"){
        pool(26,7);
        // a pier running out over the water: planks seen from above, posts standing at its corners
        for(const [x,h] of [[-16,13],[16,13],[-13,5],[13,5]]){p.beam(x,-2-h+8,x,1,3,D[1]);p.ellipse(x,1,2.6,1,WATER[4],.6);}
        p.poly([[-18,-22],[18,-22],[19,-8],[-19,-8]],D[0]);
        for(let i=0;i<7;i++){const y=-21+i*2;p.line(-17.5,y,17.5,y,D[i%2?2:3]);p.px(-12+(i*7)%20,y,D[1]);}
        p.line(-18,-22,18,-22,D[4]);p.rect(-19,-8,38,2,D[1]);p.line(-19,-8,19,-8,D[2]);
        for(const x of [-16,16]){p.beam(x,-26,x,-20,3,D[2]);p.px(x-1,-26,D[4]);}
        p.ring(16,-23,2.6,1,CREAM[2]);p.line(16,-21,14,-7,CREAM[2]);
        for(let y=-6;y<1;y+=2)p.line(-6,y,-2,y,D[3]);p.line(-6,-7,-6,1,D[1]);p.line(-2,-7,-2,1,D[1]);
        return;
      }
      pool(24,6);
      if(id==="raft"){
        // five lashed logs, cut ends showing their rings, a paddle laid across
        for(let i=0;i<5;i++){
          const y=-13+i*3+bob,x0=-17+(i%2),x1=17-(i%3);
          p.beam(x0,y,x1,y,3.4,D[i%2?1:2]);p.line(x0+1,y-1,x1-1,y-1,D[3]);
          p.ellipse(x1,y,1.4,1.7,D[3]);p.px(x1,y,D[1]);
        }
        for(const x of [-10,9]){p.line(x,-15+bob,x+1,0+bob,CREAM[1]);p.line(x+1,-15+bob,x+2,0+bob,CREAM[3]);}
        p.beam(-14,-4+bob,10,-15+bob,1.4,D[3]);p.ellipse(12,-16+bob,3,1.5,D[3]);
        p.ellipse(0,1+bob,18,1.5,WATER[3],.5);
        return;
      }
      // a clinker-built hull with its bow to the right; the open boat shows its inside, thwarts and oars
      const y=bob;
      p.poly([[-21,-11+y],[14,-11+y],[23,-8+y],[17,0+y],[-17,0+y],[-22,-6+y]],D[0]);
      p.poly([[-20,-10+y],[14,-10+y],[21,-8+y],[16,-1+y],[-16,-1+y],[-21,-6+y]],D[2]);
      p.line(-19,-5+y,19,-5+y,D[1]);p.line(-17,-2+y,16,-2+y,D[1]);
      p.line(-20,-10+y,15,-10+y,D[4]);
      p.ellipse(0,0,20,1.6,WATER[3],.6);
      if(id.includes("sailing")){
        p.rect(-18,-9+y,36,2,D[3]);
        post(p,0,-9+y,30,D);
        const fl=wave(t*2)*1.5;
        p.poly([[2,-37+y],[2,-12+y],[18,-12+y]],CREAM[3]);p.poly([[2,-37+y],[2,-12+y],[10,-12+y]],CREAM[4]);
        for(const k of [.33,.66])p.line(2,-37+y+25*k,2+16*k,-12+y,CREAM[2]);
        p.poly([[-2,-33+y],[-2,-13+y],[-14,-13+y]],CREAM[2]);p.line(-2,-33+y,-13,-13+y,CREAM[4]);
        p.line(-16,-12+y,18,-12+y,D[1]);
        p.poly([[1,-39+y],[9,-38+y+fl],[1,-36+y]],RED[3]);
      }else{
        p.poly([[-18,-9+y],[13,-9+y],[19,-7.5+y],[13,-5+y],[-17,-5+y],[-19,-7+y]],D[1]);
        for(const x of [-8,5]){p.rect(x,-9+y,3,5,D[3]);p.line(x,-9+y,x+2,-9+y,D[4]);}
        const row=wave(t)*2;
        p.beam(-6,-8+y,-14-row,-17+y,1.2,D[3]);p.ellipse(-15-row,-18+y,2.2,1.2,D[3]);
        p.beam(-6,-5+y,-12+row,2+y,1.2,D[3]);p.ellipse(-13+row,3,2.4,1,D[2],.7);
      }
    }else if(treasure&&!/fossil|artifact|marker/.test(id)){
      // a pirate chest: buried with only its lid showing under an X, dug up in a spray of soil, then thrown open
      const open=id.includes("reveal")&&t>.35;
      p.ellipse(0,-1,17,5,WOOD[0],fade*.9);p.ellipse(0,-2,14,3.5,WOOD[1],fade);
      if(id.includes("buried")){
        p.ellipse(0,-6,13,6,WOOD[2]);p.ellipse(-2,-8,8,3,WOOD[3]);p.rect(7,-6,5,3,WOOD[1]);p.line(7,-6,11,-6,GOLD[3]);
        for(const [x,y] of [[-11,-8],[10,-7],[-6,-4],[6,-3]])p.ellipse(x,y,2,1.2,WOOD[3]);
        p.line(-5,-12,5,-6,RED[3]);p.line(-5,-6,5,-12,RED[3]);p.line(-4,-6,6,-12,RED[1]);
      }else{
        chest(p,"treasure-chest",WOOD,t,{open});
        if(open)for(let i=0;i<4;i++){const k=(t*2+i/4)%1;p.px((i-1.5)*5,-16-k*12,GOLD[4]);}
      }
      if(animated){glints(p,t,C,o,8);if(id.includes("dig"))puff(p,t,WOOD,o,6);}
    }else if(treasure){
      if(id.includes("dig")||id.includes("buried")){p.ellipse(0,0,15,5,WOOD[1],fade);if(animated)puff(p,t,WOOD,o,6);}
      const rise=animated?10*ease.outQuad(t):0;
      if(id.includes("fossil")||id.includes("artifact")){
        p.ellipse(0,-8-rise,12,8,WOOD[2],fade);
        if(id.includes("fossil"))p.arc(0,-9-rise,6,1.8,0,5.4,CREAM[4],fade);
        else p.polyline([[-6,-8-rise],[0,-15-rise],[6,-8-rise],[0,-4-rise],[-6,-8-rise]],GOLD[4],fade);
      }else if(!id.includes("marker")){
        p.rect(-10,-15-rise,21,14,WOOD[1],fade);p.rect(-9,-12-rise,19,9,WOOD[3],fade);
        p.line(-9,-14-rise,9,-14-rise,GOLD[4],fade);p.rect(-2,-13-rise,5,5,GOLD[3],fade);
      }else{
        p.line(-5,-12,5,-4,GOLD[4]);p.line(5,-12,-5,-4,GOLD[4]);
      }
      if(animated)glints(p,t,C,o,8);
    }else if(id==="secret-door"||id==="cave-discovery"){
      p.poly([[-18,0],[-17,-26],[-7,-33],[8,-33],[17,-23],[18,0]],STEEL[2],fade);
      p.poly([[-10,0],[-10,-19],[0,-26],[10,-19],[10,0]],STEEL[0],fade);
      p.line(-11,-17,0,-27,C[4],fade);
      if(animated)glints(p,t,C,o,6);
    }else if(id==="resource-respawn"||id==="resource-highlight"){
      p.ellipse(0,-2,16+wave(t)*2,5,C[3],fade*.64);
      for(let i=0;i<5;i++)twinkle(p,(rand(i,7,o.seed)-.5)*28,-5-16*(t+i/5)%16,1.8*fade,C[3],C[4]);
    }else{
      groundShadow(p,0,0,10,3);
      if(id==="exploration-flag"){
        post(p,0,0,31,WOOD);p.poly([[1,-31],[19,-27+wave(t)*2],[14,-20],[1,-23]],RED[3]);p.line(1,-30,16,-27,RED[4]);
      }else{
        const y=-16+Math.round(wave(t)*2);
        p.poly([[0,y-10],[8,y-5],[6,y+2],[0,y+10],[-6,y+2],[-8,y-5]],C[1]);
        p.circle(0,y-2,3.5,C[4]);p.px(-1,y-3,C[2]);
        if(id==="waypoint")p.ellipse(0,-1,10,3,C[3],.65);
      }
    }
  });
  const collision=footprints[id];
  const out={...fx,meta:{...fx.meta,...(collision?{collision}:{}),...(animated?{events:{completion:fx.meta.duration}}:{})}};
  // markers and overlays are UI on the ground; things that stand (boats, doors, flags, chests) get the outline
  return /marker|waypoint|fog|border|highlight|respawn|preview|overlay|bracket|reveal|expand|emerge|construction|unlock|spot/.test(id)?out:withSurfaceDetail(out,undefined,{outline:true,detail:false});
}
