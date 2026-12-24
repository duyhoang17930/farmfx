import { ease, fit, Painter, seg } from "../../core/index.js";
import { CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, wave } from "./art.js";
import { icon } from "./farm-ui.js";
import { clipped } from "./fx-bits.js";
import { explorer, HOOD } from "./island-explorer.js";
import { groundShadow, twinkle } from "./sprite.js";
import * as gather from "../exploration/gather-swing.js";

// Mode, frames at 15 fps, held prop or implement. Looping modes never need an end cue.
const clips = {
  idle:["stride",24], walk:["stride",12], run:["stride",8], sprint:["stride",6],
  dash:["rush",7], "dodge-roll":["roll",11], jump:["jump",14], landing:["land",8],
  "axe-swing":["gather",9,"axe"], "pickaxe-swing":["gather",9,"pickaxe"],
  "shovel-dig":["swing",13,"shovel"], "hammer-swing":["swing",10,"hammer"], "hoe-swing":["swing",11,"hoe"],
  "scythe-swing":["sweep",12,"scythe"], watering:["use",17,"watering-can"], sowing:["scatter",12,"seed"],
  harvesting:["reach",12,"carrot"], "sword-attack":["sweep",9,"sword"], "sword-combo":["combo",21,"sword"],
  "heavy-attack":["swing",17,"greatsword"], "spear-attack":["thrust",12,"spear"],
  "bow-aim":["hold",16,"bow"], "bow-shoot":["shoot",11,"bow"], "magic-cast":["cast",15,"orb"],
  "shield-block":["guard",11,"shield"], "fishing-cast":["shoot",15,"rod"], "fishing-wait":["wait",24,"rod"],
  "fishing-reel":["reel",16,"rod"], "fishing-catch":["reach",16,"fish"], eating:["use",15,"bread"],
  drinking:["use",15,"milk"], "item-pickup":["reach",11,"wood"], "item-carry":["carry",12,"wood"],
  "item-throw":["shoot",12,"stone"], building:["swing",14,"hammer"], crafting:["reach",16,"gear"],
  pushing:["push",12], pulling:["pull",12], swimming:["swim",14], climbing:["climb",14], hurt:["hurt",8],
  knockback:["recoil",10], stunned:["stun",22], death:["down",17], respawn:["appear",16],
  sleeping:["rest",26], "waking-up":["rise",13], celebration:["cheer",18], "level-up":["cheer",22],
  teleport:["vanish",16],
};
const loops = new Set(["stride","hold","wait","reel","carry","push","pull","swim","climb","stun","rest"]);
/** Clips in which nobody would keep a scythe slung on their back. */
const UNARMED = new Set(["eating","drinking","sleeping","waking-up","swimming"]);
const cue = {gather:4/15, swing:0.5, sweep:0.39, combo:0.22, thrust:0.43, use:0.48, scatter:0.48,
  reach:0.51, shoot:0.46, cast:0.48, guard:0.32, land:0.18, down:0.62, vanish:0.73};

