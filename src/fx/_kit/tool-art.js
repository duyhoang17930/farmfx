// The farm's tools as solid little objects: thick turned handles, oversized heads, clean metal. Each painter draws
// round (0, -14) on a 48 px icon; C is the head's material, ph the phase of the loop.
import { ramp, TAU } from "../../core/index.js";
import { CREAM, LEAF, wave } from "./art.js";
import { axis, ball, gem, shape, slab, soft, toEdge, tube } from "./forge.js";
import { metals } from "./metals.js";

const [WD,ST,GD,FI,IC]=["wooden","steel","golden","fire","ice"].map(k=>ramp(metals[k]));
const HIDE=ramp(["#3f2a30","#69433c","#8f5f4a","#b58460","#dcb488"]),RUBBER=ramp(["#262231","#3b3645","#56505f","#7b7481","#b4aab0"]);
const RED=ramp(["#4c293c","#7f3c49","#b85357","#de7967","#ffb58b"]),STRAW=ramp(["#6b4a30","#a07640","#cfa04e","#ecc868","#fff0ae"]);
const POND=ramp(["#253f52","#3a6a80","#57a0a4","#8dcdc0","#e0f4d8"]),WHITE=CREAM[4];

/**
 * A hand tool lies along one line, butt at the lower left, head at the upper right: a runs up the handle, b across it
 * (minus: the upper left, where the working edge faces). Heads are given in (a, b), so they always sit square on it.
 */
const LINE=axis(-15,5),SPADE=axis(-15,2);
/** The handle from a0 to a1: it swells at the butt and the eye, thins at the waist and bows by bow px. */
function handle(p,a0,a1,{r=1.9,bow=1.2,cord=0,X=LINE}={}){
  const pts=[];for(let i=0;i<=10;i++){const u=i/10;pts.push(X.at(a0+(a1-a0)*u,bow*Math.sin(u*TAU*.9)));}
  tube(p,pts,u=>r+.75*Math.max(0,1-u*9)+.35*Math.max(0,u*5-4)-.25*Math.sin(u*Math.PI),WD,{band:(s,l)=>Math.abs(l+.1)<.17&&(s*.7+3)%8>4.2?WD[1]:0});
  // a few turns of cord under the head
  if(cord)tube(p,[X.at(cord-2.4,bow*Math.sin((cord-2.4-a0)/(a1-a0)*TAU*.9)),X.at(cord+2.4,bow*Math.sin((cord+2.4-a0)/(a1-a0)*TAU*.9))],r+.7,CREAM,{tone:2,band:s=>Math.floor(s)%2?CREAM[1]:0});
}
/** A forged head in (a, b): tone(a, b) picks the ramp step inside a soft bevel. */
function head(p,pts,C,tone,passes=2,X=LINE){
  const q=soft(X.all(pts),passes);
  shape(p,q,(x,y)=>{const [a,b]=X.ab(x,y),t=tone(a,b),[d,l]=toEdge(q,x,y);return C[Math.max(1,Math.min(4,t<4&&d<1.1?t+(l>.25?1:l<-.3?-1:0):t))];},C[0]);
}
function net(p,C,lens){
  handle(p,0,24,{bow:.6});tube(p,[LINE.at(20,0),LINE.at(25,0)],2.5,lens?GD:HIDE);
  const [x0,y0]=LINE.at(36,0);
  if(!lens){
    // the bag hangs off the hoop and gathers to a soft tail
    const bag=soft([[x0-10,y0],[x0,y0-4],[x0+11,y0],[x0+11,y0+11],[x0+7,y0+19],[x0+3,y0+17],[x0-2,y0+11]],2),mesh=(x,y)=>(Math.floor(x+y)&3)===0||(Math.floor(x-y+80)&3)===0;
    shape(p,bag,(x,y)=>mesh(x,y)?CREAM[2]:POND[1],CREAM[0]);
    ball(p,x0,y0,10.4,9,POND,{ink:0,mark:(nx,ny)=>mesh(x0+nx*10.4,y0+ny*9)?CREAM[3]:nx+ny<0?POND[2]:POND[1]});
    p.ellipse(x0,y0,11.6,10.2,(d,a)=>d>.94?WD[0]:d>.78?WD[Math.sin(a+.7)<-.2?4:Math.sin(a+.7)<.6?3:2]:0);return;
  }
  ball(p,x0,y0,11.5,11.5,GD,{mark:(nx,ny)=>{
    const d=Math.hypot(nx,ny);if(d>.8)return 0;if(d>.71)return GD[0];
    const s=nx+ny;return Math.hypot(nx+.3,ny+.32)<.16?WHITE:s>-.62&&s<-.4?POND[4]:s<.3?POND[3]:POND[2];}});
}
function drops(p,x,y,dir,ph,n=9,far=15){
  for(let i=0;i<n;i++){const u=(ph*3+i/n)%1,a=x+dir*far*u,b=y-7*Math.sin(u*Math.PI)+13*u*u;p.px(a,b,POND[u<.5?4:3]);if(i%2)p.px(a-dir,b,POND[3]);}
}
function spray(p,C,ph,arms){
  // a brass or steel hub on a riser; the arms turn and each throws an arc of drops
  ball(p,0,0,9,3.6,ST);ball(p,0,-.8,5,1.8,WD);tube(p,[[0,-2],[0,-13]],2.2,C);slab(p,[[-4,-9],[4,-9],[4,-6],[-4,-6]],C,{w:1});
  const A=[];for(let i=0;i<arms;i++)A.push(ph*TAU/arms+i*TAU/arms);
  const arm=(a)=>{const dx=Math.cos(a),dy=Math.sin(a)*.42,x=dx*11,y=-16+dy*11;
    for(let j=1;j<=7;j++){const u=j/7,b=a-u*.7,r=12+u*8;p.px(Math.cos(b)*r,-17+Math.sin(b)*.42*r-u*4+u*u*12,POND[u<.6?4:3]);}
    tube(p,[[0,-16],[x,y]],1.4,C);ball(p,x,y,2.2,2.2,C);};
  for(const a of A)if(Math.sin(a)<0)arm(a);
  ball(p,0,-16,4.6,3.8,C);
  for(const a of A)if(Math.sin(a)>=0)arm(a);
  gem(p,0,-20,2.2,arms===2?FI:IC);
}

