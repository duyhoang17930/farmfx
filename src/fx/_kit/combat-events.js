// Times in seconds, measured from the start of the recipe's effect.
const hits = {
  "sword-slash": 0.06, "sword-double-slash": 0.06, "sword-spin": 0.17,
  "spear-thrust": 0.07, "bow-shot": 0.8,
  "arrow-impact": 0,
  "critical-hit": 0, "melee-hit": 0, "ranged-hit": 0.05,
  "ice-explosion": 0.42, "lightning-bolt": 0.76,
  "chain-lightning": 0.17, "magic-missile": 0.82,
};

const contactOnly = {
  "shield-block": 0, parry: 0, "enemy-hit": 0,
  "enemy-death": 0.42, knockback: 0, "healing-aura": 0.3,
  "regeneration-aura": 1.05,
};

export function combatEvents(id, meta) {
  const hit = hits[id];
  const damage = hit;
  const contact = damage ?? contactOnly[id];
  return {
    ...(contact === undefined ? {} : { contact }),
    ...(damage === undefined ? {} : { damage }),
    ...(id === "sword-double-slash" ? { secondContact: 0.2, secondDamage: 0.2 } : {}),
    completion: meta.duration,
  };
}
