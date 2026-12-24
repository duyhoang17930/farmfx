import { ease, rand, TAU } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD } from "./art.js";
import { ball, shape, soft, tube } from "./forge.js";
import { cloud, coinSpin, flameLick, heart, nugget, rays, zap } from "./fx-bits.js";
import { ELEMENTS } from "./skill-art.js";
import { twinkle } from "./sprite.js";

const styles={
 cloud:"dust smoke steam",
 shard:"wood-chip stone-chip metal-chip crystal-shard soil-clod ice-shard water-spray",
 sprite:"star leaf water-drop water-bubble snowflake ember flame magic-orb magic-dust poison-drop heart coin experience-orb glowing-pixel petal feather ash holy-mote shadow-wisp rune",
 flash:"spark light-ray shockwave-ring wind-streak electric-arc",
};
function palette(id){
  if(id==="soil-clod")return ["#382d35","#594143","#805b47","#ac7e59","#d0a679"];
  const own={dust:["#8a6f58","#b0906c","#cfb088","#e6cfa4","#f8ebc8"],smoke:["#34323f","#55525f","#7c7a84","#a3a2a6","#cac9c6"],steam:["#7fa3b0","#a8c6cc","#cde0e0","#e8f3ee","#ffffff"],
    leaf:["#4a3a1e","#8a5a22","#c98a2c","#efc048","#fff0a0"],petal:["#7a2f52","#c05a80","#ec8fa8","#ffc0cc","#fff0f0"],feather:["#4e5a72","#8a98ae","#bccad4","#e4ecec","#ffffff"],ash:["#2a2630","#4a4550","#76707a","#a8a2a4","#e0a070"],
    "water-drop":ELEMENTS.water,"water-spray":ELEMENTS.water,"water-bubble":ELEMENTS.water,"poison-drop":["#24401c","#4f8a24","#8ed23a","#ccf26a","#faffd0"],"ice-shard":ELEMENTS.ice,snowflake:ELEMENTS.ice,"holy-mote":ELEMENTS.holy,"shadow-wisp":ELEMENTS.dark,rune:ELEMENTS.arcane,
    "wind-streak":ELEMENTS.wind,"electric-arc":ELEMENTS.storm}[id];
  if(own)return own;
  if(/^wood/.test(id))return WOOD;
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
  const dx0=Math.cos(a),dy0=Math.sin(a),at=(l,w)=>[x+dx0*l-dy0*w,y+dy0*l+dx0*w];
  if(id==="wood-chip"){
    // a split piece: one end broken to a point, the other notched, a line of grain down it
    const l=s*1.75*k,w=Math.max(.9,s*.52*k);
    shape(p,[at(-l,-w),at(l*.5,-w),at(l,-w*.1),at(l*.62,w*.35),at(l*.85,w),at(-l*.7,w),at(-l*.45,w*.1)],(X,Y)=>{const q=(X-x)*-dy0+(Y-y)*dx0;return Math.abs(q)<.4&&w>1.2?C[2]:(q<0)===(dx0>=0)?C[4]:C[3];},C[0]);
  }else if(id==="leaf"||id==="petal"){
    // it turns over as it falls: narrow edge on, wide face on
    const l=(s*(id==="leaf"?1.35:1.05)+.8)*k,w=Math.max(.5,l*.62*Math.abs(Math.cos(a*1.3+t*TAU*2)));
    if(id==="leaf"){shape(p,soft([at(-l,0),at(-l*.2,-w),at(l,0),at(-l*.2,w)],1),(X,Y)=>(X-x)*-dy0+(Y-y)*dx0<0?C[4]:C[3],C[1]);if(w>1)p.line(...at(-l*1.5,0),...at(l*.6,0),C[2]);}
    else shape(p,soft([at(-l,0),at(-l*.1,-w*1.2),at(l,-w*.7),at(l*.7,0),at(l,w*.7),at(-l*.1,w*1.2)],1),(X,Y)=>(X-x)*dx0+(Y-y)*dy0<-l*.35?C[2]:(X-x)+(Y-y)<0?C[4]:C[3],C[1]);
  }else if(id==="feather"){
    const l=s*2.1*k,b=.35*Math.sin(a),q=v=>at(v*l,b*l*(1-v*v));
    tube(p,[q(-.8),q(-.4),q(0),q(.5),q(1)],v=>(.5+1.7*Math.sin(Math.PI*Math.min(1,v*.86+.06)))*k,C,{tone:3});p.line(...q(-1.25),...q(.7),C[2]);
  }else if(id==="ash"){if(s*k<2.2)p.px(X,Y,u<.3?C[4]:C[2]);else shape(p,[at(-s*.7,-s*.3),at(0,-s*.6),at(s*.7,-s*.1),at(s*.2,s*.5)].map(([i,j])=>[x+(i-x)*k,y+(j-y)*k]),u<.35?C[4]:C[(X+Y)&1?2:3],C[u<.35?2:1]);}
  else if(id==="holy-mote"){const r=Math.max(1,s*.62*k);p.circle(x,y,r+.8,C[2]);p.circle(x,y,r,C[4]);if(s>2.6)for(const [i,j] of[[1,0],[-1,0],[0,1],[0,-1]])for(let d=2;d<=s*1.5*k;d++)p.px(X+i*(d+1),Y+j*(d+1),C[d>3?2:3]);p.glow(x,y,s*2.6,C[2],.5*k);}
  else if(id==="shadow-wisp"){const n=[];s*=.8;for(let i=0;i<6;i++)n.push([x+Math.sin(u*9-i*.7+a)*s*.9,y+i*s*.85]);tube(p,n,v=>s*(1-v)*k+.4,C,{tone:1});ball(p,n[0][0],y,s*1.05*k,s*k,C,{bias:.05});p.px(Math.round(n[0][0])-1,Y,C[4]);p.px(Math.round(n[0][0])+1,Y,C[4]);}
  else if(id==="rune"){
    // letters of light, each a few strokes; drawn once dark a pixel wide of itself, then bright
    const G=[[[0,-4,0,4],[0,-4,3,-1],[3,-1,0,1]],[[-2,-4,-2,4],[2,-4,2,4],[-2,-1,2,1]],[[0,-4,0,4],[-3,-1,0,-4],[0,-4,3,-1]],[[-2,-4,2,-1],[2,-1,-2,1],[-2,1,2,4]],[[0,-4,3,0],[3,0,0,4],[0,4,-3,0],[-3,0,0,-4]],[[-2,-4,-2,4],[-2,-3,2,-1],[-2,0,2,2]]][Math.floor(s*37)%6];
    for(const [i,j] of[[1,0],[-1,0],[0,1],[0,-1]])for(const [q,v,m,n] of G)p.line(X+q*k+i,Y+v*k+j,X+m*k+i,Y+n*k+j,C[1]);for(const [q,v,m,n] of G)p.line(X+q*k,Y+v*k,X+m*k,Y+n*k,C[k>.7?4:3]);p.glow(x,y,9,C[2],.5*k);
  }
  else if(id==="ice-shard"){const l=s*1.9*k,w=Math.max(.8,s*.55*k);shape(p,[at(-l*.7,-w*.5),at(l*.2,-w),at(l,0),at(l*.2,w),at(-l*.7,w*.6)],(X,Y)=>{const q=(X-x)*-dy0+(Y-y)*dx0;return Math.abs(q)<.5?C[4]:q<0?C[3]:C[2];},C[0]);}
  else if(id==="water-spray"){if(s*k<2){p.px(X,Y,C[4]);return;}ball(p,x,y,s*.72*k,s*.72*k,C,{bias:.35,ink:C[1]});}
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
  else if(id==="flame")flameLick(p,x,y,s*2.1*k,Math.sin(a)*1.8,C);
  else if(id==="ember"){
    // a spark of burning wood, white hot low down and dull by the top, with a short tail of where it has been
    const hot=u<.35?GOLD[4]:u<.62?GOLD[3]:C[3],b=s>2.7?2:1;for(let i=1;i<4;i++)p.px(x-Math.sin((u-.02*i)*TAU+a)*1.2,Y+b+i,C[i>2?1:u<.5?3:2]);
    if(b>1){p.rect(X-1,Y-1,4,4,C[2]);p.rect(X,Y,2,2,hot);}else{for(const [i,j] of[[1,0],[-1,0],[0,-1]])p.px(X+i,Y+j,C[2]);p.px(X,Y,hot);}p.glow(x,y,s*2+3,C[3],.6*k);
  }
  else if(id==="water-bubble"){
    const r=Math.max(1.4,s*(.8+u*.5)*k);
    if(u>.84){for(let i=0;i<4;i++)p.px(x+Math.cos(i*1.57+.8)*(r+2),y+Math.sin(i*1.57+.8)*(r+2),C[4]);return;}
    p.ring(x,y,r,1,C[3]);p.arc(x,y,r,1,.2,1.5,C[1]);p.px(x-r*.45,y-r*.45,C[4]);
  }else if(id==="snowflake"){
    // six arms, the slanted ones two across for each one up; the big ones carry barbs
    if(s*k<2.2){p.px(X,Y,C[4]);if(k>.5)for(const [i,j] of[[1,0],[-1,0],[0,1],[0,-1]])p.px(X+i,Y+j,C[3]);return;}
    const n=s*k>3?4:3;for(let d=1;d<=n;d++){const c=C[d===n?3:4],h=Math.floor(d/2);for(const v of[-1,1]){p.px(X,Y+v*d,c);p.px(X+d,Y+v*h,c);p.px(X-d,Y+v*h,c);}}
    p.px(X,Y,C[2]);if(n>3)for(const i of[-1,1])for(const j of[-1,1]){p.px(X+i,Y+j*3,C[3]);p.px(X+i*2,Y+j*2,C[3]);p.px(X+i*4,Y+j,C[3]);}
  }else if(id.endsWith("-drop")){
    // a true drop, drawn out to a point behind it; near the ground it breaks into a crown
    if(u>.9){const q=(u-.9)*10;for(const i of[-1,1])p.px(x+i*(2+4*q),y+2-3*Math.sin(Math.PI*q),C[4]);p.line(x-3*q-1,y+3,x+3*q+1,y+3,C[3]);return;}
    const w=Math.max(1,s*.72*Math.min(1,u*8)),h=w*2.7;shape(p,soft([[x,y-h],[x+w*.55,y-w*.9],[x+w*1.15,y+w*.3],[x,y+w*1.3],[x-w*1.15,y+w*.3],[x-w*.55,y-w*.9]],1),(X,Y)=>X<x-w*.2&&Y>y-w*.7?C[4]:X<x+w*.45?C[3]:C[2],C[1]);
  }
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
    if(id==="shockwave-ring"){for(let i=0;i<total;i++){
      // one clean band each, thick when it starts and a thread by the time it gets there
      const u=(t+i/total)%1,R=3+34*s*ease.outQuad(u),w=6.5*(1-u)**1.4*s+.9;p.shade(-R,-3-R*.42,R,-3+R*.42,(x,y)=>{const d=Math.hypot(x,(y+3)/.42);return d>R||d<R-w?0:d>R-w*.35?C[y<-1?4:3]:d>R-w*.7?C[3]:C[2];});p.glow(0,-3,R,C[3],.12*(1-u));}return;}
    if(id==="wind-streak"){for(let i=0;i<total;i++){
      // gusts from the left; every third one ends in a curl
      const u=(t+rand(i,1,o.seed))%1,y=-34+((i*.618)%1)*38,h=Math.sin(Math.PI*u),L=(16+16*rand(i,2,o.seed))*s*h,x1=-28+58*u,pts=[];if(L<3)continue;
      for(let j=0;j<=10;j++)pts.push([x1-L*(1-j/10),y+2*Math.sin(j*.35+i)]);p.polyline(pts,C[3]);p.polyline(pts.slice(5),C[4]);if(i%2===0)p.polyline(pts.slice(2,8).map(([x,y])=>[x,y+1]),C[2]);
      if(i%3===0&&h>.5){const [X,Y]=pts[10],r=3.2*h*s;p.polyline(Array.from({length:8},(_,j)=>[X+Math.sin(j*.72)*r,Y-r+Math.cos(j*.72)*r]),C[4]);}}return;}
    if(id==="electric-arc"){for(let i=0;i<total;i++){
      const n=Math.floor(t*16+i*1.7)%16,q=rand(i,n,o.seed);if(q>.55)continue;const a=rand(i,Math.floor(n/2),o.seed+3)*TAU,x=(rand(i,1,o.seed+n%5)-.5)*42,y=-16+(rand(i,2,o.seed+n%5)-.5)*26,l=(6+11*rand(i,n,o.seed+5))*s;
      zap(p,x-Math.cos(a)*l,y-Math.sin(a)*l*.7,x+Math.cos(a)*l,y+Math.sin(a)*l*.7,C,i+n*3,4*s);if(q<.2)zap(p,x,y,x+Math.sin(a)*l*.7,y+Math.cos(a)*l*.6,C,i+n,2.5*s);p.circle(x,y,1.4*s,C[4]);p.glow(x,y,9*s,C[2],.45);}return;}
    if(id==="light-ray"){rays(p,0,-12,(24+3*Math.sin(t*TAU))*s,t*TAU/total*2,C,1,total);p.circle(0,-12,3*s,C[4]);return;}
    const puffs=[];
    for(let i=0;i<total;i++){
      const u=(t+i/total)%1, a=rand(i,6,o.seed)*TAU, big=(1.9+2.3*rand(i,8,o.seed))*s, fade=Math.sin(Math.PI*u);
      if(kind==="cloud"){
        // two or three puffs to each count, swelling as they go, torn apart and thinning at the end
        for(let j=0;j<(id==="dust"?3:2);j++){
          const v=(u+j*.37/total)%1,q=rand(i,j+4,o.seed)-.5,b=(1.6+2.2*rand(i,j+8,o.seed))*s;
          if(id==="dust")puffs.push([(q*62*ease.outCubic(v)+j*3-3)*s,-2-(5+11*rand(i,j,o.seed))*v,b*1.9*Math.min(1,v*7)*(1-v)**.8]);
          else puffs.push([q*(5+22*v*v)+(id==="smoke"?13:5)*v*v+3*Math.sin((v*1.5+i*.13)*TAU)*v,-3-(id==="steam"?38:34)*v,b*(1.1+1.5*v)*Math.min(1,v*8)*(v>.55?((1-v)/.45)**.9:1)]);
        }
        continue;
      }
      // how each kind travels: what floats rises, what falls swings or drops, the rest is thrown out and settles
      const float=/ember|flame|bubble|orb|dust|pixel|heart|ash|mote|wisp|rune/.test(id),fall=/leaf|snow|drop|petal|feather/.test(id);
      const spread=ease.outCubic(u)*(9+rand(i,4,o.seed)*19);
      let x=Math.cos(a)*spread,y=-9+Math.sin(a)*spread*.5-9*Math.sin(u*Math.PI)+8*u*u;
      if(id==="water-spray"){x=Math.cos(a)*(4+20*u);y=2+Math.sin(a)*4-(26+16*rand(i,3,o.seed))*4*u*(1-u)*.8;}
      if(float){x=(((i*.618)%1)-.5)*46+Math.sin(u*TAU+i)*3;y=5-34*u-6*rand(i,3,o.seed);}
      if(fall){x=(((i*.618)%1)-.5)*50+(id.endsWith("drop")?0:Math.sin(u*TAU+i)*5);y=-36+40*(id.endsWith("drop")?u*u:u)+4*rand(i,3,o.seed);}
      paintParticle(p,id,x,y,C,u,a+(rand(i,5,o.seed)<.5?-1:1)*t*TAU,big,fade,t);
    }
    if(kind==="cloud")cloud(p,puffs,C,id==="steam"?.5:id==="smoke"?.67:.84,{rim:id==="dust"});
  });
}
