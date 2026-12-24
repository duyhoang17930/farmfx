import { fit, mix, noise2, rand } from "../../core/index.js";
import { asset, LEAF, STEEL, WATER, WOOD, wave } from "./art.js";

export const terrainPalettes={
  grassland:["#29423a","#48613c","#647d49","#87a65b","#b8ca77"],
  desert:["#5c473b","#9b744f","#c99965","#e9bd80","#f9daa0"],
  snowland:["#536a82","#7f99ae","#a9c3d0","#c8e2e2","#f5f5e9"],
  graveyard:["#292a3d","#4b424f","#665461","#85737c","#aa9699"],
  volcanic:["#20212b","#34323e","#45434e","#635761","#8b7371"],
  brick:["#3e2b32","#6c4242","#9d593f","#c47754","#e99b68"],
  "dungeon-floor":["#2e2837","#514655","#685e6d","#827787","#b2a3b1"],
  swamp:["#263d3c","#3d5241","#566d4a","#7a8b55","#acaf66"],
  "swamp-water":["#233833","#344a3f","#425d50","#607969","#91a585"],
  crystal:["#33324e","#4d5178","#6381a1","#8badd0","#c4dce3"],
  tropical:["#254f49","#386850","#57936a","#83b577","#d0d283"],
  rock:STEEL, wood:WOOD,
  // one family of water, from the shallows down
  water:["#2f6f86","#3d8296","#509bad","#74bfc2","#bfe6dc"], shallow:["#3d8296","#57a9b4","#74c3c2","#9cdcd0","#dff6e6"],
  deep:["#1d3f63","#28587c","#347292","#4a90a8","#8fc4c8"],
  metal:["#263641","#435e65","#6f8b91","#a1babb","#d5e3d9"],
  rope:["#4e3c3a","#735746","#a17d5b","#c7a578","#e8d4aa"],
  dirt:["#513b36","#704d40","#96684c","#ad805c","#d1a171"],
  sand:["#5a5246","#8c7758","#c8a574","#e8c193","#ffe0a7"],
  lava:["#532b41","#902f43","#ca4b47","#f47e4c","#ffc16b"],
  ice:["#354e69","#577e99","#8eb7cc","#b0dbe2","#e1f3e9"],
};
const sides="NESW", diagonals=["NE","SE","SW","NW"];
const neighbors=[[0,-1],[1,0],[0,1],[-1,0]];

/**
 * Dungeon paving in world pixels: flags 16 px across, every other row half a flag over, some split in two. Gives
 * [px in from the left, from the top, from the right, from the bottom, a number of its own] for the flag at (x, y).
 */
function flagstone(x,y,seed){
  const row=Math.floor(y/16),a=x+(row&1)*8,col=Math.floor(a/16),r=rand(col,row,seed+51),u=a-col*16,v=y-row*16;
  if(r<.34){const k=v<8?0:1;return [u,v-k*8,15-u,7-v+k*8,rand(col*2+k,row,seed+52)];}
  if(r<.52){const k=u<8?0:1;return [u-k*8,v,7-u+k*8,15-v,rand(col,row*2+k,seed+53)];}
  return [u,v,15-u,15-v,r];
}
/** Outside faces and missing diagonals of a tile in a connected material. */
export function terrainRim(inside,x,y){
  const edges=neighbors.map(([dx,dy],i)=>inside(x+dx,y+dy)?"":sides[i]).join("");
  const corners=neighbors.flatMap(([dx,dy],i)=>{
    const [ax,ay]=neighbors[(i+1)%4], corner=diagonals[i];
    return !edges.includes(corner[0])&&!edges.includes(corner[1])&&!inside(x+dx+ax,y+dy+ay)?[corner]:[];
  });
  return {edges,corners};
}
const surfaces={
  grassland:(x,y,s)=>noise2(x/9,y/7,s),
  tropical:(x,y,s)=>noise2((x+y*.4)/12,y/5,s),
  snowland:(x,y,s)=>noise2((x-y*.3)/22,y/8,s),
  ice:(x,y,s)=>noise2((x+y*.5)/24,y/5,s),
  desert:(x,y,s)=>noise2(x/21,(y+x*.17)/3.5,s),
  sand:(x,y,s)=>noise2(x/18,(y+x*.13)/4,s),
  dirt:(x,y,s)=>noise2(x/7,y/6,s),
  swamp:(x,y,s)=>noise2(x/16,(y+noise2(x/20,y/16,s)*5)/6,s),
  graveyard:(x,y,s)=>noise2(x/9,y/11,s),
  crystal:(x,y,s)=>noise2((x+y)/10,(y-x)/6,s),
  volcanic:(x,y,s)=>noise2((x-y*.7)/7,(y+x*.25)/9,s),
};

