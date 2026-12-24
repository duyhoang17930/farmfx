// The bosses, each drawn for its own silhouette at one pixel per pixel. Origin: the ground between the feet; about 94
// px wide and 82 px high to work in. s holds the pose: phase, side (-1 left, 0 toward or away, 1 right), back, wind
// (a slow breath, -1..1), step (px of stride) and beat (0..1 through a blow).
import { hex, ramp, rand, TAU } from "../../core/index.js";
import { CREAM } from "./art.js";
import { ball, gem, glint, shape, slab, toEdge, tube, WHITE } from "./forge.js";
import { metals } from "./metals.js";

const R=(...c)=>ramp(c);
const GOLD=ramp(metals.golden),STEEL=ramp(metals.steel);
// what glows on a boss is stronger than the same stuff in a tool
const FIRE=R("#5a1c30","#a83238","#e8603c","#ffa64a","#fff0a0"),ICE=R("#243566","#3a78ac","#62bcd8","#a8eef0","#f8ffff"),ARC=R("#33204e","#643a86","#9d5fc0","#d596e8","#ffe0ff");
const BONE=R("#4a3a4a","#937f7c","#cbb99c","#efe2bd","#fffbe6"),BARK=R("#3a2430","#6a4238","#966244","#c08a56","#e8bc7c");
const MOSS=R("#1f3c3a","#33643f","#569246","#8dbd4e","#d2e678"),CAPE=R("#3e1634","#7a2242","#b83a48","#e0604c","#ff9c6c");
const HIDE=R("#33202e","#5c3a3c","#86584a","#b0805c","#dcb282"),INK=hex("#1c1424");
/** Each boss's own colours, used unless the caller passes a palette. */
export const NATURAL={
  "stone-titan":R("#2e3148","#565e78","#838ea0","#b2bcbc","#e6e8d4"),"lava-titan":R("#241a2c","#40303f","#614a54","#8a6c6c","#c09a88"),
  "ice-giant":R("#23356a","#3c70ac","#62aed6","#a2e2f0","#f4ffff"),"crystal-golem":R("#2c2a68","#5450a8","#8480d8","#b8bcf8","#f2f2ff"),
  "fire-dragon":R("#4a1430","#8e2438","#cc4038","#f07444","#ffbe70"),"frost-dragon":R("#1e2c60","#30589a","#4a94c8","#88d4e4","#e2fcf6"),
  "ancient-demon":R("#3c1034","#74203e","#b03040","#dc5a48","#ff9c6c"),"ancient-tree-guardian":BARK,"dark-wizard":R("#22183e","#3e2c68","#5e4694","#8a6cc4","#c8a8f0"),
  "desert-pharaoh":GOLD,"skeleton-king":BONE,"goblin-king":R("#203c34","#3c6c3c","#66a044","#9cca54","#dcf088"),
  "giant-spider":R("#241a36","#443054","#6a4a74","#966c94","#d0a0bc"),"sand-worm-queen":R("#532a34","#94503c","#cc8448","#eebc68","#fff0ae"),
  "slime-king":R("#6e2e34","#c4682c","#f0a034","#ffd256","#fff8b8"),
};

/** A boulder with flat faces. */
export function rock(p,x,y,rx,ry,C,seed,{n=9,tone=0,mark}={}){
  const pts=[];for(let i=0;i<n;i++){const a=(i+.35*(rand(i,seed,3)-.5))/n*TAU,r=.9+.16*(rand(i,seed,5)-.5);pts.push([x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r]);}
  shape(p,pts,(px,py)=>{
    const nx=(px-x)/rx,ny=(py-y)/ry,k=Math.floor((Math.atan2(ny,nx)/TAU+1)*n)%n,a=(k+.5)/n*TAU;
    const m=mark?.(nx,ny);if(m)return m;
    const l=Math.hypot(nx,ny)<.46+.14*rand(k,seed,8)?.42-nx*.35-ny*.3:-Math.cos(a)*.5-Math.sin(a)*.68+.18;
    return C[Math.max(1,Math.min(4,tone+(l>.72?4:l>.3?3:l>-.2?2:1)))];
  },C[0]);
}
/** A spear of crystal from its foot (x, y) leaning dx over its height. */
export function shard(p,x,y,w,h,dx,C){
  const t=[x+dx,y-h],pts=[[x-w*.6,y],[x+dx*.75-w,y-h*.72],t,[x+dx*.75+w,y-h*.72],[x+w*.6,y]];
  shape(p,pts,(px,py)=>{const m=x+dx*Math.min(1,(y-py)/h),q=(px-m)/w;return py<y-h*.72+Math.abs(q)*2?(q<0?C[4]:C[3]):q<-.35?C[4]:q<.3?C[3]:C[2];},C[0]);
}
export function flame(p,x,y,w,h,ph,k=0,F=FIRE){
  const pts=[],wide=(u)=>Math.min(.65+u*2,1.05-u)**1.1,f=(u)=>Math.sin((ph*2+k)*TAU+u*3.4)*w*.28*u;
  for(let i=0;i<=8;i++){const u=i/8;pts.push([x-w*wide(u)+f(u),y-h*u]);}
  for(let i=8;i>=0;i--){const u=i/8;pts.push([x+w*wide(u)+f(u),y-h*u*.97]);}
  shape(p,pts,(px,py)=>{const u=(y-py)/h,q=Math.abs(px-x-f(u))/w;return u<.3&&q<.42?F[4]:u<.62&&q<.66?F[3]:F[2];},F[1]);
}
/** Eyes burning under a brow: (x, y) is between them. */
function glare(p,x,y,gap,w,h,c,side,{slant=1,core=WHITE}={}){
  for(const a of side?[side]:[-1,1]){
    const ex=Math.round(x+a*gap);
    shape(p,[[ex-w/2-1,y-h/2-(a<0?slant:-slant)-.5],[ex+w/2+1,y-h/2-(a<0?-slant:slant)-.5],[ex+w/2+1,y+h/2+1],[ex-w/2-1,y+h/2+1]],INK,0);
    p.rect(Math.round(ex-w/2),Math.round(y-h/2)+1,w,h-1,c);p.px(ex,Math.round(y-h/2)+1,core);p.glow(ex,y,w+4,c,.5);
  }
}
/** A leathery wing on arm a (-1 or 1): bones fan from the wrist, the skin hangs scalloped between their tips. */
export function wing(p,a,root,wrist,tips,C,M=C){
  const pts=[root,wrist,tips[0]];
  for(let i=1;i<tips.length;i++){const [ax,ay]=tips[i-1],[bx,by]=tips[i];pts.push([(ax+bx)/2+(wrist[0]-(ax+bx)/2)*.2,(ay+by)/2+(wrist[1]-(ay+by)/2)*.2],[bx,by]);}
  pts.push([root[0],root[1]+14]);
  const dir=tips.map(([x,y])=>Math.atan2(y-wrist[1],(x-wrist[0])*a));
  shape(p,pts,(x,y)=>{
    const d=Math.atan2(y-wrist[1],(x-wrist[0])*a);let near=9;for(const q of dir)near=Math.min(near,Math.abs(d-q));
    const r=Math.hypot(x-wrist[0],y-wrist[1]);
    return near*r<2.2?M[1]:toEdge(pts,x,y)[0]<1.5?M[1]:near*r<6.5&&d<1.5?M[3]:r>30?M[1]:M[2];},C[0]);
  for(const t of tips)tube(p,[wrist,t],u=>1.5-u*.8,C,{ink:0,tone:1});
  tube(p,[root,[(root[0]+wrist[0])/2+a*2,(root[1]+wrist[1])/2+3],wrist],u=>3.2-u*1.2,C);
  tube(p,[wrist,tips[0]],u=>2-u*1.1,C);
  tube(p,[wrist,[wrist[0]+a*1.5,wrist[1]-6]],u=>1.7-u*1.2,BONE);
}
/** A cloak from shoulder to hem, its folds swaying. */
function cloak(p,w0,w1,top,bot,C,ph,{lining=GOLD,x=0}={}){
  const pts=[[x-w0,top],[x+w0,top]],n=8;
  for(let i=0;i<=n;i++){const u=1-i/n*2;pts.push([x+u*w1,bot+(i%2?1.8:-1)+Math.sin(ph*TAU+i)*.8]);}
  shape(p,pts,(px,py)=>{const v=(py-top)/(bot-top),u=(px-x)/(w0+(w1-w0)*v),f=Math.sin(u*9+Math.sin(ph*TAU)*.5);
    if(py>bot-4.5)return lining[f>0?3:2];return Math.abs(u)>.93?C[1]:f>.45?C[3]:f<-.4?C[1]:C[2];},C[0]);
}
function crown(p,x,y,w,G=GOLD,lean=0){
  const pts=[[x-w,y],[x-w-1,y-8],[x-w*.5,y-4],[x,y-11],[x+w*.5,y-4],[x+w+1,y-8],[x+w,y]].map(([a,b])=>[a-(b-y)*lean,b]);
  shape(p,pts,(px,py)=>py>y-2.4?G[2]:px<x-w*.3?G[4]:px<x+w*.45?G[3]:G[2],G[0]);
  for(const [a,b] of[[-w-1,-8],[0,-11],[w+1,-8]])ball(p,x+a-b*lean,y+b,1.6,1.6,G);
  gem(p,Math.round(x-(-3)*lean*-1),y-3,2.4,ramp(metals.fire));for(const k of[-1,1])p.rect(Math.round(x+k*w*.6),y-3,2,2,ICE[3]);
}
function claws(p,x,y,n,gap,len,dx=0){for(let i=0;i<n;i++){const q=x+(i-(n-1)/2)*gap;shape(p,[[q-1.3,y],[q+1.3,y],[q+dx,y+len]],BONE[3],BONE[0]);}}

