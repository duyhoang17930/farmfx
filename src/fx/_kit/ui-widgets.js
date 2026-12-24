import { clamp, TAU } from "../../core/index.js";
import { CREAM, round } from "./art.js";
import { CLOTH, GRASS, HAZE, HONEY, SKY, SUN, button, chip, frame, gauge, icon, label, ribbon, slot, ui } from "./farm-ui.js";

const set={
  button:"button icon-button toggle checkbox radio-button keyboard-prompt controller-prompt touch-prompt",
  slider:"slider progress-bar loading-bar scrollbar",
  vertical:"dropdown context-menu tab pagination",
  card:"panel modal popup confirmation-dialog recipe-card quest-card achievement-card",
  item:"item-slot equipment-slot locked-slot item-rarity-border item-stack-counter item-drag-preview",
  radial:"circular-progress radial-menu", marks:"skill-node skill-connection notification-badge selection-highlight",
};
const centred=(p,s,x,y,c)=>p.text(String(s),x,y,c,{font:"mini",align:"center"});
/** A keycap: a light face standing on a thick side. */
function keycap(p,x,y,w,s,C,ramp){
  const K=ramp??[HONEY[0],C[1],C[4]];chip(p,x,y,w,15,K[0]);p.rect(x+1,y+1,w-2,13,K[1]);p.rect(x+1,y+1,w-2,10,K[2]);p.rect(x+1,y+1,w-2,1,CREAM[4]);
  centred(p,s,x+w/2,y+4,ramp?CREAM[4]:C[0]);
}
function padlock(p,x,y){p.arc(x,y-2,4,2.6,Math.PI,TAU,HONEY[0]);p.arc(x,y-2,3.6,1,Math.PI,TAU,SUN[4]);chip(p,x-5,y-2,10,8,HONEY[0]);p.rect(x-4,y-1,8,6,SUN[2]);p.rect(x-4,y-1,8,2,SUN[3]);p.rect(x-1,y+1,2,3,HONEY[0]);}
export function widget(id){
  const kind=Object.keys(set).find(k=>set[k].split(" ").includes(id));
  const wide=kind==="card"||kind==="vertical";
  return ui(id.replaceAll("-"," "),`A configurable ${id.replaceAll("-"," ")} component.`,wide?160:96,wide?80:48,
    {text:id.replaceAll("-"," ").toUpperCase(),value:.62,selected:true,item:"gold-ingot",count:5},(p,_t,C,o)=>{
    const value=clamp(o.value), selected=o.selected;
    if(kind==="button"){
      if(id==="toggle"){
        const T=selected?GRASS:[HONEY[0],C[1],C[1],C[2],C[2]];
        chip(p,-19,-9,38,18,HONEY[0],3);chip(p,-18,-8,36,16,T[2],2);p.rect(-16,-8,32,3,T[1]);p.rect(-15,6,30,1,T[3]);
        round(p,selected?9:-9,0,8,8,SUN);
      }else if(id==="checkbox"||id==="radio-button"){
        if(id==="checkbox"){
          chip(p,-37,-9,18,18,HONEY[0],2);chip(p,-36,-8,16,16,HONEY[3],1);p.rect(-34,-6,12,12,C[4]);p.rect(-34,-6,12,1,C[1]);p.rect(-34,-6,1,12,C[1]);
          if(selected)for(const [w,c] of[[4.4,GRASS[0]],[2.4,GRASS[2]]]){p.beam(-32,0,-28.5,3.5,w,c);p.beam(-28.5,3.5,-21,-6,w,c);}
        }else{round(p,-28,0,9,9,HONEY);p.circle(-28,0,6.4,HONEY[0]);p.circle(-28,0,5.6,C[4]);if(selected)round(p,-28,0,4.2,4.2,CLOTH);}
        // the caption stands on the game itself, so it is light with a dark outline
        p.text(String(o.text).slice(0,14),-14,-2,CREAM[4],{font:"mini",outline:HONEY[0]});
      }else if(id.includes("prompt")){
        frame(p,-44,-12,88,24,C);const pad=id==="controller-prompt";
        if(pad){round(p,-30,0,7.5,7.5,GRASS);centred(p,"A",-29.5,-2,CREAM[4]);}
        else if(id==="touch-prompt"){round(p,-30,0,7.5,7.5,SKY);p.circle(-30,0,3,CREAM[4]);p.ring(-30,0,5.6,1,SKY[4]);}
        else keycap(p,-38,-8,15,"E",C);
        label(p,o.text,-19,-2,14);
      }else{
        const w=88;chip(p,-w/2-1,-11,w+2,23,HONEY[0],2);button(p,-w/2,-10,w,20,C,GRASS);
        if(id==="icon-button"){chip(p,-41,-8,16,14,GRASS[0]);p.rect(-40,-7,14,12,C[3]);icon(p,o.item,-33,-1,0);label(p,o.text,-20,-2,14,GRASS[0]);label(p,o.text,-20,-3,14,CREAM[4]);}
        else{centred(p,String(o.text).slice(0,19),0,-2,GRASS[0]);centred(p,String(o.text).slice(0,19),0,-3,CREAM[4]);}
      }
    }else if(kind==="slider"){
      if(id==="slider"||id==="scrollbar"){
        const x=Math.round(-34+68*value);
        if(id==="scrollbar"){
          chip(p,-42,-7,84,14,HONEY[0],2);p.rect(-41,-5,82,10,C[1]);p.rect(-41,-5,82,1,HONEY[1]);
          chip(p,x-9,-6,19,12,HONEY[0]);p.rect(x-8,-5,17,10,HONEY[2]);p.rect(x-8,-5,17,2,HONEY[4]);p.rect(x-8,3,17,2,HONEY[1]);for(const d of[-3,0,3])p.rect(x+d,-2,1,4,HONEY[0]);
        }else{gauge(p,-41,-4,82,9,value,SUN,C,1);round(p,x,0,8,8,HONEY);round(p,x,0,4.4,4.4,CLOTH);}
      }else{
        chip(p,-43,-9,86,18,HONEY[0],2);chip(p,-42,-8,84,16,HONEY[2],1);p.rect(-40,-8,80,1,HONEY[4]);p.rect(-40,7,80,1,HONEY[1]);
        gauge(p,-39,-5,78,10,value,id==="loading-bar"?SUN:GRASS,C,id==="loading-bar"?1:4);
        if(id==="loading-bar")for(let j=-35;j<-42+76*value;j+=8)for(let k=0;k<5;k++)p.rect(j+4-k,-3+k,3,1,SUN[2]);
      }
    }else if(kind==="vertical"){
      if(id==="tab"){
        // folder tabs standing on the top rail of a sheet, the open one joined to it
        for(let i=0;i<4;i++){const on=i===1,x=-66+i*33;chip(p,x,on?-34:-31,31,22,HONEY[0],2);p.rect(x+1,on?-32:-29,29,20,on?C[3]:HONEY[2]);p.rect(x+2,on?-33:-30,27,1,on?C[4]:HONEY[4]);centred(p,["ALL","NEW","GEAR","MAP"][i],x+16,on?-26:-24,on?CLOTH[1]:HONEY[0]);}
        frame(p,-74,-16,148,48,C);p.rect(-32,-16,29,6,C[3]);
        for(let i=0;i<7;i++)slot(p,-62+i*18,2,C,i===0);
      }else if(id==="pagination"){
        frame(p,-74,-17,148,34,C);
        for(let i=0;i<4;i++){const on=i===1,x=-43+i*22;button(p,x,-9,20,18,C,on);centred(p,i+1,x+10,-3,on?CREAM[4]:C[0]);}
        for(const a of[-1,1])for(const [k,c] of[[1,CLOTH[0]],[0,CLOTH[2]]])p.tri(a*(52-k*2),-6-k*2,a*(52-k*2),6+k*2,a*(60+k*2),0,c);
      }else{
        if(id==="dropdown"){frame(p,-74,-34,148,24,C);label(p,o.text,-65,-25,27);chip(p,50,-31,20,18,CLOTH[0]);p.rect(51,-30,18,16,CLOTH[2]);p.rect(51,-30,18,1,CLOTH[4]);p.rect(51,-16,18,2,CLOTH[1]);p.tri(55,-25,65,-25,60,-19,CREAM[4]);}
        else{frame(p,-74,-34,148,68,C);label(p,o.text,-64,-25,27,CLOTH[1]);p.rect(-64,-17,128,1,C[1]);}
        if(id==="dropdown")frame(p,-70,-10,140,42,C);
        for(const [i,text] of["SELECTED OPTION","OTHER OPTION"].entries()){
          const y=(id==="dropdown"?-4:-12)+i*16;
          if(i===0){button(p,-64,y,128,14,C,true);label(p,text,-54,y+4,27,CREAM[4]);}else label(p,text,-54,y+4,27);
          if(i===0)p.tri(-61,y+3,-61,y+10,-57,y+6.5,CREAM[4]);
        }
      }
    }else if(kind==="card"){
      frame(p,-76,-31,152,68,C);ribbon(p,String(o.text).slice(0,24),0,-36,112);
      if(id==="recipe-card"||id==="quest-card"||id==="achievement-card"){
        chip(p,-64,-12,30,30,HONEY[0],2);chip(p,-63,-11,28,28,HONEY[3],1);p.rect(-61,-9,24,24,C[2]);p.rect(-61,-9,24,1,C[1]);slot(p,-57,-5,C,true);icon(p,id==="achievement-card"?"skill-point":o.item,-49,3,0);
        label(p,id==="recipe-card"?"INGREDIENTS":id==="quest-card"?"OBJECTIVE":"REWARD",-27,-8,20);
        gauge(p,-28,3,92,10,value,id==="achievement-card"?SUN:GRASS,C,4);
      }else if(id==="confirmation-dialog"){
        p.rect(-54,-10,108,1,C[1]);p.rect(-42,-4,84,1,C[2]);
        for(const [x,s,R] of[[-55,"YES",GRASS],[7,"NO",CLOTH]]){button(p,x,7,48,18,C,R);centred(p,s,x+24,14,R[0]);centred(p,s,x+24,13,CREAM[4]);}
      }else for(let i=0;i<4;i++)p.rect(-60,-8+i*9,[118,104,112,70][i],1,C[i%2?2:1]);
    }else if(kind==="item"){
      // one slot at its own size, set in a little wooden tray
      if(id==="item-drag-preview"){p.rect(-9,-7,24,24,HONEY[0],.4);}
      const R=id==="item-rarity-border"?HAZE:id==="equipment-slot"?SKY:HONEY;
      chip(p,-12,-12,24,24,R[0],3);chip(p,-11,-11,22,22,R[2],2);p.rect(-9,-11,18,1,R[4]);p.rect(-11,-9,1,18,R[4]);p.rect(-9,10,18,1,R[1]);p.rect(10,-9,1,18,R[1]);
      p.rect(-9,-9,18,18,R[0]);p.rect(-8,-8,16,16,id==="locked-slot"?C[1]:selected?C[4]:C[2]);p.rect(-8,-8,16,1,C[1]);p.rect(-8,-8,1,16,C[1]);
      if(id==="locked-slot")padlock(p,0,0);else icon(p,o.item,0,0,0);
      if(id==="item-stack-counter"){const s=String(o.count).slice(0,3),w=s.length*4+4;chip(p,13-w,4,w,9,HONEY[0]);label(p,s,15-w,6,3,CREAM[4]);}
      if(id==="item-rarity-border"){for(const [x,y] of[[-11,-11],[11,-11],[-11,11],[11,11]]){p.poly([[x,y-4],[x+4,y],[x,y+4],[x-4,y]],HAZE[0]);p.poly([[x,y-2.6],[x+2.6,y],[x,y+2.6],[x-2.6,y]],HAZE[3]);p.px(x-1,y-1,HAZE[4]);}p.glow(0,0,18,HAZE[3],.25);}
      if(id==="equipment-slot")for(const [x,y] of[[-11,0],[10,0],[0,-11],[0,10]])p.rect(x-(y?1:0),y-(x?1:0),y?3:1,x?3:1,SUN[4]);
    }else if(kind==="radial"){
      if(id==="radial-menu"){
        // six petals round a hub, one lit
        for(let i=0;i<6;i++){const a=TAU*i/6-Math.PI/2,x=Math.cos(a)*15,y=Math.sin(a)*15,on=i===1;round(p,x,y,7.6,7.6,on?GRASS:HONEY);p.circle(x,y,4.6,on?GRASS[4]:C[3]);p.circle(x,y,1.6,on?GRASS[1]:HONEY[1]);}
        round(p,0,0,9,9,HONEY);p.circle(0,0,6.8,C[4]);
      }else{
        p.circle(0,0,20,HONEY[0]);p.circle(0,0,19,HONEY[2]);p.arc(0,0,18.4,1,Math.PI,TAU*.8,HONEY[4]);p.circle(0,0,17,HONEY[0]);
        p.arc(0,0,14,4,-Math.PI/2,-Math.PI/2+TAU*value,GRASS[2]);p.arc(0,0,15.4,1.2,-Math.PI/2,-Math.PI/2+TAU*value,GRASS[4]);
        p.circle(0,0,11,HONEY[0]);p.circle(0,0,10,C[4]);
      }
      icon(p,o.item,0,0,0);
    }else{
      if(id==="skill-connection"){p.rect(-26,-3,52,6,HONEY[0]);p.rect(-26,-2,52,4,SUN[2]);p.rect(-26,-2,52,1,SUN[4]);for(let x=-16;x<18;x+=8)p.tri(x,-3,x,3,x+4,0,SUN[0]);for(const x of[-29,29])round(p,x,0,6.5,6.5,SUN);}
      if(id==="skill-node"){round(p,0,0,15,15,selected?SUN:HONEY);p.circle(0,0,10.6,HONEY[0]);p.circle(0,0,9.6,C[4]);icon(p,o.item,0,0,0);if(selected)p.glow(0,0,20,SUN[3],.25);}
      if(id==="notification-badge"){round(p,0,0,10,10,CLOTH);centred(p,String(o.count).slice(0,3),1,-1,CLOTH[0]);centred(p,String(o.count).slice(0,3),.5,-2,CREAM[4]);}
      if(id==="selection-highlight")for(const sx of[-1,1])for(const sy of[-1,1]){const R=(x,y,w,h,c)=>p.rect(sx>0?x:-x-w,sy>0?y:-y-h,w,h,c);R(6,11,9,5,HONEY[0]);R(11,6,5,10,HONEY[0]);R(7,12,8,3,SUN[3]);R(12,7,3,8,SUN[3]);R(13,13,1,1,SUN[4]);}
    }
  },{duration:1,fps:1});
}
