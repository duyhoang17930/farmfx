import { hex } from "../../core/index.js";
import { wave } from "../_kit/art.js";
import { tree } from "../_kit/tree-crowns.js";

// A stand of bamboo: six culms of differing age (the young ones greener, the old ones yellowed), each lit on the
// left with a swollen node every few pixels, and fans of lance-shaped leaves drooping out from the upper nodes.
const OLD = ["#2f3a28", "#5e6a3a", "#8f9a4e", "#bcc26a", "#e2e2a0"].map(hex);
const CULMS = [[-9, -14, 38, 0], [9, 15, 35, 1], [-4, -8, 48, 0], [4, 7, 51, 0], [0, 2, 30, 1], [-12, -16, 26, 1]];

function blade(p, x, y, dir, len, C, lift) {
  // a lance leaf: narrow at the node, widest a third along, tapering to a drooping tip
  const ex = x + dir * len, ey = y + lift, mx = x + dir * len * 0.35, my = y + lift * 0.3;
  p.poly([[x, y], [mx, my - 1.6], [ex, ey], [mx, my + 1.6]], C[0]);
  p.poly([[x + dir * 0.6, y], [mx, my - 0.8], [ex - dir, ey], [mx, my + 0.6]], C[3]);
  p.line(x + dir, y, ex - dir * 2, ey, C[2]);
}

export const { meta, draw } = tree("Bamboo tree", "A stand of six segmented bamboo culms with fans of drooping leaves.",
  ["#203a2a", "#356040", "#56894c", "#86b25e", "#c4d987"], (p, phase, C) => {
    for (const [x, tip, h, old] of CULMS) {
      const K = old ? OLD : C, sway = wave(phase, 1, x * 0.04) * 1.4 * (h / 48);
      const at = (y) => x + (tip + sway - x) * y / h;
      p.beam(x, 0, at(h), -h, 5, K[0]);
      p.beam(x, -1, at(h), -h + 1, 3, K[2]);
      p.line(x - 1, -1, at(h) - 1, -h + 1, K[3]);
      for (let y = 6; y < h - 1; y += 6) { // nodes
        p.line(at(y) - 2, -y, at(y) + 2, -y, K[0]);
        p.px(at(y) - 1, -y - 1, K[4]);
      }
      // leaf fans at the top and at two nodes below it
      for (const [k, n] of [[h - 1, 4], [h - 7, 3], [h - 13, 2]]) {
        if (k < 14) continue;
        const nx = at(k), ny = -k;
        for (let j = 0; j < n; j++) {
          const dir = (j + x) % 2 ? 1 : -1, len = 7 + (j % 2) * 3 + n;
          blade(p, nx, ny, dir, len, C, 2 + j * 1.5 + Math.round(wave(phase, 1, x + j) * 1));
        }
      }
    }
  });