function held(p,id,x,y,reach,t) {
  const xx=x+reach;
  if(id==="bow") {
    p.arc(x,y,6,1.4,-1.1,1.1,WOOD[3]);p.line(x+2,y-5,x+2,y+5,CREAM[3]);
    p.line(x-1,y,x+7,y,STEEL[3]);
  } else if(id==="rod"){
    p.line(x,y,x+7,y-10,WOOD[4]);p.line(x+7,y-10,x+9,y+2+wave(t)*2,CREAM[3]);
    p.px(x+9,y+2+wave(t)*2,RED[4]);
  } else if(id==="shield"){
    p.poly([[x-4,y-4],[x+4,y-4],[x+4,y+2],[x,y+6],[x-4,y+2]],STEEL[1]);
    p.line(x-3,y-3,x+3,y-3,STEEL[4]);p.line(x,y-2,x,y+3,GOLD[3]);
  } else if(id==="watering-can"){
    p.ellipse(x,y,4.5,3,WATER[2]);p.line(x+1,y,x+7,y-3,WATER[4]);p.arc(x-4,y-1,3,1,1.5,4.9,WATER[3]);
  } else if(id==="orb"){
    p.circle(xx,y,3.1,VIOLET[2]);p.px(xx-1,y-1,VIOLET[4]);p.glow(xx,y,5,VIOLET[3],0.32);
  } else if(id==="sword"||id==="spear"||id==="greatsword"||id==="scythe") {
    // along the blade up and out from the fist; across, square to it
    const u=[0.8,-0.6],v=[0.6,0.8],at=(a,b)=>[x+u[0]*a+v[0]*b,y+u[1]*a+v[1]*b];
    const L=(a0,b0,a1,b1,c)=>{const [x0,y0]=at(a0,b0),[x1,y1]=at(a1,b1);p.line(x0,y0,x1,y1,c);};
    if(id==="spear"){
      L(-5,0,10,0,WOOD[1]);L(-5,-0.6,10,-0.6,WOOD[3]);
      p.poly([at(10,-1.5),at(13,-1.2),at(15.5,0),at(13,1.2),at(10,1.5)],STEEL[1]);L(10.5,-0.4,14.5,-0.2,STEEL[4]);
      L(9.5,-1.2,9.5,1.2,RED[3]);
    } else if(id==="scythe"){
      L(-4,0,9,0,WOOD[1]);L(-4,-0.6,9,-0.6,WOOD[3]);L(2,0,2,-2,WOOD[3]);
      p.arc(...at(9,4),5,1.5,-2.9,-0.2,STEEL[1]);p.arc(...at(9,4),5,0.6,-2.9,-0.6,STEEL[4]);
    } else {
      const big=id==="greatsword",len=big?11:7,w=big?1.6:1;
      L(-2.5,0,0,0,WOOD[1]);p.px(...at(-3,0),GOLD[3]);                       // grip and pommel
      L(0.5,-2.5-w*0.5,0.5,2.5+w*0.5,GOLD[2]);                              // crossguard
      p.poly([at(1,-w),at(len,-w),at(len+2,0),at(len,w),at(1,w)],STEEL[1]);  // blade, pointed
      L(1.5,-w*0.3,len,-w*0.3,STEEL[4]);if(big)L(2,0.6,len-1,0.6,STEEL[2]);
    }
  } else if(id){
    icon(p,id,xx,y,0);
  }
}

