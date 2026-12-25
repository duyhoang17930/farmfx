import { ease, fit, noise2, rand, TAU } from "../../core/index.js";
import { drawEnemy, ENEMIES, enemyBend } from "./enemy-art.js";
import { drawGreat, GREAT } from "./boss-forms-index.js";
import { blow, strike } from "./creature-blows.js";
import { drawForm, ENEMY_FORMS, FORM_TONES } from "./enemy-forms.js";
import { fuse, marked } from "./forge.js";
import { drawCreature, perched } from "./creature-art.js";
import { CREAM, GOLD, LEAF, RED, STEEL, VIOLET, WATER, WOOD, wave } from "./art.js";
import { Scaled } from "./scaled.js";
import { groundShadow, Layer, twinkle } from "./sprite.js";
import { detailSlabs, rimLight } from "./surface-detail.js";

/** The surface a family is made of, for the detail worked into its big flat areas. */
function materialOf(spec,C){
  const {family:f,palette:pal}=spec;
  // a dragon's wing membrane is skin, not scale: leave its shade (the ramp's second tone) smooth
  if(f==="dragon"){const m=C[1]&0xffffff;return c=>(c&0xffffff)===m?"none":"scales";}
  if(f==="golem")return pal==="crystal"||pal==="ice"?"facets":"cracks";
  if(f==="elemental")return pal==="ice"?"facets":"bubbles";
  if(f==="treant"||f==="plant"||f==="mimic")return "grain";
  if(["dragon","worm","spider","demon","fish","crab"].includes(f))return "scales";
  if(f==="slime"||f==="jelly"||f==="octopus")return "bubbles";
  if(f==="mummy")return "wraps";
  if(f==="wizard"||f==="folk"||f==="ghost")return "folds";
  if(f==="bone")return "cracks";
  return "mottle";
}

const palettes={green:LEAF,blue:WATER,red:RED,poison:["#272d39","#435341","#83a05f","#b0bd72","#e7df93"],
  crystal:["#38445f","#526c99","#719cbe","#aae0dd","#eff4dc"],bone:CREAM,ghost:VIOLET,stone:STEEL,fire:RED,
  ice:WATER,lightning:GOLD,wood:WOOD,amber:GOLD,pink:["#5a3346","#93505f","#cf7d86","#f0a8a5","#ffd7c4"],dark:["#2d253e","#463651","#644c68","#8b6e8d","#d1a3b7"]};
