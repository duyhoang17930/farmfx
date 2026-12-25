import { ease, rand, TAU } from "../../core/index.js";
import { asset, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD } from "./art.js";
import { ball, shape, soft, tube } from "./forge.js";
import { coinSpin, heart, nugget, zap } from "./fx-bits.js";
import { ELEMENTS } from "./skill-art.js";
import { blazeOn, stream, tongues } from "./spells/forces.js";
import { gas } from "./spells/kit.js";
import { groundShadow, twinkle } from "./sprite.js";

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
  if(id==="metal-chip")return ["#2a3148","#566480","#8698ae","#c0d0dc","#ffffff"];
  if(id==="flame")return ["#7a1c24","#e04c28","#ff9838","#ffdc70","#fffbd8"];
  if(id==="crystal-shard")return ["#2c2468","#5c48b8","#8c8cf0","#c0d4ff","#ffffff"];
  if(id==="shockwave-ring")return ["#5c4c48","#9c7c5c","#d8b07c","#ffe4a8","#ffffff"];
  if(/smoke|stone|metal/.test(id))return STEEL;
  if(/water|snow|crystal|steam/.test(id))return WATER;
  if(id==="experience-orb")return ["#123c3a","#1e8058","#46cc62","#b0f67c","#faffd8"];
  if(id==="magic-orb")return ["#2c1858","#6a34b4","#a864f0","#dcb0ff","#ffffff"];
  if(/leaf|poison/.test(id))return LEAF;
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
  else if(id==="water-spray"){if(s*k<2){p.px(X,Y,C[4]);return;}const q=1-2*u;for(let i=1;i<5;i++)p.px(x-i*.45*Math.sign(x||1),y+i*q*1.5,C[i<3?3:2]);ball(p,x,y,s*.62*k,s*(.62+.25*Math.abs(q))*k,C,{bias:.35,ink:C[1]});}
  else if(id==="crystal-shard"){
    const dx=Math.cos(a)*s*1.7*k,dy=Math.sin(a)*s*1.7*k,nx=-dy*.42,ny=dx*.42,Q=[[x-dx,y-dy],[x+nx,y+ny],[x+dx,y+dy],[x-nx,y-ny]];
    p.poly(Q,C[2]);p.tri(x-dx,y-dy,x+dx,y+dy,x-nx,y-ny,C[3]);p.polyline([...Q,Q[0]],C[1]);p.line(x-dx,y-dy,x+dx*.4,y+dy*.4,C[4]);
  }else if(id==="metal-chip"){
    const dx=Math.cos(a)*s*1.3*k,dy=Math.sin(a)*s*1.3*k;
    p.beam(x-dx,y-dy,x+dx,y+dy,2.2,C[1]);p.line(x-dx,y-dy,x+dx,y+dy,C[3]);p.px(x-dx,y-dy,C[4]);if(Math.sin(a*3)>.8)twinkle(p,X,Y,3,C[3],C[4]);
  }else if(id==="stone-chip"||id==="soil-clod")nugget(p,x,y,s*.95*k,C,a);
  else if(id==="spark"){
    // a streak along its own flight: a white head, a tail that cools behind it
    const L=s*(4.2-3*u)*k+1,q=v=>[x-dx0*L*v,y-dy0*L*v];p.line(...q(1),...q(.6),C[1]);p.line(...q(.7),...q(.25),C[3]);p.line(...q(.3),x,y,C[4]);if(s>3&&u<.5)p.px(X,Y+1,C[3]);p.glow(x,y,s+3,C[2],.4*k);
  }else if(id==="star")twinkle(p,X,Y,(s+1.4)*k,C[2],C[4]);
  else if(id==="magic-dust"){twinkle(p,X,Y,s*k,C[3],C[4]);p.px(X-2,Y+2,C[3]);p.px(X+2,Y-3,C[2]);p.glow(x,y,s+2,C[3],.3*k);}
  else if(id==="heart")heart(p,x,y,C,s*k<3);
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
    // a ball of light, hot heart on the lit side; what it is made of streams off behind it, and the magic one wears a ring
    const small=id==="glowing-pixel",r=Math.max(.8,s*(small?.55:1)*k);
    if(!small)for(let i=1;i<5;i++)p.px(x-Math.sin((u-.03*i)*TAU+a*.2)*2,y+r+i*1.7,C[i<3?3:2]);
    if(r<1.2){p.px(X,Y,C[4]);p.glow(x,y,s+3,C[3],.5*k);return;}
    p.glow(x,y,r*2.6+2,C[2],.55*k);
    const orbit=near=>{if(id!=="magic-orb"||r<2.4)return;for(let i=0;i<30;i++){const q=i*TAU/30;if(Math.sin(q)>0!==near)continue;const X=Math.cos(q)*r*1.75,Y=Math.sin(q)*r*.5;p.px(x+X*.92+Y*.38,y-X*.38+Y*.92,C[near?4:1]);}};
    orbit(false);p.circle(x,y,r+.7,C[1]);p.circle(x,y,r,C[2]);p.circle(x-.3,y-.4,r*.68,C[3]);if(r>2)p.circle(x-r*.3,y-r*.35,r*.3,C[4]);else p.px(x-r*.4,y-r*.45,C[4]);
    if(id==="experience-orb"&&r>2.2){p.px(x+r*.5,y+r*.55,C[3]);twinkle(p,Math.round(x+r*.8),Math.round(y-r*.8),1.5+1.5*Math.sin(t*TAU*2+a),C[3],C[4]);}
    orbit(true);
  }
}
export function particlePrimitive(id){
  const kind=Object.keys(styles).find(k=>styles[k].split(" ").includes(id));
  return asset({name:id.replaceAll("-"," "),desc:`A reusable seeded ${id.replaceAll("-"," ")} particle with adjustable count and scale.`,
    tags:["particle",kind],size:[80,64],origin:[40,44],duration:2,fps:16,palette:palette(id),bg:"field",
    options:{count:kind==="cloud"?8:id==="shockwave-ring"?3:id==="light-ray"?10:id==="leaf"?14:10,scale:1}},(p,t,C,o)=>{
    const total=Math.max(1,Math.min(22,Math.round(o.count))),s=Math.max(.5,Math.min(1.5,o.scale));
    if(id==="shockwave-ring"){
      // a wall of pushed air rolling out along the ground: bright crest, a wake that thins behind it, dust thrown off the front
      for(const near of[false,true])for(let i=0;i<total;i++){
        const u=(t+i/total)%1,R=4+32*s*ease.outQuad(u),k=(1-u)**.8,h=(1.5+5*Math.sin(Math.PI*Math.min(1,u*1.6+.1)))*k*s+.6,w=R*.34*k+1;
        p.shade(-R-1,-3-R*.42-h,R+1,-3+R*.42+1,(x,y)=>{
          if(y>-3!==near)return 0;const e=Math.hypot(x,(y+3)/.42);
          // on the ground: the wake
          if(e<=R&&e>R-w*2){const g=(R-e)/(w*2),a=Math.atan2(y+3,x),v=g+.28*Math.sin(a*5+i*2)*Math.sin(a*3-i);if(v<.16)return C[3];if(v<.42)return C[2];if(v<.6&&k>.35)return C[1];}
          // standing on its rim: the crest
          if(Math.abs(x)<=R){const f=-3+(near?1:-1)*.42*Math.sqrt(R*R-x*x),v=(f-y)/(h*(.75+.25*Math.sin(x*.7+i)));if(v>=0&&v<1)return v>.66?C[4]:v>.3?C[3]:C[2];}
          return 0;});
        if(near)for(let j=0;j<7;j++){const a=j*.898+i,q=R*(1.02+.1*rand(j,i,o.seed)),z=(3+7*rand(j,4,o.seed))*Math.sin(Math.PI*u);if(k>.15)p.px(Math.cos(a)*q,-3+Math.sin(a)*q*.42-z,C[j%2?4:3]);}
      }return;}
    if(id==="wind-streak"){for(let i=0;i<total;i++){
      // gusts from the left: full in the middle, drawn to a point at both ends; every third one curls over
      const u=(t+rand(i,1,o.seed))%1,y=-29+((i*.618)%1)*33,h=Math.sin(Math.PI*u),L=(18+15*rand(i,2,o.seed))*s*h,x1=-20+48*u,pts=[];if(L<4)continue;
      for(let j=0;j<=12;j++)pts.push([x1-L*(1-j/12),y+2.4*Math.sin(j*.32+i)]);
      if(i%3===0&&h>.35){const [X,Y]=pts[12],r=(2+2.4*h)*s;for(let j=1;j<10;j++)pts.push([X+Math.sin(j*.6)*r*(1-j*.05),Y-r+Math.cos(j*.6)*r*(1-j*.05)]);}
      stream(p,pts,v=>(i%2?1.5:2.3)*s*Math.sin(Math.PI*Math.min(1,v*.92+.06))**.7*h,C,t*4,{tear:.25,tone:.6,gap:i%2?0:.15});}return;}
    if(id==="electric-arc"){for(let i=0;i<total;i++){
      const n=Math.floor(t*16+i*1.7)%16,q=rand(i,n,o.seed);if(q>.55)continue;const a=rand(i,Math.floor(n/2),o.seed+3)*TAU,x=(rand(i,1,o.seed+n%5)-.5)*42,y=-16+(rand(i,2,o.seed+n%5)-.5)*26,l=(6+11*rand(i,n,o.seed+5))*s;
      zap(p,x-Math.cos(a)*l,y-Math.sin(a)*l*.7,x+Math.cos(a)*l,y+Math.sin(a)*l*.7,C,i+n*3,4*s);if(q<.2)zap(p,x,y,x+Math.sin(a)*l*.7,y+Math.cos(a)*l*.6,C,i+n,2.5*s);p.circle(x,y,1.4*s,C[4]);p.glow(x,y,9*s,C[2],.45);}return;}
    if(id==="light-ray"){
      // shafts from a gap high up, each its own width, brightening and dimming in turn, with motes drifting through them
      const V=Array.from({length:total},(_,i)=>{const q=(i+.5)/total*2-1;return [q*13+5*(rand(i,2,o.seed)-.5),q*30+7,(1.2+3.2*rand(i,3,o.seed))*s,.35+.65*(.5+.5*Math.sin((t+rand(i,4,o.seed))*TAU))];});
      p.shade(-38,-42,39,4,(x,y)=>{const v=(y+42)/45;let g=0;for(const [a,b,w,k] of V){const d=Math.abs(x-a-(b-a)*v)/(w*(.5+v));if(d<1)g+=k*(d<.45?1:.55)*Math.min(1,(1-v)*2.2+.12);}if(g>.12)p.blend(x,y,C[g>.8?4:3],Math.min(.62,g*.42));return 0;});
      for(let i=0;i<12;i++){const u=(t+rand(i,6,o.seed))%1,[a,b]=V[i%total],v=.25+.7*rand(i,7,o.seed)-.12*u;if(Math.sin(Math.PI*u)>.35)p.px(a+(b-a)*v+2*Math.sin(u*TAU),-42+45*v,C[4]);}
      p.glow(0,-40,16*s,C[3],.4);return;}
    if(id==="flame"){
      // loose tongues of fire: lit low down, stretching as they climb, torn to nothing at the top
      const L=[];for(let i=0;i<total;i++){const u=(t+i/total)%1,k=Math.min(1,u*5)*(1-u)**.6,h=(13+9*rand(i,8,o.seed))*s*k;tongues(L,(((i*.618)%1)-.5)*46+3*Math.sin(u*TAU+i),7-30*u,h,h*.21,t*4,{phase:rand(i,3,o.seed),curl:i%2?.6:-.6});p.glow((((i*.618)%1)-.5)*46,3-30*u,9*s,C[2],.4*k);}
      blazeOn(p,L,C,t*4,{tear:.2,cell:5});return;}
    const puffs=[];
    for(let i=0;i<total;i++){
      const u=(t+i/total)%1, a=rand(i,6,o.seed)*TAU, big=(1.9+2.3*rand(i,8,o.seed))*s, fade=Math.sin(Math.PI*u);
      if(kind==="cloud"){
        // dust is kicked out low and rolls; smoke and steam climb, spread and lean off with the air
        for(let j=0;j<3;j++){
          const v=(u+j*.37/total)%1,q=rand(i,j+4,o.seed)-.5,b=(1.6+2.2*rand(i,j+8,o.seed))*s;
          if(id==="dust")puffs.push([(q*62*ease.outCubic(v)+j*3-3)*s,-1-(3+12*rand(i,j,o.seed))*v,b*2.3*Math.min(1,v*7)*(1-v)**.8,1.02-.55*v]);
          else puffs.push([q*(7+24*v*v)+(id==="smoke"?14:4)*v*v+3*Math.sin((v*1.5+i*.13)*TAU)*v,1-(id==="steam"?38:35)*v,b*(1.15+1.5*v)*Math.min(1,v*8)*(v>.5?((1-v)/.5)**.8:1),(id==="steam"?1.02:1.08)-.62*v]);
        }
        continue;
      }
      // how each kind travels: what floats rises, what falls swings or drops, the rest is thrown out and settles
      const float=/ember|bubble|orb|dust|pixel|heart|ash|mote|wisp|rune/.test(id),fall=/leaf|snow|drop|petal|feather/.test(id);
      const spread=ease.outCubic(u)*(9+rand(i,4,o.seed)*19);
      let x=Math.cos(a)*spread,y=-9+Math.sin(a)*spread*.5-9*Math.sin(u*Math.PI)+8*u*u;
      let turn=a+(rand(i,5,o.seed)<.5?-1:1)*t*TAU;
      if(!float&&!fall&&id!=="water-spray"){
        // thrown out from one point: up and over, a low bounce, and at rest on the ground until it goes
        const c=Math.cos(i*2.399+o.seed),g=Math.sin(i*2.399+o.seed),H=13+18*rand(i,3,o.seed),w=Math.min(1,u/.55),b=Math.min(1,Math.max(0,(u-.55)/.2)),D=(10+22*rand(i,4,o.seed))*(.82*w+.18*b);
        x=c*D;y=1+g*D*.34-H*4*w*(1-w)-H*.7*b*(1-b);
        const light=id==="spark"||id==="star";
        if(id==="spark")turn=Math.atan2(g*.34*20-H*4*(1-2*w),c*24);else if(!light&&id!=="coin")turn=a+(rand(i,5,o.seed)<.5?-1:1)*(w*5+b*1.2);
        const k=light?Math.min(1,u*12)*(1-u)**.5:Math.min(1,u*10,(1-u)*7);
        if(!light&&k>.4)groundShadow(p,x,1+g*D*.34+big*.6,big*(1.1-.5*4*w*(1-w)),1,.7);
        paintParticle(p,id,x,y,C,u,turn,big*(light?1:1.15),k*.62,t);continue;
      }
      if(id==="water-spray"){x=Math.cos(a)*(4+20*u);y=2+Math.sin(a)*4-(26+16*rand(i,3,o.seed))*4*u*(1-u)*.8;}
      if(float){x=(((i*.618)%1)-.5)*46+Math.sin(u*TAU+i)*3;y=5-34*u-6*rand(i,3,o.seed);}
      if(fall){x=(((i*.618)%1)-.5)*50+(id.endsWith("drop")?0:Math.sin(u*TAU+i)*5);y=-36+40*(id.endsWith("drop")?u*u:u)+4*rand(i,3,o.seed);}
      paintParticle(p,id,x,y,C,u,turn,big,fade,t);
    }
    if(kind==="cloud")gas(p,puffs,C,{ph:t*2,cell:id==="dust"?6:8,amp:id==="dust"?2:3,thin:.1,full:id==="dust"?1.5:2.4});
  });
}
