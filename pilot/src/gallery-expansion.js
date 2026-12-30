import {CLUB_COOP_ROUTE,CLUB_REFERENCE_STATION} from "./club-coop-layout.js";
// Lote 7: additive lateral gallery extension. Coordinates < 36.85 preserve
// the approved G0 footprint and all existing actors, furniture and doors.
// Every new freestanding prop declares its collision in the same list.
export const LEGACY_GALLERY_EDGE=36.85;
export const GALLERY_OUTER_EDGE=51.15;
export const GALLERY_WALK_EDGE=50.9;
const fixture=(kind,x,z,w,d,room,quillId)=>Object.freeze({kind,x,z,w,d,room,...(quillId?{quillId}:{})});
export const GALLERY_EXTENSION_FURNITURE=Object.freeze([
 // Trophy gallery: low plinths and framed display cases, wide center aisle.
 fixture("l7-vitrine",-40.8,-58.0,2.4,1.25,"trophy"),
 fixture("l7-vitrine",-46.5,-58.0,2.4,1.25,"trophy"),
 fixture("l7-medal-bureau",-49.1,-54.4,1.75,2.6,"trophy"),
 fixture("l7-trophy-plinth",-42.8,-54.0,1.5,1.5,"trophy"),
 fixture("l7-trophy-plinth",-47.2,-50.0,1.5,1.5,"trophy"),
 // Portrait room: individual exhibits visible from multiple directions.
 fixture("l7-statue",-40.6,-41.0,1.5,1.5,"portraits"),
 fixture("l7-armor",-46.1,-41.0,1.4,1.4,"portraits"),
 fixture("l7-vitrine",-49.0,-36.0,1.75,2.6,"portraits"),
 fixture("l7-bench",-43.0,-32.0,3.0,.95,"portraits"),
 // Club gallery: worktable, material cabinets and study benches.
 fixture("l7-club-workbench",42.5,-55.8,4.3,2.25,"clubs"),
 fixture("l7-cabinet",48.9,-56.5,1.6,3.0,"clubs"),
 fixture("l7-club-workbench",46.5,-50.2,3.7,2.05,"clubs"),
 // Lounge: social seating, reading tables, fireplace-like wall feature.
 fixture("l7-lounge",41.8,-40.3,3.6,1.9,"common"),
 fixture("l7-reading",46.9,-36.5,3.2,2.0,"common","study-quill"),
 fixture("l7-lounge",43.4,-32.5,3.6,1.9,"common"),
 fixture("l7-cabinet",49.0,-40.2,1.5,2.7,"common"),
 // Second instanced row per room, clear of the x=±38.5 circulation routes.
 fixture("l7-bench",-44.5,-48.3,3.0,.95,"trophy"),
 fixture("l7-statue",-44.0,-37.0,1.5,1.5,"portraits"),
 fixture("l7-cabinet",49.2,-52.5,1.5,2.4,"clubs"),
 fixture("l7-reading",47.0,-32.8,3.0,1.8,"common","study-quill-south")
]);
export const GALLERY_EXTENSION_ROUTES=Object.freeze([
 {id:"l7-gallery-west-trophy",role:"student",behavior:"read",waypoints:[[-38.5,-56],[-38.5,-49],[-40,-49],[-40,-52],[-38.5,-52]],speed:.85,phase:1,idle:{x:-38.5,z:-50.1,yaw:-1.15}},
 {id:CLUB_COOP_ROUTE,role:"student",preferredYear:1,behavior:"read",idle:CLUB_REFERENCE_STATION,waypoints:[[38.5,-56],[38.5,-49],[40,-49],[40,-52],[38.5,-52]],speed:.9,phase:2},
 {id:"l7-gallery-west-portrait",role:"student",behavior:"read",waypoints:[[-38.5,-41],[-38.5,-33],[-40,-33],[-40,-36],[-38.5,-36]],speed:.85,phase:3,idle:{x:-38.5,z:-34.8,yaw:.6}},
 {id:"l7-gallery-east-common",role:"student",waypoints:[[38.5,-41],[38.5,-33],[40,-33],[40,-37],[38.5,-37]],speed:.88,phase:4}
]);
export function galleryExtensionDrawing(parts){
 const {box,cone,orb,picture,lantern,ambientArmor,ambientQuill,m}=parts;
 const {walnut,oak,stone,plaster,shadow,brass,blue,wine,leaf,ice,ivory,iron,ember}=m;
 const roundedCup=(x,y,z)=>{
  cone(brass,x,y+.12,z,.22,.36,.24,8);cone(brass,x,y+.43,z,.56,.25,.39,8);
  for(const s of [-1,1])box(brass,x+s*.35,y+.43,z,.14,.27,.16);
 };
 const book=(x,y,z,color=wine)=>{box(color,x,y,z,.44,.085,.32);box(ivory,x,y+.045,z,.36,.028,.289);};
 for(const f of GALLERY_EXTENSION_FURNITURE){
  const {x,z,w,d,kind}=f;
  if(kind==="l7-vitrine"){
   box(walnut,x,.39,z,w,.78,d);box(oak,x,.81,z,w+.03,.10,d+.03);
   box(shadow,x,1.25,z-d*.43,w-.14,.86,.08);
   for(const s of [-1,1]){box(ice,x+s*(w/2-.06),1.25,z,.07,.86,d-.12);box(brass,x+s*(w/2-.07),1.25,z+d*.44,.09,.88,.09);}
   box(brass,x,1.71,z,w+.04,.08,d+.02);
   for(const s of [-1,1])roundedCup(x+s*w*.21,.87,z);
   box(brass,x,.50,z+d*.51,w*.40,.055,.035);
  }else if(kind==="l7-medal-bureau"||kind==="l7-cabinet"){
   box(walnut,x,1.08,z,w,2.16,d);box(oak,x,2.19,z,w+.11,.10,d+.10);
   for(const zz of [-d*.25,d*.25])for(const y of [.51,1.39]){
    const sx=Math.sign(x);box(oak,x-sx*w*.51,y,z+zz,.07,.73,d*.42);box(brass,x-sx*w*.55,y,z+zz,.045,.07,.18);
   }
   for(const y of [.16,2.07])box(brass,x,y,z,w+.04,.06,d+.04);
  }else if(kind==="l7-trophy-plinth"||kind==="l7-statue"||kind==="l7-armor"){
   box(walnut,x,.29,z,w,.58,d);box(stone,x,.64,z,w+.03,.12,d+.03);
   if(kind==="l7-trophy-plinth"){cone(brass,x,.91,z,.52,.70,.42,10);roundedCup(x,1.12,z);box(brass,x,.34,z+d*.51,.56,.12,.04);}
   else if(kind==="l7-statue"){cone(plaster,x,1.19,z,.51,.97,.93,8);orb(plaster,x,1.88,z,.53,.62,.50);for(const s of [-1,1])orb(stone,x+s*.31,1.51,z,.23,.60,.24).rotation.z=s*.22;}
   else {cone(iron,x,1.19,z,.45,.86,.93,8);if(ambientArmor)ambientArmor(x,1.83,z);else{orb(stone,x,1.83,z,.55,.59,.52);box(shadow,x,1.89,z+.25,.34,.095,.04);}for(const s of [-1,1]){orb(stone,x+s*.32,1.45,z,.24,.50,.23);box(brass,x+s*.24,1.12,z+.38,.13,.45,.06);}}
  }else if(kind==="l7-bench"){
   box(walnut,x,.46,z,w,.17,d);box(wine,x,.59,z,w-.16,.12,d-.12);for(const s of [-1,1])box(walnut,x+s*(w/2-.22),.19,z,.20,.38,d);
  }else if(kind==="l7-club-workbench"||kind==="l7-reading"){
   box(oak,x,.83,z,w,.13,d);
   for(const dx of [-1,1])for(const dz of [-1,1])box(walnut,x+dx*(w/2-.20),.385,z+dz*(d/2-.20),.14,.77,.14);
   for(const [dx,c] of [[-.8,blue],[0,wine],[.8,leaf]])book(x+dx,.925,z,c);
   box(ivory,x-.3,.925,z+.55,.71,.035,.43);cone(iron,x+.53,1.02,z+.51,.15,.24,.20,8);cone(brass,x+.53,1.16,z+.51,.3,.08,.08,8);
   if(kind==="l7-reading")ambientQuill?.(x+1.05,1.20,z+.17,f.quillId);
  }else if(kind==="l7-lounge"){
   box(walnut,x,.29,z,w,.58,d);box(blue,x,.64,z,w-.19,.20,d-.21);
   box(leaf,x,.92,z-d*.40,w-.12,.66,.20);
   for(const s of [-1,1]){box(oak,x+s*(w/2-.14),.77,z,.23,.38,d-.1);orb(ivory,x+s*.75,.84,z-d*.25,.54,.42,.26);}
  }
 }
 // Outer wall reliefs and windows use existing materials and picture atlas.
 for(const side of [-1,1])for(const z of [-57.5,-52.5,-40.5,-35.5]){
  const x=side*(GALLERY_OUTER_EDGE-.30);
  box(shadow,x,2.0,z,.13,2.62,1.76);
  box(ice,x-side*.09,2.0,z,.08,2.38,1.53);
  for(const dz of [-.82,.82])box(plaster,x-side*.14,2.05,z+dz,.20,2.78,.15);
  for(const y of [.84,2.13,3.16])box(brass,x-side*.19,y,z,.095,.06,1.66);
  box(shadow,x-side*.21,2.0,z,.08,2.38,.075);
  lantern(x-side*.35,1.75,z+1.26);
 }
 for(const x of [-40.6,-44.0,-47.4,40.6,44.0,47.4]){
  picture(x,2.22,-60.40,x<0?2:3,1.65,1.9);
  // Historical frieze in each new north bay; no claim about new canon.
  box(brass,x,1.20,-60.16,.55,.07,.055);
 }
 // Instanced exhibit plaques between the outer windows and a floor-inlay
 // diamond row marking each room's aisle; merged batches, no collision.
 for(const side of [-1,1]){
  for(const z of [-55,-45.25,-38,-33]){
   const x=side*(GALLERY_OUTER_EDGE-.26);
   box(walnut,x,2.05,z,.16,1.55,1.15);
   box(brass,x-side*.10,2.05,z,.06,1.36,.96);
   box(side<0?wine:blue,x-side*.14,2.05,z,.05,1.18,.79);
   box(ember,x-side*.18,2.05,z,.04,.36,.36).rotation.x=Math.PI/4;
  }
  for(let z=-58.5;z<=-31.5;z+=2.7)
   box(brass,side*38.5,.030,z,.34,.014,.34).rotation.y=Math.PI/4;
 }
 // Supported cornice on actual perimeter masonry, never a floating rib
 // over the walkable center. The wall caps retain their selective cutaway.
 for(const side of [-1,1])for(const z of [-60.6,-30.2]){
  box(stone,side*44.0,3.40,z,14.1,.28,.34);
  box(shadow,side*44.0,3.61,z,14.2,.16,.43);
  box(brass,side*44.0,3.28,z,14.0,.055,.37);
  for(const x of [38.0,44.0,50.0]){
   box(plaster,side*x,1.70,z,.27,3.18,.30);
   box(stone,side*x,3.25,z,.46,.21,.37);
  }
 }
}
