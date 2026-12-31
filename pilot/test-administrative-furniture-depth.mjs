import assert from "node:assert/strict";
import {offices,drawAdminFurniture} from "./src/administrative-wings.js";
import {blocked,hallLocation} from "./src/reception.js";
const materials=Object.fromEntries(["oak","walnut","brass","shadow","blue","leaf","wine","ivory","ember"].map(x=>[x,x]));let pieces=0,boxes=0,cones=0;
const stats=[];
for(const office of offices){
 const rooms=office.furniture.filter(f=>f.kind!=="relic");
 for(const f of rooms){
  const check=(x,z,w,d)=>{assert(x-w/2>=f.bounds.minX-.0001&&x+w/2<=f.bounds.maxX+.0001&&z-d/2>=f.bounds.minZ-.0001&&z+d/2<=f.bounds.maxZ+.0001,JSON.stringify({f,x,z,w,d}));pieces++;};
  drawAdminFurniture(f,office.director,{...materials,box:(m,x,y,z,w,h,d)=>{assert(materials[m]&&h>0&&y>=0);check(x,z,w,d);boxes++;return {rotation:{}};},cone:(m,x,y,z,dt,db,h,n)=>{assert(materials[m]&&h>0&&n>=6);const diameter=Math.max(dt,db);check(x,z,diameter,diameter);cones++;return {rotation:{}};}});
 }
 // Outer annex is genuinely reachable at floor level; the high balcony
 // remains explicitly scenic rather than pretending to be a playable floor.
 const x=office.side*38.2;assert(!blocked(x,-17.05));assert.equal(hallLocation(x,-17.05).id,hallLocation(office.side*20,-17.05).id);
 stats.push({name:office.director?"Diretoria":"Secretaria",furniture:rooms.length});
}
assert(pieces>1000);console.log("ADMIN_INSET_FURNITURE_PHYSICAL_FOOTPRINTS_SHARED_MATERIALS_PASS",{pieces,boxes,cones,stats});
