import { ease, rand, TAU } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD } from "./art.js";
import { cloud, coinSpin, drop, flameLick, floorRing, heart, leaf, nugget, rays, splinter } from "./fx-bits.js";
import { twinkle } from "./sprite.js";

const styles={
 cloud:"dust smoke steam",
 shard:"wood-chip stone-chip metal-chip crystal-shard soil-clod",
 sprite:"star leaf water-drop water-bubble snowflake ember flame magic-orb magic-dust poison-drop heart coin experience-orb glowing-pixel",
 flash:"spark light-ray shockwave-ring",
};
function palette(id){
  if(id==="soil-clod")return ["#382d35","#594143","#805b47","#ac7e59","#d0a679"];
  if(/^wood|^dust$/.test(id))return WOOD;
  if(id==="metal-chip")return ["#293842","#46616b","#6d9294","#99b8b3","#e0ecd5"];
  if(/smoke|stone|metal/.test(id))return STEEL;
  if(/water|snow|crystal|steam/.test(id))return WATER;
  if(/leaf|poison|experience/.test(id))return LEAF;
  if(/flame|ember|heart/.test(id))return RED;
  if(id.includes("magic"))return VIOLET;
  return GOLD;
}
export function paintParticle(p,id,x,y,C,u,a,s,opacity,t=0){
  // k is how much of the particle there is: it swells in, holds, and shrinks out, so nothing dithers away
  const k=Math.min(1,opacity*1.7),X=Math.round(x),Y=Math.round(y);
  if(k<.18)return;
  if(id==="wood-chip")splinter(p,x,y,s*2.2*k,a,C);
  else if(id==="crystal-shard"){
    const dx=Math.cos(a)*s*1.7*k,dy=Math.sin(a)*s*1.7*k,nx=-dy*.42,ny=dx*.42,Q=[[x-dx,y-dy],[x+nx,y+ny],[x+dx,y+dy],[x-nx,y-ny]];
    p.poly(Q,C[2]);p.tri(x-dx,y-dy,x+dx,y+dy,x-nx,y-ny,C[3]);p.polyline([...Q,Q[0]],C[1]);p.line(x-dx,y-dy,x+dx*.4,y+dy*.4,C[4]);
  }else if(id==="metal-chip"){
    const dx=Math.cos(a)*s*1.3*k,dy=Math.sin(a)*s*1.3*k;
    p.beam(x-dx,y-dy,x+dx,y+dy,2.2,C[1]);p.line(x-dx,y-dy,x+dx,y+dy,C[3]);p.px(x-dx,y-dy,C[4]);if(Math.sin(a*3)>.8)twinkle(p,X,Y,3,C[3],C[4]);
  }else if(id==="stone-chip"||id==="soil-clod")nugget(p,x,y,s*.95*k,C,a);
  else if(id==="spark"){
    const L=s*2.4*k;p.line(x-Math.cos(a)*L,y-Math.sin(a)*L*.6,x,y,C[2]);p.line(x-Math.cos(a)*L*.5,y-Math.sin(a)*L*.3,x,y,C[4]);p.glow(x,y,s+2,C[3],.35*k);
  }else if(id==="star")twinkle(p,X,Y,(s+1.4)*k,C[2],C[4]);
  else if(id==="magic-dust"){twinkle(p,X,Y,s*k,C[3],C[4]);p.px(X-2,Y+2,C[3]);p.px(X+2,Y-3,C[2]);p.glow(x,y,s+2,C[3],.3*k);}
  else if(id==="heart")heart(p,x,y,C,s*k<3);
  else if(id==="leaf")leaf(p,x,y,a*1.3,C,k<.45);
  else if(id==="flame")flameLick(p,x,y,s*2.1*k,Math.sin(a)*1.8,C);
  else if(id==="ember"){const c=u<.35?GOLD[4]:u<.6?C[3]:C[2];p.px(X,Y,c);if(s>2.6&&u<.7){p.px(X+1,Y,C[2]);p.px(X,Y+1,C[2]);p.px(X-1,Y,C[2]);p.px(X,Y-1,C[3]);}p.glow(x,y,s+2,C[3],.45*k);}
  else if(id==="water-bubble"){
    const r=Math.max(1.4,s*(.8+u*.5)*k);
    if(u>.84){for(let i=0;i<4;i++)p.px(x+Math.cos(i*1.57+.8)*(r+2),y+Math.sin(i*1.57+.8)*(r+2),C[4]);return;}
    p.ring(x,y,r,1,C[3]);p.arc(x,y,r,1,.2,1.5,C[1]);p.px(x-r*.45,y-r*.45,C[4]);
  }else if(id==="snowflake"){
    if(s*k<2.4){p.px(X,Y,C[4]);if(k>.5)for(const [i,j] of[[1,0],[-1,0],[0,1],[0,-1]])p.px(X+i,Y+j,C[3]);return;}
    for(const [i,j] of[[1,0],[0,1]])for(let d=-3;d<=3;d++)p.px(X+i*d,Y+j*d,Math.abs(d)===3?C[3]:C[4]);
    for(const [i,j] of[[1,1],[-1,1],[1,-1],[-1,-1]])p.px(X+i,Y+j,C[3]);
  }else if(id.endsWith("-drop"))drop(p,x,y,s*k,C);
  else if(id==="coin")coinSpin(p,x,y,a*1.6,Math.max(1.6,s*1.25*k),C);
  else{
    // orbs: a ball of light with a dark rim, a hot heart low on the lit side
    const r=Math.max(.8,s*(id==="glowing-pixel"?.55:1.05)*k);
    if(r<1.2){p.px(X,Y,C[4]);p.glow(x,y,s+3,C[3],.5*k);return;}
    p.circle(x,y,r+.7,C[1]);p.circle(x,y,r,C[2]);p.circle(x-.3,y-.4,r*.66,C[3]);p.px(x-r*.4,y-r*.45,C[4]);p.glow(x,y,s+4,C[3],.38*k);
  }
}
export function particlePrimitive(id){
  const kind=Object.keys(styles).find(k=>styles[k].split(" ").includes(id));
  return asset({name:id.replaceAll("-"," "),desc:`A reusable seeded ${id.replaceAll("-"," ")} particle with adjustable count and scale.`,
    tags:["particle",kind],size:[80,64],origin:[40,44],duration:2,fps:16,palette:palette(id),bg:"field",
    options:{count:kind==="cloud"?8:id==="shockwave-ring"?3:id==="light-ray"?10:id==="leaf"?14:10,scale:1}},(p,t,C,o)=>{
    const total=Math.max(1,Math.min(22,Math.round(o.count))),s=Math.max(.5,Math.min(1.5,o.scale));
    if(id==="shockwave-ring"){for(let i=0;i<total;i++){const u=(t+i/total)%1;floorRing(p,0,-3,2+30*s*ease.outCubic(u),C,1-u);}return;}
    if(id==="light-ray"){rays(p,0,-12,(24+3*Math.sin(t*TAU))*s,t*TAU/total*2,C,1,total);p.circle(0,-12,3*s,C[4]);return;}
    const puffs=[];
    for(let i=0;i<total;i++){
      const u=(t+i/total)%1, a=rand(i,6,o.seed)*TAU, big=(1.9+2.3*rand(i,8,o.seed))*s, fade=Math.sin(Math.PI*u);
      if(kind==="cloud"){
        const lift=id==="dust"?10:27,drift=(rand(i,4,o.seed)-.5)*(id==="dust"?44:10);
        puffs.push([drift*ease.outCubic(u)+(id==="dust"?0:7*u*u),-3-lift*u*(.6+.4*rand(i,9,o.seed)),big*1.7*Math.pow(fade,.7)]);continue;
      }
      // how each kind travels: what floats rises, what falls swings or drops, the rest is thrown out and settles
      const float=/ember|flame|bubble|orb|dust|pixel|heart/.test(id),fall=/leaf|snow|drop/.test(id);
      const spread=ease.outCubic(u)*(9+rand(i,4,o.seed)*19);
      let x=Math.cos(a)*spread,y=-9+Math.sin(a)*spread*.5-9*Math.sin(u*Math.PI)+8*u*u;
      if(float){x=(((i*.618)%1)-.5)*46+Math.sin(u*TAU+i)*3;y=5-34*u-6*rand(i,3,o.seed);}
      if(fall){x=(((i*.618)%1)-.5)*54+(id.endsWith("drop")?0:Math.sin(u*TAU+i)*5);y=-36+40*(id.endsWith("drop")?u*u:u)+4*rand(i,3,o.seed);}
      paintParticle(p,id,x,y,C,u,a+(rand(i,5,o.seed)<.5?-1:1)*t*TAU,big,fade,t);
    }
    if(kind==="cloud")cloud(p,puffs,C,id==="steam"?.67:.84,{tone:id==="steam"?1:0});
  });
}
