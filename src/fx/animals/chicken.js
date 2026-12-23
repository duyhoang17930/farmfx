import { henAsset } from "../_kit/pets.js";

export const meta = {
  name: "Chicken",
  desc: "A hen, side-facing (flip for left), knee-high to the farmer: she pecks three times, flaps and blinks.",
  tags: ["animal", "chicken", "hen", "bird", "peck", "farm", "loop"],
  size: [48, 48],
  origin: [20, 36],
  duration: 3.2,
  loop: true,
  fps: 30,
  bg: "field",
  options: {
    palette: ["#2a2230", "#5c5266", "#9c92a4", "#cdc6d2", "#ece8f0", "#ffffff"],
    comb: ["#5a0e14", "#b0202a", "#e8423c", "#ff7a66"],
    beak: ["#6a3a0a", "#d88a1a", "#ffc23a", "#ffe48a"],
    seed: 1,
  },
};

export const { draw } = henAsset(meta);