export function groundTones(C, base=C[2]){
  return [mix(base,C[1],.27),base,mix(base,C[3],.27)];
}

// Dark biomes are where fights happen: their floors step back (closer tones, less color, a little darker) so
// creatures, chests and traps stand off them, instead of a busy floor as contrasty as what stands on it.
// Each steps back the way its cast needs: the dungeon and the swamp darker (their props are light stone and
// green), the graveyard into a pale fog and the volcano into grey ash (their cast is bats, iron, obsidian,
// charred wood and dark-red demons, which a darker floor would swallow).
const CALM={graveyard:[.5,4,1.4],volcanic:[.45,4,1.6],"dungeon-floor":[.55,0,.5],crystal:[.4,0,.45],swamp:[.35,0,.5]};
const greyOf=(c)=>{const v=Math.round((c&255)*.3+((c>>>8)&255)*.59+((c>>>16)&255)*.11);return (c&0xff000000)|(v<<16)|(v<<8)|v;};
function calm(tones,[k,toward,amount],C){
  const mid=tones[1];
  return tones.map((t,i)=>{
    const near=i===1?t:mix(t,mid,k);
    return mix(mix(near,greyOf(near),k*.45),C[toward],k*amount);
  });
}
function surfaceTones(style,C,id){
  const tones=rawTones(style,C,id);
  return CALM[style]&&!/cliff|wall|stairs|shore/.test(id??"")?calm(tones,CALM[style],C):tones;
}
function rawTones(style,C,id){
  const snow=style==="snowland";
  const base=id==="deep-snow"?mix(C[3],C[4],.27):id==="burnt-ground"?mix(C[1],C[2],.35):
    snow?mix(C[2],C[3],.63):style==="desert"||style==="sand"?mix(C[2],C[3],.82):C[2];
  if(snow)return [mix(base,C[2],.36),base,mix(base,C[4],.15)];
  const tones=groundTones(C,base);
  if(base!==C[2])tones[2]=mix(base,C[4],.13);
  return tones;
}

function groundColor(texture,tones,x,y,seed){
  // large slow patches (a few tiles across) tip the balance between the darker and lighter tones, so a wide
  // field has drifts and worn areas instead of one even texture repeated tile after tile
  const macro=noise2(x/72,y/58,seed+77)*.55+noise2(x/31,y/37,seed+91)*.2;
  const n=texture(x,y,seed)+macro;
  return tones[n<-.57?0:n>.57?2:1];
}
/**
 * Scattered ground detail for one pixel of an open floor, or 0: a pebble with its shadow, a short crack, a tuft or
 * a small hollow, placed by a hash per 12 x 12 px cell, so the floor gets 3-5 kinds of variation that don't line up
 * with the tile grid.
 */
export function groundDecal(style,tones,C,gx,gy,seed){
  const cx=Math.floor(gx/12),cy=Math.floor(gy/12),h=rand(cx,cy,seed+401);
  if(h>.42)return 0;
  const ox=cx*12+2+Math.floor(rand(cx,cy,seed+402)*8),oy=cy*12+2+Math.floor(rand(cx,cy,seed+403)*8),u=gx-ox,v=gy-oy;
  const kind=Math.floor(rand(cx,cy,seed+404)*4);
  const light=mix(tones[2],C[4],.35),dark=mix(tones[0],C[0],.35);
  if(kind===0){ // pebbles
    if(u===0&&v===0||u===2&&v===1)return light;
    if(u===0&&v===1||u===2&&v===2||u===1&&v===1)return dark;
  }else if(kind===1){ // a short crack
    if(v===0&&u>=0&&u<3||v===1&&u>=2&&u<4||v===2&&u===4)return dark;
  }else if(kind===2){ // a tuft or a ridge, by biome
    const tuft=/grassland|tropical|swamp/.test(style);
    if(tuft?(u===0&&v>=0&&v<2||u===2&&v>=-1&&v<2||u===1&&v===1):v===0&&u>=-1&&u<4)return tuft?mix(tones[2],C[3],.5):light;
    if(!tuft&&v===1&&u>=0&&u<4)return dark;
  }else{ // a hollow: a dark rim over a lit lip
    const r=(u-1.5)**2/4+(v-.5)**2;
    if(r<1.1)return v<=0?dark:mix(tones[1],tones[0],.5);
  }
  return 0;
}

