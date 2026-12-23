import { duckAsset } from "../_kit/pets.js";

export const meta = {
  name: "Duck", desc: "A mallard paddling and dipping its beak, facing right; flip for left.",
  tags: ["animal", "wildlife", "duck"], size: [48, 48], origin: [24, 37], duration: 2.4, fps: 16, loop: true, bg: "field",
  options: { palette: ["#3a3040", "#6d6470", "#a39aa4", "#cfc7cc", "#ece8f0"], water: true, seed: 1 },
};

export const { draw } = duckAsset(meta);
