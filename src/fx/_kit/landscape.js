import { clamp, fit, mix, noise2, rand } from "../../core/index.js";
import { asset, cacheArt, LEAF, RED, STEEL, WOOD, round, wave } from "./art.js";
import { groundShadow } from "./sprite.js";
import { leafy, limb, stem, tiers } from "./foliage.js";
import { waterGlint } from "./world-terrain.js";

export function pathTile(name, desc, palette, stone = false) {
  return asset({name, desc: desc + " Wandering verges, rounded turns, filleted crossings.",
    tags: ["tile","path"], size:[16,16], origin:[8,12], palette, options:{edges:"EW",corners:["NE","SE","SW","NW"],tileX:0,tileY:0}}, (p, _ph, C, o) => {
    const sides = o.edges.toUpperCase(), open = (k) => sides.includes(k);
    const mortar = mix(C[2],C[1],.44), lip = mix(C[2],C[3],.32), light = mix(C[2],C[4],.24);
    const R = 6, F = 4; // turn radius, crossing fillet
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const X = x + o.tileX * 16, Y = y + o.tileY * 16;
        const d = { N: y, S: 15 - y, E: 15 - x, W: x };
        // distance to the closed sides, rounded where two closed sides meet (the outside of a turn)
        let margin = 16;
        for (const k of "NESW") if (!open(k)) margin = Math.min(margin, d[k]);
        for (const [a, b] of [["N","E"],["E","S"],["S","W"],["W","N"]]) {
          if (!open(a) && !open(b) && d[a] < R && d[b] < R) margin = Math.min(margin, R - Math.hypot(R - d[a], R - d[b]));
          // the inside of a turn or a crossing: both sides open, so the grass corner gets a quarter-round fillet
          // (corners names the corners that are grass; leave out those a wide road covers)
          if (open(a) && open(b) && (o.corners.includes(a + b) || o.corners.includes(b + a)) && d[a] < F && d[b] < F) margin = Math.min(margin, F + 1.2 - Math.hypot(F - d[a], F - d[b]));
        }
        // a worn, wandering verge instead of a ruled line
        const wob = noise2(X / 7, Y / 7, o.seed + 5) * 1.2 + (rand(X, Y, o.seed) > 0.8 ? 0.6 : 0);
        if (margin < 0.6 + wob) continue;
        const row = Math.floor(Y / 4), joint = (X + 3 * (row & 1)) % 7 === 0, v = rand(X, Y, o.seed);
        const color = stone ? (Y % 4 === 3 || joint ? mortar : Y % 4 === 0 ? lip : C[2]) : v > 0.96 ? light : v < 0.05 ? mortar : C[2];
        p.px(x-8, y-12, margin < 1.6 + wob ? C[1] : color);
      }
    }
  });
}

export function cliffTile(name, corner) {
  return asset({name, desc: corner ? "A corner segment with a raised turf lip and two shaded rock faces." : "A repeatable cliff wall with a grassy lip and vertical rock clefts.",
    tags:["cliff","tile","rock"], size:[16,32], origin:[8,24], palette:STEEL}, (p,_ph,C,o) => {
    for (let y = -20; y < 1; y++) {
      for (let x = -8; x < 8; x++) {
        const side = corner && x > 1, top = -18 + (side ? Math.floor((x-1)*0.5) : 0);
        const base = side ? -Math.floor((x-1)*0.5) : 0;
        if (y < top || y >= base) continue;
        if (y < top+4) {
          p.px(x,y,LEAF[y === top ? 3 : y === top+3 ? 0 : 2]);
          continue;
        }
        const seam = ((x+16+Math.floor(y/5)) % 7) === 0;
        const n = rand(x,y,o.seed);
        const band = y === base-1 || seam ? 0 : y % 6 === 0 ? 1 : n > 0.84 ? 3 : 2;
        p.px(x,y,C[clamp(band-Number(side),0,4)]);
      }
    }
  });
}

const pineCanopy = cacheArt(42, 48, -21, -54, (p,C,sway) => {
  for (const [top,w] of [[-32,16],[-38,13],[-44,10],[-51,6]]) {
    const x = sway * (top < -38 ? 1 : 0.5);
    p.poly([[x,top],[x+w-2,top+14],[x+w,top+18],[x+w-4,top+18],[x+w-6,top+21],
      [x-3,top+20],[x-5,top+22],[x-w+4,top+20],[x-w,top+19],[x-w+3,top+16]],C[0]);
    p.poly([[x,top+2],[x+w-2,top+18],[x-w+2,top+18]],C[2]);
    p.poly([[x-1,top+4],[x+2,top+13],[x-w+3,top+17]],C[3]);
    p.line(x-2,top+9,x-5,top+14,C[4]);
    if(w>8){p.line(x-4,top+16,x-8,top+17,C[4]);p.line(x+4,top+14,x+8,top+16,C[1]);}
  }
});

export function treeAsset(name, type, palette) {
  return asset({name, desc: {oak:"A broad oak with a forked trunk and swaying clustered foliage, lit from the top left.",
    pine:"A tall pine with three scalloped tiers of evergreen needles.", cherry:"A cherry tree with spring blossoms or ripe fruit in its swaying canopy."}[type],
    tags:["tree",type,"foliage"], size:[48,64], origin:[24,54], palette, options:{fruit:true}}, (p,ph,C,o)=>{
    const sway = Math.round(wave(ph) * 1.1);
    groundShadow(p,0,-1,12,3.4);
    if (type === "pine") {
      stem(p,WOOD,{top:-10,w:5});
      tiers(p,[[-53,-39,7],[-46,-27,11],[-37,-9,15]],C,{dx:sway,seed:o.seed});
      return;
    }
    stem(p,WOOD,{top:-24,w:7,bend:-1});
    limb(p,WOOD,-1,-15,-9+sway,-26,3);
    limb(p,WOOD,1,-18,9+sway,-28,3);
    const blobs = [[-11,-29,8,7],[11,-30,8,7],[-6,-39,10,8],[6,-38,10,8],[0,-31,11,8],[0,-44,8,6]];
    const dots = type === "cherry" ? [[-12,-31],[-7,-40],[3,-42],[11,-33],[2,-30],[-3,-27],[8,-38],[-1,-36]] : null;
    leafy(p,blobs.map(([x,y,rx,ry])=>[x,y,rx,ry]),C,{seed:o.seed,dx:sway,dots,
      dotColor: o.fruit ? RED[2] : C[4], dotLight: o.fruit ? RED[4] : null});
  });
}

export function stream(p, ph, C, o) {
  const S = fit(o.bank,5);
  for (let y=0;y<16;y++) {
    for (let x=0;x<16;x++) {
      const across=o.facing==="east-west"?y:x, along=o.facing==="east-west"?x:y;
      const a=along+o.tileOffset*16, d=Math.min(across,15-across);
      const meander=wave((a+0.5)/16,1)*0.8;
      if (d < 0.7 - meander) continue;
      if (d<2) {p.px(x-8,y-12,S[d===0?3:1]);continue;}
      const crest=waterGlint(across,a,ph,o.seed);
      p.px(x-8,y-12,C[d===2 ? 1 : crest ? 3 : 2]);
    }
  }
}
