import { clamp, TAU } from "../../core/index.js";
import { CREAM, round } from "./art.js";
import { CLOTH, GRASS, HONEY, SKY, SUN, button, chip, frame, gauge, icon, itemGrid, label, ribbon, slot, ui } from "./farm-ui.js";

const looks = {
  buttons:"main-menu pause-menu game-over-menu respawn-menu credits-menu",
  settings:"settings-menu character-creation",
  vertical:"save-slot-menu recipe-book skill-detail quest-log quest-detail achievement-menu bestiary relationship-menu animal-management farm-management sell-menu trade-menu",
  inventory:"character-menu equipment-menu backpack-menu expanded-inventory chest-inventory build-menu collection-book museum-menu merchant-menu",
  process:"crafting-queue building-upgrade-menu machine-interface furnace-interface fishing-menu cooking-menu alchemy-menu enchanting-menu repair-menu upgrade-menu",
  map:"land-purchase-menu world-map fast-travel-menu",
  skills:"skill-tree",
};
const samples = {
  "main-menu":["PLAY","LOAD","SETTINGS","QUIT"],"pause-menu":["RESUME","SAVE","SETTINGS","QUIT"],
  "game-over-menu":["RETRY","LOAD SAVE","EXIT"],"respawn-menu":["RETURN TO CAMP","LOAD SAVE"],
  "save-slot-menu":["MEADOW FARM","ISLAND CAMP","EMPTY SLOT"],"settings-menu":["MUSIC","SOUND","BRIGHTNESS"],
  "character-creation":["HOOD","SCARF","COAT","SKIN"],"quest-log":["FIRST HARVEST","MINE STONE","VISIT THE DOCK"],
  "quest-detail":["FIRST HARVEST","GATHER 5 CROPS","REWARD 20 GOLD"],"recipe-book":["PLANKS","STONE BRICKS","GEAR"],
  "skill-detail":["WOODCUTTING","GATHER MORE WOOD","REQUIRES 1 POINT"],"achievement-menu":["NEW BEGINNINGS","GREEN THUMB","ISLAND BUILDER"],
  bestiary:["SLIME","FOREST BAT","STONE GOLEM"],"relationship-menu":["FARMER","FISHER","BLACKSMITH"],
  "animal-management":["CHICKEN","COW","SHEEP"],"farm-management":["WATERED PLOTS","READY CROPS","EMPTY PLOTS"],
  "sell-menu":["WOOD","STONE","BERRIES"],"trade-menu":["YOUR OFFER","THEIR OFFER","CONFIRM TRADE"],
};
const itemIds=["wood","stone","seed","carrot","brick","gear","coin","gold-ingot","soup","fish","milk","leaf","hammer","magic-orb","rope","egg","iron-ingot","rice"];
const processItems={
  "crafting-queue":["wood","stone","gear"],"building-upgrade-menu":["wood","stone","brick"],
  "machine-interface":["gear","coal","iron-ingot"],"furnace-interface":["iron-ore","coal","iron-ingot"],
  "fishing-menu":["fish","raw-fish","fish-roe"],"cooking-menu":["carrot","potato","soup"],
  "alchemy-menu":["magic-dust","quartz","small-energy-potion"],"enchanting-menu":["steel-ingot","ruby","magic-orb"],
  "repair-menu":["gear","iron-ingot","repair-kit"],"upgrade-menu":["stone","gold-ingot","gear"],
};
// the picture beside each line of a list menu
const rowItems={
  "save-slot-menu":["wheat","treasure-map","paper"],"quest-log":["carrot","stone","fish"],"quest-detail":["carrot","wheat","coin"],
  "recipe-book":["wood","brick","gear"],"skill-detail":["wood","wood","skill-point"],"achievement-menu":["skill-point","seed","treasure-map"],
  bestiary:["poison-potion","feather","stone"],"relationship-menu":["wheat","fish","iron-ingot"],"animal-management":["egg","milk","wool"],
  "farm-management":["seed","carrot","paper"],"sell-menu":["wood","stone","berry"],"trade-menu":["apple","coin","gold-key"],
};
const centre=(p,s,x,y,c)=>p.text(String(s),x,y,c,{font:"mini",align:"center"});
const words=id=>id.replace(/-menu$|-/g,m=>m==="-menu"?"":" ").toUpperCase();
export function gameMenu(id){
  const kind=Object.keys(looks).find(k=>looks[k].split(" ").includes(id));
  return ui(id.replaceAll("-"," "),`A configurable ${id.replaceAll("-"," ")} panel with selection and display data.`,
    192,144,{title:words(id),entries:samples[id]??["CONTINUE","BACK"],items:processItems[id]??itemIds,selected:0,value:.62,footer:"CLOSE"},(p,_phase,C,o)=>{
    frame(p,-93,-64,186,133,C);ribbon(p,String(o.title).slice(0,22),0,-70,136);
    const entries=Array.isArray(o.entries)?o.entries:[],items=Array.isArray(o.items)?o.items:[];
    const selected=Number(o.selected),foot=String(o.footer??"").slice(0,22);
    if(foot){const w=Math.max(44,foot.length*4+14),x=-Math.round(w/2);button(p,x,48,w,15,C,CLOTH);centre(p,foot,0,54,CLOTH[0]);centre(p,foot,0,53,CREAM[4]);}
    if(kind==="map"){
      // a chart of the islands: shallows round each, a flag on the chosen one, a padlock on land not bought yet
      p.rect(-83,-48,166,92,HONEY[0]);p.rect(-82,-47,164,90,SKY[1]);
      for(let i=0;i<26;i++){const x=-78+(i*47)%150,y=-43+(i*29)%82;p.rect(x,y,5,1,SKY[2]);p.rect(x+5,y+1,3,1,SKY[2]);}
      // every pixel looks up its own island: shallows, sand, a dark bank, grass, a lighter rise
      const cost=(i,x,y)=>{const a=Math.atan2(y*1.4,x),r=1+.16*Math.sin(a*3+i*1.7)+.1*Math.sin(a*2+i);return 14*r-Math.hypot(x,y*1.4);};
      p.shade(-82,-47,82,43,(x,y)=>{
        const c=Math.max(0,Math.min(3,Math.round((x+60)/40))),i=c+(y>-2?4:0),dx=x-(c*40-60),dy=y-(i>3?19:-23),d=cost(i,dx,dy);
        if(d<-5)return 0;
        const shut=id==="land-purchase-menu"&&i>1,top=cost(i,dx,dy+1.5);
        if(shut)return d>0?SKY[3]:SKY[2];
        return d<-2?SKY[2]:d<0?CREAM[3]:top<1?GRASS[1]:top>6?GRASS[3]:GRASS[2];
      });
      for(let i=0;i<8;i++){
        const cx=i%4*40-60,cy=Math.floor(i/4)*42-23,on=i===selected,shut=id==="land-purchase-menu"&&i>1;
        if(shut){chip(p,cx-5,cy-4,10,8,HONEY[0]);p.arc(cx,cy-4,3.6,2.4,Math.PI,TAU,HONEY[0]);p.arc(cx,cy-4,3.2,1,Math.PI,TAU,SUN[4]);p.rect(cx-4,cy-3,8,6,SUN[3]);p.rect(cx-1,cy-1,2,3,HONEY[0]);}
        else for(const [dx,dy] of[[-7,1],[6,-3],[3,4]]){p.circle(cx+dx,cy+dy,2.6,GRASS[0]);p.circle(cx+dx-.4,cy+dy-.5,1.7,GRASS[2]);}
        if(on){p.rect(cx-1,cy-15,2,15,HONEY[0]);p.poly([[cx+1,cy-15],[cx+11,cy-12],[cx+1,cy-8]],CLOTH[0]);p.poly([[cx+1,cy-14],[cx+8.5,cy-12],[cx+1,cy-9.5]],CLOTH[2]);p.ring(cx,cy,19,1,SUN[4]);}
      }
    }else if(kind==="inventory"){
      const gear=id==="equipment-menu"||id==="character-menu";
      if(gear){
        // the farmer at the left of the bag, with a slot over and under
        p.rect(-85,-46,32,88,C[1]);p.rect(-84,-45,31,87,C[2]);
        slot(p,-76,-41,C);slot(p,-76,24,C);
        const y=0;p.ellipse(-68.5,20,9,2.4,C[1]);p.rect(-74,8,11,11,HONEY[0]);p.rect(-73,8,4,10,SKY[1]);p.rect(-68,8,4,10,SKY[0]);p.rect(-76,-3,15,13,HONEY[0]);p.rect(-75,-2,13,11,SKY[2]);p.rect(-75,-2,4,11,SKY[3]);p.rect(-75,5,13,2,HONEY[1]);p.rect(-69,5,2,2,SUN[3]);
        p.ellipse(-68.5,y-9,8.5,7.6,HONEY[0]);p.ellipse(-68.5,y-9,7.5,6.6,CREAM[3]);p.rect(-72,y-9,2,3,HONEY[0]);p.rect(-67,y-9,2,3,HONEY[0]);
        p.ellipse(-68.5,y-13,11.5,3.6,HONEY[0]);p.ellipse(-68.5,y-13.3,10.5,2.6,SUN[3]);p.ellipse(-68.5,y-16,6.6,4.4,HONEY[0]);p.ellipse(-68.5,y-16,5.6,3.4,SUN[3]);p.rect(-74,y-15,11,2,CLOTH[2]);
      }
      itemGrid(p,C,0,o,{x:gear?-49:-67,y:-44,cols:8,rows:5});
      if(!gear)for(const x of[-81,74])for(const y of[-30,0,30]){p.poly([[x+3,y-5],[x+6,y],[x+3,y+5],[x,y]],C[2]);p.px(x+2,y-1,C[4]);}
    }else if(kind==="process"){
      for(const [i,item] of items.slice(0,3).entries()){
        const x=-61+i*49,out=i===2,F=out?SUN:HONEY;
        chip(p,x-6,-39,36,36,F[0],3);chip(p,x-5,-38,34,34,F[2],2);p.rect(x-3,-38,30,1,F[4]);p.rect(x-5,-36,1,30,F[4]);p.rect(x-3,-5,30,1,F[1]);
        p.rect(x-1,-34,26,26,F[0]);p.rect(x,-33,24,24,out?C[4]:C[2]);slot(p,x+5,-28,C,i===selected);icon(p,item,x+12,-21,0);
        const m=x+36;if(i===0){p.rect(m-1,-26,5,11,HONEY[0]);p.rect(m-4,-23,11,5,HONEY[0]);p.rect(m,-25,3,9,CLOTH[2]);p.rect(m-3,-22,9,3,CLOTH[2]);}
        else if(i===1){p.rect(m-5,-23,8,5,HONEY[0]);p.tri(m,-29,m,-12,m+9,-20.5,HONEY[0]);p.rect(m-4,-22,7,3,CLOTH[2]);p.tri(m+1,-26,m+1,-15,m+7,-20.5,CLOTH[2]);}
      }
      chip(p,-66,10,132,20,HONEY[0],2);chip(p,-65,11,130,18,HONEY[2],1);p.rect(-63,11,126,1,HONEY[4]);p.rect(-63,28,126,1,HONEY[1]);
      gauge(p,-61,14,122,12,o.value,GRASS,C,5);
    }else if(kind==="skills"){
      for(const pass of[0,1])for(let i=0;i<12;i++){
        const x=i%4*41-61,y=Math.floor(i/4)*31-31,on=i===selected,known=Boolean(items[i])&&i<6;
        if(!pass){
          const L=known?SUN:[HONEY[0],C[1],C[1],C[2],C[2]];
          if(i%4){p.rect(x-41,y-2,41,4,L[0]);p.rect(x-41,y-1,41,2,L[2]);}
          if(i>=4){p.rect(x-2,y-31,4,31,C[1]);p.rect(x-1,y-31,2,31,C[2]);}
          continue;
        }
        const N=on?GRASS:known?SUN:HONEY;p.circle(x,y,12.5,N[0]);p.circle(x,y,11.5,N[2]);p.arc(x,y,11,1,Math.PI*.95,Math.PI*1.6,N[4]);p.circle(x,y,9.4,N[0]);p.circle(x,y,8.6,known?C[4]:C[2]);icon(p,items[i],x,y,0);
      }
    }else{
      const n=Math.min(5,entries.length),menu=kind==="buttons",pitch=Math.min(menu?22:28,Math.floor(92/Math.max(1,n))),h=pitch-4,top=-46+Math.floor((92-pitch*n)/2);
      for(const [i,entry] of entries.slice(0,5).entries()){
        const y=top+i*pitch,on=i===selected,w=menu?108:166,x=menu?-54:-83,ty=y+Math.floor((h-6)/2);
        button(p,x,y,w,h,C,on);
        const ink=on?CREAM[4]:C[0];
        if(menu){if(on)centre(p,entry,0,ty+1,GRASS[0]);centre(p,String(entry).slice(0,20),0,ty,ink);if(on)for(const a of[-1,1])p.tri(a*47,ty-1,a*47,ty+6,a*42,ty+2.5,CREAM[4]);continue;}
        // a list row: a picture in a dish, then the line
        const art=rowItems[id]?.[i],lead=art?22:8;
        if(art){const sy=y+Math.floor((h-15)/2)-(h>16?1:0);if(h>16)slot(p,x+4,sy,C,false);icon(p,art,x+11,sy+7,0);}
        if(on)label(p,entry,x+lead+2,ty+1,27,GRASS[0]);label(p,entry,x+lead+2,ty,27,ink);
        if(kind==="settings"){const v=clamp(o.value);gauge(p,0,y+Math.floor(h/2)-4,72,8,v,SUN,C,1);round(p,Math.round(2+68*v),y+Math.floor(h/2),5,5,HONEY);}
        else if(on)p.tri(x+w-12,ty-1,x+w-12,ty+6,x+w-7,ty+2.5,CREAM[4]);
      }
    }
  },{duration:1,fps:1});
}
