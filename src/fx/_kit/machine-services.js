import { ramp, TAU } from "../../core/index.js";
import { CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, wave } from "./art.js";
import { ball, gem, shape, slab, solid, tube } from "./forge.js";
import { coinSpin } from "./fx-bits.js";
import { COPPER, INDUSTRIAL, machine } from "./machine.js";
import { AMBER, bulb, BRICK, cab, cog, drum, footing, IRON, mouth, rivets, smoke, spoked, table } from "./machine-art.js";
import { twinkle } from "./sprite.js";

const CU=ramp(COPPER);
/** A round glass flask, filled to v (0 to 1) with something in ramp L. */
function flask(p,x,y,r,L,v,neck=5){
  tube(p,[[x,y-r+1],[x,y-r-neck]],1.8,STEEL,{tone:3});
  ball(p,x,y,r,r,STEEL,{mark:(nx,ny)=>{const d=Math.hypot(nx,ny);if(Math.hypot(nx+.42,ny+.45)<.2)return CREAM[4];return ny>1-2*v?(ny<1-2*v+.2?L[4]:nx+ny>.7?L[1]:L[2]):d>.86?STEEL[4]:WATER[1];}});
}
function bottle(p,x,y,L){drum(p,x,y,2.8,6,L);tube(p,[[x,y-6],[x,y-9]],1.2,L);p.rect(x-1,y-11,2,2,WOOD[3]);}

export const alchemyStation = machine("Alchemy station","A copper still over a burner drips into flasks on a cluttered bench.",VIOLET,(p,C,t,o)=>{
  table(p,54,14,WOOD,9);
  const y=-18;
  flask(p,-14,y-9,8.4,C,.55+.05*wave(t,2),6);
  for(const a of[-1,1])tube(p,[[-14+a*6,y-5],[-14+a*8,y+2]],1,IRON);if(o.active){ball(p,-14,y,2.4,3,WATER,{bias:.3});p.glow(-14,y,7,WATER[4],.4);}
  tube(p,[[-14,y-23],[-9,y-27],[1,y-22],[5,y-14]],u=>2.4-u*.8,CU);
  flask(p,6,y-4,5.8,LEAF,.5,4);
  bottle(p,16,y+2,RED);bottle(p,22,y+3,WATER);
  slab(p,[[-6,y+2],[-3,y-1],[2,y+3],[-1,y+6]],CREAM,{w:.8,tone:3});
  if(o.active){for(let i=0;i<4;i++){const u=(t+i/4)%1;p.circle(-17+(i*3)%7,y-7-u*8,i%2?1:.6,C[4]);}smoke(p,6,y-13,t,2,LEAF,3,10);}
});

export const enchantingTable = machine("Enchanting table","A book of spells floats open over a runed altar between two crystals.",VIOLET,(p,C,t,o)=>{
  footing(p,50,STEEL,5,7);
  cab(p,0,-3,34,12,8,C,"plate",RED);p.rect(-15,-20,30,1,GOLD[3]);
  for(const [i,x] of[-10,0,10].entries()){const c=o.active&&wave(t,1,i/3)>-.3?C[4]:C[1];p.rect(x-1,-11,2,5,c);p.rect(x-2+(i%2)*2,-10+i,2,1,c);if(c===C[4])p.glow(x,-9,5,C[4],.3);}
  for(const x of[-21,21]){drum(p,x,-3,3.4,12,STEEL,{rings:[9],M:GOLD});const y=-24+Math.round(wave(t,1,x>0?.5:0));if(o.active)p.glow(x,y,9,C[4],.4);
    shape(p,[[x,y-8],[x+4,y-2],[x,y+6],[x-4,y-2]],(X,Y)=>X<x-1?C[4]:X<x+1.4?(Y<y?C[4]:C[3]):C[2],C[0]);}
  const y=-31+Math.round(1.6*wave(t));if(o.active)p.glow(0,y,17,GOLD[3],.35);
  shape(p,[[-15,y-4],[0,y+1],[15,y-4],[15,y+6],[0,y+10],[-15,y+6]],RED[2],RED[0]);
  for(const a of[-1,1])shape(p,[[0,y],[a*6,y-5],[a*13,y-5],[a*13,y+4],[a*6,y+4],[0,y+8]],(X,Y)=>{const v=Math.floor(Y-y+20+Math.abs(X)*.2)%3;return v===0&&Math.abs(X)>3&&Math.abs(X)<11?CREAM[1]:a<0?CREAM[4]:CREAM[3];},CREAM[0]);
  if(o.active)for(let i=0;i<4;i++){const u=(t+i/4)%1;twinkle(p,Math.sin(i*2.4+u*2)*12,y-4-u*12,1.8*Math.sin(u*Math.PI),GOLD[3],GOLD[4]);}
});

