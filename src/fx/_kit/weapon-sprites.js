import { ramp, TAU } from "../../core/index.js";
import { metals as nature } from "./metals.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD } from "./art.js";
import { gear } from "./equipment.js";
import { axis, ball, gem, glint, shape, slab, soft, solid, toEdge, tube } from "./forge.js";

const groups = {
  sword:"wooden-sword stone-sword copper-sword iron-sword steel-sword golden-sword crystal-sword obsidian-sword dagger greatsword",
  pole:"spear battle-axe", bow:"wooden-bow longbow crossbow magic-bow",
  shield:"wooden-shield iron-shield golden-shield crystal-shield",
  staff:"magic-staff fire-staff ice-staff lightning-staff poison-staff magic-wand",
  thrown:"boomerang", arrow:"arrow fire-arrow ice-arrow explosive-arrow",
};
const [WD,ST,GD,FI,IC,BO,PO,VI]=["wooden","steel","golden","fire","ice","lightning","poison","magic"].map(k=>ramp(nature[k]));
const HIDE=ramp(["#3f2a30","#69433c","#8f5f4a","#b58460","#dcb488"]),WHITE=CREAM[4];
const details={
  sword:"A broad blade with its own profile, a bright ground edge and a wrapped grip.",
  pole:"A two-handed pole weapon with a heavy steel head.",
  bow:"A thick-limbed bow with a taut string and a wrapped grip.",
  shield:"A solid shield with a rolled rim and its own crest.",
  staff:"A casting staff whose head shows its element.",
  thrown:"A curved wooden boomerang with painted bands.",
  arrow:"A stout fletched arrow with its own head.",
};
const clampU=(u)=>Math.max(0,Math.min(1,u));

