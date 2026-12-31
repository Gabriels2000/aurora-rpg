// Shared close-camera joinery. Volumes use the real perimeter, including the
// gaps that belong to the hinged picture and private residence thresholds.
import {StandardMaterial,Color3} from "@babylonjs/core";
import {layer} from "./scales/kit.js";
function overhead(scene,parent,draw,eager=true){
 // Build eagerly at sector load, disabled: building on first entry hitched
 // the exact frame the player crossed the doorway. Same mesh, same draw.
 // Residences keep the lazy build their triangle budget was measured with.
 let surface=null,mesh=null,shown=false;
 function build(){
   surface=new StandardMaterial("Aurora • madeiramento",scene);
   surface.specularColor=Color3.Black();surface.maxSimultaneousLights=3;
   const kit=layer(scene,parent,"Aurora • cornijas e cobertura",surface);
   draw(kit);mesh=kit.finish();mesh.freezeWorldMatrix();mesh.setEnabled(false);
 }
 if(eager)build();
 function update(show){
   if(show&&!mesh)build();
   if(mesh&&shown!==show){shown=show;mesh.setEnabled(show);}
 }
 return {update,get shown(){return shown;},dispose(){mesh?.dispose();surface?.dispose();mesh=null;surface=null;}};
}
// Hysteresis gate: enter/exit thresholds differ so a player standing on a
// boundary never flickers the ceiling, and leaving a room always hides it.
function gate(enter,exit){
 let on=false;
 return (...args)=>{on=on?exit(...args):enter(...args);return on;};
}
function span({box,cyl},x,z,width,length,top,wood,accent,theme){
 const bays=Math.max(1,Math.round(length/4));
 box(x,top,z,width+.12,.32,length+.13,"303848");
 for(const sign of [-1,1])box(x+sign*width*.32,top-.24,z,.21,.19,length,wood);
 for(let i=0;i<bays;i++){
   const at=z+(i+.5-bays/2)*length/bays;
   box(x,top-.34,at,width,.39,.32,wood);
   for(const side of [-1,1]){
     const edge=x+side*(width/2-.14);
     box(edge,top-1.31,at,.31,2.52,.54,wood);
     box(edge,top-2.55,at,.36,.16,.65,accent);
     box(edge-side*.84,top-1.21,at,2.45,.22,.28,wood,0,-side*.79);
     if(theme==="folha")for(const k of [0,1])box(edge-side*(.66+k*.48),top-1.78+k*.52,at,.69,.23,.33,"539260",0,-side*.32);
   }
   if(theme==="cristal"){
     for(const q of [-1,0,1])box(x+q*.49,top-.86,at,.29,.29,.38,accent,0,.785);
   }else if(theme==="sol"){
     cyl(x,top-.61,at,.79,.15,accent,10);
     for(const q of [-1,1])box(x+q*.54,top-.72,at,.54,.09,.11,accent,0,q*.38);
   }
   if(i%2===0){
     cyl(x,top-.87,at,.071,.84,accent,5);
     cyl(x,top-1.37,at,.65,.31,accent,7,.5);
     cyl(x,top-1.64,at,.36,.31,theme==="cristal"?"afe6fa":"ffd799",7,.68);
   }
 }
}
export function residenceCanopy(scene,root,house,walls,common,dorm,wing){
 return overhead(scene,root,kit=>{
   const {box}=kit,top=6.55,wood=house.wood.slice(1),accent=house.accent.slice(1);
   const extend=({x,z,width,depth,height})=>{
     box(x,(top+height)/2,z,width,top-height,depth,house.stone.slice(1));
     box(x,3.37,z,width+.067,.095,depth+.067,accent);
     box(x,top-.47,z,width+.18,.28,depth+.18,wood);
   };
   for(const w of [...walls,...common.walls,...dorm.walls])extend(w);
   const make=(x,z,w,d)=>span(kit,x,z,w,d,top,wood,accent,house.theme);
   make(0,(common.far-dorm.far)/2,15.25,common.far+dorm.far);
   function header(x,z,w,d){
     box(x,(top+3.24)/2,z,w,top-3.24,d,wood);
     box(x,3.19,z,w+.06,.12,d+.06,accent);
   }
   header(0,-2,2.74,.35);header(0,8.7,1.91,.31);
   for(const a of [common,dorm]){
     for(const u of [a.old,a.near-.15])header(a.door,a.sign*u,2.38,.32);
   }
   for(const s of [-1,1]){
     header(s*7.6,5.75,.31,2.85);
     if(wing?.wing.side!==s)box(s*7.6,1.59,5.75,.13,3.18,2.82,wood);
   }
   if(wing){
     const s=wing.wing.side,a=wing.annex;
     for(const w of wing.walls)extend({...w,x:s*w.u});
     for(const w of a.walls)extend(w);
     header(s*11.65,5.75,.31,2.85);
     for(const u of [a.old,a.near-.15])header(s*u,a.door,.32,2.38);
     make(s*(7.6+a.far)/2,2.93,a.far-7.6,11.61);
   }
 },false);
}
export function galleryCanopy(scene,parent,layout,rooms,walls){
 const sections=[-1,1].map(side=>overhead(scene,parent,kit=>{
   const {box}=kit,top=8.25,width=layout.outerX-layout.innerX;
   for(const w of walls.filter(w=>w.x*side>0)){
     box(w.x,(top+3.65)/2,w.z,w.w,top-3.65,w.d,"73808a");
     box(w.x,4.16,w.z,w.w+.14,.19,w.d+.14,"4c3541");
   }
   const x=side*(layout.innerX+width/2),z=(layout.north+layout.south)/2;
   box(side*layout.outerX,5.8,z,.44,4.9,layout.south-layout.north,"637581");
   for(const edge of [layout.north,layout.south])box(x,5.8,edge,width,4.9,.44,"65747c");
   for(const r of rooms.filter(r=>r.side===side)){
     span(kit,x,(r.minZ+r.maxZ)/2,width,r.maxZ-r.minZ,top,
       r.theme==="ice"?"425475":"5e392e",r.theme==="ice"?"b8dbdc":"d3aa61",
       r.theme==="leaf"?"folha":r.theme==="ice"?"cristal":"sol");
     box(side*layout.innerX,5.85,r.z,.34,4.8,3.12,"5a4650");
   }
   box(x,top,-45.2,width,.32,4.4,"303848");
   box(side*19,top+.01,-45,9.74,.32,20.6,"394759");
   // Instanced pendant row down each wing corridor, same merged mesh.
   for(let z=-57.5;z<=-33;z+=4.9){
     kit.cyl(side*19,top-1.05,z,.07,1.55,"d3aa61",5);
     kit.cyl(side*19,top-1.95,z,.62,.34,"ffd799",7,.62);
   }
 }));
 // Only while the player is actually in that wing: the old x*side>5 test
 // kept the wing roof hanging over the central gallery after leaving.
 const gates=[-1,1].map(side=>gate(
   (p,near)=>near&&p.x*side>13.2&&p.z<layout.south+1.4&&p.z>layout.north-1.4,
   (p,near)=>near&&p.x*side>12.4&&p.z<layout.south+2.2&&p.z>layout.north-2.2));
 return {update(p,near){sections.forEach((v,i)=>v.update(gates[i](p,near)));},dispose(){sections.forEach(v=>v.dispose());}};
}
// Central reception/gallery ceiling, near view only: slab, beams and the
// clerestory band above the low cutaway walls, from the atrium front wall
// to the south entrance. Classic view keeps the open dollhouse section.
export function receptionCanopy(scene,parent){
 const section=overhead(scene,parent,kit=>{
   const {box}=kit,top=6.2,z0=-39.7,z1=-12,z=(z0+z1)/2,length=z1-z0;
   box(0,top,z,28.6,.32,length+.13,"303848");
   box(0,top,z1+2,6.4,.32,4.13,"303848");
   for(const side of [-1,1]){
     box(side*14.1,(top+3.65)/2,z,.36,top-3.65,length,"73808a");
     box(side*14.1,3.78,z,.5,.18,length,"4c3541");
     box(side*6.8,top-.24,z,.21,.19,length,"5e392e");
     box(side*3.1,(top+3.65)/2,z1+2,.36,top-3.65,4,"73808a");
   }
   box(0,(top+3.65)/2,z1,28.6,top-3.65,.36,"73808a");
   // Coffered central gallery/reception ceiling: instanced longitudinal and
   // cross beams plus a pendant row, all in the one existing merged mesh.
   for(const bx of [-10.2,-3.4,3.4,10.2])box(bx,top-.30,z,.26,.30,length,"5e392e");
   for(let at=z0+2.2;at<z1;at+=2.3){
     box(0,top-.34,at,28.2,.39,.32,"5e392e");
     box(0,top-.62,at,.5,.18,.5,"d3aa61");
     for(const bx of [-6.8,6.8])box(bx,top-.55,at,.34,.14,.34,"d3aa61");
   }
   // The original ceiling stopped at z=-39.7, while the atrium shell
   // begins at z=-48.2. Close the intervening gallery bay with a rising
   // roof (not a new navigable floor), tapering into the tall atrium.
   // This remains part of the original one near-only canopy batch.
   const start=-39.7,end=-48.14,span=start-end,dy=2.26,slope=Math.atan2(dy,span);
   box(0,top+dy/2,(start+end)/2,Math.hypot(span,dy),.32,28.6,"303848",Math.PI/2,slope);
   for(let j=0;j<5;j++){
     const at=start-(j+.5)*span/5,y=top+dy*(j+.5)/5;
     box(0,y-.30,at,28.2,.36,.34,"5e392e");
     for(const side of [-1,1]){
       const wallTop=top+dy*j/5+.10,bottom=j===0?5.25:3.24;
       box(side*14.10,(bottom+wallTop)/2,at,.36,wallTop-bottom,span/5+.035,"73808a");
       box(side*14.1,bottom+.07,at,.44,.18,span/5+.04,"4c3541");
       box(side*6.8,y-.30,at,.25,.22,.75,"a37d4c");
     }
     if(j%2===0){
       kit.cyl(0,y-.93,at,.07,1.25,"d3aa61",5);
       kit.cyl(0,y-1.64,at,.52,.36,"ffd799",7,.58);
       for(const q of [-1,1])box(q*.39,y-1.5,at,.18,.50,.16,"539fa4",0,q*.22);
     }
   }
   // Above the low classic wall, four civic heraldic panels and a
   // polished crest are visible only with the real near-camera canopy.
   for(const side of [-1,1])for(const zz of [-16.55,-23.4]){
     const x=side*3.88;
     box(x,2.55,zz,.095,1.65,1.42,"55372b");
     box(x-side*.057,2.55,zz,.025,1.47,1.20,"ba9251");
     box(x-side*.072,2.55,zz,.022,1.32,1.04,side>0?"683943":"254c61");
     box(x-side*.087,2.62,zz,.023,.48,.48,"d6b66f",0,0);
     for(const dy of [-.37,.37])box(x-side*.092,2.62+dy,zz,.026,.055,.72,"b38b50");
   }
   for(let at=z0+4.5;at<z1-1;at+=4.6){
     kit.cyl(0,top-1.0,at,.07,1.35,"d3aa61",5);
     kit.cyl(0,top-1.82,at,.66,.36,"ffd799",7,.62);
   }
 });
 // Bounded to the central space it covers: previously z>-41 alone kept this
 // slab enabled inside the wing rooms and at the south exit after leaving.
 const inside=gate(
   (p,near)=>near&&Math.abs(p.x)<14.6&&p.z>-48.2&&p.z<-10.6,
   (p,near)=>near&&Math.abs(p.x)<15.4&&p.z>-49.0&&p.z<-9.8);
 return {update(p,near){section.update(inside(p,near));},get shown(){return section.shown;},dispose(){section.dispose();}};
}
