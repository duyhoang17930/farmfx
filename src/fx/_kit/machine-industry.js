import { CREAM, GOLD, LEAF, RED, STEEL, WATER, WOOD, wave } from "./art.js";
import { ball, shape, slab, tube } from "./forge.js";
import { BRASS, CERAMIC, COAL, COPPER, INDUSTRIAL, machine } from "./machine.js";
import { BRICK, bulb, cab, cog, dome, drum, footing, gauge, ingot, IRON, logEnd, mouth, pipe, rivets, smoke, spoked, stack } from "./machine-art.js";

export const kiln = machine("Kiln","A brick dome with a firing arch and finished pottery beside it.",CERAMIC,(p,C,t,o)=>{
  if(o.active)smoke(p,5,-41,t,1);
  stack(p,5,-29,4,9,C);dome(p,0,2,21,36,C);
  mouth(p,-3,2,16,17,t,o.active,STEEL,1);
  // a jar and a bowl, glazed and cooling
  ball(p,16,-2,5,5.6,RED);drum(p,16,-6,2.4,2,RED);p.line(12,-2,19,-2,RED[4]);
  ball(p,-19,1,4,3,WATER);p.ellipse(-19,-1,3,1,WATER[0]);
});

export const advancedFurnace = machine("Advanced furnace","A reinforced double furnace with two lit mouths, twin stacks and a pressure gauge.",STEEL,(p,C,t,o)=>{
  if(o.active)for(const x of[-13,13])smoke(p,x,-45,t+(x>0?.5:0),x);
  for(const x of[-13,13])stack(p,x,-32,3.6,11);
  footing(p,48);cab(p,0,-2,42,28,8,C,"plate");
  // iron straps bolt the shell together
  for(const y of[-29,-6])p.rect(-20,y,40,2,IRON[1]);for(const x of[-18,-1,16])rivets(p,[[x,-29],[x,-6]],C);
  for(const x of[-11,11])mouth(p,x,-6,12,13,t+(x>0?.3:0),o.active,GOLD,x+12);
  gauge(p,0,-23,3.6,o.active?.2+.3*wave(t):-.8);bulb(p,0,-12,o.active);
});

export const smelter = machine("Smelter","A copper crucible hangs in an iron frame and pours into a glowing mold.",COPPER,(p,C,t,o)=>{
  footing(p,46);
  for(const a of[-1,1]){tube(p,[[a*18,-3],[a*18,-37]],2.4,IRON);tube(p,[[a*18,-28],[a*10,-37]],1.5,IRON);}
  slab(p,[[-22,-41],[22,-41],[22,-36],[-22,-36]],IRON,{w:1.2});rivets(p,[[-19,-39],[18,-39]],STEEL);
  const s=wave(t)*1.2;for(const a of[-1,1])tube(p,[[a*3,-36],[a*9+s*.5,-26]],1,STEEL,{band:q=>Math.floor(q)%3===0?STEEL[1]:0});
  drum(p,s*.5,-14,8,11,C,{taper:-.35,rings:[5],M:IRON,lid:(nx,ny)=>nx*nx+ny*ny<.66?(o.active?(ny<0?GOLD[3]:GOLD[4]):IRON[1]):0});
  cab(p,0,-1,24,4,6,IRON);
  if(o.active){p.glow(0,-24,13,GOLD[3],.35);tube(p,[[9+s*.5,-24],[12,-20],[12,-7]],1.4+.3*wave(t,3),GOLD,{tone:3,ink:RED[2]});p.ellipse(3,-8,10,2,RED[3]);p.ellipse(4,-8,8,1.2,GOLD[4]);p.glow(4,-8,12,GOLD[2],.4);}
  else p.ellipse(3,-8,10,2,IRON[0]);
  ingot(p,-17,3,C);
});

export const blastFurnace = machine("Blast furnace","A tall banded tower with a hot tap hole, a slag runnel and side air pipes.",COAL,(p,C,t,o)=>{
  if(o.active)smoke(p,0,-59,t,2,CREAM,4,8);
  footing(p,46);
  pipe(p,[[10,-32],[20,-32],[20,-4]],2.6,STEEL);
  stack(p,0,-47,5,9);drum(p,0,-37,9,11,C,{taper:.35,rings:[2],M:STEEL});
  drum(p,0,-3,16,35,C,{taper:.3,rings:[3,15,29],M:STEEL});
  for(const x of[-9,-1,7])rivets(p,[[x,-15]],STEEL);
  mouth(p,-1,0,13,13,t,o.active,BRICK,3);
  gauge(p,20,-20,3.4,o.active?.4*wave(t):-.8);
  if(o.active){shape(p,[[-5,1],[3,1],[7,6],[-9,6]],(x,y)=>Math.sin(x*1.2+y+t*12.566)>.3?GOLD[4]:GOLD[3],RED[1]);p.glow(-1,3,11,GOLD[2],.4);}
},{size:[64,80]});

