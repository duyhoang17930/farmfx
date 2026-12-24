// Draws the creature's shapes at its own size instead of resampling a fixed-size sprite: a boss twice as big gets
// twice the room for detail with 1 px lines, and a chick at half size stays crisp, never a resampled smear.
export class Scaled{
  constructor(p,k){this.p=p;this.k=k;}
  px(x,y,c){this.p.px(x*this.k,y*this.k,c);}
  get frame(){return this.p.frame;}
  blend(x,y,c,a){this.p.blend(x*this.k,y*this.k,c,a);}
  disc(x,y,r,c,a){const k=this.k;this.p.disc(x*k,y*k,r*k,c,a);}
  dot(x,y,c,a){this.p.dot(x*this.k,y*this.k,c,a);}
  rect(x,y,w,h,c,a){const k=this.k;this.p.rect(Math.round(x*k),Math.round(y*k),Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)),c,a);}
  line(x0,y0,x1,y1,c,a){const k=this.k;this.p.line(x0*k,y0*k,x1*k,y1*k,c,a);}
  beam(x0,y0,x1,y1,w,c,a){const k=this.k;this.p.beam(x0*k,y0*k,x1*k,y1*k,Math.max(1,w*k),c,a);}
  poly(pts,c,a){const k=this.k;this.p.poly(pts.map(([x,y])=>[x*k,y*k]),typeof c==="function"?(x,y)=>c(x/k,y/k):c,a);}
  glow(x,y,r,c,a){const k=this.k;this.p.glow(x*k,y*k,r*k,c,a);}
  tri(x0,y0,x1,y1,x2,y2,c,a){this.poly([[x0,y0],[x1,y1],[x2,y2]],c,a);}
  polyline(pts,c,a){this.p.polyline(pts.map(([x,y])=>[x*this.k,y*this.k]),c,a);}
  ellipse(x,y,rx,ry,c,a){const k=this.k;this.p.ellipse(x*k,y*k,rx*k,ry*k,c,a);}
  circle(x,y,r,c,a){const k=this.k;this.p.circle(x*k,y*k,r*k,c,a);}
  ring(x,y,r,w,c,a){const k=this.k;this.p.ring(x*k,y*k,r*k,Math.max(1,w*k),c,a);}
  arc(x,y,r,w,a0,a1,c,a){const k=this.k;this.p.arc(x*k,y*k,r*k,typeof w==="function"?(u)=>Math.max(1,w(u)*k):Math.max(1,w*k),a0,a1,c,a);}
}
