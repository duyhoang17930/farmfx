import { CLOTH, chip, frame, label, ui } from "../_kit/farm-ui.js";
import { CREAM, wave } from "../_kit/art.js";
export const { meta, draw } = ui("Dialogue box","A two-line dialogue panel with a speaker name, type-in demo and continue marker.",160,48,
  {speaker:"MIRA",lines:["THE RAIN WILL PASS.","TRY THE POND AFTER."],reveal:-1},(p,ph,C,o)=>{
  frame(p,-77,-19,154,38,C);
  const lines=(Array.isArray(o.lines)?o.lines.slice(0,2):[]).map((line)=>[...String(line??"").normalize("NFC")].slice(0,33));
  const who=[...String(o.speaker??"")].slice(0,30).join(""),W=Math.min(142,who.length*4+13);chip(p,-73,-22,W,13,CLOTH[0]);p.rect(-72,-21,W-2,11,CLOTH[2]);p.rect(-72,-21,W-2,1,CLOTH[4]);p.rect(-72,-12,W-2,2,CLOTH[1]);label(p,who,-67,-18,30,CREAM[4]);
  const length=lines.reduce((n,line)=>n+line.length,0);
  const type=Math.min(1,ph*2.45,(1-ph)*4.4);
  let remaining=o.reveal<0?Math.floor(type*length):Math.max(0,Math.floor(o.reveal));
  for(const [i,line] of lines.entries()){
    label(p,line.join(""),-68,-4+i*9,remaining,C[0]);remaining=Math.max(0,remaining-line.length);
  }
  const y=12+Math.round(wave(ph,3));p.tri(63,y-3,71,y-3,67,y+1.5,CLOTH[2]);
});
