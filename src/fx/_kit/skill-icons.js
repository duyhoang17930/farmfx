import { mix } from "../../core/index.js";
import { asset, CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD } from "./art.js";
import { icon } from "./farm-ui.js";
import { ELEMENTS, SKILLS } from "./skill-art.js";
import { GLYPHS } from "./skill-glyphs.js";
import { SPELL_GLYPHS } from "./spell-glyphs.js";
import { SPELL_GLYPHS_2 } from "./spell-glyphs-2.js";
import { SPELLS } from "./spells.js";

const families={
 gathering:[LEAF,{"woodcutting":"wood","mining":"@pickaxe","foraging":"berry","gathering-speed":"speed-potion","double-drop":"stone",
   "rare-resource":"diamond","resource-regrowth":"seed","resource-magnet":"@magnet"}],
 farming:[WOOD,{"agriculture":"carrot","irrigation":"energy-potion","fertilization":"fertilizer","animal-husbandry":"egg","crop-yield":"wheat",
   "crop-growth":"growth-booster","fishing":"raw-fish","cooking":"soup"}],
 industry:[STEEL,{"crafting":"@hammer","smelting":"iron-ingot","metallurgy":"steel-ingot","engineering":"gear","electricity":"battery",
   "automation":"mechanical-part","robotics":"motor","mass-production":"metal-plate"}],
 economy:[GOLD,{"commerce":"coin-pouch","bargaining":"paper","banking":"gold-key","coin-production":"items/special/coin",
   "cheaper-land":"treasure-map","cheaper-crafting":"plank","market-expansion":"brick","passive-income":"gold-bar"}],
 combat:[RED,{"sword-mastery":"@sword","archery":"@bow","defense":"@shield","critical-strike":"ruby","attack-speed":"speed-potion",
   "dodge":"feather","health-boost":"medium-health-potion","regeneration":"antidote"}],
 magic:[VIOLET,{"alchemy":"small-energy-potion","enchanting":"ancient-scroll","fire-magic":"@flame","ice-magic":"sapphire","lightning-magic":"@bolt",
   "healing-magic":"small-health-potion","teleportation":"teleport-scroll","summoning":"spirit-essence"}],
};
// emblems no inventory item stands for, drawn at the same 11 px
const glyphs={
  flame(p){p.poly([[0,-7],[3,-3],[5,1],[4,5],[0,7],[-4,5],[-5,1],[-3,-2],[-1,-1]],RED[2]);p.poly([[0,-2],[2,1],[2,4],[0,5.5],[-2,4],[-2,1]],GOLD[3]);p.px(0,3,GOLD[4]);},
  bolt(p){p.poly([[1,-7],[-4,1],[0,1],[-2,7],[4,-1],[0,-1],[2,-7]],GOLD[3]);p.line(1,-6,-2,0,GOLD[4]);p.glow?.(0,0,7,GOLD[4],0.25);},
  pickaxe(p){p.line(-5,6,3,-2,WOOD[3]);p.line(-4,6,3,-1,WOOD[1]);p.polyline([[-4,-4],[0,-6],[4,-5],[7,-1]],STEEL[4]);p.polyline([[-4,-3],[0,-5],[4,-4],[6,-1]],STEEL[2]);},
  hammer(p){p.line(-5,6,2,-1,WOOD[3]);p.line(-4,6,2,0,WOOD[1]);p.poly([[-1,-5],[3,-7],[6,-2],[2,0]],STEEL[2]);p.line(-1,-5,3,-7,STEEL[4]);},
  sword(p){p.line(-3,3,4,-4,STEEL[4]);p.line(-2,3,4,-3,STEEL[2]);p.px(5,-5,STEEL[4]);
    p.line(-5,1,-1,5,GOLD[3]);p.line(-4,4,-6,6,WOOD[2]);p.px(-7,7,GOLD[4]);},
  bow(p){p.arc(-3,0,6.5,1.4,-1.25,1.25,WOOD[3]);p.line(-0.6,-6,-0.6,6,CREAM[4]);
    p.line(-4,0,5,0,WOOD[4]);p.poly([[5,-1.6],[7.5,0],[5,1.6]],STEEL[4]);p.line(-5,-1,-3,0,RED[3]);p.line(-5,1,-3,0,RED[3]);},
  shield(p){p.poly([[-5.5,-6],[5.5,-6],[5.5,0],[0,6.5],[-5.5,0]],STEEL[0]);p.poly([[-4.5,-5],[4.5,-5],[4.5,0],[0,5.2],[-4.5,0]],STEEL[2]);
    p.poly([[-4.5,-5],[0,-5],[0,5.2],[-4.5,0]],STEEL[3]);p.line(0,-4,0,4,GOLD[3]);p.line(-3,-1.5,3,-1.5,GOLD[3]);},
  magnet(p){p.arc(0,0,4.3,2.4,0,Math.PI,RED[3]);for(const x of[-4.3,4.3]){p.rect(x-1.2,-4,2.4,4,RED[3]);p.rect(x-1.2,-6,2.4,2,STEEL[4]);}
    p.line(-5,1,-4,2,RED[4]);for(const [x,y] of[[-2,-7],[2,-8],[0,-6]])p.px(x,y,GOLD[4]);},
};
export function skillAsset(path){
  const [group,id]=path.split("/");
  const [palette,icons]=families[group];
  const emblem=icons[id]==="energy-potion"?"small-energy-potion":icons[id];
  return asset({name:id.replaceAll("-"," "),desc:`An inventory-scale emblem for the ${id.replaceAll("-"," ")} skill.`,
    size:[32,32],origin:[16,16],duration:1,fps:1,palette,bg:"dark",tags:["skill",group,id],options:{unlocked:true}},(p,_t,C,o)=>{
    p.poly([[0,-13],[10,-9],[13,0],[10,9],[0,13],[-10,9],[-13,0],[-10,-9]],C[0]);
    p.poly([[0,-11],[9,-7],[11,0],[9,7],[0,11],[-9,7],[-11,0],[-9,-7]],C[1]);
    p.polyline([[-10,-6],[-8,-9],[0,-12],[7,-9]],C[o.unlocked?4:2]);
    p.arc(0,0,9,1,0.1,4.7,C[3]);
    if(o.unlocked){
      if(GLYPHS[id])GLYPHS[id](p,C);else if(emblem.startsWith("@"))glyphs[emblem.slice(1)](p);else icon(p,emblem,0,0,0);
      if(/double|mass|speed|cheaper|passive|yield/.test(id))p.px(7,-6,GOLD[4]);
    }else{
      p.arc(0,-1,4,1.4,Math.PI,Math.PI*2,C[3]);p.rect(-4,-1,9,6,C[2]);p.px(0,2,C[4]);
    }
  });
}

