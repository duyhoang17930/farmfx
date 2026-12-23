import { hex } from "../../core/index.js";
import { GOLD, wave } from "../_kit/art.js";
import { tree } from "../_kit/tree-crowns.js";
import { Layer } from "../_kit/sprite.js";

const crownLayer = new Layer(72, 52), OUT = hex("#16261c");

// A palm the way pixel artists draw one: a curved trunk of stacked rings, light on the left; fronds as arching
// midribs combed with leaflets that hang from both sides and shorten to the tip, back fronds darker, a cluster of
// coconuts where they meet.
const RING = ["#3d2b26", "#6a4a36", "#93704d", "#b8956a", "#d9bd8c"].map(hex);
const FRONDS = [ // tip x, tip y, arch (how far the midrib bows up), back
  [-11, -51, 4, 1], [13, -50, 4, 1], [-24, -43, 6, 1], [26, -42, 6, 1],
  [-25, -29, 8, 0], [26, -28, 8, 0], [-15, -23, 7, 0], [17, -22, 7, 0], [3, -52, 2, 0],
];
const bez = (a, c, b, u) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * c + u * u * b;

export const { meta, draw } = tree("Palm", "A leaning tropical palm with a ringed trunk, combed fronds and coconuts.",
  ["#24452f", "#36703c", "#53964a", "#80bf5c", "#c2e07c"], (p, phase, C) => {
    const sway = wave(phase) * 1.4, tx = 4 + Math.round(sway), ty = -39;
    // the trunk: rings from the root up a gentle curve, tapering
    for (let i = 0; i <= 15; i++) {
      const u = i / 15, x = bez(-4, -7, tx, u), y = bez(0, -24, ty + 2, u), w = 3.4 - u * 1.3;
      p.ellipse(x, y, w + 1, 2.2, RING[0]);
      p.ellipse(x, y, w, 1.6, i % 2 ? RING[2] : RING[3]);
      p.line(x - w + 0.5, y, x - w * 0.2, y, RING[4]);
      p.px(x + w - 0.5, y + 0.5, RING[1]);
    }
    // the fronds on their own layer, back ones first, then one dark rim round the whole crown
    const q = crownLayer.begin(-36, -64);
    for (const back of [1, 0]) for (const [fx, fy, arch, b] of FRONDS) {
      if (b !== back) continue;
      const ex = fx + sway * (fy < -45 ? 1.4 : 1), ey = fy + Math.round(wave(phase, 1, fx / 60));
      const cx = (tx + ex) / 2, cy = Math.min(ty, ey) - arch;
      const K = back ? [C[0], C[1], C[2]] : [C[1], C[2], C[3]], hi = back ? C[2] : C[4];
      const n = 12;
      for (let k = 1; k <= n; k++) {
        const u = k / n, x = bez(tx, cx, ex, u), y = bez(ty, cy, ey, u);
        const dx = bez(tx, cx, ex, u + 0.01) - x, dy = bez(ty, cy, ey, u + 0.01) - y, len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len, L = 5 * Math.sin(Math.PI * Math.min(1, u * 1.15)) + 1;
        // leaflets on both sides of the midrib, drooping
        q.line(x, y, x + nx * L, y + ny * L + L * 0.55, K[0]);
        q.line(x, y, x - nx * L, y - ny * L + L * 0.55, K[1]);
        if (k % 2) q.line(x, y, x - nx * L * 0.7, y - ny * L * 0.7 + L * 0.4, K[2]);
      }
      for (let k = 0; k < n; k++) { // the midrib, lit along its top
        const u0 = k / n, u1 = (k + 1) / n;
        q.line(bez(tx, cx, ex, u0), bez(ty, cy, ey, u0), bez(tx, cx, ex, u1), bez(ty, cy, ey, u1), k < n * 0.6 ? hi : K[2]);
      }
    }
    crownLayer.outline(OUT);
    crownLayer.draw(p, 0, 0);
    // coconuts tucked under the crown
    for (const [x, y] of [[-3, 1], [2, 2], [-0.5, 4]]) {
      p.ellipse(tx + x, ty + y, 2.6, 2.4, RING[0]);
      p.ellipse(tx + x - 0.3, ty + y - 0.3, 2, 1.8, GOLD[1]);
      p.px(tx + x - 1, ty + y - 1, GOLD[3]);
    }
  });
