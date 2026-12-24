import { hex, ramp } from "../../core/index.js";
import { GOLD, STEEL, WOOD } from "./art.js";
import { groundShadow } from "./sprite.js";

// The farmhand: a wide straw hat with a leather band and a sprig of green tucked in it, dark hair under the brim, a
// navy tunic flaring over the thighs with a V of shirt at the neck, a leather pauldron and belt, a short crimson
// cape clasped in gold that swings with the stride, leather boots, and a sickle slung across the back.
// Side pixels face right and are mirrored for left.
const HEAD = {
  down: [
    ".....ooooo.....", "....oyYYYYo.g..", "...oyYYYYYYogG.", "...orrrrrrGo...", "ooyyYYYYYYYYyoo",
    "oyyyyyyyyyyyyyo", ".oKKKKKKKKKKKo.", ".oKKkFKKKFkKKo.", ".oKSFeFFFeFSKo.", ".oKSFeFFFeFSKo.",
    "..oKSbFFFbSKo..", "...ooSSSSSoo...", ".....ooooo.....",
  ],
  up: [
    ".....ooooo.....", "..g.oyYYYYo....", ".GgoyYYYYYYo...", "...oGrrrrrro...", "ooyyYYYYYYYYyoo",
    "oyyyyyyyyyyyyyo", ".oKKKKKKKKKKKo.", ".oKKkKKKKKkKKo.", ".oKKKkKKKkKKKo.", ".oKkKKKKKKKkKo.",
    "..oKKkKKKkKKo..", "...oKKKKKKKo...", "....ooooooo....",
  ],
  right: [
    "....ooooo......", "...oyYYYYo.....", ".GoyYYYYYYo....", "gGorrrrrrro....", "ooyyYYYYYYYYyoo",
    "oyyyyyyyyyyyyyo", ".oKKKKKKKkKKo..", ".oKKKKKKkFKFo..", ".oKKKKKKFFFeFo.", "..oKKKKKSFFeFFo",
    "..oKKKKSSFbFFo.", "...oKKoSSSSSo..", "......ooooo....",
  ],
};
const HOOD = ["#2a2133", "#c9984a", "#f2cf7a", "#dc9170", "#f6bd8b"]; // outline, straw shade, straw, skin shade, skin
const HAIR = ramp(["#3b2c35", "#5a4048"]);
const BAND = hex("#6b4a35"), SPRIG = [hex("#4f7a3a"), hex("#8cc255")];
export const WINDKEEPER = ["#243848", "#386879", "#6fb0aa", "#db9067", "#ffd3a1"];
const COAT = ramp(["#1e2434", "#2c3f58", "#3d5f78", "#5b88a0", "#8cc0c8"]);
const PANTS = ramp(["#2b2230", "#4a3a3a", "#6b5246"]);
const SCARF = ramp(["#5a2430", "#a8343a", "#d8503f", "#ff8a5a"]);
const CAPE = ramp(["#2e1420", "#5e2030", "#8e2e38", "#bb4440"]);
const SHIRT = ramp(["#b3a090", "#efe2c4"]);
const eye = hex("#2a2133"), SHINE = hex("#fff6e8"), BLUSH = hex("#ea8f7c"), MOUTH = hex("#a8584e");

const KEEPER_HEAD = {
  down: [
    ".........ww......", ".....oooowW......", "....oHHHHow......", "...oHHHHHHoo.....",
    "..oHHHHHhhHho....", ".oHHHHhhhHHhho...", "oHHHhhhhhhhHHhoo.",
    "oLLLllLLLLLLLllo.", ".oooBBMBBMBBooo..", "..oBBSFFFFFFFSo..",
    "..oBSeFFFFeFSo...", "...oSFRFFRFFo....", "....oSSSSSSo.....", ".....oooooo......",
  ],
  up: [
    ".........ww......", ".....oooowW......", "....oHHHHow......", "...oHHHHHHoo.....",
    "..oHHHHHhhHho....", ".oHHHHhhhHHhho...", "oHHHhhhhhhhHHhoo.",
    "oLLLllLLLLLLLllo.", ".oooLLLllLLLooo..", "..oMMMLLMMMBBo...",
    "..oBMMMMMMMMBo...", "...oBBMRRMMBo....", "....oBBBBBBo.....", ".....oooooo......",
  ],
  right: [
    "......ww.........", "....oowW.........", "...oHHowooo......", "..oHHHHHHHHo.....",
    ".oHHHHHHHHhhoo...", ".oHHHHHHhhhhhoo..", "oHHHhhhhhhhhhhoo.",
    "oLLLLllllLLLLLLo.", ".ooLoooBBBFFoo...", "..oMMBBSFFFFFo...",
    "..oBMMBBSFeFFo...", "...oMMBBSFRFSo...", "....oBBSFFFFo....", "......oooooo.....",
  ],
};
const KEEPER_HAT = ramp(["#615444", "#b7894f", "#d8a961", "#efd388", "#f5e5ab"]);
const KEEPER_COAT = ramp(["#304850", "#3c6473", "#508990", "#80b9b6", "#b3d8c6"]);
const KEEPER_PANTS = ramp(["#3b3849", "#54566b", "#70798e"]);
const KEEPER_SCARF = ramp(["#683a52", "#a25067", "#dd746c", "#ffa284"]);
const KEEPER_FEATHER = ramp(["#527d79", "#dcf5d9"]);
const KEEPER_HAIR = ramp(["#653937", "#92503e", "#c4794e"]);

