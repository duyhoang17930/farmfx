import { CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, wave } from "./art.js";
import { ramp, TAU } from "../../core/index.js";
import { ball, glint, shape, slab, solid, tube } from "./forge.js";
import { COPPER, INDUSTRIAL, machine } from "./machine.js";
import { AMBER, bulb, cab, drum, footing, gauge, IRON, mouth, rivets, smoke, spoked, stack } from "./machine-art.js";
import { nugget } from "./fx-bits.js";

const CU=ramp(COPPER);
/** A stand of ripe wheat or sprouts to work on. */
function crop(p,x,y,h,ripe){for(const [d,k] of[[-2,.8],[0,1],[2,.75]]){p.line(x,y,x+d,y-h*k,LEAF[ripe?3:2]);if(ripe){p.rect(x+d-1,y-h*k-2,2,3,GOLD[3]);p.px(x+d-1,y-h*k-3,GOLD[4]);}else p.px(x+d,y-h*k-1,LEAF[4]);}}

export const powerGenerator = machine("Power generator","A petrol generator: copper windings in a frame, a cooling fan and a tank on top.",INDUSTRIAL,(p,C,t,o)=>{
  const j=o.active?Math.round(.5+.5*wave(t,6)):0;
  if(o.active)smoke(p,-18,-37,t,5,CREAM,3,9);
  footing(p,50,IRON,4,5);
  tube(p,[[-18,-20-j],[-18,-35-j]],2,IRON);
  cab(p,0,-2,42,20-j,7,C,"plate");
  tube(p,[[-9,-30-j],[11,-30-j]],5.4,RED,{band:(q,l)=>q<1.5||q>18.5?RED[1]:0});ball(p,1,-35-j,2.4,1.8,STEEL);
  slab(p,[[-18,-20],[1,-20],[1,-6],[-18,-6]],IRON,{w:1,face:IRON[0]});
  for(let i=0;i<5;i++)tube(p,[[-15+i*3.4,-17],[-15+i*3.4,-9]],1.7,CU,{ink:0,band:q=>Math.floor(q)%2?CU[1]:0});
  spoked(p,11,-13,7.4,STEEL,t*2,5);bulb(p,18,-4,o.active,LEAF);
});

export const steamGenerator = machine("Steam generator","A riveted brass boiler on its cradle with a firebox, flywheel and steam dome.",AMBER,(p,C,t,o)=>{
  if(o.active)smoke(p,-13,-43,t,6);
  footing(p,52);stack(p,-13,-27,3.8,14);
  drum(p,5,-29,4,5,C);tube(p,[[5,-36],[5,-38]],1.5,RED);
  tube(p,[[-13,-18],[12,-18]],12,C,{band:(q,l)=>{const s=(q%12.5+12.5)%12.5;return s<2&&q>0?IRON[l>.3?3:l>-.3?2:1]:0;}});
  ball(p,14,-18,8.6,11,C);
  mouth(p,-7,0,13,12,t,o.active,IRON,7);
  gauge(p,1,-24,3.6,o.active?.3+.4*wave(t):-.8);
  spoked(p,17,-9,9,RED,t,6,2.2);const a=t*TAU;tube(p,[[4,-10+Math.sin(a)],[17+Math.cos(a)*5,-9+Math.sin(a)*5]],1.3,STEEL);
});

export const solarPanel = machine("Solar panel","A tilted blue panel in an aluminium frame, turned to the sun on a braced post.",WATER,(p,C,t,o)=>{
  footing(p,26,STEEL,3,4);tube(p,[[0,-2],[0,-18]],3,STEEL);for(const a of[-1,1])tube(p,[[a*2,-6],[a*13,-15]],1.4,STEEL);
  const Q=[[-26,-12],[-20,-39],[24,-39],[28,-12]],cell=ramp(["#1f2c4e","#2c4a7c","#3f70a8","#6ba6cc","#c2e6ea"]),u=(t*1.6)%1.6;
  slab(p,Q,STEEL,{w:2,tone:3,face:(x,y)=>{
    const v=(y+39)/27,l=-20-6*v,r=24+4*v,k=(x-l)/(r-l),a=(k*6)%1,b=(v*4)%1;
    if(a<.155||b<.2)return cell[0];const s=k+v*.35-u+.2;
    return o.active&&s>0&&s<.1?cell[4]:(k+v*.5)%1<.22?cell[3]:b<.3?cell[3]:cell[2];}});
  slab(p,[[-6,-9],[6,-9],[6,-2],[-6,-2]],IRON,{w:1});bulb(p,0,-6,o.active,LEAF);
});

