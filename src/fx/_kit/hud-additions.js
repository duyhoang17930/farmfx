import { clamp } from "../../core/index.js";
import { CREAM, GOLD, LEAF, RED, VIOLET, WATER, WOOD } from "./art.js";
import { frame, gauge, icon, label, ui } from "./farm-ui.js";

const colors={experience:VIOLET,stamina:LEAF,hunger:GOLD,mana:VIOLET,armor:WATER,oxygen:WATER,boss:RED,enemy:RED,resource:GOLD};
const eventIcons={buff:"speed-potion",debuff:"poison-potion",cooldown:"energy-ring",skill:"skill-point",level:"experience-orb",combo:"iron-ingot",resource:"wood"};
export function hudAsset(id){
  const first=id.split("-")[0], palette=colors[first]??GOLD;
  const bar=id.endsWith("-bar"), map=id==="minimap", compass=id==="compass", labelName=first.toUpperCase();
  return ui(id.replaceAll("-"," "),`A HUD ${id.replaceAll("-"," ")} with externally supplied state.`,
    map?80:128,map?80:32,{value:.65,max:1,trail:null,label:id==="interaction-prompt"?"E INTERACT":labelName,count:8,markerX:0,markerY:0},(p,_phase,C,o)=>{
    if(map){
      frame(p,-37,-37,74,74,C);
      p.rect(-30,-30,60,60,WATER[1]);
      p.poly([[-26,-13],[-17,-21],[0,-24],[15,-17],[24,-4],[21,19],[4,24],[-19,17]],LEAF[2]);
      p.polyline([[-18,-4],[-11,5],[2,5],[13,14]],GOLD[3]);
      p.circle(clamp(o.markerX,-25,25),clamp(o.markerY,-25,25),2.6,GOLD[4]);return;
    }
    frame(p,-61,-13,122,26,C);
    if(bar){
      label(p,o.label,-55,-7,24);
      gauge(p,-54,0,109,9,0,palette,C,1);
      const fill=Math.round(107*clamp(o.value/Math.max(.001,o.max)));
      // the chunk just lost: it flashes white on the hit, then drains down to the new value over the loop
      if(o.trail!=null&&o.trail>o.value){
        const was=Math.round(107*clamp(o.trail/Math.max(.001,o.max))), u=Math.min(1,_phase/0.85), drain=u<.2?0:(u-.2)/.8;
        const now=Math.round(was+(fill-was)*drain*drain*(3-2*drain));
        if(now>fill)p.rect(-53+fill,1,now-fill,7,_phase<.12?CREAM[4]:palette[4]);
      }
      if(fill){p.rect(-53,1,fill,7,palette[2]);p.rect(-53,6,fill,2,palette[1]);p.line(-53,1,-54+fill,1,palette[4]);p.line(-52,2,-53+Math.max(1,Math.round(fill*.6)),2,palette[3]);}
      for(const x of first==="boss"||first==="resource"?[-31,-8,15,38]:[-18,18])p.line(x,1,x,7,WOOD[0],.45);
    }else if(compass){
      for(const [x,s] of [[-44,"W"],[-15,"N"],[15,"E"],[44,"S"]]){label(p,s,x,-3,1);p.px(x+1,6,GOLD[3]);}
      const x=clamp(o.value)*90-45;p.tri(x,-10,x-3,-7,x+3,-7,GOLD[4]);
    }else{
      if(eventIcons[first])icon(p,eventIcons[first],-46,0,0);
      label(p,o.label,eventIcons[first]?-34:-53,-3,20);
      if(id!=="interaction-prompt")p.text(String(o.count).slice(0,6),54,-3,GOLD[4],{font:"mini",align:"right"});
    }
  },{duration:1,fps:bar?12:1});
}
