// Shared close-camera joinery. Volumes use the real perimeter, including the
// gaps that belong to the hinged picture and private residence thresholds.
import {StandardMaterial,Color3} from "@babylonjs/core";
import {layer} from "./scales/kit.js";
function overhead(scene,parent,draw){
 let surface=null,mesh=null;
 function update(show){
   if(show&&!mesh){
     surface=new StandardMaterial("Aurora • madeiramento",scene);
     surface.specularColor=Color3.Black();surface.maxSimultaneousLights=3;
     const kit=layer(scene,parent,"Aurora • cornijas e cobertura",surface);
     draw(kit);mesh=kit.finish();mesh.freezeWorldMatrix();
   }
   if(mesh&&mesh.isEnabled()!==show)mesh.setEnabled(show);
 }
 return {update,dispose(){mesh?.dispose();surface?.dispose();mesh=null;surface=null;}};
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
 });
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
 }));
 return {update(p,near){sections.forEach((v,i)=>v.update(near&&p.z< -25&&p.x*(i?1:-1)>5));},dispose(){sections.forEach(v=>v.dispose());}};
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
   for(let at=z0+2.2;at<z1;at+=4.6){
     box(0,top-.34,at,28.2,.39,.32,"5e392e");
     box(0,top-.62,at,.5,.18,.5,"d3aa61");
   }
 });
 return {update(p,near){section.update(near&&p.z>-41);},dispose(){section.dispose();}};
}