export const charcoalKiln = machine("Charcoal kiln","A low clay charcoal oven with a flue, a banked fire and split logs.",COAL,(p,C,t,o)=>{
  if(o.active)smoke(p,-9,-35,t,3);
  stack(p,-9,-24,3.6,9,C);dome(p,-3,2,20,29,C,false);
  p.polyline([[4,-22],[7,-18],[6,-14],[9,-11]],C[0]);p.polyline([[-17,-15],[-14,-13],[-14,-10]],C[1]);
  mouth(p,-4,2,14,13,t,o.active,BRICK,5);
  for(const [x,y] of[[14,1],[22,1],[18,-6]]){tube(p,[[x+3,y-3],[x,y]],4,WOOD,{tone:1});logEnd(p,x,y,3.8,WOOD);}
});

export const oilPress = machine("Oil press","A brass screw bears down on a hooped barrel; oil runs into a jar.",BRASS,(p,C,t,o)=>{
  const s=Math.round(2.5+2.5*wave(t));
  cab(p,0,2,44,6,8,WOOD,"boards");
  for(const a of[-1,1])cab(p,a*17,-6,6,31,3,WOOD,"planks");
  drum(p,0,-9,11,12,WOOD,{rings:[1,9],M:IRON,wood:true,lid:()=>IRON[0]});
  tube(p,[[0,-41],[0,-25+s]],2.8,C,{band:(q,l)=>Math.floor(q+l*1.5)%3===0?C[1]:0});
  drum(p,0,-22+s,9,3,WOOD,{wood:true});
  cab(p,0,-33,44,6,5,WOOD,"boards");
  const a=wave(t);tube(p,[[-13*Math.cos(a),-44-3*a],[13*Math.cos(a),-44+3*a]],1.7,C);for(const k of[-1,1])ball(p,k*13*Math.cos(a),-44+k*3*a,2.5,2.5,C);
  tube(p,[[9,-10],[15,-10],[15,-7]],1.3,C);drum(p,16,3,4,5,GOLD);
  if(o.active)p.rect(15,-6+Math.floor((t*3%1)*4),1,2,GOLD[4]);
});

export const oilPump = machine("Oil pump","A walking beam rocks on its trestle, turned by a flywheel, over a black sump.",INDUSTRIAL,(p,C,t)=>{
  footing(p,54,IRON,4,6);
  const a=.17*wave(t),q=(d,h=0)=>[-1+d*Math.cos(a)-h*Math.sin(a),-33+d*Math.sin(a)+h*Math.cos(a)];
  const [ex,ey]=q(18),cx=17+Math.cos(t*6.283)*4,cy=-12+Math.sin(t*6.283)*4;
  drum(p,-21,1,6,3,IRON,{lid:(nx,ny)=>nx*nx+ny*ny<.7?(nx+ny<-.4?WATER[2]:IRON[0]):0});tube(p,[q(-20,2),[-21,-4]],.9,STEEL);
  tube(p,[[-11,-3],[-1,-31]],2,C);tube(p,[[9,-3],[-1,-31]],2,C);tube(p,[[-7,-13],[5,-13]],1.4,C);
  spoked(p,17,-12,9,RED,t,6,2.4);tube(p,[[ex,ey],[cx,cy]],1.4,STEEL);ball(p,cx,cy,2,2,STEEL);
  tube(p,[q(-17),q(20)],2.8,C,{band:(d,l)=>Math.abs(l)<.2&&Math.floor(d)%6<2?C[1]:0});
  shape(p,[q(-14,-5),q(-20,-7),q(-24,-2),q(-23,5),q(-19,9),q(-14,4)],(x,y)=>x+y<-55?GOLD[4]:x<-19?GOLD[3]:GOLD[2],GOLD[0]);
  ball(p,-1,-33,3.4,3.4,STEEL);
});