export const toolArt={
  axe(p,C){
    handle(p,0,45,{bow:1.3});
    // a short poll behind, the cheek drawn out into a wide curved bit
    head(p,[[41.5,5],[34,5],[33,-1],[32,-6],[26,-11],[27,-15],[33,-17.8],[40.5,-17.8],[46.6,-14],[47,-11],[42.5,-6],[42,-1]],C,
      (a,b)=>{const k=b-.042*(a-37)**2;return k<-14.8?4:k<-12?3:k<-4?2:b<3.4?1:2;});
    p.px(...LINE.at(38,1),C[3]);
  },
  pickaxe(p,C){
    handle(p,0,47,{bow:1.1});
    // one bar drawn to a point at each end, bending back toward the hand
    const arc=[];for(let i=0;i<=16;i++){const t=i/8-1;arc.push(LINE.at(42-10*t*t,18*t));}
    tube(p,arc,u=>.6+3*Math.sin(Math.PI*u)**.7,C,{band:(s,l,u)=>u<.09||u>.91?C[3]:0});
    head(p,[[46,-3.6],[46,3.6],[37.5,3.6],[37.5,-3.6]],C,()=>2,1);
  },
  hoe(p,C){
    handle(p,0,45,{bow:1});
    // a swan neck out of the ferrule, the blade turned back toward the hand
    tube(p,soft([LINE.at(42,0),LINE.at(47,-1),LINE.at(48,-6),LINE.at(44,-9)],2,false),1.9,C);
    head(p,[[47,-6],[46,-12],[38,-20],[29,-16],[35,-8],[41,-4]],C,(a,b)=>{const k=a*.36-b*.93;return k>30.5-.2*(a-34)-0?4:k>26.5?3:k>21?2:1;});
    tube(p,[LINE.at(40,0),LINE.at(43,0)],2.6,C,{tone:1});
  },
  shovel(p,C){
    // blade at the ground end, a D of bent ash to hold
    tube(p,[SPADE.at(12,0),SPADE.at(26,.8),SPADE.at(41,0)],1.9,WD,{band:(s,l)=>Math.abs(l+.1)<.17&&s%8>4.2?WD[1]:0});
    tube(p,soft([SPADE.at(40,0),SPADE.at(43,-5),SPADE.at(48,-5),SPADE.at(48,5),SPADE.at(43,5),SPADE.at(40,0)],2,false),1.5,WD);
    head(p,[[-6.5,0],[-3,-6],[4,-8.6],[13,-8],[15.5,-4],[15.5,4],[13,8],[4,8.6],[-3,6]],C,(a,b)=>{const rim=a+.09*b*b;return rim<-1.2?4:b<-3?3:b<3.2?2:1;},2,SPADE);
    tube(p,[SPADE.at(6,0),SPADE.at(18,0)],u=>1.2+u*1.4,C);
  },
  scythe(p,C){
    // a snath with a double bend, two pegs to hold, the blade sweeping back over it
    const sn=soft([[0,-1],[10,4],[24,3.5],[36,-1],[46,-1]].map(q=>LINE.at(...q)),2,false);
    for(const [a,b] of[[13,3],[25,2.5]])tube(p,[LINE.at(a,b),LINE.at(a+2,b+6)],1.7,HIDE);
    tube(p,sn,u=>1.9+.5*Math.max(0,1-u*8),WD,{band:(s,l)=>Math.abs(l+.1)<.17&&s%8>4.2?WD[1]:0});
    const o=[[46,2],[48,-6],[44.5,-15],[36,-22.5],[24,-27.5],[17,-28.5]],n=[[25,-24],[33,-17.5],[38,-10],[40,-3],[41,2]];
    const q=soft(LINE.all([...o,...n]),2),inn=soft(LINE.all(n),2,false);
    shape(p,q,(x,y)=>{let d=99;for(const [ix,iy] of inn)d=Math.min(d,Math.hypot(ix-x,iy-y));return d<1.9?C[4]:d<3.7?C[3]:toEdge(q,x,y)[0]<1.2?C[1]:C[2];},C[0]);
    tube(p,[LINE.at(41,-1),LINE.at(46,-1)],2.7,C,{tone:1});
  },
  sickle(p,C){
    handle(p,-1,16,{r:2.3,bow:.5});tube(p,[LINE.at(14,0),LINE.at(18,0)],2.7,GD);
    const o=[],n=[];for(let i=0;i<=18;i++){const u=i/18,g=Math.PI*(1-u*1.62),w=5.6*Math.sin(Math.PI*Math.min(1,u*.93+.07))**.8;o.push([31+Math.cos(g)*14,-2+Math.sin(g)*14]);n.push([31+Math.cos(g)*(14-w),-2+Math.sin(g)*(14-w)]);}
    const q=LINE.all([...o,...n.reverse()]);
    shape(p,q,(x,y)=>{const [a,b]=LINE.ab(x,y),r=Math.hypot(a-31,b+2);const u=(1-Math.atan2(b+2,a-31)/Math.PI)/1.62,v=((u%1.2346)+1.2346)%1.2346,w=5.6*Math.sin(Math.PI*Math.min(1,v*.93+.07))**.8;return r<15.6-w?C[4]:r>12.6?C[1]:C[3];},C[0]);
  },
  hammer(p,C){
    handle(p,0,42,{r:2.1,bow:1});
    // a waisted head: the striking face flares, the other end draws down to a peen
    head(p,[[46,-14],[46,-9],[44.5,-7],[44.5,6],[41.5,13.5],[38,13.5],[35,6],[35,-7],[33.5,-9],[33.5,-14]],C,(a,b)=>b<-12.4?3:b<-8.6?2:b<-7?1:a>41?3:a>37.5?2:1,1);
    tube(p,[LINE.at(44,0),LINE.at(46.5,0)],1.7,WD);
  },
  "fishing-rod"(p,C,ph){
    const sw=wave(ph),b=[15+sw*1.3,-6+Math.round(wave(ph,2))*.5];
    tube(p,[[-11,-3],[-4,-16],[4,-27],[13,-35]],u=>1.7-u*1.1,WD,{band:s=>Math.floor(s)%9===8?RED[3]:0});
    tube(p,[[-16,6],[-11,-3]],2.6,HIDE,{band:s=>Math.floor(s)%3===0?HIDE[1]:0});
    ball(p,-7,-3,4.4,4.4,C);ball(p,-7,-3,1.8,1.8,GD);tube(p,[[-5,-1],[-1.5,1]],1,C);
    p.polyline([[13,-35],[15+sw*.6,-24],[b[0],b[1]-5]],CREAM[4]);
    ball(p,b[0],b[1],4,4.4,RED,{mark:(nx,ny)=>ny>.12?(nx<0?WHITE:CREAM[3]):0});p.px(b[0],b[1]-5,RED[0]);
    p.arc(b[0]-1,b[1]+7,2,1,0,Math.PI,C[1]);
  },
  "watering-can"(p,C,ph){
    void ph;
    tube(p,[[6,-20],[15,-21],[18,-13],[14,-5],[8,-3]],1.7,C,{tone:1});
    tube(p,[[-6,-5],[-13,-12],[-16,-20]],u=>3-u*1.1,C);
    shape(p,[[-23,-20],[-16,-27],[-11,-23],[-18,-17]],(x,y)=>x+y<-39.5?C[4]:C[2],C[0]);for(const [x,y] of[[-20,-21],[-18,-23],[-19,-20],[-17,-22]])p.px(x,y,C[0]);
    slab(p,soft([[-9,-20],[8,-20],[13,-8],[13,1],[10,5],[-11,5],[-14,1],[-14,-8]],2),C,{w:1.6,face:(x,y)=>{const u=x+(y+8)*.05;return u<-7?C[3]:u<-5?C[4]:u>5?C[1]:u<0?C[3]:C[2];}});
    p.arc(0,-22,18,2.4,Math.PI*.24,Math.PI*.76,C[1]);p.arc(0,-23,18,1,Math.PI*.25,Math.PI*.75,C[4]);
    ball(p,0,-19,10,3.4,C,{mark:(nx,ny)=>Math.hypot(nx,ny)<.74?(ny<-.1?C[0]:POND[2]):0});p.line(-3,-18,2,-18,POND[4]);
    tube(p,[[-8,-20],[-5,-28],[4,-28],[8,-20]],1.6,C);
  },
  bucket(p,C,ph,milk=false){
    const M=milk?C:ST;
    tube(p,[[-12,-17],[-9,-28],[0,-32],[9,-28],[12,-17]],1.2,M);tube(p,[[-3,-32],[3,-32]],2,HIDE);
    slab(p,[[-14,-17],[14,-17],[10,5],[-10,5]],C,{face:(x,y)=>{
      const u=x/(14-(y+17)*.18);if(milk)return u<-.72?C[2]:u<-.45?C[4]:u<.1?C[3]:u<.6?C[2]:C[1];
      const s=Math.floor((u+1)*3.5),e=((u+1)*3.5)%1;return e<.13?C[0]:e<.3?C[4]:u>.45?C[1]:s%2?C[2]:C[3];}});
    for(const y of milk?[-2]:[-10,-1]){const w=14-(y+17)*.18;p.rect(-w,y-1,w*2,4,M[0]);p.rect(-w+1,y,w*2-2,2,M[2]);p.line(-w+1,y,w*.2,y,M[4]);}
    ball(p,0,-17,14.5,5.4,C,{mark:(nx,ny)=>{const d=Math.hypot(nx,ny);if(d>.8)return 0;if(d>.7)return C[0];
      const r=Math.sin(d*12-ph*TAU*2);return milk?(ny>.25?CREAM[3]:d<.3&&ny<0?WHITE:CREAM[4]):nx+ny<-.45?POND[1]:r>.7?POND[4]:POND[2];}});
    if(milk)for(const [x,y,h] of[[-6,-13,4],[5,-13,6]]){p.rect(x,y,2,h,CREAM[4]);p.px(x,y+h,CREAM[4]);}
  },
  "milking-bucket"(p,C,ph){toolArt.bucket(p,C,ph,true);},
  "seed-bag"(p,C){
    const pts=[[-9,-25],[9,-25],[8,-19],[14,-12],[15,1],[11,5],[-11,5],[-15,1],[-14,-12],[-8,-19]];
    slab(p,soft(pts,2),C,{w:1.6,face:(x,y)=>x<-9?C[3]:x>8||y>1?C[1]:(Math.floor(x)+Math.floor(y))%2&&x>4?C[1]:C[x<0?3:2]});
    const top=[[-12,-32],[-7,-30],[-3,-33],[2,-30],[7,-33],[12,-31],[8,-24],[-8,-24]];
    slab(p,soft(top,1),C,{w:1.2,face:(x)=>Math.floor((x+20)/3)%2?C[2]:C[3]});
    tube(p,[[-9,-23],[9,-23]],1.7,RED);tube(p,[[4,-22],[8,-17]],1.3,RED);tube(p,[[3,-22],[3,-16]],1.3,RED);
    // a stamped patch with a sprout
    slab(p,[[-8,-13],[7,-13],[7,1],[-8,1]],CREAM,{tone:3,w:1});
    tube(p,[[0,-1],[0,-7]],.9,LEAF,{ink:0});for(const k of[-1,1])shape(p,[[0,-6],[k*2,-10],[k*6,-11],[k*5,-7]],k<0?LEAF[3]:LEAF[2],LEAF[0]);
  },
  lantern(p,C,ph){
    const f=wave(ph,3);p.glow(0,-10,22,STRAW[3],.42+.06*f);
    tube(p,[[-7,-26],[-5,-33],[0,-35],[5,-33],[7,-26]],1.2,ST);
    slab(p,soft([[-5,-30],[5,-30],[12,-21],[-12,-21]],1),ST,{w:1.6});
    slab(p,[[-10,-21],[10,-21],[10,1],[-10,1]],STRAW,{w:.1,face:(x,y)=>{const d=Math.hypot(x*.9,(y+8)*.62);return d<4.5?STRAW[4]:d<7.5?STRAW[3]:STRAW[2];}});
    const fl=[[-4,-4],[-4.5,-9],[-1,-12],[Math.round(f),-18],[3,-11],[4.5,-8],[4,-4]];
    shape(p,fl,(x,y)=>Math.hypot(x,(y+6)*.7)<2.4?WHITE:STRAW[4],FI[3]);p.rect(-3,-4,6,3,WD[0]);p.rect(-2,-4,4,2,CREAM[4]);
    for(const x of[-10,-1.5,8])if(x!==-1.5){p.rect(x,-21,2,22,ST[1]);p.line(x,-21,x,0,ST[3]);}
    p.line(-6,-19,-6,-12,WHITE);
    slab(p,[[-12,0],[12,0],[13,6],[-13,6]],ST,{w:1.6});
  },
  sprinkler(p,C,ph){
    void C;// the head knocks round from side to side
    const dir=Math.cos(ph*TAU),tick=Math.floor(ph*24)%2;
    drops(p,dir*12,-23,dir,ph,11,10);
    ball(p,0,0,9,3.6,ST);ball(p,0,-.8,5,1.8,WD);tube(p,[[0,-2],[0,-13]],2.2,ST);
    tube(p,[[0,-16],[dir*10,-22]],2,GD);tube(p,[[dir*9,-21.5],[dir*12,-23]],2.6,GD);
    tube(p,[[-dir*4,-18],[-dir*1,-23-tick],[dir*6,-26-tick]],1.1,ST);
    ball(p,0,-15,5.2,4.8,GD);gem(p,0,-15,2.2,FI);
  },
  "advanced-sprinkler"(p,C,ph){spray(p,C,ph,4);},
  "golden-sprinkler"(p,C,ph){spray(p,GD,ph,2);void C;},
  scarecrow(p,C,ph){
    const w=wave(ph)*1.4;
    tube(p,[[0,1],[0,-16]],1.8,WD);
    // straw spilling from sleeves, trousers and collar
    const straw=(x,y,dx,dy)=>{for(let i=-2;i<=2;i++)p.line(x,y+i,x+dx+(dy?i*1.6:0),y+dy+i*(dy?.2:1.5),STRAW[i%2?3:i?2:4]);};
    straw(-15,-15+w,-5,0);straw(15,-15-w,5,0);for(const x of[-4,0,4])straw(x,-3,0,3);
    slab(p,soft([[-17,-19+w],[-6,-22],[6,-22],[17,-19-w],[17,-12-w],[8,-13],[10,-1],[3,-2],[-3,0],[-10,-1],[-8,-13],[-17,-12+w]],1),C,{w:1.3,
      face:(x,y)=>Math.floor((x+40)/4)%2&&Math.floor((y+40)/4)%2?C[1]:Math.floor((x+40)/4)%2||Math.floor((y+40)/4)%2?C[2]:C[3]});
    slab(p,[[-4,-9],[3,-9],[3,-4],[-4,-4]],GD,{w:1});p.line(-4,-7,-2,-7,HIDE[0]);
    ball(p,0,-24,8,7,STRAW);straw(-3,-18,-2,2);straw(3,-18,2,2);
    for(const x of[-4,2]){p.rect(x,-26,2,3,HIDE[0]);}p.rect(-1,-23,2,2,RED[2]);p.line(-4,-20,3,-20,HIDE[0]);for(const x of[-3,0,3])p.px(x,-21,HIDE[0]);
    ball(p,0,-29,12.5,3.4,WD);slab(p,soft([[-8,-29],[-5,-36.5],[5,-36.5],[8,-29]],1),WD,{w:1.3});p.rect(-6,-32,13,2,RED[2]);p.line(-6,-32,1,-32,RED[3]);
    shape(p,[[7,-31],[9,-36],[12,-35],[9,-31]],LEAF[3],LEAF[0]);
  },
  shears(p,C){
    for(const a of[-1,1]){
      const loop=[];for(let i=0;i<=14;i++){const q=i/14*TAU;loop.push([a*8+Math.cos(q)*5,1+Math.sin(q)*5.4]);}
      tube(p,loop,1.7,RED);tube(p,[[a*5,-4],[0,-12]],2.2,RED);
      const pts=[[a*2.4,-10],[-a*2.4,-13],[-a*11,-32],[-a*12,-37],[-a*6,-32]];
      shape(p,pts,(x,y)=>{const k=(x*a*-1-(-(y+12)*.44));return a<0?(k<1?C[4]:C[3]):k<1?C[3]:C[2];},C[0]);
    }
    ball(p,0,-13,3,3,GD);p.px(0,-14,WHITE);
  },
  "bug-net"(p,C){net(p,C,false);},
  "magnifying-glass"(p,C){net(p,C,true);p.px(0,-28,WHITE);},
  "grappling-hook"(p,C){
    for(const [y,r] of[[2,14],[-2,12.5],[-5.5,10.5]])ball(p,-5,y,r,4.6,STRAW,{mark:(nx,ny)=>Math.floor(nx*r+ny*4+40)%4===0?STRAW[1]:0});
    ball(p,-5,-6,5.5,1.8,HIDE,{ink:0,tone:-1});
    tube(p,[[-5,-7],[1,-12],[4,-15]],1.4,STRAW,{band:s=>Math.floor(s)%3===0?STRAW[1]:0});
    tube(p,[[5,-16],[9,-27]],2,C);p.ring(4,-16,3,1.4,C[1]);
    for(const T of[[[9,-27],[1,-28],[-3,-23],[-3,-19]],[[9,-27],[17,-27],[20,-21],[19,-17]],[[9,-27],[11,-32],[7,-35]]]){tube(p,T,u=>2-u*1.1,C);p.px(...T[T.length-1],WHITE);}
    ball(p,9,-27,3.4,3.4,GD);
  },
  "fishing-hook"(p,C){
    p.polyline([[4,-37],[3,-33],[5,-30]],CREAM[4]);
    const loop=[];for(let i=0;i<=10;i++)loop.push([5+Math.cos(i/10*TAU)*3,-26+Math.sin(i/10*TAU)*3]);
    const bend=[[5,-23],[5,-6]];for(let i=0;i<=10;i++){const a=i/10*Math.PI;bend.push([-3+Math.cos(a)*8,-4+Math.sin(a)*8]);}bend.push([-11,-13]);
    tube(p,loop,1.3,C);shape(p,[[-13,-10],[-11,-20],[-4,-10],[-9,-10]],(x)=>x<-10?C[4]:C[2],C[0]);tube(p,bend,u=>2.2-Math.max(0,u-.7)*2,C);
    tube(p,[[3,-22],[7,-20]],1.6,RED);tube(p,[[3,-19],[7,-17]],1.6,GD);
  },
  jackhammer(p,C,ph){
    const y=-Math.round(Math.abs(wave(ph,2))*2);
    tube(p,[[0,-7+y],[0,2+y],[0,5+y]],u=>u>.6?2.4-(u-.6)*4:2.4,C);
    slab(p,[[-4,-13],[4,-13],[3.4,-6],[-3.4,-6]],C,{w:1.2});
    tube(p,[[-13,-31],[13,-31]],1.8,C);for(const a of[-1,1])tube(p,[[a*14,-31],[a*8,-31]],2.8,RUBBER,{band:s=>Math.floor(s)%2?RUBBER[1]:0});
    slab(p,soft([[-6,-30],[6,-30],[10,-25],[8,-14],[5,-10],[-5,-10],[-8,-14],[-10,-25]],2),RED,{w:1.6});
    for(const r of[-24,-20,-16]){p.rect(-7,r,14,2,RED[0]);p.line(-6,r+2,2,r+2,RED[4]);}
    for(const a of[-1,1])if(!y){p.px(a*6,3,CREAM[4]);p.px(a*9,1,CREAM[3]);p.px(a*7,5,CREAM[3]);}
  },
  backpack(p){
    const B=WD;
    tube(p,[[-4,-29],[-3,-34],[3,-34],[4,-29]],1.4,HIDE);
    ball(p,0,-29,14,4.4,RED);for(const x of[-8,7]){p.rect(x,-33,2,8,HIDE[0]);p.line(x,-33,x,-27,GD[3]);}
    for(const a of[-1,1])slab(p,[[a*12,-13],[a*18,-12],[a*18,1],[a*12,3]],B,{tone:a<0?2:1,w:1});
    slab(p,soft([[-10,-28],[10,-28],[15,-19],[14,2],[11,6],[-11,6],[-14,2],[-15,-19]],2),B,{w:1.6,face:x=>x<-8?B[3]:x>7?B[1]:B[2]});
    slab(p,soft([[-13,-27],[13,-27],[15,-15],[8,-10],[-8,-10],[-15,-15]],2),B,{w:1.2,face:(x,y)=>x+y<-22?B[4]:B[3]});
    slab(p,soft([[-10,-9],[10,-9],[9,3],[-9,3]],1),B,{w:1.2,face:B[2]});p.line(-8,-6,8,-6,B[0]);
    for(let x=-7;x<8;x+=3)p.px(x,0,B[4]);
    slab(p,[[-2.5,-16],[2.5,-16],[2.5,-7],[-2.5,-7]],GD,{w:1});p.rect(-1,-13,2,3,GD[0]);
  },
  "fishing-bait"(p,C,ph){
    const W=ramp(["#5a3346","#93505f","#cf7d86","#f0a8a5","#ffd7c4"]);
    ball(p,0,-14,13,4.6,C,{mark:(nx,ny)=>Math.hypot(nx,ny)<.8?(Math.floor(nx*9+ny*5+40)%4===0?WD[2]:WD[0]):0});
    for(const [x,k,h] of[[-5,0,16],[5,.35,20]]){const T=[];for(let i=0;i<=8;i++){const u=i/8;T.push([x+Math.sin(u*4.4+ph*TAU+k*TAU)*4*u,-13-u*h]);}
      tube(p,T,u=>2.7-u*.8,W,{band:(s,l,u)=>u>.42&&u<.58?W[1]:0});const e=T[8];p.px(e[0]-1,e[1],W[0]);}
    slab(p,[[-13,-13],[-6,-10.5],[6,-10.5],[13,-13],[11,4],[6,6],[-6,6],[-11,4]],C,{w:1.3,face:x=>x<-7?C[4]:x<0?C[3]:x>8?C[1]:C[2]});
    slab(p,[[-11,-6],[11,-6],[10,2],[-10,2]],GD,{w:1,face:CREAM[4]});
    ball(p,-1,-2,5,2.6,IC);shape(p,[[3,-2],[7,-5],[7,1]],IC[2],IC[0]);p.px(-4,-3,IC[0]);
  },
  "hand-drill"(p,C,ph){
    slab(p,soft([[-14,-13],[-2,-13],[-6,-6],[-4,0],[-14,0],[-12,-6]],1),RUBBER,{w:1.2});for(const y of[-9,-6,-3])p.line(-11,y,-7,y,RUBBER[0]);
    slab(p,[[-3,-11],[0,-11],[-2,-6]],GD,{w:1});
    slab(p,[[-16,-2],[1,-2],[1,5],[-16,5]],RUBBER,{w:1.4});p.rect(-13,0,8,2,LEAF[3]);p.px(-13,0,LEAF[4]);
    slab(p,soft([[-17,-24],[-13,-28],[3,-28],[7,-25],[7,-14],[3,-11],[-14,-11],[-17,-14]],2),RED,{w:1.6,face:(x,y)=>y<-22?RED[3]:y>-15?RED[1]:RED[2]});
    for(const x of[-13,-10,-7])p.line(x,-21,x,-16,RED[0]);slab(p,[[-3,-22],[3,-22],[3,-16],[-3,-16]],GD,{w:1});
    slab(p,[[7,-25],[11,-23],[11,-15],[7,-14]],C,{w:1.4});
    tube(p,[[12,-19],[21,-19]],u=>1.9-u*.7,C,{ink:C[0],band:s=>(Math.floor(s-ph*16+64)%4)<2?C[4]:C[1]});
  },
  chainsaw(p,C,ph){
    const O=FI,j=Math.floor(ph*24)%2,run=Math.floor(ph*24)%4;
    tube(p,[[0,-6],[17,-6]],u=>4.6,C,{band:(s,l)=>l>.55?C[4]:Math.abs(l+.1)<.16&&s>3&&s<17?C[1]:0});
    for(let x=2+run;x<20;x+=4){p.rect(x,-12,2,1,RUBBER[0]);p.rect(22-x,0,2,1,RUBBER[0]);}
    tube(p,[[-13,-15-j],[-10,-24-j],[2,-24-j],[4,-14-j]],1.7,RUBBER);tube(p,[[-20,-6],[-20,-1],[-14,1]],1.8,RUBBER);tube(p,[[-20,-6],[-14,-10]],1.8,RUBBER);
    slab(p,soft([[-18,-12-j],[-12,-19-j],[2,-19-j],[7,-12-j],[7,1],[3,5],[-15,5],[-18,1]],2),O,{w:1.6,face:(x,y)=>y<-11?O[3]:y>0?O[1]:O[2]});
    for(const x of[-13,-10,-7]){p.rect(x,-9-j,2,6,O[0]);}
    ball(p,0,-6-j,4,4,C);p.px(0,-6-j,C[0]);tube(p,[[7,-16],[8,-8]],1.6,RUBBER);
    p.px(-16,-15-(ph*8%1)*9,RUBBER[3]);
  },
  compass(p,C,ph){
    const M=GD,y=-13;void C;
    p.ring(0,-33,3.4,1.6,M[1]);slab(p,[[-3,-31],[3,-31],[3,-27],[-3,-27]],M,{w:1});
    ball(p,0,y,17,17,M,{mark:(nx,ny)=>{const d=Math.hypot(nx,ny);return d>.79?0:d>.73?M[0]:d>.66?CREAM[2]:nx+ny<-.35?WHITE:CREAM[4];}});
    for(let k=0;k<8;k++){const a=k*TAU/8,r=k%2?9:8;p.line(Math.sin(a)*r,y-Math.cos(a)*r,Math.sin(a)*10,y-Math.cos(a)*10,k===0?RED[2]:WD[1]);}
    // the needle hunts to and fro and settles on north
    const a=.35+Math.sin(ph*TAU)*.35*(.6+.4*Math.cos(ph*TAU*2)),nx=Math.sin(a),ny=-Math.cos(a);
    shape(p,[[nx*10,y+ny*10],[-ny*2.8,y+nx*2.8],[ny*2.8,y-nx*2.8]],(x,q)=>(x*-ny+(q-y)*nx)>0?RED[1]:RED[2],RED[0]);
    shape(p,[[-nx*10,y-ny*10],[-ny*2.8,y+nx*2.8],[ny*2.8,y-nx*2.8]],(x,q)=>(x*-ny+(q-y)*nx)>0?IC[1]:IC[2],IC[0]);ball(p,0,y,2.2,2.2,M);
  },
  "irrigation-pipe"(p,C){
    const T=(pts)=>tube(p,pts,5.8,C,{band:(s,l)=>l>.5&&l<.72?C[4]:0});
    T([[-10,3],[-10,-9],[-8,-13],[-4,-15],[12,-15]]);
    slab(p,[[-19,-1],[-1,-1],[-1,5],[-19,5]],C,{w:1.4});for(const x of[-17,-4])p.rect(x,1,2,2,C[4]);
    slab(p,[[9,-24],[15,-24],[15,-6],[9,-6]],C,{w:1.4});ball(p,17,-15,3.4,6,C,{mark:(nx,ny)=>Math.hypot(nx,ny)<.66?C[0]:0});
    slab(p,[[-4,-24],[2,-24],[2,-20],[-4,-20]],GD,{w:1});tube(p,[[-1,-24],[-1,-28]],1.6,GD);
    const w=[];for(let i=0;i<=16;i++)w.push([-1+Math.cos(i/16*TAU)*9,-31+Math.sin(i/16*TAU)*4.4]);
    tube(p,[[-9,-31],[7,-31]],1,RED);tube(p,w,1.8,RED);ball(p,-1,-31,2.6,2.2,GD);
    for(const [x,y,r] of[[18,-5,1.6],[18,1,1.1]])ball(p,x,y,r,r*1.3,POND);
  },
  "treasure-detector"(p,C,ph){
    const on=wave(ph,2)>0;
    if(on){p.glow(-5,2,15,LEAF[4],.35);p.arc(-5,2,17,1,Math.PI*1.15,Math.PI*1.45,LEAF[4]);p.arc(-5,2,21,1,Math.PI*1.2,Math.PI*1.4,LEAF[3]);}
    ball(p,-5,2,14,5.4,C,{mark:(nx,ny)=>{const d=Math.hypot(nx,ny);return d<.42?RUBBER[1]:d<.52?C[0]:d>.66&&d<.76?C[1]:0;}});
    tube(p,[[-5,0],[2,-13],[10,-32]],1.7,C);tube(p,[[8,-26],[11,-34]],2.6,RUBBER,{band:s=>Math.floor(s)%2?RUBBER[1]:0});
    slab(p,[[-3,-26],[10,-26],[10,-15],[-3,-15]],GD,{w:1.3});p.rect(-1,-24,9,5,RUBBER[0]);
    for(let i=0;i<4;i++)p.rect(i*2,-20-(on?[1,3,2,3][i]:1)+1,1,on?[1,3,2,3][i]:1,LEAF[4]);
    ball(p,7,-17,1.6,1.6,on?FI:RUBBER);
  },
};
