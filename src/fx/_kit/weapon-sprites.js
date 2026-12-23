import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, plate, round } from "./art.js";

const groups = {
  sword:"wooden-sword stone-sword copper-sword iron-sword steel-sword golden-sword crystal-sword obsidian-sword dagger greatsword",
  pole:"spear battle-axe", bow:"wooden-bow longbow crossbow magic-bow",
  shield:"wooden-shield iron-shield golden-shield crystal-shield",
  staff:"magic-staff fire-staff ice-staff lightning-staff poison-staff magic-wand",
  thrown:"boomerang", arrow:"arrow fire-arrow ice-arrow explosive-arrow",
};
const nature={wooden:WOOD,stone:["#373943","#575963","#72797a","#a4a79b","#d0cdb7"],
  copper:["#503540","#835243","#b47752","#de9962","#ffd391"],iron:["#322f3b","#55505a","#78717b","#99919a","#dbcec3"],steel:STEEL,
  golden:GOLD,crystal:WATER,obsidian:["#120e18","#241a30","#3c2c4e","#5e4678","#c49cf0"],magic:VIOLET,fire:RED,ice:WATER,lightning:GOLD,poison:LEAF,explosive:RED};
const details={
  sword:"An outlined blade with a beveled edge and wrapped grip.",
  pole:"A two-handed pole weapon with an outlined steel head.",
  bow:"A curved game bow with a taut string and grip.",
  shield:"A beveled shield with a colored crest and riveted rim.",
  staff:"A fantasy casting implement with a faceted focus.",
  thrown:"A curved wooden boomerang with capped tips.",
  arrow:"A fletched game arrow with a colored tip.",
};
function shaft(p,x,y,ex,ey,C=WOOD){p.beam(x,y,ex,ey,3,C[0]);p.line(x,y,ex,ey,C[2]);p.line(x-1,y,ex-1,ey,C[3]);}
// a sword lies on the diagonal, point up and right: along runs pommel to point, across is square to it
const S2=Math.SQRT1_2;
function sword(p,id,C){
  const mat=id.split("-")[0], big=id==="greatsword", dagger=id==="dagger";
  const L=dagger?18:big?36:31, w=big?3.4:dagger?2:mat==="stone"?3:2.5, g=big?7:dagger?4:mat==="golden"?6:5;
  const ox=big?-8:-6, oy=big?-6:-8;
  const at=(a,b)=>[ox+(a+b)*S2,oy+(b-a)*S2];
  const poly=(pts,c)=>p.poly(pts.map(([a,b])=>at(a,b)),c), line=(a0,b0,a1,b1,c)=>p.line(...at(a0,b0),...at(a1,b1),c);
  // the blade: a dark rim, a lit face on one side of the ridge and a shaded one on the other, the edge catching light
  const tip=mat==="wooden"?[[L-1,-w],[L,-w*0.4],[L,w*0.4],[L-1,w]]:[[L-w*1.6,-w],[L+0.5,0],[L-w*1.6,w]];
  const edge=(k)=>{const pts=[[1,-w-k]];
    if(mat==="stone")for(let a=4;a<L-3;a+=4)pts.push([a,-w-k+(a%8?0.8:0)]);
    pts.push(...tip.filter(([,b])=>b<=0).map(([a,b])=>[a+k*(b?0:1),b-k*(b?1:0)]),...tip.filter(([,b])=>b>0).map(([a,b])=>[a,b+k]));
    if(mat==="obsidian")for(let a=L-5;a>2;a-=3)pts.push([a+1.2,w+k+1.2],[a,w+k]);
    else if(mat==="stone")for(let a=L-4;a>3;a-=4)pts.push([a,w+k-(a%8?0:0.8)]);
    pts.push([1,w+k]);return pts;};
  poly(edge(1),C[0]);poly(edge(0),C[2]);
  poly([[1,-w],[L-w*1.6,-w],[L,0],[1,0]],C[3]);
  line(1.5,-w+0.4,L-w*1.6,-w+0.4,C[4]);
  if(mat==="wooden")for(let a=4;a<L-2;a+=5)line(a,-0.5,a+2,0.5,C[1]);
  else if(mat==="crystal"){for(let a=4;a<L-2;a+=4)line(a,-w,a+2,w,C[4]);p.glow(...at(L*0.55,0),7,C[3],0.25);}
  else if(mat==="obsidian"){line(2,0,L-3,0,VIOLET[4]);p.glow(...at(L*0.5,0),6,VIOLET[3],0.22);}
  else if(mat!=="stone"&&!dagger)line(2,0.3,L*0.65,0.3,C[1]);                           // the fuller
  // the crossguard square to the blade, a wrapped grip, a pommel
  const G=mat==="golden"||big||mat==="crystal"?GOLD:mat==="wooden"||mat==="stone"?WOOD:mat==="obsidian"?VIOLET:STEEL;
  // the guard: outlined, its arms swept a little toward the point at the tips, a stone set where it meets the blade
  const tipUp=mat==="golden"||mat==="obsidian"||big?1.6:0.8;
  poly([[-1.6,-g-0.8],[1.2+tipUp,-g-1.2],[2.2,-g+1],[2.2,g-1],[1.2+tipUp,g+1.2],[-1.6,g+0.8]],G[0]);
  poly([[-0.8,-g],[0.8+tipUp,-g-0.3],[1.4,-g+1.2],[1.4,g-1.2],[0.8+tipUp,g+0.3],[-0.8,g]],G[2]);
  line(0,-g+0.2,0,-1.2,G[4]);line(0,1.2,0,g-0.4,G[3]);
  const gem=mat==="golden"||big?RED:mat==="crystal"?WATER:mat==="obsidian"?VIOLET:null;
  if(gem){round(p,...at(0.4,0),1.4,1.4,gem);p.px(...at(0.2,-0.5),gem[4]);}else p.px(...at(0.4,0),G[4]);
  // the grip: a dark core wrapped with leather bands, the wraps catching light on the lit side
  const gl=big?10:dagger?6:8, wrap=mat==="golden"||mat==="crystal"?RED:mat==="obsidian"?VIOLET:WOOD;
  poly([[-gl,-1.9],[-1.2,-1.9],[-1.2,1.9],[-gl,1.9]],WOOD[0]);
  poly([[-gl+0.6,-1.1],[-1.6,-1.1],[-1.6,1.1],[-gl+0.6,1.1]],wrap[1]);
  for(let a=-gl+1.2;a<-1.6;a+=1.8){line(a,-1.1,a+0.9,1.1,wrap[3]);p.px(...at(a+0.1,-0.8),wrap[4]);}
  // the pommel: a round cap with a rim light
  const [px,py]=at(-gl-1.6,0);round(p,px,py,2.3,2.3,G);p.px(px-1,py-1,G[4]);
  if(mat==="golden"||big)p.px(px,py,RED[3]);
}
// a staff: a long shaft, and a head that says its element
// draws through p, grown k times about (ax, ay): a staff head gets room for its detail at 1 px lines
function around(p,ax,ay,k){
  const X=(x)=>ax+(x-ax)*k,Y=(y)=>ay+(y-ay)*k,P=(pts)=>pts.map(([x,y])=>[X(x),Y(y)]);
  return {px:(x,y,c)=>p.px(X(x),Y(y),c),beam:(x0,y0,x1,y1,w,c)=>p.beam(X(x0),Y(y0),X(x1),Y(y1),w*k,c),line:(x0,y0,x1,y1,c,a)=>p.line(X(x0),Y(y0),X(x1),Y(y1),c,a),
    poly:(pts,c,a)=>p.poly(P(pts),c,a),polyline:(pts,c,a)=>p.polyline(P(pts),c,a),
    ellipse:(x,y,rx,ry,c,a)=>p.ellipse(X(x),Y(y),rx*k,ry*k,c,a),glow:(x,y,r,c,a)=>p.glow(X(x),Y(y),r*k,c,a),
    arc:(x,y,r,w,a0,a1,c,a)=>p.arc(X(x),Y(y),r*k,Math.max(1,w*k),a0,a1,c,a)};
}
function staff(q,id,C){
  const wand=id==="magic-wand", hx=wand?5:6, hy=wand?-23:-19;
  const sx=wand?-8:-13, sy=wand?0:6;
  q.beam(sx,sy,hx,hy+(wand?2:4),4,WOOD[0]);shaft(q,sx,sy,hx,hy+(wand?2:4),wand?VIOLET:WOOD);
  if(!wand){q.beam(sx+4,sy-4.5,sx+6,sy-6.8,4.4,RED[1]);q.line(sx+3.6,sy-5,sx+5.6,sy-7.2,RED[3]);q.px(sx-0.5,sy+0.5,STEEL[3]);}
  const p=around(q,hx,hy+3,wand?1.5:1.75);
  const orb=(x,y,r,c)=>{round(p,x,y,r,r,c);p.glow(x,y,r+4,c[3],0.3);};
  if(wand){
    p.line(hx-2,hy+5,hx,hy+3,GOLD[3]);
    p.poly([[hx+1,hy-4],[hx+2,hy-1],[hx+5,hy],[hx+2,hy+1],[hx+1,hy+4],[hx,hy+1],[hx-3,hy],[hx,hy-1]],GOLD[3]);
    p.px(hx+1,hy,GOLD[4]);p.glow(hx+1,hy,6,GOLD[4],0.3);
    for(const [dx,dy] of [[5,-4],[-3,-4]])p.px(hx+dx,hy+dy,CREAM[4]);
  }else if(id==="fire-staff"){
    // three claws of iron curling up round a coal, a tongue of flame above
    for(const k of[-1,0,1])p.polyline([[hx,hy+4],[hx+k*4,hy+1],[hx+k*4.5,hy-3],[hx+k*3,hy-5]],STEEL[k?1:2]);
    orb(hx,hy-1,2.8,RED);
    p.poly([[hx-2,hy-4],[hx,hy-10],[hx+0.5,hy-6],[hx+2.5,hy-8],[hx+2,hy-3]],GOLD[3]);p.line(hx,hy-8,hx,hy-4,GOLD[4]);
  }else if(id==="ice-staff"){
    // a cluster of ice spears breaking out of the shaft head
    for(const [dx,len,w] of [[-3.5,7,1.6],[3.5,7,1.6],[0,11,2.2]]){
      const bx=hx+dx*0.4,by=hy+3,tx=hx+dx,ty=hy+3-len;
      p.poly([[bx-w,by],[tx-w*0.6,ty+2],[tx,ty],[tx+w*0.6,ty+2],[bx+w,by]],C[2]);
      p.line(bx-w*0.4,by-1,tx-w*0.3,ty+1.5,C[4]);p.polyline([[bx-w,by],[tx-w*0.6,ty+2],[tx,ty],[tx+w*0.6,ty+2],[bx+w,by]],C[0]);
    }
    p.glow(hx,hy-3,9,C[4],0.25);
  }else if(id==="lightning-staff"){
    // a fork of two copper tines with a bolt crackling between them, a storm-gold stone at the throat
    for(const k of[-1,1]){const T=[[hx,hy+3],[hx+k*3.5,hy],[hx+k*3.5,hy-7],[hx+k*2.5,hy-8]];
      for(let i=1;i<T.length;i++)p.beam(...T[i-1],...T[i],1.4,GOLD[0]);for(let i=1;i<T.length;i++)p.beam(...T[i-1],...T[i],0.7,GOLD[2]);}
    orb(hx,hy+1.5,2.2,C);
    p.polyline([[hx-2.5,hy-7],[hx+1,hy-5],[hx-1,hy-3.5],[hx+2.5,hy-2]],CREAM[4]);p.glow(hx,hy-5,7,GOLD[4],0.35);
  }else if(id==="poison-staff"){
    // a gnarled crook that curls over a sickly drop, a drip falling from it
    {const T=[[hx,hy+4],[hx+1,hy-1],[hx-1,hy-6],[hx-5,hy-7],[hx-7,hy-4],[hx-6,hy-1]];for(let i=1;i<T.length;i++)p.beam(...T[i-1],...T[i],1.7,WOOD[0]);for(let i=1;i<T.length;i++)p.beam(...T[i-1],...T[i],0.9,WOOD[2]);}
    p.polyline([[hx+0.5,hy+3],[hx+0.5,hy-1],[hx-1.5,hy-5],[hx-5,hy-6]],WOOD[3]);
    for(const [lx,ly] of [[hx+1,hy-2],[hx-4,hy-7.5]])p.ellipse(lx,ly,1.4,0.8,LEAF[3]);
    orb(hx-4,hy-2,2.4,C);p.px(hx-4,hy+2,C[3]);p.px(hx-4,hy+4,C[2]);
  }else{
    // a crescent cradling an orb, the moon a pale gold
    p.arc(hx,hy-2,5,2,Math.PI*0.25,Math.PI*1.25,GOLD[2]);p.arc(hx,hy-2,5,0.8,Math.PI*0.3,Math.PI*0.9,GOLD[4]);
    orb(hx+0.5,hy-3,2.8,C);
    for(const [dx,dy] of [[6,-8],[-5,-9]])p.px(hx+dx,hy+dy,C[4]);
  }
}
export function weaponSprite(id){
  const kind=Object.keys(groups).find(k=>groups[k].split(" ").includes(id));
  const palette=nature[id.split("-")[0]]??STEEL;
  return asset({name:id.replaceAll("-"," "),desc:details[kind],size:[48,48],origin:[24,38],palette,
    tags:["weapon",kind],bg:"dark",duration:1,fps:1},(p,_phase,C)=>{
    if(kind==="sword")sword(p,id,C);else if(kind==="pole"){
      shaft(p,-11,1,8,-28);
      if(id==="spear"){
        const at=(a,b)=>[6+(a+b)*S2,-25+(b-a)*S2],poly=(pts,c)=>p.poly(pts.map(([a,b])=>at(a,b)),c);
        poly([[-1,-2.4],[3,-4],[9,-2.6],[15,0],[9,2.6],[3,4],[-1,2.4]],C[0]);
        poly([[0,-1.6],[3,-3],[9,-1.8],[13.5,0],[0,0]],C[3]);poly([[0,0],[13.5,0],[9,1.8],[3,3],[0,1.6]],C[2]);
        p.line(...at(1,-0.4),...at(12,-0.4),C[4]);
        for(const a of[-2.5,-4])p.beam(...at(a,-2.2),...at(a,2.2),1.6,RED[2]);p.px(...at(-2.5,-1),RED[4]);
        p.line(...at(-3,2),...at(-9,5),RED[3]);p.line(...at(-3,2),...at(-8,6.5),RED[2]);
      }else{
        // a double bit: two crescent blades either side of the haft, the edges ground bright, a spike on top
        const u=[0.55,-0.84],v=[0.84,0.55],c=[6,-25],at=(a,b)=>[c[0]+u[0]*a+v[0]*b,c[1]+u[1]*a+v[1]*b];
        for(const k of[-1,1]){
          const bit=[at(-2,k*1.5),at(-6.5,k*6),at(-4,k*8.5),at(0,k*9.2),at(4,k*8.5),at(6.5,k*6),at(2,k*1.5)];
          p.poly(bit,C[0]);p.poly([at(-1.5,k*2),at(-5.2,k*5.8),at(-3,k*7.6),at(0,k*8.2),at(3,k*7.6),at(5.2,k*5.8),at(1.5,k*2)],C[k<0?3:2]);
          p.polyline([at(-4,k*7.8),at(0,k*8.5),at(4,k*7.8)],C[4]);
        }
        p.poly([at(-2,-1.5),at(2,-1.5),at(2,1.5),at(-2,1.5)],WOOD[1]);p.poly([at(3,-1),at(7,0),at(3,1)],C[3]);
      }
    }else if(kind==="bow"){
      // laid on the diagonal like an inventory icon: limbs bending back from a wrapped grip, recurved tips,
      // the string straight between the nocks
      const at=(s,o)=>[S2*s*R0-S2*o,-16-S2*s*R0-S2*o];
      const long=id==="longbow", R0=long?18:15, B=long?6:6, cross=id==="crossbow";if(long)C=WOOD;
      const off=s=>B*(1-s*s)-(long?0:2.6*Math.max(0,Math.abs(s)-0.72)/0.28);
      if(cross){
        // a crossbow: a stock along the diagonal, the prod square across its nose, a bolt laid in the groove
        p.beam(-13,-3,7,-23,5,WOOD[0]);p.beam(-13,-3,7,-23,3.4,WOOD[2]);p.line(-13,-4,6,-23,WOOD[4]);
        p.beam(-13,-3,-9,-7,5.4,WOOD[1]);
        p.line(-4,-9,-6,-5,STEEL[1]);p.line(-3,-10,-5,-6,STEEL[3]);
        const c=[5,-21],nx=S2,ny=S2,pts=[];
        for(let i=0;i<=8;i++){const s=i/4-1;pts.push([c[0]+nx*s*12+S2*(1-s*s)*3,c[1]+ny*s*12-S2*(1-s*s)*3]);}
        for(let i=1;i<pts.length;i++){p.beam(...pts[i-1],...pts[i],3.4,C[0]);}
        for(let i=1;i<pts.length;i++){p.beam(...pts[i-1],...pts[i],2,C[2]);}
        p.line(...pts[0],-2,-14,CREAM[3]);p.line(...pts[8],-2,-14,CREAM[3]);
        p.line(-3,-13,12,-28,STEEL[3]);p.poly([[11,-29],[14,-30],[13,-27]],STEEL[4]);p.px(-3,-13,RED[3]);
        return;
      }
      const pts=[];for(let i=0;i<=12;i++){const s=i/6-1;pts.push(at(s,off(s)));}
      p.line(...at(-1,off(-1)),...at(1,off(1)),CREAM[2]);
      for(let i=1;i<pts.length;i++){const s=(i-6)/6;p.beam(...pts[i-1],...pts[i],4.4-Math.abs(s)*1.8,C[0]);}
      for(let i=1;i<pts.length;i++){const s=(i-6)/6;p.beam(...pts[i-1],...pts[i],2.8-Math.abs(s)*1.2,C[2]);}
      for(let i=1;i<pts.length;i++)if(Math.abs(i-6)>1)p.line(pts[i-1][0]-0.7,pts[i-1][1]-0.7,pts[i][0]-0.7,pts[i][1]-0.7,C[4]);
      const g=at(0,off(0));p.beam(g[0]-2,g[1]+2,g[0]+2,g[1]-2,4,WOOD[0]);p.beam(g[0]-1.6,g[1]+1.6,g[0]+1.6,g[1]-1.6,2.6,id==="magic-bow"?VIOLET[1]:RED[1]);
      for(const k of[-1,0,1])p.px(g[0]+k,g[1]-k,CREAM[3]);
      for(const s of[-1,1])p.px(...at(s,off(s)),C[4]);
      if(id==="magic-bow"){p.circle(g[0]-1.5,g[1]-1.5,1.6,C[4]);p.glow(g[0],g[1],6,C[3],0.35);for(const s of[-1,1])p.glow(...at(s,off(s)),4,C[4],0.3);}
    }else if(kind==="shield"){
      plate(p,[[-13,-24],[0,-30],[13,-24],[12,-12],[7,-6],[0,-1],[-7,-6],[-12,-12]],C);
      p.polyline([[-12,-23],[0,-29],[11,-24]],C[4]);
      plate(p,[[-10,-22],[0,-26],[10,-22],[9,-12],[5,-8],[0,-4],[-5,-8],[-9,-12]],C,1);
      for(const [x,y] of [[-10,-21],[10,-21],[-8,-11],[8,-11],[0,-27]])p.px(x,y,C[4]);
      if(id==="wooden-shield"){
        // planks with dark seams, an iron band across, a round iron boss
        for(const x of[-5,0,5])p.line(x,-25,x,-6,C[0]);
        p.rect(-10,-18,20,2,STEEL[1]);p.line(-10,-18,9,-18,STEEL[3]);
        round(p,0,-16,3,3,STEEL);
      }else if(id==="iron-shield"){
        // a raised cross of darker iron
        p.rect(-1.5,-25,3,19,C[0]);p.rect(-9,-18,18,3,C[0]);p.line(-0.5,-24,-0.5,-7,C[4]);p.line(-8,-17,8,-17,C[4]);
      }else if(id==="crystal-shield"){
        // a faceted star of crystal, a light caught in its heart
        p.poly([[0,-25],[3,-18],[9,-17],[3,-14],[0,-7],[-3,-14],[-9,-17],[-3,-18]],C[3]);
        p.polyline([[0,-25],[0,-7]],C[4]);p.polyline([[-9,-17],[9,-17]],C[1]);p.glow(0,-16,8,C[4],0.35);
      }else{
        p.poly([[0,-23],[6,-17],[0,-9],[-6,-17]],GOLD[3]);p.line(0,-22,0,-10,GOLD[4]);
        p.ellipse(0,-16,1.6,1.6,RED[3]);p.px(-0.5,-16.6,RED[4]);
      }
    }else if(kind==="staff")staff(p,id,C);else if(kind==="arrow"){
      // on the diagonal like the swords: a, along the shaft from nock to point; b, across it
      const at=(a,b)=>[-13+(a+b)*S2,1+(b-a)*S2],poly=(pts,c)=>p.poly(pts.map(([a,b])=>at(a,b)),c),line=(a0,b0,a1,b1,c)=>p.line(...at(a0,b0),...at(a1,b1),c);
      const head=id==="arrow"?STEEL:C, feather=id==="ice-arrow"?C:id==="explosive-arrow"?WOOD:[CREAM[1],CREAM[2],CREAM[3],CREAM[4],CREAM[4]];
      p.beam(...at(1,0),...at(30,0),3,WOOD[0]);line(1,0,30,0,WOOD[3]);line(2,-0.6,29,-0.6,WOOD[4]);
      // three vanes at the nock, a pair of binding wraps ahead of them
      for(const k of[-1,1]){poly([[0.5,0],[1.2,k*2.9],[4,k*2.9],[12,k*1.4],[13,0]],WOOD[0]);poly([[1.6,k*0.6],[2,k*2],[4.2,k*2],[11,k*0.7]],feather[k<0?3:2]);
        line(3,k*1.6,9,k*0.8,feather[k<0?4:1]);}
      for(const a of[11.5,13])line(a,-1,a,1,RED[2]);
      p.px(...at(0.4,0),WOOD[0]);
      // a barbed head: outlined, one face lit, a ridge down the middle
      poly([[27,-1.6],[27,-4.4],[36.5,0],[27,4.4],[27,1.6],[25,1.6],[25,-1.6]],WOOD[0]);
      poly([[28,-1.2],[28,-3.2],[35,0],[28,0]],head[3]);poly([[28,0],[35,0],[28,3.2],[28,1.2]],head[2]);line(28.5,-2,34,-0.4,head[4]);
      if(id==="fire-arrow"){for(const [a,b,r] of [[31,-3,2.4],[29,-4.5,1.6],[33,-2.5,1.4]])p.circle(...at(a,b),r,GOLD[3]);p.px(...at(31,-3),CREAM[4]);}
      if(id==="ice-arrow")for(const [a,b] of [[30,-3.5],[33,3],[26,-3]])p.px(...at(a,b),C[4]);
      if(id==="explosive-arrow"){round(p,...at(23,0),3.4,3.4,C);p.px(...at(22,-1.5),C[4]);line(23,-3.4,21,-5.5,GOLD[2]);p.px(...at(20.6,-6),GOLD[4]);}
    }else{
      // a boomerang: two broad arms meeting at a rounded elbow, painted bands near the tips
      const arms=[[[-1,-25],[-7,-15],[-13,-5]],[[-1,-25],[7,-21],[15,-15]]];
      for(const A of arms)for(let i=1;i<A.length;i++)p.beam(...A[i-1],...A[i],5.6,WOOD[0]);
      for(const A of arms)for(let i=1;i<A.length;i++)p.beam(...A[i-1],...A[i],4,WOOD[2]);
      p.circle(-1,-25,3,WOOD[2]);
      p.polyline([[-12,-6],[-6.5,-16],[-1.5,-27],[7,-23],[14,-17]],WOOD[4]);
      p.polyline([[-11,-3.5],[-5.5,-13],[-0.5,-22],[6.5,-18.5],[14,-13]],WOOD[1]);
      for(const [x,y,dx,dy] of [[-10,-10,2,1],[-9,-12,2,1],[10,-19,1,2],[12,-18,1,2]])p.line(x-dx,y-dy,x+dx,y+dy,(x+y)%2?RED[3]:CREAM[4]);
    }
  });
}
