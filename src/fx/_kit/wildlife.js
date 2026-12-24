import { asset, round } from "./art.js";
import { livestock, coat, leg } from "./livestock.js";

const builds = {
  pig:   { body:[10.5,6.4], leg:4, head:[5,4.6],  ear:[2.6,3.3], tail:"curl", face:"snout" },
  goat:  { body:[9.5,5.7],  leg:7, head:[4.1,4.8],ear:[3.6,1.8], tail:"stub", face:"horns" },
  horse: { body:[12,6.6],   leg:9, head:[4.2,7],  ear:[1.6,3.3], tail:"mane", face:"mane", blaze:true },
  cat:   { body:[7.5,4.6],  leg:4, head:[4.4,4.3],ear:[1.75,3], tail:"high", face:"whiskers" },
  dog:   { body:[8.5,5.1],  leg:5, head:[4.8,4.5],ear:[2.2,3.2], tail:"wag", face:"nose" },
  // long ears that stand up, a short stiff mane and a pale muzzle
  donkey:{ body:[10.5,6.2], leg:7, head:[3.9,5.6],ear:[1.4,4.6], tail:"mane", face:"mane", neck:3.2 },
  // slender, long in the leg and neck, branching antlers
  deer:  { body:[9.5,5.2],  leg:9, head:[3.5,4.2],ear:[2.3,2],   tail:"stub", face:"antlers", neck:2.4 },
  // the young: a white calf with black patches, a woolly lamb, a piglet
  calf:  { body:[7.6,4.7],  leg:5, head:[4,4],    ear:[2.4,1.5], tail:"stub", face:"nose", spots:true },
  lamb:  { body:[7.4,5],    leg:4, head:[3.2,3.5],ear:[2.4,1.3], tail:"stub", face:"nose", wool:true },
  piglet:{ body:[7.2,4.6],  leg:3, head:[3.9,3.6],ear:[2,2.5],   tail:"curl", face:"snout" },
  // woodland: a fox with a white-tipped brush, a masked raccoon with a ringed tail, a squirrel under its plume,
  // and a turtle in a plated shell
  fox:     { body:[8.5,4.6], leg:6, head:[3.8,3.6], ear:[2,3.2],  tail:"brush",  face:"fox" },
  raccoon: { body:[8.5,5.4], leg:4, head:[4.2,3.8], ear:[1.8,2],  tail:"ringed", face:"mask" },
  squirrel:{ body:[5.5,4],   leg:3, head:[3.2,3],   ear:[1.3,2.4],tail:"plume",  face:"squirrel" },
  turtle:  { body:[8,4.6],   leg:2, head:[2.6,2.4], ear:[0,0],    tail:"stub",   face:"turtle", shell:true, noEars:true, neck:1.8 },
};
function drawTail(g,x,y,R,C,M,kind) {
  if (kind==="brush") { // a fox's brush: full, drooping, tipped white
    const ex=x-8,ey=y+1+R.tail*.5;
    g.tube([[x,y],[x-4,y+1],[ex,ey]],u=>1.4+Math.sin(u*Math.PI)*1.5,C[2]);
    g.line(x-1,y-1,x-6,y,C[3]);
    g.ellipse(ex,ey,1.8,1.5,M[4]);
    return;
  }
  if (kind==="ringed") { // a raccoon's tail, banded dark
    const P=[[x,y],[x-3,y+1],[x-7,y-1+R.tail*.5]];
    g.tube(P,1.8,C[3]);
    for(const u of [.35,.65,.97]){const px=x+(P[2][0]-x)*u,py=y+(P[2][1]-y)*u+Math.sin(u*Math.PI);g.ellipse(px,py,.55,1.9,M[1]);}
    return;
  }
  if (kind==="plume") { // a squirrel's plume, curling up over its back
    const P=[[x,y],[x-3,y-2],[x-4,y-7],[x-2,y-11+R.tail*.3],[x+1,y-12+R.tail*.3]];
    g.tube(P,u=>1.6+u*1.6,C[2]);
    g.tube(P.slice(1,4),1,C[3]);
    g.set(P[4][0],P[4][1]-1,C[4]);
    return;
  }
  if (kind==="curl") {
    g.line(x,y,x-3,y-2+R.tail/2,M[2]);g.ellipse(x-3,y-2+R.tail/2,1.6,1.25,M[3]);g.set(x-3,y-2+R.tail/2,C[1]);
  } else if (kind==="mane") {
    g.tube([[x,y],[x-2,y+3],[x-3+R.tail,y+9]],u=>1.6-u*.7,M[1]);
    g.line(x-1,y,x-3+R.tail,y+7,M[3]);
  } else {
    const h=kind==="high"?8:kind==="wag"?4:2;
    g.tube([[x,y],[x-2,y-h*.45],[x-4,y-h+R.tail*.5]],u=>1.22-u*.42,kind==="wag"?M[2]:C[2]);
    g.set(x-4,y-h+R.tail*.5,M[3]);
  }
}
function drawHead(g, x,y,s,R,C,M,b,back=false) {
  const [rx,ry]=b.head,[ew,eh]=b.ear;
  const ears=s?[[-rx*.65,-ry*.72],[rx*.25,-ry*.73]]:[[-rx*.8,-ry*.7],[rx*.8,-ry*.7]];
  if(!b.noEars)for(const [dx,dy] of ears){
    if(b.face==="nose") {
      g.ellipse(x+dx,y+dy+2,ew,eh+1,M[1]);g.ellipse(x+dx-.4,y+dy+1,ew*.62,eh*.68,M[3]);
    } else {
      g.poly([[x+dx-ew,y+dy+eh],[x+dx-ew*.4,y+dy-eh],[x+dx+ew*.8,y+dy+eh*.55]],C[1]);
      g.line(x+dx-.6,y+dy-eh*.52,x+dx+ew*.25,y+dy+eh*.55,M[3]);
    }
  }
  const long=!s&&!back&&(b.face==="mane"||b.face==="horns");
  if(long){
    // facing us a horse, donkey or goat shows a long face: a broad brow tapering to a soft muzzle,
    // ringed dark so it reads against the chest behind it
    const by=y-ry*.32,my=y+ry*.42;
    g.ellipse(x,by,rx+.8,ry*.6+.8,C[0]);g.ellipse(x,my,rx*.7+.8,ry*.58+.8,C[0]);
    coat(g,x,by,rx,ry*.6,C);coat(g,x,my,rx*.7,ry*.58,C);
    if(b.blaze)g.poly([[x-1,y-ry*.75],[x+1,y-ry*.75],[x+.6,y+ry*.45],[x-.6,y+ry*.45]],M[4]);
    g.ellipse(x,y+ry*.74,rx*.62,ry*.28,b.face==="horns"?C[3]:M[2]);
    for(const d of [-1,1])g.set(x+d*1.2,y+ry*.76,M[0]);
    g.line(x-1,y+ry*.95,x+1,y+ry*.95,M[1]);
  } else coat(g,x,y,rx,ry,C,Number(back));
  if(b.face==="horns"){
    for(const d of [-1,1]){
      if(long)g.tube([[x+d*1.5,y-ry*.8],[x+d*2.5,y-ry*1.25],[x+d*4.2,y-ry*1.3]],u=>1-u*.4,M[3]);
      else g.tube([[x+d*2,y-4],[x+d*3,y-7],[x+d*2,y-9]],0.8,M[3]);
      if(!back&&!long)g.line(x+d*2,y-6,x+d*3,y-7,M[4]);
    }
    if(!back)g.poly([[x-2,y+ry-1],[x+2,y+ry-1],[x+1,y+ry+3]],C[1]);
  }
  if(b.face==="antlers")for(const d of s?[-1,1]:[-1,1]){
    const bx=x+d*(s?1:2.2)-(s?1:0),by=y-ry+0.5;
    g.tube([[bx,by],[bx+d*1.5,by-4],[bx+d*3.5,by-8]],0.7,M[3]);
    g.line(bx+d*1.2,by-3,bx-d*0.5,by-6,M[3]);g.line(bx+d*2.6,by-6,bx+d*4.5,by-6.5,M[3]);
    g.set(bx+d*3.5,by-8,M[4]);
  }
  if(b.face==="mane"&&long&&b.blaze){ // a forelock spilling between the ears
    g.tube([[x-1,y-ry*.98],[x+.5,y-ry*.7],[x-.5,y-ry*.42]],u=>1.5-u*.8,M[1]);
    g.line(x-1,y-ry*.9,x,y-ry*.55,M[3]);
  } else if(b.face==="mane"&&!long){
    g.tube([[x-2,y-ry],[x-3,y-ry*.6],[x-2,y-1]],1.2,M[1]);
    g.line(x-2,y-ry+1,x-3,y-ry*.6,M[3]);
  }
  if(back)return;
  if(long){
    for(const d of [-1,1]){
      const ex=x+d*rx*.72,ey=y-ry*.34;
      g.line(ex,ey,ex,ey+Number(!R.blink),M[0]);
      if(!R.blink)g.set(ex-d*.6,ey,C[4]);
    }
    return;
  }
  if(b.face==="fox")g.ellipse(x+(s?rx*.35:0),y+ry*.4,rx*(s?.7:.8),ry*.45,M[4]); // white cheeks
  if(b.face==="mask")g.ellipse(x+(s?rx*.35:0),y-ry*.12,rx*(s?.7:.95),ry*.32,M[1]); // the bandit mask
  const mx=x+(s?rx*.61:0),my=y+ry*.55;
  const muzzle=b.face==="snout"?[4,2.6]:b.face==="mane"?[3,2.9]:[2.7,1.85];
  g.ellipse(mx,my,...muzzle,b.face==="snout"?M[3]:M[2]);
  if(b.face==="snout")for(const dx of [-1,1])g.set(mx+dx,my-.55,M[0]);
  else g.set(mx+(s?1:0),my-.35,M[0]);
  if(b.face==="whiskers"){
    g.line(mx-2,my,mx-5,my-.6,M[4]);g.line(mx+2,my,mx+5,my-.6,M[4]);
  }
  for(const d of s?[1]:[-1,1]){
    const ex=x+d*rx*.54,ey=y-ry*.22;
    g.line(ex,ey,ex+(R.blink?1:0),ey+Number(!R.blink),M[0]);
    if(!R.blink)g.set(ex,ey,C[4]);
  }
}
/** A horse's neck, head and mane: a long neck sloping up out of the shoulder, a long face, pointed ears. */
function horseHead(g,f,y,R,C,M){
  const G=R.graze,mix=(a,b)=>a+(b-a)*G,by=y;
  if(f==="up"){
    g.tube([[0,by-4],[0,by-11],[0,by-15]],u=>4.6-u*1.4,C[2]);
    for(const d of [-1,1]){g.poly([[d*3.6,by-16],[d*3,by-21],[d*.8,by-17]],C[3]);}
    g.tube([[0,by-17],[0,by-10],[0,by-4]],u=>1.7-u*.4,M[1]);g.line(-1,by-16,-1,by-7,M[2]);return;
  }
  if(f==="down"){
    const hy=by-8+G*6;
    g.tube([[0,by+2],[0,by-4],[0,hy]],u=>5-u*1.2,C[1]);
    for(const d of [-1,1]){g.poly([[d*4,hy-3],[d*3.4,hy-9],[d*1,hy-5]],C[2]);g.line(d*3,hy-7,d*2.4,hy-5,M[3]);}
    g.tube([[0,hy-3],[0,hy+2],[0,hy+9]],u=>4.3-u*1.5,C[0]);
    g.tube([[0,hy-3],[0,hy+2],[0,hy+9]],u=>3.6-u*1.3,(C[2]));
    g.tube([[-1.6,hy-3],[-1.4,hy+3],[-.8,hy+7]],.7,C[3]);
    g.poly([[-1,hy-2],[1.2,hy-2],[.7,hy+6],[-.5,hy+6]],M[4]);
    g.ellipse(0,hy+9.6,2.9,2,M[2]);for(const d of [-1,1])g.set(d*1.6,hy+9.4,M[0]);
    for(const d of [-1,1]){g.line(d*3,hy,d*3,hy+(R.blink?0:1),M[0]);}
    g.tube([[0,hy-6],[-.6,hy-3],[.6,hy]],u=>1.7-u*1.1,M[1]);g.set(-1,hy-5,M[2]);return;
  }
  // nape N and muzzle Z: up and forward at rest, both down at the grass when it grazes
  const N=[mix(12.5,15),mix(by-13,by+1)],Z=[mix(20.5,18.5),mix(by-7,-3)],mid=[mix(9.5,12),mix(by-7,by-2)];
  g.tube([[5.5,by-1],mid,N],u=>5.6-u*2.5,C[2]);g.tube([[8,by+1],[mid[0]+2,mid[1]+1.5],[N[0]+1,N[1]+3]],1,C[1]);
  g.poly([[N[0]-2.6,N[1]-1],[N[0]-1.4,N[1]-6.4],[N[0]+1.4,N[1]-1.4]],C[1]);
  g.tube([N,[(N[0]+Z[0])/2,(N[1]+Z[1])/2],Z],u=>3.5-u*1.5,C[2]);
  g.poly([[N[0]-.6,N[1]-1.6],[N[0]+1,N[1]-6],[N[0]+2.8,N[1]-1.4]],C[3]);
  g.line(N[0]+1.6,N[1]-2,Z[0]-.4,Z[1]-1.6,C[3]);
  g.ellipse(Z[0]+.2,Z[1]+.4,2.2,1.9,M[2]);g.set(Z[0]+1.4,Z[1]-.4,M[0]);g.line(Z[0],Z[1]+1.6,Z[0]+1.6,Z[1]+1.4,M[1]);
  g.line(N[0]+2.6,N[1]+.6,N[0]+2.6,N[1]+(R.blink?.6:1.6),M[0]);
  // the mane falls along the crest in locks
  for(let i=0;i<=6;i++){const u=i/6,x=N[0]-2.2+(2.4-N[0]+2.2)*u*.95,q=N[1]-2+(by-6-N[1]+2)*u-1.6*Math.sin(u*Math.PI);g.tube([[x,q],[x-1.2,q+2.4],[x-1.6+(i%2),q+4.6]],v=>1.6-v*.9,M[i%3===1?2:1]);}
  g.line(N[0]-1,N[1]-3,N[0]+1.6,N[1]-1,M[1]);
}
export function quadruped(id,name,desc,palette,marking) {
  const b=builds[id], [bodyWidth,bodyHeight]=b.body;
  return livestock({name,desc,tags:[id,"animal"],size:[48,48],origin:[24,38],palette,marking,
    shadow:[bodyWidth*.83,bodyWidth+4,2.7],drawAnimal(g,f,R,C,M){
      const side=f!=="up"&&f!=="down",back=f==="up",x=side?-2:0;
      const y=-bodyHeight-b.leg+R.bob, width=side?bodyWidth:bodyWidth*.77, dx=width*.54;
      const front=!side&&!back,horse=id==="horse";
      // facing us the head rides high on the chest, its ears breaking the outline, so the face reads over the body
      const headX=side?width*.74:0,headY=y+(back?-bodyHeight-3:side?-bodyHeight+1:b.shell?bodyHeight*.55:-bodyHeight*.45-(b.face==="mane"||b.face==="horns"?b.head[1]*.5:0))+Math.round(R.graze*(side?5:3));
      for(const d of [-1,1])leg(g,x+d*dx,y+2,x+d*(dx+R.stride),-3-d*R.heel,1.2,C,M,true);
      if(side&&horse)g.tube([[x-width+2,y-4],[x-width-2,y-2],[x-width-3+R.tail*.5,y+6],[x-width-2+R.tail,y+12]],u=>1.4+Math.sin(u*Math.PI)*1.3,M[1]),g.line(x-width-2,y-1,x-width-3+R.tail*.5,y+8,M[2]);
      else if(side)drawTail(g,x-width+1,y-2,R,C,M,b.tail);
      if(horse&&front)g.tube([[width-1,y+1],[width+1,y+6],[width+R.tail*.4,y+11]],1.3,M[1]);
      if(front&&b.tail==="plume")drawTail(g,x+3,y+1,R,C,M,b.tail); // the plume shows up behind
      if(back&&!horse)drawHead(g,headX,headY,side,R,C,M,b,true);
      if(b.neck&&side)g.tube([[4,y],[6,y-5],[headX,headY]],b.neck,C[2]);
      if(b.shell){ // a domed shell with plates and a pale rim
        const sh=side?bodyHeight+1:bodyHeight+2;
        g.ellipse(x,y+sh*.55,width+.8,sh*.35,M[3]);
        coat(g,x,y-1,width,sh,M);
        for(const d of [-1,0,1])g.line(x+d*width*.45,y-sh*.75,x+d*width*.5,y+sh*.5,M[1]);
        g.line(x-width*.8,y-1,x+width*.8,y-1,M[1]);
        g.set(x-width*.3,y-sh*.55,M[4]);
      } else coat(g,x,y,width,side?bodyHeight:bodyHeight+2,C,Number(front));
      if(id==="cat")for(const off of [-5,-2,1])g.line(x+off,y-3,x+off+2,y,M[2]);
      if(id==="dog")g.ellipse(x-4,y-1,width*.32,bodyHeight*.48,M[2]);
      if(id==="goat")g.line(x-4,y-3,x+2,y-4,C[4]);
      if(b.spots){g.ellipse(x-3,y-1.5,2.8,2.1,M[1]);g.ellipse(x+3.5,y+1,2,1.6,M[1]);if(!side)g.ellipse(x+2,y-2.5,1.6,1.2,M[1]);}
      if(b.wool)for(const [dx,dy] of [[-5,-1],[-2.5,-3],[0.5,-3.5],[3.5,-3],[5.5,-1],[-3,1.5],[1,1],[4,1.5]]){
        g.ellipse(x+dx*width/7.4,y+dy,2.1,1.8,C[dy<-2?4:3]);g.set(x+dx*width/7.4-0.5,y+dy-0.8,C[4]);g.set(x+dx*width/7.4+1,y+dy+1,C[2]);
      }
      for(const d of [-1,1])leg(g,x+d*dx,y+bodyHeight*.65,x+d*(dx-R.stride),-Math.max(0,d*R.heel),1.4,C,M);
      if(horse){horseHead(g,f,y,R,C,M);if(back)g.tube([[0,y-3],[0,y+4],[R.tail*.6,y+12]],u=>1.6+Math.sin(u*Math.PI)*1.2,M[1]),g.line(-1,y-2,-1,y+7,M[2]);}
      else if(back)drawTail(g,0,y+1,R,C,M,b.tail);
      else drawHead(g,headX,headY,side,R,C,M,b);
    }});
}

export function smallAnimal(name,desc,id,palette,draw,options={}){
  return asset({name,desc,tags:["animal","wildlife",id],size:[48,48],origin:[24,37],palette,duration:2.4,options},
    (p,ph,C,o)=>draw(p,ph,C,o));
}
