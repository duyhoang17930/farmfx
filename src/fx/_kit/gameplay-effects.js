import { ease, fit, ramp, rand, seg, TAU } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, wave } from "./art.js";
import { chips, puff } from "./farm-feedback.js";
import { toss } from "./creature.js";
import { groundShadow, twinkle } from "./sprite.js";
import { icon } from "./farm-ui.js";
import { chevron, cloud, coinSpin, flameLick, floorRing, drop, heart, hitStar, leaf, nugget, paper, plus, rays, starburst, zap } from "./fx-bits.js";

const variants={
  impact:"resource-hit resource-break tree-shake tree-fall-dust falling-leaf-burst rock-break ore-break crystal-break construction-dust building-demolish",
  crack:"resource-crack",
  appear:"resource-spawn resource-respawn build-complete building-upgrade build-placement crop-growth crop-wither crop-harvest",
  pickup:"item-drop item-bounce item-magnet item-collect rare-item-drop legendary-item-drop coin-drop coin-burst coin-collect experience-drop experience-collect animal-product-drop",
  flash:"level-up skill-unlock achievement-unlock recipe-unlock blueprint-unlock crafting-complete fertilizer-sparkle animal-heart animal-feed heal energy-restore buff-activate buff-expire confetti",
  progress:"crafting-start crafting-progress",
  sparks:"smelting-sparks welding-sparks electric-spark power-pulse",
  heat:"machine-steam machine-smoke machine-overheat",
  preview:"build-preview",
  portal:"teleport-in teleport-out portal-swirl",
  water:"fishing-ripple fishing-bite fishing-catch water-ripple swimming-splash",
  warning:"hunger-warning low-energy-warning floating-text screen-flash",
  trail:"dash-trail speed-trail",
  shadow:"player-shadow", glow:"item-glow",
};
const loops=new Set(["build-preview","crafting-progress","machine-steam","machine-smoke","machine-overheat","portal-swirl","item-glow","player-shadow"]);
const feedback={
 "resource-break":[8,1],"rock-break":[11,1.12],"ore-break":[13,.92],"building-demolish":[15,1.27],
 "resource-spawn":[6,1],"resource-respawn":[9,.86],"build-placement":[5,.75],"build-complete":[8,1.13],"building-upgrade":[12,1.23],
 "crop-growth":[7,.75],"crop-harvest":[12,1.10],"tree-shake":[6,.86],"falling-leaf-burst":[13,1.12],
 "skill-unlock":[12,.95],"recipe-unlock":[7,1.0],"blueprint-unlock":[10,1.1],"buff-expire":[4,.63],
 "achievement-unlock":[13,1.11],"crafting-complete":[9,.98],"animal-feed":[6,.68],
 "welding-sparks":[13,1.1],"electric-spark":[9,.8],"power-pulse":[8,1.2],
 "fishing-ripple":[7,.85],"water-ripple":[10,1],"fishing-bite":[8,.75],"fishing-catch":[12,1.06],
};
function palette(id){
  if(/leaf|crop|grow|fertiliz|heal|wood|tree/.test(id))return /wither/.test(id)?WOOD:LEAF;
  if(/water|fish|swim|steam|energ|crystal|speed/.test(id))return WATER;
  if(/portal|teleport|rare|skill|recipe|blueprint|buff|experience/.test(id))return VIOLET;
  if(/smelt|overheat|hunger|warning|heart/.test(id))return RED;
  if(/ore|break|rock|resource|build/.test(id))return STEEL;
  return GOLD;
}

