import assert from "node:assert/strict";
import {NullEngine,Scene} from "@babylonjs/core";
import {observationDeskParts} from "./src/academic-observation-detail.js";
import {academicSectors,academicPlan,academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";
const all={questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,prepared:true,litLanterns:["lantern1","lantern2","lantern3"],year:8,masteredYear:7,permissions:academicSectors.flatMap(s=>[s.id,...s.rooms.map(r=>r.id)]),seals:[1]};
const cases={observatorio_de_criaturas:"field-specimen-record",cartografia_celeste:"cartography-measuring-kit",cartografia_rotas:"cartography-measuring-kit",camara_instrumentos:"optical-instrument-tray",observatorio_da_torre_norte:"observatory-recording-desk",terraco_do_relogio:"observatory-recording-desk",patamar_observacao:"observatory-recording-desk",observatorio_superior:"observatory-recording-desk"};
const engine=new NullEngine(),scene=new Scene(engine),results=[];let parts=0;
try{for(const sector of academicSectors){const plan=academicPlan(sector.id,all),result=makeAcademicSector(scene,sector.id,all);
 assert(result.stats.batches<=11&&result.stats.triangles<(sector.id==="academic-floor-5"?26500:25000));assert.equal(result.stats.batches,result.root.getChildMeshes(false).length);assert.equal(scene.lights.length,0);assert.equal(result.stats.surfaceTextures,4);
 for(const r of plan.rooms){const id=cases[r.id];if(!id)continue;const props=plan.props.filter(f=>f.kind==="reading"&&f.x>=r.minX&&f.x<=r.maxX&&f.z>=r.minZ&&f.z<=r.maxZ);assert(props.length>=2);const limit=id==="field-specimen-record"||id==="cartography-measuring-kit"?2:props.length;
 let local=0;for(const f of props.slice(0,limit)){assert(f.solid&&academicBlocked(sector.id,f.x,f.z,plan));const q=observationDeskParts(id,f);assert(q.length>=4);for(const a of q){const c=Math.abs(Math.cos(a.ry??0)),s=Math.abs(Math.sin(a.ry??0)),hw=(a.w*c+a.d*s)/2,hd=(a.w*s+a.d*c)/2;assert(Math.abs(a.x-f.x)+hw<=f.w/2+.001,id+" leaves fixture X");assert(Math.abs(a.z-f.z)+hd<=f.d/2+.001,id+" leaves fixture Z");assert(a.y-a.h/2>=f.h-.001);local++;}}
 const art=result.stats.roomDetailCompositions[r.id];assert(art.compositions.includes(id)&&art.parts>=local);assert(result.stats.roomSetPieces[r.id].includes(id));parts+=local;results.push({room:r.id,identity:id,parts:local});}
 assert(result.dispose().disposed);await new Promise(r=>setTimeout(r,0));assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);}
 assert.equal(results.length,8);console.log("ACADEMIC_OBSERVATION_TABLETOP_FOOTPRINT_MESH_BUDGET_DISPOSAL_PASS",JSON.stringify({parts,results}));
}finally{scene.dispose();engine.dispose();}
