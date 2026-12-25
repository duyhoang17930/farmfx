// The regular enemies, each drawn for its own silhouette at one pixel per pixel, about as tall as the hero (30 px)
// unless it is meant to loom. Everything is laid out facing right and mirrored by the rig, so light still comes from
// the top left. s holds the pose: ph (0..1 through the loop), f (1 or -1, the way it faces), side (turned that way, or
// seen from the front or back), back, wind (a slow breath, -1..1), go (walking), k (a blow: -1 drawn back, 1 landed).
import { hex, ramp, rand, TAU } from "../../core/index.js";
import { ball, gem, shape, slab, toEdge, tube, WHITE } from "./forge.js";
import { leafy } from "./foliage.js";

const { sin, cos, max, min, round, PI, floor, abs } = Math;
const R = (...c) => ramp(c), INK = hex("#1c1424");
const STEEL = R("#2e3348", "#5a657c", "#8c9cae", "#bccad0", "#f2f6ee"), GOLD = R("#5c3424", "#a0662c", "#dca038", "#ffd25a", "#fff4b0"), WOOD = R("#3a2430", "#6a4238", "#966244", "#c08a56", "#e8bc7c");
const HIDE = R("#33202e", "#5c3a3c", "#86584a", "#b0805c", "#dcb282"), RED = R("#3e1634", "#7a2242", "#b83a48", "#e0604c", "#ff9c6c"), BONE = R("#4a3a4a", "#8c7878", "#cbb99c", "#efe2bd", "#fffbe6");
const FIRE = R("#5a1c30", "#a83238", "#e8603c", "#ffa64a", "#fff0a0"), ICE = R("#243566", "#3a78ac", "#62bcd8", "#a8eef0", "#f8ffff"), MOSS = R("#1f3c3a", "#33643f", "#569246", "#8dbd4e", "#d2e678"), VIOLET = R("#2a1c4c", "#50348a", "#8456c4", "#b88cf0", "#f0dcff");
const DARK = R("#1c1830", "#322c4c", "#4e4870", "#746e98", "#b0acc8"), GOBLIN = R("#203c34", "#3c6c3c", "#66a044", "#9cca54", "#dcf088"), PINK = hex("#f08098");

/** Each redrawn enemy's colours (its default palette option) and its size. */
export const ENEMIES = {
  "goblin": [GOBLIN, 1], "goblin-archer": [GOBLIN, 1], "goblin-warrior": [GOBLIN, 1.15], "goblin-shaman": [GOBLIN, 1], "orc": [R("#2c3038", "#4c5c4c", "#748a5c", "#a4b474", "#dce0a0"), 1.2],
  "skeleton": [BONE, 1], "skeleton-archer": [BONE, 1], "skeleton-knight": [BONE, 1.08], "skeleton-mage": [BONE, 1], "zombie": [R("#2c3838", "#4c6650", "#7c9c64", "#acc47c", "#e0e8a8"), 1], "mummy": [R("#4e4048", "#8c7868", "#c4ae8c", "#eadcb4", "#fffbe2"), 1],
  "swamp-monster": [R("#2a2430", "#54443a", "#826c44", "#b0984e", "#e4d07c"), 1.05], "dark-knight": [DARK, 1.1], "demon": [R("#3c1034", "#7c2040", "#bc3844", "#ec6450", "#ffac74"), 1.1],
  "stone-golem": [R("#2e3148", "#565e78", "#838ea0", "#b2bcbc", "#e6e8d4"), 1], "ice-golem": [R("#23356a", "#3c70ac", "#62aed6", "#a2e2f0", "#f4ffff"), 1], "lava-golem": [R("#241a2c", "#40303f", "#614a54", "#8a6c6c", "#c09a88"), 1], "crystal-guardian": [R("#2c2a68", "#5450a8", "#8480d8", "#b8bcf8", "#f2f2ff"), 1],
  "fire-elemental": [FIRE, 1], "ice-elemental": [ICE, 1], "lightning-elemental": [R("#2a2848", "#4a4a78", "#7478a8", "#a8b0d4", "#e8ecfc"), 1],
  "wolf": [R("#26222e", "#46424e", "#6c6a74", "#9a989a", "#d4d0c8"), 1], "snow-wolf": [R("#3a4a70", "#7490b4", "#b4cce0", "#e4f0f6", "#ffffff"), 1], "hell-hound": [R("#241620", "#482430", "#70343a", "#a04c44", "#e08858"), 1.05], "angry-boar": [R("#33202a", "#5c3834", "#8a563e", "#b47c50", "#e4b47c"), 1], "giant-rat": [R("#30262e", "#544448", "#806c64", "#ac9684", "#dccab0"), 0.95],
  "spider": [R("#241a36", "#443054", "#6a4a74", "#966c94", "#d0a0bc"), 1], "poison-spider": [R("#1c3030", "#345440", "#5c8840", "#9cc444", "#e4f478"), 1], "scorpion": [R("#4a2430", "#8c4430", "#cc7c38", "#f0b050", "#ffe89c"), 1], "cobra": [R("#2c2c40", "#5c4a3c", "#a07c40", "#d8b450", "#fcec9c"), 1],
  "corrupted-tree": [R("#281c30", "#48303c", "#6c4a4a", "#94705c", "#c8a47c"), 1], "carnivorous-plant": [R("#1f3a34", "#33683c", "#549644", "#8cc050", "#d2e678"), 1], "giant-bee": [R("#4a2a24", "#9c5c24", "#e49c2c", "#ffc83c", "#fff09c"), 1], "mimic-chest": [WOOD, 1], "green-slime": [R("#1d4a3c", "#2f8048", "#56b850", "#98e060", "#e8ffa8"), 1], "blue-slime": [R("#20356c", "#2f68b4", "#48a4e0", "#8cdcf4", "#ecfeff"), 1], "red-slime": [R("#561a34", "#a42c40", "#e4504a", "#ff9468", "#ffe0b0"), 1], "poison-slime": [R("#34204e", "#64388c", "#9a5cc4", "#cc94ec", "#f6dcff"), 1], "crystal-slime": [R("#24406c", "#3f84a8", "#6cc4cc", "#b0f0e4", "#f8ffff"), 1],
  "mushroom-monster": [R("#4c1a34", "#902c3c", "#cc4440", "#f07858", "#ffc098"), 1], "sand-worm": [R("#50303a", "#94583e", "#cc8c4c", "#ecc070", "#fff0b4"), 1], "bat": [R("#241a38", "#42305c", "#685088", "#987cb4", "#d0b8dc"), 0.72], "vampire-bat": [R("#3c1028", "#741c34", "#b03040", "#dc5a50", "#ffa884"), 0.84],
  "mini-dragon": [R("#4a1430", "#8e2438", "#cc4038", "#f07444", "#ffbe70"), 1],
};

