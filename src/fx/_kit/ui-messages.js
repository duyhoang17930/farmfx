import { ease, seg } from "../../core/index.js";
import { round } from "./art.js";
import { CLOTH, HONEY, SKY, SUN, frame, icon, label, ui } from "./farm-ui.js";
const markers={
  "level-up-toast":"experience-orb","skill-unlock-toast":"skill-point","recipe-unlock-toast":"paper",
  "achievement-toast":"golden-egg","quest-start-toast":"ancient-scroll","quest-complete-toast":"gold-key","inventory-full-toast":"wood",
  "insufficient-resource-toast":"stone","insufficient-gold-toast":"coin","crafting-complete-toast":"gear","building-complete-toast":"brick",
  "island-unlock-toast":"gold-key","new-biome-toast":"treasure-map","rare-item-toast":"ruby","save-success-toast":"ancient-tablet",
  "error-toast":"poison-potion","warning-toast":"bomb","tutorial-popup":"paper",
};
export function uiMessage(id){
  const warning=/error|full|warning|insufficient/.test(id);
  return ui(id.replaceAll("-"," "),`A one-shot ${id.replaceAll("-"," ")} with editable message and icon.`,
    192,72,{title:id.replace(/-(toast|popup)$/,"").replaceAll("-"," ").toUpperCase(),text:"",item:markers[id]},(p,t,C,o)=>{
    if(t>=.98)return;
    const y=Math.round((1-ease.outCubic(seg(t,0,.22)))*13+seg(t,.8,.98)*20);
    // a strip of paper with a cloth flap down its left end: red for trouble, blue for a hint, gold for good news
    const R=warning?CLOTH:id==="tutorial-popup"?SKY:SUN,Y=-26+y;
    frame(p,-90,Y,180,37,C);
    p.rect(-85,Y+5,30,27,R[0]);p.rect(-85,Y+5,29,27,R[2]);p.rect(-85,Y+5,29,2,R[3]);p.rect(-85,Y+30,29,2,R[1]);
    for(let q=Y+8;q<Y+30;q+=4)p.rect(-58,q,1,2,R[4]);
    round(p,-71.5,Y+18.5,10.5,10.5,HONEY);p.circle(-71.5,Y+18.5,8.4,C[4]);icon(p,o.item,-71,Y+19,0);
    const two=String(o.text??"")!=="";
    label(p,o.title,-48,Y+(two?10:16),30,warning?CLOTH[1]:C[0]);if(two)label(p,o.text,-48,Y+21,32,C[0]);
  },{duration:2.4,fps:16,loop:false});
}