/** The badge of a skill you cast (combat/<id>): a square one, where the passive skills have round ones. */
export const activeSkill=(id)=>badge(id,{...SKILLS[id],pal:ELEMENTS[SKILLS[id].el]},GLYPHS[id]);
/** The same badge for a spell of the element schools (spells.js), with one to four pips for its tier. */
export const spellBadge=(id)=>badge(id,{...SPELLS[id],pal:SPELLS[id].pal??ELEMENTS[SPELLS[id].el]},SPELL_GLYPHS[id]??SPELL_GLYPHS_2[id]);
function badge(id,{el,desc,pal,tier,school},glyph){
  return asset({name:id.replaceAll("-"," "),desc:`The badge of a cast skill. ${desc}`,size:[32,32],origin:[16,16],duration:1,fps:1,palette:pal,bg:"dark",
    tags:["skill","active",school??el,id],options:{unlocked:true}},(p,_t,C,o)=>{
    const L=o.unlocked,plate=(r,cut,c)=>p.poly([[-r+cut,-r],[r-cut,-r],[r,-r+cut],[r,r-cut],[r-cut,r],[-r+cut,r],[-r,r-cut],[-r,-r+cut]],c);
    plate(14,3,C[0]);plate(13,2.6,C[L?3:1]);plate(12,2.2,C[L?2:1]);plate(11,1.8,C[0]);
    p.line(-10,-13,10,-13,C[L?4:2]);p.line(-13,-10,-13,9,C[L?4:2]);
    p.shade(-10,-10,10,10,(x,y)=>{const d=Math.hypot(x+2,y+3);return d<7?mix(C[0],C[1],.75):d<11?mix(C[0],C[1],.4):C[0];});
    if(L){glyph(p,C);if(tier)for(let i=0;i<tier;i++){const x=(i-(tier-1)/2)*4-1;p.rect(x-1,11,4,3,C[0]);p.rect(x,11,2,2,C[4]);}}
    else{p.arc(0,-1,4,1.4,Math.PI,Math.PI*2,C[3]);p.rect(-4,-1,9,6,C[2]);p.px(0,2,C[4]);}
  });
}