/** The painter, mirrored for whichever way the creature faces. */
function rock(p,x,y,rx,ry,C,seed,{n=9,tone=0,mark}={}){
  const pts=[];for(let i=0;i<n;i++){const a=(i+.35*(rand(i,seed,3)-.5))/n*TAU,r=.9+.16*(rand(i,seed,5)-.5);pts.push([x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r]);}
  shape(p,pts,(px,py)=>{
    const nx=(px-x)/rx,ny=(py-y)/ry,k=Math.floor((Math.atan2(ny,nx)/TAU+1)*n)%n,a=(k+.5)/n*TAU;
    const m=mark?.(nx,ny);if(m)return m;
    const l=Math.hypot(nx,ny)<.46+.14*rand(k,seed,8)?.42-nx*.35-ny*.3:-Math.cos(a)*.5-Math.sin(a)*.68+.18;
    return C[Math.max(1,Math.min(4,tone+(l>.72?4:l>.3?3:l>-.2?2:1)))];
  },C[0]);
}
function shard(p,x,y,w,h,dx,C){
  const t=[x+dx,y-h],pts=[[x-w*.6,y],[x+dx*.75-w,y-h*.72],t,[x+dx*.75+w,y-h*.72],[x+w*.6,y]];
  shape(p,pts,(px,py)=>{const m=x+dx*Math.min(1,(y-py)/h),q=(px-m)/w;return py<y-h*.72+Math.abs(q)*2?(q<0?C[4]:C[3]):q<-.35?C[4]:q<.3?C[3]:C[2];},C[0]);
}
function flame(p,x,y,w,h,ph,k=0,F=FIRE){
  const pts=[],wide=(u)=>Math.min(.65+u*2,1.05-u)**1.1,f=(u)=>Math.sin((ph*2+k)*TAU+u*3.4)*w*.28*u;
  for(let i=0;i<=8;i++){const u=i/8;pts.push([x-w*wide(u)+f(u),y-h*u]);}
  for(let i=8;i>=0;i--){const u=i/8;pts.push([x+w*wide(u)+f(u),y-h*u*.97]);}
  shape(p,pts,(px,py)=>{const u=(y-py)/h,q=Math.abs(px-x-f(u))/w;return u<.3&&q<.42?F[4]:u<.62&&q<.66?F[3]:F[2];},F[1]);
}
function wing(p,a,root,wrist,tips,C,M=C){
  const pts=[root,wrist,tips[0]];
  for(let i=1;i<tips.length;i++){const [ax,ay]=tips[i-1],[bx,by]=tips[i];pts.push([(ax+bx)/2+(wrist[0]-(ax+bx)/2)*.2,(ay+by)/2+(wrist[1]-(ay+by)/2)*.2],[bx,by]);}
  pts.push([root[0],root[1]+14]);
  const dir=tips.map(([x,y])=>Math.atan2(y-wrist[1],(x-wrist[0])*a));
  shape(p,pts,(x,y)=>{
    const d=Math.atan2(y-wrist[1],(x-wrist[0])*a);let near=9;for(const q of dir)near=Math.min(near,Math.abs(d-q));
    const r=Math.hypot(x-wrist[0],y-wrist[1]);
    return near*r<2.2?M[1]:toEdge(pts,x,y)[0]<1.5?M[1]:near*r<6.5&&d<1.5?M[3]:r>30?M[1]:M[2];},C[0]);
  for(const t of tips)tube(p,[wrist,t],u=>1.5-u*.8,C,{ink:0,tone:1});
  tube(p,[root,[(root[0]+wrist[0])/2+a*2,(root[1]+wrist[1])/2+3],wrist],u=>3.2-u*1.2,C);
  tube(p,[wrist,tips[0]],u=>2-u*1.1,C);
  tube(p,[wrist,[wrist[0]+a*1.5,wrist[1]-6]],u=>1.7-u*1.2,BONE);
}
function rig(p, s) {
  const f = s.f, m = (pts) => (f < 0 ? pts.map(([x, y]) => [-x, y]) : pts), fn = (c) => (typeof c === "function" && f < 0 ? (x, y) => c(-x, y) : c);
  return { p, s, m,
    ball: (x, y, rx, ry, C, o = {}) => ball(p, f * x, y, rx, ry, C, o.mark && f < 0 ? { ...o, mark: (a, b, k) => o.mark(-a, b, k) } : o),
    tube: (pts, r, C, o) => tube(p, m(pts), r, C, o), shape: (pts, c, ink) => shape(p, m(pts), fn(c), ink), slab: (pts, C, o = {}) => slab(p, m(pts), C, o.face ? { ...o, face: fn(o.face) } : o),
    rock: (x, y, rx, ry, C, seed, o) => rock(p, f * x, y, rx, ry, C, seed, o), shard: (x, y, w, h, dx, C) => shard(p, f * x, y, w, h, f * dx, C), flame: (x, y, w, h, k, F) => flame(p, f * x, y, w, h, s.ph, k, F), gem: (x, y, r, C) => gem(p, f * x, y, r, C),
    rect: (x, y, w, h, c) => { x = round(x); p.rect(f < 0 ? -x - w : x, round(y), w, h, c); }, px: (x, y, c) => p.px(f < 0 ? -round(x) - 1 : round(x), round(y), c), line: (a, b, c, d, col) => p.line(f < 0 ? -a - 1 : a, b, f < 0 ? -c - 1 : c, d, col), glow: (x, y, r, c, k) => p.glow(f * x, y, r, c, k) };
}
const mixP = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
/** The place a px along and b px across something held in a hand, tipped th from upright. */
const held = ([x, y], th) => (a, b = 0) => [x + a * sin(th) + b * cos(th), y - a * cos(th) + b * sin(th)];
/** Two eyes, w by h, gap px either side of x; lid: the brow comes down toward the nose. */
function eyes(g, x, y, gap, w, h, c, { pupil, lid = 0, socket } = {}) {
  if (g.s.back) return;
  for (const a of [-1, 1]) { const X = round(x + a * gap - w / 2); if (socket) g.rect(X - 1, y - 1, w + 2, h + 2, socket); g.rect(X, y, w, h, c); if (pupil) g.px(X + (g.s.side ? w - 1 : a < 0 ? w - 1 : 0), y + h - 1, pupil); if (lid) g.line(X - (a < 0 ? 1 : 0), y - (a < 0 ? 1 : 0) - lid + 1, X + w - (a < 0 ? 1 : 0), y - (a < 0 ? 0 : 1) - lid + 1, INK); }
}
// ---------------------------------------------------------------- things to hold
const sword = (g, at, len, S = STEEL, w = 1.7) => { g.slab([at(1, -w), at(len - 3, -w), at(len, 0), at(len - 3, w), at(1, w)], S, { w: 1, tone: 2 }); g.tube([at(1, -3.2), at(1, 3.2)], 1, GOLD); g.tube([at(-2.5), at(0)], 0.9, HIDE); };
const club = (g, at, len, spikes) => { g.tube([at(-3), at(len)], (u) => 1 + 2.1 * u ** 1.6, WOOD, { band: (d) => (floor(d) % 5 === 3 ? WOOD[1] : 0) }); if (spikes) for (const [a, b] of [[len - 1, 3.4], [len - 4, -3], [len + 2, 0]]) g.shape([at(a - 1, b * 0.6), at(a + 1, b * 0.6), at(a + (b ? 0 : 2), b * 1.6)], STEEL[3], STEEL[0]); };
function bow(g, hand, th, pull) {
  const at = held(hand, th), str = -1 - 5 * pull; g.tube([at(-9, -2.5), at(-6, 0.6), at(0, 2.2), at(6, 0.6), at(9, -2.5)], 1, WOOD);
  const a = at(-9, -2.5), b = at(0, str - 1), c = at(9, -2.5); g.line(...a, ...b, BONE[3]); g.line(...b, ...c, BONE[3]);
  if (pull > 0.05) { g.line(...at(0, str), ...at(0, 6), WOOD[3]); g.shape([at(-1.5, 5), at(1.5, 5), at(0, 8.5)], STEEL[4], STEEL[0]); }
}
const staff = (g, at, len, top) => { g.tube([at(-9), at(len * 0.4, 0.8), at(len)], 1.1, WOOD); top(at(len + 2)); };
const shieldAt = (g, x, y, rx, ry, C, boss) => { g.ball(x, y, rx, ry, C, { mark: (a, b) => (a * a + b * b > 0.62 ? STEEL[a + b < 0 ? 4 : 2] : 0) }); g.ball(x, y, 1.8, 1.8, boss); };

/**
 * Something on two legs. o: hip (height), hw (half the hips), sh [half shoulders, height], leg/arm [radius, ramp],
 * foot/hand [ramp, size], reach (arm length), torso(g), head(g), weapon(g, hand, angle), off(g, hand), rest (how the
 * weapon is carried), free (both arms are its own business).
 */
function biped(g, o) {
  const { s } = g, { side, ph, wind, go, k } = s, w2 = ph * 2 * TAU, bob = go ? -abs(sin(w2)) * 1.2 : wind * 0.5, [sw, sy0] = o.sh, sy = -sy0 + bob, reach = o.reach ?? 9;
  const leg = (a) => {
    const c = sin(w2) * a * go, x0 = side ? a * 1 : a * o.hw, fx = side ? x0 + c * 4.5 : a * (o.hw + 0.8), fy = -max(0, side ? cos(w2) * a * go : c) * 3 - 1;
    g.tube([[x0 * 0.9, -o.hip + bob], [(x0 + fx) / 2 + (side ? 1.4 : a * 0.8), -o.hip / 2 + fy * 0.4], [fx, fy - 1]], o.leg[0], o.leg[1], { tone: a < 0 === !!side && side ? 1 : 2 });
    if (o.foot) g.ball(fx + (side ? 1.4 : a * 0.5), fy, o.foot[1], 1.9, o.foot[0]);
  };
  const lag = sin(w2 - 0.5) * go, x1 = side ? -0.5 : sw, x0 = side ? 1.6 : -sw, rest = [x1 + (side ? 5.6 : 3.2) + lag * 1.5, sy + reach * 0.78 + (go ? 0 : wind * 0.5)];
  const hand = k < 0 ? mixP(rest, [x1 - (side ? 4 : -1.5), sy - 5], -k) : mixP(rest, side ? [x1 + 7.5, sy + 5] : s.back ? [x1 + 1, sy - 2] : [x1 - 1, sy + 8], k), th = (o.rest ?? 0.3) + (side ? 0.35 : 0) + (k < 0 ? k * 1.1 : k * (side ? 1.35 : s.back ? -0.5 : 2.2)) + wind * 0.05;
  const off = o.offAt ? o.offAt(sy, x0) : [x0 - (side ? -3 : 3) - lag * 2, sy + reach * 0.85 - wind * 0.4];
  const arm = (a, H) => { const S0 = [a > 0 ? x1 : x0, sy], out = side ? -1.5 : a * 1.8; g.tube([S0, [(S0[0] + H[0]) / 2 + out, (S0[1] + H[1]) / 2 + 1], H], o.arm[0], o.arm[1], { tone: side && a < 0 ? 1 : 2 }); g.ball(H[0], H[1], o.hand[1], o.hand[1], o.hand[0]); };
  const main = () => { if (o.free) return; if (s.back) { o.weapon?.(g, hand, th); arm(1, hand); } else { arm(1, [hand[0], hand[1]]); o.weapon?.(g, hand, th); g.ball(hand[0], hand[1], o.hand[1], o.hand[1], o.hand[0]); } };
  const other = () => { if (o.free) return; if (s.back) { o.off?.(g, off); arm(-1, off); } else { arm(-1, off); o.off?.(g, off); } };
  const S = { ...o, sy, bob, hand, off, sw };
  o.behind?.(g, S); if (side) other(); else if (s.back) { main(); other(); }
  leg(side ? -1 : -1); leg(1); o.torso(g, S); o.arms?.(g, S);
  if (s.back) { o.head(g, S); o.onBack?.(g, S); } else if (side) { o.head(g, S); main(); } else { other(); o.head(g, S); main(); }
}
/** A torso: shoulders to hips with a waist. */
const trunk = (g, w0, w1, top, bot, C, o) => { const q = g.s.side ? 0.74 : 1; g.slab([[-w0 * q, top + 1], [-w0 * q * 0.6, top - 1], [w0 * q * 0.6, top - 1], [w0 * q, top + 1], [w1 * q, (top + bot) / 2 + 1], [w1 * q + 0.4, bot], [-w1 * q - 0.4, bot], [-w1 * q, (top + bot) / 2 + 1]], C, { w: 1.6, ...o }); };
/** A ragged cape or hood tail hanging from (y) to the knees, stirring. */
const cape = (g, w0, w1, top, bot, C) => { const { ph, side } = g.s, x = side ? -2.5 : 0, pts = [[x - w0, top], [x + w0, top]]; for (let i = 0; i <= 6; i++) { const u = 1 - i / 3; pts.push([x + u * w1 - (side ? 2 : 0) + sin((ph + i * 0.12) * TAU) * 0.9, bot + (i % 2 ? 1.6 : -1.2)]); } g.shape(pts, (px, py) => { const q = sin((px - x) * 0.9 + sin(ph * TAU) * 0.7 + py * 0.05); return q > 0.45 ? C[3] : q < -0.4 ? C[1] : C[2]; }, C[0]); };

