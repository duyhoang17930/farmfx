import { Painter, rand, seg } from "../../core/index.js";
import { asset, WOOD } from "../_kit/art.js";
import { MAPLE, maple } from "../_kit/tree-crowns.js";
import { groundShadow, Layer } from "../_kit/sprite.js";

const TIP = 0.14;
const IMPACT = 0.72;
const DURATION = 1.24;
const sprite = new Layer(64,64);
let lastSprite = "";
const CUT = -7; // the height of the cut, which is the hinge
const falling = asset({
  name: "Falling tree", desc: "A maple tips off its stump, its crown dragging behind, and bursts into leaves as it lands.",
  tags: ["tree", "chop", "impact"], size: [144,96], origin: [72,64],
  palette: MAPLE, loop: false, duration: DURATION, fps: 24, options: { stump: true },
}, (p, phase, C, o) => {
  if (phase >= 1) return;
  const t = phase * DURATION, lean = seg(t,TIP,IMPACT);
  const settle = t > IMPACT ? 0.11*Math.sin(Math.PI*seg(t,IMPACT,0.94))*(1-seg(t,IMPACT,0.94)) : 0;
  const angle = -0.06*Math.sin(Math.PI*seg(t,0,TIP)) + 1.5*lean**2.4 - settle;
  const gone = seg(t,0.9,1.16), speed = lean < 1 ? lean**1.4 : -0.35*settle*9;
  const drag = 9*speed*(t < TIP ? 0 : 1), squash = lean > 0.86 ? 1 + 0.75*seg(lean,0.86,1) - 2.4*settle : 1;
  const reach = 36*Math.sin(Math.max(0,angle));
  if (gone < 1) {
    if (o.stump) groundShadow(p,0,-1,9,3,1-gone);
    groundShadow(p,reach,0,12+reach*0.4,3.8,1-gone);
    const key = [o.seed,...C].join(",");
    if (lastSprite !== key) { maple(sprite.begin(-32,-60),C,WOOD,0,o.seed); lastSprite = key; }
    // it goes in clumps of leaves, not in a fine mesh
    const left = (x,y) => gone === 0 || rand(Math.floor((x+90)/3)+Math.floor((y+90)/3)*61,4,o.seed) > gone*1.05;
    if (o.stump) {
      p.shade(-12,CUT-1,13,4,(x,y) => left(x,y) && y >= CUT ? sprite.get(x,y) : 0);
      if (t > TIP*0.6) for (let x = -4; x <= 4; x++) if (left(x,CUT)) { p.px(x,CUT,WOOD[Math.abs(x) === 4 ? 0 : 4]); if (Math.abs(x) < 4) p.px(x,CUT-1,WOOD[Math.abs(x) === 3 ? 0 : 3]); }
    }
    const side = p.fx, hx = 3, drop = 4*lean**3; // the hinge is the far edge of the cut
    const body = new Painter(p.frame).place(p.toX(hx,CUT+drop),p.toY(hx,CUT+drop),side < 0,Math.atan2(p.sn,p.cs)+side*angle);
    body.fade = p.fade;
    body.shade(-46,-56,40,0.5,(x,y) => {
      const h = Math.max(0,-y-16)/34, X = x+drag*h*h; // the crown trails behind the trunk
      const c = sprite.get((X > 0 ? X*squash : X)+hx,y+CUT);
      return c && left(x,y) ? c : 0;
    });
  }
  // leaves shaken loose on the way down, then the burst
  for (let i = 0; i < 34; i++) {
    const early = i < 8, t0 = early ? TIP+0.12+0.05*i : IMPACT+0.01*(i%5)+(i > 24 ? 0.18+0.02*(i-24) : 0), age = t-t0, life = 0.3+0.2*rand(i,3,o.seed);
    if (age < 0 || age > life || t > DURATION-0.03) continue;
    const u = age/life, a = early ? 0.3*lean**2+0.5 : 1.4, r = 24+26*rand(i,4,o.seed), sx = early ? Math.sin(a)*r*0.8 : 16+30*rand(i,5,o.seed), sy = early ? -Math.cos(a)*r-6 : -2-22*rand(i,6,o.seed);
    const out = early ? -14 : (rand(i,5,o.seed)-0.45)*34, x = sx+out*u+2.5*Math.sin(u*9+i), y = Math.min(3,sy-(early ? 0 : 20*u)+34*u*u), c = C[2+(i%3)];
    if (x > 69) continue;
    p.px(x,y,c); p.px(x+1,y+(i&1),c); if (u < 0.7) p.px(x,y+1,C[1]);
  }
  if (t < IMPACT) return;
  const q = seg(t,IMPACT,IMPACT+0.36);
  if (q < 1) for (let i = 0; i < 12; i++) {
    const s = i%2 ? 1 : -1, x = 36+s*(6+(24*rand(i,7,o.seed)+8)*Math.sqrt(q)), r = (2+3.4*rand(i,8,o.seed))*(1-q)+0.6;
    if (x+r < 71) p.disc(x,2-r*0.6-5*q*rand(i,9,o.seed),r,WOOD[4],4/6);
  }
});

export const meta = { ...falling.meta, events: { tip: TIP, impact: IMPACT } };
export const draw = falling.draw;
