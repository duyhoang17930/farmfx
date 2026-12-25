import { basic } from "../_kit/basics.js";

export const { meta, draw } = basic("enemy-death");
// the body is gone once the light has broken it
export const actorAlpha = (t) => (t < 0.42 ? 1 : 0);
