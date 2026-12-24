import { hex, mix, rand } from "../../core/index.js";
import { asset, STEEL } from "./art.js";
import { terrain } from "./world-terrain.js";

const IRON=["#17161f","#2b2a36","#464756","#6d7180","#a3aab2"].map(hex), SHADE=hex("#1a1426");
/** A fence stands up from its tile, so it is taller than one. edges: the sides on which more fence follows. */
function fenceTile(id){
  const iron=id!=="stone-fence",gate=id==="iron-gate",H=iron?18:11;
  const r=asset({name:id.replaceAll("-"," "),desc:gate?"A wrought-iron gate that swings open between two posts.":iron?"Wrought-iron railings with spear points between two rails.":"A low dry-stone wall with a course of coping stones on top.",
    tags:["terrain",gate?"gate":"fence",iron?"metal":"rock"],size:[16,24],origin:[8,20],palette:iron?["#17161f","#2b2a36","#464756","#6d7180","#a3aab2"]:STEEL,options:gate?{open:false,tileX:0,tileY:0}:{edges:"EW",tileX:0,tileY:0}},(p,_ph,C,o)=>{
    const e=gate?"EW":o.edges??"",W=e.includes("W"),E=e.includes("E"),N=e.includes("N"),S=e.includes("S"),across=W||E||!(N||S),x0=W?-8:across?-3:-3,x1=E?8:across?3:3,base=1;
    if(across)for(let x=x0;x<x1;x++)for(let y=0;y<3;y++)p.dot(Math.min(7,x+1),base+y,SHADE,.42-.13*y);
    const stones=(X0,X1,top,foot)=>{for(let y=top;y<foot;y++)for(let x=X0;x<X1;x++){
      const v=y-top,row=v<3?0:Math.floor((v-3)/4)+1,a=x+8+o.tileX*16+(row&1)*4,w=row?6:8,u=((a%w)+w)%w,k=row?(v-3)%4:v,own=rand(Math.floor(a/w),row+o.tileY*5,o.seed+3);
      const edge=(!W&&x===X0&&across)||(!E&&x===X1-1&&across)||!across&&(x===X0||x===X1-1)||y===foot-1;
      p.px(x,y,edge||u===0?C[0]:row===0?(k===0?C[4]:k===2?C[1]:C[3]):k===0?C[3]:k===3?C[1]:own<.3?C[1]:own>.8?C[3]:C[2]);}
      if(across)for(let x=X0;x<X1;x++)p.px(x,top-1,C[0]);};
    const bar=(x,top,foot=base)=>{for(let y=top;y<foot;y++)p.px(x,y,C[2]);p.px(x,top,C[4]);p.px(x,top-1,C[3]);p.px(x,top+1,C[3]);p.px(x-1,top+1,C[1]);p.px(x+1,top+1,C[1]);};
    if(!iron){if(N)stones(-3,3,-19+8,across?-H+2:base);if(across)stones(x0,x1,-H,base+1);if(S)stones(-3,3,across?-H+1:-H,4);return;}
    const post=(x)=>{p.rect(x-2,-H,4,H+1,C[0]);p.rect(x-1,-H+1,2,H-1,C[2]);p.line(x-1,-H+1,x-1,-1,C[3]);p.rect(x-2,-H-1,4,1,C[3]);p.px(x-1,-H-2,C[4]);p.px(x,-H-2,C[3]);p.rect(x-2,0,4,1,C[1]);};
    if(gate){
      if(o.open){for(const s of[-1,1]){for(let i=0;i<3;i++)p.line(s*(5-i),-13+i,s*(5-i),1+i,C[i?2:3]);p.line(s*5,-11,s*3,-9,C[1]);}}
      else{for(let x=-5;x<=5;x+=2)bar(x,-14+Math.abs(x)/2|0);p.line(-6,-4,6,-4,C[1]);p.line(-6,-5,6,-5,C[3]);p.line(-6,-10,6,-10,C[2]);p.rect(-1,-7,3,3,C[0]);p.px(0,-6,hex("#d2a24c"));}
      post(-6);post(6);return;}
    if(across){for(let x=x0;x<x1;x++)if((x+8)%4===2)bar(x,-14);p.line(x0,-3,x1-1,-3,C[1]);p.line(x0,-4,x1-1,-4,C[3]);p.line(x0,-11,x1-1,-11,C[1]);p.line(x0,-12,x1-1,-12,C[3]);if((o.tileX&1)===0||!W||!E||N||S)post(0);}
    else{for(let y=-11;y<=4;y+=4)p.line(0,y-3,0,y,C[2]);p.line(-1,-15,-1,3,C[3]);p.line(1,-14,1,3,C[1]);post(0);}
  });
  return {...r,meta:{...r.meta,collision:{width:16,height:6},...(gate?{}:{autotile:"fence"})}};
}
const pairs={
  "grass-to-dirt":["grassland","dirt"],"grass-to-sand":["grassland","sand"],
  "grass-to-stone":["grassland","rock"],"grass-to-snow":["grassland","snowland"],
  "dirt-to-stone":["dirt","rock"],"snow-to-ice":["snowland","ice"],
};
const styles={wooden:"wood",rope:"rope",stone:"rock",brick:"brick",marble:"snowland",metal:"metal",iron:"metal",crystal:"crystal"};
export function newTile(id){
  if(id==="stone-fence"||id==="iron-fence"||id==="iron-gate")return fenceTile(id);
  if(Object.hasOwn(pairs,id))return terrain(id,"blend",...pairs[id]);
  const [a,b]=id.split("-");
  if(id==="sand-to-water")return terrain(id,"shore","sand","water");
  if(id.includes("cliff"))return terrain(id,"cliff","grassland");
  if(a==="river")return terrain(id,"river","water",b==="mouth"?"sand":"grassland");
  if(a==="farmland")return terrain(id,"blend","dirt","grassland");
  if(a==="pond"||a==="island"&&b!=="shadow")return terrain(id,"shore","grassland","water");
  if(a==="island")return terrain(id,"shadow","water");
  if(b==="water"||b==="wave")return terrain(id,b==="wave"?"wave":"water",a==="shallow"||a==="deep"?a:"water");
  const kind=b==="dock"?"bridge":b;
  return terrain(id,kind,styles[a],undefined,a==="wooden"?0:a==="brick"?1:2);
}