const R=Math.round, DRY=ramp(["#3b2c2c","#6a4a36","#95693f","#bd9152","#dfc07c"]), SOOT=ramp(["#2c2836","#4a4353","#6d6472","#968c92","#c4bab4"]);
const STEAM=ramp(["#5e8790","#86b0b4","#b4d3cf","#dcebe0","#fbfdf0"]), SINGED=ramp(["#33272f","#54404a","#7c5c5c","#a5817a","#cdac9c"]);
const EARTH=ramp(["#4a3532","#7a5843","#a27a58","#c9a47a","#ecd2a4"]);
// What each announcement holds up, so an unlock says what was unlocked.
const emblem={"skill-unlock":"skill-point","recipe-unlock":"experience-scroll","blueprint-unlock":"treasure-map","crafting-complete":"gear"};
/** Leaves let go at height y0 and rocking down to the ground, each at its own pace. */
function fallingLeaves(p,t,C,o,n,w,y0){
  for(let i=0;i<n;i++){
    const u=seg(t,rand(i,31,o.seed)*.22,.72+rand(i,32,o.seed)*.2);
    if(u<=0)continue;
    const land=-4+rand(i,33,o.seed)*8, x=(rand(i,34,o.seed)-.5)*w*(.7+.5*u)+Math.sin(u*7+i)*3*(1-u);
    if(u>=1&&t>.9-rand(i,35,o.seed)*.08)continue;
    leaf(p,x,y0+rand(i,36,o.seed)*8+(land-y0)*u*u*.95,u>=1?i:i+u*8,C,u>=1&&t>.84);
  }
}
/** Things rising in a loose column and winking out: draw(x, y, k, i) places one, k its life. */
function rising(t,o,n,w,h,draw){
  for(let i=0;i<n;i++){
    const k=seg(t,.04+i/n*.38,.52+i/n*.42);
    if(k<=0||k>=1)continue;
    const x=((i*.618)%1-.5)*w;
    draw(x+Math.sin(k*5+i)*1.6,-3-(6+h*rand(i,22,o.seed))*ease.outQuad(k),k,i);
  }
}
const painters={
  impact(p,t,C,o,{id,count,scale}){
    if(id==="tree-shake"||id==="falling-leaf-burst"){
      fallingLeaves(p,t,C,o,count+4,id==="tree-shake"?34:46,-34);
      return;
    }
    if(id==="tree-fall-dust"){
      const list=[];
      for(let i=0;i<13;i++){const u=seg(t,i*.012,.8+rand(i,2,o.seed)*.14),x=(i/12-.5)*58;
        list.push([x*(1+.14*ease.outCubic(u)),-1-7*u*(0.4+rand(i,3,o.seed)),(3+rand(i,4,o.seed)*3.6)*Math.min(1,u*8)*(1-u*u)]);}
      cloud(p,list,EARTH,.9);chips(p,t,WOOD,o,7,"wood");fallingLeaves(p,t,C,o,7,50,-20);
      return;
    }
    const build=/construction|demolish/.test(id), ore=id==="ore-break", crystal=id==="crystal-break";
    if(/break|demolish|dust/.test(id)){
      const list=[],n=R(8*scale);
      for(let i=0;i<n;i++){const u=seg(t,rand(i,1,o.seed)*.06,.74+rand(i,2,o.seed)*.2),a=i*TAU/n,d=ease.outCubic(u)*(9+rand(i,4,o.seed)*13)*scale;
        list.push([Math.cos(a)*d,-3+Math.sin(a)*d*.34-9*u*u*rand(i,5,o.seed),(3.2+rand(i,6,o.seed)*2.6)*scale*Math.min(1,u*9)*(1-u*u)]);}
      cloud(p,list,build?EARTH:crystal?C:SOOT,crystal?.62:.9);
    }
    if(build)chips(p,t,WOOD,o,id==="construction-dust"?4:9,"wood");
    if(id!=="construction-dust")chips(p,t,C,o,count,"stone");
    if(ore)for(let i=0;i<5;i++){const g=toss(0,-6,(i-2)*17,-62-9*(i%3),t,250,-2+i%3*2);if(t<.88)nugget(p,g.x,g.y,1.4,GOLD);}
    if(crystal)starburst(p,0,-8,t,C,o.seed,6,21);
    if(id!=="construction-dust")hitStar(p,0,-6,id==="resource-hit"?13:16*scale,t/.2,id==="resource-hit"?CREAM:C[4]===STEEL[4]?CREAM:C);
  },
  crack(p,t,C,o){
    // three cracks race out from the blow, each a dark split with a lit lip, then close up from the ends
    const grow=ease.outCubic(seg(t,0,.22)),heal=seg(t,.68,.98);
    for(const line of[[[0,-5],[-6,-8],[-9,-5],[-15,-7],[-19,-3]],[[0,-5],[4,-10],[10,-9],[13,-14],[19,-13]],[[0,-5],[3,0],[9,1],[12,5],[18,5]],[[0,-5],[-3,-1],[-8,2],[-10,6]]]){
      const n=line.length-1;
      for(let i=0;i<n;i++){
        const a=seg(grow*n,i,i+1),b=1-seg(heal*n,n-1-i,n-i),e=Math.min(a,b);
        if(e<=0)continue;
        const [x0,y0]=line[i],[x1,y1]=line[i+1],x=x0+(x1-x0)*e,y=y0+(y1-y0)*e;
        p.line(x0,y0+1,x,y+1,C[4]);p.line(x0,y0,x,y,C[0]);if(i===0)p.line(x0+1,y0,x+1,y,C[0]);
      }
    }
    chips(p,t,C,o,5,"stone");hitStar(p,0,-5,11,t/.16,CREAM);
  },
  appear(p,t,C,o,{id,count,scale}){
    if(id==="crop-wither"){
      fallingLeaves(p,t,DRY,o,count+3,26,-17);
      const list=[];for(let i=0;i<5;i++){const u=seg(t,.06*i,.66+.06*i);list.push([(i-2)*5+wave(u,1,i/5),-3-15*u,(2.2+i%2)*Math.sin(Math.PI*u)]);}
      cloud(p,list,SOOT,.6);
      return;
    }
    const crop=id.startsWith("crop"),build=/^build/.test(id),k=seg(t,0,.62);
    floorRing(p,0,-1,5+21*scale*ease.outCubic(k),C,1-k);
    if(id!=="crop-growth")floorRing(p,0,-1,3+17*scale*ease.outCubic(seg(t,.12,.74)),C,1-seg(t,.12,.74));
    if(build){
      // it drops into place: dust squeezed out all round the footing
      const list=[],n=R(10*scale);
      for(let i=0;i<n;i++){const u=seg(t,.02,.6+rand(i,2,o.seed)*.2),a=i*TAU/n+.2,d=(11+13*ease.outCubic(u))*scale;
        list.push([Math.cos(a)*d,-1+Math.sin(a)*d*.42-3*u,(2.4+rand(i,5,o.seed)*2)*Math.min(1,u*8)*(1-u*u)]);}
      cloud(p,list,EARTH,.9);
    }
    if(id==="building-upgrade")for(let i=0;i<3;i++){const u=seg(t,.1+i*.13,.6+i*.13);if(u>0&&u<1)chevron(p,0,-6-30*ease.outQuad(u),R(5*Math.sin(Math.PI*Math.min(1,u+.25))),GOLD);}
    if(id==="crop-harvest"){
      for(let i=0;i<count;i++){const s=i%2?1:-1,g=toss(0,-7,s*(9+26*rand(i,3,o.seed)),-52-34*rand(i,4,o.seed),t,190,-1+rand(i,5,o.seed)*6);if(t<.8+rand(i,6,o.seed)*.12)leaf(p,g.x,g.y,i+(g.landed?0:t*14),C);}
      starburst(p,0,-14,t,GOLD,o.seed,9,20);hitStar(p,0,-9,15,t/.2,GOLD);
    }else if(crop)rising(t,o,9,26,20,(x,y,u,i)=>i%3?leaf(p,x,y,i+u*4,C,u>.8):plus(p,x,y,C,true));
    else{
      rising(t,o,build?6:9,30*scale,24,(x,y,u,i)=>twinkle(p,R(x),R(y),(i%3?2.3:4)*Math.sin(Math.PI*u),C[2],C[4]));
      if(!build)for(let i=0;i<9;i++){const a=i*TAU/9,r=17*scale,h=11*Math.sin(Math.PI*seg(t,.02,.55))*(.6+.4*rand(i,8,o.seed)),x=Math.cos(a)*r,y=-1+Math.sin(a)*r*.42;if(h>1){p.line(x,y,x,y-h,C[3]);p.px(x,y-h,C[4]);}}
    }
  },
  pickup(p,t,C,o,{id}){
    const coin=id.includes("coin"),xp=id.includes("experience"),rare=id.startsWith("rare"),legend=id.startsWith("legendary");
    const up=id.includes("collect"),magnet=id.includes("magnet"),hold=coin?"coin":xp?"experience-orb":id.includes("animal")?"egg":rare?"ruby":legend?"gold-bar":"wood";
    const end=seg(t,.84,.98);
    if(end>=1)return;
    if(up||magnet){
      // it leaps off the ground and streaks away, leaving a trail of itself, and bursts where it's taken
      const go=ease.inQuad(seg(t,.06,.6)),at=(u)=>magnet?[-24+26*u,-5-Math.sin(u*Math.PI)*16-13*u]:[Math.sin(u*3)*2,-5-27*u];
      const [x,y]=at(go);
      if(t<.62){
        groundShadow(p,x,0,5*(1-go*.6),1.6);
        for(let i=1;i<7;i++){const u=go-i*.07;if(u>0){const [a,b]=at(u);i<4?p.circle(a,b,2.2-i*.45,C[3]):p.px(a,b,C[4]);}}
        coin?coinSpin(p,x,y,t*18,4.4,GOLD):icon(p,hold,R(x),R(y),t);
      }else{const [ex,ey]=at(1);hitStar(p,ex,ey,11,seg(t,.6,.82),C);starburst(p,ex,ey,seg(t,.6,.97),C,o.seed,7,14);}
      return;
    }
    if(id==="coin-burst"){
      for(let i=0;i<9;i++){const g=toss(0,-6,(i-4)*8.5,-70-20*rand(i,3,o.seed),t,250,-2+(i*5)%8);if(t<.76+rand(i,5,o.seed)*.16){groundShadow(p,g.x,g.landed?g.y+3:2,3,1);coinSpin(p,g.x,g.y,g.landed?.35:i+t*22,3.4,C);}}
      hitStar(p,0,-7,15,t/.2,C);starburst(p,0,-12,t,C,o.seed,6,22);
      return;
    }
    // tossed up, bounces twice on the ground with a kick of dust, lies there shining
    const b=id.includes("bounce")?1.25:1,h1=seg(t,0,.36),h2=seg(t,.36,.58),h3=seg(t,.58,.7),lift=b*(22*4*h1*(1-h1)+9*4*h2*(1-h2)+3*4*h3*(1-h3)),x=-9*(1-seg(t,0,.7));
    const y=-5-lift;
    if(rare||legend){
      const k=ease.outCubic(seg(t,.3,.55))*(1-seg(t,.78,.96));
      if(k>0.05){
        // a shaft of light stands over a find, wider and hotter for a legend
        const w=(legend?6:3.5)*k;
        p.shade(-w-1,-45,w+1,-3,(sx,sy)=>{const e=Math.abs(sx)/w,v=(sy+46)/42;if(e<1)p.blend(Math.floor(sx),Math.floor(sy),e<.4?C[4]:C[3],(e<.4?.67:.34)*v);return 0;});
        if(legend)rays(p,0,-7,19,t*1.4,C,k,10);
        floorRing(p,0,0,(legend?15:11)*k+3*wave(t,3),C,k);
      }
    }
    groundShadow(p,x,0,6-lift*.1,2);
    for(const [t0,q] of[[.36,1],[.58,.6]]){const u=seg(t,t0,t0+.22);if(u>0&&u<1)cloud(p,[-1,1].flatMap(s=>[[x+s*(3+8*ease.outCubic(u)),-1,2.6*q*(1-u)],[x+s*(2+5*ease.outCubic(u)),-2.5*u-1,2*q*(1-u)]]),EARTH,.9);}
    if(end<.6)coin?coinSpin(p,x,y,h2<1?t*20:.3,4.4,GOLD):icon(p,hold,R(x),R(y),t);
    starburst(p,0,-8,seg(t,.5,1),C,o.seed,legend?12:rare?8:4,legend?21:13);
  },
  flash(p,t,C,o,{id,count}){
    if(id==="confetti"){
      for(const s of[-1,1])hitStar(p,s*27,0,8,t/.16,GOLD);
      for(let i=0;i<38;i++){
        const s=i%2?1:-1,g=toss(s*27,0,-s*(4+118*rand(i,3,o.seed)),-44-66*rand(i,4,o.seed),Math.min(t,.34),130,99);
        // shot up from both corners, then it flutters down slowly
        const f=Math.max(0,t-.34),x=g.x+Math.sin(f*11+i)*3-s*f*7,y=g.y+f*(26+20*rand(i,5,o.seed));
        if(y<6+rand(i,7,o.seed)*8&&t<.82+rand(i,6,o.seed)*.15)paper(p,x,y,i,i+t*13);
      }
      return;
    }
    if(id==="fertilizer-sparkle"){
      for(let i=0;i<12;i++){const g=toss(-16,-20,18+28*rand(i,3,o.seed)-6,-12-14*rand(i,4,o.seed),Math.max(0,t-i*.018),190,-4+rand(i,5,o.seed)*8);if(t>i*.018&&t<.7)nugget(p,g.x,g.y,.9+i%2*.4,i%3?DRY:CREAM);}
      rising(seg(t,.3,1),o,9,30,17,(x,y,u,i)=>i%2?plus(p,x,y,C,true):twinkle(p,R(x),R(y),3*Math.sin(Math.PI*u),C[2],C[4]));
      return;
    }
    if(id==="animal-feed"){
      for(let i=0;i<16;i++){const s=i*.012,g=toss(-14,-16,8+30*rand(i,3,o.seed),-20-18*rand(i,4,o.seed),Math.max(0,t-s),200,-4+rand(i,5,o.seed)*8);if(t>s&&t<.8+rand(i,6,o.seed)*.14){p.px(g.x,g.y,C[4]);p.px(g.x+1,g.y,C[3]);p.px(g.x,g.y+1,C[1]);}}
      return;
    }
    if(id==="animal-heart"||id==="heal"){
      const u=seg(t,0,.2),y=-13-8*ease.outCubic(t);
      if(id==="heal"){const k=seg(t,0,.7);floorRing(p,0,-1,5+16*ease.outCubic(k),C,1-k);}
      rising(t,o,id==="heal"?8:6,32,20,(x,yy,k,i)=>id==="heal"?plus(p,x,yy,C,i%3>0||k>.75):k<.85&&heart(p,x*1.1,yy,C,true));
      // the big one pops past its size and settles, then goes in a sparkle
      if(t<.78){if(u<.35)id==="heal"?plus(p,0,y,C,true):heart(p,0,y,C,true);else{id==="heal"?plus(p,0,y,C):heart(p,0,y+(u<1?-1:0),C);}}
      else starburst(p,0,y,seg(t,.76,1),C,o.seed,5,9);
      return;
    }
    if(/^buff|^energy|^level/.test(id)){
      const down=id==="buff-expire",level=id==="level-up",k=seg(t,0,.6);
      if(!down){floorRing(p,0,-1,6+19*ease.outCubic(k),C,1-k);
        // a skirt of light standing round the feet
        const h=20*Math.sin(Math.PI*seg(t,.02,.72));
        for(let i=0;i<18;i++){const a=i*TAU/18+t*2,x=Math.cos(a)*13,y=-1+Math.sin(a)*5,hh=h*(.45+.55*rand(i,9,o.seed));if(hh>1.5){p.line(x,y,x,y-hh*.5,C[2]);p.line(x,y-hh*.5,x,y-hh,C[3]);p.px(x,y-hh,C[4]);}}}
      for(let i=0;i<(level?4:3);i++){const u=seg(t,.08+i*.11,.55+i*.13);if(u<=0||u>=1)continue;
        const w=R(4*Math.min(1,Math.sin(Math.PI*u)*1.7)),y=down?-30+24*ease.inQuad(u):-6-29*ease.outQuad(u);if(w>0)chevron(p,(i%2?1:-1)*(level?0:7)*(i<2||!level?1:0),y,w,down?SOOT:C,down?1:-1);}
      if(id==="energy-restore"){const pop=t<.1?0:t<.8?1:0;if(pop){const y=-16-5*ease.outCubic(t);const B=[[2,-9],[-5,1],[-1,1],[-3,9],[5,-2],[1,-2]].map(([x,b])=>[x,b+y]);p.poly(B,GOLD[3]);p.polyline([...B,B[0]],GOLD[0]);p.line(1,y-7,-3,y,GOLD[4]);p.glow(0,y,11,GOLD[3],.3);}}
      if(!down)rising(t,o,count,34,27,(x,y,u,i)=>twinkle(p,R(x),R(y),(i%3?2.3:4.2)*Math.sin(Math.PI*u),C[2],C[4]));
      if(level)hitStar(p,0,-14,19,t/.22,C,12);
      return;
    }
    // unlocks: the thing itself pops up on turning rays, and throws stars
    const pop=ease.outBack?ease.outBack(seg(t,0,.26)):ease.outCubic(seg(t,0,.26)),out=seg(t,.78,.96),y=-15-6*pop+Math.sin(t*9);
    const k=Math.max(0,Math.min(1,pop)*(1-out));
    rays(p,0,y,21,t*1.3,C,k,id==="achievement-unlock"?12:8);
    if(k>.3){p.circle(0,y,9.4*k,C[1]);p.circle(0,y,8.4*k,C[2]);p.circle(-1,y-1,6.4*k,C[3]);p.arc(0,y,7.4*k,1,3.4,4.9,C[4]);}
    if(k>.6&&emblem[id])icon(p,emblem[id],0,R(y),t);
    else if(k>.6){
      // a trophy cup
      const q=R(y);for(const s of[-1,1])p.arc(s*4,q-3,2.4,1,0,TAU,C[0]);
      p.poly([[-4.5,q-6],[4.5,q-6],[3.5,q],[1,q+2.5],[-1,q+2.5],[-3.5,q]],CREAM[4]);p.polyline([[-4,q-6],[4,q-6],[3,q],[1,q+2],[-1,q+2],[-3,q],[-4,q-6]],C[0]);
      p.line(2,q-5,2,q,CREAM[2]);p.line(0,q+2,0,q+4,C[0]);p.rect(-3,q+4,7,2,C[0]);p.line(-2,q+4,2,q+4,CREAM[3]);
    }
    starburst(p,0,y,t,C,o.seed,count,26);
    if(id==="achievement-unlock")for(let i=0;i<12;i++){const g=toss(0,-20,(i-5.5)*7,-34-14*rand(i,4,o.seed),t,110,99);if(t>.08&&t<.9&&g.y<8)paper(p,g.x,g.y,i,i+t*12);}
  },
  progress(p,t,C,o,{fade,loop}){
    const val=Math.max(0,Math.min(1,o.value<0?(loop?.5-.5*wave(t,1,.25):t):o.value)),w=R(val*42);
    // a wooden trough with brass ends, the fill lit along its top, a mallet working at its head
    p.rect(-24,-18,48,10,C[0],fade);p.rect(-23,-17,46,8,WOOD[2],fade);p.line(-23,-17,22,-17,WOOD[4],fade);p.line(-23,-10,22,-10,WOOD[1],fade);
    p.rect(-22,-16,44,6,WOOD[0],fade);
    if(w>0){p.rect(-21,-15,w,4,C[3],fade);p.line(-21,-15,-22+w,-15,C[4],fade);p.line(-21,-12,-22+w,-12,C[2],fade);
      for(let x=(R(t*(loop?24:12))%6)-21;x<-22+w;x+=6)if(x>=-21)p.line(x,-13,x+1,-14,C[4],fade);}
    for(const x of[-24,22]){p.rect(x,-18,2,10,GOLD[2],fade);p.px(x,-18,GOLD[4]);}
    if(fade>.6){const hx=-21+w,sw=Math.abs(wave(t,loop?4:3)),a=-1.9+sw*1.2,bx=hx+7,by=-20,tx=bx+Math.cos(a)*10,ty=by+Math.sin(a)*10;
      p.line(bx,by,tx,ty,WOOD[3]);p.beam(tx-3,ty-1,tx+2,ty+1,3.4,STEEL[1]);p.line(tx-3,ty-2,tx+1,ty-1,STEEL[4]);
      if(sw<.18)for(let i=0;i<4;i++)p.line(hx+(i-1.5)*3,-20,hx+(i-1.5)*5,-24,GOLD[4]);}
  },
  sparks(p,t,C,o,{id,count,scale}){
    const beat=Math.floor(t*14);
    if(id==="electric-spark"||id==="power-pulse"){
      const live=1-seg(t,.55,.85);
      if(id==="power-pulse")for(const d of[0,.16,.32]){const k=seg(t,d,d+.56);if(k>0&&k<1)floorRing(p,0,-1,4+28*ease.outCubic(k),C,1-k);}
      for(let i=0;i<5;i++){if(rand(i,beat,o.seed)>live*.85)continue;const a=rand(i,beat,5)*TAU,d=(11+13*rand(i,beat,6))*scale;zap(p,0,-12,Math.cos(a)*d,-12+Math.sin(a)*d*.75,C,beat*7+i,3.6);}
      if(live>.05){const r=(2+1.1*(beat%2))*live;p.circle(0,-12,r+1,C[3]);p.circle(0,-12,r,C[4]);p.glow(0,-12,17,C[3],.5*live);}
      starburst(p,0,-12,t,C,o.seed,count,24);
      return;
    }
    // a white-hot point throwing arcs of sparks that streak, bounce and cool from cream through gold to red
    const hot=1-seg(t,.4,.62);
    for(let i=0;i<count*3;i++){
      const s=rand(i,1,o.seed)*.42,u=t-s,life=.26+rand(i,2,o.seed)*.3;
      if(u<=0||u>=life)continue;
      const a=-Math.PI*(.1+.8*rand(i,3,o.seed)),v=(46+52*rand(i,4,o.seed))*scale,vx=Math.cos(a)*v,vy=Math.sin(a)*v,fl=-3+rand(i,5,o.seed)*7;
      const g=toss(0,-6,vx,vy,u,280,fl),q=toss(0,-6,vx,vy,Math.max(0,u-.035),280,fl),k=u/life,c=k<.35?CREAM[4]:k<.6?GOLD[4]:k<.8?GOLD[3]:RED[2];
      if(g.y>-44){if(!g.landed)p.line(q.x,q.y,g.x,g.y,k<.5?GOLD[3]:RED[2]);p.px(g.x,g.y,c);}
    }
    if(hot>0){const r=(id==="welding-sparks"?3.6:2.6)*hot+(beat%2)*.8;for(let i=0;i<4;i++){const a=i*TAU/4+beat*.8;p.line(0,-6,Math.cos(a)*r*2.6,-6+Math.sin(a)*r*2.2,GOLD[4]);}p.circle(0,-6,r+.8,GOLD[4]);p.circle(0,-6,r,CREAM[4]);p.glow(0,-6,20,C[3],.55*hot);}
    if(id==="smelting-sparks")rising(t,o,8,16,30,(x,y,u)=>p.px(x,y,u<.5?GOLD[4]:u<.75?GOLD[2]:RED[2]));
  },
  heat(p,t,C,o,{id}){
    // a column of puffs, each born small and tight, swelling as it leans downwind, thinning to nothing at the top
    const hot=id==="machine-overheat",steam=id==="machine-steam",list=[],S=steam?STEAM:hot?SINGED:SOOT;
    for(let i=0;i<8;i++){const u=(t+i/8)%1;
      list.push([(rand(i,6,o.seed)-.5)*(3+u*7)+u*u*9,-5-u*32,(1.6+4.6*Math.sqrt(u))*(1-Math.max(0,u-.62)/.38)]);}
    if(hot){const f=wave(t,4);p.glow(0,-4,17,RED[3],.4+.12*f);for(const [x,s,k] of[[-5,7,1],[0,11,0],[5,8,2]])flameLick(p,x,-1,s+1.4*wave(t,3,k/3),2*wave(t,2,k/3),fit(C,5));}
    cloud(p,list,S,steam?.67:.84);
    if(hot)for(let i=0;i<5;i++){const u=(t*2+i/5)%1;p.px((rand(i,3,o.seed)-.5)*18+3*wave(u),-5-u*30,u<.5?GOLD[4]:RED[3]);}
  },
  preview(p,t,C){
    // the plan of a building: its footprint in blue on the ground, the ghost of its walls and roof breathing above
    const a=.5+.17*wave(t),bl=(x0,y0,x1,y1,c,k)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)p.blend(x,y,c,k);};
    bl(-23,-7,22,3,C[2],.34);
    for(const [x,y,sx,sy] of[[-24,-8,1,1],[23,-8,-1,1],[-24,4,1,-1],[23,4,-1,-1]]){p.line(x,y,x+sx*5,y,C[4]);p.line(x,y,x,y+sy*3,C[4]);}
    bl(-17,-18,16,-1,C[2],a);
    for(let y=-34;y<=-19;y++){const w=12+R((y+34)*.6);bl(-w,y,w-1,y,(y+34)%4===3?C[2]:C[3],a);}
    p.polyline([[-12,-34],[11,-34],[21,-19],[-22,-19],[-12,-34]],C[4]);
    p.polyline([[-18,-18],[-18,-1],[17,-1],[17,-18]],C[4]);
    p.polyline([[-4,-1],[-4,-11],[3,-11],[3,-1]],C[4]);
    for(const x of[-13,8]){p.rect(x,-13,5,5,C[1]);p.polyline([[x,-13],[x+5,-13],[x+5,-8],[x,-8],[x,-13]],C[4]);}
    // a scan line runs up it
    const y=-1-R(((t*1.0)%1)*33),w=y>-19?17:12+(y+34)*.6;p.line(-w,y,w-1,y,CREAM[4]);
  },
  portal(p,t,C,o,{id,loop}){
    const open=loop?1:id==="teleport-in"?ease.outCubic(seg(t,0,.3))*(1-seg(t,.7,.96)):Math.min(1,seg(t,0,.16)*2)*(1-ease.inQuad(seg(t,.4,.9)));
    if(loop){
      // a whirlpool standing on its edge: a dark mouth, three arms of light winding into it
      const rx=14,ry=17,y=-18;
      groundShadow(p,0,0,11,3);
      p.ellipse(0,y,rx+1.4,ry+1.4,C[1]);
      p.shade(-rx-1,y-ry-1,rx+1,y+ry+1,(x,yy)=>{const dx=x/rx,dy=(yy-y)/ry,d=Math.hypot(dx,dy);if(d>1)return 0;
        const s=Math.sin(Math.atan2(dy,dx)*3+d*8-t*TAU*2);return d>.93?C[4]:d<.16?C[4]:s>.62?C[4]:s>.1?C[3]:s>-.5?C[2]:C[d<.6?0:1];});
      p.glow(0,y,23,C[3],.3);
      for(let i=0;i<7;i++){const u=(t+i/7)%1,a=i*2.4+u*4,r=1.55-u*.55;twinkle(p,R(Math.cos(a)*rx*r),R(y+Math.sin(a)*ry*r),3*Math.sin(Math.PI*u),C[2],C[4]);}
      return;
    }
    // a shaft of light through a ring on the ground; motes run down it on arrival and up it on leaving
    const inn=id==="teleport-in",w=11*open;
    floorRing(p,0,-1,5+17*(inn?ease.outCubic(seg(t,.12,.7)):1-seg(t,0,.8)),C,inn?1-seg(t,.12,.7):open);
    if(w>1){
      p.shade(-w-1,-46,w+1,3,(x,y)=>{const e=Math.abs(x)/w,b=2.6*Math.sqrt(Math.max(0,1-e*e));if(e<1&&y<b)p.blend(Math.floor(x),Math.floor(y),e>.84?C[4]:e>.5?C[3]:C[4],(e>.84?.84:e>.5?.34:.5)*(y<-36?.6:1));return 0;});
      p.ellipse(0,-.5,w,w*.34,C[4]);p.glow(0,-14,22,C[3],.42*open);
      for(let i=0;i<12;i++){const u=(t*2.2+i/12)%1,x=(rand(i,4,o.seed)-.5)*w*1.8,y=inn?-40+37*u:-3-37*u,s=inn?-1:1;p.line(x,y,x,y+s*5,C[3]);p.px(x,y,CREAM[4]);}
    }
    starburst(p,0,-10,seg(t,inn?.24:.5,1),C,o.seed,11,24);
    hitStar(p,0,-10,18,inn?seg(t,.2,.42):seg(t,.66,.9),C,12);
  },
  glow(p,t,C,o){
    rays(p,0,-9,15+1.5*wave(t),t*TAU/8,C,1,8);
    floorRing(p,0,-1,11+wave(t,2),C,.5);p.glow(0,-3,12,C[3],.35);
    for(let i=0;i<5;i++){const u=(t+i/5)%1;twinkle(p,R((rand(i,4,o.seed)-.5)*26),R(-2-22*u),3.4*Math.sin(Math.PI*u),C[2],C[4]);}
  },
  water(p,t,C,o,{id,count,scale}){
    const catchIt=id==="fishing-catch",splash=/catch|bite|swimming/.test(id);
    for(const d of splash?[0,.14,.28]:[0,.2,.4]){const k=seg(t,d,d+.58);if(k>0&&k<1)floorRing(p,0,0,3+22*scale*ease.outCubic(k),C,1-k,.36);}
    if(!splash)return;
    // a crown of water thrown up: the wall of it first, then the drops it breaks into, each with its own ripple
    const h=Math.sin(Math.PI*seg(t,0,.34))*(catchIt?14:id==="fishing-bite"?7:9);
    if(h>1)for(let i=-3;i<=3;i++){const x=i*2.7*scale,hh=h*(1-Math.abs(i)*.16)*(i%2?.72:1),tx=x*1.5;p.poly([[x-1.8,1],[x+1.8,1],[tx,-hh]],i<0?C[3]:C[2]);p.line(x-1,0,tx,-hh,C[4]);}
    for(let i=0;i<count;i++){const a=i*TAU/count,g=toss(0,-3,Math.cos(a)*(16+20*rand(i,3,o.seed))*scale,-44-(catchIt?38:20)*rand(i,4,o.seed),Math.max(0,t-.05),240,Math.sin(a)*6);
      if(t>.05&&!g.landed)drop(p,g.x,g.y,i%3?1.1:1.8,C);else if(g.landed){const k=(t-.05-g.at)/.2;if(k<1)floorRing(p,g.x,g.y,1+3*k,C,.5*(1-k)+.4,.4);}}
    if(id==="fishing-bite"){const y=-1+4*Math.abs(wave(t,2))*(1-seg(t,.5,.8));if(t<.86){p.circle(0,y-2,2.6,RED[1]);p.circle(-.3,y-2.4,1.7,RED[3]);p.line(-2,y-1,1,y-1,CREAM[4]);p.line(0,y-7,0,y-5,CREAM[3]);}}
    if(catchIt&&t<.84){const u=seg(t,.04,.7),y=-4-28*4*u*(1-u)*.9,x=-3+6*u;if(u<1)icon(p,"raw-fish",R(x),R(y),t);starburst(p,0,-22,seg(t,.2,1),CREAM,o.seed,5,15);}
  },
  warning(p,t,C,o,{id,fade}){
    if(id==="screen-flash"){p.rect(-160,-90,320,180,C[4],Math.sin(Math.PI*t)*.65);return;}
    if(id==="floating-text"){
      const y=-12-16*ease.outCubic(t)-(t<.12?2:0);
      p.text(o.text,0,y,C[4],{align:"center",font:"big",outline:C[0],a:fade});
      return;
    }
    // a sign on a plate that jumps up, rattles and drops away; what's short is drawn on it
    const k=ease.outCubic(seg(t,0,.16))*(1-ease.inQuad(seg(t,.84,.99))),x=t>.16&&t<.5?R(1.6*Math.sin(t*70)):0,y=-R(2+8*k);
    if(k<.35)return;
    const T=[[x-13,y+1],[x-14,y-2],[x-2,y-24],[x+2,y-24],[x+14,y-2],[x+13,y+1]];
    groundShadow(p,0,1,9*k,2.4);
    p.poly(T,C[1]);p.poly([[x-11,y-1],[x,y-21],[x+11,y-1]],C[3]);p.poly([[x-11,y-1],[x,y-21],[x-1,y-1]],C[4],1);p.poly([[x-9,y-2],[x,y-18],[x+9,y-2]],C[3]);
    p.polyline([...T,T[0]],C[0]);
    if(id==="hunger-warning"){
      p.ellipse(x,y-8,6.4,5.6,C[1]);icon(p,"cooked-meat",x,R(y-8),t);
    }else{const B=[[2,-16],[-4,-8],[-1,-8],[-2,-2],[4,-10],[1,-10]].map(([a,b])=>[x+a,y+b]);p.poly(B,GOLD[3]);p.polyline([...B,B[0]],GOLD[0]);p.line(x+1,y-14,x-2,y-9,GOLD[4]);}
    for(const s of[-1,1])if(t>.14&&t<.5){p.line(x+s*17,y-15,x+s*20,y-17,C[4]);p.line(x+s*18,y-9,x+s*22,y-9,C[4]);}
  },
  trail(p,t,C,o,{id}){
    // streaks torn off a runner: long tapered lines, the nearest ones brightest, and a kick of dust at the start
    const fast=id==="speed-trail",go=ease.outCubic(seg(t,0,.4)),gone=ease.inQuad(seg(t,.3,.92));
    if(!fast)cloud(p,Array.from({length:7},(_,i)=>{const u=seg(t,i*.02,.7+i*.03);return[-28+i*4-9*u,-2-6*u*rand(i,5,o.seed),(3.6-i*.25)*Math.min(1,u*8)*(1-u*u)];}),EARTH,.9);
    for(let i=0;i<8;i++){
      const y=-26+i*3.4,l=.55+.45*rand(i,3,o.seed),x1=-32+64*go*l+(rand(i,4,o.seed)-.5)*8,x0=-34+(x1+34)*gone;
      if(x1-x0<2)continue;
      p.line(x0,y,x0+(x1-x0)*.45,y,C[2]);p.line(x0+(x1-x0)*.45,y,x1,y,C[3]);p.line(x1-(x1-x0)*.25,y,x1,y,C[4]);
      if(i%3===1)p.line(x0+(x1-x0)*.5,y+1,x1-1,y+1,C[3]);
    }
    if(fast)starburst(p,0,-14,t,C,o.seed,5,26);
  },
  shadow(p){p.blend(0,-2,WOOD[0],.36);groundShadow(p,0,0,8,3);},
};
export function gameplayEffect(id){
  const kind=Object.keys(variants).find(k=>variants[k].split(" ").includes(id));
  const loop=loops.has(id), duration=loop?2:1.15;
  const wide=id==="screen-flash"?[320,180]:[80,64];
  const origin=id==="screen-flash"?[160,90]:[40,46];
  const fx=asset({name:id.replaceAll("-"," "),desc:`A pixel-art ${id.replaceAll("-"," ")} effect with configurable color and seed.`,
    tags:["gameplay",kind],size:wide,origin,palette:palette(id),bg:id==="screen-flash"?"dark":"field",duration,fps:20,loop,
    options:{...(kind==="progress"?{value:-1}:{}),...(id==="floating-text"?{text:"READY"}:{})}},(p,t,C,o)=>{
    if(!loop&&t>=1)return;
    const [count,scale]=feedback[id]??[8,1];
    painters[kind](p,t,C,o,{id,count,scale,loop,fade:loop?1:1-seg(t,.64,.97)});
  });
  return {...fx,meta:{...fx.meta,...(loop?{}:{events:{completion:duration}})}};
}