export const batteryStation = machine("Battery station","Three glass cells charge in a cradle, bridged by copper bars.",VIOLET,(p,C,t,o)=>{
  footing(p,54,IRON,5,7);
  for(const [i,x] of[-17,0,17].entries()){
    const f=o.active?.62+.3*wave(t,1,i*.2):.25;
    drum(p,x,-4,7,24,C,{rings:[0,21],M:STEEL});
    slab(p,[[x-4,-23],[x+4,-23],[x+4,-7],[x-4,-7]],IRON,{w:1,face:(X,Y)=>{const v=(-8-Y)/14;return v<f?(Math.floor(Y+60)%4===0?LEAF[1]:X<x-1?LEAF[4]:LEAF[3]):IRON[0];}});
    if(o.active)p.glow(x,-13,9,LEAF[3],.28);
    drum(p,x,-29,2.6,3,CU);
  }
  for(const x of[-8.5,8.5])tube(p,[[x-8,-33],[x-4,-36],[x+4,-36],[x+8,-33]],1.4,CU);
  if(o.active){const k=Math.floor(t*12)%6;if(k<2)glint(p,k?8:-9,-38,2,GOLD[4]);}
});

export const miningDrill = machine("Mining drill","A derrick drives a turning auger into a bed of ore.",AMBER,(p,C,t,o)=>{
  const d=Math.round(2+2*wave(t));
  for(const [x,y,s] of[[-12,0,3.6],[11,1,3.8],[-3,3,3],[5,-3,3]])nugget(p,x,y,s,x>8?GOLD:STEEL,x);
  for(const a of[-1,1])tube(p,[[a*9,-44],[a*21,1]],2.2,IRON);
  for(const y of[-36,-10]){const w=9+(y+44)*.267;tube(p,[[-w,y],[w,y]],1.5,IRON);}
  solid(p,-6,-19+d,6,2,(x,y)=>{const v=(y+19-d)/20,w=5.6*(1-v*.86);if(v<0||v>1||Math.abs(x)>w)return 0;const s=((y+x*.55-(o.active?t*36:0))%4+4)%4;return s<1.2?STEEL[1]:x<-w*.3?STEEL[4]:x<w*.4?STEEL[3]:STEEL[2];},STEEL[0]);
  drum(p,0,-18+d,9,14,C,{rings:[2,11],M:IRON});p.rect(-4,-27+d,8,1,C[1]);p.rect(-4,-25+d,8,1,C[1]);
  cab(p,0,-41,24,4,5,IRON);tube(p,[[0,-41],[0,-36+d]],1.4,STEEL);
  bulb(p,13,-33,o.active);
  if(o.active)for(let i=0;i<4;i++){const u=(t*2+i/4)%1,a=i%2?1:-1;p.rect(a*(4+u*11),Math.round(-1-Math.sin(u*Math.PI)*9),u<.6?2:1,u<.6?2:1,STEEL[3]);}
});