const WALK = [
  { feet: [-2, 0], sideFeet: [-2, 2], arms: 2, bob: 0 },
  { feet: [-3, 0], sideFeet: [0, 1], arms: 1, bob: -1 },
  { feet: [0, -2], sideFeet: [2, -2], arms: -2, bob: 0 },
  { feet: [0, -3], sideFeet: [1, 0], arms: -1, bob: -1 },
];
const STAND = { feet: [0, 0], sideFeet: [0, 0], arms: 0, bob: 0 };

export function explorer(p, palette, facing, { step = -1, bob = 0, lean = 0, hand, tool, tip, shadow = true, outfit, scythe = true } = {}) {
  const keeper = outfit === "windkeeper";
  const coat = keeper ? KEEPER_COAT : COAT;
  const pants = keeper ? KEEPER_PANTS : PANTS;
  const scarf = keeper ? KEEPER_SCARF : SCARF;
  const mirrored = facing === "left";
  const view = mirrored ? "right" : facing;
  const side = view === "right";
  const back = view === "up";
  const motion = WALK[step] ?? STAND;
  const yy = bob + motion.bob;
  const upper = yy + Number(keeper);
  const x = (value) => mirrored ? -value : value;
  const rect = (left, top, w, h, color) => p.rect(x(mirrored ? left + w - 1 : left), top, w, h, color);
  const line = (a, b, color) => p.line(x(a[0]), a[1], x(b[0]), b[1], color);
  const poly = (points, color) => p.poly(points.map(([px, py]) => [x(px), py]), color);
  const shoulder = [lean + (side ? -1 : 4 + Number(keeper)), upper - 10];
  const grip = hand ?? [shoulder[0] + (side ? motion.arms : 2), yy - 6 - (side ? 0 : motion.arms)];
  const far = [lean + (side ? 3 : -4 - Number(keeper)), upper - 10];
  const arm = (start, end, near) => {
    line(start, end, coat[0]);
    line([start[0] - 1, start[1]], [end[0] - 1, end[1]], coat[near ? 3 : 1]);
    if (keeper) rect(end[0] - 1, end[1] - 1, 2, 1, coat[4]);
    rect(end[0] - 1, end[1], 2, 2, palette[near ? 4 : 3]);
  };
  const heldTool = () => {
    const dx = tip[0] - grip[0], dy = tip[1] - grip[1];
    const length = Math.hypot(dx, dy);
    const along = [dx / length, dy / length], across = [-along[1], along[0]];
    const at = (a, b) => [tip[0] + a * along[0] + b * across[0], tip[1] + a * along[1] + b * across[1]];
    const blade = (points, color) => poly(points.map(([a, b]) => at(a, b)), color);
    line([grip[0] - 2 * along[0], grip[1] - 2 * along[1]], tip, WOOD[0]);
    line(grip, tip, WOOD[3]);
    if (tool === "axe") {
      blade([[-2, -2], [1, -2], [3, 1], [3, 4], [0, 5], [-2, 2]], STEEL[0]);
      blade([[-1, 0], [1, 0], [2, 2], [2, 4], [0, 4]], STEEL[3]);
      line(at(2, 2), at(1, 4), STEEL[4]);
    } else if (tool === "pickaxe") {
      blade([[-3, -5], [0, -4], [2, -1], [2, 2], [0, 5], [-3, 6], [-1, 2], [-1, -2]], STEEL[0]);
      line(at(-2, -4), at(1, -1), STEEL[3]);
      line(at(1, -1), at(1, 2), STEEL[4]);
      line(at(1, 2), at(-2, 5), STEEL[3]);
    } else if (tool === "hammer") {
      // a blocky head across the handle: a flat striking face one end, a split claw the other
      blade([[-1.5, -3], [2, -3], [2, 2], [-1.5, 2]], STEEL[0]);
      blade([[-0.5, -2], [1, -2], [1, 1], [-0.5, 1]], STEEL[2]);
      line(at(1, -2), at(1, 1), STEEL[4]);
      line(at(0, 2), at(-1.5, 5), STEEL[1]); line(at(1, 2), at(0.5, 5), STEEL[1]);
    } else if (tool === "hoe") {
      // a flat blade set square to the handle, its edge turned down to the soil
      line(at(0, 0), at(0, 2), STEEL[1]);
      blade([[-1.5, 2], [2.5, 2], [3, 6], [-1.5, 6]], STEEL[0]);
      blade([[-0.5, 3], [1.5, 3], [2, 5], [-0.5, 5]], STEEL[2]);
      line(at(-1.5, 6), at(3, 6), STEEL[4]);
    } else if (tool === "shovel") {
      // a spade blade running on from the handle, shoulders square, the tip pointed
      blade([[-1, -2.5], [3.5, -3], [6.5, 0], [3.5, 3], [-1, 2.5]], STEEL[0]);
      blade([[0, -1.5], [3.5, -2], [5.5, 0], [3.5, 2], [0, 1.5]], STEEL[2]);
      line(at(0.5, -1), at(4, -1), STEEL[4]); line(at(-1, 0), at(0, 0), WOOD[1]);
      line(at(-12.5, -1.5), at(-12.5, 1.5), WOOD[3]);
    } else {
      blade([[-4,-2],[0,-3],[3,0],[0,3],[-4,2]],STEEL[0]);
      line(at(-2,-1),at(2,0),STEEL[4]);
      line(at(0,-2),at(0,2),STEEL[2]);
    }
  };

  if (shadow) groundShadow(p, 0, keeper ? 1 : 0, keeper ? 7 : 6.5, 2, keeper ? 0.75 : 1);
  const swing = step === 1 ? 1 : step === 3 ? -1 : 0;
  if (!keeper && !back) { // the cape, behind everything else
    if (side) {
      poly([[lean - 4, upper - 12], [lean, upper - 12], [lean - 1, yy - 2], [lean - 6 - swing, yy - 1], [lean - 7 - swing, yy - 3]], CAPE[0]);
      poly([[lean - 3, upper - 11], [lean - 1, upper - 11], [lean - 2, yy - 3], [lean - 5 - swing, yy - 2], [lean - 6 - swing, yy - 4]], CAPE[1]);
      line([lean - 3, upper - 9], [lean - 5 - swing, yy - 3], CAPE[2]);
    } else {
      poly([[lean - 5, upper - 12], [lean + 5, upper - 12], [lean + 7, yy - 4], [lean - 7, yy - 4]], CAPE[0]);
      line([lean - 6, yy - 9], [lean - 6, yy - 5], CAPE[2]);
    }
  }
  if (scythe && !keeper && !side && !back) { // the big scythe carried on the back over the right shoulder: the snath rises past
    // the side of the head and the blade curls back over the crown of the hat
    line([lean + 5, yy - 6], [lean + 8, yy - 23], WOOD[0]); line([lean + 6, yy - 6], [lean + 9, yy - 23], WOOD[0]);
    line([lean + 6, yy - 7], [lean + 8, yy - 22], WOOD[3]);
    rect(lean + 7, yy - 25, 3, 2, STEEL[1]); p.px(x(lean + 9), yy - 25, STEEL[3]);
    poly([[lean + 10, yy - 25], [lean + 7, yy - 28], [lean + 2, yy - 29], [lean - 3, yy - 27.5], [lean - 6, yy - 24], [lean - 2, yy - 26], [lean + 3, yy - 26.5], [lean + 8, yy - 24]], STEEL[0]);
    poly([[lean + 8, yy - 25.5], [lean + 6, yy - 27.4], [lean + 2, yy - 28], [lean - 3, yy - 26.6], [lean + 2, yy - 27], [lean + 6, yy - 26]], STEEL[2]);
    line([lean + 5, yy - 28], [lean - 1, yy - 27.8], STEEL[4]);
  }
  arm(far, [far[0] - (side ? motion.arms : 1), yy - 6 + (side ? 0 : motion.arms)], false);
  for (let i = 0; i < 2; i++) {
    const foot = side ? -2 + i * 3 + motion.sideFeet[i] : -4 + i * 5;
    const lift = motion.feet[i];
    rect(foot, lift - 6, 3, 6, pants[i === 0 ? 1 : 2]);
    if (keeper) {
      rect(foot + Number(side), lift - 2, side ? 4 : 3, 2, pants[0]);
      rect(foot + Number(side), lift - 2, 2, 1, WOOD[2]);
    } else { // leather boots with a turned cuff
      rect(foot, lift - 3, 3, 3, WOOD[0]);
      rect(foot + Number(side), lift - 2, side ? 4 : 3, 2, WOOD[1]);
      rect(foot, lift - 3, 3, 1, WOOD[3]);
      if (i === 1 || side) rect(foot + Number(side), lift - 2, 1, 1, WOOD[2]);
    }
  }
  const shoulderWidth = keeper ? 5 : 4, coatWidth=keeper?6:5;
  if (keeper) {
    poly([[lean - shoulderWidth, upper - 12], [lean + shoulderWidth, upper - 12], [lean + coatWidth, yy - 5],
      [lean + 3, yy - 3], [lean - 4, yy - 4], [lean - coatWidth, yy - 6]], coat[0]);
    rect(lean - 3, upper - 11, 9, 5, coat[2]);
    rect(lean - 3, upper - 11, 2, 4, coat[3]);
  } else { // a tunic that flares over the thighs
    poly([[lean - 4, upper - 12], [lean + 4, upper - 12], [lean + 5, yy - 7], [lean + 6, yy - 3], [lean - 6, yy - 3], [lean - 5, yy - 7]], coat[0]);
    rect(lean - 3, upper - 11, 7, 6, coat[2]);
    rect(lean - 5, yy - 6, 11, 2, coat[2]);
    rect(lean - 3, upper - 11, 2, 5, coat[3]); rect(lean - 5, yy - 6, 2, 2, coat[3]);
    rect(lean + 3, upper - 10, 1, 4, coat[1]); rect(lean + 4, yy - 6, 1, 2, coat[1]);
    if (!side && !back) { // the coat split at the front shows its dark lining, its edges trimmed in gold
      poly([[lean - 0.5, yy - 7], [lean + 0.5, yy - 7], [lean + 2, yy - 3], [lean - 2, yy - 3]], CAPE[0]);
      line([lean - 1, yy - 7], [lean - 2, yy - 4], GOLD[2]); line([lean + 1, yy - 7], [lean + 2, yy - 4], GOLD[3]);
      line([lean, upper - 10], [lean, yy - 8], GOLD[2]);
    }
    if (!back) { rect(lean - 6, yy - 3, 4, 1, GOLD[1]); rect(lean + 3, yy - 3, 3, 1, GOLD[1]); }
    if (!back) { // a V of shirt at the neck
      const vx = side ? lean + 2 : lean;
      rect(vx - 1, upper - 11, 2, 1, SHIRT[1]); p.px(x(vx), upper - 10, SHIRT[0]);
    }
  }
  if (keeper) {
    rect(lean + 4, upper - 10, 1, 4, coat[1]);
    rect(lean - 2, yy - 5, 4, 1, coat[1]);
    if (!side && !back) {
      rect(lean - 3, yy - 8, 2, 2, coat[1]);
      rect(lean - 3, yy - 8, 2, 1, coat[3]);
    }
  }
  if (!keeper) {
    // belt with a brass buckle, and a leather pauldron on the near shoulder
    rect(lean - 4, yy - 6, 9, 1, WOOD[0]);
    if (!back) { rect(lean + (side ? 1 : 0), yy - 6, 2, 1, GOLD[3]); }
    const px0 = lean + (side ? -1 : 2);
    rect(px0, upper - 13, 4, 3, STEEL[0]); rect(px0, upper - 13, 3, 2, STEEL[2]); rect(px0, upper - 13, 3, 1, STEEL[4]); rect(px0, upper - 11, 4, 1, GOLD[2]);
    if (back) { // the cape hangs over the back
      poly([[lean - 5, upper - 12], [lean + 5, upper - 12], [lean + 6, yy - 1], [lean + 2, yy - 2 + swing], [lean - 2, yy - 1], [lean - 6, yy - 2 - swing]], CAPE[0]);
      poly([[lean - 4, upper - 11], [lean + 4, upper - 11], [lean + 5, yy - 2], [lean - 5, yy - 3]], CAPE[2]);
      line([lean - 1, upper - 9], [lean - 2, yy - 3], CAPE[1]); line([lean + 2, upper - 9], [lean + 3, yy - 3], CAPE[1]);
      line([lean - 3, upper - 11], [lean - 4, yy - 4], CAPE[3]);
    }
    if (scythe && (back || side)) { // a sickle slung across the back, its blade showing past the head
      const d = side ? -1 : 1, hx = lean + (side ? 2 : -3), tx = lean + d * 7;
      line([hx, yy - 4], [tx, yy - 16], WOOD[0]);
      line([hx + d, yy - 5], [tx + d, yy - 15], WOOD[3]);
      const bl = (a, b) => [tx + d * a, yy - 16 + b];
      poly([bl(-1, 1), bl(0, -3), bl(3, -5), bl(6, -4), bl(7, -2), bl(5, -2), bl(3, -3), bl(1, -1)], STEEL[0]);
      poly([bl(0, -1), bl(1, -3), bl(3, -4), bl(5, -3), bl(3, -3), bl(1, -2)], STEEL[2]);
      line(bl(1, -3), bl(4, -4), STEEL[4]);
    } else if (scythe) line([lean - 3, upper - 11], [lean + 3, yy - 6], WOOD[2]); // its strap across the chest
  } else if (back || side) {
    rect(lean - (side ? 5 : 3), yy - 11, 5, 6, WOOD[0]);
    rect(lean - (side ? 4 : 2), yy - 10, 3, 4, WOOD[2]);
    rect(lean - (side ? 4 : 2), yy - 10, 3, 1, WOOD[4]);
    if (keeper) rect(lean - (side ? 3 : 1), yy - 8, 1, 1, WOOD[4]);
  } else {
    line([lean - 2, yy - 11], [lean + 2, yy - 6], WOOD[3]);
    rect(lean + 1, yy - 7, 3, 3, WOOD[1]);
  }
  if (keeper) {
    rect(lean - 4, upper - 13, 8, 3, scarf[0]);
    rect(lean - 3, upper - 13, 7, 2, scarf[2]);
    rect(lean - 4, upper - 11, 2, 3, scarf[1]);
  } else { // the cape's collar, clasped in gold at the front
    rect(lean - 4, upper - 13, 8, 2, CAPE[1]);
    rect(lean - 3, upper - 13, 6, 1, CAPE[3]);
    if (!back) { rect(lean + (side ? 1 : -1), upper - 12, 2, 1, GOLD[3]); p.px(x(lean + (side ? 1 : -1)), upper - 12, GOLD[4]); }
  }
  if (keeper) {
    const tailX = lean - (side || back ? 5 : 4);
    const tailY = yy - 6 + (step === 1 ? -1 : step === 3 ? 1 : 0);
    poly([[lean - 3, yy - 12], [tailX - 3, tailY - 2], [tailX + 1, tailY], [lean - 1, yy - 10]], scarf[0]);
    line([lean - 3, yy - 11], [tailX - 2, tailY - 2], scarf[2]);
    rect(lean + (side || back ? -3 : 1), yy - 9, 2, 2, KEEPER_HAT[3]);
    rect(lean - 1, yy - 5, 3, 1, coat[3]);
  }

  if (back && tool) {
    heldTool();
    arm(shoulder, grip, true);
  }
  const colors = keeper
    ? { o: KEEPER_HAT[0], H: KEEPER_HAT[3], h: KEEPER_HAT[2], L: KEEPER_HAT[1], l: KEEPER_HAT[4],
      B: KEEPER_HAIR[0], M: KEEPER_HAIR[1], R: KEEPER_HAIR[2], S: palette[3], F: palette[4], e: eye,
      w: KEEPER_FEATHER[0], W: KEEPER_FEATHER[1] }
    : { o: palette[0], y: palette[1], Y: palette[2], r: BAND, g: SPRIG[0], G: SPRIG[1], K: HAIR[0], k: HAIR[1], S: palette[3], F: palette[4], e: eye, W: SHINE, b: BLUSH, m: MOUTH };
  const heads = keeper ? KEEPER_HEAD : HEAD;
  const offset = keeper ? 8 : 7;
  p.sprite(heads[view] ?? heads.down, colors, (mirrored ? -lean : lean) - offset, yy - (keeper ? 26 : 25), { flip: mirrored });
  if (!back || !tool) {
    if (tool) heldTool();
    arm(shoulder, grip, true);
  }
}

export { HOOD };