// ---------------------------------------------------------------- goblins and orcs
function goblin(g, id, C) {
  const { s } = g, { wind, side, back, ph, k } = s, orc = id === "orc", war = id === "goblin-warrior", arch = id === "goblin-archer", sham = id === "goblin-shaman", pull = max(0, -k);
  const cloth = orc ? HIDE : war ? RED : arch ? MOSS : sham ? VIOLET : HIDE;
  biped(g, { hip: 8, hw: orc ? 3.8 : 3, sh: orc ? [8, 19] : [5.4, 16.5], leg: [orc ? 2.4 : 1.8, C], foot: [orc ? HIDE : C, 2.8], arm: [orc ? 2.6 : 1.7, C], hand: [C, orc ? 2.5 : 2.1], reach: orc ? 11 : 9, rest: arch ? 0.15 : 0.35,
    behind: (g, S) => { if (arch && !back) { g.tube([[-5, S.sy + 8], [-7.5, S.sy - 2]], 2.2, HIDE); for (const i of [0, 1, 2]) { g.line(-7 - i, S.sy - 3, -8 - i, S.sy - 7, BONE[3]); g.px(-8 - i, S.sy - 7, RED[3]); } } },
    torso: (g, S) => {
      trunk(g, orc ? 9 : 5.8, orc ? 6 : 4.6, S.sy, -6.5, orc ? C : cloth, { tone: 2 });
      if (orc) { if (!back) { g.line(-1, S.sy + 3, -1, S.sy + 8, C[1]); g.line(-5, S.sy + 5, -2, S.sy + 6, C[1]); g.line(1, S.sy + 6, 4, S.sy + 5, C[1]); } g.tube([[-7, S.sy], [5, -8]], 1.3, HIDE); }
      g.shape([[-5, -9.5], [5, -9.5], [4.5, -5], [2, -3.4], [0, -5], [-2, -3.2], [-4.6, -5]], (x, y) => (y < -8 ? GOLD[2] : x < 0 ? HIDE[3] : HIDE[2]), HIDE[0]); if (!back) g.rect(-1, -9, 2, 2, GOLD[4]);
    },
    head: (g, S) => {
      const x = side ? 2.5 : 0.6, y = S.sy - (orc ? 5 : 5.6) + wind * 0.4 + max(0, k), flap = sin((ph + 0.2) * TAU) * 1.1;
      if (!orc) for (const a of side ? [-1] : [-1, 1]) { const e = [[x + a * 5, y - 2.5], [x + a * 10, y - 4.5 + flap * 0.5], [x + a * 15, y - 4 + flap], [x + a * 10, y + 0.5 + flap * 0.4], [x + a * 5, y + 2]]; g.shape(e, (px, py) => (py < y - 2.6 + flap * 0.4 ? C[a < 0 ? 4 : 3] : py < y - 0.8 ? PINK : C[1]), C[0]); if (a < 0 && !back) g.ball(x - 11.5, y + 1.5 + flap, 1.2, 1.4, GOLD); }
      else for (const a of [-1, 1]) g.shape([[x + a * 5, y - 2], [x + a * 9.5, y - 4], [x + a * 6, y + 1.5]], C[a < 0 ? 3 : 2], C[0]);
      g.ball(x, y, orc ? 6.8 : 7.2, orc ? 6 : 5.9, C, { bias: 0.08 });
      if (!back) {
        const X = x + (side ? 2 : 0);
        if (orc) g.shape([[X - 5.5, y + 1], [X + 5.5, y + 1], [X + 4.5, y + 6], [X - 4.5, y + 6]], (px, py) => (py < y + 2.4 ? C[3] : C[2]), C[0]); else { g.rect(X - 4, y + 3, 8, 2, INK); for (const i of [-3, 0, 2]) g.px(X + i, y + 3, BONE[4]); g.px(X - 1, y + 4, BONE[4]); }
        eyes(g, X, y - 1, 3.1, orc ? 2 : 3, 2, orc ? FIRE[4] : GOLD[3], { pupil: INK, lid: 1 });
        if (orc) for (const a of [-1, 1]) g.shape([[X + a * 2, y + 3.5], [X + a * 4.4, y + 3.5], [X + a * 4, y - 0.8]], BONE[4], BONE[1]); else g.ball(X + 0.8, y + 1.6, side ? 2.8 : 1.9, 1.7, C, { bias: 0.25 });
      }
      if (orc) { g.shape([[x - 2, y - 5], [x - 3, y - 11], [x + 1, y - 9], [x + 3, y - 12], [x + 3, y - 5]], (px) => (px < x ? HIDE[2] : HIDE[1]), HIDE[0]); }
      if (war) { g.shape([[x - 7.5, y - 1.5], [x - 6.5, y - 5.5], [x, y - 8], [x + 6.5, y - 5.5], [x + 7.5, y - 1.5], [x, y - 3]], (px, py) => (px < x - 2 && py < y - 4 ? STEEL[4] : px < x + 3 ? STEEL[3] : STEEL[2]), STEEL[0]); for (const a of [-1, 1]) g.tube([[x + a * 5.5, y - 5], [x + a * 9, y - 7], [x + a * 9.5, y - 11]], (u) => 1.8 - u * 1.3, BONE); }
      if (arch) { g.shape([[x - 7.6, y + 0.5], [x - 7, y - 5], [x - 1, y - 8.5], [x + 6, y - 6], [x + 7.6, y], [x + 4, y - 3], [x - 4, y - 3]], (px, py) => (px < x - 1 && py < y - 4 ? cloth[4] : px < x + 3 ? cloth[3] : cloth[2]), cloth[0]); g.shape([[x + 3, y - 6], [x + 6, y - 13], [x + 8, y - 12], [x + 5.5, y - 5.5]], RED[3], RED[0]); }
      if (sham) { for (const [i, c] of [[-5, RED], [-2, ICE], [1.5, GOLD], [5, RED]]) g.shape([[x + i - 1, y - 4], [x + i * 1.5 - 1.2, y - 11 - (abs(i) < 3 ? 2 : 0)], [x + i * 1.5 + 1.4, y - 10 - (abs(i) < 3 ? 2 : 0)], [x + i + 1.2, y - 4]], (px, py) => (py < y - 9 ? BONE[4] : c[3]), c[0]); g.tube([[x - 6.5, y - 3.6], [x + 6.5, y - 3.6]], 1.1, BONE); if (!back) { g.px(x - 5, y + 2, WHITE); g.px(x + 5, y + 2, WHITE); } }
    },
    weapon: (g, H, th) => {
      if (arch) return bow(g, [H[0] + 1 + (side ? pull * 9 : 0), H[1] + pull * 5], th * 0.4 + (side ? 0 : 0.1), pull);
      if (sham) return staff(g, held(H, th * 0.6), 12, ([x, y]) => { g.glow(x, y - 2, 11, MOSS[3], 0.5 + 0.2 * wind + max(0, k) * 0.3); g.ball(x, y - 2, 3.2, 3, BONE); g.rect(x - 2, y - 3, 1, 2, MOSS[4]); g.rect(x + 1, y - 3, 1, 2, MOSS[4]); });
      if (orc) { const at = held(H, th); g.tube([at(-5), at(14)], 1.1, WOOD); g.slab([at(7, 1), at(5, 6.5), at(11, 8), at(17, 6), at(14, 1)], STEEL, { tone: 2 }); g.slab([at(9, -1), at(8, -4), at(13, -4), at(13, -1)], STEEL, { w: 1 }); return; }
      war ? club(g, held(H, th), 12, 1) : sword(g, held(H, th + 0.35), 9, STEEL, 1.5);
    },
    off: (g, H) => { if (war) shieldAt(g, H[0] - (side ? -3 : 1), H[1] - 2, side ? 3.6 : 5.2, 5.6, WOOD, GOLD); else if (id === "goblin") { g.ball(H[0] - 1.5, H[1] + 2.5, 3.6, 3.8, HIDE); g.rect(H[0] - 3, H[1] - 1, 3, 1, GOLD[3]); } } });
}
// ---------------------------------------------------------------- the risen dead
function bones(g, id, C) {
  const { s } = g, { wind, side, back, ph, k } = s, kn = id === "skeleton-knight", arch = id === "skeleton-archer", mage = id === "skeleton-mage", pull = max(0, -k), cloth = mage ? VIOLET : arch ? MOSS : RED;
  biped(g, { hip: 9, hw: 2.8, sh: [5.6, 18.5], leg: [1.15, C], foot: [kn ? STEEL : C, 2.3], arm: [1.1, C], hand: [C, 1.7], reach: 9.5, rest: arch ? 0.15 : 0.4,
    behind: (g, S) => { if ((kn || mage) && !back) cape(g, 6, 8, S.sy, -3, cloth); if (arch && !back) { g.tube([[-4, S.sy + 9], [-7, S.sy - 1]], 2, HIDE); for (const i of [0, 1]) { g.line(-7 - i * 2, S.sy - 2, -8 - i * 2, S.sy - 6, WOOD[3]); g.px(-8 - i * 2, S.sy - 6, RED[3]); } } },
    torso: (g, S) => {
      const q = side ? 0.75 : 1, y = S.sy;
      g.tube([[0, y], [0.4, -9]], 1.1, C); g.shape([[-4.2 * q, -10.5], [4.2 * q, -10.5], [2.6 * q, -7.4], [0, -8.4], [-2.6 * q, -7.4]], (px, py) => (px < 0 ? C[3] : C[2]), C[0]);
      if (kn) trunk(g, 6, 4.4, y, y + 7.5, STEEL, { face: (px, py) => (abs(px) < 1 ? STEEL[4] : py > y + 4.5 ? STEEL[1] : STEEL[2]) });
      else {
        g.shape([[-5.4 * q, y], [5.4 * q, y], [4.8 * q, y + 5], [2.4 * q, y + 7.6], [-2.4 * q, y + 7.6], [-4.8 * q, y + 5]], (px, py) => { const j = floor(py - y - 0.2 + abs(px) * 0.35); return abs(px) < 0.9 ? C[3] : j % 3 === 2 ? C[0] : j % 3 === 0 ? (px < 0 ? C[4] : C[3]) : C[2]; }, C[0]);
        if (!mage) { g.tube([[-6, y + 0.5], [0, y + 2], [6, y + 0.5]], 1.4, cloth); g.tube([[-4, y + 1], [-5.5, y + 5], [-6 + wind, y + 9]], (u) => 1.5 - u * 0.7, cloth); }
      }
      if (mage && !back) g.shape([[-7 * q, y], [-1.5, y + 1], [-2.6, -4], [-7 * q, -2]], cloth[2], cloth[0]), g.shape([[7 * q, y], [1.5, y + 1], [2.6, -4], [7 * q, -2]], cloth[1], cloth[0]);
      if (kn) for (const a of side ? [-1] : [-1, 1]) g.ball(a * 6.3, y + 0.4, 3.2, 2.7, STEEL);
    },
    onBack: (g, S) => { if (kn || mage) cape(g, 6, 8, S.sy, -3, cloth); },
    head: (g, S) => {
      const x = side ? 2 : 0.5, y = S.sy - 6.2 + wind * 0.5, X = x + (side ? 1.4 : 0), jaw = 1 + max(0, sin(ph * 3 * TAU)) * 0.8 + abs(k) * 1.5;
      if (!back) g.shape([[X - 3.8, y + 3], [X + 3.8, y + 3], [X + 3, y + 5.6 + jaw], [X - 3, y + 5.6 + jaw]], (px, py) => (py > y + 4.4 + jaw ? C[2] : INK), C[0]);
      g.ball(x, y - 0.6, 6.4, 5.8, C, { bias: 0.12 });
      if (!back) {
        g.shape([[X - 3.4, y + 2], [X + 3.4, y + 2], [X + 3, y + 5], [X - 3, y + 5]], (px) => (floor(px - X + 20) % 2 ? C[4] : C[2]), 0);
        const c = kn ? FIRE[3] : mage ? VIOLET[3] : arch ? MOSS[4] : FIRE[3]; for (const a of [-1, 1]) { g.rect(X + a * 2.9 - 1.5, y - 2, 3, 3, INK); g.rect(X + a * 2.9 - 0.5 + (side ? 0.6 : 0), y - 1, 1, 2, c); } g.glow(X, y - 0.5, 8, c, 0.3); g.px(X - 0.5, y + 1.6, INK);
        if (id === "skeleton") { g.line(x + 1, y - 6, x + 3, y - 4, C[1]); g.px(x + 2, y - 3, C[1]); }
      }
      if (kn) { g.shape([[x - 7, y - 0.5], [x - 6.4, y - 5], [x, y - 8], [x + 6.4, y - 5], [x + 7, y - 0.5], [x + 1, y - 3], [x, y - 1], [x - 1, y - 3]], (px, py) => (px < x - 1 && py < y - 3.4 ? STEEL[4] : px < x + 3 ? STEEL[3] : STEEL[2]), STEEL[0]); g.tube([[x + 1, y - 8], [x - 3, y - 12], [x - 8, y - 11 + wind], [x - 10, y - 7 + wind * 1.5]], (u) => 2.2 - u * 1.4, RED); }
      if (arch || mage) { g.shape([[x - 7.4, y + 3], [x - 7.4, y - 4], [x - 2, y - 8.5], [x + 4, y - 8], [x + 7.4, y - 3], [x + 7, y + 3], [x + 5.6, y - 2.4], [x, y - 4.6], [x - 5.6, y - 2.4]], (px, py) => (px < x && py < y - 4 ? cloth[4] : px < x + 3 ? cloth[2] : cloth[1]), cloth[0]); if (back) g.ball(x, y - 0.5, 7, 6.6, cloth); if (mage) g.shape([[x - 3, y - 7], [x - 1, y - 14], [x - 7, y - 17 + wind], [x + 2, y - 15], [x + 5, y - 7]], (px) => (px < x + 1 ? cloth[3] : cloth[2]), cloth[0]); }
    },
    weapon: (g, H, th) => {
      if (arch) return bow(g, [H[0] + 1 + (side ? pull * 9 : 0), H[1] + pull * 5], th * 0.4 + (side ? 0 : 0.1), pull);
      if (mage) return staff(g, held(H, th * 0.6), 13, ([x, y]) => { g.glow(x, y - 1, 12, VIOLET[3], 0.55 + 0.2 * wind + max(0, k) * 0.3); for (const a of [-1, 1]) g.tube([[x, y + 2], [x + a * 3.5, y - 0.5], [x + a * 2, y - 5]], (u) => 1.2 - u * 0.6, WOOD); g.gem(x, y - 1.5 + wind * 0.5, 2.6, VIOLET); });
      sword(g, held(H, th), kn ? 16 : 13, kn ? STEEL : R("#3a2c38", "#6c5650", "#9c7c64", "#c4a484", "#ecd8b4"), kn ? 1.8 : 1.5);
    },
    off: (g, H) => { if (kn) { const x = H[0] - (side ? -3 : 1.5), y = H[1] - 2, w = side ? 3.4 : 4.8; g.slab([[x - w, y - 6], [x, y - 7], [x + w, y - 6], [x + w, y], [x, y + 7], [x - w, y]], STEEL, { face: (px, py) => (abs(px - x) < 1 || abs(py - y + 2) < 1 ? GOLD[3] : px < x ? RED[2] : RED[1]) }); } else if (mage) { g.glow(H[0], H[1] + 2, 6, VIOLET[3], 0.5); g.flame(H[0], H[1] + 1, 2, 5, 0.3, VIOLET); } } });
}
function swamp(g, id, C) {
  const { s } = g, { wind, side, back, ph, k, go } = s, x = side ? 2 : 0, b = wind * 0.7;
  g.p.ellipse(0, 0, 15 + wind, 3.8, C[0]); g.p.ellipse(0, 0, 13.6 + wind, 2.8, MOSS[1]); for (const [a, o] of [[-10, 0], [9, 0.5]]) { const u = (ph + o) % 1; if (u < 0.7) g.ball(a, -0.5, 1 + u * 1.6, 1 + u * 1.4, MOSS); }
  const arm = (a) => { const l = sin((ph * (go ? 2 : 1) + (a > 0 ? 0.5 : 0)) * TAU) * (go ? 2 : 0.8), hit = a > 0 ? k : 0, H = [a * 12 + (side ? 3 : 0) + max(0, hit) * 4, -5 + l - (hit < 0 ? -hit * 17 : 0)]; g.tube([[a * 9, -18 + b], [a * 12.6, -14 + b - max(0, -hit) * 6], H], (u) => 2.6 + u * 1.2, C, { tone: a < 0 ? 2 : 1 }); for (const i of [-1.6, 0.2, 2]) g.tube([[H[0] + i, H[1] + 1], [H[0] + i * 1.4, H[1] + 4]], 0.9, C, { tone: 3 }); g.tube([[a * 9, -15 + b], [a * 9.5 + wind * 0.6, -9 + b]], (u) => 1.1 - u * 0.5, MOSS); };
  arm(-1); if (back) arm(1);
  // a heap of wet growth, wide at the foot, with the head sunk into the top of it
  g.shape([[-8, 0], [-9.5, -5], [-8, -13 + b], [-9, -20 + b], [-6 + x * 0.5, -27 + b], [x, -30 + b], [6 + x, -27.5 + b], [9.5, -20 + b], [8.5, -12 + b], [10, -5], [8, 0], [4, 1.5], [0, 0], [-4, 1.5]], (px, py) => { const v = sin(px * 1.1 + sin(py * 0.45 + ph * TAU) * 1.2), l = -px * 0.06 - (py + 16) * 0.045 + v * 0.42; return l > 0.75 ? C[4] : l > 0.3 ? C[3] : l > -0.35 ? C[2] : C[1]; }, C[0]);
  if (!back) { g.shape([[x - 7, -24 + b], [x, -26 + b], [x + 7, -24 + b], [x + 5.4, -18.5 + b], [x, -17.5 + b], [x - 5.4, -18.5 + b]], C[0], 0); eyes(g, x, -22 + b, 3, 3, 2, GOLD[4], { pupil: FIRE[2] }); g.glow(x, -22 + b, 11, GOLD[3], 0.45);
    const m = 1.6 + max(0, k) * 2 + (wind + 1) * 0.4; g.shape([[x - 5.5, -14 + b], [x, -15 + b], [x + 5.5, -14 + b], [x + 3.6, -13 + m + b], [x - 3.6, -13 + m + b]], INK, C[0]); for (const i of [-4, -1, 2]) g.rect(x + i, -14 + b, 1, 2, BONE[3]); }
  for (const [i, l] of [[-6.4, 8], [-3, 2], [2.6, 2.4], [6.8, 9]]) g.tube([[x + i, -27 + b + abs(i) * 0.5], [x + i * 1.1 + wind * 0.5, -27 + b + abs(i) * 0.5 + l]], (u) => 1.4 - u * 0.7, MOSS);
  g.tube([[x + 5, -28 + b], [x + 7 + wind, -38 + b]], 0.7, MOSS); g.tube([[x + 6.8 + wind, -36 + b], [x + 7.4 + wind, -41 + b]], 1.4, HIDE); g.ball(x - 1.5, -30 + b, 6.4, 2.2, MOSS, { bias: 0.25 }); g.ball(x - 3, -32.4 + b, 2.4, 2, R("#7a2f52", "#c05a80", "#ec8fa8", "#ffc0cc", "#fff0f0")); g.px(x - 3, -33 + b, GOLD[4]);
  if (!back) arm(1);
}
// ---------------------------------------------------------------- golems: loose stones that hang together by magic
// ---------------------------------------------------------------- elementals
// ---------------------------------------------------------------- beasts on four legs, seen a little from the side even head on
// ---------------------------------------------------------------- creepers
function scorpion(g, id, C) {
  const { s } = g, { side, back, wind, ph, go, k } = s, x0 = side ? -3 : 0, b = wind * 0.4;
  for (const a of [-1, 1]) for (let i = 0; i < 3; i++) { const c = sin((ph * 2 + i / 3 + (a > 0 ? 0.5 : 0)) * TAU) * go, X = x0 + (side ? (i - 1) * 5 + a * 1.5 : a * 11), Y = side ? (a > 0 ? 1 : -4) : -7 + i * 4; g.tube([[x0 + (side ? (i - 1) * 3 : a * 4), -6 + b], [x0 + (side ? (i - 1) * 5 : a * 8), -10 + i + b], [X + c * 1.5, Y - max(0, c)]], 1, C, { tone: a > 0 ? 1 : 2 }); }
  // the tail: beads up and over, the sting whipping forward on a blow
  const whip = k * 5, T = side ? [[-9, -8], [-13, -14], [-12, -21], [-6 + whip * 0.5, -26], [1 + whip, -25 + max(0, k) * 5]] : back ? [[0, -6], [1, -12], [2, -18], [1, -24], [0, -28]] : [[2, -13], [6, -19], [6, -26], [1, -30 + max(0, k) * 2], [-3, -26 + max(0, k) * 9]];
  const tail = () => { let q = []; for (let i = 0; i <= 8; i++) { const u = (i / 8) * (T.length - 1), n = min(T.length - 2, floor(u)), m = mixP(T[n], T[n + 1], u - n); q.push([m[0] + sin((ph - i * 0.06) * TAU) * i * 0.16, m[1] + b]); } for (const [i, [x, y]] of q.entries()) if (i < 8) g.ball(x, y, 3.3 - i * 0.12, 2.9 - i * 0.1, C); const [x, y] = q[8]; g.ball(x, y, 3.1, 2.7, RED, { bias: 0.15 }); const d = side ? 1 : back ? 0 : -0.6; g.tube([[x + d * 2, y + 0.5], [x + d * 5, y + 1.5], [x + d * 5, y + 5]], (u) => 1.3 - u * 0.8, DARK); };
  if (!back) tail();
  for (const [i, w] of (back ? [[2, 5], [1, 6], [0, 6]] : [[0, 6], [1, 6.2], [2, 5.4]])) g.ball(x0 + (side ? -5 + i * 4.6 : 0), (side ? -7 : -11.5 + i * 2.6) + b, side ? 4.2 : w, 4, C);
  const hx = side ? 7 : 0, hy = side ? -7 : back ? -12 : -5; if (!back) { eyes(g, hx - (side ? 1 : 0), hy - 1 + b, 2, 2, 2, INK); g.px(hx - 3, hy - 1 + b, WHITE); g.px(hx + 1, hy - 1 + b, WHITE); g.rect(hx - 2, hy + 2 + b, 4, 1, C[0]); }
  for (const a of [-1, 1]) { const o = 0.8 + max(0, sin((ph + (a > 0 ? 0.3 : 0)) * TAU)) * 1.4 + max(0, -k) * 2, E = side ? [hx + 3, hy + a * 1.5] : [a * 9, hy + (back ? -3 : 1)], H = side ? [hx + 9 + max(0, k) * 3, hy + a * 3 - 1] : [a * 12, hy + (back ? -8 : 2) + max(0, k) * 2]; g.tube([[hx + (side ? 1 : a * 4), hy + b], E, H], 1.5, C); const f = side ? [1, 0] : [0, back ? -1 : 1], n = [f[1], f[0]]; g.ball(H[0], H[1], 3.4, 3.2, C, { bias: 0.1 }); for (const m of [-1, 1]) g.tube([[H[0] + n[0] * m * 2 + f[0], H[1] + n[1] * m * 2 + f[1]], [H[0] + n[0] * m * (2 + o * 0.6) + f[0] * 3.6, H[1] + n[1] * m * (2 + o * 0.6) + f[1] * 3.6], [H[0] + n[0] * m * o * 0.7 + f[0] * 6.6, H[1] + n[1] * m * o * 0.7 + f[1] * 6.6]], (u) => 1.7 - u, C, { tone: m < 0 ? 3 : 2 }); }
  if (back) tail();
}
// ---------------------------------------------------------------- growths, boxes and things with wings
function treant(g, id, C) {
  const { s } = g, { side, back, wind, ph, go, k, seed } = s, x = side ? 1.5 : 0, b = wind * 0.6, L = R("#2a1c44", "#523278", "#7e50a8", "#ac7cd0", "#e0b8f4"), G = R("#4c1450", "#a02c90", "#e85cc8", "#ffa8e4", "#fff0fc");
  const root = (x0, x1, y, o) => g.tube([[x0, -6], [(x0 + x1) / 2, -4 - max(0, sin((ph * 2 + o) * TAU)) * 3 * go], [x1, y]], (u) => 2.8 - u * 2, C); for (const [a, c, y, o] of [[-3, -15, 0, 0], [3, 15, 0, 0.5], [-4, -9, 3, 0.3], [4, 9, 3, 0.8]]) root(a, c, y, o);
  const arm = (a) => { const hit = a > 0 ? k : 0, E = [a * 13, -17 + b - max(0, -hit) * 8], H = [a * 15 + max(0, hit) * 4, -8 + wind * a - (hit < 0 ? -hit * 22 : 0) + max(0, hit) * 3]; g.tube([[a * 8, -21 + b], E, H], (u) => 2.6 - u * 0.9, C, { tone: a < 0 ? 2 : 1 }); const d = hit < -0.4 ? -1 : 1; for (const [u, v] of [[-3, 4], [0, 5.6], [3.4, 4]]) g.tube([H, [H[0] + u, H[1] + v * d]], (q) => 1.2 - q * 0.7, C); g.tube([E, [E[0] + a * 4, E[1] - 4]], (q) => 1.2 - q * 0.6, C); };
  arm(-1); if (back) arm(1); g.tube([[-3, -28 + b], [-11, -36 + b], [-13, -42 + b]], (u) => 2.6 - u * 1.6, C); g.tube([[3, -28 + b], [11, -35 + b], [15, -39 + b]], (u) => 2.6 - u * 1.6, C);
  g.shape([[-7, 0], [-8.4, -3], [-6, -9 + b * 0.5], [-7.4, -17 + b], [-6, -25 + b], [-7, -32 + b], [-2, -30 + b], [0, -33 + b], [3, -30 + b], [7, -32 + b], [6.4, -24 + b], [7.6, -16 + b], [6, -8 + b * 0.5], [8.6, -3], [7, 0], [3, 1.6], [0, 0], [-3, 1.6]], (px, py) => { const v = sin(px * 1.5 + sin(py * 0.3) * 1.8); return v > 0.86 ? C[0] : px < -4 ? C[4] : px < 0 ? C[3] : px < 4 ? C[2] : C[1]; }, C[0]);
  if (!back) { const y = -21 + b, m = 1 + max(0, k) * 2 + (wind + 1) * 0.3; for (const a of [-1, 1]) g.shape([[x + a * 1, y + 0.6], [x + a * 5, y - 2.4], [x + a * 5, y + 1.6], [x + a * 2, y + 2.6]], (px, py) => (py < y + 0.6 ? G[4] : G[3]), INK); g.glow(x, y, 11, G[2], 0.55); g.shape([[x - 5, y + 5.4], [x - 2.6, y + 6.6], [x - 1, y + 5], [x + 1, y + 6.8], [x + 3, y + 5], [x + 5, y + 5.6], [x + 3.4, y + 9 + m], [x + 1, y + 7.8 + m], [x - 1, y + 9.4 + m], [x - 3.6, y + 8 + m]], (px, py) => (abs(px - x) < 2 && py < y + 8 + m ? G[1] : INK), C[0]); }
  leafy(g.p, [[-15, -36, 8, 6], [16, -36, 8, 6], [-8, -42, 9, 7], [9, -42, 9, 7], [0, -40, 9, 8]].map(([u, v, rx, ry]) => [u, v + b, rx, ry]), L, { seed, dx: round(wind * 0.8) }); for (let i = 0; i < 4; i++) { const u = (ph + i / 4) % 1; g.px((rand(i, 1, 4) - 0.5) * 40 + 2 * sin(u * 9), -34 + u * 34, L[3]); g.px((rand(i, 1, 4) - 0.5) * 40 + 2 * sin(u * 9) + 1, -34 + u * 34, L[2]); }
  if (!back) arm(1);
}
function plant(g, id, C) {
  const { s } = g, { side, back, wind, ph, k } = s, sway = sin(ph * TAU) * 1.5, hx = (side ? 5 : 1.5) + sway + (k > 0 ? k * 5 : k * 4), hy = -22 + abs(sway) * 0.4 + max(0, k) * 6 + min(0, k) * 2, F = R("#4c1438", "#94284c", "#d4485c", "#f88478", "#ffc8a4");
  const lf = (a, l, y, o) => { const t = sin((ph + o) * TAU) * 0.8; g.shape([[0, -1], [a * l * 0.4, y - 3.4 + t], [a * l * 0.8, y - 2 + t], [a * l, y + 1.6 + t], [a * l * 0.6, y + 2], [a * l * 0.25, 1.4]], (px, py) => (py < y - 0.6 + t - abs(px) * 0.05 ? C[4] : py < y + 0.8 ? C[3] : C[2]), C[0]); }; lf(-1, 15, -4, 0); lf(1, 15, -4, 0.4); 
  g.tube([[0, -1], [-4, -8], [-3 + sway * 0.4, -14], [hx - 3, hy + 3]], (u) => 2.5 - u * 0.5, C, { band: (d) => (floor(d) % 5 === 4 ? C[1] : 0) }); for (const [x, y, a] of [[-4, -8, -1], [-3.4, -13, 1]]) g.shape([[x + a * 1.4, y - 1.2], [x + a * 5, y - 2.6], [x + a * 1.6, y + 1.2]], BONE[4], C[0]);
  lf(-1, 10, 0, 0.7); lf(1, 10, 0, 0.2);
  if (back) { g.ball(hx, hy, 9, 7.6, C); g.ball(hx, hy - 4, 7, 4, C, { ink: 0 }); return; }
  // two hinged halves, wide open or snapped shut on the blow
  const o = k > 0.3 ? 0.15 : 0.62 + 0.12 * sin(ph * 2 * TAU) + max(0, -k) * 0.3, e = side ? 1 : 0.6, top = [], bot = [], up = 7 + 5 * o, dn = 5 + 4 * o; for (let i = 0; i <= 8; i++) { const a = PI - (i / 8) * PI; top.push([hx + cos(a) * 9.4, hy - sin(a) * up]); bot.push([hx + cos(a) * 9, hy + sin(a) * dn]); }
  g.shape([[hx - 8, hy - 3], ...top.slice(2, 7), [hx + 9, hy - 3], [hx + 9, hy + 3], ...bot.slice(2, 7).reverse(), [hx - 8, hy + 3]], (px, py) => { const v = (px - hx) ** 2 / 40 + (py - hy) ** 2 / 26; return v < 0.5 ? F[0] : py < hy ? F[2] : F[3]; }, C[0]);
  const lipT = top.map(([x, y]) => [x, y]), lipB = bot; g.tube(lipT, 2.2, C, { tone: 3 }); g.tube(lipB, 2.2, C, { tone: 2 });
  for (let i = 1; i < 8; i++) { const [a, b2] = [top[i], bot[i]], c = cos(PI - (i / 8) * PI); g.shape([[a[0] - 1.2, a[1] + 1.4], [a[0] + 1.2, a[1] + 1.4], [a[0] - c * 1.6, a[1] + 5.4]], BONE[4], BONE[1]); if (i % 2) g.shape([[b2[0] - 1.2, b2[1] - 1.4], [b2[0] + 1.2, b2[1] - 1.4], [b2[0] - c * 1.6, b2[1] - 4.6]], BONE[4], BONE[1]); }
  if (o > 0.4) g.tube([[hx - 2, hy + 3], [hx + 2, hy + 4], [hx + 4 * e + sway, hy + dn + 3]], (u) => 1.8 - u * 0.6, F, { tone: 3 }); for (const [a, r] of [[-5, 1.4], [4, 1.6], [0, 1.1]]) g.ball(hx + a, hy - up + abs(a) * 0.35 - 1, r, r * 0.9, F, { ink: 0 });
}
function bee(g, id, C) {
  const { s } = g, { side, back, wind, ph, k } = s, b = sin(ph * 2 * TAU) * 1.6 - 5, lunge = k * 4, flap = floor(ph * 15) % 2, W = R("#5c84a8", "#a0c8dc", "#d4ecf4", "#f4fcff", "#ffffff"), x = side ? 0 : 0, D = R("#1c1424", "#30222c", "#4c3838", "#705850", "#a08878");
  const wingAt = (a, far) => { const u = flap ? -1 : 0.2, X = (side ? -1 + a * 1.5 : a * 3) + lunge * 0.5, Y = -16 + b; const pts = [[X, Y], [X + a * 5 - (side ? 3 : 0), Y - 9 + u * -3], [X + a * 11 - (side ? 5 : 0), Y - 9 + u * -5], [X + a * 12 - (side ? 5 : 0), Y - 4 + u * -4], [X + a * 6, Y - 0.6]]; g.shape(pts, (px, py) => (px + py < X + Y + a * 4 - 8 ? W[4] : W[far ? 1 : 2]), W[0]); g.line(X, Y, X + a * 8 - (side ? 4 : 0), Y - 6 - u * 4, W[1]); };
  if (!back) { wingAt(1, 1); wingAt(-1, 0); }
  const tx = side ? -7 : 0, ty = side ? -8 : back ? -7 : -7; const thx = (side ? 1.5 : 0) + lunge * 0.5, hx = (side ? 7.5 : 0) + lunge, hy = (side ? -15 : back ? -19 : -17) + b;
  const head = () => { g.ball(hx, hy, 5, 4.6, C, { bias: 0.1 }); for (const a of [-1, 1]) { g.tube([[hx + a * 1.6, hy - 4], [hx + a * 3.6 + (side ? 2 : 0), hy - 8], [hx + a * 5.4 + (side ? 2 : 0), hy - 8.6 + wind]], 0.6, D); } if (!back) { const X = hx + (side ? 1 : 0); for (const a of [-1, 1]) { g.ball(X + a * 2.9, hy, 1.7, 2.1, D, { bias: 0.1 }); g.px(X + a * 2.9 - 1, hy - 1, WHITE); g.line(X + a * 1.2, hy - 2.6, X + a * 4.4, hy - 4, INK); } g.rect(X - 1, hy + 3, 2, 1, D[0]); } };
  const abd = () => { g.shape([[tx + (side ? -6 : -1.4), ty + b + (side ? 4 : 7)], [tx + (side ? -3.4 : 1.4), ty + b + (side ? 6 : 7)], [tx + (side ? -9 : 0), ty + b + (side ? 9 : 12)]], BONE[4], D[0]); g.ball(tx, ty + b, side ? 7.4 : 6.6, side ? 6 : 7.6, C, { bias: 0.08, mark: (nx, ny, t) => { const v = side ? nx * 0.86 - ny * 0.5 : ny; return floor(v * 3.4 + 20.2) % 2 ? D[t > 2 ? 2 : 1] : 0; } }); };
  if (back) { head(); g.ball(thx, -13 + b, 5, 4.4, C); abd(); wingAt(1, 1); wingAt(-1, 0); } else { abd(); g.ball(thx, -13 + b, 5.2, 4.6, C, { bias: 0.15, mark: (nx, ny) => ((nx * 7 + ny * 5 + 40 | 0) % 4 === 0 ? C[4] : 0) }); for (const a of [-1, 0, 1]) g.tube([[thx + a * 2.4, -9.6 + b], [thx + a * 3.6 + 0.6, -6 + b + wind * 0.5]], 0.7, D); head(); }
}
function mimic(g, id, C) {
  const { s } = g, { side, back, wind, ph, k, go } = s, open = back ? 1.5 : max(0, 6 + 1.6 * sin(ph * TAU) + max(0, -k) * 6 - max(0, k) * 5.6), hop = -max(0, sin(ph * 2 * TAU)) * 4 * go - max(0, sin(max(0, k) * PI)) * 3, w = side ? 10 : 12, y0 = hop, D = R("#241424", "#3c1c34", "#5c2840", "#8c3c50", "#c06068");
  // body, a dark throat, the lid tipped back on its hinge
  const lid = -13 + y0 - open; if (!back) { g.shape([[-w + 1, lid + 2], [w - 1, lid + 2], [w - 0.4, -9 + y0], [-w + 0.4, -9 + y0]], (px, py) => (py < lid + 4 ? D[0] : D[1]), D[0]); }
  g.slab([[-w, -11 + y0], [w, -11 + y0], [w - 0.8, 0 + y0], [-w + 0.8, 0 + y0]], C, { face: (px, py) => (floor(py - y0 + 40) % 4 === 0 ? C[1] : rand(floor(px / 3), floor((py - y0 + 40) / 4), 5) > 0.6 ? C[3] : C[2]) }); for (const a of [-1, 1]) g.slab([[a * w - a * 4, -11.6 + y0], [a * w + a * 0.4, -11.6 + y0], [a * w - a * 0.4, 0.4 + y0], [a * w - a * 4, 0.4 + y0]], GOLD, { w: 1 });
  g.slab([[-w - 0.6, lid + 1.6], [-w, lid - 4], [-w + 3, lid - 7.6], [w - 3, lid - 7.6], [w, lid - 4], [w + 0.6, lid + 1.6]], C, { tone: 2, face: (px, py) => (floor(py - lid + 40) % 4 === 1 ? C[1] : C[3]) }); for (const a of [-1, 1]) g.slab([[a * (w - 4), lid + 2], [a * (w + 0.8), lid + 2], [a * w, lid - 4], [a * (w - 3), lid - 8], [a * (w - 6), lid - 8]], GOLD, { w: 1 });
  if (back) return; const x = side ? 2 : 0;
  g.ball(x, (lid - 9 + y0) / 2 + 0.5, min(3.6, open * 0.5 + 0.6), min(3.4, open * 0.5), GOLD, { bias: 0.35 }); if (open > 3) { g.rect(x - 0.5 + (side ? 1 : round(sin(ph * TAU))), (lid - 9 + y0) / 2 - 1, 1, 4, INK); g.glow(x, (lid - 9 + y0) / 2, 9, GOLD[3], 0.45); }
  for (let i = 0; i < 6; i++) { const X = -w + 2.6 + i * ((2 * w - 5.2) / 5); g.shape([[X - 1.7, lid + 1.4], [X + 1.7, lid + 1.4], [X, lid + 5]], BONE[4], BONE[0]); if (i < 5) g.shape([[X + 0.6, -10 + y0], [X + 3.8, -10 + y0], [X + 2.2, -13.6 + y0]], BONE[3], BONE[0]); }
  if (k <= 0.3) { const t = sin((ph + 0.2) * TAU) * 1.4; g.tube([[x + 3, -10 + y0], [x + 4, -7 + y0], [x + 5 + t * 0.4, -3 + y0], [x + 8 + t, -0.6 + y0]], (u) => 2.6 - u * 0.8, RED, { tone: 2 }); } else g.gem(0, -6 + y0, 2, RED);
}
function dragon(g, id, C) {
  const { s } = g, { side, back, wind, ph, go, k } = s, fl = sin((ph * 2 + 0.1) * TAU), b = -3 + sin(ph * 2 * TAU - 0.6) * 1.3, M = R("#5c1c30", "#a83c3c", "#e0704c", "#ffa864", "#ffd898"), B = R("#7a4030", "#c08050", "#ecc078", "#ffe4a4", "#fff8d8"), hx = (side ? 6 : 0.6) + k * 2.6, hy = -25 + b + wind * 0.4 + max(0, k) * 2;
  const wings = () => { for (const a of side ? [-1] : [-1, 1]) { const u = fl * 4; wing(g.p, a * s.f, [a * 4 * s.f, -17 + b], [a * 13 * s.f, -28 + b - u], [[a * 24, -25 + b - u * 1.5], [a * 24, -14 + b - u], [a * 17, -9 + b - u * 0.5], [a * 9, -9 + b]].map(([x, y]) => [x * s.f, y]), C, M); } };
  const tail = () => { const t = sin(ph * TAU) * 1.6; g.tube([[-3, -7 + b], [-9, -3 + b], [-15, -4 + b + t], [-18, -9 + b + t]], (u) => 3.2 - u * 2.2, C); g.shape([[-18, -8 + b + t], [-22, -10 + b + t], [-18.6, -15 + b + t], [-15, -10 + b + t]], GOLD[3], C[0]); };
  if (!back) { wings(); tail(); }
  for (const a of [-1, 1]) { const c = sin(ph * 2 * TAU) * a * go; g.ball((side ? a * 2.5 : a * 5) + (side ? c * 2 : 0), -4 + b - max(0, c) * 1.6, 3.6, 4, C, { tone: side && a > 0 ? -1 : 0 }); g.ball((side ? a * 2.5 + 1.6 : a * 5.6) + (side ? c * 2 : 0), -0.6 + b * 0.5 - max(0, c) * 1.6, 3, 1.9, C); }
  g.ball(0, -11 + b, 7.4, 8, C); if (!back) g.ball(side ? 3 : 0.4, -10 + b, side ? 4 : 5, 6.8, B, { ink: 0, mark: (nx, ny) => (floor(ny * 6.8 + 30) % 3 === 0 ? B[1] : 0) }); else for (const y of [-16, -12, -8]) g.shape([[-1.6, y + b], [0, y - 3.4 + b], [1.6, y + b]], GOLD[3], C[0]);
  if (!back) for (const a of side ? [1] : [-1, 1]) g.tube([[side ? 4 : a * 6, -14 + b], [side ? 8 : a * 8.6, -11 + b], [side ? 9 + max(0, k) * 2 : a * 6.4, -8.6 + b - max(0, k) * 3]], (u) => 2 - u * 0.5, C);
  for (const a of [-1, 1]) { g.tube([[hx + a * 4, hy - 4], [hx + a * 7 - (side ? 3 : 0), hy - 8], [hx + a * 7 - (side ? 5 : 0), hy - 12.5]], (u) => 1.9 - u * 1.4, B); g.shape([[hx + a * 6, hy - 1.6], [hx + a * 12 - (side ? 2 : 0), hy - 4 + wind], [hx + a * 9.4, hy], [hx + a * 11, hy + 3 + wind], [hx + a * 5.6, hy + 2.4]], M[2], C[0]); }
  g.ball(hx, hy, 7.6, 6.6, C, { bias: 0.08 }); if (back) { wings(); tail(); return; }
  const X = hx + (side ? 4 : 0.4), jaw = max(0, k) * 3.4; if (jaw > 0.4) g.shape([[X - 4, hy + 4], [X + 4, hy + 4], [X + 3, hy + 6 + jaw], [X - 3, hy + 6 + jaw]], (px, py) => (py > hy + 5 + jaw ? C[2] : FIRE[1]), C[0]); g.ball(X, hy + 3, 4.8, 3.2, C, { bias: 0.22 }); for (const a of [-1, 1]) { g.px(X + a * 2 - 0.5, hy + 1.6, INK); g.rect(X + a * 3 - 0.5, hy + 5, 1, 2, WHITE); }
  for (const a of [-1, 1]) { const E = hx + (side ? 1.6 : 0.4) + a * 3.9; g.rect(E - 1.5, hy - 3, 3, 3, WHITE); g.rect(E - 0.5 + (side ? 0.8 : -a * 0.4), hy - 3, 2, 3, GOLD[2]); g.px(E + (side ? 0.8 : 0), hy - 2, INK); g.line(E - 2, hy - 4 + (a > 0 ? 1 : 0) * 0, E + 1.5, hy - 4, C[0]); } for (const x of [-1.6, 1.6]) g.shape([[hx + x - 1.2, hy - 5.6], [hx + x, hy - 8.6], [hx + x + 1.2, hy - 5.6]], GOLD[3], C[0]);
  if (k > 0.4) { g.flame(X, hy + 14, 3.4, 8, 0.2); g.glow(X, hy + 9, 11, FIRE[3], 0.7); }
}