// Short, broken crests leave room for sprites and connect in world coordinates.
export function waterGlint(x,y,phase,seed){
  const n=noise2(x/12,y/6,seed);
  return n>.08&&wave(phase,1,x*.028+y*.16+n*.2)>.84;
}
export const connectedTiles=new Set(["blend","shore","cliff","river","wall","fence","floor"]);
const descriptions={blend:"Connects two ground materials with configurable edges and inside corners.",
  shore:"A connected bank with configurable shoreline edges and inside corners.", cliff:"A raised connected cliff edge with a fractured face.",
  river:"Flowing water with selectable branches and inner bends.", wall:"A tiled wall segment with selectable joins.",
  fence:"A rail panel with posts and selectable joins.", ground:"A seamless ground tile with seeded texture.",
  crack:"A seamless ground tile crossed by branching seams.", floor:"A repeatable patterned floor with matching side edges.",
  bridge:"A raised bridge deck with matching plank and rail edges.", gate:"A hinged gate with a configurable opening.",
  stairs:"Broad stairs with lit step edges.", water:"A flowing 16 pixel water tile.", wave:"A looping foam crest on water.",
  shadow:"A soft island-edge shadow for the water layer."};
function distance(x,y,edges,corners){
  const d=[y,15-x,15-y,x];
  let near=16;
  for(let i=0;i<4;i++){
    if(edges.includes(sides[i]))near=Math.min(near,d[i]);
    const corner=diagonals[i], next=d[(i+1)%4];
    if(corners.includes(corner))near=Math.min(near,d[i]+next);
    if(edges.includes(corner[0])&&edges.includes(corner[1]))near=Math.min(near,d[i]+next-2);
  }
  return near;
}

/** How far a pixel is in from the outside of its material, the outer corners rounded. */
export function roundedDistance(x,y,edges,corners){
  const d=[y,15-x,15-y,x];
  let near=16;
  for(let i=0;i<4;i++){
    const corner=diagonals[i], a=d[i], b=d[(i+1)%4];
    if(edges.includes(sides[i]))near=Math.min(near,a);
    if(corners.includes(corner))near=Math.min(near,Math.hypot(a+.5,b+.5));
    if(edges.includes(corner[0])&&edges.includes(corner[1])){
      near=Math.min(near,11-Math.hypot(Math.max(0,11-a),Math.max(0,11-b)));
    }
  }
  return near;
}

const transitionWidths={"snow-to-ice":6,"ice-ground":4,"frozen-pond":4,"grass-to-sand":7,"beach-sand":6,"lava-tile":4,"swamp-water":5,"deep-snow":5,"burnt-ground":5,"crystal-water":5};

/** What the face of a cliff is cut from, where that isn't the ground on top of it. */
const CLIFF_ROCK={grassland:"earth",tropical:"earth",swamp:"mud",desert:"sandstone",snowland:"iceface",crystal:"crystalface",graveyard:"slate",volcanic:"basalt"};
const ROCKS={earth:["#3d2c33","#5c4340","#7d5c4b","#9c775b","#bf9a72"],mud:["#22302e","#38453c","#4f5b48","#697355","#8c9168"],sandstone:["#5c3f38","#84583f","#ab784e","#c99965","#e9bd80"],
  iceface:["#35506e","#4f7898","#76a5bf","#a3cbd8","#d8eeee"],crystalface:["#2a2946","#454a76","#5f73a0","#829fc6","#b8d4e6"],slate:["#22212f","#3a3546","#544a5b","#706476","#94889a"],basalt:["#17171f","#2a2833","#3d3946","#544e5c","#756c7a"]};