export const cookingStation = machine("Cooking station","A tiled brick range with a bubbling stew pot, a frying pan and a lit oven.",BRICK,(p,C,t,o)=>{
  if(o.active)smoke(p,-9,-36,t,3,CREAM,4,14);
  cab(p,0,2,48,19,11,C,"brick",STEEL);
  p.rect(-23,-17,46,3,CREAM[3]);for(let x=-20;x<23;x+=5)p.rect(x,-17,1,3,CREAM[1]);
  mouth(p,-9,2,15,13,t,o.active,STEEL,2);
  slab(p,[[5,-11],[19,-11],[19,-1],[5,-1]],IRON,{w:1.2});p.rect(8,-8,8,1,STEEL[4]);
  drum(p,-9,-21,10,11,RED,{rings:[8],M:RED,lid:(nx,ny)=>nx*nx+ny*ny<.74?(o.active&&Math.sin(nx*9+t*TAU*2)*Math.cos(ny*7-t*TAU)>.55?GOLD[4]:Math.sin(nx*7+3)*Math.cos(ny*8)>.6?LEAF[3]:AMBER[2]):0});
  for(const a of[-1,1])tube(p,[[-9+a*10,-29],[-9+a*13,-28],[-9+a*10,-25]],1.2,IRON);
  tube(p,[[-6,-32],[0,-42]],1.2,WOOD);
  p.ellipse(12,-22,8.6,3.8,IRON[0]);p.ellipse(12,-23,7.4,2.8,IRON[2]);p.ellipse(11,-23,4,1.8,CREAM[4]);p.ellipse(11,-23,1.7,1,GOLD[3]);tube(p,[[19,-22],[27,-25]],1.4,WOOD);
});

export const brewingStation = machine("Brewing station","A great oak cask on a cradle fills mugs and bottles from a brass tap.",WOOD,(p,C,t,o)=>{
  table(p,56,11,C,9);
  for(const x of[-17,7])shape(p,[[x-4,-13],[x+4,-13],[x+2,-20],[x-2,-20]],C[1],C[0]);
  // the cask lies end on: staves round it, a hoop, boards across the head
  ball(p,-5,-28,17,15.6,C,{mark:(nx,ny)=>{const d=Math.hypot(nx,ny),l=-nx*.6-ny*.8;if(d>.86)return C[l>.3?4:l>-.4?2:1];if(d>.72)return STEEL[l>.3?4:l>-.4?2:1];if(d>.66)return C[0];return Math.floor(nx*17+60)%6===0?C[1]:Math.floor(nx*17+60)%6===1?C[4]:Math.abs(ny)<.1?C[2]:C[3];}});
  tube(p,[[-5,-20],[-5,-15]],1.7,GOLD);tube(p,[[-8,-21],[-2,-21]],1.2,GOLD);
  drum(p,-5,-9,3.4,5,CREAM,{lid:()=>GOLD[4]});
  bottle(p,14,-12,WATER);bottle(p,20,-11,LEAF);bottle(p,25,-13,RED);
  tube(p,[[7,-38],[14,-40],[16,-32],[14,-26]],1.4,CU);
  if(o.active){p.rect(-5,Math.round(-15+((t*3)%1)*3),1,2,GOLD[4]);for(let i=0;i<3;i++){const u=(t+i/3)%1;p.circle(-6+i*2,-15-u*4,.7*(1-u)+.4,CREAM[4]);}}
});

