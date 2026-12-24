import { clamp } from "../../core/index.js";
import { CREAM } from "./art.js";
import { CLOTH, GRASS, HAZE, HONEY, SKY, SUN, chip, fillGauge, frame, gauge, icon, label, ui } from "./farm-ui.js";

const colors={experience:HAZE,stamina:GRASS,hunger:SUN,mana:HAZE,armor:SKY,oxygen:SKY,boss:CLOTH,enemy:CLOTH,resource:SUN};
const eventIcons={buff:"speed-potion",debuff:"poison-potion",cooldown:"energy-ring",skill:"skill-point",level:"experience-orb",combo:"iron-ingot",resource:"wood"};
export function hudAsset(id){
  const first=id.split("-")[0], palette=colors[first]??SUN;
  const bar=id.endsWith("-bar"), map=id==="minimap", compass=id==="compass", labelName=first.toUpperCase();
  return ui(id.replaceAll("-"," "),`A HUD ${id.replaceAll("-"," ")} with externally supplied state.`,
    map?80:128,map?80:32,{value:.65,max:1,trail:null,label:id==="interaction-prompt"?"E INTERACT":labelName,count:8,markerX:0,markerY:0},(p,_phase,C,o)=>{
    if(map){
      frame(p,-37,-37,74,74,C);
      p.rect(-31,-31,62,62,SKY[1]);for(let i=0;i<14;i++){const x=-29+(i*23)%52,y=-29+(i*17)%57;p.rect(x,y,5,1,SKY[2]);}
      const land=[[-26,-13],[-17,-21],[0,-24],[15,-17],[24,-4],[21,15],[4,21],[-19,15]],by=(k,dy)=>land.map(([x,y])=>[x*k,y*k+dy]);
      p.poly(by(1.16,1),SKY[2]);p.poly(by(1.06,1),CREAM[3]);p.poly(by(.96,0),GRASS[1]);p.poly(by(.93,-1),GRASS[2]);p.poly(by(.5,-5),GRASS[3]);
      for(let i=1;i<4;i++){const q=[[-18,-4],[-11,5],[2,5],[13,14]];p.beam(...q[i-1],...q[i],2.4,CREAM[3]);}
      for(const [x,y] of[[-12,-12],[-7,-15],[12,-8],[15,-3],[10,3]]){p.circle(x,y,3,GRASS[0]);p.circle(x-.4,y-.6,2.1,GRASS[2]);p.px(x-1,y-2,GRASS[4]);}
      p.rect(-4,-3,8,6,HONEY[0]);p.rect(-3,-2,6,4,CREAM[4]);p.poly([[-6,-2],[0,-7],[6,-2]],CLOTH[1]);
      const mx=clamp(o.markerX,-25,25),my=clamp(o.markerY,-25,25);p.poly([[mx-4,my-7],[mx+4,my-7],[mx,my+1]],HONEY[0]);p.circle(mx,my-8,4.4,HONEY[0]);p.poly([[mx-2.6,my-6],[mx+2.6,my-6],[mx,my-1]],CLOTH[2]);p.circle(mx,my-8,3.4,CLOTH[2]);p.circle(mx,my-8,1.4,CREAM[4]);return;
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
      fillGauge(p,-54,0,109,9,fill,palette);
      for(const x of first==="boss"||first==="resource"?[-31,-8,15,38]:[-18,18])p.rect(x,1,1,4,HONEY[0],.55);
    }else if(compass){
      for(let x=-50;x<=50;x+=5)p.rect(x,5,1,x%15?2:4,C[1]);
      for(const [x,s] of [[-45,"W"],[-15,"N"],[15,"E"],[45,"S"]])label(p,s,x-1,-3,1,s==="N"?CLOTH[1]:C[0]);
      const x=clamp(o.value)*90-45;p.tri(x-5,-14,x+5,-14,x,-5,HONEY[0]);p.tri(x-3.5,-13,x+3.5,-13,x,-7,CLOTH[2]);
    }else{
      if(eventIcons[first]){chip(p,-56,-8,18,16,C[1]);p.rect(-55,-7,16,14,C[2]);if(first==="cooldown"){p.rect(-51,-6,8,2,HONEY[0]);p.rect(-51,4,8,2,HONEY[0]);p.tri(-51,-4,-43,-4,-47,1,HONEY[0]);p.tri(-51,4,-43,4,-47,-1,HONEY[0]);p.tri(-49,-3,-45,-3,-47,0,SUN[3]);p.tri(-50,4,-44,4,-47,1,SUN[3]);}else icon(p,eventIcons[first],-47,0,0);}
      if(id==="interaction-prompt"&&/^\S /.test(String(o.label))){
        // a leading single letter is the key to press: draw it as a keycap
        const s=String(o.label);chip(p,-55,-8,14,15,HONEY[0]);p.rect(-54,-7,12,13,C[1]);p.rect(-54,-7,12,10,C[4]);label(p,s[0],-50,-4,1);label(p,s.slice(2),-36,-3,18);return;
      }
      label(p,o.label,eventIcons[first]?-33:-53,-2,20);
      if(id!=="interaction-prompt"){const s=String(o.count).slice(0,6),w=s.length*4+7;chip(p,55-w,-6,w,12,CLOTH[0]);p.rect(56-w,-5,w-2,10,CLOTH[2]);p.rect(56-w,-5,w-2,1,CLOTH[4]);label(p,s,59-w,-2,6,CREAM[4]);};
    }
  },{duration:1,fps:bar?12:1});
}