/** How each stands: how far its weight hangs off to one side, and how loosely it sways (px). */
const STANCE={"slime-king":[0,2.2],"giant-spider":[0,1],"sand-worm-queen":[0,1.5],"ancient-tree-guardian":[1,1.6],"dark-wizard":[2,1.6],
  "fire-dragon":[2.2,1.4],"frost-dragon":[2.2,1.4],"ancient-demon":[2.6,1.3],"desert-pharaoh":[1.4,1],"skeleton-king":[2.2,1.3],"goblin-king":[2.2,1.8]};
/**
 * The bend of a body at height u (0 the ground, 1 the crown), in px to the right: hips out one way and the head back
 * over the feet, a sway that starts low and reaches the head late, and the whole weight thrown into a blow.
 */
export function bossBend(id,u,{phase,side,beat}){
  const [hang,sway]=STANCE[id]??[1.8,1.1],flip=side||1;
  return Math.round(-flip*hang*Math.sin(Math.min(1,u)*Math.PI*1.25)+sway*u*Math.sin((phase-u*.22)*TAU)+flip*beat*3*u*u);
}
// ---------------------------------------------------------------- four giants of rock
function titan(p,id,C,s){
  const {phase:ph,side,back,wind,step,beat}=s,lava=id==="lava-titan",ice=id==="ice-giant",cry=id==="crystal-golem",stone=id==="stone-titan";
  const b=Math.round(wind*1.1),hot=FIRE[3];
  const crack=(pts)=>{for(let i=1;i<pts.length;i++){p.beam(...pts[i-1],...pts[i],2.2,FIRE[2]);p.line(...pts[i-1],...pts[i],FIRE[4]);}};
  if(cry)for(const [x,h,w,dx] of[[-20,28,5,-12],[20,26,5,13],[-9,32,5.5,-5],[10,30,5.5,6]])shard(p,x,-44+b,w,h,dx,ICE);
  if(lava)for(const [x,h,k] of[[-22,19,0],[22,18,.4],[-8,20,.7],[9,18,.2]])flame(p,x,-54+b,6,h,ph,k);
  if(ice)for(const [x,h,dx] of[[-28,20,-7],[28,20,7],[-20,16,-2],[20,16,2]])shard(p,x,-50+b,4.5,h,dx,C);
  // short legs, a barrel of a body, a chest wider than it is tall
  for(const a of[-1,1]){rock(p,a*13,-9-Math.max(0,a*step),9,11,C,a+4,{tone:-1});rock(p,a*14,-2-Math.max(0,a*step),11,5,C,a+7);}
  rock(p,0,-23+b*.5,18,13,C,11,{tone:-1});
  rock(p,0,-40+b,28,18,C,5,{n:11});
  if(!back){
    if(stone){p.glow(0,-34+b,15,ICE[3],.35+.12*wind);for(const [q,c] of[[2.6,MOSS[0]],[1.2,hex("#8ff0d0")]]){const Y=-36+b;for(const [u,v] of[[[-6,Y],[0,Y-6]],[[0,Y-6],[6,Y]],[[6,Y],[0,Y+6]],[[0,Y+6],[-6,Y]],[[0,Y+6],[0,Y+13]],[[-4,Y+10],[4,Y+10]]])p.beam(...u,...v,q,c);}p.rect(-1,-37+b,2,2,WHITE);}
    if(lava){p.glow(0,-32+b,26,FIRE[2],.4);crack([[-22,-43+b],[-14,-38+b],[-11,-30+b],[-3,-26+b],[-5,-17+b]]);crack([[20,-46+b],[14,-37+b],[16,-29+b],[8,-24+b]]);ball(p,0,-35+b,6.5,6.5,FIRE,{bias:.2});crack([[-7,-35+b],[-14,-38+b]]);crack([[6,-33+b],[15,-34+b]]);}
    if(cry){p.glow(0,-34+b,20,ICE[3],.45);gem(p,0,-34+b,9,ICE);glint(p,-4,-39+b,2,ICE[4]);}
    if(ice){slab(p,[[-15,-24+b],[15,-24+b],[12,-12+b],[4,-14+b],[0,-9+b],[-5,-14+b],[-12,-11+b]],HIDE,{w:1.4});p.rect(-15,-25+b,30,4,HIDE[0]);p.rect(-14,-24+b,28,2,HIDE[3]);ball(p,0,-23+b,4,4,BONE);for(const k of[-2,1])p.rect(k,-24+b,1,2,INK);p.line(-11,-39+b,-4,-36+b,C[4]);p.line(6,-35+b,12,-40+b,C[1]);}
  }
  // arms: a boulder of a shoulder, the forearm, a fist that nearly drags on the ground
  for(const a of[-1,1]){
    const lead=a===(side||1),up=lead?.2+beat*.8:0,fx=a*(33+up*2)+(lead?0:wind*.8),fy=-13-up*30+(a*step>0?-2:0)+b*(lead?-1:1);
    rock(p,a*32,-30-up*14+b,7,9,C,a+20,{tone:-1});
    rock(p,a*28,-45+b,13,12,C,a+30);
    if(cry){shard(p,a*30,-52+b,4,15,a*5,C);shard(p,a*35,-49+b,3,11,a*6,C);}
    if(cry){for(const [x,h,d] of[[-7,15,-4],[7,15,4],[-2.5,20,-1],[3,18,2]])shard(p,fx+x*.8,fy-4,4,-h,d,ICE);rock(p,fx,fy-5,11,9,C,a+40,{n:7});}
    else{rock(p,fx,fy,12,13,C,a+40,{n:10});for(const k of[-1,0,1])p.beam(fx+k*5,fy+5,fx+k*5,fy+10,1,C[0]);}
    if(lava){crack([[a*22,-50+b],[a*28,-45+b],[a*27,-38+b]]);crack([[fx-6,fy-7],[fx,fy-2],[fx-2,fy+4]]);p.glow(fx,fy,13,FIRE[2],.3);}
    if(ice||stone){const T=ice?R("#5c86b4","#a8cfe0","#d8f0f4","#ffffff","#ffffff"):MOSS;
      shape(p,[[a*28-12,-46+b],[a*28-10,-54+b],[a*28-3,-58+b],[a*28+5,-57+b],[a*28+12,-51+b],[a*28+11,-45+b],[a*28+7,-49+b],[a*28+3,-43+b],[a*28-2,-48+b],[a*28-7,-43+b]],(x,y)=>y<-54+b-(x-a*28)*.12?T[4]:y<-49.5+b?T[3]:T[2],T[0]);}
    if(stone&&a<0)for(const [x,y,c] of[[-32,-52,CAPE[4]],[-25,-55,CREAM[4]]]){p.rect(x-1,y+b,3,1,c);p.rect(x,y-1+b,1,3,c);p.px(x,y+b,GOLD[3]);}
  }
  // the head, sunk between the shoulders
  const hx=side*6,hy=-57+b+Math.round(beat*3);
  p.ellipse(hx,hy+8,14,4,C[0]);
  if(ice)for(const a of[-1,1])tube(p,[[hx+a*9,hy-3],[hx+a*17,hy-6],[hx+a*18,hy-16]],u=>3.4-u*2.8,BONE);
  rock(p,hx,hy,13,11,C,2,{n:10});
  if(stone){shape(p,[[hx-12,hy-4],[hx-8,hy-12],[hx+2,hy-14],[hx+10,hy-10],[hx+12,hy-3],[hx+6,hy-7],[hx,hy-4],[hx-6,hy-7]],(x,y)=>y<hy-9.5?MOSS[4]:y<hy-6?MOSS[3]:MOSS[2],MOSS[0]);tube(p,[[hx+3,hy-12],[hx+4,hy-18]],1,BARK);for(const k of[-1,1])shape(p,[[hx+4,hy-17],[hx+4+k*3,hy-23],[hx+4+k*8,hy-22],[hx+4+k*5,hy-17]],k<0?MOSS[4]:MOSS[3],MOSS[0]);}
  if(cry)for(const [x,h,dx] of[[-7,13,-3],[7,12,3],[0,18,0]])shard(p,hx+x,hy-7,3.6,h,dx,ICE);
  if(ice)shape(p,[[hx-13,hy-2],[hx-9,hy-11],[hx,hy-14],[hx+9,hy-11],[hx+13,hy-2],[hx+5,hy-6],[hx-1,hy-3],[hx-7,hy-6]],(x,y)=>y<hy-6?WHITE:hex("#cdeaf2"),hex("#5c86b4"));
  if(!back){
    const e=lava?hot:stone?hex("#8ff0d0"):cry?ICE[4]:hex("#c8fbff"),fx=hx+side*4;
    slab(p,[[fx-11,hy-4],[fx-2,hy-1.5],[fx+2,hy-1.5],[fx+11,hy-4],[fx+11,hy-1],[fx+2,hy+1],[fx-2,hy+1],[fx-11,hy-1]],C,{tone:3,w:1});
    glare(p,fx,hy+2,5,4,3,e,side);
    if(lava){shape(p,[[fx-7,hy+6],[fx+7,hy+6],[fx+5,hy+10],[fx-5,hy+10]],(x)=>Math.floor(x)%3===0?FIRE[2]:FIRE[4],C[0]);p.glow(fx,hy+8,9,FIRE[2],.5);}
    else if(ice)for(let k=-3;k<=3;k++)shape(p,[[fx+k*2.6-1.6,hy+6],[fx+k*2.6+1.6,hy+6],[fx+k*2.6,hy+18-Math.abs(k)*3]],k<0?ICE[4]:ICE[3],ICE[1]);
    else p.rect(fx-5,hy+7,10,2,C[0]);
  }
  if(lava)for(let i=0;i<7;i++){const u=(ph+i/7)%1;p.rect(Math.round((rand(i,3,4)-.5)*70+Math.sin(u*6+i)*3),Math.round(-20-u*58),u<.5?2:1,u<.5?2:1,FIRE[u<.4?4:u<.75?3:2]);}
  if(cry)for(let i=0;i<4;i++){const u=Math.sin(((ph+i/4)%1)*Math.PI);if(u>.4)glint(p,[-31,24,-10,34][i],[-62,-68,-28,-20][i],u>.8?2:1,ICE[4]);}
}
// ---------------------------------------------------------------- dragons
function dragon(p,id,C,s){
  const {phase:ph,side,back,wind,step,beat}=s,cold=id==="frost-dragon",H=cold?ICE:BONE,B=cold?R("#4a6a94","#8cb8cc","#c0e4e4","#eafaf0","#ffffff"):R("#8a4a3c","#cc8c50","#f0c070","#ffe6a0","#fffbd8");
  const F=cold?ICE:FIRE,lift=Math.round(wind*4),b=Math.round(wind*1.2),flip=side||1;
  // the tail sweeps round behind the haunches
  const sw=Math.sin(ph*TAU)*2,T=[[-flip*6,-9],[-flip*22,-3],[-flip*35,-5],[-flip*41,-15+sw],[-flip*36,-23+sw]];
  tube(p,T,u=>6.4-u*4.6,C,{band:(d,l)=>l>.3&&Math.floor(d)%5===0?C[4]:0});
  shape(p,[[-flip*37,-20+sw],[-flip*43,-27+sw],[-flip*36,-36+sw],[-flip*30,-27+sw]],x=>x*flip<-36.5?F[4]:F[3],F[0]);
  for(const a of[-1,1])wing(p,a,[a*8,-42+b],[a*24,-74+lift],[[a*45,-65+lift],[a*45,-42+lift*.8],[a*36,-25+lift*.6],[a*23,-17+lift*.4]],C,cold?R("#1e2c60","#3a4fa0","#5a7cd0","#86acec","#c8e4ff"):R("#4a1430","#a8402c","#e07a38","#f8aa4c","#ffd884"));
  for(const a of[-1,1])ball(p,a*14,-11-(a*step>0?1:0),9,11,C);
  ball(p,0,-24+b,16,18,C,{mark:(nx,ny)=>!back&&Math.abs(nx-side*.2)<.5-Math.max(0,ny)*.2&&ny>-.7?(Math.floor((ny+1)*18)%5===0?B[1]:nx-side*.2<-.2?B[4]:nx-side*.2<.2?B[3]:B[2]):Math.floor(ny*18+20)%5===0&&Math.floor(nx*16+Math.floor((ny*18+20)/5)*2+40)%5<2?C[1]:0});
  for(const a of[-1,1]){
    const up=a===flip?beat*9:0,fy=-2-up-(a*step>0?2:0);
    tube(p,[[a*10,-27+b],[a*14,-15],[a*11,fy-2]],u=>5.6-u*1.4,C);ball(p,a*11,fy-1,6.4,4,C);claws(p,a*11,fy,3,4,4);
  }
  const hx=side*9,hy=-52+b+Math.round(beat*7);
  tube(p,[[0,-32+b],[side*2,-41+b],[hx,hy+3]],u=>9.5-u*2,C,{band:(d,l,u)=>!back&&Math.abs(l+.1)<.4&&!side&&u<.62?(Math.floor(d)%4===0?B[1]:B[3]):0});
  // horns, then the wedge of the head with its cheek frills
  for(const a of[-1,1]){
    if(cold){shard(p,hx+a*8,hy-5,3.4,21,a*9-side*5,ICE);shard(p,hx+a*11,hy-1,2.6,13,a*8-side*4,ICE);}
    else{tube(p,[[hx+a*7,hy-6],[hx+a*14-side*4,hy-11],[hx+a*15-side*7,hy-20],[hx+a*11-side*9,hy-25]],u=>3.6-u*2.8,H,{band:d=>Math.floor(d)%4===0?H[1]:0});}
    shape(p,[[hx+a*9,hy-3],[hx+a*20,hy-7],[hx+a*17,hy-1],[hx+a*20,hy+4],[hx+a*9,hy+6]],(x,y)=>Math.abs(y-hy)<1.2?C[1]:F[2],C[0]);
  }
  shape(p,[[hx-12,hy-4],[hx-7,hy-10],[hx,hy-12],[hx+7,hy-10],[hx+12,hy-4],[hx+11,hy+4],[hx+6,hy+8],[hx-6,hy+8],[hx-11,hy+4]],(x,y)=>{const l=-(x-hx)*.06-(y-hy)*.09;return l>.85?C[4]:l>.2?C[3]:l>-.55?C[2]:C[1];},C[0]);
  for(const k of[-1,0,1])shape(p,[[hx+k*5-2,hy-9],[hx+k*5+2,hy-9],[hx+k*6-side*2,hy-15+Math.abs(k)*2]],F[3],F[0]);
  if(back)return;
  const mx=hx+side*8,my=hy+8,gape=2+Math.round(beat*4);
  // the lower jaw, a hot throat, then the muzzle over it
  ball(p,mx,my+3+gape,7.4,4,C,{tone:-1});p.ellipse(mx,my+2+gape*.5,6,3+gape*.5,F[2]);p.ellipse(mx,my+2+gape*.5,3.6,1.6+gape*.4,F[4]);
  ball(p,mx,my,9.4,6.4,C);
  for(const k of[-6,-2,2,6])shape(p,[[mx+k-1.5,my+4],[mx+k+1.5,my+4],[mx+k,my+8]],WHITE,0);
  for(const a of side?[side]:[-1,1]){p.rect(Math.round(mx+a*4)-1,my-3,2,2,C[0]);p.glow(mx+a*4,my-2,5,F[3],.4);}
  p.glow(mx,my+5,13,F[3],.5);
  glare(p,hx+side*3,hy-1,6,5,4,cold?hex("#dffcff"):GOLD[3],side,{slant:1.6,core:INK});
  for(const a of side?[side]:[-1,1])tube(p,[[hx+side*3+a*2,hy-3],[hx+side*3+a*10,hy-7]],1.2,C,{tone:3,ink:0});
  if(beat>.35)for(let i=0;i<5;i++)flame(p,mx+(i-2)*4+side*i*3,my+15+i%2*2,3.4,9,ph,i/5,F);
  for(let i=0;i<4;i++){const u=(ph+i/4)%1;p.rect(Math.round(mx+(rand(i,2,2)-.5)*18+u*6),Math.round(my+4-u*26),u<.5?2:1,u<.5?2:1,F[u<.4?4:3]);}
}
// ---------------------------------------------------------------- the demon
function demon(p,_id,C,s){
  const {phase:ph,side,back,wind,step,beat}=s,b=Math.round(wind),lift=Math.round(wind*3),flip=side||1;
  for(const a of[-1,1])wing(p,a,[a*12,-46+b],[a*30,-71+lift],[[a*46,-56+lift],[a*45,-36+lift*.7],[a*36,-24+lift*.5],[a*25,-20+lift*.3]],C,R("#2c0c30","#4e1a44","#742c56","#a04464","#d07880"));
  const sw=Math.sin(ph*TAU)*3;tube(p,[[-flip*4,-20],[-flip*18,-7],[-flip*29,-10],[-flip*32,-20+sw]],u=>2.4-u,C);shape(p,[[-flip*32,-18+sw],[-flip*38,-22+sw],[-flip*33,-31+sw],[-flip*28,-22+sw]],C[3],C[0]);
  const FUR=R("#1e1428","#3a2436","#583648","#7a4e58","#a87468");
  for(const a of[-1,1]){const l=a*step>0?2:0;ball(p,a*9,-19-l,7.6,10,FUR,{mark:(nx,ny)=>Math.floor(nx*7+Math.floor(ny*5)*3+40)%5===0?FUR[1]:0});tube(p,[[a*10,-13-l],[a*13,-8-l],[a*10,-3-l]],u=>4.6-u*1.6,FUR);shape(p,[[a*10-5,0-l],[a*10-3,-5-l],[a*10+3,-5-l],[a*10+5,0-l]],BONE[1],BONE[0]);}
  const T=[[-20,-51+b],[-8,-54+b],[8,-54+b],[20,-51+b],[18,-40+b],[10,-27+b],[9,-22],[-9,-22],[-10,-27+b],[-18,-40+b]];
  shape(p,T,(x,y)=>{const Y=y-b,pec=Math.abs(Math.abs(x)-8)/9,l=-x*.03-(Y+40)*.035;
    if(!back){if(Y>-42.5&&Y<-41&&Math.abs(x)>1&&Math.abs(x)<14)return C[1];if(Math.abs(x)<.7&&Y>-51)return C[1];if(Y>-39&&Y<-26&&Math.abs(x)<7&&Math.floor(Y)%4===0)return C[1];if(Math.abs(Math.abs(x)-7.5)<.6&&Y>-39)return C[1];}
    return Y<-43&&pec<.7&&l>.1?C[4-(x>0)]:l>.25?C[3]:l>-.5?C[2]:C[1];},C[0]);
  if(!back){p.glow(0,-40+b,14,FIRE[2],.35+.15*wind);for(const [q,c] of[[2.4,FIRE[1]],[1,FIRE[4]]]){p.beam(-6,-49+b,-1,-42+b,q,c);p.beam(-1,-42+b,-4,-37+b,q,c);p.beam(-1,-42+b,5,-46+b,q,c);p.beam(-4,-37+b,0,-31+b,q,c);}}
  slab(p,[[-11,-25],[11,-25],[13,-13],[6,-15],[2,-7],[-3,-14],[-7,-9],[-13,-13]],CAPE,{w:1.4});p.rect(-11,-27,22,4,HIDE[0]);p.rect(-10,-26,20,2,GOLD[2]);ball(p,0,-24,4.4,4.2,BONE);for(const x of[-2,1])p.rect(x,-25,1,2,INK);
  for(const a of[-1,1]){
    const up=a===flip?.34+.05*wind+beat*.66:0,ex=a*(29+up*2),ey=-36-up*16+b,hx=a*(27+up*6),hy=-20-up*36+b;
    tube(p,[[a*20,-47+b],[ex,ey],[hx,hy]],u=>6.4-u*1.6,C);
    for(let i=0;i<3;i++){const u=.62+i*.1;p.rect(Math.round(ex+(hx-ex)*(u*2-1))-4,Math.round(ey+(hy-ey)*(u*2-1)),9,2,i%2?GOLD[1]:GOLD[3]);}
    ball(p,hx,hy,5.4,5,C);claws(p,hx,hy+3,4,3,6,a);
    ball(p,a*21,-48+b,8.4,7.4,C);for(const [k,h] of[[-3,7],[2,9]])shape(p,[[a*(21+k)-2.4,-52+b],[a*(21+k)+2.4,-52+b],[a*(23+k),-54-h+b]],BONE[3],BONE[0]);
  }
  const hx=side*5,hy=-61+b+Math.round(beat*3);
  for(const a of[-1,1]){tube(p,[[hx+a*6,hy-5],[hx+a*14,hy-7],[hx+a*19,hy-13],[hx+a*16,hy-21]],u=>4.2-u*3.5,BONE,{band:d=>Math.floor(d)%4===0?BONE[1]:0});shape(p,[[hx+a*8,hy-2],[hx+a*17,hy-4],[hx+a*9,hy+4]],C[2],C[0]);}
  shape(p,[[hx-9,hy-6],[hx-5,hy-10],[hx+5,hy-10],[hx+9,hy-6],[hx+9,hy+2],[hx+5,hy+8],[hx+side*2,hy+13],[hx-5,hy+8],[hx-9,hy+2]],(x,y)=>{const l=-(x-hx)*.07-(y-hy)*.08;return l>.75?C[4]:l>.15?C[3]:l>-.5?C[2]:C[1];},C[0]);
  if(back)return;
  const fx=hx+side*3;shape(p,[[fx-8,hy-4],[fx,hy],[fx+8,hy-4],[fx+7,hy-1],[fx,hy+3],[fx-7,hy-1]],C[1],0);
  glare(p,fx,hy,4,4,3,GOLD[3],side,{slant:1.5});
  shape(p,[[fx-5,hy+5],[fx+5,hy+5],[fx+3,hy+9],[fx-3,hy+9]],(x,y)=>y>hy+7.4?FIRE[2]:FIRE[4],INK);for(const k of[-4,3])p.rect(fx+k,hy+4,1,3,WHITE);p.glow(fx,hy+7,8,FIRE[2],.45);
}
// ---------------------------------------------------------------- the old tree
function treeGuardian(p,_id,C,s){
  const {phase:ph,side,back,wind,step,beat}=s,b=Math.round(wind),flip=side||1;
  const leaf=(x,y,rx,ry,t=0)=>ball(p,x+wind*.8,y+b*.6,rx,ry,MOSS,{tone:t,mark:(nx,ny,k)=>{const u=Math.floor(nx*rx/3+80),v=Math.floor(ny*ry/2.4+80),r=rand(u,v,Math.round(rx*7+x));return r>.8?MOSS[Math.min(4,Math.max(1,k+t+1))]:r<.16?MOSS[Math.max(1,k+t-1)]:0;}});
  for(const [x,y,r,q] of[[-26,-53,14,12],[26,-53,14,12],[0,-66,19,15]])leaf(x,y,r,q,-1);
  // roots for feet, a trunk that spreads into them
  for(const [x,y,w] of[[-34,1,4],[-22,5,4],[22,5,4],[34,1,4]])tube(p,[[x*.35,-14],[x*.7,-5-(x*step>0?2:0)],[x,y-2]],u=>w+3-u*5.6,C);
  const T=[[-16,-52],[16,-52],[15,-38],[17,-22],[23,-6],[14,1],[5,-3],[-4,2],[-14,0],[-23,-6],[-17,-22],[-15,-38]];
  shape(p,T,(x,y)=>{const g=Math.sin(x*1.15+Math.sin(y*.16+x*.1)*1.4),l=-x*.05;return g>.8?C[1]:g<-.86&&l>-.2?C[4]:l>.32?C[3]:l>-.42?C[2]:C[1];},C[0]);
  for(const a of[-1,1]){
    const up=a===flip?.3+.06*wind+beat*.7:0,E=[a*31,-37-up*12+b],W=[a*36,-20-up*34+b];
    tube(p,[[a*13,-41],E,W],u=>6-u*2.6,C,{band:(d,l)=>Math.floor(d/2)%5===0&&l<.2?C[1]:0});
    for(const [dx,dy] of[[-5,8],[0,10],[5,8]])tube(p,[W,[W[0]+dx*.6,W[1]+dy*.5],[W[0]+dx,W[1]+dy]],u=>2.3-u*1.5,C);
    leaf(E[0],E[1]-3,7,5.4);
  }
  for(const [x,y,r,q] of[[-17,-56,13,10.5],[18,-57,13,10.5],[-31,-48,9,7.5],[32,-48,9,7.5],[0,-55,13,9],[-9,-68,12,9.5],[10,-69,12,9.5]])leaf(x,y,r,q);
  for(const [x,y] of[[-22,-60],[6,-72],[24,-53],[-5,-55],[-33,-49]]){ball(p,x+wind*.8,y+b*.6,2.4,2.4,ramp(metals.fire));}
  if(back)return;
  // the face: hollows lit from inside, a beard of moss, toadstools down one flank
  const fx=side*5,fy=-34;
  for(const a of side?[side]:[-1,1]){shape(p,[[fx+a*3,fy-1],[fx+a*12,fy-6],[fx+a*12,fy+2],[fx+a*7,fy+5],[fx+a*3,fy+3]],INK,C[0]);ball(p,fx+a*7.5,fy,2.7,2.7,R("#4c6a2c","#8ac23c","#c8ee50","#f4ff90","#ffffff"),{ink:0});p.glow(fx+a*7.5,fy,9,MOSS[4],.5);tube(p,[[fx+a*2,fy-3],[fx+a*13,fy-8]],1.8,C,{tone:3});}
  shape(p,[[fx-3,fy+2],[fx+3,fy+2],[fx+4,fy+8],[fx-4,fy+8]],x=>x<fx?C[4]:C[2],C[0]);
  shape(p,[[fx-10,fy+11],[fx-5,fy+13],[fx,fy+11],[fx+5,fy+13],[fx+10,fy+11],[fx+7,fy+18+beat*3],[fx+2,fy+16],[fx-2,fy+19+beat*3],[fx-7,fy+17]],(x,y)=>y>fy+14.5?hex("#8ac23c"):INK,C[0]);
  shape(p,[[fx-9,fy+20],[fx+9,fy+20],[fx+5,fy+27],[fx+2,fy+24],[fx,fy+31],[fx-4,fy+25],[fx-6,fy+28]],(x)=>Math.floor(x)%3===0?MOSS[1]:MOSS[3],MOSS[0]);
  for(const [x,y,r] of[[17,-17,4.6],[20,-10,3.4],[-19,-9,3.6]]){tube(p,[[x,y],[x,y+3]],1.4,CREAM);ball(p,x,y,r,r*.62,CAPE);p.px(x-1,y-1,WHITE);p.px(x+1.5,y,WHITE);}
  for(let i=0;i<5;i++){const u=(ph+i/5)%1,x=Math.round(Math.sin(u*TAU+i*2)*30+(i-2)*6),y=Math.round(-16-Math.cos(u*TAU+i)*14);p.rect(x,y,2,2,MOSS[4]);p.glow(x,y,5,MOSS[4],.5);}
}
// ---------------------------------------------------------------- crowned and robed
function wizard(p,_id,C,s){
  const {phase:ph,side,back,wind,beat}=s,b=Math.round(wind*2)-2,flip=side||1;
  // a turning circle of runes on the ground, the hem floating just over it
  p.glow(0,-2,34,ARC[3],.3);p.ellipse(0,0,32,9,ARC[1]);p.ellipse(0,0,30,8,INK);p.ellipse(0,0,25,6.4,ARC[2]);p.ellipse(0,0,24,5.8,C[0]);
  for(let i=0;i<12;i++){const a=(i+ph*2)/12*TAU;p.rect(Math.round(Math.cos(a)*27.5)-1,Math.round(Math.sin(a)*7.2),2,i%2?2:1,i%2?ARC[4]:ARC[3]);}
  const hem=[];for(let i=0;i<=10;i++)hem.push([24-i*4.8,-5+b+(i%2?3:0)+Math.sin(ph*TAU+i)]);
  shape(p,[[-12,-46+b],[12,-46+b],[16,-28+b],...hem,[-16,-28+b]],(x,y)=>{const Y=y-b,w=12+(Y+46)*.3,f=Math.sin(x/w*8);if(Y>-11)return Y>-9.4?ARC[1]:GOLD[Math.floor(x+40)%5<3?3:2];if(!back&&Math.abs(x-side*2)<1.2+(Y+46)*.09)return Math.abs(x-side*2)>(Y+46)*.09?GOLD[3]:C[0];return f>.5?C[3]:f<-.35||x>w*.7?C[1]:C[2];},C[0]);
  slab(p,[[-15,-30+b],[15,-30+b],[15,-26+b],[-15,-26+b]],GOLD,{w:1});gem(p,side*2,-28+b,4,ARC);
  for(const a of[-1,1]){
    const up=a===flip?beat*16:0,hx=a*27,hy=-29+b-up;
    shape(p,[[a*10,-46+b],[a*18,-43+b],[a*33,-31+b-up],[a*30,-15+b-up],[a*20,-20+b-up],[a*14,-32+b]],(x,y)=>{const e=Math.abs(x)+y*.35-b*.35;return e>22.5+up*-.35?GOLD[2]:a<0?(y<-34+b-up*.5?C[3]:C[2]):y<-36+b-up*.5?C[2]:C[1];},C[0]);
    ball(p,hx,hy+5,4,3.6,R("#241a38","#4a4060","#7a7090","#aaa4bc","#e0dce8"));
  }
  // the staff on the near side, a dark star caged at its head
  const sx=flip*31,sy=-18+b-beat*9;tube(p,[[sx-flip*2,sy+16],[sx,sy-34]],1.9,HIDE);
  for(const a of[-1,1])tube(p,[[sx,sy-33],[sx+a*7,sy-38],[sx+a*6,sy-47],[sx+a*2,sy-51]],u=>2-u*1.2,GOLD);
  p.glow(sx,sy-43,17,ARC[3],.55);ball(p,sx,sy-43,4.8,4.8,ARC,{bias:.15});p.rect(sx-2,sy-46,2,2,WHITE);
  // cowl, void of a face, and a hat bent over at the point
  const hx=side*3,hy=-51+b;ball(p,hx,hy,13,11,C);if(!back){ball(p,hx+side*3,hy+2,9,8,R("#0e0a18","#161024","#1c1430","#241a3c","#30244c"));glare(p,hx+side*4,hy+2,4,4,3,ARC[4],side,{slant:1});}
  ball(p,hx,hy-7,21,5.4,C);
  const tip=[hx-flip*15+Math.sin(ph*TAU)*1.5,hy-25];
  shape(p,[[hx-12,hy-8],[hx-8,hy-18],[hx-3*flip-4,hy-25],tip,[tip[0]+flip*3,tip[1]+5],[hx+5,hy-21],[hx+10,hy-14],[hx+12,hy-8]],(x,y)=>{const f=(x-hx)*.09+Math.sin(y*.55)*.18;return f<-.42?C[3]:f<.4?C[2]:C[1];},C[0]);
  p.rect(hx-12,hy-12,24,4,GOLD[0]);p.rect(hx-11,hy-11,22,2,GOLD[3]);gem(p,hx+side*3,hy-10,3.4,ARC);ball(p,...tip,2.4,2.4,GOLD);
  for(let i=0;i<3;i++){const a=(ph+i/3)*TAU,x=Math.cos(a)*38,y=-34+Math.sin(a)*8+b;if(Math.abs(x)>43)continue;ball(p,x,y,3.2,3.2,[ARC,ICE,FIRE][i],{bias:.2});p.glow(x,y,8,[ARC,ICE,FIRE][i][3],.45);}
}
function pharaoh(p,_id,C,s){
  const {phase:ph,side,back,wind,step,beat}=s,b=Math.round(wind),flip=side||1,SUN=R("#4a1c34","#7c2c3c","#a83c3c","#c85440","#e4784c"),LAP=R("#1c2c62","#2c54a0","#3c8cc8","#74cce0","#d4fbf0"),W=R("#6a5864","#a8988c","#d6c8a8","#f4ead0","#ffffff");
  // the sun he claims to be, its rays turning slowly behind him
  p.glow(0,-52,38,GOLD[3],.3);for(let i=0;i<16;i++){const a=(i+ph)/16*TAU,r=i%2?29:25;shape(p,[[Math.cos(a-.09)*20,-52+Math.sin(a-.09)*20],[Math.cos(a)*r,-52+Math.sin(a)*r],[Math.cos(a+.09)*20,-52+Math.sin(a+.09)*20]],i%2?GOLD[3]:FIRE[3],GOLD[0]);}
  ball(p,0,-52,20.5,20.5,SUN,{mark:(nx,ny)=>{const d=Math.hypot(nx,ny);return d>.84?GOLD[nx+ny<0?4:2]:d>.76?SUN[0]:0;}});
  for(const a of[-1,1]){const T=[];for(let i=0;i<=5;i++)T.push([a*(17+i*1.8+Math.sin(ph*TAU+i*.8)*1.2),-30+i*5]);tube(p,T,u=>2.4-u*.8,W,{band:d=>Math.floor(d)%5===0?W[1]:0});}
  for(const a of[-1,1]){const l=a*step>0?2:0;tube(p,[[a*6,-14],[a*7,-3-l]],4.2,W,{band:d=>Math.floor(d)%4===0?W[1]:0});slab(p,[[a*8-7,-3-l],[a*8+6,-3-l],[a*8+7,1-l],[a*8-7,1-l]],GOLD,{w:1});}
  shape(p,[[-12,-26],[12,-26],[18,-7],[-18,-7]],(x,y)=>Math.floor((x/(1+(y+26)*.028)+60)/2.4)%2?W[3]:W[2],W[0]);
  slab(p,[[-5,-26],[5,-26],[7,-3],[0,1],[-7,-3]],LAP,{w:1.6,face:(x,y)=>Math.floor(y+60)%5<2?GOLD[3]:LAP[2]});
  shape(p,[[-17,-46+b],[17,-46+b],[13,-26],[-13,-26]],(x,y)=>Math.floor(y+x*.3+60)%4===0?W[1]:x<-5?W[4]:x<6?W[3]:W[2],W[0]);
  p.rect(-14,-29,28,5,GOLD[0]);p.rect(-13,-28,26,3,GOLD[3]);gem(p,0,-27,3.6,FIRE);
  for(const a of[-1,1]){const up=a===flip?beat*20:0,H=[a*(back?20:16+up*.5),-30+b-up];tube(p,[[a*17,-42+b],[a*23,-33+b-up*.4],H],u=>4.8-u,W,{band:d=>Math.floor(d)%4===0?W[1]:0});
    if(!back){// crook and flail
      if(a<0){tube(p,[[H[0]+4,H[1]+8],[H[0]-9,H[1]-16],[H[0]-16,H[1]-20],[H[0]-19,H[1]-12]],1.5,GOLD,{band:d=>Math.floor(d/3)%2?LAP[2]:0});}
      else{tube(p,[[H[0]-4,H[1]+8],[H[0]+12,H[1]-18]],1.5,GOLD,{band:d=>Math.floor(d/3)%2?LAP[2]:0});for(const k of[0,4,8])tube(p,[[H[0]+12,H[1]-18],[H[0]+14+k*.8,H[1]-11+k*.2],[H[0]+13+k,H[1]-3]],1.1,k===4?FIRE:GOLD);}
      ball(p,...H,3.8,3.6,GOLD);}
    ball(p,a*17,-43+b,7,6,GOLD);}
  if(!back)for(const [r,Q] of[[16,GOLD],[12.6,LAP],[9.6,FIRE],[7,GOLD]])p.ellipse(side*2,-46+b,r,r*.62,(d,a)=>Math.sin(a)<-.1?0:d>.9?Q[0]:Q[2+(Math.cos(a)<0)]);
  // the striped headcloth and a mask of gold
  const hx=side*3,hy=-59+b;
  const N=[[hx-9,hy-12],[hx+9,hy-12],[hx+15,hy-3],[hx+18,hy+15],[hx+9,hy+17],[hx+8,hy+4],[hx-8,hy+4],[hx-9,hy+17],[hx-18,hy+15],[hx-15,hy-3]];
  shape(p,N,(x,y)=>Math.floor((y+Math.abs(x-hx)*.35+90)/2.5)%2?GOLD[x<hx?4:3]:LAP[x<hx?2:1],GOLD[0]);
  if(back){shape(p,[[hx-9,hy-4],[hx+9,hy-4],[hx+4,hy+20],[hx-4,hy+20]],(x,y)=>Math.floor((y+90)/2.5)%2?GOLD[3]:LAP[2],GOLD[0]);return;}
  const fx=hx+side*3;ball(p,fx,hy,9.6,11,GOLD,{bias:.26});
  for(const a of side?[side]:[-1,1]){p.rect(Math.round(fx+a*4)-3,hy-1,6,3,INK);p.rect(Math.round(fx+a*4)-2,hy,4,1,ICE[4]);p.line(fx+a*6,hy,fx+a*9,hy+3,INK);p.line(fx+a*2,hy-4,fx+a*7,hy-4,LAP[1]);p.glow(fx+a*4,hy,6,ICE[3],.5);}
  p.rect(fx-1,hy+1,2,4,GOLD[2]);p.rect(fx-3,hy+7,6,1,GOLD[0]);tube(p,[[fx,hy+11],[fx,hy+18]],2.2,LAP,{band:d=>Math.floor(d)%3===0?GOLD[3]:0});
  p.rect(hx-9,hy-11,18,3,GOLD[0]);p.rect(hx-8,hy-10,16,1,GOLD[4]);tube(p,[[fx,hy-9],[fx+1,hy-14],[fx-1,hy-18]],1.8,LAP);ball(p,fx-1,hy-18,3,2.6,GOLD);p.px(fx-2,hy-18,FIRE[2]);
}
function skeletonKing(p,_id,C,s){
  const {phase:ph,side,back,wind,step,beat}=s,b=Math.round(wind),flip=side||1;
  cloak(p,17,28,-47+b,0,CAPE,ph);
  for(const a of[-1,1]){const l=a*step>0?2:0;tube(p,[[a*6,-21],[a*7,-11-l],[a*8,-3-l]],2.2,C);ball(p,a*7,-11-l,3.6,3.2,C);slab(p,[[a*8-6,-9-l],[a*8+5,-9-l],[a*8+7,0-l],[a*8-7,0-l]],STEEL,{w:1.3});}
  shape(p,[[-13,-46+b],[13,-46+b],[10,-26],[-10,-26]],R("#1a1226","#2a1c36","#3a2846")[1],INK);
  if(!back){for(let r=0;r<4;r++)for(const a of[-1,1])tube(p,[[0,-43+r*4.6+b],[a*(9-r*.8),-44+r*4.6+b],[a*(11-r*1.1),-40.5+r*4.6+b]],1.5,C,{ink:0,tone:r>2?1:2});tube(p,[[0,-46+b],[0,-24]],1.8,C);p.glow(0,-37+b,11,ARC[3],.4+.15*wind);ball(p,0,-37+b,3.6,3.8,ARC,{bias:.2});}
  shape(p,[[-10,-26],[10,-26],[8,-19],[3,-17],[0,-20],[-3,-17],[-8,-19]],(x)=>x<0?C[3]:C[2],C[0]);slab(p,[[-7,-19],[7,-19],[5,-5],[0,-2],[-5,-5]],CAPE,{w:1.3});p.rect(-11,-28,22,4,GOLD[0]);p.rect(-10,-27,20,2,GOLD[3]);gem(p,0,-26,3.4,FIRE);
  if(back)cloak(p,16,27,-46+b,-1,CAPE,ph);
  // a greatsword as tall as he is, held point down until he swings
  const up=beat,turn=up*Math.PI,sn=Math.sin(turn)*flip,cs=Math.cos(turn),gx=flip*(28-up*2-13*Math.sin(turn)),gy=-30-up*22+b;
  const G=(u,v)=>[gx+u*cs+v*sn,gy-u*sn+v*cs];
  shape(p,[G(-5,3),G(-5.5,25),G(0,32),G(5.5,25),G(5,3)],(x,y)=>{const q=(x-gx)*cs-(y-gy)*sn;return Math.abs(q)<1?STEEL[1]:q<-3.4?WHITE:q<0?STEEL[3]:q>3.6?STEEL[1]:STEEL[2];},STEEL[0]);
  tube(p,[G(-10,1),G(0,2.5),G(10,1)],2.1,GOLD);tube(p,[G(0,0),G(0,-11)],1.9,CAPE,{band:d=>Math.floor(d)%3===0?CAPE[1]:0});ball(p,...G(0,-13),3,3,GOLD);gem(p,...G(0,2),2.6,ARC);
  for(const a of[-1,1]){
    const mine=a===flip,H=mine?G(0,-5):[a*20,-22+b];tube(p,[[a*16,-42+b],[a*(23),-34+b-(mine?up*10:0)],H],2.1,C);ball(p,...H,4,3.8,STEEL);
    ball(p,a*18,-45+b,9,7.4,STEEL);ball(p,a*18,-42+b,7.4,5,STEEL,{tone:-1});p.rect(a*18-7,-41+b,14,2,GOLD[2]);for(const [k,h] of[[0,11],[5,8]])shape(p,[[a*(17+k)-2.6,-50+b],[a*(17+k)+2.6,-50+b],[a*(20+k),-50-h+b]],GOLD[3],GOLD[0]);
  }
  for(let x=-14;x<=14;x+=5)ball(p,x,-47+b,4,3.6,CREAM);
  const hx=side*4,hy=-60+b+Math.round(beat*2);
  if(!back)shape(p,[[hx-7,hy+5],[hx+7,hy+5],[hx+5,hy+13],[hx-5,hy+13]],(x)=>x<hx-1?C[3]:C[2],C[0]);
  ball(p,hx,hy,12,11,C);
  if(!back){const fx=hx+side*3;for(const a of side?[side]:[-1,1]){ball(p,fx+a*4.8,hy+1,3.8,4,R("#120c1c","#1c1428","#1c1428","#241a32","#241a32"),{ink:0});p.rect(Math.round(fx+a*4.8)-1,hy+1,2,2,FIRE[3]);p.px(Math.round(fx+a*4.8)-1,hy+1,FIRE[4]);p.glow(fx+a*4.8,hy+2,7,FIRE[2],.6);}
    p.tri(fx-2,hy+7,fx+2,hy+7,fx,hy+3,INK);for(let k=-2;k<=2;k++)p.rect(fx+k*2.4-1,hy+9,2,2,k%2?WHITE:C[3]);p.line(fx-6,hy+8,fx+6,hy+8,C[0]);p.polyline([[hx+4,hy-9],[hx+2,hy-6],[hx+5,hy-4]],C[1]);}
  crown(p,hx,hy-7,9);
}
function goblinKing(p,_id,C,s){
  const {phase:ph,side,back,wind,step,beat}=s,b=Math.round(wind),flip=side||1;
  cloak(p,21,33,-41+b,0,CAPE,ph,{lining:CREAM});
  for(const a of[-1,1]){const l=a*step>0?2:0;tube(p,[[a*10,-14],[a*12,-4-l]],6,C);ball(p,a*13,-2-l,8.4,4,HIDE);}
  // more belly than king
  ball(p,0,-25+b*.5,22,20,C,{mark:(nx,ny)=>!back&&Math.hypot(nx-side*.15,(ny-.12)*1.1)<.62?(Math.hypot(nx-side*.15,ny-.42)<.06?C[0]:nx+ny<-.35?C[4]:C[3]):0});
  if(!back)for(const a of[-1,1])shape(p,[[a*8,-43+b],[a*19,-40+b],[a*23,-24+b],[a*18,-13+b],[a*14,-24+b]],(x)=>x<0?HIDE[3]:HIDE[2],HIDE[0]);
  slab(p,[[-18,-14],[18,-14],[16,-4],[8,-7],[3,-1],[-4,-6],[-9,-2],[-16,-5]],HIDE,{w:1.4,tone:1});p.rect(-20,-16,40,5,HIDE[0]);p.rect(-19,-15,38,3,HIDE[3]);slab(p,[[-6,-18],[6,-18],[6,-9],[-6,-9]],GOLD,{w:1.4});ball(p,0,-13,3.4,3.2,BONE);p.rect(-2,-14,1,2,INK);p.rect(1,-14,1,2,INK);
  if(back)cloak(p,20,32,-41+b,-1,CAPE,ph,{lining:CREAM});
  const up=beat,cx=flip*(31+up*2),cy=-23-up*20+b;
  // a tree limb of a club, banded and spiked
  tube(p,[[cx-flip*3,cy+10],[cx,cy-2],[cx+flip*5,cy-24]],u=>2.6+u*5,BARK,{band:(d,l)=>Math.abs(l)<.18&&Math.floor(d)%7>3?BARK[1]:0});
  for(const [dx,dy,k] of[[-5,-20,-1],[9,-14,1],[12,-25,1],[-1,-30,-1]])shape(p,[[cx+flip*dx,cy+dy-2.4],[cx+flip*(dx+k*6),cy+dy-1],[cx+flip*dx,cy+dy+2.4]],STEEL[3],STEEL[0]);
  slab(p,[[cx+flip*3-7,cy-14],[cx+flip*3+7,cy-14],[cx+flip*3+7,cy-11],[cx+flip*3-7,cy-11]],STEEL,{w:1});
  for(const a of[-1,1]){const mine=a===flip,H=mine?[cx-flip,cy+2]:[a*25,-18+b];tube(p,[[a*18,-37+b],[a*28,-29+b-(mine?up*8:0)],H],u=>6-u*1.2,C);ball(p,...H,5.4,5,C);for(const k of[-1,1])p.px(H[0]+k*2,H[1]+3,C[0]);p.rect(Math.round((H[0]+a*28)/2)-5,Math.round((H[1]-28+b)/2),10,3,GOLD[3]);}
  for(let x=-20;x<=20;x+=5.6)ball(p,x,-41+b+Math.abs(x)*.1,5,4.4,CREAM);
  const hx=side*5,hy=-53+b+Math.round(beat*3);
  for(const a of side?[-side]:[-1,1]){const e=[[hx+a*9,hy-5],[hx+a*23,hy-14+b],[hx+a*21,hy-5+b],[hx+a*10,hy+5]];shape(p,e,(x,y)=>toEdge(e,x,y)[0]>2.2?CAPE[3]:C[a<0?3:2],C[0]);p.ring(hx+a*20,hy-2+b,2.4,1,GOLD[3]);}
  ball(p,hx,hy,14,11.5,C);ball(p,hx+side*2,hy+5,12,7.4,C);
  if(!back){
    const fx=hx+side*4;for(const a of side?[side]:[-1,1]){ball(p,fx+a*5.4,hy-1,3.6,3.2,GOLD,{bias:.35});p.rect(Math.round(fx+a*4.8)-1,hy-2,2,3,INK);tube(p,[[fx+a*1.5,hy-4],[fx+a*10,hy-7]],1.7,C,{tone:1});}
    shape(p,[[fx-8,hy+6],[fx+8,hy+6],[fx+6,hy+10],[fx-6,hy+10]],(x,y)=>y>hy+8.6?CAPE[2]:INK,C[0]);
    for(const a of[-1,1])shape(p,[[fx+a*6-2,hy+10],[fx+a*6+2,hy+10],[fx+a*6.6,hy+3]],BONE[4],BONE[0]);for(const k of[-2,1])p.rect(fx+k,hy+6,2,2,GOLD[4]);
    ball(p,fx+side*2,hy+2,4,4.6,C);p.px(fx-1+side*2,hy+5,C[0]);p.px(fx+1+side*2,hy+5,C[0]);
  }
  crown(p,hx+2,hy-8,9,GOLD,.18);
}
// ---------------------------------------------------------------- crawling and oozing
function spider(p,_id,C,s){
  const {phase:ph,side,back,wind,step,beat}=s,b=Math.round(wind),f=side*7,V=R("#3a1230","#8c1f3e","#e03c48","#ff8060","#ffd0a0");
  const abd=back?[0,-19+b]:[-side*13,-33+b],head=back?[0,-34+b]:[f+side*5,-17+b+Math.round(beat*3)];
  // four pairs of arched legs, the back pairs first; knees high over the body
  const legs=[];for(let n=3;n>=0;n--)for(const a of[-1,1]){
    const m=(n+(a>0?1:0))%2,t=step*(m?1:-1)*.9+Math.sin((ph*2+n*.23+(a>0?.5:0))*TAU)*.8,up=beat*(n===0?14:0);
// the front pair reaches forward, the hind pair back and up the screen, so all eight stand clear of each other
    const [kx,ky,ex,ey]=[[17,-30,19,5],[29,-37,37,4],[34,-46,45,-10],[27,-58,42,-31]][n];
    legs.push([[head[0]*.4+a*8,-22-n*2+b],[a*(kx-2),ky+t-up],[a*(kx+3),ky+2+t-up],[a*ex,ey-Math.max(0,t)*.8-up*1.2]]);}
  for(const [i,L] of legs.entries()){const n=3-Math.floor(i/2);tube(p,L,u=>3.3-u*2.1,C,{tone:n>1?1:2,band:(d,l,u)=>(u>.3&&u<.36)||(u>.63&&u<.69)?V[l>0?3:2]:0});}
  ball(p,abd[0],abd[1],23,20,C,{mark:(nx,ny)=>{
    const x=nx-side*-.1;if(!back||1){const Y=ny-.05,w=Math.abs(Y)*.55+.05;if(Math.abs(Y)<.42&&Math.abs(x)<w)return Math.abs(Y)>.36||Math.abs(x)>w-.07?V[1]:x+Y<0?V[3]:V[2];}
    const d=Math.hypot(nx,ny);return Math.floor(d*9+Math.sin(Math.atan2(ny,nx)*8)*.7)%3===0&&rand(Math.floor(nx*12+40),Math.floor(ny*10+40),2)>.45?C[1]:0;}});
  for(let i=0;i<9;i++){const a=-2.9+i*.33;p.line(abd[0]+Math.cos(a)*22,abd[1]+Math.sin(a)*19,abd[0]+Math.cos(a)*27,abd[1]+Math.sin(a)*24,C[2]);}
  if(back){ball(p,...head,11,8,C);return;}
  const [hx,hy]=head;ball(p,hx,hy,14,11.5,C);
  for(const a of[-1,1]){tube(p,[[hx+a*5+side*3,hy+7],[hx+a*8+side*3,hy+12],[hx+a*3+side*3,hy+18+beat*2]],u=>3-u*2,V);}
  for(const [x,y,r] of[[4,-1,3.4],[10,-3,2.4],[3.4,-6.4,1.8],[8,-8,1.6]])for(const a of side?[side,-side*.25]:[-1,1]){ball(p,hx+side*4+a*x*(side?.75:1),hy+y,r,r,V,{bias:.12});p.px(hx+side*4+a*x*(side?.75:1)-1,hy+y-1,WHITE);}
  p.glow(hx+side*4,hy-2,14,V[2],.35);
}
function wormQueen(p,_id,C,s){
  const {phase:ph,side,back,wind,beat}=s,SAND=R("#8a5a44","#c08c58","#e4b878","#f8dca0","#fff6d0"),FL=R("#4a1434","#962c4c","#dc5a5c","#ff9880","#ffd8b8");
  ball(p,0,-1,34,9,SAND,{mark:(nx,ny)=>Math.floor(Math.hypot(nx,ny*1.1)*9-ph*3+30)%3===0?SAND[1]:0});
  for(let i=0;i<9;i++){const u=(ph+i/9)%1,x=(i/8-.5)*60;ball(p,x*(1+u*.15),-6-Math.sin(u*Math.PI)*11,1.6-u*.8,1.6-u*.8,SAND);}
  // the body rears out of the pit in a slow S: plated back, pale belly, a row of hooked spines down each side
  const n=11,lunge=beat*8,P=[];for(let i=0;i<=n;i++){const u=i/n;P.push([Math.sin(u*5.2+.5+Math.sin(ph*TAU-u*2)*.22)*8*(1-u*.55)+(side||0)*(-8*Math.sin(u*Math.PI)+u*u*(9+lunge)),-3-u*47+lunge*u*u*.9,18-u*5+Math.sin(u*Math.PI)*2]);}
  for(let i=0;i<=n;i++){const [x,y,r]=P[i];
    if(i%2===1&&i<n)for(const a of[-1,1])tube(p,[[x+a*(r-3),y],[x+a*(r+4),y-2],[x+a*(r+7),y-8]],u=>3-u*2.4,BONE,{tone:a<0?2:1});
    ball(p,x,y,r,r*.5,C,{mark:(nx,ny)=>{const m=nx-side*.4;return !back&&Math.abs(m)<.4&&ny>-.3?(ny>.72?SAND[1]:Math.abs(m)>.32?SAND[2]:m<0?SAND[4]:SAND[3]):ny>.7?C[1]:nx<-.8?C[2]:nx<-.45?C[4]:nx<.05?C[3]:nx<.6?C[2]:C[1];}});}
  const [x,y]=[P[n][0]+side*2,P[n][1]-3],o=1+.08*wind+beat*.2,mx=x+side*5;
  // a collar of plates like a lizard's frill, then four jaws opened round the gullet
  for(let i=0;i<9;i++){const a=Math.PI*(1.06+i/8*.88),c=Math.cos(a),d=Math.sin(a);shape(p,[[x+c*13-d*5,y+d*11+c*5],[x+c*(27+wind),y+d*(23+wind)],[x+c*13+d*5,y+d*11-c*5]],(px,py)=>Math.hypot(px-x,py-y)>21?CAPE[3]:c<-.3?C[4]:c<.4?C[3]:C[2],C[0]);}
  ball(p,x,y,18,16,C);
  if(back){for(const q of[-8,0,8])shape(p,[[x+q-3,y-4],[x+q,y-13],[x+q+3,y-4]],BONE[3],BONE[0]);crown(p,x,y-14,10);return;}
  for(const a of[.55,2.59,-.45,-2.69]){const c=Math.cos(a),d=Math.sin(a);tube(p,[[mx+c*9,y+d*8],[mx+c*17*o,y+d*14*o],[mx+c*19*o,y+d*20*o]],u=>4.6-u*2.8,C,{tone:c<0?3:2});tube(p,[[mx+c*19*o,y+d*19*o],[mx+c*16*o,y+d*24*o]],u=>1.8-u*1.2,BONE,{tone:3});}
  ball(p,mx,y+1,12.5*o,11.5*o,FL,{ink:FL[0],mark:(nx,ny)=>{const d=Math.hypot(nx,ny),t=Math.atan2(ny,nx)/TAU+1,g=(t*13)%1;return d<.32?INK:d<.4?FL[0]:d>.64&&Math.abs(g-.5)<(d-.6)*1.15?WHITE:d<.62&&d>.44&&Math.floor(t*9)%2?BONE[3]:d<.62?FL[1]:FL[2];}});
  p.glow(mx,y,9,FL[2],.3);
  for(const a of[-1,1])for(const [q,w,r] of[[11,-10,2.8],[15.5,-4,2]]){ball(p,x+a*q+side,y+w,r,r,ICE,{bias:.2});p.px(x+a*q+side,y+w,INK);}
  crown(p,x,y-15,10);
}
function slimeKing(p,_id,C,s){
  const {phase:ph,side,back,wind,beat}=s,q=wind*.06+beat*.12,rx=34*(1+q),ry=29*(1-q),y=-ry*.78;
  // a dome of honey jelly: flat where it sits, dark at the foot, lit through at the edge away from the light
  const body=[];for(let i=0;i<=28;i++){const a=Math.PI+i/28*Math.PI;body.push([Math.cos(a)*rx*(1-.06*Math.sin(a)**2),y+Math.sin(a)*ry]);}
  for(let i=0;i<=12;i++){const u=i/12,a=u*Math.PI;body.push([Math.cos(a)*rx*(1+.04*Math.sin(a)),y+Math.sin(a)**.55*ry*.8+(i%2&&i>1&&i<11?2.4:0)]);}
  shape(p,body,(x,Y)=>{const nx=x/rx,ny=(Y-y)/ry,d=Math.hypot(nx,ny*(ny>0?1.15:1)),l=-nx*.55-ny*.75;
    if(d>.93)return l>-.1?C[4]:C[2];if(d>.84&&l<-.35)return C[3];
    return l>.5?C[3]:l>-.22?C[2]:l>-.62?C[1]:C[2];},C[0]);
  // what it has swallowed hangs in it: a sword, a bone, coins, all softened by the jelly
  const sink=R("#8e4a30","#b8682e","#d88c34","#eeb448","#fbd878"),g=Math.sin(ph*TAU)*1.4;
  tube(p,[[15,-17+g],[25,-28+g]],1.7,sink,{tone:3,ink:sink[0]});tube(p,[[16,-23+g],[20,-18+g]],1.2,sink,{tone:3,ink:sink[0]});
  tube(p,[[-25,-11-g],[-16,-8-g]],1.4,sink,{tone:3});for(const [x,Y] of[[-26,-13],[-26,-9],[-15,-10],[-15,-6]])ball(p,x,Y-g,2,2,sink,{tone:1});
  for(const [x,Y,r] of[[20,-8,3],[-22,-24,2.4],[9,-7,2.2]])ball(p,x,Y+g*.6,r,r,sink,{tone:1});
  for(let i=0;i<5;i++){const u=(ph+i/5)%1,x=(rand(i,4,4)-.5)*44;p.ring(x+Math.sin(u*TAU)*1.5,y+ry*.55-u*ry*1.1,1.5+(i%3)*.7,1,C[4]);}
  // the wet shine
  const hx=-rx*.46,hy=y-ry*.52;shape(p,[[hx-9,hy+7],[hx-6,hy-1],[hx+3,hy-7],[hx+10,hy-8],[hx+6,hy-2],[hx-1,hy+3],[hx-5,hy+9]],WHITE,0);ball(p,hx-9,hy+13,2,2.4,R("#fff","#fff","#fff","#fff","#fff"),{ink:0});
  if(!back){
    const fx=side*9,fy=y+3;for(const a of[-1,1]){const w=side&&a===-side?.8:1,ex=fx+a*9.5*w;ball(p,ex,fy,4.4*w,5.6,R("#2c1220","#3a1828","#3a1828","#54243a","#54243a"));p.rect(Math.round(ex)-2,fy-4,2,3,WHITE);p.px(Math.round(ex)+1,fy+2,CAPE[4]);tube(p,[[ex-a*5,fy-8.5],[ex+a*4,fy-10]],1.2,C,{tone:-0,ink:C[0]});p.ellipse(ex+a*7,fy+7,3.4,1.8,CAPE[4]);}
    const m=2+beat*4;shape(p,[[fx-6,fy+6],[fx+6,fy+6],[fx+4,fy+8+m],[fx-4,fy+8+m]],(x,Y)=>Y>fy+7+m*.5?CAPE[3]:hex("#3a1828"),C[0]);p.rect(fx-4,fy+6,2,2,WHITE);p.rect(fx+2,fy+6,2,2,WHITE);
  }
  // drips at the skirt, a pair of courtiers, the crown sunk a little into the top
  for(const a of[-1,1]){const h=Math.abs(Math.sin((ph+(a>0?.3:0))*TAU))*6,x=a*39,w=5.4-h*.12;ball(p,x,-3.4-h,w,4+h*.15,C);if(!back)for(const k of[-1,1])p.rect(Math.round(x+k*1.8+side)-(k<0?1:0),Math.round(-4-h),1,2,INK);}
  crown(p,side*2,y-ry+4,13);
}
const makers={"stone-titan":titan,"lava-titan":titan,"ice-giant":titan,"crystal-golem":titan,"fire-dragon":dragon,"frost-dragon":dragon,"ancient-demon":demon,
  "ancient-tree-guardian":treeGuardian,"dark-wizard":wizard,"desert-pharaoh":pharaoh,"skeleton-king":skeletonKing,"goblin-king":goblinKing,
  "giant-spider":spider,"sand-worm-queen":wormQueen,"slime-king":slimeKing};
export function drawBoss(p,id,C,s){makers[id](p,id,C,s);}
