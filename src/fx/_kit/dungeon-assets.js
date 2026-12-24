import { ease, rand, seg, TAU } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, box, post, round, wave } from "./art.js";
import { cloud, flameLick, floorRing, nugget } from "./fx-bits.js";
import { groundShadow, twinkle } from "./sprite.js";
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
// a fountain: a stone basin round a pool, a column carrying a bowl that spills in two arcs, the water glowing
function fountain(p,W,phase,active){
  p.poly([[-18,-3],[18,-3],[17,1],[-17,1]],STEEL[1]);p.line(-17,0,17,0,STEEL[0]);
  for(const x of[-12,-4,4,12])p.line(x,-2,x,0,STEEL[0]);
  p.ellipse(0,-4,18.5,6.5,STEEL[0]);p.ellipse(0,-4.5,17.5,5.6,STEEL[3]);p.ellipse(0,-4.5,15,4.3,W[1]);
  p.ellipse(0,-5,13.5,3.4,W[2]);p.ellipse(-4,-6,5,1.2,W[3]);
  p.beam(0,-6,0,-18,4,STEEL[2]);p.line(-1,-7,-1,-17,STEEL[4]);
  p.ellipse(0,-19,7.5,2.8,STEEL[0]);p.ellipse(0,-19.5,6.5,2,STEEL[3]);p.ellipse(0,-19.6,5,1.3,W[3]);
  for(const a of[-1,1])for(let i=0;i<6;i++){
    const u=((phase*2+i/6)%1),x=a*(4+u*9),y=-20-6*u+16*u*u;
    p.px(x,y,u<0.5?W[4]:W[3]);
  }
  p.px(0,-23-Math.round(wave(phase,4)),W[4]);
  if(active)p.glow(0,-6,16,W[3],0.3);
}
// a guardian carved in stone: hooded, robed, hands folded on the pommel of a sword planted point-down; eyes lit
function guardian(p,S,active){
  p.poly([[-11,-1],[11,-1],[11,-9],[-11,-9]],S[1]);p.poly([[-11,-9],[11,-9],[9,-12],[-9,-12]],S[3]);
  p.polyline([[-11,-1],[-11,-9],[-9,-12],[9,-12],[11,-9],[11,-1]],S[0]);p.line(-10,-5,10,-5,S[0]);
  const robe=[[-7,-12],[7,-12],[5,-30],[-5,-30]];
  p.poly(robe,S[2]);p.poly([[-7,-12],[-1,-12],[-1,-30],[-5,-30]],S[3]);p.polyline([...robe,robe[0]],S[0]);
  for(const x of[-4,3])p.line(x,-26,x+(x<0?-1:1),-13,S[1]);
  p.poly([[-6,-29],[6,-29],[4,-36],[0,-40],[-4,-36]],S[2]);p.poly([[-6,-29],[-1,-29],[-1,-39],[-4,-36]],S[3]);
  p.ellipse(0,-32,2.8,2.4,STEEL[0]);
  for(const x of[-1,1]){p.px(x,-32,active?GOLD[4]:S[1]);if(active)p.glow(x,-32,3,GOLD[4],0.4);}
  p.rect(-0.5,-24,2,12,S[4]);p.line(1,-24,1,-13,S[2]);p.line(-3.5,-24,4,-24,GOLD[2]);
  p.ellipse(0.5,-26,3,1.6,S[3]);p.px(0.5,-28,GOLD[3]);
  p.polyline([[4,-20],[2,-17],[3,-14]],S[0]);
  for(const [x,y] of[[-9,-12],[-6,-13],[8,-2],[10,-11]])p.px(x,y,LEAF[2]);
}
/** A stone set in the floor, seen from above: a beveled top, a front lip, worn corners and a crack or two. */
function slab(p,w,C,h=13,seed=1){
  p.rect(-w,-h,w*2,h+3,C[0]);p.rect(-w+1,-h+1,w*2-2,h-1,C[2]);p.rect(-w+1,0,w*2-2,2,C[1]);
  p.line(-w+1,-h+1,w-2,-h+1,C[4]);p.line(-w+1,-h+1,-w+1,-1,C[3]);p.line(w-2,-h+2,w-2,-1,C[1]);p.line(-w+2,-1,w-2,-1,C[1]);
  for(let i=0;i<5;i++){const x=-w+4+rand(i,3,seed)*(w*2-9),y=-h+3+rand(i,5,seed)*(h-6);p.px(x,y,C[i%2?1:3]);if(i<2)p.px(x+1,y+1,C[1]);}
}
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
function rune(p,x,y,C,a=1){
  p.polyline([[x-4,y+2],[x,y-4],[x+4,y+2],[x-4,y+2]],C[3],a);p.px(x,y,C[4]);
}
export function dungeonAsset(id){
  const kind=Object.keys(props).find(k=>props[k].split(" ").includes(id));
  if(kind==="floor"&&id!=="collapsing-floor"&&id!=="rune-floor")return terrain(id,id==="cracked-floor"?"crack":"floor","dungeon-floor");
  if(id==="dungeon-wall"||id==="dungeon-wall-corner")return terrain(id,"wall","graveyard");
  if(id==="dungeon-stairs")return terrain(id,"stairs","graveyard");
  const magic=/boss|mana|rune|magic|receiver|emitter|summon/.test(id);
  const C0=magic?VIOLET:/crate|barrel|door|web/.test(id)?WOOD:/poison|healing/.test(id)?LEAF:STEEL;
  const isTrap=kind==="trap"||id==="collapsing-floor";
  const fx=asset({name:id.replaceAll("-"," "),desc:`A dungeon ${id.replaceAll("-"," ")} with a top-down footprint.`,tags:["dungeon",kind],
    size:[64,64],origin:[32,49],duration:isTrap?1.15:2.5,fps:16,options:{active:true,open:false},palette:C0},(p,t,C,o)=>{
    const active=o.active, phase=active?t:0;
    const u=wave(phase),press=o.open?2:active?Math.round((1+u)*1.3):0;
    if(kind!=="remains")groundShadow(p,0,0,17,4);
    if(kind==="floor"||kind==="switch"){
      const S=id==="rune-floor"?C:STEEL;
      if(id==="wall-button"){
        // a stretch of wall with a red push stone in an iron collar
        box(p,-13,0,26,24,3,STEEL);for(const y of[-6,-12,-18])p.line(-12,y,11,y,STEEL[1]);for(const [x,y] of[[-4,-17],[5,-11],[-7,-5],[6,-5],[7,-23],[-8,-11]])p.line(x,y,x,y+4,STEEL[1]);
        p.circle(0,-12,7,STEEL[0]);p.circle(0,-12,6,STEEL[3]);p.circle(0,-12,4.6,STEEL[0]);const d=press>1?0:-1;p.circle(0,-12+d*.4,4,RED[1]);p.circle(-.3,-12.6+d,3.3,RED[press>1?2:3]);if(press<2)p.line(-2,-15,0,-15,RED[4]);
        if(press>1)p.glow(0,-12,11,RED[3],.35);
      }else{
        slab(p,kind==="floor"?16:13,S,kind==="floor"?17:14,o.seed);
        if(id==="lever"){
          p.rect(-6,-8,12,5,C[0]);p.rect(-5,-7,10,2,C[1]);p.line(-6,-9,5,-9,C[4]);
          const a=o.open?1:active?u:-1,x=a*9,y=-21+Math.abs(a)*2;p.beam(0,-6,x,y,3.4,WOOD[0]);p.beam(0,-6,x,y,1.8,WOOD[3]);p.circle(x,y,3.4,RED[0]);p.circle(x-.2,y-.3,2.5,RED[2]);p.px(x-1,y-2,RED[4]);
        }else if(id==="rotating-switch"){
          p.ellipse(0,-7,9,5,C[0]);p.ellipse(0,-7.6,8,4.2,C[1]);for(let i=0;i<4;i++){const a=i*TAU/4;p.px(Math.cos(a)*11,-7+Math.sin(a)*6,GOLD[3]);}
          const a=phase*TAU,x=Math.cos(a)*7,y=Math.sin(a)*3.6;p.beam(-x,-8-y,x,-8+y,2.6,GOLD[1]);p.line(-x,-9-y,x,-9+y,GOLD[3]);p.circle(x,-8+y,1.6,GOLD[4]);p.circle(0,-9,2,C[3]);
        }else if(id==="rune-floor"){
          p.rect(-12,-14,24,11,C[1]);p.rect(-11,-13,22,9,C[0]);const L=active?C[3]:C[2],H=active?C[4]:C[2];
          p.polyline([[0,-13],[8,-9],[0,-5],[-8,-9],[0,-13]],L);p.line(0,-12,0,-6,H);p.line(-4,-9,4,-9,H);for(const s of[-1,1]){p.px(s*10,-12,L);p.px(s*10,-6,L);}
          if(active)p.glow(0,-9,15,C[3],0.3+.12*u);
        }else if(id==="collapsing-floor"){
          // the slab cracks, sags, and drops piece by piece into the dark
          const k=active?ease.inQuad(seg(t,.3,.62))*(1-seg(t,.86,.98)):0,shake=active&&t<.3?Math.round(Math.sin(t*90)):0;
          p.rect(-15,-16,30,15,C[0]);p.rect(-14,-13,28,12,STEEL[0]);p.line(-14,-15,13,-15,C[1]);
          for(const [i,Q] of[[[-14,-15],[-3,-15],[-6,-9],[-14,-7]],[[-2,-15],[14,-15],[14,-10],[3,-8],[-5,-9]],[[-14,-6],[-6,-8],[-2,-1],[-14,-1]],[[-5,-8],[3,-7],[8,-1],[-1,-1]],[[4,-7],[14,-9],[14,-1],[9,-1]]].entries()){
            const z=seg(k,i*.12,.52+i*.12);if(z>=1)continue;const cx=Q.reduce((a,q)=>a+q[0],0)/Q.length,cy=Q.reduce((a,q)=>a+q[1],0)/Q.length;
            const M=Q.map(([x,y])=>[cx+(x-cx)*(1-z*.7)+shake,cy+(y-cy)*(1-z*.7)+z*3]);p.poly(M,C[z>.5?1:i%2?2:3]);p.polyline([...M,M[0]],C[0]);}
          if(active&&t>.3&&t<.8)cloud(p,Array.from({length:6},(_,i)=>{const v=seg(t,.34+i*.03,.74);return[(i-2.5)*6,-3-9*v,3*Math.sin(Math.PI*v)];}),CREAM,.67);
        }else if(id==="pressure-plate"){
          const d=press>1?1:0;p.rect(-9,-12,18,10,C[0]);p.rect(-8,-12+d,16,8-d,C[3]);p.line(-8,-12+d,7,-12+d,C[4]);p.rect(-8,-4,16,d?1:2,C[1]);p.rect(-5,-10+d,10,4,C[2]);p.line(-5,-10+d,4,-10+d,C[1]);
          if(d)for(const x of[-11,10])p.px(x,-7,GOLD[4]);
        }else{
          const d=press>1?2:0;p.ellipse(0,-6,9,5.2,C[0]);p.ellipse(0,-6,8,4.4,C[1]);p.ellipse(0,-6,6.6,3.6,RED[0]);p.rect(-6,-9+d,12,3-d,RED[1]);p.ellipse(0,-9+d,6,3.2,RED[2]);p.ellipse(-.6,-9.5+d,4.6,2.2,RED[3]);p.line(-3,-11+d,0,-11+d,RED[4]);
        }
      }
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
    }else if(kind==="wall"){
      // round iron bars standing in a stone sill, tied by two rails with rivets
      const cell=id==="prison-cell",top=cell?-33:-30;
      if(cell)for(let y=top;y<-1;y+=3)p.blend(0,y,C[0],.0);
      for(let x=-15;x<=15;x+=5){p.rect(x-1,top,3,-top,C[0]);p.line(x-1,top,x-1,-1,C[3]);p.line(x,top,x,-1,C[2]);p.px(x-1,top+4,C[4]);}
      for(const y of[top+8,-9]){p.rect(-17,y-1,35,4,C[0]);p.rect(-17,y,35,1,C[3]);p.rect(-17,y+1,35,1,C[1]);for(let x=-15;x<=15;x+=5)p.px(x,y,C[4]);}
      p.rect(-18,-3,37,4,C[0]);p.rect(-17,-3,35,2,C[2]);p.line(-17,-3,17,-3,C[3]);
      if(cell){for(const s of[-1,1]){p.rect(s*20-3,-37,7,38,C[0]);p.rect(s*20-2,-36,5,36,C[2]);p.rect(s*20-2,-36,1,36,C[3]);for(let y=-30;y<0;y+=7)p.line(s*20-2,y,s*20+2,y,C[1]);}
        p.rect(-22,-39,45,5,C[0]);p.rect(-21,-38,43,3,C[2]);p.line(-21,-38,21,-38,C[4]);
        // a door in the bars, with its lock
        p.rect(-6,top,1,-top-2,C[4]);p.rect(6,top,1,-top-2,C[4]);p.rect(3,-19,5,6,GOLD[1]);p.rect(3,-19,4,2,GOLD[3]);p.px(5,-16,C[0]);}
    }else if(kind==="trap"){
      const burst=active?ease.outQuart(seg(t,0.2,0.46))*(1-seg(t,.58,.96)):0;
      if(id==="arrow-trap"){
        // a carved face in a wall block spits bolts across the floor
        slab(p,17,STEEL,9,o.seed);p.rect(-18,-26,14,24,STEEL[0]);p.rect(-17,-25,11,22,STEEL[2]);p.rect(-17,-25,11,3,STEEL[3]);p.line(-17,-25,-7,-25,STEEL[4]);p.rect(-6,-24,1,21,STEEL[1]);
        for(const x of[-14,-9]){p.rect(x-1,-20,2,2,STEEL[0]);if(active&&burst>.05)p.px(x-1,-20,RED[4]);}p.line(-16,-21,-13,-20,STEEL[0]);p.line(-7,-21,-10,-20,STEEL[0]);
        p.rect(-15,-15,8,6,STEEL[0]);for(const x of[-14,-11,-8])p.px(x,-15,STEEL[4]);
        if(active)for(let i=0;i<3;i++){const v=seg(t,.24+i*.1,.6+i*.1);if(v<=0||v>=1)continue;const x=-8+v*34,y=-13+i*1.6;p.line(x-7,y,x,y,WOOD[3]);p.line(x-7,y+1,x-1,y+1,WOOD[0]);p.px(x+1,y,STEEL[4]);p.px(x,y-1,STEEL[3]);p.px(x,y+1,STEEL[2]);p.px(x-7,y-1,RED[3]);p.px(x-8,y-1,RED[3]);p.px(x-7,y+1,RED[2]);}
      }else if(id==="swinging-blade-trap"){
        slab(p,17,STEEL,7,o.seed);
        // a gallows frame with a pendulum swinging a broad crescent blade through the corridor
        for(const x of[-15,15])post(p,x,-4,30,C);p.beam(-16,-33,16,-33,3,WOOD[1]);p.line(-16,-34,16,-34,WOOD[3]);
        const a=u*0.9,L=18,bx=Math.sin(a)*L,by=-33+Math.cos(a)*L;
        p.line(0,-33,bx,by,C[1]);p.line(1,-33,bx+1,by,C[3]);p.circle(0,-33,1.6,STEEL[3]);
        const pts=[],inner=[];for(let i=0;i<=8;i++){const q=a-1.2+i*0.3;pts.push([bx+Math.sin(q)*12,by-4+Math.cos(q)*9]);inner.unshift([bx+Math.sin(q)*6,by-4+Math.cos(q)*3.5]);}
        p.poly([...pts,...inner],C[0]);
        p.poly([...pts.map(([x,y])=>[x+(bx-x)*0.1,y+(by-4-y)*0.1]),...inner],C[2]);
        p.polyline(pts,C[4]);p.circle(bx,by,1.8,C[1]);
      }else{
        slab(p,17,STEEL,16,o.seed);
        const holes=[];for(let r=0;r<2;r++)for(let k=0;k<4+r;k++)holes.push([-12+k*6+(r?0:3),-11+r*7]);
        if(id==="spike-trap")for(const [i,[x,y]] of holes.entries()){
          const h=active?Math.max(1.5,burst*(13-(i%2)*2)):3;p.ellipse(x,y,2.4,1.5,STEEL[0]);
          p.tri(x-3,y+1,x,y-h-1,x+3.4,y+1,STEEL[0]);p.tri(x-2,y+.5,x,y-h,x+2.4,y+.5,STEEL[2]);p.line(x-1,y,x,y-h,STEEL[4]);
        }else if(id==="falling-rock-trap"){
          // its shadow grows on the slab, then the boulder lands and throws chips and dust
          const v=active?seg(t,.12,.46):1,y=-7-34*(1-v*v),hit=active?seg(t,.46,.9):0;
          p.ellipse(0,-6,4+8*v,2+3*v,STEEL[0]);p.polyline([[-14,-9],[-8,-7],[-3,-10]],STEEL[0]);p.polyline([[14,-4],[8,-6],[4,-3]],STEEL[0]);
          if(t<.93||!active)nugget(p,0,y-1,9*(1-seg(t,.86,.93)*(active?1:0)),["#3f3a44","#5d5560","#7f7680","#a69da0","#d5ccc2"].map(q=>parseInt(q.slice(5,7)+q.slice(3,5)+q.slice(1,3),16)|0xff000000),.4+v);
          if(hit>0&&hit<1){cloud(p,Array.from({length:9},(_,i)=>{const a=i*TAU/9,d=9+9*ease.outCubic(hit);return[Math.cos(a)*d,-4+Math.sin(a)*d*.4-3*hit,3.4*(1-hit*hit)*Math.min(1,hit*9)];}),CREAM,.84);
            for(let i=0;i<6;i++)nugget(p,(i-2.5)*(4+7*hit),-5-26*hit*(1-hit)*(1+i%3*.4),1.6*(1-hit),STEEL);}
        }else{
          const fire=id==="fire-trap";
          p.rect(-13,-14,26,12,STEEL[0]);p.rect(-12,-13,24,10,fire?RED[burst>.05?1:0]:LEAF[0]);
          if(fire&&burst>.05)p.glow(0,-10,24,GOLD[3],.42*burst);
          for(let x=-10;x<12;x+=5){p.line(x,-13,x,-4,STEEL[1]);p.line(x-1,-13,x-1,-4,STEEL[3]);}p.line(-12,-9,11,-9,STEEL[2]);
          if(fire){if(burst>.08)for(const [i,x] of[-9,9,-4,5,0].entries())flameLick(p,x+wave(t,5,i/5)*.7,-5+(i>>1),(9+i*1.6+2*wave(t,7,i/5))*burst,2.4*wave(t,4,i/3));else for(let i=0;i<3;i++)p.px(-8+i*8,-11-((phase*3+i/3)%1)*5,GOLD[3]);}
          else if(burst>.06){const G=[LEAF[0],LEAF[1],LEAF[2],LEAF[3],LEAF[4]];cloud(p,Array.from({length:11},(_,i)=>{const q=(i*.618)%1,h=burst*(5+18*rand(i,5,o.seed));return[(q-.5)*24*(1+burst*.35)+wave(t,2,q)*1.5,-6-h,(2.4+3.4*rand(i,6,o.seed))*Math.min(1,burst*1.6)];}),G,.84);for(let i=0;i<4;i++)p.ring(-9+i*6,-14-14*burst-i%2*5,1.4,1,LEAF[4]);}
          else for(let i=0;i<4;i++)p.px(-9+i*6,-10-i%2*3,LEAF[3]);
        }
      }
    }else if(kind==="block"){
      if(id==="dungeon-pillar"){
        // a fluted column on a square plinth under a square cap, one side bitten away, moss at its foot
        const D=STEEL;p.rect(-13,-6,26,7,D[0]);p.rect(-12,-5,24,5,D[2]);p.rect(-12,-8,24,3,D[3]);p.line(-12,-8,11,-8,D[4]);p.ellipse(0,-9,10,3,D[0]);p.ellipse(0,-9.6,9,2.2,D[3]);
        p.shade(-9,-36,9,-9,(x,y)=>{const e=x/8.4;if(Math.abs(e)>1)return 0;if(x>5&&y>-27&&y<-22+(x-5)*.6)return 0;const f=Math.sin(x*1.75+.6);return Math.abs(e)>.86?D[0]:f>.62?D[e<-.1?4:3]:f<-.62?D[e<.3?2:1]:D[e<-.3?3:e<.4?2:1];});
        p.polyline([[-3,-32],[-1,-28],[-4,-24],[-2,-20]],D[0]);
        p.ellipse(0,-36,10,2.6,D[0]);p.rect(-13,-44,26,8,D[0]);p.rect(-12,-40,24,3,D[2]);p.rect(-12,-43,24,3,D[3]);p.line(-12,-43,11,-43,D[4]);p.line(-12,-38,11,-38,D[1]);
        for(const [x,y] of[[-11,-8],[-9,-9],[-8,-6],[9,-3],[6,-9]]){p.px(x,y,LEAF[3]);p.px(x+1,y,LEAF[2]);p.px(x,y+1,LEAF[1]);}
        return;
      }
      const h=id==="rune-block"?19:15;
      box(p,-13,0,26,h,6,C);
      // a sunk panel on the front with a beveled frame and studs at its corners
      p.rect(-10,-h+3,20,h-6,C[1]);p.line(-10,-h+3,9,-h+3,C[0]);p.line(-10,-h+3,-10,-4,C[0]);p.line(-9,-4,9,-4,C[3]);for(const x of[-12,11])for(const y of[-h+1,-2])p.px(x,y,C[4]);
      if(id==="pushable-block"){for(const s of[-1,1]){p.line(s*3,-7,s*7,-7,C[4]);p.px(s*6,-8,C[4]);p.px(s*6,-6,C[4]);}}
      if(id.includes("rune")||id.includes("pedestal")){rune(p,0,-h/2,C);if(active)p.glow(0,-h/2,12,C[3],.3+.1*u);}
    }else if(kind==="optics"){
      box(p,-11,0,22,8,4,C);post(p,0,-4,16,C);
      p.poly([[0,-33],[9,-25],[7,-16],[0,-12],[-7,-16],[-9,-26]],C[1]);
      p.poly([[0,-31],[7,-25],[0,-14],[-6,-24]],C[3]);p.line(0,-31,0,-15,C[4]);
      if(active&&id!=="magic-crystal"){
        const x=id==="rotating-mirror"?u*25:id==="laser-receiver"?-24:25;
        p.line(0,-22,x,-22+u*3,C[4]);p.glow(0,-22,10,C[3],.3);
      }
    }else if(kind==="shrine"){
      const isCircle=/spawner|circle/.test(id);
      if(/fountain/.test(id)){fountain(p,id==="healing-fountain"?LEAF:WATER,phase,active);}
      else if(id==="ancient-statue"){guardian(p,STEEL,active);}
      else if(isCircle)circleOfRunes(p,id==="enemy-spawner"?RED:C,phase,active,id!=="enemy-spawner");
      else{
        p.ellipse(0,-2,20,7,C[1]);p.ellipse(0,-4,17,4.5,C[2]);
        box(p,-12,-4,24,13,5,C);
        if(active)rune(p,0,-18,C);
      }
      if(/altar/.test(id)){
        // a slab across the block, a carved panel on its face, a candle burning at each end; the sacrifice altar
        // draped in red with a bowl and a ritual knife on it
        const blood=id==="sacrifice-altar";
        p.rect(-14,-19,28,3,C[0]);p.rect(-13,-19,26,2,C[3]);p.line(-13,-19,12,-19,C[4]);
        p.rect(-7,-13,14,7,C[1]);p.rect(-6,-12,12,5,C[0]);rune(p,0,-9.5,blood?RED:C);
        if(blood){p.poly([[-9,-19],[9,-19],[8,-8],[5,-10],[2,-8],[-2,-10],[-5,-8],[-8,-10]],RED[1]);p.line(-9,-19,9,-19,RED[3]);
          p.ellipse(-3,-21,3,1.4,STEEL[1]);p.ellipse(-3,-21.5,2,0.8,RED[2]);p.line(3,-21,8,-22,STEEL[4]);p.rect(1,-22,2,2,WOOD[1]);
          if(active)p.glow(0,-14,14,RED[3],0.25+0.1*u);}
        for(const x of[-11,11]){p.rect(x-1,-25,3,6,CREAM[3]);p.px(x-1,-25,CREAM[4]);
          if(active){const f=Math.sin((phase*3+x)*TAU)*0.6;p.poly([[x-1,-26],[x+2,-26],[x+0.5+f,-30]],GOLD[3]);p.px(x,-27,CREAM[4]);p.glow(x,-27,5,GOLD[3],0.3);}}
      }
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
      }else{
        // an adventurer who did not make it: a ribcage, crossed long bones, a skull with its jaw dropped, a rusted sword
        const B=CREAM,ink=STEEL[0];
                p.beam(-14,-1,10,-5,1.4,STEEL[1]);p.line(-14,-2,9,-6,WOOD[3]);p.rect(6,-7,2,4,WOOD[1]);p.line(5,-8,9,-4,GOLD[1]);
        for(const [x0,y0,x1,y1] of[[-13,-6,-1,0],[-13,0,-1,-6]]){p.beam(x0,y0,x1,y1,1.6,B[3]);for(const [x,y] of[[x0,y0],[x1,y1]]){p.circle(x,y,1.3,B[4]);}}
        for(let i=0;i<4;i++){const y=-9+i*2;p.arc(9,y,5-i*0.5,1,-0.2,Math.PI+0.2,B[i%2?2:3]);}
        p.line(9,-14,9,-2,B[1]);p.line(9,-14,9,-3,B[3]);
        round(p,-4,-10,5.5,5,B);p.rect(-7,-11,2,2,ink);p.rect(-3,-11,2,2,ink);p.px(-5,-8,ink);
        p.rect(-7,-6,6,2,B[2]);for(const x of[-6,-4,-2])p.px(x,-6,ink);
        p.px(-6,-13,B[4]);
      }
    }else{
      const w=id.includes("boss")?18:13;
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
      else {box(p,-w,0,w*2,15,4,C);p.poly([[-w,-15],[w,-15],[w+3,o.open?-25:-19],[-w+3,o.open?-25:-19]],C[2]);
        p.rect(-4,-16,8,6,GOLD[3]);p.px(0,-13,C[0]);}
    }
  });
  // props you walk up to get the colored outline and worked surfaces of the rest of the set
  return withSurfaceDetail({...fx,meta:{...fx.meta,collision:{width:kind==="portal"?22:kind==="wall"?30:kind==="block"?26:0,height:10},
    ...(isTrap?{events:{contact:fx.meta.duration*.46,damage:fx.meta.duration*.5}}:{})}},undefined,{outline:true,min:40});
}
