import { hex, ramp, rand } from "../../core/index.js";
const hexDark=["#0d0a12","#1a1520"].map(hex);
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, box, post, wave } from "./art.js";
import { icon } from "./farm-ui.js";
import { groundShadow } from "./sprite.js";
import { exhaust, vapor } from "./machine.js";
import { BARK, glasshouse, GLASS, MOSSY, PLUM, roof, SLATE, slope, STRAW, TILE } from "./roofs.js";
import { withSurfaceDetail } from "./surface-detail.js";

const signs={blacksmith:"steel-ingot","lumber-house":"wood","mining-house":"ore",bakery:"bread",restaurant:"soup",tavern:"coffee",
  "fishing-hut":"fish","hunter-hut":"raw-meat","potion-shop":"small-health-potion","weapon-shop":"steel-ingot","seed-shop":"seed",
  "clothing-shop":"cloth","merchant-house":"coin-pouch","town-hall":"coin",library:"paper",museum:"fossil",temple:"magic-orb",
  shrine:"soul-shard",church:"golden-egg","bank-building":"gold-bar","factory-building":"gear","power-station":"battery",
  warehouse:"plank",laboratory:"circuit-board","animal-shelter":"animal-feed",pigsty:"raw-meat","sheep-pen":"wool",
  "duck-house":"egg","fish-farm":"fish","upgraded-barn":"milk","upgraded-coop":"egg",
  "upgraded-greenhouse":"seed","portal-building":"spirit-essence","abandoned-house":"bark"};
const towers=/tower/;
const gates=/entrance|portal/;
const factories=/factory|power|warehouse|laboratory|smith/;
const animal=/shelter|pigsty|pen|duck|fish-farm|barn|coop|greenhouse/;
const civic=/hall|library|museum|temple|shrine|church|bank/;
// a roof for each, picked to sit with its walls: baked tile and straw over plaster, slate over stone, moss over old wood
const roofOf={bakery:STRAW,"clothing-shop":PLUM,"seed-shop":MOSSY,"potion-shop":PLUM,"weapon-shop":SLATE,restaurant:TILE,tavern:TILE,"merchant-house":SLATE,
  "abandoned-house":BARK,library:TILE,museum:MOSSY,"bank-building":SLATE,"town-hall":SLATE,temple:TILE,church:SLATE,shrine:TILE,"factory-building":SLATE,
  "power-station":SLATE,warehouse:SLATE,laboratory:SLATE,blacksmith:SLATE,"upgraded-barn":SLATE,"upgraded-coop":TILE,"fishing-hut":MOSSY,"duck-house":STRAW,
  "upgraded-greenhouse":GLASS,pigsty:STRAW,"sheep-pen":STRAW,"animal-shelter":STRAW,"hunter-hut":MOSSY,"fish-farm":TILE,"lumber-house":MOSSY,"mining-house":SLATE,
  "clock-tower":SLATE,"magic-tower":PLUM,watchtower:BARK};
const PLASTER=ramp(["#54403f","#a58b76","#dcc9a6","#efe3c6","#fdf6e0"]);
/** Plaster between dark timbers on a stone footing: the front of a town house. */
function timbered(p,W,h,d,floors=1){
  const H=h/floors;
  for(let f=0;f<floors;f++){
    const y=-f*H;p.rect(-W,Math.round(y-H),W*2,3,WOOD[1]);p.line(-W+1,Math.round(y-H)+1,W-2,Math.round(y-H)+1,WOOD[3]);
    for(const x of [-W,W-3]){p.rect(x,Math.round(y-H),3,H,WOOD[1]);p.line(x+1,Math.round(y-H),x+1,y-1,WOOD[3]);}
    p.line(W+1,Math.round(y-H),W+d-1,Math.round(y-H)-d+2,WOOD[0]);
  }
  p.line(W+d-1,-d-1,W+d-1,-h-d+1,WOOD[0]);p.rect(-W,-4,W*2,4,STEEL[1]);
  for(let x=-W+1,i=0;x<W-2;x+=6,i++){p.rect(x,-4,5,3,STEEL[i%3?2:3]);p.line(x,-4,x+4,-4,STEEL[3]);}
  p.poly([[W,0],[W+d,-d],[W+d,-d-4],[W,-4]],STEEL[1]);
}
const plastered=/bakery|clothing|restaurant|tavern|merchant|potion/;
const thatch=ramp(["#443e2d","#77633d","#a7904e","#c9b375","#e3d69d"]);
const rotwood=ramp(["#282d2c","#3f4440","#5d5948","#76745a","#a6a27b"]);
// civic halls are cut sandstone, workshops brick: both laid in courses instead of a flat grey slab
const SAND=ramp(["#4a3b3a","#7d6656","#b39a7c","#d8c3a0","#f1e4c6"]);
const BRICK=ramp(["#3d2a2e","#6b3a36","#9a5045","#c06e58","#e3a07e"]);

