import { asset, LEAF, wave } from "../_kit/art.js";
import { GLASS, glasshouse } from "../_kit/roofs.js";
import { groundShadow } from "../_kit/sprite.js";
export const { meta, draw } = asset({name:"Greenhouse",desc:"A glasshouse on a brick footing, with pale bars, a pitched glass roof and seedling benches behind the panes.",
  tags:["greenhouse","glass","building"],size:[64,64],origin:[32,52],palette:GLASS,options:{open:false}},(p,ph,C,o)=>{
  groundShadow(p,2,0,26,4);
  glasshouse(p,{W:21,h:20,d:8,rise:12,G:C,leaves:LEAF,glint:Math.round(wave(ph)*2),door:5,open:o.open,bay:7});
});
