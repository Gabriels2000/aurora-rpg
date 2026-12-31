import assert from "node:assert/strict";
import {Matrix,Vector3,NullEngine,Scene} from "@babylonjs/core";
import {academicPlan,academicSectors,academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
import {disciplineParts} from "./src/discipline-furnishings.js";
import {gardenBlocked,makeGreenhouseGarden} from "./src/greenhouse-garden.js";
const state={questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,prepared:true,litLanterns:["lantern1","lantern2","lantern3"],year:8,masteredYear:8,permissions:academicSectors.flatMap(s=>[s.id,...s.rooms.map(r=>r.id)]),seals:[1]};
const cases=[
 ["academic-floor-3","sala_de_defesa","desk","defense-study",0],["academic-floor-3","sala_de_defesa","demo","defense-display",0],
 ["academic-floor-3","patio_de_treinamento","dummy","defense-target",0],["academic-floor-4","sala_de_demonstracoes","demo","transfiguration-forms",0],
 ["academic-floor-4","sala_de_transfiguracao","demo","transfiguration-pair",0],["academic-floor-5","laboratorio_de_pocoes","lab","potion-workbench",0],
 ["academic-floor-6","biblioteca_central","reading","history-folio",1],["academic-floor-6","arquivo_historico","reading","history-archive",0],
 ["academic-floor-7","atelie_de_runas_e_artes","rune","rune-practice",0]
];
function insideFixture(a,f,label){
 const mat=a.shape==="box"?Matrix.RotationYawPitchRoll(a.ry,a.rx,a.rz):Matrix.Identity();
 for(const dx of [-a.w/2,a.w/2])for(const dy of [-a.h/2,a.h/2])for(const dz of [-a.d/2,a.d/2]){
  const v=Vector3.TransformNormal(new Vector3(dx,dy,dz),mat);
  assert(Math.abs(a.x+v.x-f.x)<=f.w/2+.002,label+" leaves furniture width");
  assert(Math.abs(a.z+v.z-f.z)<=f.d/2+.002,label+" leaves furniture depth");
 }
}
let total=0;
for(const [sector,room,kind,identity,index] of cases){
 const p=academicPlan(sector,state),r=p.rooms.find(a=>a.id===room);
 const f=p.props.filter(a=>a.kind===kind&&a.x>=r.minX&&a.x<=r.maxX&&a.z>=r.minZ&&a.z<=r.maxZ)[index];
 assert(f&&f.solid&&academicBlocked(sector,f.x,f.z,p),identity+" requires existing furniture collider");
 const parts=disciplineParts(identity,f);assert(parts.length>=3);for(const a of parts){insideFixture(a,f,identity);total++;}
}
for(const x of [-17.65,-2.65,12.35]){
 const f={x,z:-3.8,w:1.24,d:1.74,h:.76};assert(gardenBlocked(f.x,f.z));
 for(const a of disciplineParts("botanical-tools",f)){insideFixture(a,f,"botanical-tools");total++;}
}
const engine=new NullEngine(),scene=new Scene(engine);const initial=scene.onBeforeRenderObservable.observers.length;
for(const id of [...new Set(cases.map(c=>c[0]))]){
 const s=makeAcademicSector(scene,id,state);assert(s.stats.batches<=11&&s.stats.triangles<(id==="academic-floor-5"?26500:25000),JSON.stringify(s.stats));assert.equal(s.stats.batches,s.root.getChildMeshes().length);
 assert.equal(s.stats.surfaceTextures,4);assert.equal(scene.lights.length,0);
 for(const c of cases.filter(a=>a[0]===id))assert(s.stats.roomSetPieces[c[1]].includes(c[3]),c[3]+" was not mounted");
 const d=s.dispose();assert(d.disposed&&d.remainingChildren===0);assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);
}
const garden=makeGreenhouseGarden(scene),mesh=garden.root.getChildMeshes(false);
assert(mesh.length>0&&mesh.length<=12);assert.equal(scene.lights.length,0);
const gardenMetrics={batches:mesh.length,triangles:mesh.reduce((n,m)=>n+m.getTotalIndices()/3,0)};
assert(garden.dispose().disposed);await new Promise(r=>setTimeout(r,0));assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.onBeforeRenderObservable.observers.length,initial);
scene.dispose();engine.dispose();
console.log("DISCIPLINE_COMPOSITIONS_FOOTPRINT_GEOMETRY_BUDGET_DISPOSAL_PASS",JSON.stringify({parts:total,gardenMetrics}));
