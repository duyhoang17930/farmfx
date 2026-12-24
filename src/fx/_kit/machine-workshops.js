import { CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, wave } from "./art.js";
import { TAU } from "../../core/index.js";
import { ball, shape, slab, solid, tube } from "./forge.js";
import { CERAMIC, INDUSTRIAL, machine } from "./machine.js";
import { blade, BRICK, bulb, cab, cog, drum, fire, footing, IRON, logEnd, mouth, rivets, smoke, spoked, stack, table } from "./machine-art.js";
import { nugget } from "./fx-bits.js";

export const forge = machine("Forge","A brick hearth of hot coals under an iron hood, with a leather bellows at its side.",BRICK,(p,C,t,o)=>{
  if(o.active)smoke(p,-3,-46,t,9,CREAM,4,8);
  slab(p,[[-17,-28],[11,-28],[11,-15],[-17,-15]],IRON,{w:1,face:IRON[0]});
  stack(p,-3,-36,5,10);
  shape(p,[[-22,-26],[-9,-39],[3,-39],[16,-26]],(x,y)=>y>-28?IRON[4]:x+y*.4<-23?IRON[3]:x<4?IRON[2]:IRON[1],IRON[0]);rivets(p,[[-17,-27],[-3,-27],[10,-27]],IRON);
  cab(p,-3,2,40,14,5,C,"brick");
  if(o.active)fire(p,-3,-13,11,14,t,4);
  for(const [x,k] of[[-13,0],[-8,1],[-3,2],[2,1],[7,0]])ball(p,x,-14+(x%2?1:0),3,2.4,o.active?RED:IRON,{bias:o.active?.1*k+.1*wave(t,2,x*.13):0});
  const w=2.5+2.5*wave(t,2);tube(p,[[17,-5],[21,-3]],1.8,IRON);
  shape(p,[[20,-4],[30,-9-w],[31,-6-w],[31,2],[29,3]],(x,y)=>Math.floor((y+9+w)/(13+w)*5)%2?RED[1]:RED[2],RED[0]);tube(p,[[21,-5],[30,-9-w]],1.6,WOOD);tube(p,[[21,-2],[30,3]],1.6,WOOD);
});

export const anvil = machine("Anvil","A steel anvil on an iron-banded stump, a glowing bar on its face and a hammer resting by the horn.",STEEL,(p,C)=>{
  drum(p,0,1,15,13,WOOD,{rings:[2,9],M:IRON,wood:true,lid:(nx,ny)=>{const d=Math.hypot(nx,ny);return d>.4&&d<.6?WOOD[2]:0;}});
  // a splayed foot, a waist, a thick face with the horn drawn out of it
  shape(p,[[-11,-12],[11,-12],[8,-17],[5,-18],[5,-23],[-5,-23],[-5,-18],[-8,-17]],(x,y)=>x<-3?C[3]:x>4||y>-14?C[1]:C[2],C[0]);
  shape(p,[[-18,-32],[11,-32],[20,-31],[27,-28],[19,-25],[10,-22],[-13,-22],[-18,-26]],(x,y)=>y<-29.5?C[4]:y<-26.5?C[3]:y<-24?C[2]:C[1],C[0]);
  p.rect(-15,-31,3,2,C[0]);
  tube(p,[[-8,-33],[6,-33]],1.6,RED,{tone:3,band:(q,l)=>q>3&&q<12?(l>0?GOLD[4]:GOLD[3]):0});p.glow(-1,-33,11,GOLD[3],.35);
  tube(p,[[-14,-8],[-21,4]],1.7,WOOD);slab(p,[[-21,-13],[-11,-9],[-13,-4],[-23,-8]],C,{w:1.2});
},{moving:false});

