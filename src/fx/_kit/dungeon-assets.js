import { ease, rand, seg, TAU } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, post, round, wave } from "./art.js";
import { flameLick, floorRing } from "./fx-bits.js";
import { Scaled } from "./scaled.js";
import { groundShadow, twinkle } from "./sprite.js";
import { dungeonArt } from "./dungeon-art.js";
import { chest } from "./scene-props.js";
import { terrain } from "./world-terrain.js";
import { withSurfaceDetail } from "./surface-detail.js";

const props={
  floor:"dungeon-floor cracked-floor collapsing-floor rune-floor",
  wall:"dungeon-wall dungeon-wall-corner iron-bars prison-cell",
  portal:"dungeon-entrance dungeon-exit dungeon-door locked-door boss-door prison-gate dungeon-complete-portal",
  trap:"spike-trap arrow-trap fire-trap poison-trap falling-rock-trap swinging-blade-trap",
  switch:"pressure-plate floor-button wall-button lever rotating-switch",
  block:"pushable-block rune-block puzzle-pedestal dungeon-pillar dungeon-stairs",
  optics:"magic-crystal laser-emitter laser-receiver rotating-mirror",
  shrine:"ancient-statue ancient-altar sacrifice-altar healing-fountain mana-fountain enemy-spawner boss-summoning-circle",
  light:"dungeon-torch dungeon-brazier", remains:"cobweb skeleton-remains",
  storage:"dungeon-barrel dungeon-crate dungeon-chest boss-chest",
};
/** A round-headed doorway of cut stone. Returns nothing: the leaf is painted first, inside x -12..12, y -33..0. */
function archway(p,C,key=C){
  for(const s of[-1,1])for(let i=0;i<5;i++){const y=-i*5,l=i%2?8:7,x=s<0?-13-l:13;p.rect(x,y-5,l,5,C[0]);p.rect(x+1,y-5,l-1-(s>0?1:0),4,C[2]);p.line(x+1,y-5,x+l-2,y-5,C[3]);if(s<0)p.line(x+1,y-5,x+1,y-2,C[4]);else p.line(x+l-2,y-4,x+l-2,y-2,C[1]);if(rand(i,s+3,4)>.6)p.px(x+3,y-3,C[1]);}
  // the wedge stones of the head, the keystone standing proud
  const n=7,cy=-24;
  for(let i=0;i<n;i++){const a0=Math.PI+i*Math.PI/n,a1=a0+Math.PI/n,k=i===3,r0=12.5,r1=k?23:20.5,m=(a0+a1)/2,P=[[Math.cos(a0)*r0,cy+Math.sin(a0)*r0*.85],[Math.cos(a0)*r1,cy+Math.sin(a0)*r1*.85],[Math.cos(m)*r1,cy+Math.sin(m)*r1*.88],[Math.cos(a1)*r1,cy+Math.sin(a1)*r1*.85],[Math.cos(a1)*r0,cy+Math.sin(a1)*r0*.85]];
    const Q=k?key:C;p.poly(P,Q[i<3?3:i<5?k?3:2:1]);p.polyline([...P,P[0]],Q[0]);const [x,y]=[Math.cos(m)*(r1-2),cy+Math.sin(m)*(r1-2)*.86];p.px(x,y,Q[4]);p.px(x+1,y,Q[i<5?4:2]);}
  p.rect(-22,0,44,2,C[0]);p.line(-21,0,20,0,C[3]);
}
/** A flat fill of the doorway's opening, color by position. */
const opening=(p,f)=>p.shade(-13,-36,13,0,(x,y)=>{const top=-24-Math.sqrt(Math.max(0,1-(x/13)**2))*11;return Math.abs(x)<13&&y>top?f(x,y,y-top):0;});
/** Steps going away into the dark (dir 1, down) or up to daylight (dir -1). */
function steps(p,C,dir){for(let i=0;i<5;i++){const y=dir>0?-i*4:-i*5,w=12-i*(dir>0?1.7:1.2);p.rect(-w,y-4,w*2,4,C[Math.max(0,dir>0?2-(i>>1):Math.min(3,1+(i>>1)))]);p.line(-w,y-4,w-1,y-4,C[Math.max(1,dir>0?3-(i>>1):Math.min(4,3+(i>>1)))]);p.line(-w,y-1,w-1,y-1,C[0]);}}
/** The boards, straps, studs and ring of a dungeon door, in ramp D with iron I. */
function planks(p,D,I){
  opening(p,(x,y,d)=>{const b=((x+13)%5),k=Math.floor((x+13)/5);return d<1.5||b<1?D[0]:b<2?D[3]:rand(k,Math.floor(y/3),7)>.86?D[1]:rand(k,2)>.5?D[2]:D[2+(k%2?0:0)];});
  for(const y of[-22,-8]){p.rect(-12,y,24,4,I[0]);p.rect(-12,y,24,2,I[2]);p.line(-12,y,11,y,I[3]);for(let x=-10;x<12;x+=5)p.px(x,y+1,I[4]);}
}
/** A band of ritual writing round a circle on the floor, lit as it turns. */
function circleOfRunes(p,C,phase,active,big){
  const r=big?20:18;p.ellipse(0,-3,r+1.5,r*.44+1.2,C[0]);p.ellipse(0,-3,r,r*.44,C[1]);p.ellipse(0,-3,r-5.5,(r-5.5)*.44,C[0]);p.ellipse(0,-3,r-6.5,(r-6.5)*.44,C[1]);
  floorRing(p,0,-3,r-1,active?C:[C[0],C[0],C[1],C[2],C[2]],.5,.44);
  for(let i=0;i<10;i++){const a=i*TAU/10+phase*TAU/10,x=Math.round(Math.cos(a)*(r-3.4)),y=Math.round(-3+Math.sin(a)*(r-3.4)*.44),c=active&&Math.sin(phase*TAU-i*1.26)>-.2?C[4]:C[active?3:2];p.px(x,y,c);p.px(x+(i%2?1:-1),y,c);p.px(x,y-1,c);if(i%3===0)p.px(x+1,y+1,c);}
  const n=big?5:3,pts=Array.from({length:n},(_,i)=>{const a=-Math.PI/2+i*TAU*(big?2:1)/n;return[Math.cos(a)*(r-7),-3+Math.sin(a)*(r-7)*.44];});p.polyline([...pts,pts[0]],C[active?3:2]);
  if(active){p.glow(0,-4,r,C[3],.3+.1*wave(phase));for(let i=0;i<8;i++){const u=(phase*1+i/8)%1,a=i*2.4;p.line(Math.cos(a)*(r-2),-3+Math.sin(a)*(r-2)*.44-16*u,Math.cos(a)*(r-2),-3+Math.sin(a)*(r-2)*.44-16*u-3*(1-u),C[u<.5?4:3]);}}
}
export function dungeonAsset(id){
  const kind=Object.keys(props).find(k=>props[k].split(" ").includes(id));
  if(kind==="floor"&&id!=="collapsing-floor"&&id!=="rune-floor")return terrain(id,id==="cracked-floor"?"crack":"floor","dungeon-floor");
  if(id==="dungeon-wall"||id==="dungeon-wall-corner")return terrain(id,"wall","graveyard");
  if(id==="dungeon-stairs")return terrain(id,"stairs","graveyard");
  const magic=/boss|mana|rune|magic|receiver|emitter|summon/.test(id);
  const C0=magic?VIOLET:/crate|barrel|door|web/.test(id)?WOOD:/poison|healing/.test(id)?LEAF:STEEL;
  const isTrap=kind==="trap"||id==="collapsing-floor";
  const art=dungeonArt[id];
  const fx=asset({name:id.replaceAll("-"," "),desc:`A dungeon ${id.replaceAll("-"," ")} with a top-down footprint.`,tags:["dungeon",kind],
    size:[64,64],origin:[32,49],duration:isTrap?1.15:2.5,fps:16,options:{active:true,open:false},palette:C0},(p,t,C,o)=>{
    const active=o.active, phase=active?t:0;
    const u=wave(phase),press=o.open?2:active?Math.round((1+u)*1.3):0;
    if(kind!=="remains")groundShadow(p,0,0,17,4);
    if(art){
      const burst=active?ease.outQuart(seg(t,0.2,0.46))*(1-seg(t,.58,.96)):0;
      // laid out a little large, drawn at the size of the doors and chests round it
      art(new Scaled(p,.9),C,{t,ph:phase,u,press,burst,on:active,open:o.open,seed:o.seed});
      if(kind==="shrine"&&active&&id!=="ancient-statue")for(let i=0;i<4;i++)twinkle(p,(rand(i,2,o.seed)-.5)*30,-12-((phase+i/4)%1)*23,1.9,C[3],C[4]);
    }else if(kind==="portal"){
      const S=STEEL,night=STEEL[0];
      if(id==="dungeon-complete-portal"&&!o.open||o.open&&id==="dungeon-complete-portal"){
        const P=VIOLET;opening(p,(x,y)=>{const dx=x/13,dy=(y+17)/18,d=Math.hypot(dx,dy),v=Math.sin(Math.atan2(dy,dx)*3+d*7-phase*TAU*2);return d<.16?P[4]:v>.6?P[4]:v>.05?P[3]:v>-.55?P[2]:P[1];});
        archway(p,S,GOLD);if(active){p.glow(0,-17,24,P[3],.36);for(let i=0;i<6;i++){const k=(phase+i/6)%1,a=i*2.4;twinkle(p,Math.round(Math.cos(a)*(20-9*k)),Math.round(-17+Math.sin(a)*(24-12*k)),3*Math.sin(Math.PI*k),P[3],P[4]);}}
      }else if(o.open||id==="dungeon-entrance"||id==="dungeon-exit"){
        const out=id==="dungeon-exit";
        opening(p,(x,y,d)=>out?(d<4?WATER[3]:y<-20?WATER[4]:CREAM[4]):d<9?0xff000000|0x2e1b1a:night);
        steps(p,S,out?-1:1);
        if(out){for(const [x,y,r] of[[-9,-29,4],[-4,-32,3.6],[8,-30,4.4]]){p.circle(x,y,r,LEAF[2]);p.circle(x-1,y-1,r*.6,LEAF[3]);}p.glow(0,-20,22,CREAM[4],.4);}
        archway(p,S,out?LEAF:S);
        if(!out&&!/door|gate/.test(id))for(const s of[-1,1]){p.rect(s*17-1,-19,3,5,WOOD[1]);p.px(s*17,-20,GOLD[2]);if(active){const f=Math.sin(phase*TAU*3+s)*.8;p.poly([[s*17-2,-20],[s*17+3,-20],[s*17+f,-27]],RED[3]);p.poly([[s*17-1,-20],[s*17+2,-20],[s*17+f*.6,-24]],GOLD[4]);p.glow(s*17,-22,11,GOLD[3],.36);}}
      }else if(id==="prison-gate"){
        opening(p,(x,y,d)=>d<6?0xff000000|0x2e1b1a:night);
        for(let x=-10;x<=10;x+=5){const top=-24-Math.sqrt(1-(x/13)**2)*10;p.rect(x-1,top,3,-top-1,S[0]);p.line(x-1,top,x-1,-3,S[3]);p.line(x,top,x,-3,S[2]);p.px(x,-1,S[3]);}
        for(const y of[-25,-16,-7]){p.rect(-12,y-1,24,3,S[0]);p.line(-12,y-1,11,y-1,S[3]);p.line(-12,y,11,y,S[2]);for(let x=-10;x<=10;x+=5)p.px(x,y-1,S[4]);}
        archway(p,S);
      }else if(id==="boss-door"){
        // two leaves of violet iron meeting on a horned skull whose eyes burn
        const P=VIOLET;opening(p,(x,y,d)=>d<1.5||Math.abs(x)<.6?P[0]:Math.abs(x)>10.5?P[1]:x<-7||(x>0&&x<3)?P[3]:P[2]);
        for(const y of[-27,-5]){p.rect(-12,y,24,3,GOLD[0]);p.line(-12,y,11,y,GOLD[3]);p.line(-12,y+1,11,y+1,GOLD[2]);}
        for(const s of[-1,1]){p.poly([[s*4,-20],[s*9,-23],[s*10,-29],[s*12,-22],[s*8,-17]],CREAM[2]);p.line(s*9,-23,s*10,-28,CREAM[4]);}
        p.ellipse(0,-17,6.4,6,STEEL[0]);p.ellipse(0,-17,5.6,5.2,CREAM[3]);p.ellipse(-1,-18.4,3.6,2.6,CREAM[4]);p.rect(-3,-13,6,4,CREAM[2]);for(const x of[-2,0,2])p.line(x,-12,x,-10,STEEL[0]);
        for(const s of[-1,1]){p.rect(s*2.6-1.5,-18,3,3,STEEL[0]);if(active){p.px(s*2.6,-17,RED[4]);p.glow(s*2.6,-17,6,RED[3],.5+.2*u);}}p.px(0,-14,STEEL[0]);
        archway(p,S,P);
      }else{
        planks(p,WOOD,S);
        if(id.includes("locked")){
          for(const s of[-1,1])for(let i=0;i<8;i++){const x=s*(-12+i*3.2),y=-27+i*2.9;p.ring(x,y,1.7,1,S[i%2?3:2]);}
          p.arc(0,-18,3.6,1.6,Math.PI,TAU,S[3]);p.rect(-5,-18,11,9,GOLD[0]);p.rect(-4,-17,9,7,GOLD[2]);p.line(-4,-17,4,-17,GOLD[4]);p.rect(-4,-17,1,7,GOLD[3]);p.circle(.5,-14.5,1.2,GOLD[0]);p.line(0,-14,0,-12,GOLD[0]);
        }else{p.circle(7,-14,1.2,S[1]);p.ring(7,-12,2.4,1,S[3]);}
        archway(p,S);
      }
    }else if(kind==="shrine"){
      circleOfRunes(p,id==="enemy-spawner"?RED:C,phase,active,id!=="enemy-spawner");
      if(active)for(let i=0;i<4;i++)twinkle(p,(rand(i,2,o.seed)-.5)*30,-8-((phase+i/4)%1)*23,1.9,C[3],C[4]);
    }else if(kind==="light"){
      if(id==="dungeon-torch"){
        // a standing iron torch: a tripod foot, a twisted shaft, a basket cup holding a pitch-wrapped head and a
        // tall flickering flame
        for(const d of[-1,0,1])p.line(0,-6,d*6,0,C[1]);p.ellipse(0,-1,6,1.6,C[0]);
        p.beam(0,-4,0,-22,2.4,C[0]);for(let y=-20;y<-5;y+=3)p.px(0,y,C[3]);p.line(-1,-21,-1,-5,C[2]);
        p.poly([[-5,-28],[5,-28],[2,-22],[-2,-22]],C[0]);for(const x of[-3,0,3])p.line(x,-28,x*0.5,-22,C[3]);p.line(-5,-28,5,-28,C[4]);
        p.ellipse(0,-29,3.5,1.8,WOOD[0]);
        if(active){
          const fl=Math.sin(phase*TAU*3)*1.2,fl2=Math.sin(phase*TAU*5+1);
          p.poly([[-4.5,-29],[4.5,-29],[3,-35],[fl,-43],[-3,-35]],RED[2]);
          p.poly([[-3,-29.5],[3,-29.5],[2,-34],[fl*0.7+fl2*0.5,-40],[-2,-34]],GOLD[3]);
          p.poly([[-1.5,-30],[1.5,-30],[0.5,-34.5],[-0.5,-34.5]],CREAM[4]);
          p.glow(0,-34,16,GOLD[3],0.35+0.08*fl2);
          for(let i=0;i<2;i++){const k=(phase*2+i/2)%1;p.px(fl+Math.sin(k*9+i)*1.5,-42-k*4,GOLD[4]);}
        }
      }else{
        for(const x of [-7,7])post(p,x,0,12,C);
        const y=-12;
        // an iron bowl of coals, seen a little from above, the fire standing in it
        p.poly([[-10,y],[10,y],[6,y+6],[-6,y+6]],C[1]);p.line(-9,y+1,-6,y+5,C[3]);p.ellipse(0,y,10.5,4,C[0]);p.ellipse(0,y-.4,9.6,3.2,C[3]);p.ellipse(0,y,8,2.2,active?RED[1]:STEEL[0]);
        for(let i=0;i<5;i++)p.px(-5+i*2.6,y+(i%2),active?GOLD[2+i%2]:C[1]);
        if(active){for(const [i,x] of[-5,5,0].entries())flameLick(p,x,y-(i<2?1:0),(i<2?8:13)+1.5*wave(phase,5,i/3),2*wave(phase,3,i/3));p.glow(0,y-6,20,GOLD[3],.42);
          for(let i=0;i<4;i++){const k=(phase*2+i/4)%1;p.px((i-1.5)*3+2*wave(k),y-11-16*k,k<.5?GOLD[4]:RED[3]);}}
      }
    }else if(kind==="remains"){
      if(id==="cobweb"){
        // spun across a corner: spokes from the top left, threads sagging between them, dew, and its owner on a line
        const A=Array.from({length:7},(_,i)=>.02+i*(Math.PI/2-.04)/6),R=[37,31,35,30,35,31,37],ox=-19,oy=-39,at=(i,d)=>[ox+Math.cos(A[i])*d,oy+Math.sin(A[i])*d];
        for(let i=0;i<7;i++)p.line(ox,oy,...at(i,R[i]),CREAM[i%3?3:4]);
        for(const [k,d] of[7,12,18,24,30].entries())for(let i=0;i<6;i++){const [x0,y0]=at(i,Math.min(d,R[i])),[x1,y1]=at(i+1,Math.min(d,R[i+1])),m=(A[i]+A[i+1])/2,q=d*.86,mx=ox+Math.cos(m)*q,my=oy+Math.sin(m)*q;if(k===3&&i===2||k===4&&(i===4||i===1))continue;p.line(x0,y0,mx,my,CREAM[k%2?2:3]);p.line(mx,my,x1,y1,CREAM[k%2?2:3]);if((i+k)%3===0)p.px(mx,my,WATER[4]);}
        const sy=-14+wave(t)*2;p.line(10,-30,10,sy-2,CREAM[3]);for(const s of[-1,1])for(let i=0;i<3;i++)p.polyline([[10,sy],[10+s*3,sy-2+i],[10+s*4,sy+i*1.5]],STEEL[0]);p.circle(10,sy,2.4,STEEL[0]);p.px(9,sy-1,VIOLET[3]);p.px(10,sy+1,RED[3]);
      }
    }else{
      if(id.includes("barrel")){
        // bellied staves, two iron hoops, a lid of boards with a bung
        const half=y=>8+3*Math.sin(Math.PI*(-y)/24);
        const L=[],R=[];for(let y=0;y>=-24;y-=2){L.push([-half(y),y]);R.unshift([half(y),y]);}
        p.poly([...L,...R],C[0]);
        p.poly([...L.map(([x,y])=>[x+1,y]),...R.map(([x,y])=>[x-1,y])],C[2]);
        for(const k of[-0.6,-0.2,0.2,0.6])p.polyline(L.map(([x,y])=>[-x*k,y]),k<0?C[3]:C[1]);
        p.polyline(L.slice(1,-1).map(([x,y])=>[x+2,y]),C[4]);
        for(const y of[-4,-19]){const h=half(y);p.rect(-h-0.5,y-1,h*2+1,2,STEEL[1]);p.line(-h,y-1,h,y-1,STEEL[3]);}
        p.ellipse(0,-24,8,2.6,C[1]);p.ellipse(0,-24,7,1.9,C[3]);p.line(-6,-24,6,-24,C[2]);p.circle(3,-24.5,1,C[0]);
      }
      else if(id==="dungeon-chest")chest(p,"silver-chest",STEEL,phase,o);
      else if(id==="boss-chest")chest(p,"golden-chest",GOLD,phase,o);
    }
  });
  // props you walk up to get the colored outline and worked surfaces of the rest of the set
  const whole={...fx,meta:{...fx.meta,collision:{width:kind==="portal"?22:kind==="wall"?30:kind==="block"?26:0,height:10},
    ...(isTrap?{events:{contact:fx.meta.duration*.46,damage:fx.meta.duration*.5}}:{})}};
  return art?whole:withSurfaceDetail(whole,undefined,{outline:true,min:40});
}