export const miningRod = machine("Mining rod","A coil-wound copper mast holds a crystal that sends pulses into the ground.",COPPER,(p,C,t,o)=>{
  if(o.active)for(const k of[0,.5]){const u=(t+k)%1,r=10+u*14;p.ellipse(0,1,r,r*.34,(d)=>d>1-.2*(1-u)?VIOLET[u<.6?4:3]:0);}
  drum(p,0,0,12,4,STEEL);drum(p,0,-5,7,4,C);
  tube(p,[[0,-8],[0,-32]],2,C);tube(p,[[0,-11],[0,-25]],3.6,C,{band:(q,l)=>Math.floor(q+l*1.2)%3===0?C[0]:0});
  for(const a of[-1,1])tube(p,[[0,-29],[a*7,-32],[a*7.5,-40]],u=>2-u*1.2,C);
  const y=-41+Math.round(wave(t)),b=[[0,y-9],[5,y-2],[3,y+6],[-3,y+6],[-5,y-2]];
  if(o.active)p.glow(0,y,15,VIOLET[4],.4+.15*wave(t,2));
  shape(p,b,(X,Y)=>X<-1.4?VIOLET[4]:X<1.6?(Y<y-1?VIOLET[4]:VIOLET[3]):VIOLET[2],VIOLET[0]);
});

export const autoHarvester = machine("Auto harvester","A harvester cab on treaded wheels sweeps a reel through standing wheat.",AMBER,(p,C,t,o)=>{
  if(o.active)smoke(p,-19,-38,t,8,CREAM,3,8);
  for(const x of[21,27])crop(p,x,3,13,true);
  tube(p,[[-19,-24],[-19,-36]],1.8,IRON);
  cab(p,-8,-7,28,13,8,C,"plate");
  // the cab: glass all round under a flat roof
  cab(p,-5,-26,15,10,3,C,(u,v)=>u>1&&u<13&&v>1&&v<9?(u+v<9?WATER[4]:WATER[2]):0,RED);
  tube(p,[[5,-13],[14,-9]],2,IRON);
  spoked(p,-15,-5,7.4,IRON,t,6,3);spoked(p,1,-3,5.4,IRON,t,5,2.4);
  const y=-7;for(let i=0;i<5;i++){const a=t*TAU+i/5*TAU;tube(p,[[15,y],[15+Math.cos(a)*8,y+Math.sin(a)*8]],.8,STEEL);slab(p,[[13+Math.cos(a)*8,y+Math.sin(a)*8-1],[17+Math.cos(a)*8,y+Math.sin(a)*8-1],[17+Math.cos(a)*8,y+Math.sin(a)*8+1],[13+Math.cos(a)*8,y+Math.sin(a)*8+1]],RED,{w:.5});}
  ball(p,15,y,3,3,GOLD);bulb(p,4,-17,o.active);
  if(o.active)for(let i=0;i<4;i++){const u=(t*2+i/4)%1;p.rect(Math.round(15-u*16),Math.round(-14-Math.sin(u*Math.PI)*8),2,1,GOLD[3+(i%2)]);}
});

export const autoCollector = machine("Auto collector","A brass horn draws loose items down into a strapped bin.",INDUSTRIAL,(p,C,t,o)=>{
  cab(p,-4,2,36,19,9,C,"plate");for(const x of[-16,6])p.rect(x,-16,3,17,IRON[1]);rivets(p,[[-15,-13],[-15,-3],[7,-13],[7,-3]]);
  slab(p,[[-10,-13],[3,-13],[3,-5],[-10,-5]],IRON,{w:1,face:(x,y)=>Math.floor(y+40)%3===0?IRON[0]:IRON[2]});
  // the horn stands on the lid and opens toward the sky
  tube(p,[[-4,-22],[-4,-27]],4,GOLD);
  drum(p,-4,-27,6,9,GOLD,{taper:-1.3,lid:(nx,ny)=>{const d=Math.hypot(nx,ny);if(d>.8)return 0;return o.active&&Math.sin(d*11+Math.atan2(ny,nx)+t*TAU*2)>.5?WATER[3]:d<.4?IRON[0]:IRON[1];}});
  if(o.active)for(let i=0;i<4;i++){const u=(t+i/4)%1,a=u*7+i*1.57,r=13*(1-u);p.rect(Math.round(-4+Math.cos(a)*r),Math.round(-39-(1-u)*7+Math.sin(a)*r*.3),2,2,[LEAF[4],GOLD[4],RED[3],WATER[4]][i]);}
  drum(p,20,1,6,10,WOOD,{rings:[1,8],M:IRON,wood:true,lid:(nx,ny)=>nx*nx+ny*ny<.7?(nx<0?LEAF[3]:RED[3]):0});
  bulb(p,9,-20,o.active,LEAF);
});