export const sawmill = machine("Sawmill","A circular saw rises through a plank bench and bites into a log.",WOOD,(p,C,t,o)=>{
  table(p,54,15,C,10);p.rect(-1,-21,22,2,C[0]);
  blade(p,4,-20,12,t*2,-18);
  const x=-15+Math.round(4*wave(t));
  tube(p,[[x-6,-18],[x+6,-18]],5.4,C,{tone:1,band:(q,l)=>Math.floor(q*.5+l*3)%4===0?C[1]:0});logEnd(p,x+7,-18,5,C);
  cog(p,-17,-3,4.4,STEEL,t);tube(p,[[-12,-3],[3,-9]],1,IRON);
  p.ellipse(15,2,9,3,GOLD[1]);p.ellipse(14,1,7,2,GOLD[3]);
  if(o.active)for(let i=0;i<7;i++){const u=(t*2+i/7)%1;p.rect(Math.round(8+u*13),Math.round(-22-Math.sin(u*2.6)*9+u*18),u<.5?2:1,1,GOLD[3+(i%2)]);}
});

export const lumberMill = machine("Lumber mill","A shingled mill roof over an upright saw, a log on the carriage and stacked boards.",WOOD,(p,C,t,o)=>{
  cab(p,0,2,56,6,10,C,"boards");
  for(const a of[-1,1])cab(p,a*21,-8,5,26,3,C,"planks");
  const s=Math.round(3*wave(t,2));
  slab(p,[[-3,-34+s],[4,-34+s],[4,-9+s*.3],[-3,-9+s*.3]],STEEL,{w:1,tone:3});for(let y=-31;y<-12;y+=3)p.rect(-5,y+s,2,2,STEEL[4]);
  const x=-9+Math.round(3*wave(t));tube(p,[[x-5,-10],[x+7,-10]],5,C,{tone:1,band:(q,l)=>Math.floor(q*.5+l*3)%4===0?C[1]:0});logEnd(p,x-6,-10,5,C);
  for(let i=0;i<3;i++)cab(p,14,-4-i*4,18,3,2,i%2?GOLD:C);
  // two slopes of shingles, the near one lit
  shape(p,[[-29,-30],[-20,-45],[20,-45],[29,-30]],(X,Y)=>{const j=Math.floor((Y+45)/4),v=(Y+45)%4,u=Math.floor(X+60+(j%2)*3)%6;return Y<-44?RED[4]:v<1?RED[1]:u===0?RED[1]:v<2?RED[3]:RED[2];},RED[0]);
  if(o.active)for(let i=0;i<4;i++){const u=(t*2+i/4)%1;p.rect(Math.round(-6-u*7),Math.round(-13+u*u*12),1,1,GOLD[4]);}
});

export const stoneCutter = machine("Stone cutter","A water-cooled blade runs along a rail through a block of pale stone.",STEEL,(p,C,t,o)=>{
  footing(p,54,C,7,9);
  cab(p,5,-7,26,11,7,CREAM,"stone");
  for(const a of[-1,1])cab(p,a*22,-6,5,29,3,IRON);
  const x=5+Math.round(8*wave(t));p.rect(x,-25,1,9,CREAM[0]);p.rect(-6,-25,x+6,1,CREAM[0]);
  blade(p,x,-22,8,t*2,-19);
  cab(p,0,-33,52,4,4,IRON);slab(p,[[x-6,-36],[x+6,-36],[x+6,-26],[x-6,-26]],GOLD,{w:1.3});rivets(p,[[x-4,-33],[x+3,-33]],GOLD);
  nugget(p,-19,3,3,CREAM,1);nugget(p,-13,5,2,CREAM,2);
  if(o.active)for(let i=0;i<6;i++){const u=(t*3+i/6)%1;p.rect(Math.round(x-6-u*9),Math.round(-18-Math.sin(u*2.8)*6+u*9),u<.5?2:1,1,i%2?WATER[4]:CREAM[4]);}
});

