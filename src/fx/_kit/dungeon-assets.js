import { ease, rand, seg, TAU } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, box, post, round, wave } from "./art.js";
import { hot, vapor } from "./machine.js";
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
      const w=kind==="floor"?17:13;
      box(p,-w,0,w*2,4,7,C);
      p.poly([[-w+2,-4],[-w+6,-9],[w+3,-9],[w-1,-4]],C[1]);
      if(id==="lever"){
        p.beam(0,-7,7+u*5,-24,4,WOOD[2]);round(p,7+u*5,-24,3,3,RED);
      }else if(id==="rotating-switch"){
        p.ellipse(0,-7,8,3.8,C[2]);p.line(0,-7,Math.cos(phase*TAU)*7,-7+u*3,C[4]);
      }else if(id==="rune-floor"){
        rune(p,0,-7,C);p.glow(0,-7,9,C[3],0.18+.14*u);
      }else{
        if(id==="pressure-plate")p.rect(-9,-11+press,19,5,C[3]);
        else p.ellipse(0,-9+press,8,3.5,id==="collapsing-floor"?C[0]:C[3]);
        p.line(-4,-10+press,4,-10+press,C[4]);
        if(id==="wall-button"){post(p,0,0,23,C);p.circle(0,-20,4,RED[3]);}
      }
    }else if(kind==="portal"){
      const glow=/complete|boss/.test(id)&&active;
      p.poly([[-20,0],[-20,-25],[-15,-38],[-9,-42],[9,-42],[15,-38],[20,-25],[20,0]],STEEL[0]);
      p.polyline([[-18,0],[-18,-26],[-13,-37],[-7,-40],[7,-40],[13,-37],[18,-26],[18,0]],STEEL[3]);
      p.poly([[-13,0],[-13,-24],[-8,-33],[8,-33],[13,-24],[13,0]],o.open?STEEL[0]:C[2]);
      if(id==="dungeon-exit"){p.tri(-5,-21,0,-28,5,-21,GOLD[4]);p.line(0,-22,0,-16,GOLD[3]);}
      if(glow){p.ellipse(0,-16,10,14,C[1]);rune(p,0,-16,C);p.glow(0,-16,10,C[3],.25);}
      if(id.includes("locked")){p.rect(-4,-15,9,8,GOLD[2]);p.px(0,-11,STEEL[0]);}
      if(id==="prison-gate")for(let x=-10;x<=10;x+=5)p.line(x,-26,x,0,STEEL[3]);
    }else if(kind==="wall"){
      for(let x=-15;x<=15;x+=5){p.beam(x,0,x,-30,3,C[1]);p.line(x-1,0,x-1,-30,C[3]);}
      p.line(-16,-21,16,-21,C[4]);p.line(-16,-4,16,-4,C[3]);
      if(id==="prison-cell"){post(p,-18,0,35,STEEL);post(p,18,0,35,STEEL);p.line(-17,-30,17,-30,STEEL[3]);}
    }else if(kind==="trap"){
      box(p,-17,0,34,6,6,C);
      const burst=active?ease.outQuart(seg(t,0.2,0.46))*(1-seg(t,.58,.96)):0;
      if(id==="spike-trap")for(let x=-12;x<16;x+=6){
        p.ellipse(x,-7,2.5,1.5,C[0]);
        if(burst>.08){p.tri(x-2,-7,x,-7-burst*15,x+2,-7,C[3]);p.line(x-1,-8,x,-8-burst*14,C[4]);}
      }
      else if(id==="arrow-trap"){
        box(p,-15,0,9,23,4,C);for(let i=0;i<3;i++){const x=-8+t*27;if(burst>0.09)p.line(x-3,-12+i*3,x+5,-12+i*3,C[4],burst);}
      }else if(id==="falling-rock-trap")round(p,1,-28+burst*18,8,7,C);
      else if(id==="swinging-blade-trap"){
        // a gallows frame with a pendulum swinging a broad crescent blade through the corridor
        for(const x of[-15,15])post(p,x,-4,30,C);p.beam(-16,-33,16,-33,3,WOOD[1]);p.line(-16,-34,16,-34,WOOD[3]);
        const a=u*0.9,L=18,bx=Math.sin(a)*L,by=-33+Math.cos(a)*L;
        p.line(0,-33,bx,by,C[1]);p.line(1,-33,bx+1,by,C[3]);p.circle(0,-33,1.6,STEEL[3]);
        const pts=[],inner=[];for(let i=0;i<=8;i++){const q=a-1.2+i*0.3;pts.push([bx+Math.sin(q)*12,by-4+Math.cos(q)*9]);inner.unshift([bx+Math.sin(q)*6,by-4+Math.cos(q)*3.5]);}
        p.poly([...pts,...inner],C[0]);
        p.poly([...pts.map(([x,y])=>[x+(bx-x)*0.1,y+(by-4-y)*0.1]),...inner],C[2]);
        p.polyline(pts,C[4]);p.circle(bx,by,1.8,C[1]);
      }else if(id==="poison-trap"){
        for(let i=0;i<5;i++){
          const x=i*6-12;
          p.ellipse(x,-7,2.5,1.5,C[0]);p.px(x,-8,LEAF[3]);
          if(burst>.12)p.circle(x,-9-burst*(4+i%3*3),1+i%2,LEAF[3],burst*.55);
        }
      }
      else if(burst>0.08)hot(p,-13,-23,26,17,t,true);
    }else if(kind==="block"){
      const h=id==="dungeon-pillar"?35:id==="rune-block"?19:15;
      box(p,-13,0,26,h,6,C);p.line(-11,-4,11,-4,C[3]);
      if(id.includes("rune")||id.includes("pedestal")){rune(p,0,-h+1,C);if(active)p.glow(0,-h,8,C[3],.19);}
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
      else{
        p.ellipse(0,-2,20,7,C[1]);p.ellipse(0,-4,17,4.5,C[2]);
        if(!isCircle)box(p,-12,-4,24,13,5,C);
        if(isCircle||active)rune(p,0,isCircle?-5:-18,C);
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
        p.ellipse(0,y,10,5,C[3]);hot(p,-8,y-9,17,10,phase,active);if(active)vapor(p,0,y-10,phase,o.seed,CREAM,3);
      }
    }else if(kind==="remains"){
      if(id==="cobweb"){
        for(let i=0;i<6;i++){const a=i*TAU/6;p.line(0,-19,Math.cos(a)*20,-19+Math.sin(a)*17,CREAM[2]);}
        for(const d of [6,12,18])p.arc(0,-19,d,1,0,TAU,CREAM[2]);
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