const ramp5=(k)=>fit(ROCKS[k]??terrainPalettes[k]??STEEL,5);

export function terrain(id,kind,style,under,pattern=0){
  const palette=terrainPalettes[style]??terrainPalettes.grassland;
  const other=terrainPalettes[under]??WATER;
  const water=["shore","river","water","wave"].includes(kind);
  const transition=transitionWidths[id];
  const connected=connectedTiles.has(kind)||Boolean(transition);
  const inner=id.includes("inner-corner");
  const edges=kind==="river"?id.includes("junction")?"NEW":id.includes("corner")?"NE":"NS":
    inner||transition&&(kind==="ground"||kind==="water")?"":id.includes("outer-corner")?"NE":
    id==="island-edge"||id==="farmland-edge"?"S":id.includes("wall-corner")?"EW":"ES";
  const corners=inner||id==="farmland-corner"?["NE"]:[];
  const texture=surfaces[style]??surfaces.graveyard;
  const backgroundTexture=surfaces[under]??surfaces.graveyard;
  const metaOptions={tileX:0,tileY:0,...(connected?{edges,corners}:{}),
    ...(kind==="gate"?{open:false}:{}),...(kind==="bridge"?{facing:"east-west"}:{}),background:other};
  const result=asset({name:id.replaceAll("-"," "),desc:descriptions[kind],tags:["terrain",kind,style],size:[16,16],origin:[8,12],
    duration:water?2.5:1,fps:water?12:1,palette,options:metaOptions},(p,phase,C,o)=>{
    const B=fit(o.background,5), edges=o.edges??"",corners=o.corners??[];
    const tones=surfaceTones(style,C,id), background=surfaceTones(under,B);
    const hasRim=transition&&(edges.length||corners.length);
    const middle=mix(tones[1],background[1],.5);
    const border=style==="lava"?mix(B[0],C[1],.5):style==="swamp-water"?mix(B[1],C[1],.5):mix(tones[0],background[1],.26);
    const floorMortar=mix(C[2],C[1],.38), floorLip=mix(C[2],C[3],.23);
    const rock=kind==="cliff"?ramp5(CLIFF_ROCK[style]??style):null;
    const lightWater=mix(C[2],C[3],.42), lava=style==="lava";
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const gx=x+o.tileX*16,gy=y+o.tileY*16;
      const n=rand(gx,gy,o.seed), d=distance(x,y,edges,corners);
      const fleck=noise2(gx*0.17,gy*0.18,o.seed);
      const value=n>0.988?3:n<0.012?1:fleck>0.13?3:2;
      let color=groundColor(texture,tones,gx,gy,o.seed);
      if((kind==="ground"||kind==="crack")&&!water&&style!=="lava"){const dec=groundDecal(style,tones,C,gx,gy,o.seed);if(dec)color=dec;}
      if(id==="flower-ground"&&n>.987)color=n>.997?C[4]:C[3];
      if(transition){
        if(kind==="water"){
          const crest=waterGlint(gx,gy,phase,o.seed);
          color=lava?(crest?C[4]:fleck>.28?C[1]:C[2]):crest?lightWater:C[2];
        }
        if(hasRim){
          const contour=noise2(gx/15,gy/15,o.seed+31);
          const depth=roundedDistance(x,y,edges,corners)-transition-contour*3;
          if(depth<0)color=groundColor(backgroundTexture,background,gx,gy,o.seed);
          else if(depth<1.4)color=style==="lava"||style==="swamp-water"?border:middle;
          else if(depth<3.1)color=style==="lava"?C[1]:style==="swamp-water"?mix(C[2],B[2],.22):border;
        }
      }else if(kind==="blend"){
        const boundary=5+Math.round(fleck*2);
        if(d<boundary)color=groundColor(backgroundTexture,background,gx,gy,o.seed);
        else if(d===boundary)color=mix(tones[1],background[1],.48);
      }
      else if(kind==="shore"){
        // an organic coast: the waterline wanders with a world-space contour and rounds the outer corners, so
        // neighbouring tiles join into one shore instead of stepping tile by tile; a 1 px foam line rides it, and
        // a coast facing the camera (south) shows a short earth face under its lip
        const contour=noise2(gx/11,gy/11,o.seed+17)*2.4+noise2(gx/4,gy/4,o.seed+3)*.7;
        const dd=roundedDistance(x,y,edges,corners)-contour, south=edges.includes("S")&&15-y<=d+.5;
        const sea=B[under==="lava"?3:2], foam=under==="lava"?B[4]:mix(B[4],0xffffffff,.35);
        // the water side is left clear: a coast tile lies over the water layer, which shows through its curve
        if(dd<1.6)color=under==="lava"?sea:0;
        else if(dd<2.6)color=under==="lava"||(gx+gy*3+Math.floor(phase*6))%5?foam:sea;
        else if(south&&dd<5.6)color=dd<3.6?mix(tones[0],C[0],.5):(x+Math.round(contour))%3?tones[0]:mix(tones[0],C[0],.35);
        else if(dd<3.6+fleck)color=tones[0];
        else if(dd<4.6+fleck&&!south)color=mix(tones[0],color,.5);
      }
      else if(kind==="cliff"){
        // the plateau's ground runs to a worn, lit lip; a side facing the camera drops away in a face of cut rock.
        // Outside the rounded corners the tile is left clear, so the ground below shows
        const S=edges.includes("S"),W=edges.includes("W"),E=edges.includes("E"),wob=noise2(gx/9,gy/9,o.seed+41);
        const lip=2+Math.round(wob*1.2),end=Math.min(W?x:16,E?15-x:16),cut=S&&end<4?[3,2,1,0][Math.max(0,Math.floor(end))]:0;
        if(S&&y>=lip){
          if(end<1&&y>4||y>15-cut)continue;
          const v=y-lip,row=Math.floor((v+rand(Math.floor(gx/6),7,o.seed)*3)/5),a=gx+row*3+Math.round(noise2(gx/7,row,o.seed)*2),u=((a%7)+7)%7,own=rand(Math.floor(a/7),row,o.seed+44);
          color=y===15-cut||end<2?rock[0]:v===0?C[4]:v===1?rock[0]:u===0?rock[0]:(v+Math.round(own*3))%5===0?rock[1]:u===1?rock[4]:own<.3?rock[2]:own>.75&&u<4?rock[4]:rock[3];
          if(y>12&&color===rock[4])color=rock[3];if(E&&x>11&&color!==rock[0])color=color===rock[4]?rock[2]:rock[1];
        }else{
          const dd=S?end-(end<16?.5+wob:0):roundedDistance(x,y,edges,corners)-.8-wob*1.3;
          if(dd<0)continue;
          const right=E&&15-x<4;
          if(dd<1)color=right?mix(tones[1],rock[0],.75):mix(tones[1],rock[0],.42);else if(dd<2)color=right?mix(tones[1],rock[1],.45):C[3];else if(dd<3)color=mix(tones[1],right?rock[1]:C[3],right?.2:.4);
        }
      }
      else if(kind==="river"){
        const bend=lava&&edges==="NS"?Math.round(2*noise2(gy/19,0,o.seed+5)):0;
        const cx=Math.abs(x-7.5-bend),cy=Math.abs(y-7.5);
        const route=cx<4.6&&cy<4.6||edges.includes("N")&&cx<4.6&&y<8||edges.includes("S")&&cx<4.6&&y>7||
          edges.includes("W")&&cy<4.6&&x<8||edges.includes("E")&&cy<4.6&&x>7||d<2&&corners.length>0;
        color=route?(waterGlint(gx,gy,phase,o.seed)?lightWater:C[2]):groundColor(backgroundTexture,background,gx,gy,o.seed);
        if(route&&lava){
          const bank=cx>3.5&&cy>3.5||cx>3.5&&!/[EW]/.test(edges)||cy>3.5&&!/[NS]/.test(edges);
          color=bank?C[1]:waterGlint(gx,gy,phase,o.seed)?C[4]:C[2];
        }
      }else if(kind==="water"||kind==="wave"){
        const crest=waterGlint(gx,gy,phase,o.seed);
        color=lava?(crest?C[4]:fleck>.28?C[1]:C[2]):crest?(kind==="wave"?C[3]:lightWater):C[2];
      }else if(kind==="crack"&&id!=="cracked-floor"){
        const seam=noise2((gx+gy*.38)/14,gy/11,o.seed);
        if(Math.abs(seam)<.038&&fleck>-.18)color=mix(tones[1],C[0],.32);
      }
      else if(id==="dungeon-floor"||id==="cracked-floor"){
        const [l,t,r,b,own]=flagstone(gx,gy,o.seed),dark=mix(tones[0],C[0],.42),worn=own+noise2(gx/80,gy/64,o.seed+77)*.4;
        const base=tones[worn<.3?0:worn>.86?2:1];
        color=l===0||t===0||(r===0&&b===0)||(l===1&&t===1)?dark:t===1||l===1?mix(base,C[3],.3):r===0||b===0?mix(base,C[1],.4):base;
        if(l>1&&t>1&&r>0&&b>0){const dec=groundDecal("floor",tones,C,gx,gy,o.seed+5);if(dec&&own>.45)color=dec;}
        if(id==="cracked-floor"){
          // cracks run on from flag to flag, lit along their lower lip; where they meet, a piece has gone
          const k=noise2(gx/9,gy/8,o.seed+11),k2=noise2(gx/9,(gy-1)/8,o.seed+11),hole=noise2(gx/6,gy/5,o.seed+23);
          if(hole>.62)color=hole>.7?C[0]:mix(C[0],C[1],.6);
          else if(Math.abs(k)<.07)color=mix(C[0],C[1],.25);
          else if(Math.abs(k2)<.07)color=mix(base,C[3],.45);
        }
        if(edges&&d===0)color=C[0];
      }
      else if(id==="dungeon-wall"||id==="dungeon-wall-corner"){
        // coursed blocks. edges names the sides that join more wall: an open top shows the coping, an open foot its shadow
        const row=Math.floor(gy/8),a=gx+(row&1)*8,col=Math.floor(a/16),u=a-col*16,v=gy-row*8,own=rand(col,row,o.seed+61);
        const base=own<.22?mix(C[1],C[2],.55):own>.8?mix(C[2],C[3],.4):C[2];
        color=u===0||v===0?C[0]:v===1?mix(base,C[3],.75):u===1?mix(base,C[3],.4):v===7||u===15?mix(base,C[1],.75):base;
        if(own>.5&&v===3+Math.floor(own*3)&&u>4&&u<8)color=mix(base,C[1],.7);
        const top=!edges.includes("N");
        if(top&&y<5)color=y===0?C[0]:y===4?C[0]:y===1?C[4]:y===3?mix(C[2],C[3],.5):gx%16===7?C[1]:C[3];
        if(!edges.includes("S")&&y>13)color=y===15?C[0]:mix(C[0],C[1],.5);
        if(!edges.includes("W")&&x<1||!edges.includes("E")&&x>14)color=C[0];
        else if(!edges.includes("W")&&x===1&&y>0)color=C[3];
      }
      else if(id==="metal-floor"){
        // riveted plates two tiles long, laid like bricks
        const row=Math.floor(gy/16),a=gx+(row&1)*16,u=((a%32)+32)%32,v=gy-row*16,own=rand(Math.floor(a/32),row,o.seed),base=own<.3?mix(C[2],C[1],.22):own>.75?mix(C[2],C[3],.2):C[2];
        const rivet=(u===3||u===28)&&(v===3||v===12),under=(u===4||u===29)&&(v===4||v===13);
        color=d===0||u===0||v===0?C[1]:u===1||v===1?mix(base,C[3],.5):rivet?C[4]:under?C[1]:u===31||v===15?mix(base,C[1],.4):base;
        if(own>.5&&v>4&&v<11&&(u*2+v*3+Math.floor(own*40))%37===0)color=mix(base,C[3],.35);
      }
      else if(id==="crystal-floor"){
        // lozenges of cut crystal, each split into a lit and a shaded facet, some with a spark deep inside
        const m=gx+gy*2,n=gx-gy*2,u=((m%32)+32)%32,v=((n%32)+32)%32,own=rand(Math.floor(m/32),Math.floor(n/32),o.seed),base=own<.3?mix(C[2],C[1],.35):own>.72?mix(C[2],C[3],.3):C[2];
        color=d===0||u<2||v<2?C[1]:u<4||v>29?mix(base,C[3],.6):v<6?mix(base,C[1],.4):u+31-v<32?mix(base,C[3],.18):mix(base,C[1],.16);
        if(own>.7&&Math.abs(u-13)+Math.abs(v-19)<3)color=C[4];
      }
      else if(id==="marble-floor"){
        // large polished squares, two tones in turn, with a slow vein running on from one to the next
        const u=((gx%16)+16)%16,v=((gy%16)+16)%16,chk=(Math.floor(gx/16)+Math.floor(gy/16))&1,base=mix(C[3],chk?C[2]:C[4],chk?.35:.45);
        const vein=noise2((gx+gy*.6)/19,(gy-gx*.3)/13,o.seed+chk*9),k=Math.abs(vein);
        color=d===0?C[1]:u===0||v===0?mix(C[2],C[3],.35):u===1||v===1?mix(base,C[4],.6):k<.03?mix(base,C[2],.55):k<.07?mix(base,C[2],.22):base;
      }
      else if(kind==="floor"||kind==="wall"){
        const height=pattern===0?4:8, width=pattern===0?32:16;
        const row=Math.floor(gy/height), offset=gx+(row&1)*width/2;
        const seam=gy%height===0||offset%width===0;
        const tint=rand(Math.floor(offset/width),row,o.seed);
        if(kind!=="wall"){
          // slabs drift in tone over wide areas (worn lanes, darker corners), and some carry a chip or a crack
          const wear=tint+noise2(gx/80,gy/64,o.seed+77)*.4;
          color=d===0?C[1]:d===1||seam?floorMortar:gy%height===1?floorLip:tones[wear<.2?0:wear>.8?2:1];
          if(d>1&&!seam&&gy%height!==1){const dec=groundDecal("floor",tones,C,gx,gy,o.seed+5);if(dec&&rand(Math.floor(gx/12),Math.floor(gy/12),o.seed+9)<.55)color=dec;}
        }
        else color=d===0||y>13&&edges.includes("S")?C[0]:d===1||gy%height===1?C[3]:seam?C[1]:C[2];
      }else if(kind==="shadow"){
        const a=Math.max(0,1-y/12)*0.42;
        p.dot(x-8,y-12,C[0],a);continue;
      }else if(kind==="bridge"||kind==="stairs"||kind==="fence"||kind==="gate"){
        const across=o.facing==="north-south"?x:y, along=o.facing==="north-south"?y:x;
        if(id==="dungeon-stairs"){
          // each step a course of slabs: a pale nosing, a worn tread, a riser in shadow
          const v=gy%8,joint=(gx+(Math.floor(gy/8)&1)*8)%16,own=rand(Math.floor((gx+(Math.floor(gy/8)&1)*8)/16),Math.floor(gy/8),o.seed+71);
          const tread=own<.4?mix(C[2],C[3],.55):C[3];
          color=v===7?C[0]:v>4?(joint===0?C[0]:C[1]):joint===0?C[1]:v===0||joint===1?C[4]:v===4?mix(tread,C[2],.6):rand(gx,gy,o.seed)<.05?C[2]:tread;
        }
        else if(kind==="stairs")color=C[across%4===0?1:across%4===1?4:value];
        else if(kind==="bridge"){
          if(across<1||across>14)continue;
          if(id.includes("rope")&&(across>2&&across<13)&&along%5===0)continue;
          color=C[across<3||across>12?4:along%(id.includes("dock")?3:4)===0?1:value];
        }
        else {
          if(kind==="gate"&&!o.open&&x>=6&&x<=9&&y>=7&&y<=10){
            p.px(x-8,y-12,C[y===7?4:0]);continue;
          }
          if(y<4||y>12||(y>6&&y<10&&x>2&&x<13)||kind==="gate"&&o.open&&x>4&&x<12)continue;
          color=C[style==="metal"&&x%4===3?4:x<3||x>12?3:y===4||y===10?4:2];
        }
      }
      p.px(x-8,y-12,color);
    }
  });
  const collision=["wall","fence","cliff","gate"].includes(kind)?{width:16,height:kind==="cliff"?13:6}:undefined;
  return {...result,meta:{...result.meta,...(connected?{autotile:connectedTiles.has(kind)?kind:"blend"}:{}),...(collision?{collision}:{})}};
}
