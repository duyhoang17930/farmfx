import { ease, noise2, ramp, rand, seg, TAU, tileNoise } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, VIOLET, WATER, wave } from "./art.js";
import { clipped, cloud, floorRing, leaf } from "./fx-bits.js";
import { twinkle } from "./sprite.js";
const styles={
 rain:"light-rain heavy-rain thunderstorm", lightning:"lightning-flash",
 fog:"fog morning-mist cloud-shadow", storms:"sandstorm blizzard strong-wind wind-gust",
 clouds:"drifting-clouds", rays:"sun-rays moonlight", dawn:"sunset sunrise",
 stars:"starry-night aurora meteor-shower", dust:"falling-ash volcanic-smoke pollen floating-dust floating-embers", rainbow:"rainbow",
};
// ground weather is seen from above, over the field; the sky pieces are backdrops with a sky behind them
const SKIES=/night|aurora|meteor|sunset|sunrise|rainbow|clouds$/;
const FAIR=ramp(["#7f93b8","#a3b7d3","#c9d8e6","#e8eff0","#fffdf2"]), ASH=ramp(["#2c2836","#4a4353","#6d6472","#968c92","#c4bab4"]);
const MIST=ramp(["#8aa0a8","#a9bcbd","#c5d3cc","#dde6d9","#f4f5e6"]), SNOW=ramp(["#6f8cab","#97b3c8","#c0d6de","#e2eef0","#ffffff"]);
const RAIN=ramp(["#2f4d6b","#4a7391","#73a2b8","#a5cdd6","#dff2ee"]);
function skyColor(id,kind){
  if(/ash|volcanic/.test(id))return ASH;
  if(/embers|sunset/.test(id))return RED;
  if(/sand|pollen|sunrise|sun-rays|dust/.test(id))return GOLD;
  if(id==="blizzard")return SNOW;
  if(kind==="clouds")return FAIR;
  if(id==="cloud-shadow")return VIOLET;
  if(kind==="fog")return MIST;
  if(kind==="stars")return VIOLET;
  if(id==="strong-wind"||id==="wind-gust")return LEAF;
  if(kind==="rain"||kind==="lightning")return RAIN;
  return WATER;
}
const X0=-80,X1=79,Y0=-56,Y1=55;
const frac=x=>x-Math.floor(x), edge=(x,y,m=14)=>Math.min(1,(80-Math.abs(x))/m,(56-Math.abs(y))/m);
/** A cloud bank as lumps on a flat keel: [x, y, r] list. */
const bank=(x,y,s,n,seed)=>Array.from({length:n},(_,i)=>{const u=n>1?i/(n-1)*2-1:0;return[x+u*s*1.5,y-(1-u*u)*s*.42*(0.7+.6*rand(i,seed,3)),s*(.42+.36*(1-u*u)*(.7+.5*rand(i,seed,4)))];});
/** Banded sky, dark at the top, for the pieces that need one behind them. colors run top to bottom. */
function sky(p,colors,a,skew=0){
  const n=colors.length;
  for(let y=Y0;y<=Y1;y++){const u=(y-Y0)/(Y1-Y0)*n,i=Math.min(n-1,Math.floor(u)),f=u-i;
    for(let x=X0;x<=X1;x++){const j=f>.82&&((x+y*2+skew)&3)<(f>.92?2:1)?Math.min(n-1,i+1):i;p.dot(x,y,colors[j],a);}}
}
const painters={
  rain(p,t,C,o,{id,fade,intensity}){
    const storm=id==="thunderstorm",heavy=storm||id==="heavy-rain",n=Math.round(34*intensity),slant=heavy?.42:.24;
    // a splash ring where each drop lands: that is what places rain on the ground when seen from above
    for(let i=0;i<n;i++){
      const u=frac(rand(i,8,o.seed)+t*(heavy?5:4)),gx=X0+6+148*rand(i,3,o.seed),gy=Y0+14+94*rand(i,4,o.seed);
      if(u<.62){const k=u/.62,h=(1-k)*66,len=heavy?9:6,x=gx+h*slant,y=gy-h;
        if(y-len>Y0&&x+len*slant<X1){p.line(x+len*slant,y-len,x+len*slant*.4,y-len*.4,C[2]);p.line(x+len*slant*.4,y-len*.4,x,y,i%3?C[3]:C[4]);}}
      else{const k=(u-.62)/.38;floorRing(p,gx,gy,1+4*k,C,(1-k)*.5+.05,.45);if(k<.4){p.px(gx-2,gy-2-k*4,C[4]);p.px(gx+2,gy-2-k*4,C[4]);}}
    }
    if(storm){
      const f=Math.max(0,1-Math.abs(t-.37)/.03,.7*(1-Math.abs(t-.44)/.03));
      for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++)p.blend(x,y,f>.35?C[4]:C[0],f>.35?(f>.7?.5:.34):.34);
      if(f>.35)strike(p,-18,34,C,3);
    }
  },
  lightning(p,t,C){
    const a=t<.16?seg(t,.1,.16):t<.3?1:t<.38?.2:t<.5?.9:1-seg(t,.5,.8);
    if(a<=0||t>=.85)return;
    for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++)p.blend(x,y,a>.5?C[3]:C[0],a>.8?.34:.17);
    if(a>.15)strike(p,4,40,C,t<.36?1:2,a);
  },
  fog(p,t,C,o,{id}){
    if(id==="cloud-shadow"){
      // the shadows of three clouds sliding over the ground: lumpy outlines, one flat tone and a softer lip
      for(let i=0;i<3;i++){const cx=-125+250*frac(t+i/3+.1),cy=[-24,22,-2][i],list=bank(cx,cy,[21,25,17][i],7,i+o.seed);
        for(let y=Math.max(Y0,cy-36);y<=Math.min(Y1,cy+26);y++)for(let x=Math.max(X0,Math.floor(cx-62));x<=Math.min(X1,cx+62);x++){let d=-9;for(const [a,b,r] of list)d=Math.max(d,r*1.25-Math.hypot(x-a,(y-b)*1.35));if(d>0)p.blend(x,y,C[0],d<2.2?.17:.34);}}
      return;
    }
    // sheets of mist sliding past each other, cut out of drifting noise in three flat levels, breaking to clear ground
    const low=id==="morning-mist";
    for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){
      const s=Math.sin(t*TAU),c=Math.cos(t*TAU);
      const n=.62*noise2(x/34+s*.8+50,y/11+c*.25+50,o.seed)+.38*noise2(x/15-s*.9+20,y/6+20,o.seed+5)+(low?(y+8)/90:.06);
      const e=edge(x,y),v=n-(1-e)*.7;
      if(v>.34)p.blend(x,y,C[4],.67);else if(v>.12)p.blend(x,y,C[3],.5);else if(v>-.08)p.blend(x,y,C[2],.34);
    }
  },
  storms(p,t,C,o,{id,intensity,loop}){
    const sand=id==="sandstorm",snow=id==="blizzard";
    if(sand||snow){
      // walls of driven grit: long streaks of noise in flat veils, then the grains themselves streaming through
      for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const v=.7*tileNoise(x/30-t*12,y/5-x*.012,6,0,o.seed)+.3*tileNoise(x/12-t*18,y/3,18,0,o.seed+3);
        if(v>.34)p.blend(x,y,C[4],.5);else if(v>.06)p.blend(x,y,C[3],.5);else p.blend(x,y,C[3],.34);}
      const n=Math.round(58*intensity);
      for(let i=0;i<n;i++){const u=frac(rand(i,8,o.seed)+t*(2+i%3)),x=X0+158*u,y=Y0+4+96*rand(i,4,o.seed)+(snow?14*u:5*u)+2*Math.sin(u*9+i),L=3+rand(i,2,o.seed)*(sand?9:4);
        if(snow&&i%2){p.px(x,y,C[4]);p.px(x+1,y,C[4]);if(i%4===1){p.px(x,y+1,C[3]);p.px(x+1,y+1,C[4]);}}
        else{p.line(x-L,y-L*.12,x,y,C[sand&&i%3?1+i%3:3]);p.px(x,y,C[4]);}}
      return;
    }
    // wind drawn the way it is felt: long lines that run, dip and curl over at the end, carrying leaves
    const m=id==="wind-gust"?6:8;
    for(let i=0;i<m;i++){
      const u=loop?frac(t*2+i/m):seg(t,i*.05,.6+i*.07);if(u<=0||u>=1)continue;
      const y0=Y0+13+(i*37%88),x0=-72+34*rand(i,3,o.seed),L=74+26*rand(i,5,o.seed),head=Math.min(1,u*1.7),tail=Math.max(0,u*1.7-.7);
      const at=(v)=>{if(v<.76)return[x0+L*v/.76,y0+3*Math.sin(v*7+i)];const a=(v-.76)/.24*4.6-Math.PI/2,r=6.5-3.4*(v-.76)/.24;return[x0+L+Math.cos(a+Math.PI)*-r*.9,y0+3*Math.sin(5.3+i)-(i%2?-1:1)*(r-6.5+6.5+Math.sin(a)*r)];};
      let q=null;for(let v=tail;v<=head;v+=.02){const [x,y]=at(v);if(q){p.line(q[0],q[1],x,y,v-tail<.14?MIST[2]:v<.4?MIST[3]:MIST[4]);}q=[x,y];}
    }
    for(let i=0;i<13;i++){const u=loop?frac(t*(1+i%2)+rand(i,8,o.seed)):seg(t,rand(i,8,o.seed)*.3,.65+rand(i,8,o.seed)*.3);if(u<=0||u>=1)continue;leaf(p,X0+6+148*u,Y0+10+90*rand(i,4,o.seed)+7*Math.sin(u*9+i),i+u*22,i%3?C:GOLD);}
  },
  clouds(p,t,C,o){
    // far ones small and slow, near ones big: flat keels, lit crowns, each a bank of lumps. Whole laps a loop.
    const near=(i,k,y,s)=>{const x=-125+250*frac(t*k+i);cloud(p,bank(x,y,s,s>14?8:6,i*10|0),C,1);};
    for(const [i,y,s] of[[.05,-38,8],[.55,-31,9]])near(i,1,y,s);
    for(const [i,y,s] of[[.2,-12,14],[.7,-4,15]])near(i,1,y,s);
    near(.45,1,31,21);near(.96,1,35,19);
  },
  rays(p,t,C,o,{id}){
    // shafts slanting down through a gap in the leaves: flat bands with one bright edge, pools of light at their feet
    const moon=id==="moonlight",s=moon?-1:1;
    for(let i=0;i<5;i++){
      const x=s*(-52+i*25),w=6+7*rand(i,2,o.seed),gy=[18,42,28,47,12][i],k=wave(t,1,i*.23),a=k>.3?.34:k>-.6?.17:.12,lean=-s*34;
      for(let y=Y0;y<=gy;y++){const v=(y-Y0)/(gy-Y0),cx=x+lean*(v-.5),hw=w*(.55+.75*v);
        for(let q=Math.ceil(cx-hw);q<=cx+hw;q++){const d=Math.abs(q-cx)/hw;p.blend(q,y,d>.8?C[3]:C[4],a*(d>.8?.6:1));}}
      const fx=x+lean*.5,fw=w*1.45;for(let y=-6;y<=6;y++)for(let q=-16;q<=16;q++)if((q/fw)**2+(y/(fw*.36))**2<1)p.blend(fx+q,gy+1+y,C[4],Math.min(.5,a+.17));
      p.glow(fx,gy,fw*1.3,C[3],.16+a*.3);
    }
    for(let i=0;i<18;i++){const u=frac(rand(i,8,o.seed)+t),x=X0+12+136*rand(i,3,o.seed)+5*Math.sin(u*TAU+i),y=36-80*u;if(Math.sin(u*Math.PI)>.4){p.px(x,y,C[4]);if(i%4===0)twinkle(p,Math.round(x),Math.round(y),2.6*Math.sin(u*Math.PI),C[3],C[4]);}}
  },
  dawn(p,t,C,o,{id,fade}){
    const set=id==="sunset",k=set?t:1-t,y=-2+34*ease.inOutSine(k),a=Math.min(1,fade*2.2);
    sky(p,set?DUSK:DAWN,a);
    for(let i=0;i<9;i++){const q=i*TAU/18+Math.PI+t*.3;for(let r=20;r<74;r++){const x=Math.cos(q)*r,yy=y+Math.sin(q)*r;if(yy<31&&Math.abs(x)<79&&yy>Y0)p.dot(x,yy,C[4],a*(.5-r/180));}}
    p.circle(0,y,15,C[3],a);p.circle(0,y,13,C[4],a);p.circle(-1,y-1,9,CREAM[4],a);p.glow(0,y,30,C[3],.4*a);
    const drift=6*t;
    for(const [x,yy,s] of[[-48,-14,8],[38,-22,9],[58,6,7]])if(a>.7)cloud(p,bank(x+drift,yy,s,7,s),set?DUSKC:DAWNC,1);
    // hills in two rows, and the sun's road over the water between them
    for(let x=X0;x<=X1;x++){const h=27+4*Math.sin(x/17+1)+2*Math.sin(x/7);for(let q=Math.round(h);q<=36;q++)p.dot(x,q,HILL[2],a);
      for(let q=37;q<=Y1;q++){const glint=Math.abs(x)<(q-30)*.9&&Math.sin(q*2.4+x*.35+t*26)>.25;p.dot(x,q,glint?C[4]:q<40?HILL[1]:(q%5===0&&Math.sin(x*.21+q)>.5?HILL[2]:HILL[1]),a);}
      const h2=48+3*Math.sin(x/13+3)+Math.abs(x)*-.07;for(let q=Math.round(h2);q<=Y1;q++)p.dot(x,q,HILL[0],a);}
  },
  stars(p,t,C,o,{id}){
    for(let i=0;i<64;i++){
      const x=Math.round((rand(i,3,o.seed)-.5)*156),y=Math.round((rand(i,9,o.seed)-.5)*108),b=wave(t,1+i%2,rand(i,5,o.seed)),c=[CREAM,FAIR,VIOLET,GOLD][i%4];
      if(i%9===0)twinkle(p,x,y,b>.2?4:b>-.5?3:2,c[2],c[4]);else p.px(x,y,b>.1?c[4]:b>-.6?c[3]:c[2]);
    }
    if(id==="starry-night"){
      // a milky way: a slanting band of close, faint stars
      for(let i=0;i<150;i++){const u=rand(i,21,o.seed)*2-1,d=(rand(i,22,o.seed)+rand(i,23,o.seed)-1)*15;p.dot(u*78,-u*30+d-4,C[1+i%3],.5+.5*(i%2));}
if(o.moon){p.shade(38,-41,59,-19,(x,y)=>{const d=Math.hypot(x-48,y+30);if(d>9.4||Math.hypot(x-52.5,y+32.5)<8)return 0;return d>8.4?CREAM[2]:Math.hypot(x-41,y+27)<1.2||Math.hypot(x-46,y+23)<1?CREAM[3]:CREAM[4];});p.glow(46,-29,20,CREAM[3],.28);}
    }
    if(id==="aurora")for(const [k,base,A] of[[0,-18,VIOLET],[1,-2,WATER],[2,12,LEAF]])for(let x=X0;x<=X1;x++){
      // curtains: a bright hem, rays of uneven height rising out of it and thinning upward
      const y=base+9*Math.sin(x/23+t*TAU+k*2)+4*Math.sin(x/9-t*TAU+k),h=15+12*(.5+.5*Math.sin(x*.55+k*3))*(.6+.4*Math.sin(x/14+t*TAU));
      for(let q=0;q<h;q++){const v=q/h;p.blend(x,y-q,v<.12?A[4]:v<.5?A[3]:A[2],(v<.12?.67:v<.4?.5:v<.72?.34:.17)*Math.min(1,edge(x,0)+.3));}
      if(x%6===0)p.glow(x,y-4,8,A[3],.2);
    }
    if(id==="meteor-shower")for(let i=0;i<6;i++){
      const u=frac(t*2+rand(i,8,o.seed)+i/6);if(u>.55)continue;
      const k=u/.55,x=78-26*i*.8-70*k+30*rand(i,2,o.seed),y=-54+22*rand(i,6,o.seed)+58*k,L=26*Math.min(1,k*3)*(1-k*.55);
      p.line(x+L,y-L*.83,x+L*.55,y-L*.46,C[2]);p.line(x+L*.55,y-L*.46,x+L*.2,y-L*.17,GOLD[3]);p.line(x+L*.2,y-L*.17,x,y,CREAM[4]);p.line(x+L*.3,y-L*.25+1,x,y+1,GOLD[4]);
      twinkle(p,Math.round(x),Math.round(y),3,GOLD[3],CREAM[4]);p.glow(x,y,9,GOLD[3],.45);
    }
  },
  dust(p,t,C,o,{id,intensity}){
    if(id==="volcanic-smoke"){
      // a plume boiling up from the vent and leaning away, its belly lit by the fire below
      const list=[];for(let i=0;i<44;i++){const u=frac(t+i/44);list.push([-26+(rand(i,6,o.seed)-.5)*(8+40*u)+58*u*u,50-98*u,(4+8*Math.sqrt(u)*(.6+.6*rand(i,7,o.seed)))*Math.min(1,u*9)*(1-Math.max(0,u-.72)/.28)]);}
      cloud(p,list,C,.9);p.glow(-26,48,26,RED[3],.5);
      for(let i=0;i<14;i++){const u=frac(t*2+rand(i,8,o.seed)),x=-26+(rand(i,3,o.seed)-.5)*50*u+20*u*u;p.px(x,50-74*u,u<.4?GOLD[4]:u<.7?RED[3]:RED[2]);}
      return;
    }
    const n=Math.round(36*intensity),ash=id==="falling-ash",ember=id==="floating-embers",pollen=id==="pollen";
    for(let i=0;i<n;i++){
      const u=frac(rand(i,8,o.seed)+t),d=1+i%3,x=X0+8+144*rand(i,3,o.seed)+(ash?9:6)*Math.sin(u*TAU+i),v=ash?u:ember?1-u:.5+.22*Math.sin(u*TAU)+.0,y=ash||ember?Y0+4+104*v:Y0+8+96*rand(i,4,o.seed)+8*Math.sin(u*TAU+i*2),s=Math.sin(u*Math.PI);
      if(s<.15)continue;
      if(ash){if(d>1){p.px(x,y,C[4]);p.px(x+1,y,C[3]);if(d===3){p.px(x+(Math.sin(u*20+i)>0?0:1),y+1,C[2]);p.px(x-1,y,C[3]);}}else p.px(x,y,C[3]);}
      else if(ember){const c=u<.35?GOLD[4]:u<.7?C[3]:C[2];p.px(x,y,c);if(d===3&&u<.7){p.px(x,y+1,C[2]);p.px(x+1,y,C[3]);}p.glow(x,y,4+d,C[3],.45*s);}
      else if(pollen){if(d===3){p.px(x,y,C[4]);for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]])p.px(x+a,y+b,C[3]);p.px(x+1,y+1,C[2]);}else{p.px(x,y,C[4]);if(d===2)p.px(x+1,y,C[3]);}p.glow(x,y,4,C[4],.22*s);}
      else if(d===3)twinkle(p,Math.round(x),Math.round(y),2.6*s,C[3],CREAM[4]);else p.px(x,y,d===2?CREAM[4]:C[4]);
    }
  },
  rainbow(p,t){
    // seven bands with a lighter inner glow, each end standing in cloud
    const B=[RED[2],RED[3],GOLD[3],LEAF[3],WATER[3],WATER[2],VIOLET[2]],cy=40,k=wave(t);
    for(let y=Y0;y<=cy;y++)for(let x=X0;x<=X1;x++){const r=Math.hypot(x,(y-cy)*1.02),i=Math.floor((66-r)/2.6);if(i>=0&&i<7)p.blend(x,y,B[i],k>0?.84:.67);else if(i>=7&&i<11)p.blend(x,y,CREAM[4],.17);}
    for(const s of[-1,1])cloud(p,bank(s*57+k,cy+4,13,7,s+3),FAIR,1);
    for(let i=0;i<7;i++){const a=Math.PI*(1.12+.76*rand(i,2,3)),u=frac(t+i/7);twinkle(p,Math.round(Math.cos(a)*62),Math.round(cy+Math.sin(a)*62),3.4*Math.sin(u*Math.PI),CREAM[3],CREAM[4]);}
  },
};
const DUSK=ramp(["#3f3558","#6a4568","#9c5670","#d2716c","#f09a70","#ffc987"]), DAWN=ramp(["#5f7fae","#86a3c2","#b3c3c8","#e2d3b8","#f8d79c","#ffe9b0"]);
const DUSKC=ramp(["#59405f","#7e506d","#b0657a","#e58d7e","#ffc79a"]), DAWNC=ramp(["#8d8fae","#b3aebd","#dccdc6","#f6e3cc","#fffaea"]), HILL=ramp(["#2d2a44","#46466a","#5f5f86"]);
/** A bolt from the clouds to (x, ground y): a white core in a colored sheath, two forks, a flash where it hits. */
function strike(p,x,gy,C,seed,a=1){
  const pts=[];for(let i=0;i<=11;i++){const u=i/11;pts.push([x+(1-u)*22+(i%11?(rand(i,seed,71)-.5)*17:0),Y0+(gy-Y0)*u]);}
  const off=(d)=>pts.map(([q,y])=>[q+d,y]);
  p.polyline(off(-1),C[2],a);p.polyline(off(2),C[2],a);p.polyline(off(1),C[4],a);p.polyline(pts,CREAM[4],a);
  for(const [i,s] of[[4,-1],[7,1]]){const [q,y]=pts[i],f=[[q,y],[q+s*8,y+6],[q+s*10,y+13],[q+s*17,y+19]];p.polyline(f,C[4],a);}
  for(let i=0;i<11;i++)p.glowLine(...pts[i],...pts[i+1],7,C[3],.3*a);
  p.ellipse(x,gy,8*a,3*a,C[4]);p.ellipse(x,gy,5*a,1.8*a,CREAM[4]);p.glow(x,gy,22,C[3],.6*a);
  for(let i=0;i<8;i++){const q=Math.PI*(1.1+.8*i/7);p.line(x+Math.cos(q)*8,gy+Math.sin(q)*6,x+Math.cos(q)*14,gy+Math.sin(q)*11,C[4],a);}
}
export function extraWeather(id){
  const kind=Object.keys(styles).find(k=>styles[k].split(" ").includes(id));
  const loop=!["lightning","dawn"].includes(kind)&&id!=="wind-gust";
  const intensity=id.includes("heavy")||id==="thunderstorm"||id==="sandstorm"||id==="blizzard"?1.55:id==="light-rain"?0.56:1;
  return asset({name:id.replaceAll("-"," "),desc:`A seeded, adjustable ${id.replaceAll("-"," ")} weather layer.`,
    tags:["weather",kind],size:[160,112],origin:[80,56],palette:skyColor(id,kind),duration:loop?5:1.65,fps:15,loop,bg:/rainbow|clouds$/.test(id)?"day":SKIES.test(id)?"sky":id==="falling-ash"?"dark":"field",
    options:{intensity,...(id==="starry-night"?{moon:true}:{})}},(p,t,C,o)=>{
    if(t>=1&&!loop)return;
    painters[kind](clipped(p,-80,-56,80,56),t,C,o,{id,loop,fade:loop?1:Math.sin(Math.PI*t),intensity:Math.max(.3,Math.min(3,o.intensity))});
  });
}