// each blade: its length, its half width along it (u 0 at the guard, 1 at the point), and what the metal shows
const blades={
  wooden:{L:31,w:u=>u>.86?4.6*Math.sqrt(clampU((1-u)/.14)):3.8+u*.9,guard:4.5,grip:9},
  stone:{L:31,w:(u,a)=>(u>.72?5.6*clampU((1-u)/.28)**.8:4.7+u*1)-(Math.floor(a/3)%2?.8:0),guard:4.5,grip:9},
  copper:{L:32,w:u=>u>.62?5.4*clampU((1-u)/.38)**.75:3.3+2.1*Math.sin(u/.62*Math.PI/2)**2,guard:6,grip:9},
  iron:{L:33,w:u=>u>.84?4.2*clampU((1-u)/.16):4.2,guard:7,grip:9},
  steel:{L:36,w:u=>u>.78?3.8*clampU((1-u)/.22):4-.2*u,guard:7.5,grip:9},
  golden:{L:34,w:u=>u>.76?4.6*clampU((1-u)/.24):4.3-1.1*Math.sin(u/.76*Math.PI),guard:8,grip:9},
  crystal:{L:35,w:(u,a,b)=>u>.7?5*clampU((1-u)/.3):b<0?3.6+(a%11)/11*2:3.4+((a+5)%12)/12*2,guard:6.5,grip:9},
  obsidian:{L:35,w:(u,a,b)=>u>.8?4.6*clampU((1-u)/.2):b>0?3.2+(1-(a%6)/6)*2.6:4,guard:7,grip:9},
  dagger:{L:19,w:u=>u>.5?4*clampU((1-u)/.5)**.8:3.2+u*1.6,guard:5,grip:8},
  greatsword:{L:39,w:u=>u<.1?3:u<.17?6.8:u>.82?5.8*clampU((1-u)/.18):5.6,guard:9,grip:12},
};
function sword(p,id,C){
  const mat=id.split("-")[0],s=blades[mat],{L,w}=s,mid=(L-s.grip-3)/2*.7071;
  const X=axis(-mid,-14+mid),{at,all,ab}=X;
  const [x1,y1]=at(L,0),[x0,y0]=at(0,0);
  // the blade: lit half and shaded half either side of a ridge, both edges ground, a band of sky across the metal
  solid(p,x0-6,y1-3,x1+3,y0+6,(x,y)=>{
    const [a,b]=ab(x,y),u=a/L;if(a<0||u>=1)return 0;
    const q=w(u,a,b),d=q-Math.abs(b);if(d<=0)return 0;
    if(mat==="wooden"){const g=Math.sin(b*2.1+Math.sin(a*.35)*1.2);return d<1&&b<0?C[4]:b>q-1.6?C[1]:g>.82?C[1]:b<-.4?C[3]:C[2];}
    if(mat==="stone")return d<1.1&&b<0?C[4]:d<1.2?C[1]:(Math.floor(a/5)+Math.floor(b/2.6)*3)%4===0?C[1]:b<0?C[3]:C[2];
    if(mat==="crystal"){const f=Math.floor((a+b*1.6)/7);return d<1&&b<0?C[4]:Math.abs(b)<.55?C[4]:b<0?(f%2?C[3]:C[4]):f%2?C[1]:C[2];}
    if(mat==="obsidian")return d<1.1?(b<0?C[4]:C[3]):Math.abs(b)<.6?C[3]:b<0?C[2]:C[1];
    const shine=((a-b*1.4)/L+.02)%.42;
    if(d<1.15)return b<0?C[4]:C[2];
    if(Math.abs(b)<(mat==="greatsword"?1.3:.75)&&u<.72&&mat!=="dagger")return C[1];
    if(b<0)return shine>.3?C[4]:C[3];
    return shine>.33?C[3]:u<.09?C[1]:C[2];
  },C[0]);
  // the furniture: guard, grip and pommel, matched to the metal
  const G=({wooden:HIDE,stone:HIDE,copper:WD,iron:ramp(nature.iron),steel:GD,golden:GD,crystal:GD,obsidian:ramp(nature.magic),dagger:GD,greatsword:GD})[mat];
  const H=({golden:FI,crystal:VI,obsidian:ramp(nature.magic),steel:ramp(["#30374a","#46587c","#647fa6","#90abc4","#d0dcd4"]),greatsword:FI})[mat]??HIDE;
  const gr=s.grip,g=s.guard;
  tube(p,[at(-gr,0),at(-1,0)],1.9,H,{band:(q,l)=>Math.floor(q+l*1.2)%3===0?H[1]:0});
  if(mat==="wooden"||mat==="stone"){
    tube(p,[at(0,-g),at(0,g)],1.7,G);
    if(mat==="stone")for(const k of[-1,1])p.line(...at(-1.5,k*2.4),...at(3,-k*2.4),CREAM[3]);
  }else{
    // quillons swept toward the point, thicker at the ends
    const up=mat==="golden"||mat==="obsidian"?4:mat==="greatsword"?2.5:mat==="crystal"?3:1;
    tube(p,[at(up,-g),at(.4,-g*.5),at(0,0),at(.4,g*.5),at(up,g)],u=>1.3+Math.abs(u-.5)*1.5,G);
    if(mat==="golden"||mat==="greatsword")for(const k of[-1,1])ball(p,...at(up,k*g),1.8,1.8,G);
  }
  if(mat==="dagger")p.ring(...at(-gr-2,0),2.6,1.2,G[3]);else ball(p,...at(-gr-1.4,0),2.6,2.6,G);
  const J={golden:FI,crystal:IC,obsidian:VI,steel:IC,greatsword:FI}[mat];
  if(J)gem(p,Math.round(at(0,0)[0]),Math.round(at(0,0)[1]),2.6,J);
  if(mat==="crystal"||mat==="obsidian")p.glow(...at(L*.5,0),13,C[3],.24);
  if(mat==="crystal"){const [gx,gy]=at(L*.78,-w(.78,L*.78,-1)*.7);glint(p,Math.round(gx),Math.round(gy),2,C[4]);}
}
/** A long haft: a hint of a bow, a swelling at the grip under a leather wrap, a metal shoe. */
function haft(p,x0,y0,x1,y1,H=WD,r=1.8){
  const n=Math.hypot(x1-x0,y1-y0),at=u=>[x0+(x1-x0)*u-(y1-y0)/n*Math.sin(u*Math.PI)*.9,y0+(y1-y0)*u+(x1-x0)/n*Math.sin(u*Math.PI)*.9];
  tube(p,[0,.15,.3,.45,.6,.8,1].map(at),u=>r+.25*Math.cos(u*TAU),H,{band:(s,l)=>Math.abs(l+.1)<.17&&s%8>4.4?H[1]:0});
  tube(p,[at(.26),at(.34),at(.42)],r+.4,HIDE,{band:s=>Math.floor(s)%4===0?HIDE[1]:0});
  tube(p,[at(0),at(.04)],r+.4,ST);
}
function pole(p,id,C){
  const X=axis(4,-22),{at,all,ab}=X;
  if(id==="spear"){
    haft(p,...at(-31,0),...at(0,0));
    // a long leaf of a head on a socket, a red tassel streaming from the collar
    tube(p,[at(-1,1),at(-5,4.5),at(-10,5.5)],u=>2.3-u*1.3,FI);
    tube(p,[at(-1,1.5),at(-3.5,6.5),at(-7,9)],u=>1.7-u,FI,{tone:1});
    tube(p,[at(-2,0),at(2,0)],2.3,GD);
    const pts=soft(all([[0,-1.6],[4,-4.4],[8,-5.4],[13,-3.8],[22,0],[13,3.8],[8,5.4],[4,4.4],[0,1.6]]),1);
    shape(p,pts,(x,y)=>{const [a,b]=ab(x,y),[d]=toEdge(pts,x,y);return d<1.1?(b<0?C[4]:C[2]):Math.abs(b)<.7?C[1]:b<0?C[3]:C[2];},C[0]);
    return;
  }
  // a double-bitted axe square to its haft: two broad crescents, a wrapped collar, a spike
  const Y=axis(-16,5),P=(a,b)=>Y.at(a+35,b);haft(p,...Y.at(0,0),...P(4,0),WD,1.9);
  shape(p,[P(4,-1.8),P(11,0),P(4,1.8)],C[3],C[0]);
  for(const k of[-1,1]){
    const pts=soft([P(-3,k*1.5),P(-3.6,k*5),P(-9.5,k*9),P(-8,k*13),P(0,k*15.4),P(8,k*13),P(9.5,k*9),P(3.6,k*5),P(3,k*1.5)],2);
    shape(p,pts,(x,y)=>{const [a,b]=Y.ab(x,y),q=b*k-(-.045*(a-35)**2);return q>13.2?C[4]:q>10.6?C[k<0?3:2]:q>9.6?C[1]:C[k<0?2:1];},C[0]);
  }
  tube(p,[P(-4,0),P(4.5,0)],2.8,FI,{band:s=>Math.floor(s)%3===0?FI[1]:0});
  ball(p,...P(0,0),2,2,GD);
}
function bow(p,id,C){
  const long=id==="longbow",magic=id==="magic-bow";
  if(id==="crossbow"){
    const {at}=axis(-14,-1);
    // the stock with a trigger, the prod bent square across its nose, a bolt in the groove
    tube(p,[at(-2,0),at(7,1),at(31,0)],u=>3.4-u*1.2,WD);tube(p,[at(-3,0),at(-1,0)],3.6,ST);
    tube(p,[at(11,2.5),at(8.5,6)],.9,ST);
    const prod=[-13,-9,-4,0,4,9,13].map(b=>at(28-b*b*.055,b));
    for(const b of[-13,13])p.line(...at(18.7,b),...at(14,0),CREAM[4]);
    tube(p,prod,u=>2.3-Math.abs(u-.5)*2,C);
    tube(p,[at(26,0),at(30,0)],2.9,GD);
    p.line(...at(14,-.6),...at(33,-.6),HIDE[4]);p.line(...at(14,.4),...at(33,.4),HIDE[1]);
    shape(p,[at(33,-2.6),at(39,0),at(33,2.6)],C[4],C[0]);gem(p,...at(14,0).map(Math.round),2,FI);return;
  }
  const W=long?ramp(["#3c2b2d","#5e3d34","#87563c","#a87348","#d8a068"]):C, R=long?25:21, B=long?9:10;
  const {at}=axis(long?3:4,long?-11:-10), curve=[];
  // s runs from one nock to the other; limbs bow away from the string and flick back at the tips
  for(let i=0;i<=16;i++){const s=i/8-1,r=Math.abs(s);curve.push(at(s*R,-(B*(1-r*r)+(long?0:Math.max(0,r-.78)*13))));}
  p.line(...curve[0],...curve[16],magic?C[4]:CREAM[4]);
  tube(p,curve,u=>(long?2.4:2.7)-Math.abs(u-.5)*(long?2:2.2),W,{band:(s,l,u)=>!magic&&(Math.abs(u-.2)<.018||Math.abs(u-.8)<.018)?FI[3]:0});
  const g=[at(-4,-B+.3),at(4,-B+.3)];
  tube(p,g,3,magic?GD:HIDE,{band:s=>Math.floor(s)%3===0?(magic?GD:HIDE)[1]:0});
  for(const k of[0,16])ball(p,...curve[k],1.7,1.7,magic?GD:long?ST:WD);
  if(magic){gem(p,...at(0,-B).map(Math.round),3.4,IC);p.glow(...at(0,-B),12,C[3],.35);
    for(const s of[-.62,.6]){const q=at(s*R,-B*(1-s*s));tube(p,[q,[q[0]-3.5,q[1]-4]],u=>1.7-u*1.2,C);}
    glint(p,-15,-30,2,C[3]);glint(p,-20,-14,1,C[4]);}
}
function shield(p,id,C){
  if(id==="wooden-shield"){
    // a round shield: planks, an iron rim with rivets, a domed boss
    const I=ramp(nature.iron);
    ball(p,0,-15,17.5,17.5,I,{mark:(nx,ny,k)=>{
      const d=Math.hypot(nx,ny),x=nx*17.5;if(d>.84){const a=Math.atan2(ny,nx),r=Math.abs(((a/Math.PI*5+10)%1)-.5)<.13;return r&&d<.95?I[4]:0;}
      const pl=Math.floor((x+21)/6),e=(x+21)%6;if(d>.8||e<1)return C[0];
      return e<2?C[4]:Math.sin(ny*17+pl*2+Math.sin(x*2))>.86?C[1]:C[pl%2?2:3];}});
    p.rect(-14,-17,28,4,I[0]);p.rect(-13,-16,26,2,I[2]);p.line(-13,-16,12,-16,I[4]);
    ball(p,0,-15,5.6,5.6,I);for(const x of[-10,10])p.px(x,-15,I[4]);return;
  }
  const kite=id==="golden-shield",hexa=id==="crystal-shield";
  const raw=hexa?[[0,-34],[14,-26],[16,-12],[8,-2],[0,4],[-8,-2],[-16,-12],[-14,-26]]
    :kite?[[-16,-31],[-7,-29],[0,-33],[7,-29],[16,-31],[17,-17],[12,-6],[0,4],[-12,-6],[-17,-17]]:[[-16,-31],[16,-31],[16,-15],[11,-5],[0,4],[-11,-5],[-16,-15]],pts=hexa?raw:soft(raw,1);
  if(hexa){
    // one big cut stone: eight facets round a table, each catching the light its own way
    const c=[0,-16];
    shape(p,pts,(x,y)=>{
      const [d,l]=toEdge(pts,x,y),a=Math.atan2(y-c[1],x-c[0]),t=Math.hypot(x-c[0],(y-c[1])*.8);
      if(d<1.3)return l>0?C[4]:C[1];
      if(t<8)return (x-c[0])+(y-c[1])<-3?C[4]:(x-c[0])+(y-c[1])<4?C[3]:C[2];
      if(t<9)return C[1];
      const s=Math.floor((a/Math.PI+1)*4+.5)%8;return C[[2,4,3,3,2,1,1,2][s]];},C[0]);
    gem(p,0,-16,4,VI);
    p.glow(0,-16,18,C[3],.3);glint(p,-8,-26,3,C[4]);glint(p,9,-9,1,C[4]);return;
  }
  const F=kite?ramp(nature.golden):FI,E=kite?FI:C;
  shape(p,pts,(x,y)=>{
    const [d,l]=toEdge(pts,x,y);
    if(d<3)return d>2.1?C[0]:l>.2?(d<1?C[3]:C[4]):l<-.3?C[1]:C[2];
    if(kite){const a=Math.atan2(y+16,x),ray=Math.sin(a*8)>0;return ray?(x+y<-16?E[3]:E[2]):x+y<-14?E[2]:E[1];}
    const q=(x>0)!==(y>-17);return q?(x<0?F[2]:F[1]):x<0?C[3]:C[2];},C[0]);
  if(kite){
    ball(p,0,-16,7,7,C,{mark:(nx,ny)=>Math.hypot(nx,ny)>.72&&Math.hypot(nx,ny)<.86?C[1]:0});
    gem(p,0,-16,4,IC);
    for(const [x,y] of[[-13,-28],[13,-28],[0,1]])p.px(x,y,WHITE);
    
  }else{
    p.rect(-2,-28,4,27,C[0]);p.rect(-13,-19,26,4,C[0]);p.rect(-1,-28,2,26,C[3]);p.rect(-13,-18,26,2,C[3]);p.line(-1,-28,-1,-3,C[4]);p.line(-13,-18,12,-18,C[4]);
    ball(p,0,-17,4.4,4.4,C);for(const [x,y] of[[-14,-29],[13,-29],[-14,-16],[13,-16]])p.px(x,y,WHITE);
  }
}
function staff(p,id,C){
  // T puts a head drawn upright, its foot at (0, 0), in line with the diagonal shaft; U asks the way back
  const wand=id==="magic-wand",hx=4,hy=wand?-19:-16,q=Math.SQRT1_2;
  const T=(x,y)=>[hx+(x-y)*q,hy+(x+y)*q],U=(x,y)=>[(x-hx+y-hy)*q,(y-hy-x+hx)*q],all=pts=>pts.map(v=>T(...v));
  const W=id==="poison-staff"?ramp(["#352c30","#574839","#7d6a48","#a28f5e","#d2c288"]):wand?VI:id==="ice-staff"?ST:WD;
  const star=(x,y,r,c)=>glint(p,...T(x,y).map(Math.round),r,c);
  if(wand){
    tube(p,[[-13,-1],T(0,1)],u=>2-u*.5,W);tube(p,[[-14,0],[-10,-4.2]],2.5,GD);
    const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?5:10.5;pts.push(T(Math.cos(a)*r,-7+Math.sin(a)*r));}
    const [cx,cy]=T(0,-7);shape(p,pts,(x,y)=>{const l=-(x-cx)*.6-(y-cy)*.8;return l>3?GD[4]:l>-2.5?GD[3]:GD[2];},GD[0]);
    p.px(cx-2,cy-2,WHITE);p.px(cx-1,cy-3,WHITE);p.glow(cx,cy,15,GD[3],.35);
    for(const [x,y,r] of[[-7,-28,2],[18,-10,1],[-3,-16,1]])glint(p,x,y,r,GD[3]);return;
  }
  haft(p,-17,6,...T(0,2),W);
  if(id==="fire-staff"){
    // a brazier set square on the shaft; the fire in it rises straight up, as fire does
    const [fx,fy]=T(0,-5);p.glow(fx,fy-5,18,C[3],.42);
    const flame=soft([[-5,3],[-7,-3],[-4.5,-9],[-3,-5.5],[0,-16],[3.4,-8.5],[6,-11.5],[7,-3],[5,3]],1).map(([x,y])=>[fx+x,fy+y]);
    shape(p,flame,(x,y)=>{const d=Math.hypot(x-fx,(y-fy+.5)*.6);return d<2.4?C[4]:d<4.4?C[3]:C[2];},C[1]);
    tube(p,soft(all([[-6.5,-6],[-6,-1],[0,1.6],[6,-1],[6.5,-6]]),2,false),u=>1.1+1.3*Math.sin(u*Math.PI),ST);
    tube(p,[T(0,2.5),T(0,6)],2.4,GD);
  }else if(id==="ice-staff"){
    p.glow(...T(0,-7),17,C[3],.35);
    // three clear spears of ice, the tall one in the line of the shaft
    for(const [bx,tx,h,w] of[[-2.6,-9,11,2.7],[2.6,9,11,2.7],[0,0,20,3.5]]){
      const pts=all([[bx-w*.7,1],[bx+(tx-bx)*.7-w,1-h*.66],[tx,1-h],[bx+(tx-bx)*.7+w,1-h*.66],[bx+w*.7,1]]);
      shape(p,pts,(x,y)=>{const [u,v]=U(x,y),c=u-bx-(tx-bx)*Math.max(0,(1-v)/h);return c<-w*.25?C[4]:c<w*.4?C[3]:C[2];},C[0]);
    }
    tube(p,[T(-4.6,1.5),T(4.6,1.5)],2,GD);gem(p,...T(0,1.5),2.6,FI);
  }else if(id==="lightning-staff"){
    // two horns of gold with a bolt held between them
    p.glow(...T(0,-8),17,C[3],.4);
    for(const k of[-1,1])tube(p,soft(all([[0,2],[k*9,-1],[k*11,-9],[k*6,-16]]),2,false),u=>2.3-u*1.5,GD);
    const [bx,by]=T(0,-8.5),bolt=[[2.5,-8.5],[-4,.4],[-.6,.6],[-2.6,8],[4.4,-1.6],[.8,-1.8]].map(([x,y])=>[bx+x,by+y]);
    shape(p,bolt,(x)=>x<bx?WHITE:C[4],C[1]);
    ball(p,...T(0,3),3,3,IC);star(-13,-6,1,C[4]);star(13,-9,1,C[4]);
  }else if(id==="poison-staff"){
    // a crook of twisted root curled round a vial of something green
    p.glow(...T(-1,-6),15,C[3],.35);
    tube(p,soft(all([[0,2],[5,-2],[7,-9],[2,-16],[-6,-15],[-8.6,-8]]),2,false),u=>2.4-u*1.3,W);
    const [vx,vy]=T(-1,-7);ball(p,vx,vy,5,5,C,{mark:(nx,ny)=>ny>.1&&ny<.3?C[4]:0});p.px(vx-2,vy-3,WHITE);p.px(vx-1,vy-4,WHITE);
    for(const [x,y,r] of[[vx,vy+9,1.4],[vx,vy+14,1]])ball(p,x,y,r,r*1.2,C);
    for(const v of[[9,-8],[-3,-18]]){const [x,y]=T(...v);shape(p,[[x-2,y],[x,y-2.5],[x+3.5,y-2],[x+1,y+.6]],LEAF[3],LEAF[0]);}
  }else{
    // a gold crescent, open along the line of the staff, holding a violet orb
    const [cx,cy]=T(0,-7.5);p.glow(cx,cy,17,C[3],.42);
    const cr=[];for(let i=0;i<=14;i++){const a=-Math.PI/4+1.15+i/14*(TAU-2.3);cr.push([cx+Math.cos(a)*9,cy+Math.sin(a)*9]);}
    tube(p,cr,u=>.6+Math.sin(u*Math.PI)*2.4,GD);
    ball(p,...T(0,-9),5,5,C);const [ox,oy]=T(0,-9);p.px(ox-2,oy-3,WHITE);p.px(ox-1,oy-3,WHITE);
    star(-14,-9,2,C[4]);star(14,-8,1,C[4]);star(-10,3,1,C[4]);
  }
}
function arrow(p,id,C){
  const {at,all,ab}=axis(-17,3),plain=id==="arrow",H=plain?ST:C;
  tube(p,[at(1,0),at(38,0)],1.4,WD);
  // three broad vanes with notched ends, bound with thread
  const V=plain?RED:id==="ice-arrow"?IC:id==="explosive-arrow"?ramp(["#2c2438","#4a3f56","#6e6276","#9a8c98","#d0c4c0"]):GD;
  for(const k of[-1,1])shape(p,all([[0,k*1],[-2,k*5],[8,k*5],[13,k*1]]),(x,y)=>{const [a,b]=ab(x,y);return Math.floor(a-Math.abs(b))%3===0?V[1]:k<0?V[3]:V[2];},V[0]);
  tube(p,[at(13,0),at(15,0)],2,GD);
  if(id==="explosive-arrow"){
    ball(p,...at(37,0),6.4,6.4,ramp(["#262231","#3b3645","#56505f","#7b7481","#c4bab8"]));tube(p,[at(31,0),at(33,0)],3,FI);
    const f=[at(42,-2),at(45,-5),at(44,-8)];tube(p,f,.8,CREAM);glint(p,...at(44,-9).map(Math.round),3,FI[3]);p.glow(...at(44,-9),9,FI[3],.5);return;
  }
  const head=id==="ice-arrow"?[[33,-2],[31,-6],[38,-4.4],[47,0],[38,4.4],[31,6],[33,2]]:[[36,-1.5],[32,-5.8],[47,0],[32,5.8],[36,1.5]];
  if(id==="fire-arrow"){
    p.glow(...at(39,-1),15,C[3],.45);
    shape(p,all([[28,-3],[30,-7],[35,-6],[34,-10],[41,-7],[50,0],[42,5],[36,8],[36,5],[29,5]]),(x,y)=>{const [a,b]=ab(x,y),d=Math.hypot((a-39)*.6,b);return d<2.7?C[4]:d<4.6?C[3]:C[2];},C[1]);
  }
  const pts=all(id==="fire-arrow"?head.map(([a,b])=>[a-1,b*.72]):head);
  shape(p,pts,(x,y)=>{const [a,b]=ab(x,y),[d]=toEdge(pts,x,y);return d<1&&b<0?H[4]:b<0?H[3]:d<1?H[1]:H[2];},id==="fire-arrow"?C[0]:H[0]);
  if(id==="ice-arrow"){p.glow(...at(39,0),12,C[3],.35);glint(p,...at(40,-8).map(Math.round),2,C[4]);glint(p,...at(30,8).map(Math.round),1,C[4]);}
}
function boomerang(p,C){
  const pts=[[-15,2],[-12,-10],[-7,-22],[-3,-28],[3,-29],[12,-24],[20,-15]];
  tube(p,pts,u=>4.3-Math.abs(u-.5)*2.2,C,{band:(s,l,u)=>{
    const k=Math.min(u,1-u);return k>.09&&k<.15?FI[l>.2?3:2]:k>.17&&k<.2?CREAM[4]:k>.22&&k<.28?IC[l>.2?3:2]:Math.abs(l+.1)<.1&&k>.3?C[1]:0;}});
  gem(p,-1,-26,2.4,GD);
}
export function weaponSprite(id){
  const kind=Object.keys(groups).find(k=>groups[k].split(" ").includes(id));
  const palette=id==="wooden-bow"||id==="longbow"||id==="boomerang"?nature.wooden:nature[id.split("-")[0]]??nature.steel;
  const painters={sword,pole,bow,shield,staff,arrow,thrown:(p,_id,C)=>boomerang(p,C)};
  return asset({name:id.replaceAll("-"," "),desc:details[kind],size:[48,48],origin:[24,38],palette,
    tags:["weapon",kind],bg:"dark",duration:1,fps:1},(p,_phase,C)=>gear(p,false,q=>painters[kind](q,id,C)));
}