/** A jelly: a glossy dome that hops, dark at the foot and lit through on the far side, with something of its kind on top. */
function slime(g, id, C) {
  const { s } = g, { side, back, wind, ph, go, k } = s, hop = go ? max(0, sin(ph * 2 * TAU)) : 0, q = wind * 0.05 + (go ? 0.14 * cos(ph * 2 * TAU + 0.6) : 0) - (k < 0 ? k * 0.2 : -k * 0.12);
  const rx = 13.5 * (1 + q), ry = 17 * (1 - q), up = hop * 5 + max(0, k) * 4, y0 = 1 - up, kind = id.split("-")[0], x0 = max(0, k) * (side ? 4 : 0), body = [];
  for (let i = 0; i <= 24; i++) { const a = PI + (i / 24) * PI; body.push([x0 + cos(a) * rx * (1 - 0.1 * sin(a) ** 2), y0 - 6 + sin(a) * (ry - 6)]); }
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * PI; body.push([x0 + cos(a) * rx * 1.05, y0 - 6 + sin(a) ** 0.5 * 6]); }
  if (kind === "crystal") for (const [x, h, w, d] of [[-6, 9, 2, -4], [7, 10, 2.2, 4], [0, 13, 2.8, 0.5]]) g.shard(x0 + x, y0 - ry + 6 + abs(x) * 0.4, w, h, d, ICE);
  if (kind === "red") for (const a of [-1, 1]) g.tube([[x0 + a * 6, y0 - ry + 3], [x0 + a * 9, y0 - ry - 1], [x0 + a * 8, y0 - ry - 5]], (u) => 2.2 - u * 1.6, BONE);
  g.shape(body, (x, y) => {
    const nx = (x - x0) / rx, ny = (y - y0 + ry * 0.45) / (ry * 0.55), d = Math.hypot(nx, ny * 0.96), l = -nx * 0.55 - ny * 0.75;
    if (d > 0.8 && l < -0.1 && y < y0 - 1.5) return C[3];                     // light gathers where it leaves the jelly
    if (y > y0 - 2) return C[1];
    return l > 0.52 ? C[3] : l > -0.3 ? C[2] : C[1];
  }, C[0]);
  // a core, a few bubbles going up, the wet shine
  for (let i = 0; i < 3; i++) { const u = (ph + i / 3) % 1; g.px(x0 + [6, -7, 1][i] + sin(u * TAU), y0 - 3 - u * (ry - 6), C[4]); }
  g.shape([[x0 - rx * 0.66, y0 - ry * 0.5], [x0 - rx * 0.52, y0 - ry * 0.74], [x0 - rx * 0.1, y0 - ry * 0.9], [x0 - rx * 0.3, y0 - ry * 0.72], [x0 - rx * 0.5, y0 - ry * 0.48]], C[4], 0); g.px(x0 - rx * 0.62, y0 - ry * 0.38, C[4]);
  if (kind === "green") { const t = wind * 1.2; g.tube([[x0, y0 - ry + 1], [x0 + 0.6, y0 - ry - 4]], 0.7, MOSS); for (const a of [-1, 1]) g.shape([[x0 + 0.5, y0 - ry - 3.5], [x0 + a * 3, y0 - ry - 7 + a * t * 0.4], [x0 + a * 7, y0 - ry - 6 + a * t], [x0 + a * 4, y0 - ry - 3]], a < 0 ? MOSS[4] : MOSS[3], MOSS[0]); }
  if (kind === "blue") { g.shape([[x0 - 3, y0 - ry + 1.5], [x0 - 1.5, y0 - ry - 3], [x0 + 2 + wind, y0 - ry - 6], [x0 + 2, y0 - ry - 2], [x0 + 4, y0 - ry + 1.5]], (x) => (x < x0 + 0.5 ? C[3] : C[2]), C[0]); g.rect(x0 - 2, y0 - ry + 1.5, 5, 2, C[2]); }
  if (kind === "poison") for (const [x, r, i] of [[-5, 2.2, 0], [1, 3, 0.4], [6, 1.8, 0.7]]) { const u = (ph + i) % 1, e = r * (0.5 + 0.5 * sin(u * PI)); g.ball(x0 + x, y0 - ry + 1.4 + abs(x) * 0.35 - e * 0.5, e, e, MOSS, { bias: 0.2 }); if (u > 0.8) g.px(x0 + x, y0 - ry - 5, MOSS[4]); }
  if (back) return;
  const X = x0 + (side ? 4 : 0), Y = y0 - ry * 0.42, shut = !go && k === 0 && ph > 0.9;
  for (const a of [-1, 1]) { const e = round(X + a * 4.6) - 1; if (shut) { g.rect(e, Y + 1, 3, 1, INK); continue; } g.rect(e, Y - 2, 3, 4, INK); g.px(e, Y - 2, WHITE); g.px(e + 2, Y + 1, C[2]); if (kind === "red" || k) g.line(e - (a > 0 ? 1 : 0), Y - (a < 0 ? 4 : 3), e + 2 + (a < 0 ? 1 : 0), Y - (a < 0 ? 3 : 4), INK); g.rect(e + a * 2, Y + 3, 2, 1, PINK); }
  const m = max(0, k) * 3; if (m > 0.4) g.shape([[X - 3, Y + 2], [X + 3, Y + 2], [X + 2, Y + 4 + m], [X - 2, Y + 4 + m]], (x, y) => (y > Y + 3 + m * 0.6 ? PINK : INK), INK); else { g.rect(X - 1, Y + 3, 2, 1, INK); g.px(X - 2, Y + 2, INK); g.px(X + 1, Y + 2, INK); if (kind === "poison") g.rect(X, Y + 3, 1, 3, MOSS[3]); }
}
/** A toadstool on two stubby feet: a spotted cap with gills beneath, a sour face on the stalk. */
function toadstool(g, id, C) {
  const { s } = g, { side, back, wind, ph, go, k } = s, b = (go ? -abs(sin(ph * 2 * TAU)) * 1.8 : wind * 0.6) - max(0, k) * 2, x = side ? 1 : 0, S = BONE, w = 16 + wind * 0.4 + max(0, k) * 2, y = -17 + b;
  for (const a of [-1, 1]) { const c = sin(ph * 2 * TAU) * a * go; g.ball(a * 4 + (side ? c * 3 : 0) + (side ? 1 : 0), -1.4 - max(0, c) * 2.4, 3.8, 2.6, HIDE); }
  g.shape([[-6, y + 3], [6, y + 3], [7.6, -6 + b], [6, -2 + b * 0.5], [-6, -2 + b * 0.5], [-7.6, -6 + b]], (px, py) => (py < y + 6 ? S[1] : px < -3 ? S[4] : px < 3.6 ? S[3] : S[2]), S[0]);
  for (const a of side ? [1] : [-1, 1]) g.tube([[a * 6.4, -9 + b], [a * 9.6, -7 + b - max(0, k) * 4], [a * 10 + (side ? k * 2 : 0), -4 + b - max(0, k) * 6 + wind]], 1.5, S);
  // gills, then the cap over them
  g.shape([[-w + 2, y + 1], [w - 2, y + 1], [7, y + 5.4], [-7, y + 5.4]], (px) => (floor(px * 0.5 + 60) % 2 ? HIDE[3] : HIDE[2]), C[0]);
  const top = []; for (let i = 0; i <= 20; i++) { const a = PI + (i / 20) * PI; top.push([x + cos(a) * w, y + 1 + sin(a) * 16 * (1 - 0.12 * cos(a) ** 2)]); } top.push([x + w - 1, y + 3], [x + w * 0.5, y + 2], [x, y + 3.4], [x - w * 0.5, y + 2], [x - w + 1, y + 3]);
  g.shape(top, (px, py) => { const nx = (px - x) / w, ny = (py - y) / 16; for (const [a, c, r] of [[-0.42, -0.42, 0.2], [0.12, -0.72, 0.17], [0.5, -0.36, 0.22], [-0.02, -0.18, 0.13], [-0.8, -0.1, 0.12], [0.86, -0.06, 0.1]]) { const d = Math.hypot((nx - a), (ny - c) * 1.1); if (d < r) return d > r - 0.07 && nx - a > 0 ? S[2] : S[4]; } const l = -nx * 0.6 - ny * 0.8; return py > y + 0.6 ? C[1] : l > 0.86 ? C[4] : l > 0.44 ? C[3] : l > 0 ? C[2] : C[1]; }, C[0]);
  if (!back) { const X = side ? 3 : 0, Y = -8 + b; for (const a of [-1, 1]) { const e = round(X + a * 3) - 1; g.rect(e, Y - 1, 2, 3, INK); g.px(e, Y - 1, WHITE); g.line(e - (a > 0 ? 0 : 1), Y - (a < 0 ? 3 : 2), e + 1 + (a > 0 ? 1 : 0), Y - (a < 0 ? 2 : 3), HIDE[1]); } g.rect(X - 1, Y + 3 , 3, 1 + round(max(0, k) * 1.6), INK); g.px(X - 2, Y + 4, INK); g.px(X + 2, Y + 4, INK); }
  for (let i = 0; i < 5; i++) { const u = (ph + i / 5) % 1; g.px(x + (rand(i, 3, 7) - 0.5) * 30 + sin(u * TAU + i) * 2, y - 4 - u * 18 , u < 0.6 ? C[4] : C[3]); }
}
/** A worm reared out of the sand: ringed plates, a pale belly, a round mouth full of teeth. */
function sandWorm(g, id, C) {
  const { s } = g, { side, back, wind, ph, go, k } = s, D = R("#7c5444", "#b88858", "#dcb478", "#f4d89c", "#fff4cc"), F = R("#4a1434", "#902c48", "#d8545c", "#ff9480", "#ffd8b8"), w = (u) => sin((ph * (go ? 2 : 1) - u * 0.5) * TAU);
  g.ball(0, 0, 14, 4.2, D, { mark: (nx, ny) => (Math.hypot(nx, ny) < 0.62 ? D[1] : 0) }); g.ball(-13, -0.6 + 0, 3, 2, D); g.ball(12, 0.6, 3.4, 2, D);
  const P = []; for (let i = 0; i <= 8; i++) { const u = i / 8, reach = k * u * u * (side ? 9 : 3); P.push([(side ? -7 + 14 * u ** 1.6 : sin(u * 3.6 + 0.4) * 3.4 * (1 - u * 0.5)) + w(u) * u * 1.6 + reach, -1 - 26 * u ** 0.86 + max(0, k) * u * u * (side ? 6 : 9), 7.4 + sin(u * PI * 0.9) * 1.8 - (u > 0.85 ? 0.6 : 0)]); }
  for (let i = 0; i < 8; i++) { const [x, y, r] = P[i]; if (i % 2 && i < 8) for (const a of [-1, 1]) g.shape([[x + a * (r - 1.4), y - 2.4], [x + a * (r + 3.6), y - 4], [x + a * (r - 1.4), y + 1]], BONE[a < 0 ? 4 : 2], BONE[0]); g.ball(x, y, r, r * 0.62, C, { bias: 0.06, mark: (nx, ny) => (!back && abs(nx - (side ? 0.55 : 0.04)) < (side ? 0.3 : 0.4) && ny > -0.4 ? (ny > 0.6 ? D[2] : nx < 0 ? D[4] : D[3]) : 0) }); }
  const [x, y] = P[8], o = 1 + max(0, k) * 0.25 + wind * 0.05; if (back) { g.ball(x, y - 1, 9.4, 8, C, { bias: 0.1 }); g.shape([[x - 1.6, y - 6], [x, y - 12], [x + 1.6, y - 6]], BONE[3], BONE[0]); return; }
  const X = x + (side ? 3.4 : 0); g.ball(x, y - 1, 9.6, 8.4, C, { bias: 0.1 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.52, c = cos(a), d = sin(a); g.shape([[X + c * 6 - d * 2.4, y - 1 + d * 5.4 + c * 2.4], [X + c * 11 * o, y - 1 + d * 9.6 * o], [X + c * 6 + d * 2.4, y - 1 + d * 5.4 - c * 2.4]], c + d < 0 ? C[4] : C[3], C[0]); }
  g.ball(X, y - 1, (side ? 5 : 6.4) * o, 6 * o, F, { mark: (nx, ny) => { const d = Math.hypot(nx, ny), t = Math.atan2(ny, nx); return d < 0.42 ? INK : d > 0.66 && floor((t / TAU + 1) * 10) % 2 ? WHITE : d < 0.6 ? F[1] : F[2]; } });
  for (const a of [-1, 1]) { g.ball(x + a * 8, y - 6.6, 1.4, 1.4, FIRE, { bias: 0.4 }); }
}
/** A bat: a round furry body, big ears, skin stretched between the fingers of its wings. */
function bat(g, id, C) {
  const { s } = g, { side, back, wind, ph, k } = s, vamp = id === "vampire-bat", fl = sin(ph * 2 * TAU), y = -19 - fl * 1.6 + max(0, k) * 5, x = (side ? 1 : 0) + k * (side ? 5 : 0), M = vamp ? R("#3c1028", "#5c1838", "#8c2840", "#b84450", "#e07c6c") : R("#241a38", "#54345c", "#8c5074", "#b8748c", "#e0a8ac");
  const wings = () => { for (const a of side ? [1, -1] : [-1, 1]) { const q = side && a > 0 ? 0.6 : 1, X = (v) => (x + a * v * q) * s.f, u = fl * 7; wing(g.p, a * s.f, [X(3), y - 1], [X(12), y - 9 - u], [[X(25), y - 7 - u * 0.9], [X(24), y + 3 - u * 0.4], [X(16), y + 7 - u * 0.1], [X(8), y + 6]], C, M); } };
  if (!back) wings();
  for (const a of [-1, 1]) g.tube([[x + a * 2, y + 6], [x + a * 2.4, y + 9 + wind * 0.4]], 0.9, C);
  g.ball(x, y + 2, 5.4, 5.8, C, { bias: 0.02, mark: (nx, ny, t) => (!back && ny > -0.1 && abs(nx) < 0.55 ? ((floor(nx * 6 + 20) + floor(ny * 5 + 20)) % 3 === 0 ? C[2] : C[3]) : 0) });
  if (vamp && !back) { g.shape([[x - 5, y], [x, y + 3], [x + 5, y], [x + 3, y + 4.6], [x, y + 3.4], [x - 3, y + 4.6]], BONE[4], BONE[1]); g.gem(x, y + 3, 1.6, RED); }
  const hy = y - 4, X = x + (side ? 1.6 : 0);
  for (const a of [-1, 1]) g.shape([[x + a * 1.6, hy - 3.4], [x + a * (vamp ? 5.6 : 6.4), hy - 11 + wind * 0.5], [x + a * 6, hy - 1]], (px, py) => (abs(px - x) < 5.6 && py > hy - 8 && abs(px - x) > 3 && !back ? M[3] : C[a < 0 ? 3 : 2]), C[0]);
  g.ball(x, hy, 6.2, 5.4, C, { bias: 0.12 }); if (back) { wings(); return; }
  for (const a of [-1, 1]) { const e = round(X + a * 2.8) - 1; g.rect(e, hy - 2, 2, 3, vamp ? RED[4] : GOLD[4]); g.px(e + (a < 0 ? 1 : 0), hy - 1, INK); g.line(e - 1 , hy - (a < 0 ? 3 : 2), e + 2, hy - (a < 0 ? 2 : 3), C[0]); g.glow(X + a * 2.8, hy, 4, vamp ? RED[3] : GOLD[3], 0.3); }
  const m = 1 + round(max(0, k) * 2.4); g.px(X - 0.5, hy + 1, INK); g.rect(X - 2, hy + 3, 4, m, INK); g.rect(X - 2, hy + 3, 1, 2, WHITE); g.rect(X + 1, hy + 3, 1, 2, WHITE);
}

const FAMILY = [[/slime$/, slime], [/^mushroom/, toadstool], [/worm$/, sandWorm], [/bat$/, bat], [/^goblin/, goblin], [/^skeleton/, bones], [/^swamp/, swamp], [/^scorpion$/, scorpion],
  [/tree$/, treant], [/plant$/, plant], [/bee$/, bee], [/^mimic/, mimic], [/dragon$/, dragon]];
export function drawEnemy(p, id, C, s) { FAMILY.find(([re]) => re.test(id))[1](rig(p, s), id, C); }
/** How far a row of the body sways, at height u (0 the ground, 1 the crown). */
export const enemyBend = (u, { ph, f, k, go }) => round(0.9 * u * sin((ph - u * 0.22) * TAU) + f * k * 2.4 * u * u + f * go * 0.8 * u);
