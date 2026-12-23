import { asset, GOLD, RED, WOOD, wave } from "../_kit/art.js";
import { groundShadow } from "../_kit/sprite.js";

// cracks that run through the crust, molten beneath it
const CRACKS = [[[-8, -8], [-5, -10], [-1, -8], [3, -11], [7, -9]], [[-1, -8], [0, -5], [-2, -3]], [[3, -11], [4, -14], [2, -16]]];

export const { meta, draw } = asset({
  name: "Meteorite", desc: "A charred meteorite sunk in its impact crater, molten cracks glowing through the crust and smoke rising.",
  tags: ["resource", "meteorite", "mining"], size: [32,32], origin: [16,24],
  fps: 12, duration: 2.5, palette: ["#16141f","#26222f","#3c3444","#5a4c5c","#8a7482"],
}, (p, phase, C) => {
  groundShadow(p, 0, 0, 14, 3.2);
  // the crater: a scorched bowl with a lip of thrown earth and a few clods
  p.ellipse(0, -1, 14, 4.4, WOOD[0]);
  p.ellipse(0, -1.4, 12, 3, C[1]);
  p.polyline(Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.1 + i * 0.1); return [Math.cos(a) * 13.5, -1 + Math.sin(a) * 4.2]; }), WOOD[2]);
  for (const [x, y] of [[-13, -3], [12, -4], [-9, 1], [10, 1]]) p.px(x, y, WOOD[1]);
  // the rock, pitted and charred, lit from the upper left
  p.poly([[-11,-5],[-8,-13],[-2,-18],[6,-17],[11,-12],[12,-6],[7,-2],[-5,-1]], C[0]);
  p.poly([[-10,-6],[-7,-13],[-2,-17],[5,-16],[9,-12],[11,-6],[4,-3],[-3,-2]], C[2]);
  p.poly([[-8,-11],[-2,-17],[5,-16],[8,-13],[3,-12],[-3,-11]], C[3]);
  p.line(-5, -15, -1, -17, C[4]);
  for (const [x, y, r] of [[-5, -13, 1.4], [6, -6, 1.6], [8, -13, 1]]) p.ellipse(x, y, r, r * 0.7, C[1]);
  // the molten cracks breathe: brighter, then dimmer
  const heat = 0.65 + 0.35 * wave(phase);
  for (const crack of CRACKS) { p.polyline(crack, RED[2]); p.polyline(crack, GOLD[3], heat); }
  for (const [x, y] of [[-1, -8], [3, -11]]) { p.px(x, y, GOLD[4]); p.glow(x, y, 6, RED[3], heat * 0.35); }
  // smoke wisps curling up off the hot rock
  for (let i = 0; i < 2; i++) {
    const u = (phase + i / 2) % 1, x = (i ? 4 : -3) + Math.sin(u * 6 + i) * 1.5, y = -17 - u * 5;
    p.ellipse(x, y, 1.4 + u * 1.5, 1 + u, C[4], 0.35 * (1 - u));
  }
});