export const crusher = machine("Crusher","Two toothed rollers chew ore from a hopper and spill gravel down a chute.",INDUSTRIAL,(p,C,t,o)=>{
  footing(p,52,IRON,5,6);cab(p,0,-3,44,22,6,C,"plate");
  slab(p,[[-16,-24],[16,-24],[16,-8],[-16,-8]],STEEL,{w:1.4,face:IRON[0]});
  cog(p,-7,-16,5.6,STEEL,t,8);cog(p,7,-16,5.6,STEEL,t+.06,8,-1);
  const j=o.active?Math.round(.6*wave(t,6)):0;
  for(const [x,y,s] of[[-9,-39,3.6],[8,-39,3.8],[0,-41,4]])nugget(p,x+j,y,s,x?STEEL:GOLD,x);
  shape(p,[[-23,-41+j],[-17,-38+j],[17,-38+j],[23,-41+j],[15,-27],[-15,-27]],(x,y)=>y<-36.5+j?C[4]:x<-9?C[3]:x>11?C[1]:Math.floor(x+60)%9===0?C[1]:C[2],C[0]);
  shape(p,[[-7,-8],[7,-8],[11,3],[-11,3]],(x,y)=>Math.abs(x)>6.5+(y+8)*.3?STEEL[3]:IRON[1],STEEL[0]);
  if(o.active)for(let i=0;i<6;i++){const u=(t*2+i/6)%1;p.rect(Math.round(-6+(i*5)%12),Math.round(-7+u*11),2,2,i%3?STEEL[3]:GOLD[3]);}
  bulb(p,19,-19,o.active);rivets(p,[[-20,-22],[-20,-6],[19,-6]]);
});

export const grinder = machine("Grinder","Millstones turn under a grain hopper; flour gathers in a drawer.",CERAMIC,(p,C,t,o)=>{
  cab(p,0,2,42,14,10,WOOD,"planks");
  drum(p,0,-15,16,5,STEEL);
  solid(p,-16,-31,16,-13,(x,y)=>{const nx=x/15,ny=(y+25)/5.6,d=nx*nx+ny*ny;if(d<1){const a=((Math.atan2(ny,nx)/TAU-t)*6%1+1)%1;return d<.1?IRON[0]:d>.8?STEEL[4]:a<.16?STEEL[1]:STEEL[3];}
    if(Math.abs(nx)>=1||y<-25||y>-21+Math.sqrt(1-nx*nx)*5.6)return 0;return STEEL[nx<-.6?3:nx<-.2?4:nx<.4?3:2];},STEEL[0]);
  tube(p,[[13,-25],[18,-29]],1.4,WOOD);ball(p,18,-30,2.4,2.4,RED);
  drum(p,0,-29,5,11,GOLD,{taper:-1.1,rings:[8],M:WOOD,lid:(nx,ny)=>nx*nx+ny*ny<.74?(Math.sin(nx*17)*Math.cos(ny*9)>.2?GOLD[4]:GOLD[3]):0});
  slab(p,[[-9,-9],[9,-9],[9,0],[-9,0]],WOOD,{w:1.2,tone:1});p.ellipse(0,-6,7,2.4,CREAM[4]);p.rect(-7,-5,14,2,CREAM[3]);p.rect(-2,-2,4,1,GOLD[3]);
  if(o.active)for(let i=0;i<4;i++){const u=(t*2+i/4)%1;p.rect(-5+i*3,Math.round(-14+u*7),1,1,CREAM[4]);}
});

