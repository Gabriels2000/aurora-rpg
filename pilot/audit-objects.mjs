import {courtCollection} from "./src/court-collections.js";
// Offline inspection only. No changes to campaign, permissions or atlas.
import {Scene,NullEngine} from "@babylonjs/core";
import {academicSectors,makeAcademicSector} from "./src/academic-sectors.js";
import {plans} from "./src/scales/plans.js";
import {buildScale} from "./src/scales/kit.js";
import {outdoorDistricts} from "./src/outdoor-districts.js";
import {ARRIVAL_EXTENSION_PROPS} from "./src/arrival-court-plan.js";
import {RESERVE_FIXTURES} from "./src/garden-reserve-plan.js";
import {wings} from "./src/reserve-wings.js";
import {understory} from "./src/study-objects.js";
import assert from "node:assert/strict";
import {writeFileSync} from "node:fs";
const engine=new NullEngine(),scene=new Scene(engine);
const rows=[];
function add(sector,zone,base,added=[]){
  function count(list){
    const counts={};
    for(const key of list){assert(key);counts[key]=(counts[key]??0)+1;}
    return {objects:list.length,variety:Object.keys(counts).length,counts};
  }
  rows.push({sector,zone,baseline:base===null?null:count(base),added:count(added)});
}
function grouped(id,rooms,props){
 const groups=new Map(rooms.map(r=>[r.id,[]]));
 for(const p of props){
   const match=rooms.find(r=>{
     const b=r.bounds??r;
     return p.x>=b.minX&&p.x<=b.maxX&&p.z>=b.minZ&&p.z<=b.maxZ;
   });
   const key=match?.id??"fora-dos-recintos";
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(p.kind??p.type);
 }
 return groups;
}
const all={questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,prepared:true,
 litLanterns:["lantern1","lantern2","lantern3"],year:8,masteredYear:7,
 permissions:academicSectors.flatMap(s=>[s.id,...s.rooms.map(r=>r.id)]),seals:[1]};
for(const {id} of academicSectors){
 const sector=makeAcademicSector(scene,id,all);
 const {rooms,props}=sector.plan;
 for(const [key,base] of grouped(id,rooms,props))add(id,key,base,sector.stats.shelfObjects[key]);
 sector.dispose();
}
for(const {id,rooms,props} of outdoorDistricts){
 const additions=grouped(id,rooms,props.flatMap(courtCollection));
 const original=grouped(id,rooms,props);
 for(const key of new Set([...original.keys(),...additions.keys()]))
   add(id,key,original.get(key)??[],additions.get(key)??[]);
}
add("arrival","extension",ARRIVAL_EXTENSION_PROPS.map(p=>p.kind));
add("garden","reserve-core-lake",RESERVE_FIXTURES.map(p=>p.kind));
for(const {id,items,side} of wings){
 const beds=items.filter(p=>p.kind==="collection");
 const added=items.flatMap((p,i)=>p.kind==="collection"?understory(p,i,side<0).map(o=>o.type):[]);
 assert.equal(added.length,beds.length*5);
 add("garden",id,[...items.map(o=>o.kind),...Array(beds.length*5).fill(side<0?"flor":"prisma")],added);
}
for(const plan of plans){
 const hall=buildScale(scene,plan);
 add(plan.year===1?"Ano 1":"projeto",plan.id,null,hall.supplies);
 hall.dispose();
}
scene.dispose();engine.dispose();
const report={scope:"Parcial. Base de equipamentos dos planos e exemplares das alas. Adições visuais VIS-016 e VIS-017. Base desconhecida nas Escalas. Interações e demais setores não aferidos.",rows};
writeFileSync(process.argv[2]??"objetos-parcial.json",JSON.stringify(report,null,2));
console.log(rows.length,rows.reduce((n,r)=>n+r.added.objects,0));
