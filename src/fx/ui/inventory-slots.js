import { ITEM_IDS, frame, itemGrid, ribbon, ui } from "../_kit/farm-ui.js";
export const { meta, draw } = ui("Inventory slots","A sixteen-slot backpack panel with item icons and a moving selection.",96,96,{items:ITEM_IDS,selected:-1,title:"BACKPACK"},(p,ph,C,o)=>{
  frame(p,-40,-42,80,86,C);ribbon(p,String(o.title).slice(0,14),0,-46,64);
  itemGrid(p,C,ph,o,{x:-33,y:-28,cols:4,rows:4});
});
