// Which drawing each of the great bosses has, and its colours.
import { figure, GOLD, R } from "./boss-forms.js";
import { BEASTS } from "./boss-beasts.js";
import { GIANTS } from "./boss-giants.js";
import { CROWNED } from "./boss-crowned.js";

const FORMS = { ...GIANTS, ...BEASTS, ...CROWNED };
/** Each boss's own colours, used unless the caller passes a palette. */
const TONES = {
  "stone-titan": R("#262a3c", "#4a5268", "#767f90", "#a8b0ae", "#e0e2cc"), "lava-titan": R("#160e18", "#2e2028", "#4c3638", "#6e524c", "#a08068"),
  "ice-giant": R("#1e3464", "#386aa4", "#5ca4d0", "#9cdcee", "#eefcff"), "crystal-golem": R("#2a2464", "#4f46a4", "#7f78d8", "#b8b6fa", "#f4f2ff"),
  "fire-dragon": R("#3c0f28", "#7c1e34", "#c0342f", "#f06a38", "#ffb866"), "frost-dragon": R("#182654", "#2b5494", "#438cc4", "#80d0e4", "#e0fcf8"),
  "giant-spider": R("#1c1228", "#382646", "#5a3c68", "#86608e", "#c49cbc"), "sand-worm-queen": R("#4a2632", "#8c4a3a", "#c88448", "#eebc6c", "#fff0b4"),
  "slime-king": R("#7a3420", "#d0702a", "#f2a432", "#ffd054", "#fffac8"), "ancient-tree-guardian": R("#241722", "#4a2e2c", "#74492f", "#a27042", "#d4a86c"),
  "ancient-demon": R("#200c1c", "#4c1626", "#8c2430", "#cc443a", "#ff8c5c"), "dark-wizard": R("#160f2c", "#2e1f54", "#4c3484", "#7a58ba", "#bc9cf0"),
  "desert-pharaoh": GOLD, "skeleton-king": R("#3a2c3c", "#7c6868", "#bca88c", "#eadcb6", "#fffbea"), "goblin-king": R("#18322c", "#32603a", "#58943c", "#90c44c", "#d8f08c"),
};
export const GREAT = Object.fromEntries(Object.keys(FORMS).map((id) => [id, TONES[id]]));
export function drawGreat(p, id, C, s) { FORMS[id](figure(p, s), C ?? TONES[id]); }