export const refinery = machine("Refinery","Twin distillation columns joined by pipes, with a sight glass and a valve wheel.",INDUSTRIAL,(p,C,t,o)=>{
  if(o.active)smoke(p,-13,-57,t,4,CREAM,4,9);
  footing(p,56,STEEL);
  tube(p,[[-13,-42],[-13,-55]],1.8,STEEL);
  pipe(p,[[-6,-45],[13,-45],[13,-33]],2,STEEL);
  drum(p,-13,-3,11,40,C,{rings:[4,18,32],M:STEEL});drum(p,13,-3,11,26,C,{rings:[4,20],M:STEEL});
  pipe(p,[[-4,-10],[4,-10]],2,GOLD);
  slab(p,[[10,-25],[16,-25],[16,-9],[10,-9]],STEEL,{w:1,face:IRON[0]});
  const f=o.active?8+Math.round(3*wave(t)):3;p.rect(12,-10-f,3,f,WATER[3]);p.rect(12,-10-f,3,1,WATER[4]);
  gauge(p,-13,-28,4,o.active?.5*wave(t,1,.2):-.8);spoked(p,-13,-14,4.4,RED,0,4,1.6);
},{size:[64,80]});

export const factory = machine("Factory","A brick works with a sawtooth roof, two chimneys, lit windows and a loading door.",BRICK,(p,C,t,o)=>{
  for(const [x,h] of[[-21,16],[20,21]]){if(o.active)smoke(p,x,-33-h,t+x*.02+1,x,CREAM,4,h>18?10:13);drum(p,x,-28,4.6,h,C,{rings:[h-6],M:CREAM});stack(p,x,-28-h+4,4,3);}
  footing(p,66,STEEL,4,4);cab(p,0,0,60,25,4,C,"brick");
  // three north lights: slate on the slope, glass on the upright
  for(let i=0;i<3;i++){const x=-30+i*20;shape(p,[[x,-25],[x+15,-39],[x+20,-39],[x+20,-25]],(X,Y)=>X>x+15?(Math.floor(Y)%5===0?STEEL[1]:o.active?GOLD[3]:WATER[2]):Math.floor(Y+99)%4===0?STEEL[1]:Y<-25-(X-x)*.9+2.5?STEEL[4]:STEEL[2],STEEL[0]);}
  for(const x of[-21,-9,21]){slab(p,[[x-4,-19],[x+4,-19],[x+4,-8],[x-4,-8]],STEEL,{w:1,face:(X,Y)=>Math.abs(X-x)<.6||Math.abs(Y+13.5)<.6?STEEL[1]:o.active?(Y<-14?GOLD[4]:GOLD[3]):WATER[1]});if(o.active)p.glow(x,-13,8,GOLD[3],.25);}
  slab(p,[[0,-18],[14,-18],[14,1],[0,1]],IRON,{w:1.4,face:(X,Y)=>Math.floor(Y+60)%3===0?IRON[1]:IRON[2]});
  cog(p,7,-23,3.4,GOLD,t,6);
},{size:[80,80],origin:[40,68]});

export const assemblyMachine = machine("Assembly machine","A press behind glass stamps parts as they ride past on a short belt.",INDUSTRIAL,(p,C,t,o)=>{
  cab(p,0,-1,44,33,7,C,"plate");
  slab(p,[[-15,-30],[15,-30],[15,-10],[-15,-10]],STEEL,{w:1.4,face:(x,y)=>x+y>-34&&x+y<-30?WATER[2]:WATER[0]});
  const d=o.active?Math.round(3.5+3.5*wave(t,2)):0;
  tube(p,[[0,-29],[0,-21+d]],2,STEEL);slab(p,[[-6,-22+d],[6,-22+d],[6,-17+d],[-6,-17+d]],GOLD,{w:1.2});
  cog(p,-10,-24,3.4,GOLD,t,6);cog(p,10,-24,3.4,GOLD,t,6,-1);
  cab(p,0,3,56,5,6,IRON,(u,v,Q)=>v>1&&Math.floor(u)%7===3?Q[4]:0);
  const s=Math.floor(t*48)%6;for(let x=-27+s;x<27;x+=6)p.line(x,-7,x+1,-3,IRON[1]);
  for(let i=0;i<3;i++){const x=-24+((t+i/3)%1)*48;if(Math.abs(x)<23)ingot(p,x,-3,x<0?STEEL:GOLD,9);}
  bulb(p,19,-26,o.active,LEAF);rivets(p,[[-20,-31],[-20,-11],[19,-11]]);
});