export const fishTrap = machine("Fish trap","A woven wicker trap floats in a pool, a fish inside and a float on its line.",WOOD,(p,C,t)=>{
  const y=-7+Math.round(wave(t));
  p.ellipse(0,1,30,9,WATER[0]);p.ellipse(0,1,29,8.2,WATER[2]);p.ellipse(-2,0,24,5.6,WATER[1]);
  for(const k of[0,.5]){const u=(t+k)%1;p.ellipse(0,1,22+u*7,6+u*2,(d)=>d>.95?WATER[u<.6?4:3]:0);}
  tube(p,[[-14,y],[10,y]],9.6,C,{band:(q,l)=>{const a=Math.floor(q+20),b=Math.floor((l+1)*8);if(q%10<1.6)return C[l>.2?4:l>-.4?3:1];return (Math.floor(a/2)+Math.floor(b/2))%2?0:C[1];}});
  // the mouth: a funnel narrowing into the dark
  ball(p,14,y,6.4,9.6,C,{mark:(nx,ny)=>{const d=Math.hypot(nx,ny);return d<.36?IRON[0]:d>.78?0:Math.floor((Math.atan2(ny,nx)/TAU+1)*14)%2?C[1]:C[2];}});
  const f=Math.round(3*wave(t));shape(p,[[-13+f,y+1],[-8+f,y-3],[-2+f,y+1],[2+f,y-2],[2+f,y+4],[-2+f,y+1.6],[-8+f,y+5]],(X,Y)=>Y<y+.6?STEEL[4]:STEEL[3],STEEL[0]);p.px(-10+f,y,IRON[0]);
  ball(p,25,y+6,3.6,3.6,CREAM,{mark:(nx,ny)=>ny<0?RED[nx<0?3:2]:0});p.rect(25,y+1,1,2,IRON[0]);
  for(const [x,h] of[[-27,9],[-24,13],[28,8]]){p.line(x,2,x+(x>0?-1:1),2-h,LEAF[3]);p.px(x+(x>0?-1:1),1-h,LEAF[4]);}
});

export const recyclingMachine = machine("Recycling machine","A green shredder draws scrap off a hopper, sorts it and fills crates.",LEAF,(p,C,t,o)=>{
  footing(p,54,IRON,4,6);
  for(const [x,y,L] of[[-13,-42,STEEL],[-6,-43,RED],[1,-42,WATER]])slab(p,[[x-3,y-3],[x+3,y-4],[x+4,y+4],[x-3,y+4]],L,{w:1});
  shape(p,[[-20,-42],[8,-42],[4,-31],[-16,-31]],(x,y)=>y<-40.5?STEEL[4]:x<-12?STEEL[3]:x>2?STEEL[1]:STEEL[2],STEEL[0]);
  cab(p,-6,-2,36,25,6,C,"plate");
  slab(p,[[-21,-25],[9,-25],[9,-18],[-21,-18]],IRON,{w:1,face:IRON[0]});for(let i=0;i<4;i++)cog(p,-17+i*7.4,-21.5,2.5,STEEL,t*(i%2?1:1),5,i%2?-1:1);
  // three arrows chasing round
  for(let i=0;i<3;i++){const a=i/3*TAU-1.2,q=(k,r)=>[-6+Math.cos(a+k)*r,-9+Math.sin(a+k)*r];tube(p,[q(0,5),q(.55,5),q(1.1,5)],1.1,CREAM,{ink:0,tone:3});shape(p,[q(1,2.4),q(1,7.8),q(1.75,5)],CREAM[4],0);}
  cab(p,20,3,15,10,6,WOOD,"boards");for(const [x,y,L] of[[16,-10,STEEL],[20,-11,WATER],[24,-10,GOLD]])ball(p,x,y,2.6,2.4,L);
  slab(p,[[10,-17],[13,-17],[20,-13],[18,-11]],STEEL,{w:.8});
  if(o.active){const u=(t*2)%1;p.rect(Math.round(12+u*7),Math.round(-17+u*4),2,2,[STEEL,WATER,GOLD][Math.floor(t*2)%3][4]);}
  bulb(p,9,-13,o.active,GOLD);rivets(p,[[-22,-5],[8,-5]],C);
});