/** Courses on a box's front face (x..x+w, y-h..y) and its side, for stone and brick walls. */
function masonry(p,x,y,w,h,d,wall){
  if(wall!==SAND&&wall!==BRICK)return;
  const brick=wall===BRICK,rowH=brick?3:4,len=brick?6:9;
  for(let yy=y-2,k=0;yy>y-h+1;yy-=rowH,k++){
    p.line(x+1,yy,x+w-2,yy,wall[1]);
    for(let xx=x+1+(k%2?len>>1:0);xx<x+w-2;xx+=len){
      p.line(xx,yy-1,xx,Math.max(y-h+2,yy-rowH+1),wall[1]);
      p.px(xx+1,Math.max(y-h+2,yy-rowH+1),wall[3]);
    }
    p.line(x+w,yy,x+w+d-1,yy-d+1,wall[0]);
  }
}
/** Upright boards between heavy corner beams, tied by a rail every storey: for timber towers. */
function boards(p,x,y,w,h,d,wall){
  for(let X=x+3,i=0;X<x+w-3;X+=4,i++){p.line(X,y-h+2,X,y-2,wall[1]);p.line(X+1,y-h+2,X+1,y-2,wall[i%3===1?2:3]);}
  for(let Y=y-h+18;Y<y-6;Y+=19){p.rect(x+1,Y,w-2,3,wall[1]);p.line(x+1,Y,x+w-2,Y,wall[4]);p.line(x+w,Y+1,x+w+d-2,Y-d+2,wall[0]);}
  for(const X of[x,x+w-4]){p.rect(X,y-h+1,4,h-1,wall[0]);p.rect(X+1,y-h+1,2,h-2,wall[3]);p.line(X+1,y-h+1,X+1,y-2,wall[4]);}
}
/** Shingle courses over a roof polygon: a shadow row every three pixels, notched in a staggered pattern. */
export function shingles(p,pts,C){
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for(const [x,y] of pts){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  const inside=(x,y)=>{let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [xi,yi]=pts[i],[xj,yj]=pts[j];
    if((yi>y)!==(yj>y)&&x<((xj-xi)*(y-yi))/(yj-yi)+xi)c=!c;}return c;};
  for(let y=Math.ceil(y0)+1;y<y1-1;y++)for(let x=Math.ceil(x0)+1;x<x1-1;x++){
    if(!inside(x+.5,y+.5)||!inside(x+.5,y-.5)||!inside(x+.5,y+1.5))continue;
    const row=Math.floor((y-y0)/3),r=(y-Math.floor(y0))%3;
    if(r===0)p.px(x,y,C[1]);else if(r===1&&(x+row*2)%5===0)p.px(x,y,C[1]);else if(r===1&&(x+row*2)%5===1)p.px(x,y,C[3]);
  }
}


// Each building gets its own outline, so they read apart before the sign or roof colour does.
const shapes={
  bakery:"store","clothing-shop":"store","seed-shop":"store","potion-shop":"store","weapon-shop":"store",restaurant:"store",
  tavern:"tall","merchant-house":"tall","abandoned-house":"ruin",
  library:"dome",museum:"dome","bank-building":"portico","town-hall":"portico",temple:"temple",church:"steeple",shrine:"pagoda",
  "factory-building":"sawtooth","power-station":"plant",warehouse:"vault",laboratory:"lab",blacksmith:"smithy",
  "upgraded-barn":"gambrel","upgraded-coop":"stilts","fishing-hut":"stilts","duck-house":"aframe","upgraded-greenhouse":"glass",
  pigsty:"pen","sheep-pen":"pen","animal-shelter":"leanto","hunter-hut":"leanto","fish-farm":"ponds",
  "lumber-house":"gable","mining-house":"gable",
};
const widths={store:28,tall:26,ruin:27,dome:33,portico:33,temple:32,steeple:27,pagoda:24,sawtooth:36,plant:36,vault:36,lab:31,
  smithy:30,gambrel:32,stilts:26,aframe:22,glass:30,pen:34,leanto:28,ponds:35,gable:28};

function window(p,x,y,C,active){
  p.rect(x-5,y-6,11,13,WOOD[0]);p.rect(x-4,y-5,9,11,active?GOLD[3]:WATER[2]);
  p.line(x-4,y-5,x+4,y-5,active?GOLD[2]:WATER[1]);p.line(x+4,y-4,x+4,y+5,WOOD[1]);
  p.line(x,y-5,x,y+5,WOOD[2]);p.line(x-4,y,x+4,y,WOOD[2]);p.line(x-5,y+6,x+5,y+6,C[4]);
}
function doorway(p,x,y,w,h,C,open){
  p.rect(x-w,y-h,w*2,h,C[0]);p.rect(x-w+1,y-h+1,w*2-2,h-1,open?STEEL[0]:WOOD[2]);
  if(!open){p.line(x-3,y-h+2,x-3,y-2,WOOD[4]);p.px(x+3,y-8,GOLD[4]);}
}
function siding(p,W,h,wall){for(let i=0;i<8;i++){const y=-3-i*5;if(y>-h)p.line(-W+2,y,W-3,y,wall[1]);}}
function awning(p,x0,x1,y,A){
  p.rect(x0-1,y-1,x1-x0+2,9,A[0]);
  for(let x=x0,i=0;x<x1;x+=5,i++){
    const c=i%2?CREAM[4]:A[3],w=Math.min(5,x1-x);
    p.rect(x,y,w,7,c);p.rect(x+1,y+7,Math.max(1,w-2),1,c);
  }
  p.line(x0,y,x1-1,y,A[4]);p.line(x0,y+9,x1-1,y+9,STEEL[0]);
}
function shopWindow(p,x,y,w,active){
  p.rect(x,y,w,10,WOOD[0]);p.rect(x+1,y+1,w-2,8,active?GOLD[3]:WATER[2]);
  p.line(x+1,y+1,x+w-2,y+1,CREAM[4]);for(let i=x+4;i<x+w-1;i+=5)p.line(i,y+1,i,y+8,WOOD[1]);
}
function stack(p,x,top,w,C){p.rect(x,top,w,-top,C[0]);p.rect(x+1,top+1,w-2,-top-1,C[2]);p.line(x+1,top+1,x+1,-1,C[3]);p.rect(x-1,top,w+2,2,C[1]);}

/** Roofs one above another, each with its corners swept up. list: [x0, x1, wall top, depth, rise, inset]. */
function tiers(p,C,wall,seed,list){
  for(const [i,[x0,x1,y,d,rise,inset]] of list.entries()){
    if(i){box(p,x0,y+9,x1-x0,9,d,wall);for(let x=x0+4;x<x1-2;x+=6)p.rect(x,y+3,3,4,wall[0]);}
    roof(p,"hip",{x0,x1,y,d,rise,e:6,C,wall,inset,seed});
    for(const [x,q,s] of [[x0-6,y+3,-1],[x1+6,y+3,1],[x1+6+d,y+3-d,1]]){p.line(x,q,x+s*3,q-3,C[0]);p.line(x,q-1,x+s*2,q-3,C[3]);p.px(x+s*3,q-4,GOLD[3]);}
  }
}
/** A flat roof behind a parapet, tarred. */
function flatTop(p,x0,x1,h,d){p.poly([[x0+3,-h-1],[x0+d+1,-h-d+1],[x1+d-3,-h-d+1],[x1-1,-h-1]],STEEL[1]);p.line(x0+3,-h-1,x1-1,-h-1,STEEL[0]);p.line(x0+d+1,-h-d+1,x1+d-3,-h-d+1,STEEL[2]);}
function siding2(p,x,y,w,h){for(let q=y-4;q>y-h+2;q-=5)p.line(x+2,q,x+w-3,q,WOOD[1]);}

