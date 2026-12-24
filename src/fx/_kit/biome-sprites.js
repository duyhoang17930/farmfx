import { fit, rand, TAU } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, round, wave } from "./art.js";
import { cloud, floorRing } from "./fx-bits.js";
import { shard } from "./resource-stone.js";
import { groundShadow, twinkle } from "./sprite.js";
import { terrain, terrainPalettes } from "./world-terrain.js";

/** A weathered boulder: a broad lit crown, a front broken into planes, a dark right side, cracks and a chip or two. */
function boulder(p,x,y,w,h,C,seed=1){
  const j=(i)=>(rand(i,seed,61)-.5)*w*.16, L=x-w/2, R=x+w/2;
  const S=[[L+1,y],[L-.5,y-h*.38+j(1)],[L+w*.16,y-h*.78+j(2)*.6],[L+w*.4,y-h],[L+w*.68,y-h*.94+j(3)*.5],[R-w*.08,y-h*.62+j(4)*.6],[R+.5,y-h*.26],[R-1.5,y]];
  p.poly(S,C[2]);
  // three planes meet at a ridge that runs across the front
  const m1=[x-w*.2,y-h*.56], m2=[x+w*.2,y-h*.62], foot=[x+w*.1,y];
  p.poly([S[2],S[3],S[4],m2,m1],C[4]);p.poly([S[1],S[2],m1,[x-w*.26,y],S[0]],C[3]);
  p.poly([m2,S[4],S[5],S[6],S[7],foot],C[1]);
  p.poly([[S[2][0]+w*.1,S[2][1]+h*.1],[S[3][0]+w*.06,S[3][1]+h*.1],[m2[0]-w*.06,m2[1]-h*.02],m1],C[3]);
  p.line(...m1,x-w*.24,y-1,C[1]);p.line(m2[0],m2[1],foot[0],foot[1]-1,C[0]);
  p.polyline([[x-w*.06,y-h*.44],[x-w*.01,y-h*.3],[x-w*.07,y-h*.2]],C[1]);p.line(x+w*.3,y-h*.42,x+w*.34,y-h*.26,C[2]);
  p.polyline([...S,S[0]],C[0]);p.line(S[2][0]+1,S[2][1]+1,S[3][0],S[3][1]+1,C[4]);
}
/** One blade of grass, bending over at the tip: wide at the root, dark behind and lit along the bend. */
function blade(p,x,h,bend,C,front){
  const at=(u)=>[x+bend*u*u,-h*u+Math.abs(bend)*.22*u*u*u];
  for(let i=0;i<8;i++){const [x0,y0]=at(i/8),[x1,y1]=at((i+1)/8);if(i<5)p.line(x0+1,y0,x1+1,y1,front?C[1]:C[0]);p.line(x0,y0,x1,y1,i<2?C[1]:front?C[i<6?3:4]:C[2]);}
}
const moving=/grass|flower|bush|vine|lily|oasis|dune|coral|volcanic-rock/;
const vegetation=/grass|flower|bush|vine|lily/;
export function biomeSprite(path){
  const [biome,id]=path.split("/");
  if(id.includes("cliff"))return terrain(id,"cliff",biome);
  if(id.includes("shore"))return terrain(id,"shore",biome,biome==="volcanic"?"lava":biome==="snowland"?"ice":"water");
  if(id.includes("ground")||id==="cracked-sand"||id==="deep-snow"||id==="beach-sand"){
    const style=id==="ice-ground"?"ice":id==="beach-sand"?"sand":id==="dirt-ground"?"dirt":biome;
    const bank=id==="ice-ground"||id==="deep-snow"?"snowland":id==="beach-sand"?"tropical":id==="burnt-ground"?"volcanic":undefined;
    return terrain(id,id.includes("cracked")?"crack":"ground",style,bank);
  }
  if(/water|pond|river|lava-tile/.test(id)&&id!=="lava-waterfall"){
    const style=biome==="volcanic"?"lava":biome==="snowland"?"ice":biome==="crystal"?"crystal":biome==="swamp"?"swamp-water":"water";
    return terrain(id,id.includes("river")?"river":id.includes("pond")?"shore":"water",style,biome);
  }
  const tall=/tombstone|gate|waterfall|icicle|cluster/.test(id);
  return asset({name:id.replaceAll("-"," "),desc:`A ${id.replaceAll("-"," ")} sprite for the ${biome} biome.`,tags:["biome",biome,id],
    size:[48,48],origin:[24,38],palette:terrainPalettes[biome],duration:tall||moving.test(id)?2.5:1,
    fps:tall||moving.test(id)?12:1,bg:"field"},(p,t,C,o)=>{
    groundShadow(p,0,0,15,4);
    if(id==="lava-waterfall"){
      // a sheet of lava pouring over a basalt lip between two crags, cooling to crust in strips, splashing in its pool
      const L=fit(terrainPalettes.lava,5),flow=(x,y)=>Math.sin(x*1.7+Math.sin(y*.24)*1.3)+.7*Math.sin((y/31-t)*TAU+x*.9);
      p.ellipse(0,-1,18,6,C[0]);p.ellipse(0,-1,16,5,L[2]);p.ellipse(0,-2,13,3.4,L[3]);
      p.shade(-10,-33,11,-2,(x,y)=>{if(y<-30&&Math.abs(x)>9)return 0;const v=flow(x,y);return Math.abs(x)>9?L[1]:v>1.05?L[4]:v>.2?L[3]:v>-.75?L[2]:L[1];});
      for(const s of[-1,1]){const P=[[s*8,-1],[s*9,-14],[s*8,-25],[s*10,-34],[s*15,-36],[s*18,-25],[s*17,-11],[s*19,0]];
        p.poly(P,(x,y)=>{const q=Math.sin(y*.6+x)*1.2+(x*1-s*13);return q<-2.4?C[3]:q>2.2?C[1]:C[2];});p.polyline(P,C[0]);p.line(s*9,-13,s*8,-24,L[3]);
        p.polyline([[s*13,-30],[s*12,-22],[s*14,-15]],C[0]);p.line(s*11,-35,s*14,-36,C[4]);}
      p.line(-9,-33,9,-33,L[4]);p.line(-8,-32,8,-32,L[3]);
      for(let i=0;i<7;i++){const u=(t*2+i/7)%1,a=(rand(i,3,o.seed)-.5)*22;p.px(a*(.6+u*.5),-2-13*u*(1-u)*2.4,L[u<.5?4:3]);}
      for(const x of[-5,1,6])p.line(x-2,-1+Math.round(wave(t,1,x)*.6),x+2,-1+Math.round(wave(t,1,x)*.6),L[4]);
      p.glow(0,-14,24,L[3],.32+.05*wave(t));
    }else if(id==="coral"){
      // antlers of coral branching off a stub of reef, knobbed at the tips, a brain coral and a tube beside it
      const P=fit(["#6b3050","#a34866","#dc6f7d","#f59a90","#ffd0b8"],5),S=fit(["#5a4a5c","#87707a","#b49a93","#d9c3ab","#f3e4c6"],5);
      const arm=(x,y,a,l,w,d)=>{const x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l;p.beam(x,y,x1,y1,w+2,P[0]);if(d>0)for(const s of[-.55,.5])arm(x1,y1,a+s*(1+.2*d),l*.72,Math.max(1.6,w*.76),d-1);else p.circle(x1,y1,w*.5+1.3,P[0]);
        p.beam(x,y,x1,y1,w,P[2]);p.line(x-w*.3,y,x1-w*.3,y1,P[3]);if(d<=0){p.circle(x1,y1,w*.5+.4,P[3]);p.px(x1-.5,y1-.8,P[4]);}};
      arm(1,-3,-1.62,9,3.4,2);arm(-3,-3,-2.35,7,2.6,1);arm(5,-3,-.75,7,2.6,1);
      round(p,-10,-3,6,4.6,GOLD);for(let i=0;i<4;i++)p.arc(-10,-1,1.5+i*1.5,1,Math.PI*1.1,Math.PI*1.9,GOLD[i%2?1:2]);
      for(const [x,h] of[[11,9],[14,6]]){p.beam(x,-1,x,-h,4.4,VIOLET[0]);p.beam(x,-1,x,-h,2.6,VIOLET[2]);p.line(x-1,-1,x-1,-h,VIOLET[3]);p.ellipse(x,-h-1,2.4,1.4,VIOLET[4]);p.ellipse(x,-h-1,1.3,.7,VIOLET[0]);}
      p.ellipse(1,0,14,3.4,S[0]);p.ellipse(0,-.6,13,2.7,S[2]);p.line(-9,-2,6,-2,S[3]);
      for(let i=0;i<3;i++){const u=(t+i/3)%1;p.px(-6+i*7+wave(u)*2,-20-12*u,WATER[4]);}
    }else if(id==="icicle"||id==="crystal-cluster"){
      const P=C;
      for(const [x,y,w,h,k] of [[-8,-3,4,11,-2],[7,-1,5,15,4],[1,0,6,23,-1]])shard(p,x,y,w,h,k,P);
    }else if(id==="oasis"){
      // a spring in the sand: a lit bank, turquoise deepening to the middle, reeds, a date palm leaning over it
      p.ellipse(0,-3,20,9,C[1]);p.ellipse(0,-4,19,8,C[3]);p.ellipse(1,-4,15.5,6,C[1]);
      p.ellipse(1,-4,14.5,5.2,WATER[3]);p.ellipse(1.5,-3.6,12,3.8,WATER[2]);p.ellipse(2,-3.2,7.5,2.2,WATER[1]);
      for(let i=0;i<2;i++){const u=(t+i/2)%1;p.line(-3+i*7-2*u,-6+i*3,1+i*7+2*u,-6+i*3,WATER[4]);}
      for(const [x,h] of[[12,8],[14,11],[16,7]]){p.line(x,-3,x+wave(t,1,x/9),-3-h,LEAF[2]);p.px(x+wave(t,1,x/9),-3-h,WOOD[2]);}
      const top=[-6+wave(t)*.6,-28];
      for(let i=0;i<9;i++){const u=i/9,v=(i+1)/9,cx=(q)=>-13+(top[0]+13)*q*q*.9+q*.7;p.beam(cx(u),-5+(top[1]+5)*u,cx(v),-5+(top[1]+5)*v,3.6-u*1.2,i%2?WOOD[1]:WOOD[2]);p.px(cx(u)-1,-5+(top[1]+5)*u,WOOD[3]);}
      for(const [a,l,k] of[[-2.95,11,1],[-.2,13,1],[-2.35,11,2],[-.85,11,2],[-1.6,8,2],[2.75,10,1],[.4,11,1]]){
        const dx=Math.cos(a)*l,dy=Math.sin(a)*l*.6+wave(t,1,a)*.7;let q=top;
        for(let i=1;i<=6;i++){const u=i/6,n=[top[0]+dx*u,top[1]+dy*u+6*u*u];p.line(q[0],q[1]+1,n[0],n[1]+2,LEAF[k-1]);p.line(q[0],q[1],n[0],n[1],LEAF[k+1]);if(i%2)p.px(n[0],n[1]-1,LEAF[Math.min(4,k+2)]);q=n;}}
      for(const [x,y] of[[-1,2],[1,3],[-2,3]]){p.px(top[0]+x,top[1]+y,WOOD[2]);p.px(top[0]+x,top[1]+y+1,WOOD[0]);}
    }else if(id==="sand-dune"){
      // a crescent dune: a long lit back rising to a wandering crest, the slip face in shade below it, wind ripples
      const crest=(x)=>-14*Math.exp(-(((x+2)/10)**2))-1.6*Math.sin(x/5),edge=(x)=>4.6*Math.sqrt(Math.max(0,1-(x/20)**2));
      for(let x=-20;x<=20;x++){const e=edge(x),lo=-1+e*.55,hi=Math.min(lo-1,crest(x)-e*.9),fold=Math.min(lo,hi+3+Math.max(0,(x+7)*.55));
        for(let y=Math.round(hi);y<=lo;y++){const slip=y>fold;const rip=Math.sin(y*1.6+x*.35+Math.sin(x*.4))>.8;
          p.px(x,y,slip?(rip?C[1]:C[2]):rip?C[2]:C[y<hi+2?4:3]);}
        p.px(x,Math.round(hi),x<4?C[4]:C[3]);p.px(x,Math.round(lo),C[1]);}
      for(let i=0;i<4;i++){const u=(t+i/4)%1;p.px(2+15*u,-15-2*Math.sin(u*3)+7*u*u,C[4]);}
    }else if(id==="grave"){
      // a headstone with a rounded top and a carved cross, a heaped mound of earth before it, a few flowers
      p.poly([[-7,-8],[-7,-19],[-5,-22],[0,-24],[5,-22],[7,-19],[7,-8]],C[0]);
      p.poly([[-6,-8],[-6,-19],[-4,-21],[0,-23],[4,-21],[6,-19],[6,-8]],C[2]);
      p.poly([[-6,-8],[-6,-19],[-4,-21],[-1,-22.5],[-1,-8]],C[3]);p.polyline([[-5,-19],[-3,-21],[0,-22]],C[4]);
      p.line(0,-20,0,-12,C[0]);p.line(-2.5,-17,2.5,-17,C[0]);p.polyline([[4,-15],[3,-13],[4,-11]],C[1]);
      p.ellipse(0,-3,10,5,WOOD[0]);p.ellipse(0,-3.5,9,4,WOOD[1]);p.ellipse(-1,-4.5,6,2.4,WOOD[2]);
      for(const [x,y] of[[-6,-2],[5,-1],[-2,-1],[7,-4]])p.line(x,y,x+(x<0?-1:1),y-2,LEAF[2]);
      for(const [x,y,c] of[[-4,-6,VIOLET[3]],[-2,-7,GOLD[3]]]){p.line(x,y+2,x,y,LEAF[1]);p.px(x,y-0.5,c);}
    }else if(id==="lily-pad"){
      // pads floating on dark water, each with its notch and veins, one flower open
      p.ellipse(0,-3,19,7,C[0]);p.ellipse(0,-3.4,17.5,6,C[1]);const u=(t*1)%1;floorRing(p,-9,-1,2+7*u,C,(1-u)*.5,.4);
      for(const [x,y,r,a] of[[5,-5,7,.5],[-7,-3,5.4,2.6],[4,0,3.4,4]]){const by=y+wave(t,1,x/9)*.5;
        p.shade(x-r-1,by-r,x+r+1,by+r,(q,v)=>{const dx=(q-x)/r,dy=(v-by)/(r*.48),d=Math.hypot(dx,dy),g=Math.atan2(dy,dx);if(d>1)return 0;const w=Math.abs(((g-a+Math.PI*3)%TAU)-Math.PI);if(w<.3&&d>.2)return 0;
          return d>.84?(dy>0?LEAF[0]:LEAF[4]):Math.abs(Math.sin(g*3.5))<.16&&d>.25?LEAF[2]:LEAF[3];});}
      for(const [a,k] of[[-2.9,2],[-.25,2],[-2.3,3],[-.85,3],[-1.57,4]])p.beam(4,-7,4+Math.cos(a)*6,-7+Math.sin(a)*6,2.4,VIOLET[k]);p.circle(4,-8,1.4,GOLD[3]);p.px(4,-9,GOLD[4]);
    }else if(id==="swamp-vines"){
      // a dead bough with creepers hanging off it, leaves in pairs, swaying from the top
      for(const s of[-1,1]){p.beam(s*18,0,s*17,-26,3.4,WOOD[0]);p.line(s*18-1,-1,s*17-1,-25,WOOD[2]);}
      p.polyline([[-19,-26],[-8,-29],[4,-27],[19,-29]],WOOD[0]);p.polyline([[-19,-27],[-8,-30],[4,-28],[19,-30]],WOOD[1]);p.polyline([[-19,-28],[-8,-31],[4,-29],[19,-31]],WOOD[2]);
      for(let i=0;i<8;i++){const x=-15+i*4.3,l=11+13*rand(i,3,o.seed),w=wave(t,1,i/8)*2.4;let q=[x,-27];
        for(let k=1;k<=6;k++){const u=k/6,n=[x+w*u*u,-27+l*u];p.line(...q,...n,C[1]);const s=k%2?1:-1;p.px(n[0]+s,n[1],LEAF[i%2?3:2]);p.px(n[0]+s*2,n[1]-1,LEAF[i%2?4:3]);p.px(n[0]+s,n[1]+1,LEAF[1]);q=n;}}
    }else if(vegetation.test(id)){
      // a clump: tall blades at the back, shorter ones fanning out in front, all leaning with the same gust
      const F=id.includes("flower"),n=F?9:15,tall=id==="tall-grass"?1.2:1;
      for(const front of[false,true])for(let i=0;i<n;i++){
        if((i%2===1)!==front)continue;
        const s=(i/(n-1)-.5)*2,x=s*(front?9:7),h=(front?8:14)*(1-.42*s*s)*tall+rand(i,3,o.seed)*6;
        blade(p,x,h,s*7+(rand(i,4,o.seed)-.5)*4+wave(t,1,i/n*.4)*1.8,C,front);
        if(id==="dried-bush"&&i%3===0)p.px(x+s*5,-h*.7,WOOD[1]);
      }
      if(F)for(const [i,[x,h,P]] of[[-9,13,VIOLET],[-3,21,GOLD],[4,16,RED],[10,19,VIOLET]].entries()){
        const w=wave(t,1,i/5)*1.6,hx=Math.round(x+w),hy=-h;
        p.line(x*.6,-1,hx,hy,LEAF[1]);p.px(x*.8+2,hy*.5,LEAF[3]);p.px(x*.8+1,hy*.5,LEAF[2]);
        for(let k=0;k<5;k++){const a=k*TAU/5-1.57;p.circle(hx+Math.cos(a)*2.3,hy+Math.sin(a)*2,1.5,P[k<3?3:2]);}
        p.px(hx+1,hy-3,P[4]);p.px(hx-1,hy-2,P[4]);p.circle(hx,hy,1,GOLD[P===GOLD?1:4]);
        if(id.startsWith("glow")){p.glow(hx,hy,9,P[3],.4+.14*wave(t,1,i/4));const u=(t+i/4)%1;p.px(hx+wave(u)*3,hy-4-9*u,P[4]);}
      }
      if(id.includes("crystal"))for(const [x,h] of[[-7,12],[3,17],[9,11]])twinkle(p,x,-h,3*Math.max(0,wave(t,1,x/11)),C[3],C[4]);
    }else if(/grave|tomb|fence/.test(id)){
      const wide=id.includes("fence")||id.includes("gate"),I=STEEL;
      if(wide){
        // wrought iron: square bars with spear points between two rails, a post at each end; the gate has stone piers
        const gate=id.includes("gate"),x0=gate?12:18;
        for(let i=-x0;i<=x0;i+=4){const h=gate?17+Math.round(5*Math.sqrt(1-(i/14)**2)):16;p.line(i,-h,i,0,I[0]);p.line(i-1,-h+1,i-1,-1,I[2]);p.px(i,-h-2,I[3]);p.rect(i-1,-h-1,3,1,I[2]);p.px(i,-h,I[4]);}
        for(const y of[-4,-13]){p.line(-x0,y,x0,y,I[0]);p.line(-x0,y-1,x0,y-1,I[3]);}
        if(gate){
          for(const s of[-1,1]){p.rect(s*17-4,-24,8,24,C[0]);p.rect(s*17-3,-23,6,22,C[2]);p.rect(s*17-3,-23,2,22,C[3]);for(const y of[-17,-11,-5])p.line(s*17-3,y,s*17+2,y,C[1]);
            p.rect(s*17-5,-26,10,3,C[0]);p.rect(s*17-4,-26,8,1,C[4]);p.circle(s*17,-28,2.4,C[1]);p.circle(s*17-.4,-28.4,1.6,C[3]);}
          p.line(0,-22,0,0,I[0]);for(const s of[-1,1])p.ring(s*2.5,-8,1.6,1,GOLD[2]);
          p.arc(0,-24,13,1,Math.PI*1.06,Math.PI*1.94,I[1]);p.arc(0,-24,14,1,Math.PI*1.06,Math.PI*1.94,I[3]);
          p.ellipse(0,-35,2.6,2.2,CREAM[3]);p.px(-1,-35,I[0]);p.px(1,-35,I[0]);p.line(-1,-33,1,-33,CREAM[2]);
        }else for(const s of[-1,1]){p.rect(s*18-1,-20,3,20,I[0]);p.line(s*18-1,-19,s*18-1,-1,I[2]);p.circle(s*18,-21,1.7,I[3]);}
      }
      else {
        p.poly([[-10,0],[-10,-15],[-6,-22],[4,-22],[4,-19],[8,-18],[11,-15],[11,0]],C[0]);
        p.poly([[-8,-2],[-8,-15],[-5,-20],[3,-20],[2,-18],[6,-16],[7,-2]],C[3]);
        p.poly([[6,-16],[9,-15],[10,-2],[7,-2]],C[1]);
        p.line(-7,-15,-4,-20,C[4]);p.polyline([[5,-17],[2,-15],[5,-12]],C[1]);p.line(-7,-2,-3,-3,LEAF[1]);
      }
    }else{
      const stone=id==="snow-rock"?fit(["#374c65","#5c7691","#8faebf","#bbd4db","#e5f0eb"],5):C;
      if(id==="volcanic-rock"){
        // black basalt split by a seam that still glows
        const L=fit(terrainPalettes.lava,5),B=fit(["#1f1c2a","#35303f","#4c4555","#6a6070","#92848c"],5),pulse=.32+.1*wave(t);
        boulder(p,-1,-1,25,21,B,o.seed+1);boulder(p,12,1,10,7,B,o.seed+4);boulder(p,-13,1,8,5,B,o.seed+7);
        for(const S of[[[-3,-20],[-1,-16],[-5,-12],[-2,-8],[-4,-3]],[[-5,-12],[-10,-9],[-9,-4]],[[-2,-8],[4,-7],[8,-11]],[[11,-5],[13,-2]]]){p.polyline(S.map(([x,y])=>[x+1,y]),L[1]);p.polyline(S,L[3]);for(const [x,y] of S)p.px(x,y,L[4]);}
        p.glow(-3,-10,13,L[3],pulse);
      }else{
        boulder(p,-1,-1,23,20,stone,o.seed+1);boulder(p,11,1,11,8,stone,o.seed+4);boulder(p,-12,1,8,5,stone,o.seed+7);
        if(id==="snow-rock"){const S=fit(["#7f9fba","#a9c4d3","#d3e4e8","#f0f7f2","#ffffff"],5);cloud(p,[[-8,-16,3.4],[-3,-19,4.2],[3,-18,3.8],[7,-15,2.6]],S,1);cloud(p,[[9,-6,2],[12,-7,2.4],[15,-5,1.6]],S,1);cloud(p,[[-15,0,2],[-11,1,1.6],[17,1,1.7]],S,1);}
        else if(/swamp|tropical/.test(id))for(const [x,y,r] of[[-6,-19,2.6],[-2,-20,3],[2,-19,2.2],[11,-6,2]]){p.ellipse(x,y,r,r*.6,LEAF[1]);p.ellipse(x,y-.6,r-.6,r*.4,LEAF[3]);p.px(x+r-1,y+2,LEAF[2]);}
        else if(id==="crystal-rock"){for(const [x,y,h,l] of[[-5,-17,8,-2],[-1,-19,11,1],[4,-17,7,3]])shard(p,x,y,2.6,h,l,C);}
        else for(const [x,y] of[[-8,-7],[-4,-4],[3,-15]])p.line(x,y,x+4,y-1,stone[2]);
      }
    }
  });
}