export const bank = machine("Bank","A stone strongroom: a round vault door between columns under a coin pediment.",STEEL,(p,C)=>{
  footing(p,56,C,5,6);cab(p,0,-3,46,29,4,CREAM,"stone",C);
  shape(p,[[-28,-32],[0,-47],[28,-32]],(x,y)=>y>-34||-(y+47)*0+Math.abs(x)*.536>(y+47)-3?CREAM[x<0?4:3]:CREAM[2],CREAM[0]);
  cab(p,0,-29,56,4,2,CREAM);
  coinSpin(p,0,-37,0,4,GOLD);
  for(const a of[-1,1]){drum(p,a*20,-4,3.4,25,CREAM);slab(p,[[a*20-5,-31],[a*20+5,-31],[a*20+5,-28],[a*20-5,-28]],CREAM,{w:1,tone:3});slab(p,[[a*20-5,-6],[a*20+5,-6],[a*20+5,-2],[a*20-5,-2]],CREAM,{w:1,tone:3});}
  ball(p,0,-15,13,12.6,C,{mark:(nx,ny)=>{const d=Math.hypot(nx,ny),l=-nx-ny,a=Math.floor((Math.atan2(ny,nx)/TAU+1)*24);if(d>.84)return GOLD[l>.4?4:l>-.5?3:2];if(d>.78)return C[0];if(d>.6)return a%3===0?C[4]:C[1];return C[l>.4?4:l>-.2?3:2];}});
  spoked(p,0,-15,6,GOLD,.1,5,1.6);
},{moving:false});

export const coinMint = machine("Coin mint","A screw press strikes coins that roll out into a chest.",AMBER,(p,C,t,o)=>{
  footing(p,54);const s=o.active?Math.round(3+3*wave(t,2)):0;
  for(const a of[-1,1])cab(p,a*13-5,-4,6,30,4,C,"plate");
  drum(p,-5,-6,8,5,STEEL);
  tube(p,[[-5,-44],[-5,-23+s]],2.4,STEEL,{band:(q,l)=>Math.floor(q+l*1.4)%3===0?STEEL[1]:0});
  slab(p,[[-11,-25+s],[1,-25+s],[-1,-17+s],[-9,-17+s]],STEEL,{w:1.4});
  cab(p,-5,-32,36,5,4,C,"plate");
  const a=o.active?wave(t,2):.3;tube(p,[[-5-15,-44-2*a],[-5+15,-44+2*a]],1.6,IRON);for(const k of[-1,1])ball(p,-5+k*15,-44+k*2*a,3,3,RED);
  p.ellipse(-5,-13,4.4,1.8,GOLD[0]);p.ellipse(-5,-13.4,3.6,1.2,GOLD[4]);
  cab(p,20,3,17,8,6,WOOD,"boards");for(const [x,y] of[[15,-8],[20,-9],[25,-8],[18,-11],[23,-11]])coinSpin(p,x,y,0,2.8,GOLD);
  if(o.active){const u=(t*2)%1;coinSpin(p,-1+u*20,-15-Math.sin(u*Math.PI)*8+u*3,u*6,2.8,GOLD);}
});

