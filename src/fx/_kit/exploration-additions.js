import { ease, ramp, rand, seg, TAU } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, box, post, round, wave } from "./art.js";
import { glints, puff } from "./farm-feedback.js";
import { cloud, floorRing } from "./fx-bits.js";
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
  const h=bot-top, border=id==="island-purchase-border", ghost=/preview|locked|secret/.test(id), a=opacity;
  if(!border&&id!=="island-construction"){
    // a real scrap of land: grass with a wandering edge hanging over a face of earth and stone, foam where it meets
    // the sea; a plan not bought yet is the same land in a bluish ghost
    const inside=(x,q)=>{const r=5+.9*Math.sin(x*.7+q*.5),dx=Math.max(0,Math.abs(x+.5)-(w-r)),dy=Math.max(0,Math.abs(q+.5-(top+h/2))-(h/2-r));return dx*dx+dy*dy<r*r;};
    const G=ghost?ramp(["#2f5a5c","#467a72","#64987f","#8db892","#cfe6b4"]):C,E=ghost?ramp(["#3a4a5e","#56667a","#788796"]):[WOOD[0],WOOD[1],WOOD[2]];
    for(let x=-w;x<w;x++){
      let low=null;for(let q=top;q<bot+1;q++)if(inside(x,q))low=q;
      if(low===null)continue;
      const d=5+Math.round(1.2*Math.sin(x*.9));
      for(let k=1;k<=d;k++)p.dot(x,low+k,k===1?E[0]:(rand(x>>1,k>>1,5)>.8?E[0]:k<d-1?E[2]:E[1]),a);
      if(!ghost){p.dot(x,low+d+1,WATER[4],a);if((x+Math.round(t*8))%5<2)p.dot(x,low+d+2,WATER[3],a);}
      if((x*7+3)%5<2)p.dot(x,low+1,G[2],a);
    }
    for(let q=top;q<=bot;q++)for(let x=-w;x<w;x++)if(inside(x,q)){
      const rimmed=!inside(x,q-1)||!inside(x-1,q),n=Math.sin(x*.23+1)+Math.sin(q*.5+x*.11);
      p.dot(x,q,rimmed?G[4]:!inside(x+1,q)||!inside(x,q+1)?G[1]:n>.75?G[3]:G[2],a);
    }
    for(let i=0;i<9;i++){const x=Math.round((rand(i,3,8)-.5)*(w*1.6)),q=Math.round(top+4+rand(i,5,8)*(h-7));p.dot(x,q,G[1],a);p.dot(x-1,q-1,G[4],a);p.dot(x+1,q-1,G[3],a);}
    if(!ghost&&a>.5){p.ellipse(w*.5,top+7,3,1.2,G[1]);p.line(w*.5,top+6,w*.5,top+3,WOOD[1]);cloud(p,[[w*.5-2,top,2.6],[w*.5+2,top,2.4],[w*.5,top-3,3]],LEAF,1);p.ellipse(-w*.5,bot-5,3,2,STEEL[1]);p.ellipse(-w*.5-.4,bot-5.6,2.2,1.4,STEEL[3]);}
    if(id==="secret-island"){p.line(0,y-10,-1,y-22,WOOD[1]);p.line(1,y-10,0,y-22,WOOD[3]);for(const [dx,dy] of[[-7,1],[7,1],[-5,-4],[5,-4],[0,-6]]){p.line(-1,y-22,-1+dx*.6,y-23+dy*.7,LEAF[3]);p.line(-1+dx*.6,y-23+dy*.7,-1+dx,y-21+dy,LEAF[2]);p.line(-1,y-21,-1+dx*.6,y-22+dy*.7,LEAF[1]);}
      const X=6;p.line(X,y-8,X+4,y-4,RED[3]);p.line(X+4,y-8,X,y-4,RED[3]);}
  }
  if(id==="island-construction"){
    // pegs and string round the site, planks stacked, earth being moved
    p.rect(-w+2,top+2,w*2-4,h-2,WOOD[1],a);for(let i=0;i<22;i++)p.dot((rand(i,3,2)-.5)*w*1.8,top+3+rand(i,4,2)*(h-5),WOOD[i%2?2:0],a);
    for(let i=0;i<3;i++){p.rect(-13,bot-5-i*2,15-i*2,2,WOOD[3],a);p.line(-13,bot-4-i*2,1-i*2,bot-4-i*2,WOOD[0],a);}
  }
  if(border||ghost||id==="island-construction"){
    // the claim: marching dashes, a peg at each corner
    const k=Math.round(t*12);
    for(let x=-w;x<=w;x++)for(const q of[top-1,bot+1])if((x+w+(q===top-1?k:120-k))%6<3)p.dot(x,q,CREAM[4],a);
    for(let q=top-1;q<=bot+1;q++)for(const x of[-w-1,w])if((q-top+(x>0?k:120-k))%6<3)p.dot(x,q,CREAM[4],a);
    for(const x of[-w-1,w])for(const q of[top-1,bot+1]){p.rect(x-1,q-5,3,6,WOOD[0],a);p.rect(x-1,q-5,2,5,WOOD[3],a);p.dot(x-1,q-5,GOLD[4],a);}
  }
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
      // a bank of cloud over land nobody has walked: lumps of slate rolling in place, thinning in two steps at the edge
      const N=ramp(["#3d4463","#454d6c","#505a78","#5c6784","#6a7691"]),L=[];
      for(let i=0;i<34;i++){const a=i*2.399,d=Math.sqrt(i/34);L.push([Math.cos(a)*d*34+1.6*wave(t,1,i/7),-20+Math.sin(a)*d*17+1.1*wave(t,1,i/5),6.4+3.4*rand(i,5,o.seed)]);}
      cloud(p,L.map(([x,y,r])=>[x*1.06,y,r+3]),[N[1],N[1],N[1],N[1],N[1]],.34,{rim:false});cloud(p,L,N,.84,{tone:-1});return;
    }
    if(island){
      plot(p,C,t,id,fade);
      if(id==="island-locked-overlay"){
        p.arc(0,-15,5,3,Math.PI,TAU,GOLD[0]);p.arc(0,-15,4.4,1.6,Math.PI,TAU,GOLD[3]);p.rect(-7,-16,14,11,GOLD[0]);p.rect(-6,-15,12,9,GOLD[2]);p.rect(-6,-15,2,9,GOLD[3]);p.line(-6,-15,5,-15,GOLD[4]);p.circle(0,-12,1.7,GOLD[0]);p.line(0,-11,0,-8,GOLD[0]);
      }
      if(animated){glints(p,t,GOLD,o,6);if(id.includes("construction"))puff(p,t,WOOD,o,5);}
    }else if(portal){
      groundShadow(p,0,0,18,4);
      if(id==="fast-travel-point"){
        // a crystal floating over a ringed stone, two shards circling it
        const y=Math.round(1.6*wave(t));p.ellipse(0,-2,17,5.6,STEEL[0]);p.ellipse(0,-3,16,4.8,STEEL[2]);p.ellipse(0,-3.4,12.5,3.4,STEEL[1]);p.ellipse(0,-3.4,11,2.7,C[2]);p.ellipse(0,-3.4,8,1.8,C[1]);floorRing(p,0,-3,6+9*((t*2)%1),C,1-(t*2)%1,.3);
        const P=[[0,-32+y],[7,-21+y],[0,-10+y],[-7,-21+y]];p.poly([[0,-32+y],[7,-21+y],[0,-10+y]],C[2]);p.poly([[0,-32+y],[-7,-21+y],[0,-10+y]],C[3]);p.poly([[0,-28+y],[-4,-21+y],[0,-17+y],[2,-21+y]],C[4]);p.polyline([...P,P[0]],C[0]);p.line(0,-31+y,0,-28+y,C[4]);
        for(let i=0;i<2;i++){const a=t*TAU+i*Math.PI,x=Math.cos(a)*13,q=-20+Math.sin(a)*4+y;p.poly([[x,q-3],[x+2,q],[x,q+3],[x-2,q]],C[3]);p.px(x-1,q,C[4]);p.px(x+1,q+1,C[1]);}
        p.glow(0,-20,18,C[3],.36);return;
      }
      // two piers of cut stone under a ring of runes, a whirl of light turning between them
      p.ellipse(0,-1,20,5.4,STEEL[0]);p.ellipse(0,-2,19,4.6,STEEL[2]);p.line(-12,-5,8,-5,STEEL[4]);
      const gate=id==="teleport-gate",cy=-20,rx=11,ry=16;
      p.shade(-12,-38,12,-2,(x,y)=>{const dx=x/rx,dy=(y-cy)/ry,d=Math.hypot(dx,dy);if(d>1)return 0;const v=gate?Math.sin(d*13-t*TAU*2):Math.sin(Math.atan2(dy,dx)*3+d*7-t*TAU*2);return d<.15?C[4]:v>.6?C[4]:v>.05?C[3]:v>-.55?C[2]:C[1];});
      for(let i=0;i<=22;i++){const a=Math.PI*(.93+1.14*i/22),x=Math.cos(a)*14,y=cy+Math.sin(a)*18;p.circle(x,y,2.6,STEEL[0]);}
      for(let i=0;i<=22;i++){const a=Math.PI*(.93+1.14*i/22),x=Math.cos(a)*14,y=cy+Math.sin(a)*18;p.circle(x,y,1.7,STEEL[x<0?3:2]);if(i%3===1){const on=Math.sin(t*TAU-i*.6)>-.3;p.rect(x-.5,y-.5,2,2,on?C[4]:C[2]);}}
      for(const s of[-1,1]){p.rect(s*14-4,-17,8,17,STEEL[0]);p.rect(s*14-3,-16,6,15,STEEL[2]);p.rect(s*14-3,-16,2,15,STEEL[3]);for(const y of[-11,-6])p.line(s*14-3,y,s*14+2,y,STEEL[1]);p.rect(s*14-5,-3,10,3,STEEL[0]);p.rect(s*14-4,-3,8,1,STEEL[3]);}
      if(gate){p.poly([[0,-44],[4,-39],[0,-34],[-4,-39]],GOLD[0]);p.poly([[0,-43],[3,-39],[0,-35],[-3,-39]],WATER[3]);p.line(-1,-41,-1,-38,WATER[4]);}
      for(let i=0;i<6;i++){const k=(t+i/6)%1,a=i*2.4+k*2,q=1.6-.6*k;twinkle(p,Math.round(Math.cos(a)*rx*q),Math.round(cy+Math.sin(a)*ry*q),2.8*Math.sin(Math.PI*k),C[3],C[4]);}
      p.glow(0,cy,22,C[3],.34);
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
        // brushed clean and lifted out of its pit: a slab with an ammonite coiled in it, or a golden idol
        const y=-11-rise;
        p.ellipse(0,0,15,4.6,WOOD[0],fade);p.ellipse(0,-.6,13,3.4,WOOD[1],fade);for(const [x,q] of[[-13,-1],[12,0],[-9,2],[8,2]]){p.ellipse(x,q,2.6,1.7,WOOD[1],fade);p.ellipse(x-.4,q-.5,1.6,.9,WOOD[3],fade);}
        if(id.includes("fossil")){
          const S=ramp(["#54463f","#85705c","#b09a78","#d3bf95","#efe2ba"]),B=[[-10,y+5],[-11,y-3],[-6,y-9],[4,y-10],[10,y-5],[11,y+3],[5,y+8],[-4,y+8]];
          p.poly(B,(x,q)=>x+q-y<-9?S[3]:x+q-y>8?S[1]:S[2],fade);p.polyline([...B,B[0]],S[0],fade);
          for(let i=0;i<54;i++){const a=i*.24,r=1+i*.125,x=Math.cos(a)*r,q=y-.6+Math.sin(a)*r*.92;p.dot(x+1,q+1,S[0],fade);p.dot(x,q,S[4],fade);if(i>22&&i%4===0)p.dot(Math.cos(a)*(r-1.5),y-.6+Math.sin(a)*(r-1.5)*.92,S[0],fade);}
        }else{
          const G=GOLD;p.poly([[-6,y+9],[6,y+9],[5,y+3],[8,y-3],[6,y-9],[0,y-12],[-6,y-9],[-8,y-3],[-5,y+3]],G[0],fade);
          p.poly([[-5,y+8],[5,y+8],[4,y+3],[7,y-3],[5,y-8],[0,y-11],[-5,y-8],[-7,y-3],[-4,y+3]],(x)=>x<-3?G[4]:x>3?G[2]:G[3],fade);
          for(const s of[-1,1]){p.rect(s*3-1,y-5,3,2,G[0],fade);p.dot(s*3,y-5,WATER[4],fade);}p.line(0,y-4,0,y-1,G[1],fade);p.rect(-3,y+1,6,2,G[0],fade);p.line(-2,y+1,1,y+1,G[4],fade);p.line(-4,y+5,3,y+5,G[1],fade);
          p.poly([[0,y-10],[2,y-8],[0,y-6],[-2,y-8]],RED[2],fade);p.dot(-1,y-8,RED[4],fade);
        }
        p.glow(0,y,17,GOLD[3],.3*fade);
      }else if(!id.includes("marker")){
        p.rect(-10,-15-rise,21,14,WOOD[1],fade);p.rect(-9,-12-rise,19,9,WOOD[3],fade);
        p.line(-9,-14-rise,9,-14-rise,GOLD[4],fade);p.rect(-2,-13-rise,5,5,GOLD[3],fade);
      }else{
        p.line(-5,-12,5,-4,GOLD[4]);p.line(5,-12,-5,-4,GOLD[4]);
      }
      if(animated)glints(p,t,C,o,8);
    }else if(id==="secret-door"||id==="cave-discovery"){
      const cave=id==="cave-discovery";
      if(cave){
        // a hill of boulders round a black mouth, light catching the crystals inside, ivy over the lip
        cloud(p,[[-13,-6,9],[13,-5,9],[-11,-18,9],[12,-17,9],[-5,-27,8],[6,-27,8],[0,-20,10]],STEEL,fade,{tone:-1});
        p.poly([[-9,0],[-10,-11],[-6,-20],[0,-23],[6,-20],[10,-11],[9,0]],STEEL[0],fade);p.poly([[-7,0],[-8,-10],[-5,-18],[0,-21],[4,-18],[7,-10],[7,0]],VIOLET[0],fade);
        for(const [x,h,P] of[[-5,6,WATER],[-2,9,VIOLET],[4,7,WATER]]){p.poly([[x-2,0],[x-1.6,-h+2],[x,-h],[x+1.6,-h+2],[x+2,0]],P[3],fade);p.line(x-1,-1,x-1,-h+2,P[4],fade);p.glow(x,-h/2,7,P[3],.4*fade);}
        for(const [x,y,l] of[[-7,-23,6],[-3,-25,4],[5,-24,7]])for(let i=0;i<l;i++)p.dot(x+(i%2),y+i,LEAF[i%3?2:3],fade);
      }else{
        // a stretch of old wall with one panel sunk back on a hidden stair, light leaking round its edge
        p.rect(-18,-32,36,33,STEEL[0],fade);
        for(let r=0;r<6;r++)for(let k=-1;k<4;k++){const x=-17+k*10+(r%2?5:0),y=-31+r*5,x0=Math.max(-17,x),x1=Math.min(17,x+9);if(x1-x0<2)continue;const n=rand(r,k+2,9);p.rect(x0,y,x1-x0,4,STEEL[n>.7?1:2],fade);p.line(x0,y,x1-1,y,STEEL[3],fade);if(n<.3)p.dot(x0+2,y+2,STEEL[1],fade);}
        const slide=Math.round(3+3*Math.max(0,wave(t)));
        p.rect(-9,-25,18,25,STEEL[0]);p.rect(-8,-24,16,24,0xff000000|0x2e1b1a);for(let i=0;i<4;i++){p.rect(-8+i,-3-i*4,16-i*2,3,STEEL[i<2?1:0]);p.line(-8+i,-3-i*4,7-i,-3-i*4,STEEL[i<2?2:1]);}
        p.rect(-8+slide*2,-24,16-slide*2,24,STEEL[2]);p.rect(-8+slide*2,-24,1,24,GOLD[3]);p.line(-6+slide*2,-24,7,-24,STEEL[3]);for(const y of[-18,-12,-6])p.line(-7+slide*2,y,7,y,STEEL[1]);
        p.glow(-3,-11,12,GOLD[3],.36);for(const [x,y] of[[-15,-31],[-14,-30],[12,-31],[13,-30],[13,-29],[-16,-1],[15,-1]])p.dot(x,y,LEAF[3],fade);
      }
      if(animated)glints(p,t,C,o,6);
    }else if(id==="resource-respawn"||id==="resource-highlight"){
      const lit=GOLD;floorRing(p,0,-2,16+Math.round(wave(t,2)),lit,.7*fade,.34);floorRing(p,0,-2,(id==="resource-respawn"?4+16*t:12+wave(t,2)),lit,.45*fade,.34);p.glow(0,-3,15,lit[3],.3*fade);
      for(let i=0;i<7;i++){const u=(t+i/7)%1;twinkle(p,Math.round((rand(i,7,o.seed)-.5)*28),Math.round(-3-22*u),3.6*Math.sin(Math.PI*u)*fade,lit[2],lit[4]);}
    }else{
      groundShadow(p,0,0,10,3);
      if(id==="exploration-flag"){
        post(p,0,0,31,WOOD);p.poly([[1,-31],[19,-27+wave(t)*2],[14,-20],[1,-23]],RED[3]);p.line(1,-30,16,-27,RED[4]);
      }else{
        const y=-16+Math.round(wave(t)*2);
        // a map pin: a round red head on a point, a ring in it, bobbing over its own shadow
        const P=id==="waypoint"?WATER:RED;
        p.poly([[-7,y-3],[7,y-3],[1,y+11],[-1,y+11]],P[0]);p.circle(0,y-5,8.6,P[0]);p.poly([[-5.5,y-1],[5.5,y-1],[0,y+9]],P[2]);p.circle(0,y-5,7.6,P[2]);p.circle(-1,y-6,5.8,P[3]);p.line(-3,y,-1,y+6,P[3]);
        p.circle(0,y-5,3.8,P[0]);p.circle(0,y-5,3,CREAM[4]);p.line(-5,y-9,-3,y-11,P[4]);p.px(-6,y-7,P[4]);
        if(id==="waypoint")floorRing(p,0,0,4+9*((t*2)%1),WATER,1-(t*2)%1,.36);
      }
    }
  });
  const collision=footprints[id];
  const out={...fx,meta:{...fx.meta,...(collision?{collision}:{}),...(animated?{events:{completion:fx.meta.duration}}:{})}};
  // markers and overlays are UI on the ground; things that stand (boats, doors, flags, chests) get the outline
  return /marker|waypoint|fog|border|highlight|respawn|preview|overlay|bracket|reveal|expand|emerge|construction|unlock|spot/.test(id)?out:withSurfaceDetail(out,undefined,{outline:true,detail:false});
}
