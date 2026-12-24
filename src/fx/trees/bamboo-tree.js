import { hex } from "../../core/index.js";
import { wave } from "../_kit/art.js";
import { Layer } from "../_kit/sprite.js";
import { tree } from "../_kit/tree-crowns.js";

// A stand of bamboo: five culms of differing age (the young ones greener, the old ones yellowed), lit on the left,
// with a swollen node every few pixels. The leaves hang in sprays off the upper nodes, a few long ones to a spray
// with air between the sprays, and one dark rim runs round everything.
const OLD = ["#3a3a24", "#767a3c", "#a8a850", "#d0ca70", "#f0e8a8"].map(hex), layer = new Layer(76, 72);
const CULMS = [[8, 13, 34, 1, 1], [-3, -8, 47, 0, 1], [-9, -16, 36, 1, 0], [4, 6, 49, 0, 0], [0, 0, 27, 0, 0]]; // root x, tip x, height, old, behind

export const { meta, draw } = tree("Bamboo tree", "A stand of segmented bamboo culms with sprays of long hanging leaves.",
  ["#1f3a2c", "#33683c", "#54964a", "#8cc25c", "#d4ea90"], (p, phase, C) => {
    const q = layer.begin(-38, -66);
    for (const [x, tip, h, old, back] of CULMS) {
      const K = old ? OLD : C, sway = wave(phase, 1, x * 0.03) * 1.6 * (h / 50), at = (y) => x + (tip - x + sway) * (y / h) ** 1.4;
      for (let y = 0; y <= h; y++) {
        const X = Math.round(at(y)), n = y % 8, d = back ? 1 : 0;
        q.px(X - 2, -y, K[0]); q.px(X + 2, -y, K[0]);
        q.px(X - 1, -y, K[n === 0 ? 1 : 4 - d]); q.px(X, -y, K[n === 0 ? 1 : 3 - d]); q.px(X + 1, -y, K[n === 0 ? 1 : 2 - d]);
        if (n === 1) { q.px(X - 1, -y, K[4]); q.px(X, -y, K[4 - d]); }
      }
      for (let i = 1; i < 5; i++) q.px(at(h) + (tip > 0 ? 0.3 : -0.3) * i, -h - i, C[i > 2 ? 4 : 3]); // the furled tip
      for (const [k, dir, n] of [[h, 1, 3], [h, -1, 3], [h - 13, x < 2 ? -1 : 1, 3]]) {
        if (k < 18) continue;
        for (let j = 0; j < n; j++) {
          // each leaf leaves the node flat and droops, three px deep at its widest
          const len = 9 + ((j * 5 + k) % 4), fall = 1 + j * 4 + wave(phase, 1, x * 0.05 + j * 0.12), X0 = at(k) + dir, Y0 = -k + 1;
          for (let i = 0; i <= len; i++) {
            const u = i / len, X = X0 + dir * i * (1 - j * 0.17), Y = Y0 + fall * u * u + j * 0.6 - (k === h ? [5, 3, 1][j] : 2 - j) * Math.sin(Math.PI * u * 0.75), w = u < 0.15 || u > 0.8 ? 0 : 1;
            q.px(X, Y, C[back ? 2 : u > 0.75 ? 2 : j === 0 ? 4 : 3]); if (w) q.px(X, Y + 1, C[back ? 1 : 2]);
          }
        }
      }
    }
    layer.outline(C[0]);
    layer.draw(p, 0, 0);
  });
