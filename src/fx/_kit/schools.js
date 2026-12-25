// The school of magic a combat effect belongs to, for browsing: spells carry it as a tag, the older effects by their element.

/** [id, the name it goes by in Vietnamese, the colour of its dot] in the order they are listed. */
export const SCHOOL_LIST = [
  ["fire", "Hỏa", "#e0603a"], ["ice", "Băng", "#63b4dc"], ["lightning", "Lôi", "#6cb0f5"], ["wind", "Phong", "#8fc7b4"],
  ["water", "Thủy", "#2f8fbc"], ["earth", "Thổ", "#98714f"], ["plant", "Mộc", "#5da53f"], ["light", "Quang", "#f4c451"],
  ["shadow", "Ám", "#5c469a"], ["healing", "Trị liệu", "#5cc890"], ["blessing", "Chúc phúc", "#eab044"], ["psychic", "Tâm linh", "#a88ae4"],
  ["curse", "Nguyền rủa", "#a02c64"], ["poison", "Độc", "#93a850"], ["undead", "Vong linh", "#3aa888"], ["demon", "Ác ma", "#b8242c"],
  ["summoning", "Triệu hoán", "#4ca4c8"], ["space", "Không gian", "#7480c8"], ["time", "Thời gian", "#d08c40"], ["sound", "Âm", "#ec7c8c"],
  ["chaos", "Hỗn độn", "#94487c"], ["arcane", "Bí thuật", "#8a66ec"], ["physical", "Vật lý", "#9cc4dc"], ["signs", "Báo hiệu", "#d9b08c"],
];
const IDS = new Set(SCHOOL_LIST.map(([id]) => id));
const ELEMENT = { storm: "lightning", holy: "light", nature: "plant", heal: "healing", dark: "shadow", blade: "physical", blood: "physical" };
// where the element of the colours says something else than the effect does
const OWN = {
  "black-hole": "space", "time-stop": "time", "shield-break": "physical", "enemy-death": "physical", "ranged-hit": "physical",
  "boss-warning": "signs", "critical-number": "signs", "damage-number": "signs", "ground-telegraph": "signs", "stun-stars": "signs",
};
/** The school of the effect `id` ("combat/fireball") by its tags; a blow or a weapon that has none is physical. */
export function schoolOf(id, tags = []) {
  const own = OWN[id.split("/").at(-1)]; if (own) return own;
  if (!tags.includes("spell") && !tags.includes("skill")) return "physical";
  for (const t of tags) { const s = ELEMENT[t] ?? t; if (IDS.has(s)) return s; }
  return "physical";
}
