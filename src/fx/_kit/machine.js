import { rand } from "../../core/index.js";
import { asset, CREAM, GOLD, STEEL, WOOD, wave } from "./art.js";
import { Scaled } from "./scaled.js";
import { groundShadow } from "./sprite.js";

export const BRASS = ["#3c3340","#73503e","#a57445","#ceaa62","#f0d790"];
export const INDUSTRIAL = ["#273945","#3c5660","#57767b","#83a39f","#c3d2b6"];
export const CERAMIC = ["#4a3645","#795248","#a17259","#cd9976","#ebc4a0"];
export const COPPER = ["#432e40","#704649","#a46351","#d18c64","#f3bf8c"];
export const COAL = ["#302938","#4a3d50","#655566","#8a7481","#b79d9e"];

/** Machines are laid out large and drawn at this size: a good head taller than the farmer, smaller than a house. */
const STATION = 0.82;

export function machine(name, desc, palette, draw, { size = [64,64], origin = [size[0]/2,size[1]-12], moving = true } = {}) {
  return asset({
    name, desc, tags: ["machine", "station", name.toLowerCase()], size, origin, palette,
    duration: moving ? 2 : 1, fps: moving ? 12 : 1, options: moving ? { active: true } : {},
  }, (p, phase, C, o) => {
    groundShadow(p, 0, 1, Math.min(size[0]/2-4, 21), 4.6);
    draw(new Scaled(p, STATION), C, o.active ? phase : 0, o);
  });
}

export function hot(p,x,y,w,h,phase,active) {
  p.rect(x,y,w,h,STEEL[0]);
  p.rect(x+1,y+h-2,w-2,1,WOOD[1]);
  if (!active) return;
  p.rect(x+1,y+h-4,w-2,3,GOLD[1]);
  for (let i = 0; i < 3; i++) {
    const xx = x+(i+1)*w/4, yy = y+h-3;
    const rise = 2+Math.round((1+wave(phase,3,i/4))*(h-4)*0.28);
    p.tri(xx-3,yy,xx+1,yy-rise,xx+3,yy+1,GOLD[i+2]);
  }
  p.glow(x+w/2,y+h/2,Math.max(4,w/2),GOLD[3],0.45);
}

export function exhaust(p,x,y,w,h,C = STEEL) {
  p.rect(x,y,w,h,C[1]);
  p.line(x+1,y+1,x+1,y+h-1,C[3]);
  p.rect(x-1,y,w+2,3,C[0]);
  p.line(x,y,x+w-1,y,C[4]);
}

export function vapor(p,x,y,phase,seed,C = CREAM,count = 4) {
  for (let i = 0; i < count; i++) {
    const u = (phase + i/count) % 1;
    const dx = 3*wave(phase,1,rand(i,8,seed))*u;
    p.disc(x+dx,y-u*11,1+u*2,C[3],Math.sin(u*Math.PI)*0.37);
  }
}