export const repairStation = machine("Repair station","A mechanic's bench: a pegboard of tools, a vise with a gear in it and a work lamp.",INDUSTRIAL,(p,C,t,o)=>{
  cab(p,0,-13,46,27,2,WOOD,"planks");
  // on the pegs: a wrench, a hammer, a screwdriver
  tube(p,[[-17,-33],[-11,-22]],1.6,STEEL);ball(p,-18,-34,3,3,STEEL);p.rect(-19,-37,2,3,WOOD[2]);
  tube(p,[[-4,-34],[-4,-22]],1.3,WOOD);slab(p,[[-9,-37],[1,-37],[1,-33],[-9,-33]],STEEL,{w:1});
  tube(p,[[5,-36],[5,-31]],1.8,RED);p.rect(5,-30,1,7,STEEL[4]);
  table(p,54,13,C,8);
  tube(p,[[19,-18],[22,-33],[13,-41]],1.3,IRON);shape(p,[[8,-42],[14,-45],[17,-39],[8,-35]],(x,y)=>x+y<-29?RED[3]:RED[2],RED[0]);
  if(o.active){p.glow(8,-30,14,GOLD[3],.3+.06*wave(t));p.rect(9,-37,4,2,GOLD[4]);}
  cog(p,1,-22,4.4,GOLD,t,7);slab(p,[[-8,-22],[-4,-22],[-4,-14],[-8,-14]],STEEL,{w:1});slab(p,[[6,-22],[10,-22],[10,-14],[6,-14]],STEEL,{w:1});slab(p,[[-10,-16],[13,-16],[13,-13],[-10,-13]],STEEL,{w:1,tone:1});
  tube(p,[[10,-19],[16,-19]],1.2,IRON);
  cab(p,-18,-15,11,6,4,RED);p.rect(-19,-19,3,1,GOLD[4]);
  if(o.active)for(let i=0;i<3;i++){const u=(t*2+i/3)%1;if(u<.5)p.rect(Math.round(1+(i-1)*u*16),Math.round(-26-u*8+u*u*22),1,1,GOLD[4]);}
});

export const teleporter = machine("Teleporter","A stone ring on a stepped dais holds a slowly turning violet gate.",VIOLET,(p,C,t,o)=>{
  drum(p,0,3,27,4,STEEL);drum(p,0,-2,21,3,C);
  const cx=0,cy=-26,R=21;
  if(o.active)p.glow(cx,cy,28,C[3],.4);
  solid(p,cx-R,cy-R,cx+R,cy+R,(x,y)=>{
    const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx)/TAU+1;if(d>=R)return 0;
    if(d>R-5.4){const k=(a*12)%1,l=(-dx*.6-dy*.8)/d;if(k<.09)return STEEL[1];return d>R-1.4||d<R-4.4?STEEL[l>.1?4:2]:STEEL[l>.45?4:l>-.35?3:2];}
    if(!o.active)return IRON[d<R-7?0:1];
    // arms of light winding into the middle
    const s=((a*3+d*.13+t*2)%1+1)%1;return d<3?CREAM[4]:s<.16?CREAM[4]:s<.34?C[4]:s<.6?C[3]:s<.85?C[2]:C[1];},STEEL[0]);
  for(let i=0;i<6;i++){const a=(i/6)*TAU-Math.PI/2;gem(p,cx+Math.cos(a)*(R-2.8),cy+Math.sin(a)*(R-2.8),2.8,o.active?[C,WATER][i%2]:IRON);}
  for(const a of[-1,1])cab(p,a*17,0,9,10,4,STEEL,"stone");
  if(o.active)for(let i=0;i<5;i++){const u=(t+i/5)%1,a=i*2.5;twinkle(p,Math.cos(a)*(25-u*4),-8-u*34,1.9*Math.sin(u*Math.PI),C[3],C[4]);}
});