export const loom = machine("Loom","An upright timber loom weaves a patterned teal cloth under a flying shuttle.",WOOD,(p,C,t)=>{
  for(const a of[-1,1])cab(p,a*21,2,6,42,3,C,"planks");
  tube(p,[[-19,-39],[19,-39]],3,C);tube(p,[[-19,-6],[19,-6]],3,C);
  p.rect(-15,-36,30,28,C[0]);for(let x=-14;x<15;x+=2)p.line(x,-36,x,-8,CREAM[x%4?2:3]);
  slab(p,[[-15,-21],[15,-21],[15,-4],[-15,-4]],WATER,{w:.8,face:(x,y)=>{const v=Math.floor(y+60)%8,u=Math.floor(x+60)%8;return v===0||v===7?WATER[4]:Math.abs(u-3.5)+Math.abs(v-3.5)<2.6?GOLD[3]:Math.abs(u-3.5)+Math.abs(v-3.5)<3.6?WATER[1]:WATER[2];}});
  const h=Math.round(1.5*wave(t,2));cab(p,0,-26+h,36,3,2,C);
  const x=Math.round(11*wave(t));shape(p,[[x-7,-22],[x-3,-24.5],[x+3,-24.5],[x+7,-22],[x+3,-19.5],[x-3,-19.5]],RED[3],RED[0]);p.rect(x-2,-23,4,2,CREAM[4]);
  ball(p,-23,3,4,3.6,WATER);p.line(-25,2,-21,4,WATER[4]);ball(p,-16,4,3.4,3,RED);
});

export const sewingStation = machine("Sewing station","A black and gold sewing machine stitches cloth on a treadle table.",VIOLET,(p,C,t,o)=>{
  table(p,52,17,WOOD,10);
  spoked(p,14,-5,6,IRON,t,5,1.8);slab(p,[[-10,-1+wave(t)],[4,-1-wave(t)],[4,1-wave(t)],[-10,1+wave(t)]],IRON,{w:.6});
  shape(p,[[-25,-20],[-5,-20],[-3,-14],[-8,-5],[-14,-8],[-20,-3],[-27,-9]],(x,y)=>Math.floor((x+y*.3)/4+40)%2?RED[2]:RED[3],RED[0]);
  cab(p,3,-17,28,3,4,C);
  // the arm: a post at the right, a swelling beam, the needle head
  tube(p,[[13,-21],[13,-34],[-6,-35]],u=>4.6-u*.6,C);tube(p,[[-7,-36],[-7,-27]],3.2,C);
  p.line(-3,-35,9,-35,GOLD[3]);p.line(12,-31,12,-24,GOLD[3]);p.px(3,-33,GOLD[4]);
  spoked(p,19,-33,5,GOLD,t*2,5,1.6);
  const n=o.active?Math.round(2+2*wave(t,4)):0;p.rect(-8,-25+n,1,5,STEEL[4]);p.rect(-10,-21,5,1,STEEL[3]);
  drum(p,3,-39,2.4,5,RED);drum(p,10,-39,2.4,4,LEAF);
});

export const spinningWheel = machine("Spinning wheel","A tall spoked wheel spins wool from a distaff onto a bobbin.",GOLD,(p,C,t)=>{
  for(const [x,y] of[[-18,3],[-6,3],[18,3]])tube(p,[[x*.8,-9],[x,y]],2,WOOD);
  slab(p,[[-22,-12],[24,-9],[24,-5],[-22,-8]],WOOD,{w:1.2});
  tube(p,[[-7,-9],[-7,-25]],2.2,WOOD);
  spoked(p,-7,-25,16,WOOD,t,8,3);ball(p,-7,-25,2.6,2.6,C);
  tube(p,[[13,-8],[13,-21]],1.8,WOOD);tube(p,[[21,-8],[21,-21]],1.8,WOOD);
  p.line(-4,-40,16,-23,CREAM[3]);p.line(-3,-10,15,-17,CREAM[3]);
  tube(p,[[11,-20],[24,-20]],1.3,C);tube(p,[[14,-20],[20,-20]],4,CREAM,{band:q=>Math.floor(q+t*8)%2?CREAM[3]:0});
  tube(p,[[21,-21],[23,-38]],1.3,WOOD);ball(p,23,-38,5,6.6,CREAM,{mark:(nx,ny)=>Math.sin(nx*8+ny*5)>.75?CREAM[2]:0});
});