const layers={animal:new Layer(64,64),enemy:new Layer(64,64),own:new Layer(84,64),form:new Layer(112,80),boss:new Layer(112,112),great:new Layer(224,160)};
const tails=new Set(["fox","squirrel","raccoon","wolf","snow-wolf","angry-boar","donkey","deer","mini-dragon","frost-dragon","fire-dragon"]);
export function roster(source){
  return Object.fromEntries(source.trim().split(String.fromCharCode(10)).flatMap(line=>{
    const [family,palette,scale,...ids]=line.trim().split(/ +/);
    return ids.map(id=>[id,{family,palette,scale:+scale}]);
  }));
}
const states={
  enemy:["idle","move","attack","hurt","stunned","death","spawn"],
  boss:["idle","move","attack","attack-heavy","attack-ranged","phase","hurt","death","spawn","reward"],
  animal:["idle","walk","eat","sleep"],
};
export function worldCreature(id,kind,spec){
  const form=kind==="enemy"&&ENEMY_FORMS[id],own=kind==="enemy"?(form?[FORM_TONES[id]??ENEMIES[id][0],1]:ENEMIES[id]):null; // drawn by enemy-art.js, at its own size, with room to swing
  const great=kind==="boss"&&GREAT[id]; // the bosses of boss-*.js, on a canvas with room for a blow
  const size=form?[112,80]:own?[84,64]:great?[264,164]:kind==="boss"?[96,96]:kind==="animal"?[48,48]:[64,64];
  const origin=[size[0]/2,size[1]-(great?22:form?16:12)], duration=1.25;
  const meta={name:id.replaceAll("-"," "),desc:`A top-down ${id.replaceAll("-"," ")} with selectable animation states.`,
    tags:[kind,spec.family],size,origin,duration,fps:12,loop:true,bg:"field",
    collision:{width:kind==="boss"?30:kind==="animal"?12:16,height:kind==="boss"?19:10},
    clips:states[kind],options:{state:"idle",facing:"down",palette:own?own[0]:palettes[spec.palette],seed:1}};
  function draw(p,t,o){
    const phase=t/duration,state=o.state,C=fit(o.palette,5), exit=state==="death", enter=state==="spawn"||state==="phase";
    const visibility=enter?ease.outCubic(phase):exit?1-ease.inQuad(phase):1;
    const attack=state.startsWith("attack"),side=o.facing==="left"?-1:1,scale=(own?own[1]:spec.scale)*(kind==="boss"?1.9:1);
    const shift=(state==="hurt"?3:attack?(state==="attack-heavy"?8:4)*(kind==="boss"?.4:1):0)*Math.sin(phase*Math.PI)*side;
    const depth=state==="sleep"?4:0;
    const flying=["bird","bat","bee","dragon","insect","ghost"].includes(spec.family)&&!(kind==="animal"&&perched(id,state));
    groundShadow(p,shift,flying?2:0,Math.min(kind==="boss"?30:21,12*scale*(kind==="boss"?1.35:1))*(flying?.86:1),flying?2.7:3.8,visibility*(flying?.58:.85));
    const layer=layers[form?"form":own?"own":great?"great":kind], L=layer.f.w, lights=[];
    const natural=!o.palette||o.palette===palettes[spec.palette];
    let bend=null;
    if(great){
      // drawn back, held, brought down fast, held where it lands, and slowly recovered
      const slow=state==="attack-heavy",hold=slow?.42:.34,k=attack?(phase<hold*.7?-ease.outCubic(phase/(hold*.7)):phase<hold?-1:phase<hold+.07?-1+2*ease.inQuad((phase-hold)/.07):phase<.62?1:1-ease.inOutQuad((phase-.62)/.38)):state==="hurt"?-.3*Math.sin(phase*Math.PI):0;
      drawGreat(layer.begin(-L/2,-layer.f.h+20),id,natural?null:C,{ph:phase,f:side,side:o.facing==="left"||o.facing==="right",back:o.facing==="up",wind:wave(phase),go:state==="move"?1:0,k,kind:slow?"heavy":state==="attack-ranged"?"ranged":"melee",lights});
    }else if(own){
      // a blow is drawn back, lands fast and is held a moment; a shot is drawn back for longer
      const far=/archer$/.test(id),k=attack?(phase<.3?-ease.outCubic(phase/.3):phase<(far?.5:.36)?-1:phase<(far?.54:.44)?-1+2*ease.inQuad((phase-(far?.5:.36))/(far?.04:.08)):phase<.58?1:1-ease.inOutQuad((phase-.58)/.42)):state==="hurt"?-.15*Math.sin(phase*Math.PI):0;
      const pose={ph:phase,f:side,side:o.facing==="left"||o.facing==="right",back:o.facing==="up",wind:wave(phase),go:state==="move"?1:0,k,seed:o.seed};
      if(form)drawForm(layer.begin(-L/2,-layer.f.h+14),id,C,{...pose,kind:"melee",lights});else{const q=layer.begin(-L/2,-layer.f.h+12);marked(()=>drawEnemy(scale===1?q:new Scaled(q,scale),id,C,pose));fuse(layer.f);}
      if(!form)rimLight(layer.f);
      bend=Array.from({length:origin[1]+11},(_,i)=>enemyBend(Math.max(0,i-10)/40,pose));
    }else{
    drawCreature(new Scaled(layer.begin(-L/2,-L+12),scale),spec,id,C,{phase,state,facing:o.facing,tails,natural});
    // a creature drawn big gets fills to match: 1 px material detail in every slab, so it has the texel density
    // of the small sprites round it
    detailSlabs(layer.f,materialOf(spec,C),{min:scale>=1.1?56:80,seed:o.seed});
    // and a rim light on the lit edges, so it stands off dark floors
    if(kind!=="animal")rimLight(layer.f);
    // jelly bodies are translucent: the inner fill (the two middle tones, away from the rim) lets the ground show
    if(spec.family==="slime"||spec.family==="jelly"){
      const f=layer.f,col=f.color,w=f.w,mids=new Set([C[2]>>>0,C[3]>>>0]);
      const keep=col.slice();
      for(let i=w;i<col.length-w;i++){
        const c=keep[i]>>>0;
        if(c>>>24!==255||!mids.has(c))continue;
        if(keep[i-1]>>>24!==255||keep[i+1]>>>24!==255||keep[i-w]>>>24!==255||keep[i+w]>>>24!==255)continue;
        col[i]=((c&0xffffff)|(170<<24))>>>0;
      }
    }
    }
    const bounds=Math.min(L/2,size[0]/2)-1;
    p.shade(-bounds,-origin[1]+1,bounds,great?20:form?13:10,(x,y,v)=>{
      const color=layer.get(x-shift-(bend?bend[10-y]??0:0),y-depth), al=color>>>24;
      if(kind!=="animal"&&(exit||enter)){
        // it burns away from the top like paper, or draws itself up out of the ground, with a bright edge
        if(color&&visibility<1){const tall=great?120:form?52:kind==="boss"?84:46,q=.62*(.5+.42*noise2((x+.37*y)/(great?9:5)+.43,(y-.31*x)/(great?7:4)+.37,o.seed)+.2*noise2((x-.4*y)/2.7+.2,(y+.3*x)/2.7+.6,o.seed+7))+.38*Math.max(0,1+y/tall)+.06-visibility*1.12;if(q>0)return 0;if(q>-.05)return C[4];if(q>-.1)return C[3];}
      }else v.a=visibility;
      if(state==="hurt"&&phase<0.23&&color)return C[4];
      // translucent jelly is blended over what's below (a semi-transparent pixel in a sheet), not dithered
      if(al&&al<255){p.blend(x,y,(color|0xff000000)>>>0,(kind==="enemy"?1:visibility)*al/255);return 0;}
      return color;
    });
    for(const [x,y,r,c,k] of lights)p.glow(x+shift,y,r,c,k*visibility);
    if(["stunned","phase","reward"].includes(state))for(let i=0;i<3;i++){
      const a=TAU*(phase+i/3);
      twinkle(p,Math.cos(a)*14*scale,Math.min(-12,-25*scale)+Math.sin(a)*3,
        2.1+rand(i,7,o.seed),GOLD[3],GOLD[4]);
    }
    if(great&&attack){blow(p,id,phase,state,o,natural?GREAT[id]:C);return;}
    if(own&&attack){
      const far=/archer$/.test(id),u=(phase-(far?.5:.38))/(far?.3:.2);
      if(u<0||u>=1)return;
      const to=o.facing==="up"?-Math.PI/2:o.facing==="left"?Math.PI:o.facing==="right"?0:Math.PI/2,dx=Math.cos(to),dy=Math.sin(to);
      if(far){
        const d=8+22*u,x=dx*d+(dx?0:6),y=-13*scale+(dx?0:dy*d*.8);
        p.line(x-dx*7,y-dy*7,x,y,WOOD[3]);p.line(x-dx*8,y-dy*8,x-dx*6,y-dy*6,CREAM[4]);p.disc(x,y,1.4,STEEL[4],1);
      }else{
        strike(p,id,spec.family,u,dx,dy,shift+(form&&dx?dx*11:0),scale*(form?1.15:1),C,o.seed);
      }
      return;
    }
    if(attack&&phase>0.28&&phase<0.58){
      const u=(phase-0.28)/0.3;
      if(state==="attack-ranged")p.ellipse(side*(17+19*u),-11,4,3,C[4],1-u);
      else p.arc(shift,-10,Math.min(23,11*scale+9*u),2,-1.2,1.2,C[4],1-u);
    }
  }
  return {meta,draw};
}