export function playerClip(id) {
  const [mode,frames,item]=clips[id];
  const duration=frames/15, loop=loops.has(mode), hit=cue[mode];
  const events = loop?undefined:{...(hit===undefined?{}:{contact:mode==="gather"?hit:duration*hit}),completion:duration,
    ...(["swing","sweep","combo","thrust","shoot","cast"].includes(mode)&&hit!==undefined?{damage:duration*hit}:{}),
    ...(mode==="combo"?{secondContact:duration*0.59}: {})};
  const meta={name:id.replaceAll("-"," "),desc:`Island explorer ${id.replaceAll("-"," ")} in four directions.`,
    size:[64,64],origin:[32,48],duration,fps:15,loop,bg:"field",tags:["player",mode],
    options:{facing:"down",palette:HOOD,outfit:"standard",scythe:!UNARMED.has(id),...(id==="harvesting"?{heldItem:item}:{})},
    collision:{width:12,height:8},...(events?{events,omitTerminalFrame:true}:{})};
  function draw(p,t,o){
    if(!loop&&t>=duration)return;
    if(mode==="gather"){gather.draw(p,t,{...o,tool:item});return;}
    const phase=t/duration, facing=o.facing, direction=facing==="left"?-1:1;
    const side=facing==="left"||facing==="right";
    const pulse=Math.sin(Math.PI*phase);
    const action=mode==="combo"?Math.sin(2*Math.PI*phase)**2:pulse;
    const swing=["swing","sweep","thrust","combo"].includes(mode);
    const moving=["rush","stride","carry","push","pull","climb","swim"].includes(mode)&&id!=="idle";
    const dip=mode==="land"?4*Math.sin(Math.PI*seg(phase,0,.72)):["reach","scatter","hurt","recoil"].includes(mode)?3*action:0;
    const height=mode==="jump"?10*pulse:mode==="cheer"?4*pulse:mode==="climb"?5:mode==="swim"?-11-Math.round(wave(phase)):0;
    const x=side?direction*(mode==="rush"?12*phase:mode==="recoil"?-8*phase:0):0;
    const roll=mode==="roll"?phase*2*Math.PI:mode==="down"?ease.inQuad(seg(phase,0.15,0.76))*1.35:
      mode==="rest"?1.35:mode==="rise"?(1-ease.outCubic(phase))*1.35:0;
    const lean=mode==="push"?2:mode==="pull"||mode==="hurt"?-2:mode==="rush"?3:swing?Math.round(3*wave(phase,1,-0.1)):0;
    const prop=["watering-can","bow","rod","orb","shield","bread","milk","wood","fish","seed","gear","stone","carrot","sword","spear","greatsword","scythe"].includes(item);
    const gripAt=(ph)=>{
      const pl=Math.sin(Math.PI*ph),ac=mode==="combo"?Math.sin(2*Math.PI*ph)**2:pl;
      return [side?(swing?3+7*ac:6+3*ac):4+2*ac,
        mode==="use"?-7-6*pl:mode==="reach"?-6+5*pl:mode==="cheer"?-13-4*pl:swing?-10-7*wave(ph):mode==="scatter"?-7-4*ac:-8];
    };
    const [gripX,gripY]=gripAt(phase);
    const hand=(item||mode==="cheer")?[Math.round(gripX),Math.round(gripY)]:undefined;
    const tip=swing&&!prop?[Math.round(gripX+6+3*action),Math.round(gripY-3-5*wave(phase))]:undefined;
    const lift=Math.round(-height-5*Math.sin(roll)**2-(mode==="roll"?14*Math.sin(roll/2)**2:0));
    const body=new Painter(p.frame).place(p.toX(x,lift),p.toY(x,lift),p.fx<0,Math.atan2(p.sn,p.cs)+direction*roll*p.fx);
    body.fade=p.fade*(mode==="vanish"?1-seg(phase,0.6,1):mode==="appear"?seg(phase,0,0.64):1);
    const keeper = o.outfit === "windkeeper";
    if(mode!=="swim")groundShadow(p,x,keeper?1:0,keeper?7:6.5,2,(keeper?0.75:0.9)-height*0.04);
    const water=mode==="swim";
    if(water){ // chest deep: rings spreading from the body, a lit crescent where the water parts, arms sculling
      for(const q of [0,.5]){const u=(phase+q)%1;for(let i=0;i<40;i++){const a=i*Math.PI/20;if((i+Math.floor(u*9))%7>4)continue;p.dot(Math.cos(a)*(9+9*u),Math.sin(a)*(3.4+3.4*u),WATER[u<.5?4:3],.85*(1-u));}}
      p.ellipse(0,0,9,3.2,WATER[1],.55);
    }
    explorer(water?clipped(body,-40,-60,40,-lift):body,fit(o.palette,5),facing,{shadow:false,step:moving?Math.min(3,Math.floor(4*phase)): -1,
      bob:Math.round(dip+(id==="idle"?Math.max(0,wave(phase)):0)),lean,hand,tool:tip?item:undefined,tip,outfit:o.outfit,scythe:o.scythe});
    if(prop){
      const propPainter=new Painter(body.frame).place(body.tx,body.ty,body.fx*direction<0,Math.atan2(body.sn,body.cs));
      propPainter.fade=body.fade;
      held(propPainter,o.heldItem ?? item,gripX,gripY,0,phase);
    }
    if(water){
      const S=fit(o.palette,5),push=.5+.5*wave(phase);
      for(const s of side?[1]:[-1,1]){
        const x0=side?direction*2:s*5,x1=side?direction*(6+5*push):s*(9+4*push),y1=side?1:2-2*push;
        p.line(x0,-4,x1,y1-1,o.outfit==="windkeeper"?WATER[1]:WOOD[1]);p.line(x0,-3,x1,y1,S[3]);p.rect(Math.round(x1)-1,Math.round(y1)-1,2,2,S[4]);
        p.line(x1-3,y1+1,x1+3,y1+1,WATER[4],.9);
      }
      for(let i=0;i<=16;i++){const a=i*Math.PI/16;p.px(Math.cos(a)*7,1+Math.sin(a)*1.6,WATER[i%5===2?3:4]);}
    }
    if(["stun","cheer","appear","vanish","cast"].includes(mode))for(let i=0;i<4;i++){
      const a=(phase+i/4)*Math.PI*2;
      twinkle(p,Math.cos(a)*11,-23+Math.sin(a)*4,1.5+(i%2),mode==="cast"?VIOLET[3]:GOLD[3],GOLD[4]);
    }
    if(mode==="scatter"||mode==="use"&&item==="watering-can")for(let i=0;i<4;i++){
      const u=seg(phase,0.35+i*0.04,0.91);
      if(u>0&&u<1)p.dot(direction*(7+u*(8+i)),-8+11*u, item==="seed"?LEAF[3]:WATER[3],Math.sin(u*Math.PI));
    }
  }
  return {meta,draw};
}