export const autoPlanter = machine("Auto planter","A green seed hopper on wheels drops grain into fresh furrows.",LEAF,(p,C,t,o)=>{
  for(const x of[-12,0,12])p.ellipse(x,3,5,1.6,WOOD[1]);for(const x of[-25,25])crop(p,x,4,6,false);
  for(const x of[-12,0,12]){tube(p,[[x,-11],[x,-1]],1.7,STEEL);shape(p,[[x-2,-3],[x+2,-3],[x,2]],STEEL[3],STEEL[0]);}
  cab(p,0,-8,38,9,6,C,"plate");
  drum(p,0,-21,8,13,C,{taper:-.75,rings:[10],M:GOLD,lid:(nx,ny)=>{const d=nx*nx+ny*ny;return d<.72?(Math.sin(nx*17)*Math.cos(ny*9)>.2?GOLD[4]:GOLD[3]):0;}});
  for(const x of[-20,20])spoked(p,x,-6,8,RED,t,6,2.6);
  if(o.active)for(let i=0;i<3;i++){const u=(t*2+i/3)%1;p.rect(-12+i*12+2,Math.round(-6+u*8),1,2,GOLD[4]);}
  bulb(p,0,-12,o.active);
});

export const autoFeeder = machine("Auto feeder","A roofed grain silo tips feed into a long wooden trough.",WOOD,(p,C,t,o)=>{
  cab(p,0,-6,26,23,5,C,"planks");
  slab(p,[[-19,-28],[-12,-41],[12,-41],[19,-28]],RED,{w:1.4,face:(x,y)=>Math.floor(y+60)%4===0?RED[1]:Math.floor(x+60+(Math.floor(y/4)%2)*3)%6===0?RED[1]:RED[2]});
  slab(p,[[-5,-24],[5,-24],[5,-16],[-5,-16]],STEEL,{w:1,face:(x,y)=>y>-21+wave(t)?GOLD[3]:WATER[1]});
  cab(p,0,-8,12,5,3,IRON);
  cab(p,0,3,52,6,9,C,"boards");p.ellipse(0,-8,22,3.4,C[0]);p.ellipse(0,-7.6,20,2.6,(d,a)=>Math.sin(a*9+d*14)>.1?GOLD[3]:GOLD[2]);
  if(o.active)for(let i=0;i<6;i++){const u=(t*2+i/6)%1;p.rect(-4+(i*5)%8,Math.round(-13+u*5),1,2,GOLD[3+(i%2)]);}
});

export const roboticArm = machine("Robotic arm","A two-jointed arm on a turntable swings between stations and works its gripper.",AMBER,(p,C,t)=>{
  footing(p,40,IRON,4,6);drum(p,-7,-4,9,5,STEEL,{rings:[2],M:GOLD});
  const e=[-7+Math.round(5*wave(t)),-33+Math.round(2*wave(t))],h=[10+Math.round(8*wave(t,1,.14)),-33+Math.round(5*wave(t,1,.35))];
  tube(p,[[-7,-12],e],u=>5-u*1.2,C,{band:(q,l)=>q%22>14&&q%22<17?IRON[1]:0});
  tube(p,[e,h],u=>3.8-u*1.2,C);tube(p,[[-4,-14],[e[0]+4,e[1]+6],[h[0]-3,h[1]+4]],1,IRON);
  ball(p,-7,-12,5,5,STEEL);ball(p,...e,4.8,4.8,STEEL);ball(p,...h,3.6,3.6,STEEL);p.px(e[0],e[1],IRON[0]);p.px(-7,-12,IRON[0]);
  const g=2.5+1.8*wave(t,2);tube(p,[h,[h[0],h[1]+6]],1.8,IRON);
  for(const a of[-1,1])tube(p,[[h[0],h[1]+6],[h[0]+a*(g+2),h[1]+8],[h[0]+a*g,h[1]+13]],1.3,STEEL);
  bulb(p,13,-3,true,LEAF);
});