export function extraBuilding(id){
  const mode=towers.test(id)?"tower":gates.test(id)?"gate":factories.test(id)?"industry":animal.test(id)?"farm":civic.test(id)?"civic":"house";
  const shape=mode==="tower"||mode==="gate"?mode:shapes[id]??"gable";
  const index=[...id].reduce((a,b,i)=>a+b.charCodeAt(0)*(i+1),0);
  const palette=roofOf[id]??STEEL;
  const W=mode==="tower"?18:mode==="gate"?29:widths[shape];
  const size=[96,112],origin=[48,96];
  const fx=asset({name:id.replaceAll("-"," "),desc:`A top-down ${id.replaceAll("-"," ")} with a selectable door and interior lights.`,
    tags:["building",mode,shape],size,origin,palette,duration:3,fps:12,
    options:{open:false,active:true,...(id==="watchtower"?{snow:false}:id==="fishing-hut"?{thatch:false,water:true}:id==="potion-shop"?{weathered:false}:{})}},(p,t,C,o)=>{
    groundShadow(p,0,0,W+5,6);
    const weathered=id==="potion-shop"&&o.weathered;
    const wall=weathered?rotwood:mode==="civic"?SAND:mode==="industry"?BRICK:mode==="gate"||id==="magic-tower"?STEEL:plastered.test(id)?PLASTER:WOOD;
    const cover=(form,q)=>roof(p,form,{C,wall,d:10,seed:index,...q});
    let signY=null,signX=0;
    if(shape==="gate"){
      const magic=id.includes("portal"),dungeon=id.includes("dungeon"),mine=id.includes("mine");
      const R=STEEL;
      // a hill of piled boulders, back to front, so the outline is lumpy, each stone lit from the top left
      const boulder=(x,y,rx,ry)=>{p.ellipse(x,y,rx,ry,R[0]);p.ellipse(x,y+0.3,rx-1,ry-1,R[1]);
        p.ellipse(x-rx*0.2,y-ry*0.25,rx*0.7,ry*0.6,R[2]);p.ellipse(x-rx*0.38,y-ry*0.45,rx*0.32,ry*0.25,R[3]);};
      for(const [x,y,rx,ry] of [[-6,-44,13,11],[11,-42,12,10],[-21,-31,11,11],[22,-28,10,11],[0,-26,24,22],
        [-27,-11,8,11],[27,-11,8,11],[-19,-8,10,8],[19,-8,10,8]])boulder(x,y,rx,ry);
      // moss and tufts over the crown of the hill
      for(const [x,y,r] of [[-8,-53,5],[3,-54,4],[13,-50,4],[-20,-40,3.5]]){p.ellipse(x,y,r,r*0.55,LEAF[1]);p.ellipse(x-0.5,y-0.6,r-1,r*0.4,LEAF[3]);}
      for(const x of [-12,7,18])p.line(x,-56+Math.abs(x)/6,x+1,-59+Math.abs(x)/6,LEAF[4]);
      // the mouth: an arch stepping into the dark
      const arch=(w,h,dy=0)=>{const pts=[[-w,0]];for(let i=0;i<=10;i++){const a=Math.PI*(1-i/10);pts.push([Math.cos(a)*w,-h+w*0.9-Math.sin(a)*w*0.9+dy]);}pts.push([w,0]);return pts;};
      const mouth=arch(12,28);
      p.poly(mouth,R[0]);p.poly(arch(10,26,1),hexDark[1]);p.poly(arch(7,22,2),hexDark[0]);
      p.polyline(mouth.slice(1,-1),R[3]);
      if(!dungeon&&!magic)for(const [x,h] of [[-6,3],[-1,4],[4,2.5],[8,2]])p.tri(x-1.2,-26+Math.abs(x)*0.6,x+1.2,-26+Math.abs(x)*0.6,x,-26+Math.abs(x)*0.6+h,R[1]);
      if(dungeon){ // an arch of cut voussoirs and a keystone, a portcullis half raised
        for(let i=0;i<9;i++){const a0=Math.PI*(1-i/9),a1=Math.PI*(1-(i+1)/9),r0=12,r1=17,cy=-17;
          const q=[[Math.cos(a0)*r0,cy-Math.sin(a0)*r0],[Math.cos(a0)*r1,cy-Math.sin(a0)*r1],[Math.cos(a1)*r1,cy-Math.sin(a1)*r1],[Math.cos(a1)*r0,cy-Math.sin(a1)*r0]];
          p.poly(q,i===4?STEEL[4]:i&1?STEEL[2]:STEEL[3]);p.polyline([...q,q[0]],STEEL[0]);}
        for(const a of [-1,1]){p.rect(a>0?12:-17,-17,5,17,STEEL[2]);p.line(a>0?12:-17,-17,a>0?16:-13,-17,STEEL[0]);p.line(a>0?12:-17,-9,a>0?16:-13,-9,STEEL[0]);}
        for(let x=-9;x<=9;x+=3){p.line(x,-27+Math.abs(x)*0.5,x,-12,STEEL[1]);p.px(x,-11,STEEL[3]);}
        p.line(-10,-20,10,-20,STEEL[1]);
        for(const x of [-21,21]){p.line(x,-10,x,-20,WOOD[1]);p.rect(x-1,-23,3,3,GOLD[3]);if(o.active)p.glow(x,-23,5,GOLD[4],.28);}
      }
      if(mine){ // a timber frame with braces, rails running out, a lantern on the lintel
        for(const x of [-14,13]){p.rect(x,-27,3,27,WOOD[1]);p.line(x,-27,x,-1,WOOD[3]);}
        p.rect(-16,-30,33,4,WOOD[1]);p.line(-16,-30,16,-30,WOOD[4]);p.line(-11,-26,-8,-29,WOOD[2]);p.line(11,-26,8,-29,WOOD[2]);
        for(let y=-1;y>-12;y-=3)p.line(-7+y*0.3,y,7-y*0.3,y,WOOD[0]);
        p.line(-6,1,-3,-12,STEEL[3]);p.line(6,1,3,-12,STEEL[3]);
        p.line(0,-26,0,-23,STEEL[1]);p.rect(-1,-23,3,3,GOLD[3]);if(o.active)p.glow(0,-21,7,GOLD[4],.3);
      }
      if(magic){ // a ring of standing stone carved with runes, the gate swirling
        for(let i=0;i<7;i++){const a=Math.PI*(1-i/6),x=Math.cos(a)*15,y=-15-Math.sin(a)*15;p.rect(x-1,y-1,3,3,STEEL[3]);p.px(x,y,o.active?VIOLET[4]:VIOLET[2]);}
        for(const x of [-21,20]){p.poly([[x-3,-25],[x,-34],[x+4,-25],[x,-22]],VIOLET[1]);p.line(x,-32,x,-25,WATER[4]);}
        if(o.active){p.ellipse(0,-14,10,13,VIOLET[2]);p.arc(0,-15,9,2,-Math.PI+t*6.28,t*6.28,VIOLET[4]);p.arc(0,-15,5,1,t*6.28,Math.PI+t*6.28,VIOLET[3]);p.glow(0,-14,10,VIOLET[3],.17);}
      }
    }else if(shape==="tower"){
      const mage=id==="magic-tower",watch=id==="watchtower";
      box(p,-W,0,W*2,59,7,wall);if(wall===WOOD)boards(p,-W,0,W*2,59,7,wall);
      if(watch){ // open lookout with battlements instead of a cone
        p.rect(-W-4,-66,W*2+8,8,wall[0]);p.rect(-W-3,-65,W*2+6,6,wall[3]);
        for(let x=-W-4;x<W+4;x+=6)p.rect(x,-71,4,5,wall[2]);
        p.line(-W+4,-50,W-4,-50,wall[1]);post(p,-W+3,-66,10,WOOD);post(p,W-3,-66,10,WOOD);
        p.rect(-W+5,-79,W*2-10,4,C[2]);p.line(0,-79,0,-90,WOOD[1]);p.poly([[1,-90],[9,-87],[1,-84]],RED[3]);
        if(o.snow){
          p.poly([[-W+4,-79],[-11,-82],[1,-81],[W-5,-79],[W-8,-76],[-3,-77],[-8,-76],[-W+5,-77]],STEEL[4]);
          p.line(-W+6,-77,-8,-77,STEEL[3]);p.line(-1,-77,W-8,-77,STEEL[3]);
          for(let x=-W-4;x<W+4;x+=6){p.rect(x,-72,4,3,STEEL[4]);p.px(x+2,-69,STEEL[3]);}
          p.polyline([[-W-3,-63],[-11,-63],[-9,-62],[-5,-62]],STEEL[3]);
          p.line(-5,-34,5,-34,STEEL[4]);
        }
      }else{
        cover("spire",{x0:-W,x1:W,y:-59,d:7,rise:mage?28:25});
        if(mage){
          const bob=Math.round(wave(t,1)*2);p.circle(3,-91+bob,3,VIOLET[3]);p.px(2,-92+bob,CREAM[4]);
          if(o.active)p.glow(3,-91+bob,6,VIOLET[4],.25);
          for(const x of [-11,11])p.polyline([[x,-29],[x-3,-24],[x,-20],[x+3,-24],[x,-29]],VIOLET[3]);
        }
      }
      if(wall===WOOD){p.rect(-9,-23,18,23,WOOD[0]);p.rect(-8,-22,16,22,WOOD[3]);}doorway(p,0,0,7,20,wall===WOOD?[WOOD[0],WOOD[1],WOOD[1],WOOD[2],WOOD[3]]:wall,o.open);
      if(id==="clock-tower"){p.circle(0,-46,9,GOLD[2]);p.circle(0,-46,7,CREAM[3]);p.line(0,-46,3,-48,STEEL[0]);p.line(0,-46,0,-51,STEEL[0]);}
      else window(p,0,-40,C,o.active);
    }else if(shape==="store"){
      const h=33,hip=/clothing|potion|weapon/.test(id);box(p,-W,0,W*2,h,10,wall);if(wall===PLASTER)timbered(p,W,h,10);else siding(p,W,h,wall);
      cover(hip?"hip":"eaves",{x0:-W,x1:W,y:-h,rise:16,kind:id==="bakery"?"straw":"tiles",C:weathered?rotwood:C});
      exhaust(p,W-13,-h-22,7,14,BRICK);
      if(weathered){
        p.polyline([[-W,-32],[-16,-32],[-13,-29],[-5,-31],[4,-31],[7,-28],[16,-30],[W,-30]],LEAF[2]);
        for(const [x,y] of [[-20,-31],[11,-31],[23,-20]])p.polyline([[x,y],[x+1,y+7],[x-2,y+10]],LEAF[1]);
        for(const x of [-22,22])p.polyline([[x,-8],[x-2,-5],[x+1,-3],[x,0]],wall[0]);
      }else awning(p,-W+1,W-1,-25,[RED,LEAF,WATER,VIOLET,GOLD][index%5]);
      shopWindow(p,-W+4,-14,14,o.active);shopWindow(p,W-18,-14,14,o.active);
      doorway(p,0,0,7,18,WOOD,o.open);signY=-h+10;
    }else if(shape==="tall"){
      const h=52;box(p,-W,0,W*2,h,10,wall);timbered(p,W,h,10,2);
      cover(id==="tavern"?"eaves":"hip",{x0:-W,x1:W,y:-h,rise:17});
      exhaust(p,W-12,-h-24,7,15,BRICK);if(o.active&&index%2===0)vapor(p,W-9,-h-24,t,o.seed,CREAM,2);
      for(const x of [-15,15]){window(p,x,-14,C,o.active);window(p,x,-38,C,o.active);}
      window(p,0,-38,C,o.active);doorway(p,0,0,7,19,WOOD,o.open);signY=-25;
    }else if(shape==="ruin"){
      const h=33;box(p,-W,0,W*2,h,10,wall);siding(p,W,h,wall);cover("eaves",{x0:-W,x1:W,y:-h,rise:16});
      // tiles gone: the rafters show against the dark inside
      for(const [x,y,w,q] of [[-15,-45,9,6],[6,-50,8,5],[14,-38,6,4]]){p.rect(x,y,w,q,STEEL[0]);p.rect(x+1,y-1,w-3,1,STEEL[0]);p.rect(x+1,y+q,w-2,1,STEEL[0]);for(let i=2;i<w;i+=4)p.line(x+i+1,y,x+i,y+q-1,WOOD[1]);}
      for(const x of [-17,17]){p.rect(x-5,-24,11,13,WOOD[0]);p.line(x-5,-24,x+5,-12,WOOD[3]);p.line(x+5,-24,x-5,-12,WOOD[3]);}
      p.line(-W+3,-8,-W+12,-2,LEAF[2]);p.line(W-4,-6,W-12,-1,LEAF[2]);
      doorway(p,0,0,8,21,wall,true);signY=-h+10;
    }else if(shape==="dome"){
      const h=34;
      // a ribbed dome lit from the top left, with a little lantern on its crown
      const R=W-9,Ry=15,cy=-h-8;
      p.ellipse(4,cy,R+2,Ry+2,C[0]);
      for(let y=Math.floor(cy-Ry);y<=cy;y++)for(let x=4-R;x<=4+R;x++){
        const u=(x+.5-4)/R,v=(y+.5-cy)/Ry;if(u*u+v*v>1)continue;
        const lit=-.6*u-.55*v;p.px(x,y,C[lit>.55?4:lit>.15?3:lit>-.3?2:1]);
      }
      for(const k of [-.62,-.22,.22,.62])for(let y=Math.floor(cy-Ry*Math.sqrt(1-k*k))+1;y<=cy;y++){
        const v=(y+.5-cy)/Ry,x=Math.round(4+k*R*Math.sqrt(Math.max(0,1-v*v)));p.px(x,y,C[1]);
      }
      p.rect(4-R,cy-1,R*2+1,2,CREAM[3]);p.line(4-R,cy+1,4+R,cy+1,CREAM[1]);
      p.rect(1,cy-Ry-6,7,6,CREAM[1]);p.rect(2,cy-Ry-5,5,4,o.active?GOLD[3]:WATER[2]);p.line(4,cy-Ry-5,4,cy-Ry-2,CREAM[1]);
      p.poly([[0,cy-Ry-6],[4,cy-Ry-10],[8,cy-Ry-6]],C[1]);p.line(4,cy-Ry-10,4,cy-Ry-13,GOLD[3]);p.px(4,cy-Ry-14,GOLD[4]);
      box(p,-W,0,W*2,h,8,wall);masonry(p,-W,0,W*2,h,8,wall);
      p.rect(-W-2,-h+1,W*2+4,4,CREAM[3]);
      for(const x of [-W+5,-W+13,W-13,W-5])post(p,x,0,h-4,CREAM);
      for(const x of [-9,9])window(p,x,-20,C,o.active);
      p.rect(-W-2,-2,W*2+12,3,CREAM[2]);doorway(p,0,0,6,15,wall,o.open);signY=-h+11;
    }else if(shape==="portico"){
      const h=36,hall=id==="town-hall";
      box(p,-W,0,W*2,h,8,wall);masonry(p,-W,0,W*2,h,8,wall);
      cover("front",{x0:-W,x1:W,y:-h-3,d:8,rise:17,kind:"seams",gable:(x,y)=>y>-h-3?SAND[1]:SAND[Math.abs(y+h+3)<1?1:3]});
      if(hall){const y=-h-20;p.poly([[9,y+4],[13,y],[13,y-15],[9,y-11]],CREAM[1]);p.rect(-1,y-11,10,16,CREAM[3]);p.rect(-1,y-11,1,16,CREAM[4]);p.circle(4,y-4,3,GOLD[3]);p.px(4,y-5,WOOD[0]);p.px(5,y-4,WOOD[0]);
        roof(p,"spire",{x0:-1,x1:9,y:y-13,d:4,rise:9,e:2,C,wall});p.line(6,y-24,6,y-33,WOOD[1]);p.poly([[7,y-33],[14,y-30],[7,y-27]],RED[3]);}
      p.rect(-W-3,-h-1,W*2+6,4,CREAM[3]);p.line(-W-3,-h+3,W+3,-h+3,CREAM[1]);p.line(-W-3,-h-1,W+2,-h-1,CREAM[4]);
      for(const x of [-W+4,-W+12,W-12,W-4])post(p,x,0,h-3,CREAM);
      for(let i=0;i<3;i++)p.rect(-W-2-i*2,-1+i*2,W*2+4+i*4,2,CREAM[3-i]);
      doorway(p,0,0,7,20,wall,o.open);signY=-h-7;
    }else if(shape==="temple"){
      const h=28;
      for(let i=0;i<3;i++)p.rect(-W-6+i*3,-2-i*3,W*2+12-i*6,3,CREAM[2+(i%2)]);
      box(p,-W+4,-8,W*2-8,h,8,wall);masonry(p,-W+4,-8,W*2-8,h,8,wall);
      tiers(p,C,wall,index,[[-W+4,W-4,-8-h,8,9,12],[-15,15,-8-h-18,6,10,9]]);
      p.line(3,-h-41,3,-h-48,GOLD[3]);p.px(3,-h-49,GOLD[4]);p.circle(3,-h-44,1.5,GOLD[3]);
      for(const x of [-W+9,W-9])post(p,x,-8,h-4,RED);
      doorway(p,0,-8,6,15,wall,o.open);signY=-h+1;
    }else if(shape==="steeple"){
      const h=32;box(p,-W+8,0,W*2-8,h,9,wall);masonry(p,-W+8,0,W*2-8,h,9,wall);cover("eaves",{x0:-W+8,x1:W,y:-h,d:9,rise:17});
      box(p,-W,0,15,h+20,6,wall);masonry(p,-W,0,15,h+20,6,wall);cover("spire",{x0:-W,x1:-W+15,y:-h-20,d:6,rise:22,e:2});
      p.line(-W+10,-h-46,-W+10,-h-54,GOLD[3]);p.line(-W+7,-h-51,-W+13,-h-51,GOLD[3]);
      p.rect(-W+4,-h-12,7,9,STEEL[0]);p.line(-W+7,-h-12,-W+7,-h-4,GOLD[2]);
      p.circle(6,-24,5,C[1]);p.circle(6,-24,3,o.active?GOLD[3]:WATER[3]);
      doorway(p,6,0,6,15,wall,o.open);signX=W-10;signY=-h+12;
    }else if(shape==="pagoda"){
      for(let i=0;i<2;i++)p.rect(-W+1+i*3,-3-i*3,W*2-2-i*6,4,STEEL[3-i]);
      box(p,-15,-6,30,20,7,WOOD);siding2(p,-15,-6,30,20);
      tiers(p,C,WOOD,index,[[-15,15,-26,7,8,9],[-8,8,-41,5,9,6]]);
      for(const x of [-W+5,W-5]){p.rect(x-1,-26,3,23,RED[1]);p.line(x-1,-26,x-1,-4,RED[3]);p.rect(x-2,-21,5,6,STEEL[0]);p.rect(x-1,-20,3,4,o.active?GOLD[3]:CREAM[2]);if(o.active)p.glow(x,-18,6,GOLD[4],.3);}
      p.line(3,-54,3,-60,GOLD[3]);p.px(3,-61,GOLD[4]);
      doorway(p,0,-6,5,13,WOOD,o.open);if(o.active)p.glow(0,-12,6,GOLD[4],.22);signY=null;
    }else if(shape==="sawtooth"){
      const h=34;box(p,-W,0,W*2,h,8,wall);masonry(p,-W,0,W*2,h,8,wall);siding(p,W,h,wall);
      const seg=(W*2)/3;
      p.poly([[-W,-h],[-W+8,-h-8],[W+8,-h-8],[W,-h]],C[1]);
      for(let i=0;i<3;i++){const a=-W+i*seg,b=a+seg,q=-h-14; // each tooth: a tiled back, a brick end, glass to the right
        slope(p,[[a,-h],[a+8,-h-8],[b+8,q-8],[b,q]],C,{kind:"seams",tone:3});p.polyline([[a,-h],[a+8,-h-8],[b+8,q-8],[b,q]],C[0]);
        p.poly([[b,-h],[b+8,-h-8],[b+8,q-8],[b,q]],WATER[3]);p.line(b+4,-h-4,b+4,q-4,STEEL[1]);p.line(b,q,b+8,q-8,C[4]);p.line(b+8,q-8,b+8,-h-8,C[0]);
        p.poly([[a,-h],[b,q],[b,-h]],(x,y)=>Math.floor(-y)%3===0?wall[1]:wall[2]);p.line(a,-h,b,q,C[0]);p.line(b,q,b,-h,C[0]);}
      p.line(-W,-h,W,-h,wall[0]);
      stack(p,W-10,-h-34,6,STEEL);if(o.active)vapor(p,W-7,-h-34,t,o.seed,CREAM,3);
      p.rect(-14,-22,28,22,STEEL[0]);for(let y=-20;y<0;y+=3)p.line(-13,y,13,y,STEEL[o.open?1:3]);
      for(const x of [-W+7,W-7])window(p,x,-20,C,o.active);signX=-W+10;signY=-h+8;
    }else if(shape==="plant"){
      const h=24;box(p,-W+12,0,W*2-12,h,7,wall);masonry(p,-W+12,0,W*2-12,h,7,wall);flatTop(p,-W+12,W,h,7);
      p.poly([[-W-2,0],[-W+3,-26],[-W+1,-50],[-W+21,-50],[-W+19,-26],[-W+24,0]],CREAM[1]);
      p.poly([[-W,0],[-W+4,-26],[-W+2,-49],[-W+20,-49],[-W+18,-26],[-W+22,0]],CREAM[3]);
      p.ellipse(-W+11,-50,9,2,STEEL[0]);if(o.active)vapor(p,-W+11,-52,t,o.seed,CREAM,4);
      for(const x of [W-14,W-4]){p.line(x,-h-6,x-3,-h-30,STEEL[1]);p.line(x,-h-6,x+3,-h-30,STEEL[1]);}
      p.line(W-17,-h-26,W-1,-h-26,STEEL[1]);p.line(W-16,-h-20,W-2,-h-20,STEEL[1]);
      p.rect(W-16,-h-8,15,2,GOLD[2]);if(o.active)p.px(W-9,-h-29,GOLD[4]);
      doorway(p,8,0,6,16,wall,o.open);signX=W-12;signY=-h+8;
    }else if(shape==="vault"){
      const h=24;
      box(p,-W,0,W*2,h,8,wall);masonry(p,-W,0,W*2,h,8,wall);
      // a barrel of sheet metal running back from a boarded arch
      const arch=(k,c,q)=>{const A=[];for(let i=0;i<=18;i++){const a=Math.PI*i/18;A.push([-Math.cos(a)*(W+2-q)+k,-h+2-Math.sin(a)*(18-q)-k]);}p.poly(A,c);return A;};
      for(let k=8;k>=0;k--)arch(k,(x,y)=>{const a=Math.atan2(-h+2-k-y,x-k);return k===8||y>-h+1-k?C[0]:k%4===0?C[1]:C[a>2.2?4:a>1.2?3:a>.5?2:1];},0);
      const A=arch(0,C[3],0);arch(0,C[0],1.5);arch(0,(x)=>Math.floor(x+60)%5===0?WOOD[1]:WOOD[2],2.5);p.polyline(A,C[4]);
      p.rect(-W-2,-h,W*2+4,3,C[0]);p.line(-W-1,-h+1,W,-h+1,C[3]);window(p,0,-h-8,C,o.active);
      p.rect(-15,-20,30,20,STEEL[0]);for(let y=-18;y<0;y+=3)p.line(-14,y,14,y,STEEL[o.open?1:2]);
      for(const x of [-W+5,W-9])p.rect(x,-10,5,10,WOOD[2]);signX=-W+10;signY=-h+8;
    }else if(shape==="lab"){
      const h=32;box(p,-W,0,W*2,h,8,wall);masonry(p,-W,0,W*2,h,8,wall);flatTop(p,-W,W,h,8);
      p.ellipse(-8,-h-6,11,9,STEEL[0]);p.ellipse(-8,-h-6,10,8,WATER[2]);p.ellipse(-10,-h-8,6,4,WATER[3]);
      for(const a of [-6,-1,4])p.line(-8+a,-h-14+Math.abs(a)*0.5,-8+a*1.5,-h+1,STEEL[1]);p.line(-18,-h-6,2,-h-6,STEEL[1]);
      p.px(-12,-h-11,CREAM[4]);p.px(-11,-h-12,CREAM[4]);p.rect(-20,-h-1,24,2,STEEL[1]);
      p.line(W-6,-h-6,W-6,-h-26,STEEL[1]);p.line(W-10,-h-20,W-2,-h-20,STEEL[1]);p.px(W-6,-h-27,o.active&&wave(t,2)>0?RED[4]:RED[2]);
      p.rect(W-2,-20,7,20,STEEL[1]);p.rect(W-1,-19,5,18,LEAF[3]);
      for(const x of [-16,16])window(p,x,-18,C,o.active);doorway(p,0,0,7,19,wall,o.open);signY=-h+8;
    }else if(shape==="smithy"){
      const h=26;
      stack(p,-W+2,-h-34,11,BRICK);for(let y=-h-31;y<-h;y+=3)p.line(-W+3,y,-W+11,y,BRICK[1]);if(o.active)vapor(p,-W+7,-h-34,t,o.seed,CREAM,3);
      box(p,-W,0,W*2,h,7,wall);masonry(p,-W,0,W*2,h,7,wall);
      cover("shed",{x0:-W,x1:W,y:-h,d:7,rise:7});
      p.rect(-6,-20,W+2,20,STEEL[0]);p.rect(-5,-19,W,19,WOOD[0]);
      p.rect(-2,-10,12,10,STEEL[1]);p.rect(0,-9,8,4,o.active?GOLD[4]:RED[2]);if(o.active)p.glow(4,-8,8,GOLD[4],.3);
      p.rect(-W+5,-6,10,3,STEEL[0]);p.rect(-W+6,-6,8,2,STEEL[2]);p.line(-W+6,-6,-W+12,-6,STEEL[4]);p.px(-W+4,-5,STEEL[1]);
      p.rect(-W+8,-3,4,3,STEEL[0]);p.rect(-W+9,-3,2,2,STEEL[1]);signX=-W+12;signY=-h+9;
    }else if(shape==="gambrel"){
      const h=26;box(p,-W,0,W*2,h,10,RED);
      for(let x=-W+3;x<W;x+=4)p.line(x,-h+2,x,-2,RED[1]);cover("gambrel",{x0:-W,x1:W,y:-h,rise:27,wall:RED});
      p.line(-W+1,-h+1,W-2,-h+1,CREAM[4]);for(const x of[-W,W-2])p.rect(x,-h,2,h,CREAM[3]);
      p.rect(-6,-h-14,12,10,CREAM[4]);p.rect(-5,-h-13,10,8,WOOD[1]);
      p.rect(-13,-23,26,23,CREAM[4]);p.rect(-12,-22,24,22,o.open?STEEL[0]:RED[2]);
      if(!o.open){p.line(-12,-22,11,-1,CREAM[4]);p.line(11,-22,-12,-1,CREAM[4]);}signY=-h-10;
    }else if(shape==="stilts"){
      const fish=id==="fishing-hut", tropical=fish&&o.thatch, timber=tropical?thatch:WOOD;
      if(fish&&o.water){p.ellipse(0,2,W+8,8,WATER[2]);p.ellipse(0,2,W+5,6,WATER[3]);}
      for(let x=-W+4;x<W;x+=12)post(p,x,0,14,timber);
      box(p,-W+2,-12,(W-2)*2,24,7,timber);siding(p,W-2,24,timber);cover("eaves",{x0:-W+2,x1:W-2,y:-36,d:7,rise:15,C:tropical?thatch:C,kind:tropical?"straw":"tiles",wall:timber});
      if(tropical){
        for(let x=-W+6;x<W-4;x+=6){p.line(x,-31,x,-13,thatch[1]);p.px(x-1,-16,thatch[4]);}
      }
      p.line(0,-12,10,0,WOOD[3]);p.line(1,-12,11,0,WOOD[1]);for(let i=0;i<4;i++)p.px(2+i*2,-10+i*3,WOOD[4]);
      window(p,-14,-24,C,o.active);doorway(p,0,-12,5,13,WOOD,o.open);
      if(fish){p.line(W-2,-30,W+8,-10,WOOD[1]);for(let i=0;i<4;i++)p.line(W+2+i*2,-22+i*4,W-4+i*2,-18+i*4,CREAM[2]);}
      signX=16;signY=-27;
    }else if(shape==="aframe"){
      p.ellipse(W+4,-2,12,5,WATER[2]);p.ellipse(W+4,-2,10,4,WATER[3]);
      cover("front",{x0:-W+4,x1:W-4,y:-2,d:14,rise:34,e:4,kind:"straw",wall:WOOD});
      p.ellipse(0,-6,5,6,WOOD[0]);p.rect(-5,-6,10,6,WOOD[0]);p.ellipse(0,-6,4,5,o.open?STEEL[0]:WOOD[1]);
      signY=-18;
    }else if(shape==="glass"){
      glasshouse(p,{W:32,h:27,d:10,rise:16,G:C,leaves:LEAF,glint:Math.round(wave(t)*2),door:7,open:o.open});
      // a ridge vent, propped open
      p.poly([[-12,-46],[14,-46],[16,-52],[-10,-52]],C[3]);p.polyline([[-12,-46],[-10,-52],[16,-52],[14,-46],[-12,-46]],STEEL[1]);for(let x=-4;x<14;x+=8)p.line(x,-46,x+2,-52,CREAM[4]);
      signX=-20;signY=null;
    }else if(shape==="pen"){
      const sheep=id==="sheep-pen";
      p.rect(-W,-24,W*2,22,sheep?LEAF[1]:WOOD[1]);p.rect(-W+1,-23,W*2-2,20,sheep?LEAF[2]:WOOD[0]);
      for(let i=0;i<10;i++)p.px(-W+4+((i*13)%(W*2-8)),-20+((i*7)%16),sheep?LEAF[3]:WOOD[2]);
      box(p,-W+2,-22,22,18,5,WOOD);
      cover("eaves",{x0:-W+2,x1:-W+24,y:-40,d:5,rise:9,e:2,kind:"straw",wall:WOOD});
      doorway(p,-W+13,-22,4,10,WOOD,o.open);
      p.rect(W-16,-10,12,4,WOOD[1]);p.rect(W-15,-9,10,2,sheep?LEAF[3]:GOLD[2]);
      for(let x=-W+2;x<W;x+=10)post(p,x,0,14,WOOD);
      p.line(-W,-11,W,-11,WOOD[4]);p.line(-W,-6,W,-6,WOOD[3]);
      for(let x=-W+2;x<W;x+=10)post(p,x,-24,8,WOOD);p.line(-W,-29,W,-29,WOOD[3]);
      signX=W-10;signY=-34;
    }else if(shape==="leanto"){
      const h=28,hunter=id==="hunter-hut";
      box(p,-W,0,W*2,h,8,WOOD);siding(p,W,h,WOOD);cover("shed",{x0:-W,x1:W,y:-h,d:8,rise:8,kind:hunter?"tiles":"straw"});
      if(hunter){p.line(-4,-h+2,-9,-h-5,CREAM[3]);p.line(4,-h+2,9,-h-5,CREAM[3]);p.line(-7,-h-2,-11,-h,CREAM[3]);p.line(7,-h-2,11,-h,CREAM[3]);
        p.line(W-2,-16,W+9,-16,WOOD[1]);p.rect(W+1,-15,6,9,WOOD[3]);}
      else{p.rect(W-1,-9,10,9,GOLD[1]);p.rect(W,-8,8,7,GOLD[3]);p.line(W,-5,W+7,-5,GOLD[1]);}
      window(p,-15,-15,C,o.active);doorway(p,6,0,7,19,WOOD,o.open);signX=6;signY=-h+9;
    }else if(shape==="ponds"){
      for(const [x,y] of [[-W+2,-2],[2,-2]]){p.rect(x,y-14,W-4,14,STEEL[1]);p.rect(x+1,y-13,W-6,12,WATER[2]);
        p.line(x+2,y-10+Math.round(wave(t,1,x)*1),x+8,y-10,WATER[4]);}
      box(p,-12,-18,24,18,6,WOOD);cover("eaves",{x0:-12,x1:12,y:-36,d:6,rise:10,wall:WOOD});
      doorway(p,0,-18,4,10,WOOD,o.open);for(const x of [-W,W-1,0])post(p,x,0,8,WOOD);signY=-28;
    }else{ // a gabled cottage, with something of its trade beside it
      const h=27,d=13;box(p,-W+3,0,W*2-6,h,d,wall);siding(p,W-3,h,wall);cover("front",{x0:-W+3,x1:W-3,y:-h,d,rise:23});
      for(const x of [-W+3,W-6]){p.rect(x,-h+2,3,h-2,WOOD[1]);p.line(x+1,-h+2,x+1,-1,WOOD[3]);}
      exhaust(p,W-13,-h-24,7,15,BRICK);if(o.active&&index%2===0)vapor(p,W-10,-h-24,t,o.seed,CREAM,2);
      for(const x of [-15,15])window(p,x,-14,C,o.active);doorway(p,0,0,7,20,wall,o.open);
      if(id==="lumber-house")for(let i=0;i<5;i++)p.circle(W+3+(i%3)*5-(i>2?-2:0),-3-(i>2?5:0),3,WOOD[i%2?2:3]);
      if(id==="mining-house"){p.rect(W-1,-8,12,6,STEEL[1]);p.rect(W,-7,10,3,STEEL[3]);p.circle(W+2,-1,2,STEEL[0]);p.circle(W+8,-1,2,STEEL[0]);p.px(W+4,-9,GOLD[3]);}
      signY=-h-6;
    }
    if(signs[id]&&signY!==null){
      p.rect(signX-8,signY-5,17,12,WOOD[1]);p.line(signX-7,signY-5,signX+7,signY-5,GOLD[3]);
      icon(p,signs[id],signX,signY,0);
    }
    if(mode!=="tower"&&mode!=="gate")for(let i=0;i<4;i++)if(rand(i,3,o.seed)>0.31)p.px(-W+3+i*3,-2,wall[4]);
  });
  // big walls, roofs and rock faces get worked surfaces instead of flat slabs
  return withSurfaceDetail({...fx,meta:{...fx.meta,collision:{width:W*2,height:mode==="tower"?18:22}}},undefined,{outline:true});
}
